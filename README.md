# 🎨 ESTOQUE LUISIN - Sistema de Controle de Estoque

## ⚡ Quick Start (Rápido!)

```bash
# 1. Instale as dependências
npm install

# 2. Configure o .env (copie de .env.example)
cp .env.example .env.local

# 3. Adicione suas credenciais Supabase no .env.local

# 4. Rode o projeto
npm run dev

# 5. Abra no navegador
# http://localhost:5173
```

---

## 🌐 Deploy em Produção (Vercel)

**Veja o arquivo: `DEPLOY_GUIDE.md`**

É super simples! 5 cliques e seu link fica público! ✨

---

## ✨ O que é Novo?

✅ **Rastreamento de Tinta em ML (mililitros)**
- Digite quantos ML de tinta você usou em cada tatuagem

✅ **Alertas de Estoque Baixo**
- Sistema avisa automaticamente quando algo está faltando

✅ **Relatórios Operacionais**
- Veja quanto de material foi gasto, sem dados financeiros confusos

✅ **Interface Limpa**
- Foco apenas no que importa para seu negócio

---

## 📋 Funcionalidades

- 📱 **Materiais** - Controle de estoque
- 💉 **Tatuagens** - Registre cada sessão com ML de tinta
- 📊 **Relatórios** - Veja consumo e alertas
- 🔒 **Seguro** - Autenticação integrada

---

## 🔐 Variáveis de Ambiente

Crie um arquivo `.env.local` (copie `.env.example`):

```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-publica-aqui
```

---

## 🚀 Tech Stack

- **React** + **TypeScript** - Frontend moderno
- **Vite** - Build ultra rápido
- **Tailwind CSS** - Design responsivo
- **Supabase** - Backend com PostgreSQL
- **TanStack** - Query management

---

## 📚 Documentação Completa

Veja a pasta `docs/` para:
- RESUMO_EXECUTIVO.md - Visão geral das mudanças
- GUIA_IMPLEMENTACAO.md - Como implementar
- GUIA_PRATICO_EXEMPLOS.md - Exemplos de uso
- OBSERVACOES_TECNICAS.md - Detalhes técnicos

---

## 🎯 Próximos Passos

1. **Local**: Rode `npm run dev` para testar
2. **Supabase**: Configure seu banco de dados
3. **Vercel**: Faça deploy seguindo `DEPLOY_GUIDE.md`
4. **Produção**: Seu sistema estará online! 🎉

---

## 💡 Primeiras Ações

Ao acessar o sistema:

1. **Crie materiais** (Aba: Materiais)
   - Nome, unidade, quantidade
   - Categoria (tinta, agulha, cartucho, etc)

2. **Registre uma tatuagem** (Aba: Nova Tatuagem)
   - Cliente, data, duração
   - Materiais usados
   - **ML de tinta** ← Novo!

3. **Veja os relatórios** (Aba: Relatórios)
   - Alertas de estoque baixo
   - Consumo de materiais
   - Estoque atual

---

## 🆘 Precisa de Ajuda?

Se algo não funcionar:

1. Verifique o `.env.local` está correto
2. Verifique se o Supabase está configurado
3. Veja os logs no console (F12)
4. Leia `DEPLOY_GUIDE.md` para deploy

---

## 📞 Suporte

Qualquer dúvida ou problema, me chama! 💪

---

**Desenvolvido com ❤️ para seu estúdio de tatuagens**

Versão: 2.0 (Melhorada) | Data: Junho 2026
