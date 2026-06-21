"use client";

import { useState } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Textarea } from "@/components/ui/textarea";

export default function AIPage() {
  const [prompt, setPrompt] = useState("");
  const [responseText, setResponseText] = useState("");
  const [error, setError] = useState("");
  const [loadingMode, setLoadingMode] = useState("");

  async function run(mode: "chat" | "summarize" | "explain" | "quiz") {
    setLoadingMode(mode);
    setError("");

    const response = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, mode })
    });
    const data = await response.json();
    setLoadingMode("");

    if (!response.ok) {
      setError(data.error || "Could not generate response");
      return;
    }

    setResponseText(data.response);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="AI Study Assistant"
        title="Learn faster with structured help"
        description="Ask a question, summarize notes, simplify difficult ideas, or generate a short quiz from your study material."
      />

      <div className="grid gap-6 xl:grid-cols-[0.95fr,1.05fr]">
        <Card className="p-6">
          <h2 className="text-xl font-semibold">Ask the assistant</h2>
          <Textarea
            className="mt-5 min-h-56"
            placeholder="Paste your notes, topic, or question here..."
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
          />
          <div className="mt-5 flex flex-wrap gap-3">
            <Button onClick={() => run("chat")} disabled={!prompt || Boolean(loadingMode)}>
              {loadingMode === "chat" ? "Thinking..." : "Ask"}
            </Button>
            <Button variant="secondary" onClick={() => run("summarize")} disabled={!prompt || Boolean(loadingMode)}>
              {loadingMode === "summarize" ? "Summarizing..." : "Summarize"}
            </Button>
            <Button variant="secondary" onClick={() => run("explain")} disabled={!prompt || Boolean(loadingMode)}>
              {loadingMode === "explain" ? "Explaining..." : "Explain"}
            </Button>
            <Button variant="secondary" onClick={() => run("quiz")} disabled={!prompt || Boolean(loadingMode)}>
              {loadingMode === "quiz" ? "Building quiz..." : "Generate Quiz"}
            </Button>
          </div>
          {error ? (
            <Alert variant="error" className="mt-4">
              {error}
            </Alert>
          ) : null}
        </Card>

        <Card className="p-6">
          <h2 className="text-xl font-semibold">Assistant response</h2>
          <div className="mt-5 rounded-2xl border border-white/10 bg-slate-950/50 p-5">
            <pre className="whitespace-pre-wrap text-sm leading-7 text-slate-100">
              {responseText || "Your AI response will appear here."}
            </pre>
          </div>
        </Card>
      </div>
    </div>
  );
}
