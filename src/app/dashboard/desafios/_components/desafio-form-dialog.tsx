"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { LIVROS_BIBLIA, TIPOS_DESAFIO } from "@/lib/constants/biblia";

export type DesafioForm = {
  id?: string;
  title: string;
  description: string | null;
  type: string;
  draw_options: string[];
  unique_draw: boolean;
  points: number;
  is_active: boolean;
  start_date: string | null;
  end_date: string | null;
};

const vazio: DesafioForm = {
  title: "", description: "", type: "livro_biblia", draw_options: [], unique_draw: true,
  points: 0, is_active: true, start_date: null, end_date: null,
};

export function DesafioFormDialog({
  open, onOpenChange, initial, onSaved,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  initial?: DesafioForm;
  onSaved: (id: string) => void;
}) {
  const [form, setForm] = useState<DesafioForm>(vazio);
  const [opcoes, setOpcoes] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    const f = initial ?? vazio;
    setForm(f);
    setOpcoes((f.draw_options.length ? f.draw_options : f.type === "livro_biblia" ? LIVROS_BIBLIA : []).join("\n"));
  }, [open, initial]);

  const set = <K extends keyof DesafioForm>(k: K, v: DesafioForm[K]) => setForm((p) => ({ ...p, [k]: v }));

  const salvar = async () => {
    if (!form.title.trim()) return toast.error("Informe o título");
    setSaving(true);
    try {
      const res = await fetch(form.id ? `/api/desafios/${form.id}` : "/api/desafios", {
        method: form.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, draw_options: opcoes.split("\n") }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      onOpenChange(false);
      onSaved(json.id);
    } catch (e: any) {
      toast.error(e.message || "Erro ao salvar");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{form.id ? "Editar desafio" : "Novo desafio"}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label>Título</Label>
            <Input value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="Desafio do Livro" />
          </div>
          <div className="grid gap-2">
            <Label>Descrição</Label>
            <Textarea value={form.description ?? ""} onChange={(e) => set("description", e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Tipo do desafio</Label>
              <Select
                value={form.type}
                onValueChange={(v) => {
                  set("type", v);
                  if (v === "livro_biblia") setOpcoes(LIVROS_BIBLIA.join("\n"));
                }}
              >
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(TIPOS_DESAFIO).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Pontos (referência)</Label>
              <Input type="number" value={form.points} onChange={(e) => set("points", Number(e.target.value))} />
            </div>
            <div className="grid gap-2">
              <Label>Início</Label>
              <Input type="date" value={form.start_date?.slice(0, 10) ?? ""} onChange={(e) => set("start_date", e.target.value || null)} />
            </div>
            <div className="grid gap-2">
              <Label>Fim</Label>
              <Input type="date" value={form.end_date?.slice(0, 10) ?? ""} onChange={(e) => set("end_date", e.target.value || null)} />
            </div>
          </div>

          {form.type !== "sem_sorteio" && (
            <>
              <div className="grid gap-2">
                <Label>Itens da roleta (um por linha)</Label>
                <Textarea rows={6} value={opcoes} onChange={(e) => setOpcoes(e.target.value)} />
                <p className="text-xs text-muted-foreground">
                  {opcoes.split("\n").filter((s) => s.trim()).length} itens
                </p>
              </div>
              <div className="flex items-center justify-between">
                <Label>Não repetir itens já sorteados</Label>
                <Switch checked={form.unique_draw} onCheckedChange={(v) => set("unique_draw", v)} />
              </div>
            </>
          )}
          <div className="flex items-center justify-between">
            <Label>Desafio ativo</Label>
            <Switch checked={form.is_active} onCheckedChange={(v) => set("is_active", v)} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={salvar} disabled={saving}>{saving ? "Salvando..." : "Salvar"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
