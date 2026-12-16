"use client";

import { useState } from "react";

const STARTER_PROBLEMS = [
  {
    label: "Binary Search Bug",
    text: "I wrote binary search in Python, but it gets stuck in an infinite loop when target is not in the array:\n\nwhile left <= right:\n    mid = (left + right) // 2\n    if nums[mid] == target: return mid\n    elif nums[mid] < target: left = mid\n    else: right = mid\n\nI think my pointer updates are wrong, can you help me spot why?",
  },
  {
    label: "Recursion Time Complexity",
    text: "Why is naive recursive Fibonacci O(2^n) instead of O(n)? I know it calls itself twice, so I guess it doubles each step, but I'm not sure how to prove it.",
  },
];

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSend(overridePrompt?: string) {
    const activePrompt = overridePrompt ?? prompt;
    if (!activePrompt.trim() || loading) return;

    setReply("");
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: activePrompt }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Something went wrong.");
      } else {
        setReply(data.reply ?? "");
      }
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-2xl space-y-5 p-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">Socratic CS Tutor</h1>
        <p className="text-sm text-gray-600">
          Paste a coding or algorithms problem and your current thought process.
          I won&apos;t give you the answer—I&apos;ll ask one guiding question to
          help you solve it yourself.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {STARTER_PROBLEMS.map((sample) => (
          <button
            key={sample.label}
            type="button"
            onClick={() => {
              setPrompt(sample.text);
              void handleSend(sample.text);
            }}
            className="rounded border border-gray-300 px-3 py-1 text-xs font-medium hover:bg-gray-100"
          >
            Try: {sample.label}
          </button>
        ))}
      </div>

      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          void handleSend();
        }}
      >
        <label className="sr-only" htmlFor="prompt">
          Your problem and current attempt
        </label>
        <textarea
          id="prompt"
          className="w-full rounded border p-3 text-sm"
          rows={5}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Paste a CS problem and explain where you're stuck..."
          required
        />
        <button
          className="rounded bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          type="submit"
          disabled={loading || !prompt.trim()}
        >
          {loading ? "Thinking..." : "Ask Tutor"}
        </button>
      </form>

      {loading && <p className="text-sm text-gray-500">Analyzing your approach...</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
      {reply && (
        <div className="whitespace-pre-wrap rounded border bg-gray-50 p-4 text-sm leading-relaxed">
          {reply}
        </div>
      )}
    </main>
  );
}
