import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { DesafioDetalheClient } from "./desafio-detalhe-client";

export const dynamic = "force-dynamic";

export default async function DesafioPage(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;

  const desafio = await prisma.challenge.findUnique({
    where: { id },
    include: {
      participants: {
        include: { youth: { select: { id: true, name: true, nickname: true, photo_url: true } } },
        orderBy: { created_at: "asc" },
      },
    },
  });
  if (!desafio) notFound();

  const jovens = await prisma.youth.findMany({
    where: { status: "active" },
    select: { id: true, name: true, nickname: true, photo_url: true },
    orderBy: { name: "asc" },
  });

  const { participants, ...rest } = desafio;

  return (
    <DesafioDetalheClient
      desafio={{
        ...rest,
        start_date: rest.start_date?.toISOString() ?? null,
        end_date: rest.end_date?.toISOString() ?? null,
      }}
      initialParticipants={participants.map((p) => ({
        id: p.id,
        youth: p.youth,
        drawn_item: p.drawn_item,
        status: p.status,
        notes: p.notes,
        completed_at: p.completed_at?.toISOString() ?? null,
      }))}
      jovens={jovens}
    />
  );
}
