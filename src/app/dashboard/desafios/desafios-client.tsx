"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Target, Users, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TIPOS_DESAFIO } from "@/lib/constants/biblia";
import { DesafioFormDialog } from "./_components/desafio-form-dialog";

export type DesafioResumo = {
  id: string;
  title: string;
  description: string | null;
  type: string;
  is_active: boolean;
  start_date: string | null;
  end_date: string | null;
  total: number;
  concluidos: number;
};

const fmt = (d: string | null) => (d ? new Date(d).toLocaleDateString("pt-BR", { timeZone: "UTC" }) : null);

export function DesafiosClient({ initialData }: { initialData: DesafioResumo[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [filtro, setFiltro] = useState("todos");

  const lista = initialData.filter((d) =>
    filtro === "todos" ? true : filtro === "ativos" ? d.is_active : !d.is_active,
  );

  return (
    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 px-4 lg:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Desafios</h1>
          <p className="text-muted-foreground">Cadastre desafios, participantes e faça sorteios na roleta.</p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> Novo desafio
        </Button>
      </div>

      <Tabs value={filtro} onValueChange={setFiltro}>
        <TabsList>
          <TabsTrigger value="todos">Todos</TabsTrigger>
          <TabsTrigger value="ativos">Ativos</TabsTrigger>
          <TabsTrigger value="inativos">Encerrados</TabsTrigger>
        </TabsList>
      </Tabs>

      {lista.length === 0 ? (
        <p className="text-muted-foreground py-10 text-center">Nenhum desafio encontrado.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {lista.map((d) => (
            <Link key={d.id} href={`/dashboard/desafios/${d.id}`}>
              <Card className="h-full transition hover:border-primary">
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="flex items-center gap-2">
                      <Target className="h-5 w-5 text-primary" /> {d.title}
                    </CardTitle>
                    <Badge variant={d.is_active ? "default" : "secondary"}>
                      {d.is_active ? "Ativo" : "Encerrado"}
                    </Badge>
                  </div>
                  <CardDescription>
                    {TIPOS_DESAFIO[d.type] ?? d.type}
                    {d.start_date && ` • ${fmt(d.start_date)}`}
                    {d.end_date && ` até ${fmt(d.end_date)}`}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {d.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2">{d.description}</p>
                  )}
                  <div className="flex gap-4 text-sm">
                    <span className="flex items-center gap-1">
                      <Users className="h-4 w-4" /> {d.total} participantes
                    </span>
                    <span className="flex items-center gap-1 text-green-600">
                      <CheckCircle2 className="h-4 w-4" /> {d.concluidos} concluíram
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      <DesafioFormDialog
        open={open}
        onOpenChange={setOpen}
        onSaved={(id) => {
          toast.success("Desafio criado!");
          router.push(`/dashboard/desafios/${id}`);
        }}
      />
    </div>
  );
}
