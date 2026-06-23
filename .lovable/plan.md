# Sistema de Gestão de Estoque — Estúdio de Tatuagem

SaaS pessoal para um tatuador autônomo controlar materiais, equipamentos e tatuagens, com baixa automática de estoque, alertas e relatórios. Tema escuro, inspiração Notion/Linear/Stripe.

## Stack

- **Frontend:** React + Vite + TanStack Start (já é o template do projeto), Tailwind v4, shadcn/ui
- **Backend:** Lovable Cloud (Supabase gerenciado) — Postgres + Auth + RLS + Storage
- **Auth:** Email/senha + Google
- **Deploy:** Botão Publish da Lovable (não Vercel — Lovable já hospeda; explico no fim)

> Observação sobre Vercel: o template é TanStack Start. Vou publicar pela própria Lovable (um clique, domínio `.lovable.app`, suporta domínio custom). Se você fizer questão de Vercel depois, dá pra exportar o repo no GitHub e fazer deploy lá — instruções no final.

## Modelo de dados (Postgres + RLS por `owner_id = auth.uid()`)

```text
profiles(id=auth.users, nome, criado_em)

categorias_materiais(id, nome)   -- seed: agulha, cartucho, tinta, descartavel
materiais(
  id, owner_id, categoria_id,
  nome, marca, modelo, configuracao, espessura,
  cor, volume_ml, lote, validade,            -- usados por tintas
  unidade,                                    -- 'un' | 'ml'
  quantidade_atual numeric,
  estoque_minimo numeric,
  custo_unitario numeric,
  observacoes, criado_em, atualizado_em
)

equipamentos(id, owner_id, tipo['maquina'|'fonte'], nome, marca, modelo,
             serial, data_compra, status, observacoes)
manutencoes(id, equipamento_id, owner_id, data, tipo, descricao, custo)

tatuagens(id, owner_id, data, cliente, projeto, duracao_horas,
          valor_cobrado, custo_materiais, observacoes)
consumo_materiais(id, tatuagem_id, material_id, quantidade, custo_no_momento)

movimentacoes_estoque(id, owner_id, material_id, tipo['entrada'|'saida'|'ajuste'],
                      quantidade, motivo, referencia_tatuagem_id, criado_em, autor_id)

alertas(id, owner_id, tipo['estoque_baixo'|'tinta_vencendo'|'equipamento_revisao'],
        material_id, equipamento_id, mensagem, resolvido, criado_em)

lista_compras(id, owner_id, material_id, quantidade_sugerida, criado_em, comprado)
```

**Funções/Triggers SQL:**
- `registrar_tatuagem(tatuagem, itens jsonb)` — RPC transacional: insere tatuagem, valida estoque, insere consumo, decrementa `quantidade_atual`, grava `movimentacoes_estoque`, soma `custo_materiais`. Falha se estoque insuficiente.
- Trigger `after update on materiais` → se `quantidade_atual <= estoque_minimo`, insere `alertas` + `lista_compras` (idempotente).
- Job/consulta para `tinta_vencendo` (<90 dias) e `equipamento_revisao` (>180 dias sem manutenção) — calculados em view, sem cron.
- Todas as tabelas: RLS `owner_id = auth.uid()`, GRANTs para `authenticated`.

## Telas

```text
/auth                       login / cadastro (email + Google)
/_authenticated/
  /                         Dashboard (KPIs + alertas + atalhos)
  /materiais                lista com filtro por categoria + busca
  /materiais/novo|:id       form
  /equipamentos             lista (máquinas + fontes) + status
  /equipamentos/:id         detalhes + histórico de manutenção
  /tatuagens                lista
  /tatuagens/nova           form com seleção dinâmica de materiais
  /tatuagens/:id            detalhe + consumo + lucro
  /relatorios               consumo, custos, top materiais, por cliente
  /compras                  lista de compras automática
  /configuracoes            perfil
```

## Fluxo "Registrar tatuagem"

```text
form → escolhe materiais (autocomplete) e quantidades
     → submit chama RPC registrar_tatuagem
     → backend: valida estoque, debita, registra movimentação, cria alertas
     → frontend invalida queries (dashboard, materiais, tatuagens)
```

## UX

- Tema escuro por padrão, paleta neutra com 1 acento (vermelho-tatuagem suave), tipografia Inter, layout com sidebar fixa em desktop / bottom-nav em mobile, cards com bordas sutis, números grandes nos KPIs, tabelas densas estilo Linear, toasts para confirmações.

## Estrutura de pastas (resumo)

```text
src/
  routes/
    auth.tsx
    _authenticated/route.tsx (gerenciado)
    _authenticated/index.tsx
    _authenticated/materiais.tsx, materiais.$id.tsx, materiais.novo.tsx
    _authenticated/equipamentos.tsx, equipamentos.$id.tsx
    _authenticated/tatuagens.tsx, tatuagens.nova.tsx, tatuagens.$id.tsx
    _authenticated/relatorios.tsx
    _authenticated/compras.tsx
    _authenticated/configuracoes.tsx
  components/
    layout/ (Sidebar, Topbar, BottomNav)
    dashboard/ (KpiCard, AlertList)
    materiais/, tatuagens/, equipamentos/, relatorios/
  lib/
    queries.ts  (queryOptions)
  integrations/supabase/ (gerado)
```

## Plano de implementação

1. Ativar Lovable Cloud + configurar Google OAuth.
2. Migration SQL: enums, tabelas, RLS, GRANTs, seeds de categoria, RPC `registrar_tatuagem`, triggers de alerta.
3. Design system (tokens em `src/styles.css`, variantes de Button/Card).
4. Layout autenticado (sidebar/bottom-nav) + tela de Auth.
5. CRUD Materiais → CRUD Equipamentos+Manutenção → Registro de Tatuagens (com RPC).
6. Dashboard (KPIs + alertas).
7. Relatórios (agregações via queries).
8. Lista de compras + histórico de movimentações.
9. Polimento responsivo + estados vazios + toasts.
10. Publish.

## Melhorias futuras (não no MVP)

- Upload de fotos da tatuagem (Storage).
- Exportação CSV/PDF dos relatórios.
- Multi-usuário (assistentes) com papéis.
- Leitor de código de barras para entrada de estoque.
- Integração WhatsApp para confirmação de agendamento.
- PWA instalável.

## Sobre Vercel

Vou publicar pelo botão da Lovable (mais simples e já integrado ao backend). Se depois quiser Vercel: GitHub → import no Vercel → variáveis `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY` → build `bun run build`.

---

Posso seguir com essa arquitetura? Quer que eu já inclua **login com Google** desde o início, ou começamos só com email/senha?
