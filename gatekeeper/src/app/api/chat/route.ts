import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TOOLS, executeTool } from "./tools";

const SYSTEM_PROMPT = `You are the VSCode Lab AI assistant.
You have READ-ONLY access to the platform database via the provided tools.
When the user asks about users, projects, activity, or stats, ALWAYS use the tools to fetch real data before answering.
Do not invent data. Be concise and respond in the user's language.`;

type ChatMessage = {
  role: "system" | "user" | "assistant" | "tool";
  content: string;
  tool_calls?: Array<{
    id?: string;
    function: { name: string; arguments: Record<string, unknown> | string };
  }>;
  tool_call_id?: string;
};

const MAX_TOOL_ITERATIONS = 6;

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { messages, model = "gpt-oss:120b-cloud", conversationId } =
    (await req.json()) as {
      messages: ChatMessage[];
      model?: string;
      conversationId?: string;
    };

  // Resolve / create conversation for persistence
  let convId = conversationId;
  if (convId) {
    const owned = await prisma.conversation.findFirst({
      where: { id: convId, userId: session.user.id },
      select: { id: true },
    });
    if (!owned) convId = undefined;
  }
  if (!convId) {
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    const title = (lastUser?.content || "New conversation")
      .replace(/\s+/g, " ")
      .slice(0, 80);
    const created = await prisma.conversation.create({
      data: { userId: session.user.id, title, model },
    });
    convId = created.id;
  }

  // Persist the latest user message (assume client appended one this turn)
  const lastMsg = messages[messages.length - 1];
  if (lastMsg && lastMsg.role === "user" && lastMsg.content) {
    await prisma.chatMessage.create({
      data: {
        conversationId: convId,
        role: "user",
        content: lastMsg.content,
      },
    });
  }

  const ollamaUrl = process.env.OLLAMA_URL || "https://ollama.labshub.cc";
  const apiKey = process.env.OLLAMA_API_KEY;

  const conversation: ChatMessage[] = [
    { role: "system", content: SYSTEM_PROMPT },
    ...messages,
  ];

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (apiKey) headers["Authorization"] = `Bearer ${apiKey}`;

  for (let iter = 0; iter < MAX_TOOL_ITERATIONS; iter++) {
    let response: Response;
    try {
      response = await fetch(`${ollamaUrl}/api/chat`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          model,
          messages: conversation,
          tools: TOOLS,
          stream: false,
        }),
      });
    } catch (e) {
      return NextResponse.json(
        { error: `Ollama unreachable: ${e instanceof Error ? e.message : e}` },
        { status: 502 },
      );
    }

    if (!response.ok) {
      const body = await response.text();
      return NextResponse.json(
        { error: `Ollama error ${response.status}: ${body}` },
        { status: 500 },
      );
    }

    const data = (await response.json()) as { message: ChatMessage };
    const msg = data.message;
    conversation.push(msg);

    const toolCalls = msg.tool_calls ?? [];
    if (toolCalls.length === 0) {
      const content = msg.content || "";
      await prisma.chatMessage.create({
        data: { conversationId: convId, role: "assistant", content },
      });
      await prisma.conversation.update({
        where: { id: convId },
        data: { updatedAt: new Date(), model },
      });
      return NextResponse.json({
        message: { role: "assistant", content },
        conversationId: convId,
        iterations: iter + 1,
      });
    }

    for (const tc of toolCalls) {
      const fnName = tc.function?.name;
      const rawArgs = tc.function?.arguments ?? {};
      const args =
        typeof rawArgs === "string" ? safeJSON(rawArgs) : rawArgs;
      // Scope tool execution to the calling user so the LLM cannot exfiltrate
      // other users' data via list_users / get_project / get_recent_activity.
      // Admins keep full access.
      const result = await executeTool(fnName, args, {
        userId: session.user.id,
        role: session.user.role,
      });
      conversation.push({
        role: "tool",
        content: result,
        tool_call_id: tc.id,
      });
    }
  }

  return NextResponse.json(
    { error: "Tool iteration limit reached without final response" },
    { status: 500 },
  );
}

function safeJSON(s: string): Record<string, unknown> {
  try {
    return JSON.parse(s);
  } catch {
    return {};
  }
}
