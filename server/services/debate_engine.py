"""
Debate engine — the core pipeline that runs multi-agent debates and streams
results via Server-Sent Events. Handles both LLM mode (user-provided API keys)
and mock mode (pre-scripted responses).
"""

import asyncio
import json
import re
from datetime import datetime, timezone
from typing import AsyncGenerator
from bson import ObjectId

from config import PROVIDER_CONFIGS
from services.llm import (
    call_llm,
    call_llm_stream,
    extract_json,
    RateLimitError,
    InvalidKeyError,
)
from services.encryption import decrypt_key
from mock_data import AGENT_SYSTEM_PROMPTS, get_response_bundle

# Agent roles in execution order
AGENTS = ["economy", "environment", "citizen", "cost"]
VALID_ROLES = ["economy", "environment", "citizen", "cost"]

# System prompts for cross-examination and verdict (built dynamically in Express)
CROSS_EXAM_PROMPT = (
    "You are a debate analyst. Summarize the cross-examination of an AI Parliament "
    "debate. Identify key tensions, agreements, and compromises. Write 3-4 sentences."
)
VERDICT_PROMPT = (
    "You are the Moderator of an AI Parliament. Synthesize all agent arguments and "
    "cross-examination into a balanced, actionable final verdict. Write 4-6 sentences "
    "recommending a clear path forward. Respond with plain text only, no JSON."
)


# ---------------------------------------------------------------------------
# SSE helpers
# ---------------------------------------------------------------------------

def sse_event(event_type: str, data: dict | None = None) -> str:
    """Format an SSE event string. Matches the Express sendSSE() output exactly."""
    payload = {"type": event_type}
    if data:
        payload.update(data)
    return f"data: {json.dumps(payload)}\n\n"


async def stream_text(
    text: str, agent: str | None, event_type: str, delay_ms: int = 15
) -> AsyncGenerator[str, None]:
    """Stream text 3 chars at a time as SSE events, simulating typing."""
    chunk_size = 3
    for i in range(0, len(text), chunk_size):
        chunk = text[i : i + chunk_size]
        if agent:
            yield sse_event(event_type, {"agent": agent, "token": chunk})
        else:
            yield sse_event(event_type, {"token": chunk})
        await asyncio.sleep(delay_ms / 1000)


# ---------------------------------------------------------------------------
# User LLM config
# ---------------------------------------------------------------------------

async def get_user_llm_config(user_id: str, db) -> dict:
    """Fetch and decrypt the authenticated user's LLM settings from MongoDB."""
    if not user_id:
        return {"provider": "mock", "key": "", "model": ""}

    try:
        user = await db.users.find_one({"_id": ObjectId(user_id)})
    except Exception:
        return {"provider": "mock", "key": "", "model": ""}

    if not user:
        return {"provider": "mock", "key": "", "model": ""}

    provider = user.get("llm_provider")
    if not provider or provider == "mock":
        return {"provider": "mock", "key": "", "model": ""}

    encrypted_key = user.get("llm_api_key", "")
    if not encrypted_key:
        return {"provider": "mock", "key": "", "model": ""}

    try:
        decrypted_key = decrypt_key(encrypted_key)
    except Exception:
        return {"provider": "mock", "key": "", "model": ""}

    model = user.get("llm_model") or PROVIDER_CONFIGS.get(provider, {}).get(
        "default_model", ""
    )

    return {"provider": provider, "key": decrypted_key, "model": model}


# ---------------------------------------------------------------------------
# Opinion parsing
# ---------------------------------------------------------------------------

def _parse_opinion(raw_text: str, agent: str) -> dict:
    """Parse an LLM response into an AgentOpinion dict."""
    parsed = extract_json(raw_text)

    if parsed:
        try:
            confidence = min(100, max(0, int(parsed.get("confidence", 70))))
        except (ValueError, TypeError):
            confidence = 70

        stance = parsed.get("stance", "neutral")
        if stance not in ("for", "against", "neutral"):
            stance = "neutral"

        influenced_by = parsed.get("influenced_by", [])
        if not isinstance(influenced_by, list):
            influenced_by = []
        influenced_by = [
            r for r in influenced_by if r in VALID_ROLES and r != agent
        ]

        arguments = parsed.get("arguments", [])
        if not isinstance(arguments, list):
            arguments = []

        return {
            "agent": agent,
            "stance": stance,
            "summary": parsed.get("summary", raw_text[:500]),
            "arguments": arguments,
            "confidence": confidence,
            "influenced_by": influenced_by,
        }
    else:
        return {
            "agent": agent,
            "stance": "neutral",
            "summary": raw_text[:500],
            "arguments": [],
            "confidence": 70,
            "influenced_by": [],
        }


def _clean_verdict(raw_verdict: str) -> str:
    """Strip any JSON wrapper or markdown fences from the verdict text."""
    text = re.sub(r"```json\n?", "", raw_verdict)
    text = re.sub(r"```\n?", "", text)
    text = re.sub(r'^\{[\s\S]*"verdict":\s*"', "", text)
    text = re.sub(r'"[\s\S]*\}$', "", text)
    return text.strip()


# ---------------------------------------------------------------------------
# Main debate pipeline
# ---------------------------------------------------------------------------

