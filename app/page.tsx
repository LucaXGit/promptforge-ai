"use client";

import { useState } from "react";

type PromptItem = {
  title: string;
  content: string;
};

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [prompts, setPrompts] = useState<PromptItem[]>([]);
  const [loading, setLoading] = useState(false);

  const generatePrompts = async () => {
    try {
      setLoading(true);

      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userPrompt: prompt,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setPrompts(data.result.prompts);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const copyPrompt = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <main className="min-h-screen bg-black text-white p-10">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-5xl font-bold mb-8">
          AI Prompt Generator
        </h1>

        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe lo que quieres pedirle a la IA..."
          className="w-full h-40 border border-zinc-700 rounded-xl p-4 bg-zinc-900 outline-none"
        />

        <button
          onClick={generatePrompts}
          disabled={loading}
          className="mt-4 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 transition"
        >
          {loading ? "Generating..." : "Generate Prompts"}
        </button>

        {prompts.length > 0 && (
          <div className="mt-10 space-y-6">
            {prompts.map((promptItem, index) => (
              <div
                key={index}
                className="bg-zinc-900 border border-zinc-800 rounded-xl p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold">
                    {promptItem.title}
                  </h2>

                  <button
                    onClick={() => copyPrompt(promptItem.content)}
                    className="px-4 py-2 rounded-lg bg-zinc-700 hover:bg-zinc-600 transition"
                  >
                    Copy
                  </button>
                </div>

                <p className="whitespace-pre-wrap leading-relaxed">
                  {promptItem.content}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}