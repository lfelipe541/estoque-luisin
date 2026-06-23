import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { brl, num } from "@/lib/format";
import { AlertTriangle, Plus, TrendingUp, Package, Wrench, Sparkles, DollarSign } from "lucide-react";

export const Route = createFileRoute("/app/")({
  head: () => ({ meta: [{ title: "Dashboard — Inkwell" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { data } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const now = new Date();
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

      const [mat, equip, tat, alertas] = await Promise.all([
        (supabase as any).from("materiais").select("quantidade_atual, estoque_minimo"),
        (supabase as any).from("equipamentos").select("status"),
        (supabase as any).from("tatuagens").select("valor_cobrado, custo_materiais, data").gte("data", firstDay.slice(0, 10)),
        (supabase as any).from("alertas").select("id, tipo, mensagem, criado_em").eq("resolvido", false).order("criado_em", { ascending: false }).limit(8),
      ]);
      const materiais = (mat.data ?? []) as Array<{ quantidade_atual: number; estoque_minimo: number }>;
      const equipamentos = (equip.data ?? []) as Array<{ status: string }>;
      const tatuagens = (tat.data ?? []) as Array<{ valor_cobrado: number; custo_materiais: number }>;

      const totalItens = materiais.reduce((s, m) => s + Number(m.quantidade_atual ?? 0), 0);
      const abaixoMin = materiais.filter((m) => Number(m.estoque_minimo) > 0 && Number(m.quantidade_atual) <= Number(m.estoque_minimo)).length;
      const emManutencao = equipamentos.filter((e) => e.status === "manutencao_preventiva" || e.status === "manutencao_corretiva" || e.status === "defeito").length;
      const totalTatuagens = tatuagens.length;
      const receita = tatuagens.reduce((s, t) => s + Number(t.valor_cobrado ?? 0), 0);
      const custo = tatuagens.reduce((s, t) => s + Number(t.custo_materiais ?? 0), 0);

      return { totalItens, abaixoMin, emManutencao, totalTatuagens, receita, custo, alertas: (alertas.data ?? []) as Array<{ id: string; tipo: string; mensagem: string; criado_em: string }> };
    },
  });

  const kpis = [
    { label: "Itens em estoque", value: num(data?.totalItens, 0), icon: Package, hint: "soma de unidades/ml" },
    { label: "Abaixo do mínimo", value: num(data?.abaixoMin), icon: AlertTriangle, accent: (data?.abaixoMin ?? 0) > 0 },
    { label: "Equip. em manutenção", value: num(data?.emManutencao), icon: Wrench },
    { label: "Tatuagens no mês", value: num(data?.totalTatuagens), icon: Sparkles },
    { label: "Receita do mês", value: brl(data?.receita), icon: TrendingUp },
    { label: "Custo de material", value: brl(data?.custo), icon: DollarSign, hint: "lucro: " + brl((data?.receita ?? 0) - (data?.custo ?? 0)) },
  ];

  return (
    <AppShell title="Dashboard">
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-muted-foreground">Visão geral do seu estúdio.</p>
        <Button asChild>
          <Link to="/app/tatuagens/nova"><Plus className="size-4 mr-1" /> Nova tatuagem</Link>
        </Button>
      </div>

      <div className="grid gap-3 grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <Card key={k.label} className="p-4">
              <div className="flex items-center justify-between text-muted-foreground text-xs">
                <span>{k.label}</span>
                <Icon className={`size-4 ${k.accent ? "text-primary" : ""}`} />
              </div>
              <div className={`mt-2 text-2xl font-semibold tracking-tight ${k.accent ? "text-primary" : ""}`}>{k.value}</div>
              {k.hint && <div className="text-[11px] text-muted-foreground mt-1">{k.hint}</div>}
            </Card>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-2 mt-6">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Alertas ativos</h2>
            <Badge variant="secondary">{data?.alertas.length ?? 0}</Badge>
          </div>
          {!data?.alertas.length ? (
            <p className="text-sm text-muted-foreground">Nenhum alerta. Tudo certo por aqui ✦</p>
          ) : (
            <ul className="space-y-2">
              {data.alertas.map((a) => (
                <li key={a.id} className="flex items-start gap-2 text-sm border-l-2 border-primary pl-3 py-1">
                  <AlertTriangle className="size-4 text-primary shrink-0 mt-0.5" />
                  <span>{a.mensagem}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-5">
          <h2 className="font-semibold mb-3">Atalhos</h2>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" asChild><Link to="/app/materiais">Cadastrar material</Link></Button>
            <Button variant="outline" asChild><Link to="/app/equipamentos">Cadastrar equipamento</Link></Button>
            <Button variant="outline" asChild><Link to="/app/tatuagens/nova">Registrar tatuagem</Link></Button>
            <Button variant="outline" asChild><Link to="/app/relatorios">Ver relatórios</Link></Button>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}