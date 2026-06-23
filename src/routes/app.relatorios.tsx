import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { num } from "@/lib/format";

export const Route = createFileRoute("/app/relatorios")({
  head: () => ({ meta: [{ title: "Relatórios — Inkwell" }] }),
  component: Rel,
});

function Rel() {
  const { data } = useQuery({
    queryKey: ["relatorios"],
    queryFn: async () => {
      const [cons, tats, mats] = await Promise.all([
        (supabase as any).from("consumo_materiais").select("quantidade, ml_consumido, material_id, materiais(nome, unidade)"),
        (supabase as any).from("tatuagens").select("id, cliente, data"),
        (supabase as any).from("materiais").select("id, nome, unidade, quantidade_atual, estoque_minimo"),
      ]);
      
      type ConsRow = { quantidade: number; ml_consumido: number | null; material_id: string; materiais: { nome: string; unidade: string } | null };
      const consumo = (cons.data ?? []) as unknown as ConsRow[];
      const tatuagens = (tats.data ?? []) as unknown as Array<{ id: string; cliente: string; data: string }>;
      const materiais = (mats.data ?? []) as unknown as Array<{ id: string; nome: string; unidade: string; quantidade_atual: number; estoque_minimo: number }>;

      // Materiais por consumo
      const porMaterial = new Map<string, { nome: string; unidade: string; qtd: number; ml: number }>();
      for (const r of consumo) {
        const k = r.material_id;
        const cur = porMaterial.get(k) ?? { nome: r.materiais?.nome ?? "?", unidade: r.materiais?.unidade ?? "", qtd: 0, ml: 0 };
        cur.qtd += Number(r.quantidade);
        if (r.ml_consumido) {
          cur.ml += Number(r.ml_consumido);
        }
        porMaterial.set(k, cur);
      }

      // Materiais com estoque baixo
      const baixoEstoque = materiais.filter(m => m.quantidade_atual <= m.estoque_minimo && m.estoque_minimo > 0);

      return {
        topMateriais: [...porMaterial.values()].sort((a, b) => b.qtd - a.qtd).slice(0, 15),
        estoqueAtual: materiais.map(m => ({ ...m, percentualEstoque: m.estoque_minimo > 0 ? (m.quantidade_atual / m.estoque_minimo * 100) : 100 })).sort((a, b) => a.percentualEstoque - b.percentualEstoque),
        totalTatuagens: tatuagens.length,
        baixoEstoque,
      };
    },
  });

  return (
    <AppShell title="Relatórios">
      <div className="grid gap-4">
        {/* Resumo geral */}
        <Card className="p-5">
          <h2 className="font-semibold mb-4">Resumo Geral</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="border-l-4 border-blue-500 pl-4">
              <p className="text-sm text-muted-foreground">Total de Tatuagens</p>
              <p className="text-2xl font-bold">{data?.totalTatuagens ?? 0}</p>
            </div>
            <div className="border-l-4 border-amber-500 pl-4">
              <p className="text-sm text-muted-foreground">Materiais Baixo Estoque</p>
              <p className="text-2xl font-bold text-amber-600">{data?.baixoEstoque.length ?? 0}</p>
            </div>
            <div className="border-l-4 border-green-500 pl-4">
              <p className="text-sm text-muted-foreground">Materiais Cadastrados</p>
              <p className="text-2xl font-bold">{data?.estoqueAtual.length ?? 0}</p>
            </div>
          </div>
        </Card>

        {/* Alertas de estoque baixo */}
        {(data?.baixoEstoque.length ?? 0) > 0 && (
          <Card className="p-5 border-l-4 border-amber-500">
            <h2 className="font-semibold mb-3 text-amber-700">⚠️ Materiais com Estoque Baixo</h2>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Material</TableHead>
                  <TableHead className="text-right">Estoque Atual</TableHead>
                  <TableHead className="text-right">Mínimo</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(data?.baixoEstoque ?? []).map((m) => (
                  <TableRow key={m.id}>
                    <TableCell className="font-medium">{m.nome}</TableCell>
                    <TableCell className="text-right">{num(m.quantidade_atual)} {m.unidade}</TableCell>
                    <TableCell className="text-right text-muted-foreground">{num(m.estoque_minimo)} {m.unidade}</TableCell>
                    <TableCell className="text-right text-amber-600 font-semibold">Reabastecer</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        )}

        <div className="grid lg:grid-cols-2 gap-4">
          {/* Materiais mais usados */}
          <Card className="p-5">
            <h2 className="font-semibold mb-3">Materiais Mais Utilizados</h2>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Material</TableHead>
                  <TableHead className="text-right">Qtd</TableHead>
                  <TableHead className="text-right">ML*</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(data?.topMateriais ?? []).length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-muted-foreground">Sem consumo registrado</TableCell>
                  </TableRow>
                ) : (
                  (data?.topMateriais ?? []).map((r, i) => (
                    <TableRow key={i}>
                      <TableCell>{r.nome}</TableCell>
                      <TableCell className="text-right">{num(r.qtd)} {r.unidade}</TableCell>
                      <TableCell className="text-right text-muted-foreground">{r.ml > 0 ? `${num(r.ml)}` : "—"}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
            <p className="text-xs text-muted-foreground mt-3">*ML refere-se a batoques de tinta consumidos</p>
          </Card>

          {/* Estoque atual */}
          <Card className="p-5">
            <h2 className="font-semibold mb-3">Estoque Atual</h2>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Material</TableHead>
                  <TableHead className="text-right">Quantidade</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(data?.estoqueAtual ?? []).slice(0, 10).map((m) => {
                  const isLow = m.percentualEstoque <= 50;
                  return (
                    <TableRow key={m.id} className={isLow ? "bg-amber-50" : ""}>
                      <TableCell className="font-medium">{m.nome}</TableCell>
                      <TableCell className="text-right">{num(m.quantidade_atual)} {m.unidade}</TableCell>
                      <TableCell className={`text-right font-medium ${isLow ? "text-amber-600" : "text-green-600"}`}>
                        {isLow ? "Baixo" : "OK"}
                      </TableCell>
                    </TableRow>
                  );
                })}
                {(data?.estoqueAtual.length ?? 0) > 10 && (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-muted-foreground text-sm py-2">
                      +{(data?.estoqueAtual.length ?? 0) - 10} materiais
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}