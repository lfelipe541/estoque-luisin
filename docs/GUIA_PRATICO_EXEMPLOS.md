# 📚 GUIA PRÁTICO - Exemplos de Uso

## 🎯 Cenários Reais de Uso

### Cenário 1: Você Chega no Estúdio Hoje (21/06)

```
MOMENTO 1: Início do Dia
─────────────────────────

Você entra no sistema:
1. Clica em TATUAGENS → Vê a lista de tatuagens do mês
2. Clica em RELATÓRIOS → Vê que:
   ├─ Tinta Vermelha: 10 ML (Estoque Mínimo: 50 ML) ⚠️ BAIXO
   ├─ Cartucho Preto: 2 un (Estoque Mínimo: 5 un) ⚠️ BAIXO  
   └─ Agulha #10: 45 un ✅ OK


AÇÃO: Você nota que precisa comprar tinta vermelha e cartucho

(Você pode:
 a) Comprar agora antes de trabalhar
 b) Registrar no seu caderno de compras
 c) Integrar com sistema de pedidos futura)
```

### Cenário 2: Cliente Chega - Tatuagem de Dragão

```
MOMENTO 2: Novo Cliente - João Silva
─────────────────────────

Você abre a aba TATUAGENS → "+ Nova tatuagem"

Preenche:
┌───────────────────────────────────────┐
│ Data: 21/06/2026                      │
│ Cliente: João Silva                   │
│ Duração: 2 horas                      │
│ Projeto: Dragão colorido              │
│ Observações: Cliente sabe que dói     │
│                                       │
│ MATERIAIS UTILIZADOS:                 │
│                                       │
│ Material: Tinta Vermelha              │
│ Quantidade: 1 un                      │
│ ➡️ Batoques (ML): 25                  │ ← NOVO! Você digitou
│                                       │
│ Material: Tinta Preta                 │
│ Quantidade: 1 un                      │
│ ➡️ Batoques (ML): 15                  │
│                                       │
│ Material: Agulha #10                  │
│ Quantidade: 50 un                     │
│ (sem ML - não é tinta)                │
│                                       │
│ [Registrar tatuagem] ✅              │
└───────────────────────────────────────┘


RESULTADO IMEDIATO:
├─ Tatuagem criada e salva ✅
├─ Tinta Vermelha: 10 ML → 10-25 = ❌ ERRO!
│  └─ Sistema avisa: "Estoque insuficiente"
│
└─ Você precisa comprar a tinta antes de fazer

(Neste caso você:
 a) Tira a tinta vermelha da tatuagem
 b) Usa uma cor diferente
 c) Adia a tatuagem
 d) Vai comprar tinta rápido antes de fazer)


SEGUNDA TENTATIVA (com estoque OK):
─────────────────────────────────────

Supondo você comprou 2 unidades de tinta vermelha (50 ML cada):
├─ Tinta Vermelha: 10 ML → 10+50+50 = 110 ML

Agora registra a tatuagem:
├─ Tinta Vermelha: 1 un, 25 ML ✅
├─ Tinta Preta: 1 un, 15 ML ✅  
└─ Agulha #10: 50 un ✅

ESTOQUE ATUALIZADO:
├─ Tinta Vermelha: 110 ML → 110-25 = 85 ML ✅
├─ Tinta Preta: 45 ML → 45-15 = 30 ML ✅
└─ Agulha #10: 150 un → 150-50 = 100 un ✅
```

### Cenário 3: Segunda Tatuagem do Dia

```
MOMENTO 3: Segundo Cliente - Maria (15h)
──────────────────────────────────────────

Novo cliente chega para "pequena flor".
Você abre: TATUAGENS → "+ Nova tatuagem"

┌───────────────────────────────────────┐
│ Data: 21/06/2026                      │
│ Cliente: Maria                        │
│ Duração: 1 hora                       │
│ Projeto: Flor pequena                 │
│                                       │
│ Materiais:                            │
│                                       │
│ Tinta Preta: 1 un, 10 ML              │
│ Agulha #10: 30 un                     │
│                                       │
│ [Registrar tatuagem] ✅              │
└───────────────────────────────────────┘

ESTOQUE AGORA:
├─ Tinta Vermelha: 85 ML (intacta)
├─ Tinta Preta: 30 ML → 30-10 = 20 ML ✅
└─ Agulha #10: 100 un → 100-30 = 70 un ✅
```

### Cenário 4: Fim do Dia - Verificar Relatórios

