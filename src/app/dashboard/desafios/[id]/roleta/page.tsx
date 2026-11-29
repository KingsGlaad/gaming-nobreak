import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { RoletaPageClient } from "./roleta-page-client";

export const dynamic = "force-dynamic";

export default async function DesafioRoletaPage(props: { params: Promise<{ id: string }> }) {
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

  return (
    <RoletaPageClient
      desafio={{
        id: desafio.id,
        title: desafio.title,
        type: desafio.type,
        draw_options: desafio.draw_options,
        unique_draw: desafio.unique_draw,
      }}
      initialParticipants={desafio.participants.map((p) => ({
        id: p.id,
        youth: p.youth,
        drawn_item: p.drawn_item,
        status: p.status,
      }))}
    />
  );
}
