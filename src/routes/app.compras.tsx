import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { brl, num } from "@/lib/format";
import { toast } from "sonner";

type Row = { id: string; quantidade_sugerida: number; comprado: boolean; material_id: string; materiais: { nome: string; unidade: string; custo_unitario: number; quantidade_atual: number; estoque_minimo: number } | null };

export const Route = createFileRoute("/app/compras")({
  head: () => ({ meta: [{ title: "Lista de compras — Inkwell" }] }),
  component: Compras,
});

function Compras() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["compras"],
    queryFn: async () => {
      const { data } = await (supabase as any).from("lista_compras").select("*, materiais(nome, unidade, custo_unitario, quantidade_atual, estoque_minimo)").order("comprado").order("criado_em", { ascending: false });
      return (data ?? []) as unknown as Row[];
    },
  });

  async function toggle(r: Row) {
    const { error } = await (supabase as any).from("lista_compras").update({ comprado: !r.comprado }).eq("id", r.id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["compras"] });
  }
  async function repor(r: Row) {
    if (!r.materiais) return;
    const { data: u } = await supabase.auth.getUser();
    const novaQtd = Number(r.materiais.quantidade_atual) + Number(r.quantidade_sugerida);
    const { error } = await (supabase as any).from("materiais").update({ quantidade_atual: novaQtd }).eq("id", r.material_id);
    if (error) return toast.error(error.message);
    await (supabase as any).from("movimentacoes_estoque").insert({ owner_id: u.user!.id, material_id: r.material_id, tipo: "entrada", quantidade: r.quantidade_sugerida, motivo: "Reposição via lista de compras" });
    await (supabase as any).from("lista_compras").update({ comprado: true }).eq("id", r.id);
    toast.success("Estoque reposto");
    qc.invalidateQueries({ queryKey: ["compras"] });
  }

  const total = (data ?? []).filter((r) => !r.comprado).reduce((s, r) => s + (r.materiais?.custo_unitario ?? 0) * r.quantidade_sugerida, 0);

  return (
    <AppShell title="Lista de compras">
      <Card className="p-5 mb-4">
        <div className="flex items-baseline justify-between">
          <p className="text-sm text-muted-foreground">Itens gerados automaticamente quando o estoque cai abaixo do mínimo.</p>
          <div className="text-sm">Estimativa: <span className="font-semibold">{brl(total)}</span></div>
        </div>
      </Card>

      <div className="space-y-2">
        {(data ?? []).length === 0 && <p className="text-sm text-muted-foreground">Nenhum item na lista.</p>}
        {(data ?? []).map((r) => (
          <Card key={r.id} className={`p-4 flex items-center gap-3 ${r.comprado ? "opacity-60" : ""}`}>
            <Checkbox checked={r.comprado} onCheckedChange={() => toggle(r)} />
            <div className="flex-1">
              <div className="font-medium">{r.materiais?.nome ?? "?"}</div>
              <div className="text-xs text-muted-foreground">Sugerido: {num(r.quantidade_sugerida)} {r.materiais?.unidade} · estoque atual {num(r.materiais?.quantidade_atual)}/{num(r.materiais?.estoque_minimo)} mín.</div>
            </div>
            <div className="text-sm text-muted-foreground hidden sm:block">{brl((r.materiais?.custo_unitario ?? 0) * r.quantidade_sugerida)}</div>
            {!r.comprado && <Button size="sm" variant="outline" onClick={() => repor(r)}>Repor estoque</Button>}
          </Card>
        ))}
      </div>
    </AppShell>
  );
}