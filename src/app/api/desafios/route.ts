import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizeChallenge } from "@/lib/services/desafios";

export async function GET() {
  const data = await prisma.challenge.findMany({
    orderBy: [{ is_active: "desc" }, { created_at: "desc" }],
    include: { participants: { select: { status: true } } },
  });
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  try {
    const data = normalizeChallenge(await req.json());
    if (!data.title) return NextResponse.json({ error: "Título é obrigatório" }, { status: 400 });
    const created = await prisma.challenge.create({ data });
    return NextResponse.json(created, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 });
  }
}
