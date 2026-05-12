import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const PRIORITIES = new Set(["low", "medium", "high"]);
const STATUSES = new Set(["in_progress", "scheduled", "completed"]);

function parseDate(v: unknown): Date | null | undefined {
  if (v === null) return null;
  if (typeof v !== "string" || !v) return undefined;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const todos = await prisma.todo.findMany({
    where: { userId: session.user.id },
    orderBy: [{ status: "asc" }, { dueDate: "asc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ todos });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const title = typeof body.title === "string" ? body.title.trim() : "";
  if (!title) return NextResponse.json({ error: "Title required" }, { status: 400 });
  if (title.length > 280) return NextResponse.json({ error: "Title too long" }, { status: 400 });

  const description =
    typeof body.description === "string" ? body.description.trim().slice(0, 1000) || null : null;
  const priority = PRIORITIES.has(body.priority) ? body.priority : "medium";
  const status = STATUSES.has(body.status) ? body.status : "in_progress";
  const dueDate = parseDate(body.dueDate);

  const todo = await prisma.todo.create({
    data: {
      userId: session.user.id,
      title,
      description,
      priority,
      status,
      dueDate: dueDate ?? null,
      done: status === "completed",
    },
  });
  return NextResponse.json(todo, { status: 201 });
}

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  if (typeof body.id !== "string") {
    return NextResponse.json({ error: "id required" }, { status: 400 });
  }

  const existing = await prisma.todo.findFirst({
    where: { id: body.id, userId: session.user.id },
  });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const data: Record<string, unknown> = {};
  if (typeof body.title === "string" && body.title.trim()) {
    data.title = body.title.trim().slice(0, 280);
  }
  if (body.description !== undefined) {
    data.description =
      typeof body.description === "string"
        ? body.description.trim().slice(0, 1000) || null
        : null;
  }
  if (PRIORITIES.has(body.priority)) data.priority = body.priority;
  if (STATUSES.has(body.status)) {
    data.status = body.status;
    data.done = body.status === "completed";
  }
  if (body.dueDate !== undefined) {
    const d = parseDate(body.dueDate);
    if (d !== undefined) data.dueDate = d;
  }
  if (typeof body.done === "boolean" && data.status === undefined) {
    data.done = body.done;
    data.status = body.done ? "completed" : existing.status === "completed" ? "in_progress" : existing.status;
  }

  const todo = await prisma.todo.update({ where: { id: body.id }, data });
  return NextResponse.json(todo);
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await req.json();
  if (typeof id !== "string") {
    return NextResponse.json({ error: "id required" }, { status: 400 });
  }

  const existing = await prisma.todo.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.todo.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