```
MOMENTO 4: Encerramento (22h)
──────────────────────────────

Você clica em RELATÓRIOS para ver o resumo do dia:

┌─────────────────────────────────────────┐
│ 📊 RESUMO GERAL                         │
├─────────────────────────────────────────┤
│ Total de Tatuagens: 2 (hoje)            │
│ Materiais Baixo Estoque: 2              │
│ Materiais Cadastrados: 28               │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ ⚠️ MATERIAIS COM ESTOQUE BAIXO          │
├─────────────────────────────────────────┤
│ Tinta Vermelha | 85 ML | Min: 50 ML    │
│ Cartucho Preto | 2 un  | Min: 5 un     │
└─────────────────────────────────────────┘

📈 MATERIAIS MAIS UTILIZADOS
┌──────────────────────────────┐
│ Material | Qtd | ML Consumido│
├──────────────────────────────┤
│ Tinta Preta | 2 un | 25 ML   │
│ Agulha #10 | 80 un | — |
│ ... (outros)              
└──────────────────────────────┘

📦 ESTOQUE ATUAL (Top 5)
┌────────────────────────────────┐
│ Agulha #10 | 70 un | ✅ OK     │
│ Tinta Preta | 20 ML | ⚠️ Baixo │
│ Tinta Vermelha | 85 ML | OK   │
│ ... (outros)
└────────────────────────────────┘

CONCLUSÃO DO DIA:
├─ 2 tatuagens registradas ✅
├─ 80 un de agulha usadas
├─ 25 ML de tinta usados
├─ Tinta preta está acabando (20 ML)
└─ Precisa comprar tinta preta AMANHÃ
```

---

## 💰 Comparativo: Antes vs Depois

### ANTES DAS MUDANÇAS
```
Ao registrar tatuagem:
┌─────────────────────────────────┐
│ Data                            │
│ Cliente                         │
│ Valor Cobrado: R$ 300 ← Mostrava
│ Projeto                         │
│ Duração                         │
│ Materiais utilizados (unidades) │
│ ← Sem controle de ML           │
└─────────────────────────────────┘

Na listagem:
┌──────────────────────────────────────────┐
│ Data | Cliente | Projeto | Valor | Custo │
│ 21/06| João   | Dragão | R$ 300 | R$ 50 │
│ ← Dados financeiros ocupando espaço     │
└──────────────────────────────────────────┘

Relatórios:
├─ Receita vs Custo (não é seu foco)
├─ Top clientes por receita
├─ Lucro por mês
└─ ← Sem informações operacionais
```

### DEPOIS DAS MUDANÇAS
```
Ao registrar tatuagem:
┌──────────────────────────────┐
│ Data                         │
│ Cliente                      │
│ Projeto                      │
│ Duração                      │
│ Materiais:                   │
│  - Nome                      │
│  - Quantidade                │
│  - 🆕 Batoques (ML)         │
└──────────────────────────────┘

Na listagem:
┌────────────────────────────────┐
│ Data | Cliente | Projeto | ML  │
│ 21/06| João   | Dragão | 40 ML│
│ ← Dados operacionais focado   │
└────────────────────────────────┘

Relatórios:
├─ 🆕 Total de tatuagens
├─ 🆕 Materiais em estoque baixo (alerta!)
├─ 🆕 Consumo de tinta em ML
├─ 🆕 Estoque atual detalhado
└─ ← Informações que você precisa
```

---

## 📊 Análises que Você Pode Fazer Agora

### Análise 1: Duração da Tinta Vermelha

```
Seu estoque: 85 ML de tinta vermelha
Seu consumo histórico:

Data     | Cliente | ML Usado | Total Mês
────────────────────────────────────────────
21/06    | João    | 25       | 25 ML
21/06    | Maria   | 0        | 25 ML
20/06    | Pedro   | 30       | 55 ML
20/06    | Ana     | 20       | 75 ML
19/06    | Carlos  | 15       | 90 ML

Análise:
├─ Consumo esta semana: 90 ML em 3 dias
├─ Média: 30 ML/dia
├─ Seu estoque: 85 ML
├─ Dura: ~2-3 dias ⚠️
└─ AÇÃO: Compra urgente!
```

### Análise 2: Quem Consome Mais Tinta

```
Cliente | Sessões | ML Total | ML/Sessão
─────────────────────────────────────────
João    | 8       | 240 ML   | 30 ML
Maria   | 5       | 100 ML   | 20 ML
Pedro   | 3       | 120 ML   | 40 ML
Ana     | 12      | 180 ML   | 15 ML

Conclusão:
├─ Pedro faz tatuagens GRANDES (40 ML/sessão)
├─ Ana faz tatuagens PEQUENAS (15 ML/sessão)
└─ Você pode até oferecer desconto diferenciado!
```

### Análise 3: Otimização de Compras

```
Seu gasto de tinta ao mês: ~450 ML

Cenário A: Comprar 1 tinta por vez
├─ Preço: R$ 50/un (1 un = 50 ML)
├─ Compras/mês: ~9 compras
├─ Total: R$ 450
└─ Inconveniente: Faz 9 pedidos

Cenário B: Comprar 2 tintas por mês
├─ Preço: R$ 45/un (desconto)
├─ Compras/mês: ~5 compras  
├─ Total: R$ 450
└─ Melhor: Menos trabalho

Cenário C: Pedir 10 tintas/mês com fornecedor fixo
├─ Preço: R$ 40/un (grande volume)
├─ Compras/mês: 1 compra
├─ Total: R$ 400
└─ ⭐ MELHOR: Economiza R$ 50 + facilita logística
```

---

## 🚨 Situações de Erro - Como Resolver

