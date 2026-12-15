# AGENTS.md

## Stack
Next.js App Router + TypeScript + Tailwind, pnpm, Node runtime.
LLM via OpenAI-compatible endpoint from env:
LLM_BASE_URL, LLM_MODEL, LLM_API_KEY.

## Rules
- Work in /Users/lancevu/ai-wrapper.
- Do NOT start/kill pnpm dev; I run it.
- Do NOT edit .env.local. Do NOT add dependencies.
- Secrets only in app/api/**/route.ts, never in client components.
- Small diffs, readable code. Explain the why in one line.

## Scope v1
- app/api/chat/route.ts: POST { prompt } → validate → fetch provider → { reply } or { error }
- app/page.tsx: "use client", textarea + Send + loading + reply + error
- 30s timeout, empty prompt → 400
