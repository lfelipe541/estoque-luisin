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
import { Textarea } from "@/components/ui/textarea";
import { fmtDate, brl, STATUS_EQUIP } from "@/lib/format";
import { Plus, Wrench, Trash2 } from "lucide-react";
import { toast } from "sonner";

type Equip = { id: string; tipo: string; nome: string; marca: string | null; modelo: string | null; serial: string | null; data_compra: string | null; status: string; observacoes: string | null };
type Manut = { id: string; equipamento_id: string; data: string; tipo: string; descricao: string | null; custo: number };

export const Route = createFileRoute("/app/equipamentos")({
  head: () => ({ meta: [{ title: "Equipamentos — Inkwell" }] }),
  component: EquipPage,
});

function EquipPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Equip | null>(null);
  const [manutFor, setManutFor] = useState<Equip | null>(null);

  const { data: items } = useQuery({
    queryKey: ["equipamentos"],
    queryFn: async () => {
      const { data } = await (supabase as any).from("equipamentos").select("*").order("nome");
      return (data ?? []) as unknown as Equip[];
    },
  });

  async function onDelete(id: string) {
    if (!confirm("Excluir?")) return;
    const { error } = await (supabase as any).from("equipamentos").delete().eq("id", id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["equipamentos"] });
  }

  const statusColor: Record<string, string> = {
    funcionando: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    manutencao_preventiva: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    manutencao_corretiva: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    defeito: "bg-primary/15 text-primary border-primary/30",
    aposentada: "bg-muted text-muted-foreground border-border",
  };

  return (
    <AppShell title="Equipamentos">
      <div className="flex justify-end mb-4">
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setEditing(null); }}>
          <DialogTrigger asChild><Button><Plus className="size-4 mr-1" /> Novo equipamento</Button></DialogTrigger>
          <EquipDialog editing={editing} onClose={() => { setOpen(false); setEditing(null); qc.invalidateQueries({ queryKey: ["equipamentos"] }); }} />
        </Dialog>
      </div>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {(items ?? []).map((e) => (
          <Card key={e.id} className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-semibold">{e.nome}</div>
                <div className="text-xs text-muted-foreground">{[e.marca, e.modelo].filter(Boolean).join(" · ") || "—"}</div>
              </div>
              <Badge className={statusColor[e.status]} variant="outline">{STATUS_EQUIP.find((s) => s.value === e.status)?.label ?? e.status}</Badge>
            </div>
            <div className="mt-3 text-xs text-muted-foreground space-y-0.5">
              {e.serial && <div>Serial: {e.serial}</div>}
              {e.data_compra && <div>Comprado em: {fmtDate(e.data_compra)}</div>}
              <div>Tipo: {e.tipo === "maquina" ? "Máquina" : e.tipo === "fonte" ? "Fonte" : "Outro"}</div>
            </div>
            <div className="mt-3 flex gap-2">
              <Button size="sm" variant="outline" onClick={() => { setEditing(e); setOpen(true); }}>Editar</Button>
              <Button size="sm" variant="outline" onClick={() => setManutFor(e)}><Wrench className="size-3.5 mr-1" /> Manutenções</Button>
              <Button size="sm" variant="ghost" onClick={() => onDelete(e.id)}><Trash2 className="size-3.5" /></Button>
            </div>
          </Card>
        ))}
        {(items ?? []).length === 0 && <p className="text-sm text-muted-foreground">Nenhum equipamento cadastrado.</p>}
      </div>

      <Dialog open={!!manutFor} onOpenChange={(v) => !v && setManutFor(null)}>
        {manutFor && <ManutDialog equip={manutFor} onClose={() => setManutFor(null)} />}
      </Dialog>
    </AppShell>
  );
}

