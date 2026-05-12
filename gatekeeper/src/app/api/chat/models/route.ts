import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ollamaUrl = process.env.OLLAMA_URL || "https://ollama.labshub.cc";
  const apiKey = process.env.OLLAMA_API_KEY;

  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (apiKey) {
      headers["Authorization"] = `Bearer ${apiKey}`;
    }

    const response = await fetch(`${ollamaUrl}/api/tags`, { headers });

    if (!response.ok) {
      const body = await response.text();
      return NextResponse.json(
        {
          error: `Ollama responded ${response.status}: ${body}`,
          hint: !apiKey
            ? "Set OLLAMA_API_KEY in .env if the server requires it."
            : undefined,
        },
        { status: response.status },
      );
    }

    const data = await response.json();
    // Ollama returns { models: [{ name, size, modified_at, details: { ... } }, ...] }
    return NextResponse.json({ models: data.models || [] });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
