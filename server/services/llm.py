"""
LLM provider integration — supports OpenRouter, Groq, and Google Gemini.
All providers use the OpenAI-compatible chat completions API.
"""

import json
import re
import httpx
from typing import AsyncGenerator
from config import PROVIDER_CONFIGS


# ---------------------------------------------------------------------------
# Error classes — used by the debate engine to send specific SSE error events
# ---------------------------------------------------------------------------

class RateLimitError(Exception):
    """LLM provider returned HTTP 429 — user is rate limited."""


class InvalidKeyError(Exception):
    """LLM provider returned HTTP 401/403 — API key is invalid."""


class LLMError(Exception):
    """Other LLM API error."""


# ---------------------------------------------------------------------------
# Internal helpers
# ---------------------------------------------------------------------------

def _build_headers(provider: str, key: str) -> dict:
    cfg = PROVIDER_CONFIGS[provider]
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {key}",
    }
    headers.update(cfg.get("extra_headers", {}))
    return headers


def _build_body(model: str, messages: list[dict], stream: bool = False) -> dict:
    body = {
        "model": model,
        "messages": messages,
        "temperature": 0.7,
        "max_tokens": 1024,
    }
    if stream:
        body["stream"] = True
    return body


def _check_status(status_code: int, provider_name: str):
    if status_code == 429:
        raise RateLimitError(f"Rate limit exceeded for {provider_name}")
    if status_code in (401, 403):
        raise InvalidKeyError(f"Invalid API key for {provider_name}")


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

async def call_llm(messages: list[dict], config: dict) -> str:
    """Non-streaming LLM call. Returns the full response text."""
    provider = config["provider"]
    cfg = PROVIDER_CONFIGS[provider]
    headers = _build_headers(provider, config["key"])
    body = _build_body(config["model"], messages)

    async with httpx.AsyncClient(timeout=60.0) as client:
        response = await client.post(cfg["url"], json=body, headers=headers)

    _check_status(response.status_code, cfg["name"])
    if not response.is_success:
        raise LLMError(f"{cfg['name']} API error {response.status_code}: {response.text}")

    data = response.json()
    return data["choices"][0]["message"]["content"]


async def call_llm_stream(messages: list[dict], config: dict) -> AsyncGenerator[str, None]:
    """Streaming LLM call. Yields tokens as they arrive."""
    provider = config["provider"]
    cfg = PROVIDER_CONFIGS[provider]
    headers = _build_headers(provider, config["key"])
    body = _build_body(config["model"], messages, stream=True)

    async with httpx.AsyncClient(timeout=120.0) as client:
        async with client.stream("POST", cfg["url"], json=body, headers=headers) as response:
            _check_status(response.status_code, cfg["name"])
            if not response.is_success:
                error_text = await response.aread()
                raise LLMError(
                    f"{cfg['name']} API error {response.status_code}: "
                    f"{error_text.decode('utf-8', errors='replace')}"
                )

            async for line in response.aiter_lines():
                if not line.startswith("data: "):
                    continue
                data = line[6:].strip()
                if data == "[DONE]":
                    break
                try:
                    parsed = json.loads(data)
                    token = parsed["choices"][0]["delta"].get("content")
                    if token:
                        yield token
                except (json.JSONDecodeError, KeyError, IndexError):
                    continue


def extract_json(text: str) -> dict | None:
    """Extract JSON from an LLM response (handles markdown fences and preamble)."""
    clean = re.sub(r"```(?:json)?\s*\n?", "", text)
    clean = re.sub(r"```\s*", "", clean).strip()

    try:
        return json.loads(clean)
    except json.JSONDecodeError:
        pass

    match = re.search(r"\{[\s\S]*\}", clean)
    if match:
        try:
            return json.loads(match.group(0))
        except json.JSONDecodeError:
            pass

    return None


async def validate_llm_key(provider: str, api_key: str, model: str) -> tuple[bool, str]:
    """Test an API key with a minimal LLM call. Returns (is_valid, message)."""
    if not api_key:
        return False, "API key is required"

    config = {"provider": provider, "key": api_key, "model": model}
    try:
        await call_llm([{"role": "user", "content": "Reply with: OK"}], config)
        return True, "API key verified"
    except InvalidKeyError:
        return False, "Invalid API key — authentication failed"
    except RateLimitError:
        return True, "API key verified (rate limited, but authenticated)"
    except Exception as e:
        # Other errors (bad model name, server error, etc.) — key might still be valid
        return True, f"API key accepted (note: {str(e)})"
