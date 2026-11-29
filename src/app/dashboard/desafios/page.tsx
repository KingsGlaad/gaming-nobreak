import { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { DesafiosClient } from "./desafios-client";

export const metadata: Metadata = {
  title: "Desafios | Dashboard Gaming Nobreak",
  description: "Gerenciamento de desafios.",
};

export const dynamic = "force-dynamic";

export default async function DesafiosPage() {
  const desafios = await prisma.challenge.findMany({
    orderBy: [{ is_active: "desc" }, { created_at: "desc" }],
    include: { participants: { select: { status: true } } },
  });

  const data = desafios.map((d) => ({
    id: d.id,
    title: d.title,
    description: d.description,
    type: d.type,
    is_active: d.is_active,
    start_date: d.start_date?.toISOString() ?? null,
    end_date: d.end_date?.toISOString() ?? null,
    total: d.participants.length,
    concluidos: d.participants.filter((p) => p.status === "concluido").length,
  }));

  return <DesafiosClient initialData={data} />;
}
