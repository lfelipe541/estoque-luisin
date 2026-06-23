import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { fmtDate } from "@/lib/format";
import { Plus } from "lucide-react";

type Tat = { id: string; data: string; cliente: string; projeto: string | null; duracao_horas: number; ml_tinta_consumida: number };

export const Route = createFileRoute("/app/tatuagens")({
  head: () => ({ meta: [{ title: "Tatuagens — Inkwell" }] }),
  component: TatPage,
});

function TatPage() {
  const { data } = useQuery({
    queryKey: ["tatuagens"],
    queryFn: async () => {
      const { data } = await (supabase as any).from("tatuagens").select("*").order("data", { ascending: false });
      return (data ?? []) as unknown as Tat[];
    },
  });

  return (
    <AppShell title="Tatuagens">
      <div className="flex justify-end mb-4">
        <Button asChild><Link to="/app/tatuagens/nova"><Plus className="size-4 mr-1" /> Nova tatuagem</Link></Button>
      </div>
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Data</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Projeto</TableHead>
              <TableHead className="text-right">Duração</TableHead>
              <TableHead className="text-right">ML Tinta</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(data ?? []).length === 0 && <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">Ainda sem tatuagens registradas.</TableCell></TableRow>}
            {(data ?? []).map((t) => (
              <TableRow key={t.id}>
                <TableCell>{fmtDate(t.data)}</TableCell>
                <TableCell className="font-medium">{t.cliente}</TableCell>
                <TableCell className="text-muted-foreground">{t.projeto ?? "—"}</TableCell>
                <TableCell className="text-right">{t.duracao_horas}h</TableCell>
                <TableCell className="text-right font-medium">{t.ml_tinta_consumida > 0 ? `${t.ml_tinta_consumida.toFixed(1)} ML` : "—"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </AppShell>
  );
}