async def run_debate_stream(debate_id: str, db) -> AsyncGenerator[str, None]:
    """
    Main debate streaming generator. Yields SSE event strings.

    Pipeline:
      Phase 1 — Four agents generate independent opinions
      Phase 2 — Cross-examination synthesis
      Phase 3 — Moderator final verdict
    """
    # Send keep-alive comment
    yield ":\n\n"

    # Fetch the debate
    try:
        debate = await db.debates.find_one({"_id": ObjectId(debate_id)})
    except Exception:
        yield sse_event("error", {"error_type": "general", "data": "Invalid debate ID"})
        return

    if not debate:
        yield sse_event("error", {"error_type": "general", "data": "Debate not found"})
        return

    question = debate["question"]
    user_obj = debate.get("user")
    user_id = str(user_obj) if user_obj else None

    # Get user's LLM config
    user_config = (
        await get_user_llm_config(user_id, db)
        if user_id
        else {"provider": "mock", "key": "", "model": ""}
    )
    use_llm = user_config["provider"] != "mock" and bool(user_config.get("key"))

    # Get mock bundle (used in mock mode)
    bundle = get_response_bundle(question)

    # Update status to running
    await db.debates.update_one(
        {"_id": ObjectId(debate_id)}, {"$set": {"status": "running"}}
    )

    session_opinions = []

    try:
        # --- Phase 1: Agent opening arguments ---
        for agent in AGENTS:
            yield sse_event("agent_start", {"agent": agent})

            if use_llm:
                system_prompt = AGENT_SYSTEM_PROMPTS[agent]
                messages = [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": f'Debate question: "{question}"'},
                ]
                raw_text = await call_llm(messages, user_config)
                opinion = _parse_opinion(raw_text, agent)
            else:
                opinion = bundle[agent]

            # Stream the opinion text
            async for sse in stream_text(opinion["summary"], agent, "agent_token"):
                yield sse
            for arg in opinion["arguments"]:
                async for sse in stream_text(f"\n• {arg}", agent, "agent_token"):
                    yield sse

            yield sse_event("agent_done", {"agent": agent, "data": opinion})
            session_opinions.append(opinion)

            # Save after each agent completes
            await db.debates.update_one(
                {"_id": ObjectId(debate_id)},
                {"$push": {"agent_opinions": opinion}},
            )

            await asyncio.sleep(0.3)

        # --- Phase 2: Cross-examination ---
        await db.debates.update_one(
            {"_id": ObjectId(debate_id)}, {"$set": {"status": "cross_examination"}}
        )
        yield sse_event("cross_exam_start", {})

        if use_llm:
            opinion_text = "\n\n".join(
                f"{o['agent'].upper()} ({o['stance']}): {o['summary']}\n"
                f"Arguments: {'; '.join(o['arguments'])}"
                for o in session_opinions
            )
            messages = [
                {"role": "system", "content": CROSS_EXAM_PROMPT},
                {
                    "role": "user",
                    "content": f'Question: "{question}"\n\nAgent opinions:\n{opinion_text}',
                },
            ]
            cross_exam_text = ""
            async for token in call_llm_stream(messages, user_config):
                yield sse_event("cross_exam_token", {"token": token})
                cross_exam_text += token
        else:
            cross_exam_text = bundle["crossExam"]
            async for sse in stream_text(cross_exam_text, None, "cross_exam_token"):
                yield sse

        yield sse_event("cross_exam_done", {})
        await asyncio.sleep(0.5)

        # --- Phase 3: Moderator verdict ---
        await db.debates.update_one(
            {"_id": ObjectId(debate_id)}, {"$set": {"status": "moderating"}}
        )
        yield sse_event("moderator_start", {})

        if use_llm:
            opinion_text = "\n".join(
                f"{o['agent'].upper()} ({o['stance']}, confidence {o['confidence']}%): {o['summary']}"
                for o in session_opinions
            )
            messages = [
                {"role": "system", "content": VERDICT_PROMPT},
                {
                    "role": "user",
                    "content": f'Question: "{question}"\n\nAgent opinions:\n{opinion_text}\n\nCross-examination:\n{cross_exam_text}',
                },
            ]
            raw_verdict = await call_llm(messages, user_config)
            verdict_text = _clean_verdict(raw_verdict)
        else:
            verdict_text = bundle["verdict"]

        async for sse in stream_text(
            verdict_text, "moderator", "moderator_token", delay_ms=12
        ):
            yield sse

        yield sse_event("verdict", {"data": verdict_text})

        # Build confidence scores
        confidence_scores = {o["agent"]: o["confidence"] for o in session_opinions}

        # Final save
        await db.debates.update_one(
            {"_id": ObjectId(debate_id)},
            {
                "$set": {
                    "status": "completed",
                    "final_verdict": verdict_text,
                    "confidence_scores": confidence_scores,
                    "completed_at": datetime.now(timezone.utc),
                }
            },
        )

        yield sse_event("debate_complete", {})

    except RateLimitError:
        await db.debates.update_one(
            {"_id": ObjectId(debate_id)}, {"$set": {"status": "failed"}}
        )
        yield sse_event(
            "error",
            {
                "error_type": "rate_limited",
                "data": "Rate limit reached. Update your API key or try again later.",
            },
        )
    except InvalidKeyError:
        await db.debates.update_one(
            {"_id": ObjectId(debate_id)}, {"$set": {"status": "failed"}}
        )
        yield sse_event(
            "error",
            {
                "error_type": "invalid_key",
                "data": "Your API key is invalid. Please update it in settings.",
            },
        )
    except Exception as e:
        await db.debates.update_one(
            {"_id": ObjectId(debate_id)}, {"$set": {"status": "failed"}}
        )
        yield sse_event(
            "error",
            {"error_type": "general", "data": f"Debate failed: {str(e)}"},
        )
