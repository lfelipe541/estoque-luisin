import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { brl, num, CATEGORIAS, UNIDADES } from "@/lib/format";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

type Material = {
  id: string; categoria: string; nome: string; marca: string | null; modelo: string | null;
  configuracao: string | null; cor: string | null; volume_ml: number | null; lote: string | null;
  validade: string | null; unidade: string; quantidade_atual: number; estoque_minimo: number;
  custo_unitario: number; observacoes: string | null;
};

export const Route = createFileRoute("/app/materiais")({
  head: () => ({ meta: [{ title: "Materiais — Inkwell" }] }),
  component: MateriaisPage,
});

function MateriaisPage() {
  const qc = useQueryClient();
  const [filtro, setFiltro] = useState<string>("todos");
  const [busca, setBusca] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Material | null>(null);

  const { data: items } = useQuery({
    queryKey: ["materiais"],
    queryFn: async () => {
      const { data, error } = await (supabase as any).from("materiais").select("*").order("nome");
      if (error) throw error;
      return (data ?? []) as unknown as Material[];
    },
  });

  const filtered = (items ?? []).filter(
    (i) => (filtro === "todos" || i.categoria === filtro) && i.nome.toLowerCase().includes(busca.toLowerCase())
  );

  async function onDelete(id: string) {
    if (!confirm("Excluir este material?")) return;
    const { error } = await (supabase as any).from("materiais").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Material excluído");
    qc.invalidateQueries({ queryKey: ["materiais"] });
  }

  return (
    <AppShell title="Materiais">
      <div className="flex flex-col md:flex-row md:items-center gap-3 mb-4">
        <Input placeholder="Buscar..." value={busca} onChange={(e) => setBusca(e.target.value)} className="md:w-64" />
        <Select value={filtro} onValueChange={setFiltro}>
          <SelectTrigger className="md:w-48"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todas categorias</SelectItem>
            {CATEGORIAS.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
          </SelectContent>
        </Select>
        <div className="flex-1" />
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setEditing(null); }}>
          <DialogTrigger asChild>
            <Button><Plus className="size-4 mr-1" /> Novo material</Button>
          </DialogTrigger>
          <MaterialDialog editing={editing} onClose={() => { setOpen(false); setEditing(null); qc.invalidateQueries({ queryKey: ["materiais"] }); }} />
        </Dialog>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Marca/Modelo</TableHead>
              <TableHead className="text-right">Estoque</TableHead>
              <TableHead className="text-right">Mínimo</TableHead>
              <TableHead className="text-right">Custo unit.</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 && (
              <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">Nenhum material ainda.</TableCell></TableRow>
            )}
            {filtered.map((m) => {
              const baixo = m.estoque_minimo > 0 && m.quantidade_atual <= m.estoque_minimo;
              return (
                <TableRow key={m.id}>
                  <TableCell className="font-medium">{m.nome}</TableCell>
                  <TableCell><Badge variant="outline">{CATEGORIAS.find((c) => c.value === m.categoria)?.label ?? m.categoria}</Badge></TableCell>
                  <TableCell className="text-muted-foreground text-sm">{[m.marca, m.modelo, m.configuracao].filter(Boolean).join(" · ") || "—"}</TableCell>
                  <TableCell className={`text-right ${baixo ? "text-primary font-semibold" : ""}`}>{num(m.quantidade_atual, m.unidade === "ml" ? 0 : 0)} {m.unidade}</TableCell>
                  <TableCell className="text-right text-muted-foreground">{num(m.estoque_minimo)}</TableCell>
                  <TableCell className="text-right">{brl(m.custo_unitario)}</TableCell>
                  <TableCell className="text-right">
                    <Button size="icon" variant="ghost" onClick={() => { setEditing(m); setOpen(true); }}><Pencil className="size-4" /></Button>
                    <Button size="icon" variant="ghost" onClick={() => onDelete(m.id)}><Trash2 className="size-4" /></Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>
    </AppShell>
  );
}

function MaterialDialog({ editing, onClose }: { editing: Material | null; onClose: () => void }) {
  const [form, setForm] = useState({
    categoria: editing?.categoria ?? "agulha",
    nome: editing?.nome ?? "",
    marca: editing?.marca ?? "",
    modelo: editing?.modelo ?? "",
    configuracao: editing?.configuracao ?? "",
    cor: editing?.cor ?? "",
    volume_ml: editing?.volume_ml ?? "",
    lote: editing?.lote ?? "",
    validade: editing?.validade ?? "",
    unidade: editing?.unidade ?? "un",
    quantidade_atual: editing?.quantidade_atual ?? 0,
    estoque_minimo: editing?.estoque_minimo ?? 0,
    custo_unitario: editing?.custo_unitario ?? 0,
    observacoes: editing?.observacoes ?? "",
  });
  const [saving, setSaving] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const { data: userRes } = await supabase.auth.getUser();
    const payload = {
      ...form,
      volume_ml: form.volume_ml === "" ? null : Number(form.volume_ml),
      validade: form.validade || null,
      quantidade_atual: Number(form.quantidade_atual),
      estoque_minimo: Number(form.estoque_minimo),
      custo_unitario: Number(form.custo_unitario),
      owner_id: userRes.user!.id,
    };
    const { error } = editing
      ? await (supabase as any).from("materiais").update(payload).eq("id", editing.id)
      : await (supabase as any).from("materiais").insert(payload);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success(editing ? "Atualizado" : "Material cadastrado");
    onClose();
  }

  return (
    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
      <DialogHeader><DialogTitle>{editing ? "Editar material" : "Novo material"}</DialogTitle></DialogHeader>
      <form onSubmit={save} className="grid grid-cols-2 gap-3">
        <div className="col-span-2 md:col-span-1 space-y-1.5">
          <Label>Categoria</Label>
          <Select value={form.categoria} onValueChange={(v) => setForm({ ...form, categoria: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{CATEGORIAS.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="col-span-2 md:col-span-1 space-y-1.5">
          <Label>Unidade</Label>
          <Select value={form.unidade} onValueChange={(v) => setForm({ ...form, unidade: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{UNIDADES.map((u) => <SelectItem key={u.value} value={u.value}>{u.label}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="col-span-2 space-y-1.5"><Label>Nome *</Label><Input required value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} /></div>
        <div className="space-y-1.5"><Label>Marca</Label><Input value={form.marca} onChange={(e) => setForm({ ...form, marca: e.target.value })} /></div>
        <div className="space-y-1.5"><Label>Modelo</Label><Input value={form.modelo} onChange={(e) => setForm({ ...form, modelo: e.target.value })} /></div>
        <div className="space-y-1.5"><Label>Configuração (ex: RL9)</Label><Input value={form.configuracao} onChange={(e) => setForm({ ...form, configuracao: e.target.value })} /></div>
        <div className="space-y-1.5"><Label>Cor (tintas)</Label><Input value={form.cor} onChange={(e) => setForm({ ...form, cor: e.target.value })} /></div>
        <div className="space-y-1.5"><Label>Volume (ml)</Label><Input type="number" step="any" value={form.volume_ml} onChange={(e) => setForm({ ...form, volume_ml: e.target.value })} /></div>
        <div className="space-y-1.5"><Label>Lote</Label><Input value={form.lote} onChange={(e) => setForm({ ...form, lote: e.target.value })} /></div>
        <div className="space-y-1.5"><Label>Validade</Label><Input type="date" value={form.validade ?? ""} onChange={(e) => setForm({ ...form, validade: e.target.value })} /></div>
        <div className="space-y-1.5"><Label>Quantidade atual</Label><Input type="number" step="any" value={form.quantidade_atual} onChange={(e) => setForm({ ...form, quantidade_atual: Number(e.target.value) })} /></div>
        <div className="space-y-1.5"><Label>Estoque mínimo</Label><Input type="number" step="any" value={form.estoque_minimo} onChange={(e) => setForm({ ...form, estoque_minimo: Number(e.target.value) })} /></div>
        <div className="space-y-1.5"><Label>Custo unitário (R$)</Label><Input type="number" step="any" value={form.custo_unitario} onChange={(e) => setForm({ ...form, custo_unitario: Number(e.target.value) })} /></div>
        <div className="col-span-2 space-y-1.5"><Label>Observações</Label><Textarea value={form.observacoes} onChange={(e) => setForm({ ...form, observacoes: e.target.value })} /></div>
        <DialogFooter className="col-span-2">
          <Button type="submit" disabled={saving}>{editing ? "Salvar" : "Cadastrar"}</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}