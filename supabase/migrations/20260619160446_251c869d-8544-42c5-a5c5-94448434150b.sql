
-- Enums
CREATE TYPE public.categoria_material AS ENUM ('agulha', 'cartucho', 'tinta', 'descartavel', 'outro');
CREATE TYPE public.unidade_medida AS ENUM ('un', 'ml', 'par');
CREATE TYPE public.equipamento_tipo AS ENUM ('maquina', 'fonte', 'outro');
CREATE TYPE public.equipamento_status AS ENUM ('funcionando', 'manutencao_preventiva', 'manutencao_corretiva', 'defeito', 'aposentada');
CREATE TYPE public.movimentacao_tipo AS ENUM ('entrada', 'saida', 'ajuste');
CREATE TYPE public.alerta_tipo AS ENUM ('estoque_baixo', 'tinta_vencendo', 'equipamento_revisao');

-- Profiles
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nome TEXT,
  estudio TEXT,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own profile" ON public.profiles FOR ALL USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Materiais
CREATE TABLE public.materiais (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  categoria public.categoria_material NOT NULL,
  nome TEXT NOT NULL,
  marca TEXT,
  modelo TEXT,
  configuracao TEXT,
  espessura TEXT,
  cor TEXT,
  volume_ml NUMERIC,
  lote TEXT,
  validade DATE,
  unidade public.unidade_medida NOT NULL DEFAULT 'un',
  quantidade_atual NUMERIC NOT NULL DEFAULT 0 CHECK (quantidade_atual >= 0),
  estoque_minimo NUMERIC NOT NULL DEFAULT 0,
  custo_unitario NUMERIC NOT NULL DEFAULT 0,
  observacoes TEXT,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_materiais_owner ON public.materiais(owner_id);
CREATE INDEX idx_materiais_categoria ON public.materiais(owner_id, categoria);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.materiais TO authenticated;
GRANT ALL ON public.materiais TO service_role;
ALTER TABLE public.materiais ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own materiais" ON public.materiais FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

-- Equipamentos
CREATE TABLE public.equipamentos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tipo public.equipamento_tipo NOT NULL DEFAULT 'maquina',
  nome TEXT NOT NULL,
  marca TEXT,
  modelo TEXT,
  serial TEXT,
  data_compra DATE,
  status public.equipamento_status NOT NULL DEFAULT 'funcionando',
  observacoes TEXT,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_equip_owner ON public.equipamentos(owner_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.equipamentos TO authenticated;
GRANT ALL ON public.equipamentos TO service_role;
ALTER TABLE public.equipamentos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own equip" ON public.equipamentos FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

-- Manutencoes
CREATE TABLE public.manutencoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  equipamento_id UUID NOT NULL REFERENCES public.equipamentos(id) ON DELETE CASCADE,
  data DATE NOT NULL DEFAULT CURRENT_DATE,
  tipo TEXT NOT NULL,
  descricao TEXT,
  custo NUMERIC NOT NULL DEFAULT 0,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_manut_owner ON public.manutencoes(owner_id);
CREATE INDEX idx_manut_equip ON public.manutencoes(equipamento_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.manutencoes TO authenticated;
GRANT ALL ON public.manutencoes TO service_role;
ALTER TABLE public.manutencoes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own manut" ON public.manutencoes FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

-- Tatuagens
CREATE TABLE public.tatuagens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  data DATE NOT NULL DEFAULT CURRENT_DATE,
  cliente TEXT NOT NULL,
  projeto TEXT,
  duracao_horas NUMERIC NOT NULL DEFAULT 0,
  valor_cobrado NUMERIC NOT NULL DEFAULT 0,
  custo_materiais NUMERIC NOT NULL DEFAULT 0,
  observacoes TEXT,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_tat_owner ON public.tatuagens(owner_id);
CREATE INDEX idx_tat_data ON public.tatuagens(owner_id, data DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tatuagens TO authenticated;
GRANT ALL ON public.tatuagens TO service_role;
ALTER TABLE public.tatuagens ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own tat" ON public.tatuagens FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

-- Consumo
CREATE TABLE public.consumo_materiais (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tatuagem_id UUID NOT NULL REFERENCES public.tatuagens(id) ON DELETE CASCADE,
  material_id UUID NOT NULL REFERENCES public.materiais(id) ON DELETE RESTRICT,
  quantidade NUMERIC NOT NULL CHECK (quantidade > 0),
  custo_no_momento NUMERIC NOT NULL DEFAULT 0
);
CREATE INDEX idx_cons_tat ON public.consumo_materiais(tatuagem_id);
CREATE INDEX idx_cons_mat ON public.consumo_materiais(material_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.consumo_materiais TO authenticated;
GRANT ALL ON public.consumo_materiais TO service_role;
ALTER TABLE public.consumo_materiais ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own cons" ON public.consumo_materiais FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

-- Movimentacoes
CREATE TABLE public.movimentacoes_estoque (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  material_id UUID NOT NULL REFERENCES public.materiais(id) ON DELETE CASCADE,
  tipo public.movimentacao_tipo NOT NULL,
  quantidade NUMERIC NOT NULL,
  motivo TEXT,
  referencia_tatuagem_id UUID REFERENCES public.tatuagens(id) ON DELETE SET NULL,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_mov_owner ON public.movimentacoes_estoque(owner_id, criado_em DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.movimentacoes_estoque TO authenticated;
GRANT ALL ON public.movimentacoes_estoque TO service_role;
ALTER TABLE public.movimentacoes_estoque ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own mov" ON public.movimentacoes_estoque FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

-- Alertas
CREATE TABLE public.alertas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tipo public.alerta_tipo NOT NULL,
  material_id UUID REFERENCES public.materiais(id) ON DELETE CASCADE,
  equipamento_id UUID REFERENCES public.equipamentos(id) ON DELETE CASCADE,
  mensagem TEXT NOT NULL,
  resolvido BOOLEAN NOT NULL DEFAULT false,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_alert_owner ON public.alertas(owner_id, resolvido, criado_em DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.alertas TO authenticated;
GRANT ALL ON public.alertas TO service_role;
ALTER TABLE public.alertas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own alert" ON public.alertas FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

-- Lista compras
CREATE TABLE public.lista_compras (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  material_id UUID NOT NULL REFERENCES public.materiais(id) ON DELETE CASCADE,
  quantidade_sugerida NUMERIC NOT NULL DEFAULT 0,
  comprado BOOLEAN NOT NULL DEFAULT false,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_lc_owner ON public.lista_compras(owner_id, comprado);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lista_compras TO authenticated;
GRANT ALL ON public.lista_compras TO service_role;
ALTER TABLE public.lista_compras ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own lc" ON public.lista_compras FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

-- updated_at trigger
CREATE OR REPLACE FUNCTION public.touch_updated_at() RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.atualizado_em = now(); RETURN NEW; END; $$;
CREATE TRIGGER tg_materiais_touch BEFORE UPDATE ON public.materiais FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Auto profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, nome) VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'nome', NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END; $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Alerta de estoque baixo (idempotente)
CREATE OR REPLACE FUNCTION public.check_estoque_baixo() RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.quantidade_atual <= NEW.estoque_minimo AND NEW.estoque_minimo > 0 THEN
    IF NOT EXISTS (SELECT 1 FROM public.alertas WHERE material_id = NEW.id AND tipo = 'estoque_baixo' AND resolvido = false) THEN
      INSERT INTO public.alertas (owner_id, tipo, material_id, mensagem)
      VALUES (NEW.owner_id, 'estoque_baixo', NEW.id, 'Estoque baixo: ' || NEW.nome || ' (' || NEW.quantidade_atual || '/' || NEW.estoque_minimo || ')');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.lista_compras WHERE material_id = NEW.id AND comprado = false) THEN
      INSERT INTO public.lista_compras (owner_id, material_id, quantidade_sugerida)
      VALUES (NEW.owner_id, NEW.id, GREATEST(NEW.estoque_minimo * 2 - NEW.quantidade_atual, NEW.estoque_minimo));
    END IF;
  ELSIF NEW.quantidade_atual > NEW.estoque_minimo THEN
    UPDATE public.alertas SET resolvido = true WHERE material_id = NEW.id AND tipo = 'estoque_baixo' AND resolvido = false;
  END IF;
  RETURN NEW;
END; $$;
CREATE TRIGGER tg_materiais_alerta AFTER INSERT OR UPDATE OF quantidade_atual, estoque_minimo ON public.materiais FOR EACH ROW EXECUTE FUNCTION public.check_estoque_baixo();

-- RPC: registrar tatuagem
CREATE OR REPLACE FUNCTION public.registrar_tatuagem(
  p_data DATE,
  p_cliente TEXT,
  p_projeto TEXT,
  p_duracao NUMERIC,
  p_valor NUMERIC,
  p_observacoes TEXT,
  p_itens JSONB
) RETURNS UUID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_tat_id UUID;
  v_item JSONB;
  v_mat RECORD;
  v_qtd NUMERIC;
  v_custo_total NUMERIC := 0;
  v_custo_item NUMERIC;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  -- valida estoque
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_itens) LOOP
    v_qtd := (v_item->>'quantidade')::NUMERIC;
    SELECT * INTO v_mat FROM public.materiais WHERE id = (v_item->>'material_id')::UUID AND owner_id = v_uid;
    IF NOT FOUND THEN RAISE EXCEPTION 'Material não encontrado'; END IF;
    IF v_mat.quantidade_atual < v_qtd THEN
      RAISE EXCEPTION 'Estoque insuficiente para %: disponível %, requerido %', v_mat.nome, v_mat.quantidade_atual, v_qtd;
    END IF;
  END LOOP;

  INSERT INTO public.tatuagens (owner_id, data, cliente, projeto, duracao_horas, valor_cobrado, observacoes)
  VALUES (v_uid, p_data, p_cliente, p_projeto, COALESCE(p_duracao, 0), COALESCE(p_valor, 0), p_observacoes)
  RETURNING id INTO v_tat_id;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_itens) LOOP
    v_qtd := (v_item->>'quantidade')::NUMERIC;
    SELECT * INTO v_mat FROM public.materiais WHERE id = (v_item->>'material_id')::UUID AND owner_id = v_uid;
    v_custo_item := v_qtd * v_mat.custo_unitario;
    v_custo_total := v_custo_total + v_custo_item;

    INSERT INTO public.consumo_materiais (owner_id, tatuagem_id, material_id, quantidade, custo_no_momento)
    VALUES (v_uid, v_tat_id, v_mat.id, v_qtd, v_custo_item);

    UPDATE public.materiais SET quantidade_atual = quantidade_atual - v_qtd WHERE id = v_mat.id;

    INSERT INTO public.movimentacoes_estoque (owner_id, material_id, tipo, quantidade, motivo, referencia_tatuagem_id)
    VALUES (v_uid, v_mat.id, 'saida', v_qtd, 'Tatuagem: ' || p_cliente, v_tat_id);
  END LOOP;

  UPDATE public.tatuagens SET custo_materiais = v_custo_total WHERE id = v_tat_id;
  RETURN v_tat_id;
END; $$;

GRANT EXECUTE ON FUNCTION public.registrar_tatuagem(DATE, TEXT, TEXT, NUMERIC, NUMERIC, TEXT, JSONB) TO authenticated;
