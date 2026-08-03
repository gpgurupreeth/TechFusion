import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "#5266eb",
          foreground: "#ffffff",
        },
        secondary: {
          DEFAULT: "#272735",
          foreground: "#ededf3",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "#1e1e2a",
          foreground: "#c3c3cc",
        },
        accent: {
          DEFAULT: "#5266eb",
          foreground: "#ffffff",
        },
        card: {
          DEFAULT: "#1e1e2a",
          foreground: "#ededf3",
        },
        mercury: {
          onyx: "#171721",
          graphite: "#1e1e2a",
          obsidian: "#272735",
          slate: "#70707d",
          mist: "#e2e3ed",
          ash: "#c3c3cc",
          ivory: "#ededf3",
          cobalt: "#5266eb",
          white: "#ffffff",
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        'cards': '12px',
        'pill': '32px',
        'nav': '40px',
        'inputs': '32px',
        'buttons': '32px',
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-glow": {
          "0%, 100%": { boxShadow: "0 0 0 1px rgba(82, 102, 235, 0.2)" },
          "50%": { boxShadow: "0 0 0 3px rgba(82, 102, 235, 0.4)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.4s ease-out",
        "pulse-glow": "pulse-glow 2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;


