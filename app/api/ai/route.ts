import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/api";
import { aiSchema } from "@/lib/validators/core";

function buildPrompt(prompt: string, mode: "chat" | "summarize" | "explain" | "quiz") {
  if (mode === "summarize") {
    return `Summarize this study content into concise bullet points with key takeaways:\n\n${prompt}`;
  }

  if (mode === "explain") {
    return `Explain this topic in simple student-friendly language with one example:\n\n${prompt}`;
  }

  if (mode === "quiz") {
    return `Generate a short quiz with 5 questions and answers based on this content:\n\n${prompt}`;
  }

  return prompt;
}

export async function POST(request: Request) {
  try {
    await getSessionUser();
    const body = await request.json();
    const { prompt, mode } = aiSchema.parse(body);

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        {
          response:
            "OpenAI API key is not configured yet. Add OPENAI_API_KEY to your environment to enable the assistant."
        },
        { status: 200 }
      );
    }

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        input: buildPrompt(prompt, mode)
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json({ error: `OpenAI request failed: ${errorText}` }, { status: 500 });
    }

    const data = await response.json();
    const text =
      data.output_text ||
      data.output?.flatMap((item: { content?: Array<{ text?: string }> }) => item.content || []).map((item: { text?: string }) => item.text).join("\n") ||
      "No response generated.";

    return NextResponse.json({ response: text });
  } catch (error) {
    if (error instanceof NextResponse) {
      return error;
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not generate AI response" },
      { status: 400 }
    );
  }
}
