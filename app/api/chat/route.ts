export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json().catch(() => ({}));
    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return Response.json({ error: "prompt required" }, { status: 400 });
    }

    const res = await fetch(`${process.env.LLM_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.LLM_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.LLM_MODEL,
        messages: [{ role: "user", content: prompt }],
      }),
      signal: AbortSignal.timeout(30000),
    });

    if (!res.ok) {
      const t = await res.text();
      return Response.json(
        { error: `provider ${res.status}: ${t.slice(0, 300)}` },
        { status: 500 }
      );
    }

    const data = await res.json();
    return Response.json({
      reply: data.choices?.[0]?.message?.content ?? "",
    });
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 500 });
  }
}