function EquipDialog({ editing, onClose }: { editing: Equip | null; onClose: () => void }) {
  const [form, setForm] = useState({
    tipo: editing?.tipo ?? "maquina",
    nome: editing?.nome ?? "",
    marca: editing?.marca ?? "",
    modelo: editing?.modelo ?? "",
    serial: editing?.serial ?? "",
    data_compra: editing?.data_compra ?? "",
    status: editing?.status ?? "funcionando",
    observacoes: editing?.observacoes ?? "",
  });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const { data: u } = await supabase.auth.getUser();
    const payload = { ...form, data_compra: form.data_compra || null, owner_id: u.user!.id };
    const { error } = editing
      ? await (supabase as any).from("equipamentos").update(payload).eq("id", editing.id)
      : await (supabase as any).from("equipamentos").insert(payload);
    if (error) return toast.error(error.message);
    toast.success("Salvo");
    onClose();
  }

  return (
    <DialogContent>
      <DialogHeader><DialogTitle>{editing ? "Editar" : "Novo equipamento"}</DialogTitle></DialogHeader>
      <form onSubmit={save} className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5"><Label>Tipo</Label>
          <Select value={form.tipo} onValueChange={(v) => setForm({ ...form, tipo: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="maquina">Máquina</SelectItem><SelectItem value="fonte">Fonte</SelectItem><SelectItem value="outro">Outro</SelectItem></SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5"><Label>Status</Label>
          <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{STATUS_EQUIP.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="col-span-2 space-y-1.5"><Label>Nome *</Label><Input required value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} /></div>
        <div className="space-y-1.5"><Label>Marca</Label><Input value={form.marca} onChange={(e) => setForm({ ...form, marca: e.target.value })} /></div>
        <div className="space-y-1.5"><Label>Modelo</Label><Input value={form.modelo} onChange={(e) => setForm({ ...form, modelo: e.target.value })} /></div>
        <div className="space-y-1.5"><Label>Serial</Label><Input value={form.serial} onChange={(e) => setForm({ ...form, serial: e.target.value })} /></div>
        <div className="space-y-1.5"><Label>Data de compra</Label><Input type="date" value={form.data_compra ?? ""} onChange={(e) => setForm({ ...form, data_compra: e.target.value })} /></div>
        <div className="col-span-2 space-y-1.5"><Label>Observações</Label><Textarea value={form.observacoes} onChange={(e) => setForm({ ...form, observacoes: e.target.value })} /></div>
        <DialogFooter className="col-span-2"><Button type="submit">Salvar</Button></DialogFooter>
      </form>
    </DialogContent>
  );
}

function ManutDialog({ equip, onClose }: { equip: Equip; onClose: () => void }) {
  const qc = useQueryClient();
  const [form, setForm] = useState({ data: new Date().toISOString().slice(0, 10), tipo: "preventiva", descricao: "", custo: 0 });
  const { data: lista } = useQuery({
    queryKey: ["manutencoes", equip.id],
    queryFn: async () => {
      const { data } = await (supabase as any).from("manutencoes").select("*").eq("equipamento_id", equip.id).order("data", { ascending: false });
      return (data ?? []) as unknown as Manut[];
    },
  });

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const { data: u } = await supabase.auth.getUser();
    const { error } = await (supabase as any).from("manutencoes").insert({ ...form, custo: Number(form.custo), equipamento_id: equip.id, owner_id: u.user!.id });
    if (error) return toast.error(error.message);
    setForm({ data: new Date().toISOString().slice(0, 10), tipo: "preventiva", descricao: "", custo: 0 });
    toast.success("Manutenção registrada");
    qc.invalidateQueries({ queryKey: ["manutencoes", equip.id] });
  }

  return (
    <DialogContent className="max-w-xl">
      <DialogHeader><DialogTitle>Manutenções — {equip.nome}</DialogTitle></DialogHeader>
      <form onSubmit={add} className="grid grid-cols-2 gap-3 border-b border-border pb-4 mb-4">
        <div className="space-y-1.5"><Label>Data</Label><Input type="date" value={form.data} onChange={(e) => setForm({ ...form, data: e.target.value })} /></div>
        <div className="space-y-1.5"><Label>Tipo</Label><Input value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })} /></div>
        <div className="col-span-2 space-y-1.5"><Label>Descrição</Label><Textarea value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} /></div>
        <div className="space-y-1.5"><Label>Custo (R$)</Label><Input type="number" step="any" value={form.custo} onChange={(e) => setForm({ ...form, custo: Number(e.target.value) })} /></div>
        <div className="flex items-end"><Button type="submit" className="w-full">Registrar</Button></div>
      </form>
      <div className="space-y-2 max-h-72 overflow-y-auto">
        {(lista ?? []).length === 0 && <p className="text-sm text-muted-foreground">Sem manutenções ainda.</p>}
        {(lista ?? []).map((m) => (
          <div key={m.id} className="text-sm border border-border rounded-md p-3">
            <div className="flex justify-between"><span className="font-medium">{m.tipo}</span><span className="text-muted-foreground">{fmtDate(m.data)}</span></div>
            {m.descricao && <p className="text-muted-foreground text-xs mt-1">{m.descricao}</p>}
            <p className="text-xs mt-1">Custo: {brl(m.custo)}</p>
          </div>
        ))}
      </div>
      <DialogFooter><Button variant="outline" onClick={onClose}>Fechar</Button></DialogFooter>
    </DialogContent>
  );
}