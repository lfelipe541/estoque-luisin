-- Adicionar coluna ml_tinta_consumida na tabela tatuagens
ALTER TABLE public.tatuagens ADD COLUMN ml_tinta_consumida NUMERIC NOT NULL DEFAULT 0;

-- Adicionar coluna ml_consumido na tabela consumo_materiais para rastrear ML de tinta
ALTER TABLE public.consumo_materiais ADD COLUMN ml_consumido NUMERIC DEFAULT NULL;

-- Adicionar índice para facilitar queries de consumo por ML
CREATE INDEX idx_cons_ml ON public.consumo_materiais(material_id) WHERE ml_consumido IS NOT NULL;

-- Atualizar a função registrar_tatuagem para suportar ml_consumido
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
  v_ml NUMERIC;
  v_custo_total NUMERIC := 0;
  v_custo_item NUMERIC;
  v_ml_total NUMERIC := 0;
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

  INSERT INTO public.tatuagens (owner_id, data, cliente, projeto, duracao_horas, valor_cobrado, observacoes, ml_tinta_consumida)
  VALUES (v_uid, p_data, p_cliente, p_projeto, COALESCE(p_duracao, 0), COALESCE(p_valor, 0), p_observacoes, 0)
  RETURNING id INTO v_tat_id;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_itens) LOOP
    v_qtd := (v_item->>'quantidade')::NUMERIC;
    v_ml := (v_item->>'ml_consumido')::NUMERIC;
    SELECT * INTO v_mat FROM public.materiais WHERE id = (v_item->>'material_id')::UUID AND owner_id = v_uid;
    v_custo_item := v_qtd * v_mat.custo_unitario;
    v_custo_total := v_custo_total + v_custo_item;
    
    -- Acumula ML se fornecido
    IF v_ml IS NOT NULL AND v_ml > 0 THEN
      v_ml_total := v_ml_total + v_ml;
    END IF;

    INSERT INTO public.consumo_materiais (owner_id, tatuagem_id, material_id, quantidade, custo_no_momento, ml_consumido)
    VALUES (v_uid, v_tat_id, v_mat.id, v_qtd, v_custo_item, v_ml);

    UPDATE public.materiais SET quantidade_atual = quantidade_atual - v_qtd WHERE id = v_mat.id;

    INSERT INTO public.movimentacoes_estoque (owner_id, material_id, tipo, quantidade, motivo, referencia_tatuagem_id)
    VALUES (v_uid, v_mat.id, 'saida', v_qtd, 'Tatuagem: ' || p_cliente, v_tat_id);
  END LOOP;

  -- Atualiza custo e ML total na tatuagem
  UPDATE public.tatuagens SET custo_materiais = v_custo_total, ml_tinta_consumida = v_ml_total WHERE id = v_tat_id;
  RETURN v_tat_id;
END; $$;

GRANT EXECUTE ON FUNCTION public.registrar_tatuagem(DATE, TEXT, TEXT, NUMERIC, NUMERIC, TEXT, JSONB) TO authenticated;
