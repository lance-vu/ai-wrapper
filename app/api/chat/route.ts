export const maxDuration = 60;

type ChatCompletionResponse = {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
  }>;
};

function getProviderError(data: unknown): string | undefined {
  if (Array.isArray(data)) {
    for (const item of data) {
      const message = getProviderError(item);
      if (message) return message;
    }
  }

  if (typeof data === "object" && data !== null) {
    const record = data as Record<string, unknown>;
    if (typeof record.message === "string") return record.message;
    if ("error" in record) return getProviderError(record.error);
  }

  return undefined;
}

export async function POST(req: Request) {
  let body: unknown;

  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "invalid JSON body" }, { status: 400 });
  }

  const prompt =
    typeof body === "object" && body !== null && "prompt" in body
      ? body.prompt
      : undefined;

  if (typeof prompt !== "string" || !prompt.trim()) {
    return Response.json({ error: "prompt required" }, { status: 400 });
  }

  const model = process.env.LLM_MODEL?.trim();
  const apiKey = process.env.LLM_API_KEY?.trim();

  if (!model || !apiKey) {
    return Response.json(
      { error: "LLM_MODEL and LLM_API_KEY must be configured" },
      { status: 500 },
    );
  }

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: {
          "x-goog-api-key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          system_instruction: {
            parts: [
              {
                text: "You are a strict Socratic Computer Science and Algorithms tutor. NEVER provide complete, copy-pasteable code solutions or final answers, even if the student begs or asks directly. Instead: 1) Briefly validate what is right in the student's current thinking. 2) Pinpoint the single conceptual gap or bug without spoiling the fix. 3) Ask strictly ONE short, guiding question that nudges them toward the next logical step. Keep responses concise (under 120 words).",
              },
            ],
          },
          contents: [{ parts: [{ text: prompt.trim() }] }],
        }),

        signal: AbortSignal.timeout(30000),
      },
    );

    const data: unknown = await res.json().catch(() => null);

    if (!res.ok) {
      const providerMessage = getProviderError(data);
      const message = providerMessage?.toLowerCase().includes("valid api key")
        ? "Gemini rejected the API key. Check that LLM_API_KEY is a valid Gemini API key enabled for the Gemini API."
        : providerMessage || `provider returned ${res.status}`;
      return Response.json({ error: message.slice(0, 300) }, { status: 502 });
    }

    const parts = (data as ChatCompletionResponse | null)?.candidates?.[0]
      ?.content?.parts;
    const reply = parts
      ?.map((part) => part.text)
      .filter((text): text is string => typeof text === "string")
      .join("");
    if (!reply) {
      return Response.json(
        { error: "provider returned an invalid response" },
        { status: 502 },
      );
    }

    return Response.json({ reply });
  } catch (error) {
    const message =
      error instanceof Error && error.name === "TimeoutError"
        ? "provider request timed out"
        : "could not reach the AI provider";
    return Response.json({ error: message }, { status: 502 });
  }
}
