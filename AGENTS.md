# AGENTS.md

## Stack
Next.js App Router + TypeScript + Tailwind, pnpm, Node runtime.
Gemini API via environment variables:
gemini-3.5-flash-lite, AAQ.Ab8RN6IJWk-A5WswQ_DDPXurluh-4DmWmCJSsKqt9IY7aaU3Jg

## Rules
- Work in /Users/lancevu/ai-wrapper.
- Do NOT start/kill pnpm dev; I run it.
- Do NOT edit .env.local.

- Secrets only in app/api/**/route.ts, never in client components.
- Small diffs, readable code.
- I want to know what everything line of code does... If there is a keyword I don't know, I will ask you. I am doing this for learning as well as building.

## Scope v1
- app/api/chat/route.ts: POST { prompt } → validate → fetch provider → { reply } or { error }
- app/page.tsx: "use client", textarea + Send + loading + reply + error
- 30s timeout, empty prompt → 400
