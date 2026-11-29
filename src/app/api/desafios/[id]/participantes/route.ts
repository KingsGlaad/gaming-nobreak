import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type Ctx = { params: Promise<{ id: string }> };

const include = { youth: { select: { id: true, name: true, nickname: true, photo_url: true } } };

// Adiciona participantes (youth_ids: string[])
export async function POST(req: NextRequest, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const { youth_ids } = await req.json();
    if (!Array.isArray(youth_ids) || youth_ids.length === 0)
      return NextResponse.json({ error: "Selecione ao menos um jovem" }, { status: 400 });
    await prisma.challengeParticipant.createMany({
      data: youth_ids.map((youth_id: string) => ({ challenge_id: id, youth_id })),
      skipDuplicates: true,
    });
    const list = await prisma.challengeParticipant.findMany({
      where: { challenge_id: id },
      include,
      orderBy: { created_at: "asc" },
    });
    return NextResponse.json(list, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 });
  }
}

// Atualiza participante: { participant_id, drawn_item?, status?, notes? }
export async function PATCH(req: NextRequest, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const body = await req.json();
    const participant = await prisma.challengeParticipant.findFirst({
      where: { id: body.participant_id, challenge_id: id },
    });
    if (!participant) return NextResponse.json({ error: "Participante não encontrado" }, { status: 404 });

    if (body.drawn_item) {
      const challenge = await prisma.challenge.findUnique({ where: { id } });
      if (challenge?.unique_draw) {
        const taken = await prisma.challengeParticipant.findFirst({
          where: { challenge_id: id, drawn_item: body.drawn_item, NOT: { id: participant.id } },
        });
        if (taken) return NextResponse.json({ error: "Item já sorteado para outro jovem" }, { status: 409 });
      }
    }

    const data: any = {};
    if (body.drawn_item !== undefined) data.drawn_item = body.drawn_item || null;
    if (body.notes !== undefined) data.notes = body.notes || null;
    if (body.status !== undefined) {
      data.status = body.status;
      data.completed_at = body.status === "concluido" ? new Date() : null;
    }
    const updated = await prisma.challengeParticipant.update({
      where: { id: participant.id },
      data,
      include,
    });
    return NextResponse.json(updated);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const participant_id = req.nextUrl.searchParams.get("participant_id");
    await prisma.challengeParticipant.deleteMany({ where: { id: participant_id || "", challenge_id: id } });
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 });
  }
}
