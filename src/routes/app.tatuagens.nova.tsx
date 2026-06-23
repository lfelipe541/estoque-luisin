import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { num } from "@/lib/format";
import { Trash2, Plus } from "lucide-react";
import { toast } from "sonner";

type Mat = { id: string; nome: string; unidade: string; quantidade_atual: number; custo_unitario: number; categoria: string };
type Item = { material_id: string; quantidade: number; ml_consumido?: number };

export const Route = createFileRoute("/app/tatuagens/nova")({
  head: () => ({ meta: [{ title: "Nova tatuagem — Inkwell" }] }),
  component: NovaTat,
});

function NovaTat() {
  const navigate = useNavigate();
  const { data: materiais } = useQuery({
    queryKey: ["materiais-min"],
    queryFn: async () => {
      const { data } = await (supabase as any).from("materiais").select("id, nome, unidade, quantidade_atual, custo_unitario, categoria").order("nome");
      return (data ?? []) as unknown as Mat[];
    },
  });

  const [form, setForm] = useState({
    data: new Date().toISOString().slice(0, 10),
    cliente: "",
    projeto: "",
    duracao_horas: 0,
    observacoes: "",
  });
  const [itens, setItens] = useState<Item[]>([]);
  const [saving, setSaving] = useState(false);

  const matMap = new Map((materiais ?? []).map((m) => [m.id, m]));

  function addItem() {
    if (!materiais?.length) return;
    setItens([...itens, { material_id: materiais[0].id, quantidade: 1 }]);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form.cliente.trim()) return toast.error("Informe o nome do cliente");
    if (!form.data) return toast.error("Informe a data");
    if (!itens.length) return toast.error("Clique em + Adicionar para incluir ao menos um material");
    for (const it of itens) {
      if (!it.material_id) return toast.error("Selecione o material em todas as linhas");
      if (!it.quantidade || it.quantidade <= 0) return toast.error("Quantidade deve ser maior que zero");
    }
    setSaving(true);
    const { error } = await (supabase as any).rpc("registrar_tatuagem", {
      p_data: form.data,
      p_cliente: form.cliente.trim(),
      p_projeto: form.projeto || null,
      p_duracao: Number(form.duracao_horas),
      p_valor: 0,
      p_observacoes: form.observacoes || null,
      p_itens: itens.map((i) => ({ 
        material_id: i.material_id, 
        quantidade: Number(i.quantidade),
        ml_consumido: i.ml_consumido ? Number(i.ml_consumido) : null
      })),
    });
    setSaving(false);
    if (error) {
      console.error("registrar_tatuagem error", error);
      return toast.error(error.message || "Erro ao registrar tatuagem");
    }
    toast.success("Tatuagem registrada e estoque atualizado!");
    navigate({ to: "/app/tatuagens" });
  }

  return (
    <AppShell title="Nova tatuagem">
      <form onSubmit={save} className="grid lg:grid-cols-3 gap-4">
        <Card className="p-5 lg:col-span-2 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label>Data *</Label><Input type="date" value={form.data} onChange={(e) => setForm({ ...form, data: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Duração (horas)</Label><Input type="number" step="0.5" value={form.duracao_horas} onChange={(e) => setForm({ ...form, duracao_horas: Number(e.target.value) })} /></div>
            <div className="space-y-1.5"><Label>Cliente *</Label><Input placeholder="Nome do cliente" value={form.cliente} onChange={(e) => setForm({ ...form, cliente: e.target.value })} /></div>
            <div className="col-span-2 space-y-1.5"><Label>Projeto / descrição</Label><Input value={form.projeto} onChange={(e) => setForm({ ...form, projeto: e.target.value })} /></div>
            <div className="col-span-2 space-y-1.5"><Label>Observações</Label><Textarea value={form.observacoes} onChange={(e) => setForm({ ...form, observacoes: e.target.value })} /></div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold">Materiais utilizados</h3>
              <Button type="button" size="sm" variant="outline" onClick={addItem}><Plus className="size-3.5 mr-1" /> Adicionar</Button>
            </div>
            {itens.length === 0 && <p className="text-sm text-muted-foreground">Adicione os materiais consumidos nesta sessão. O estoque será descontado automaticamente.</p>}
            <div className="space-y-2">
              {itens.map((it, idx) => {
                const m = matMap.get(it.material_id);
                const insuficiente = m && it.quantidade > m.quantidade_atual;
                const isTinta = m?.categoria === "tinta";
                return (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-end border border-border p-3 rounded-lg">
                    <div className="col-span-12 space-y-1">
                      <Select value={it.material_id} onValueChange={(v) => setItens(itens.map((x, i) => (i === idx ? { ...x, material_id: v } : x)))}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {(materiais ?? []).map((mm) => (
                            <SelectItem key={mm.id} value={mm.id}>{mm.nome} ({num(mm.quantidade_atual)} {mm.unidade})</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className={isTinta ? "col-span-5 space-y-1" : "col-span-10 space-y-1"}>
                      <Label className="text-xs">Quantidade</Label>
                      <Input type="number" step="any" min={0} value={it.quantidade} onChange={(e) => setItens(itens.map((x, i) => (i === idx ? { ...x, quantidade: Number(e.target.value) } : x)))} placeholder="0" />
                      {insuficiente && <p className="text-[10px] text-primary">Estoque insuficiente</p>}
                    </div>
                    {isTinta && (
                      <div className="col-span-5 space-y-1">
                        <Label className="text-xs">Batoques (ML)</Label>
                        <Input type="number" step="0.1" min={0} value={it.ml_consumido || ""} onChange={(e) => setItens(itens.map((x, i) => (i === idx ? { ...x, ml_consumido: Number(e.target.value) } : x)))} placeholder="0 ML" />
                      </div>
                    )}
                    <div className="col-span-2 flex justify-end">
                      <Button type="button" size="icon" variant="ghost" onClick={() => setItens(itens.filter((_, i) => i !== idx))}><Trash2 className="size-4" /></Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>

        <Card className="p-5 h-fit space-y-3">
          <h3 className="font-semibold">Resumo</h3>
          <div className="space-y-2 text-sm">
            {itens.length > 0 ? (
              <>
                <div className="flex justify-between"><span className="text-muted-foreground">Materiais</span><span>{itens.length}</span></div>
                <div className="border-t border-border pt-2">
                  <p className="text-xs text-muted-foreground mb-2">Materiais adicionados:</p>
                  {itens.map((it, idx) => {
                    const m = matMap.get(it.material_id);
                    return (
                      <div key={idx} className="flex justify-between text-xs mb-1">
                        <span>{m?.nome ?? "?"}</span>
                        <span>{num(it.quantidade)} {m?.unidade ?? ""}</span>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <p className="text-xs text-muted-foreground">Nenhum material adicionado ainda</p>
            )}
          </div>
          <Button type="submit" className="w-full mt-4" disabled={saving}>Registrar tatuagem</Button>
        </Card>
      </form>
    </AppShell>
  );
}