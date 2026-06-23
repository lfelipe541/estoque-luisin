export const brl = (n: number | null | undefined) =>
  (n ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const num = (n: number | null | undefined, digits = 0) =>
  (n ?? 0).toLocaleString("pt-BR", { minimumFractionDigits: digits, maximumFractionDigits: digits });

export const fmtDate = (d: string | Date) =>
  new Date(d).toLocaleDateString("pt-BR");

export const CATEGORIAS = [
  { value: "agulha", label: "Agulhas" },
  { value: "cartucho", label: "Cartuchos" },
  { value: "tinta", label: "Tintas" },
  { value: "descartavel", label: "Descartáveis" },
  { value: "outro", label: "Outros" },
] as const;

export const UNIDADES = [
  { value: "un", label: "Unidade" },
  { value: "ml", label: "Mililitros (ml)" },
  { value: "par", label: "Par" },
] as const;

export const STATUS_EQUIP = [
  { value: "funcionando", label: "Funcionando" },
  { value: "manutencao_preventiva", label: "Manutenção preventiva" },
  { value: "manutencao_corretiva", label: "Manutenção corretiva" },
  { value: "defeito", label: "Com defeito" },
  { value: "aposentada", label: "Aposentada" },
] as const;