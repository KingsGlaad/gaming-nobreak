import { LIVROS_BIBLIA } from "@/lib/constants/biblia";

export function normalizeChallenge(body: any) {
  const type = body.type || "personalizado";
  let draw_options: string[] = Array.isArray(body.draw_options)
    ? body.draw_options.map((s: string) => String(s).trim()).filter(Boolean)
    : [];
  if (type === "livro_biblia" && draw_options.length === 0) draw_options = LIVROS_BIBLIA;
  if (type === "sem_sorteio") draw_options = [];
  return {
    title: String(body.title || "").trim(),
    description: body.description || null,
    type,
    draw_options,
    unique_draw: body.unique_draw ?? true,
    points: Number(body.points) || 0,
    is_active: body.is_active ?? true,
    start_date: body.start_date ? new Date(body.start_date) : null,
    end_date: body.end_date ? new Date(body.end_date) : null,
  };
}

