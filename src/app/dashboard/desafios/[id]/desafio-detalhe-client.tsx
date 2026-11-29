"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, CheckCircle2, Maximize2, Pencil, Trash2, UserPlus, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { TIPOS_DESAFIO } from "@/lib/constants/biblia";
import { DesafioFormDialog, DesafioForm } from "../_components/desafio-form-dialog";
import { Roleta } from "../_components/roleta";

type Jovem = { id: string; name: string; nickname: string | null; photo_url: string | null };
type Participante = {
  id: string;
  youth: Jovem;
  drawn_item: string | null;
  status: string;
  notes: string | null;
  completed_at: string | null;
};

const fmt = (d: string | null) => (d ? new Date(d).toLocaleDateString("pt-BR", { timeZone: "UTC" }) : "—");

export function DesafioDetalheClient({
  desafio, initialParticipants, jovens,
}: {
  desafio: DesafioForm & { id: string };
  initialParticipants: Participante[];
  jovens: Jovem[];
}) {
  const router = useRouter();
  const [participantes, setParticipantes] = useState(initialParticipants);
  const [editOpen, setEditOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [selecionados, setSelecionados] = useState<string[]>([]);
  const [busca, setBusca] = useState("");
  const [modo, setModo] = useState<"item_para_jovem" | "jovem">("item_para_jovem");
  const [jovemSorteio, setJovemSorteio] = useState<string>("");
  const [resultado, setResultado] = useState<string | null>(null);

  const api = `/api/desafios/${desafio.id}/participantes`;
  const temSorteio = desafio.type !== "sem_sorteio" && desafio.draw_options.length > 0;
  const concluidos = participantes.filter((p) => p.status === "concluido").length;

  const disponiveis = useMemo(() => {
    if (!desafio.unique_draw) return desafio.draw_options;
    const usados = new Set(participantes.map((p) => p.drawn_item).filter(Boolean));
    return desafio.draw_options.filter((o) => !usados.has(o));
  }, [desafio, participantes]);

  const semItem = participantes.filter((p) => !p.drawn_item);
  const naoParticipantes = jovens.filter(
    (j) => !participantes.some((p) => p.youth.id === j.id) &&
      (j.name + " " + (j.nickname ?? "")).toLowerCase().includes(busca.toLowerCase()),
  );

  const atualizar = async (participant_id: string, data: Record<string, unknown>) => {
    const res = await fetch(api, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ participant_id, ...data }),
    });
    const json = await res.json();
    if (!res.ok) {
      toast.error(json.error || "Erro ao atualizar");
      return false;
    }
    setParticipantes((prev) => prev.map((p) => (p.id === participant_id ? { ...p, ...json, completed_at: json.completed_at } : p)));
    return true;
  };

  const adicionar = async () => {
    if (!selecionados.length) return;
    const res = await fetch(api, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ youth_ids: selecionados }),
    });
    const json = await res.json();
    if (!res.ok) return toast.error(json.error);
    setParticipantes(json);
    setSelecionados([]);
    setAddOpen(false);
    toast.success("Participantes adicionados!");
  };

  const remover = async (p: Participante) => {
    if (!confirm(`Remover ${p.youth.name} do desafio?`)) return;
    await fetch(`${api}?participant_id=${p.id}`, { method: "DELETE" });
    setParticipantes((prev) => prev.filter((x) => x.id !== p.id));
  };

  const excluirDesafio = async () => {
    if (!confirm("Excluir este desafio e todos os seus dados?")) return;
    await fetch(`/api/desafios/${desafio.id}`, { method: "DELETE" });
    toast.success("Desafio excluído");
    router.push("/dashboard/desafios");
    router.refresh();
  };

  const onResultado = async (valor: string) => {
    setResultado(valor);
    if (modo === "item_para_jovem") {
      const ok = await atualizar(jovemSorteio, { drawn_item: valor });
      if (ok) {
        const nome = participantes.find((p) => p.id === jovemSorteio)?.youth.name;
        toast.success(`${nome} tirou: ${valor}`);
        setJovemSorteio("");
      }
    } else {
      toast.success(`Jovem sorteado: ${valor}`);
    }
  };

  const itensRoleta =
    modo === "item_para_jovem"
      ? disponiveis
      : participantes.map((p) => p.youth.nickname || p.youth.name);

  return (
    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 px-4 lg:px-6">
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/desafios">
            <Button variant="outline" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
          </Link>
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
              {desafio.title}
              <Badge variant={desafio.is_active ? "default" : "secondary"}>
                {desafio.is_active ? "Ativo" : "Encerrado"}
              </Badge>
            </h1>
            <p className="text-muted-foreground">
              {TIPOS_DESAFIO[desafio.type] ?? desafio.type} • {fmt(desafio.start_date)} até {fmt(desafio.end_date)}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Link href={`/dashboard/desafios/${desafio.id}/roleta`}>
            <Button variant="outline">
              <Maximize2 className="mr-2 h-4 w-4" /> Página da Roleta
            </Button>
          </Link>
          <Button variant="outline" onClick={() => setEditOpen(true)}><Pencil className="mr-2 h-4 w-4" />Editar</Button>
          <Button variant="destructive" size="icon" onClick={excluirDesafio}><Trash2 className="h-4 w-4" /></Button>
        </div>
      </div>

      {desafio.description && <p className="text-sm whitespace-pre-line">{desafio.description}</p>}

      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Participantes</CardTitle></CardHeader>
          <CardContent className="text-3xl font-bold">{participantes.length}</CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Concluíram</CardTitle></CardHeader>
          <CardContent className="text-3xl font-bold text-green-600">{concluidos}</CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Pontos</CardTitle></CardHeader>
          <CardContent className="text-3xl font-bold">{desafio.points}</CardContent></Card>
      </div>

      <Tabs defaultValue="participantes">
        <TabsList>
          <TabsTrigger value="participantes"><Users className="mr-1 h-4 w-4" />Participantes</TabsTrigger>
          <TabsTrigger value="concluidos"><CheckCircle2 className="mr-1 h-4 w-4" />Concluídos</TabsTrigger>
          <TabsTrigger value="roleta">🎡 Roleta</TabsTrigger>
        </TabsList>

        {/* PARTICIPANTES */}
        <TabsContent value="participantes" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => setAddOpen(true)}><UserPlus className="mr-2 h-4 w-4" />Adicionar jovens</Button>
          </div>
          {participantes.length === 0 ? (
            <p className="py-10 text-center text-muted-foreground">Nenhum participante ainda.</p>
          ) : (
            <div className="grid gap-3">
              {participantes.map((p) => (
                <Card key={p.id}>
                  <CardContent className="flex flex-wrap items-center gap-4 py-3">
                    <Avatar>
                      <AvatarImage src={p.youth.photo_url ?? undefined} />
                      <AvatarFallback>{p.youth.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-40 flex-1">
                      <p className="font-medium">{p.youth.name}</p>
                      {p.youth.nickname && <p className="text-xs text-muted-foreground">@{p.youth.nickname}</p>}
                    </div>
                    {temSorteio && (
                      <div className="min-w-44">
                        <Label className="text-xs text-muted-foreground">Sorteado</Label>
                        <Select
                          value={p.drawn_item ?? "__none"}
                          onValueChange={(v) => atualizar(p.id, { drawn_item: v === "__none" ? null : v })}
                        >
                          <SelectTrigger className="h-8 w-full"><SelectValue /></SelectTrigger>
                          <SelectContent position="popper" className="max-h-64">
                            <SelectItem value="__none">— Não sorteado —</SelectItem>
                            {desafio.draw_options.map((o) => (
                              <SelectItem key={o} value={o}>{o}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                    <Input
                      className="h-8 min-w-40 flex-1"
                      placeholder="Observações"
                      defaultValue={p.notes ?? ""}
                      onBlur={(e) => e.target.value !== (p.notes ?? "") && atualizar(p.id, { notes: e.target.value })}
                    />
                    <Button
                      size="sm"
                      variant={p.status === "concluido" ? "default" : "outline"}
                      className={p.status === "concluido" ? "bg-green-600 hover:bg-green-700" : ""}
                      onClick={() => atualizar(p.id, { status: p.status === "concluido" ? "participando" : "concluido" })}
                    >
                      <CheckCircle2 className="mr-1 h-4 w-4" />
                      {p.status === "concluido" ? "Concluído" : "Marcar concluído"}
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => remover(p)}><X className="h-4 w-4" /></Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* CONCLUÍDOS */}
        <TabsContent value="concluidos">
          {concluidos === 0 ? (
            <p className="py-10 text-center text-muted-foreground">Ninguém concluiu ainda.</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {participantes.filter((p) => p.status === "concluido").map((p) => (
                <Card key={p.id}>
                  <CardContent className="flex items-center gap-3 py-3">
                    <CheckCircle2 className="h-6 w-6 text-green-600" />
                    <div>
                      <p className="font-medium">{p.youth.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {p.drawn_item && `${p.drawn_item} • `}
                        {p.completed_at && new Date(p.completed_at).toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* ROLETA */}
        <TabsContent value="roleta">
          <Card>
            <CardContent className="grid gap-8 py-6 lg:grid-cols-[1fr_auto]">
              <div className="space-y-4">
                <div className="grid gap-2">
                  <Label>Tipo de sorteio</Label>
                  <Select value={modo} onValueChange={(v) => { setModo(v as typeof modo); setResultado(null); }}>
                    <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>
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
                      <SelectTrigger className="w-full"><SelectValue placeholder="Selecione o jovem" /></SelectTrigger>
                      <SelectContent position="popper" className="max-h-64">
                        {semItem.map((p) => (
                          <SelectItem key={p.id} value={p.id}>{p.youth.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {semItem.length === 0 && (
                      <p className="text-xs text-muted-foreground">Todos os participantes já foram sorteados.</p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {disponiveis.length} de {desafio.draw_options.length} itens disponíveis
                    </p>
                  </div>
                )}

                {resultado && (
                  <div className="rounded-lg border-2 border-primary bg-primary/10 p-6 text-center">
                    <p className="text-sm text-muted-foreground">Resultado</p>
                    <p className="text-3xl font-bold">{resultado}</p>
                  </div>
                )}

                {temSorteio && participantes.some((p) => p.drawn_item) && (
                  <div>
                    <Label>Já sorteados</Label>
                    <ul className="mt-2 space-y-1 text-sm">
                      {participantes.filter((p) => p.drawn_item).map((p) => (
                        <li key={p.id} className="flex justify-between border-b py-1">
                          <span>{p.youth.name}</span>
                          <span className="font-medium">{p.drawn_item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              <Roleta
                items={itensRoleta}
                disabled={modo === "item_para_jovem" && !jovemSorteio}
                onResult={onResultado}
                label={modo === "item_para_jovem" && !jovemSorteio ? "Selecione um jovem" : "Girar roleta"}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Adicionar jovens */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-h-[85vh] sm:max-w-md">
          <DialogHeader><DialogTitle>Adicionar participantes</DialogTitle></DialogHeader>
          <Input placeholder="Buscar jovem..." value={busca} onChange={(e) => setBusca(e.target.value)} />
          <div className="flex justify-between text-sm">
            <button className="text-primary" onClick={() => setSelecionados(naoParticipantes.map((j) => j.id))}>Selecionar todos</button>
            <span>{selecionados.length} selecionados</span>
          </div>
          <div className="max-h-[45vh] space-y-1 overflow-y-auto">
            {naoParticipantes.map((j) => (
              <label key={j.id} className="flex cursor-pointer items-center gap-3 rounded p-2 hover:bg-muted">
                <Checkbox
                  checked={selecionados.includes(j.id)}
                  onCheckedChange={(c) =>
                    setSelecionados((prev) => (c ? [...prev, j.id] : prev.filter((x) => x !== j.id)))
                  }
                />
                <span>{j.name}</span>
                {j.nickname && <span className="text-xs text-muted-foreground">@{j.nickname}</span>}
              </label>
            ))}
            {naoParticipantes.length === 0 && <p className="py-4 text-center text-sm text-muted-foreground">Nenhum jovem disponível.</p>}
          </div>
          <DialogFooter>
            <Button onClick={adicionar} disabled={!selecionados.length}>Adicionar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <DesafioFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        initial={desafio}
        onSaved={() => {
          toast.success("Desafio atualizado!");
          router.refresh();
        }}
      />
    </div>
  );
}