### Erro 1: "Estoque Insuficiente"

```
❌ VOCÊ VÊ:
"Estoque insuficiente para Tinta Vermelha: 
 disponível 10 ML, requerido 25 ML"

✅ O QUE FAZER:

Opção A: Usar outra cor
├─ Mude para Tinta Preta (se tiver estoque)
└─ Cliente pode aceitar

Opção B: Comprar tinta agora
├─ Ligação rápido para fornecedor
├─ Buscar tinta, voltar em 30 min
└─ Registrar tatuagem depois

Opção C: Adiar tatuagem
├─ Ofereça outro horário
├─ Você resolve estoque
└─ Cliente volta no outro dia

Opção D: Usar ML menor
├─ Se estava programado 25 ML, use 10 ML
├─ Trabalho menor/rápido
└─ Menos tinta gasta
```

### Erro 2: Material Não Aparece no Seletor

```
❌ VOCÊ TENTA:
Adicionar material na tatuagem mas ele não aparece
na lista de seleção

🔍 DIAGNÓSTICO:
1. O material foi deletado?
2. O material é seu (mesmo usuário)?
3. O material está ativo?

✅ SOLUÇÃO:
1. Vá em MATERIAIS
2. Procure pelo nome do material
3. Se não encontrar:
   - Verifique se foi deletado
   - Crie um novo material
4. Se encontrar:
   - Confirme que quantidade > 0
   - Confirme que tem quantidade_atual > 0
```

### Erro 3: Tatuagem Salva Mas Estoque Não Atualizou

```
❌ VOCÊ VÊ:
"Tatuagem registrada!" ✅
Mas ao olhar em MATERIAIS, estoque não desceu

🔍 DIAGNÓSTICO:
1. Recarregar a página (F5)?
2. Sair e entrar novamente?

✅ SOLUÇÃO:
1. Abra MATERIAIS
2. Procure pelo material específico
3. Veja a "quantidade_atual"
4. Se não atualizou:
   - Verifique se a tatuagem aparece em TATUAGENS
   - Contacte o desenvolvedor (há um bug)
5. Se atualizou:
   - Era só questão de refresh! 👍
```

---

## 📱 Fluxo Dia a Dia

### Segunda-feira (Início de Semana)

```
1. Cheguei no estúdio (8h)
   ├─ Abro RELATÓRIOS
   ├─ Vejo quem precisa reabastecer
   ├─ Faço lista de compras
   └─ Envio para fornecedor

2. Cliente chega (10h)
   ├─ Abro NOVA TATUAGEM
   ├─ Preencho dados
   ├─ Registro ML de tinta
   ├─ Salvo tatuagem
   └─ Estoque atualiza automaticamente

3. Final do dia (22h)
   ├─ Abro TATUAGENS
   ├─ Verifico tatuagens de hoje
   ├─ Abro RELATÓRIOS
   ├─ Vejo se precisa comprar algo urgente
   └─ Planejamento para amanhã
```

### Final de Semana (Pausa Operacional)

```
Sexta-feira (final do expediente):
├─ Faço relatório semanal
├─ Verifico estoque
├─ Coloco pedido de compras para Segunda
├─ Estoque está organizado ✅

Sábado/Domingo:
└─ Sistema continua funcionando
   (pode registrar tatuagens normalmente)
```

### Final de Mês (Análise)

```
30/06 (último dia do mês):
├─ RELATÓRIOS mostra:
│  ├─ Total tatuagens junho: 48
│  ├─ Total ML tinta: 1.440 ML (48 × 30 ML médio)
│  ├─ Material mais usado: Tinta Preta
│  ├─ Cliente que consumiu mais tinta: João
│  └─ Materiais que precisam reabastecimento: 5
│
├─ Você analisa:
│  ├─ "Junho foi mês produtivo!"
│  ├─ "Tinta Preta está em falta todo mês"
│  ├─ "Preciso aumentar estoque mínimo de Preta"
│  └─ "João faz trabalhos grandes, oferecer combo"
│
└─ Planejamento para Julho:
   ├─ Negociar desconto com fornecedor de Tinta Preta
   ├─ Aumentar estoque mínimo de Preta para 100 ML
   ├─ Pesquisar fornecedor alternativo
   └─ Oferecer pacote para clientes com múltiplas sessões
```

---

## ✨ Resumo de Benefícios Práticos

### Antes:
```
❌ Você tinha que lembrar quanto de tinta gastou
❌ Precisava anotar em papel
❌ Relatórios mostravam dados que você não usava
❌ Surpresa quando acabava a tinta no meio da tatuagem
❌ Difícil saber quando reabastecimento
```

### Depois:
```
✅ Digita na hora quanto de ML gastou
✅ Sistema registra automaticamente
✅ Relatórios mostram exatamente o que você precisa
✅ Alerta visual quando está faltando material
✅ Histórico completo de consumo para análise
✅ Previsão de duração de materiais
✅ Dados para negociar melhor com fornecedores
```

---

**Parabéns pelo sistema! Agora você tem controle total do seu estoque! 🎯**
