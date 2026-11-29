"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TIPOS_DESAFIO } from "@/lib/constants/biblia";
import { Roleta } from "../../_components/roleta";

type Jovem = { id: string; name: string; nickname: string | null; photo_url: string | null };
type Participante = {
  id: string;
  youth: Jovem;
  drawn_item: string | null;
  status: string;
};

export function RoletaPageClient({
  desafio,
  initialParticipants,
}: {
  desafio: {
    id: string;
    title: string;
    type: string;
    draw_options: string[];
    unique_draw: boolean;
  };
  initialParticipants: Participante[];
}) {
  const [participantes, setParticipantes] = useState(initialParticipants);
  const temSorteio = desafio.type !== "sem_sorteio" && desafio.draw_options.length > 0;
  const [modo, setModo] = useState<"item_para_jovem" | "jovem">(
    temSorteio ? "item_para_jovem" : "jovem",
  );
  const [jovemSorteio, setJovemSorteio] = useState("");
  const [resultado, setResultado] = useState<{ valor: string; jovem?: string } | null>(null);

  const api = `/api/desafios/${desafio.id}/participantes`;

  const disponiveis = useMemo(() => {
    if (!desafio.unique_draw) return desafio.draw_options;
    const usados = new Set(participantes.map((p) => p.drawn_item).filter(Boolean));
    return desafio.draw_options.filter((o) => !usados.has(o));
  }, [desafio, participantes]);

  const semItem = participantes.filter((p) => !p.drawn_item);
  const sorteados = participantes.filter((p) => p.drawn_item);

  const onResultado = async (valor: string) => {
    if (modo === "item_para_jovem") {
      const alvo = participantes.find((p) => p.id === jovemSorteio);
      const res = await fetch(api, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ participant_id: jovemSorteio, drawn_item: valor }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Erro ao salvar resultado");
        return;
      }
      setParticipantes((prev) =>
        prev.map((p) => (p.id === jovemSorteio ? { ...p, drawn_item: json.drawn_item } : p)),
      );
      setResultado({ valor, jovem: alvo?.youth.name });
      toast.success(`${alvo?.youth.name} tirou: ${valor}`);
      setJovemSorteio("");
    } else {
      setResultado({ valor });
      toast.success(`Jovem sorteado: ${valor}`);
    }
  };

  const itensRoleta =
    modo === "item_para_jovem"
      ? disponiveis
      : participantes.map((p) => p.youth.nickname || p.youth.name);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-3 py-4 sm:gap-6 sm:px-6 sm:py-6">
      {/* Cabeçalho */}
      <div className="flex items-center gap-3">
        <Link href={`/dashboard/desafios/${desafio.id}`}>
          <Button variant="outline" size="icon" aria-label="Voltar para o desafio">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-bold tracking-tight sm:text-2xl">
            🎡 Roleta: {desafio.title}
          </h1>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {TIPOS_DESAFIO[desafio.type] ?? desafio.type}
            {temSorteio && ` • ${disponiveis.length}/${desafio.draw_options.length} disponíveis`}
          </p>
        </div>
      </div>

      {/* Controles */}
      <Card>
        <CardContent className="grid gap-4 py-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label>Tipo de sorteio</Label>
            <Select
              value={modo}
              onValueChange={(v) => {
                setModo(v as typeof modo);
                setResultado(null);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper">
                <SelectItem value="item_para_jovem" disabled={!temSorteio}>
                  Selecionar jovem e sortear item {desafio.type === "livro_biblia" && "(livro)"}
                </SelectItem>
                <SelectItem value="jovem">Sortear um jovem entre os participantes</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {modo === "item_para_jovem" && (
            <div className="grid gap-2">
              <Label>Jovem</Label>
              <Select value={jovemSorteio} onValueChange={setJovemSorteio}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Selecione o jovem" />
                </SelectTrigger>
                <SelectContent position="popper" className="max-h-64">
                  {semItem.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.youth.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {semItem.length === 0 && (
                <p className="text-xs text-muted-foreground">
                  Todos os participantes já foram sorteados.
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Resultado em destaque */}
      {resultado && (
        <div className="rounded-xl border-2 border-primary bg-primary/10 px-4 py-5 text-center shadow-sm">
          <p className="flex items-center justify-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground sm:text-sm">
            <Sparkles className="h-4 w-4 text-primary" />
            {resultado.jovem ? `Sorteado para ${resultado.jovem}` : "Resultado do sorteio"}
          </p>
          <p className="mt-1 text-2xl font-extrabold tracking-tight sm:text-4xl">
            {resultado.valor}
          </p>
        </div>
      )}

      {/* Roleta grande e responsiva */}
      <Card>
        <CardContent className="flex flex-col items-center justify-center px-3 py-6 sm:px-6 sm:py-8">
          <Roleta
            items={itensRoleta}
            disabled={modo === "item_para_jovem" && !jovemSorteio}
            onResult={onResultado}
            label={
              modo === "item_para_jovem" && !jovemSorteio
                ? "Selecione um jovem"
                : "Girar roleta"
            }
            wheelClassName="max-w-[min(88vw,540px)]"
          />
        </CardContent>
      </Card>

      {/* Histórico de sorteados */}
      {temSorteio && sorteados.length > 0 && (
        <Card>
          <CardContent className="py-4">
            <div className="mb-3 flex items-center justify-between">
              <Label className="text-base">Já sorteados</Label>
              <Badge variant="secondary">{sorteados.length}</Badge>
            </div>
            <ul className="grid gap-2 text-sm sm:grid-cols-2">
              {sorteados.map((p) => (
                <li
                  key={p.id}
                  className="flex items-center justify-between rounded-md border px-3 py-2"
                >
                  <span className="truncate pr-2">{p.youth.name}</span>
                  <Badge variant="outline" className="shrink-0 font-medium">
                    {p.drawn_item}
                  </Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
