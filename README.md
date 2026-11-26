# Solar+ Comodatos

Landing page de equipamentos em comodato (referência: https://solarcomodatos.com.br/) + painel
administrativo para gestão de solicitações, clientes e contratos.

## Stack

- [React 19](https://react.dev) + [TypeScript](https://www.typescriptlang.org)
- [Vite](https://vite.dev)
- [Tailwind CSS v4](https://tailwindcss.com)
- [React Router v7](https://reactrouter.com)
- DM Sans (texto) + Outfit (títulos) via [Fontsource](https://fontsource.org)
- [lucide-react](https://lucide.dev)
- [Oxlint](https://oxc.rs) + [Prettier](https://prettier.io)
- [Cloudflare Workers](https://developers.cloudflare.com/workers/) (assets estáticos)

## Rodando

```bash
npm install
npm run dev
```

App em `http://localhost:5173`.

## Rotas

| Rota                | Descrição                                        |
| ------------------- | ------------------------------------------------ |
| `/`                 | Landing page                                     |
| `/admin/login`      | Login do painel (Supabase Auth ou demo)          |
| `/admin`            | Visão geral com dados reais dos cadastros        |
| `/admin/cadastros`  | Cadastros dos clientes (lista, busca e detalhes) |
| `/admin/aplicativo` | Link externo ou upload do APK do aplicativo      |

> As rotas `/admin/contratos`, `/admin/clientes` e `/admin/configuracoes` continuam como telas de
> exemplo, fora do menu, até o CRUD de contratos/clientes entrar.

## Painel do admin

O painel é mobile-first (menu horizontal no mobile, sidebar no desktop):

- **Visão geral** — totais reais de cadastros, aprovados, em análise e reprovados, gráfico dos
  últimos 6 meses e últimos cadastros recebidos. Os números vêm de uma RPC agregada
  (`solicitacoes_stats`), sem carregar a tabela inteira no navegador.
- **Cadastros** — lista paginada (20 por página) com busca e filtro executados no servidor. No
  mobile os registros viram cards; no desktop, tabela.
- **Detalhes do cliente** — modal com CNPJ, razão social, situação cadastral, endereço completo,
  contato, perfil comercial, equipamentos selecionados, observações, protocolo e datas. O admin pode
  alterar o status (`aprovado`, `em análise`, `reprovado`, `concluído`, `novo`).
- **Aplicativo** — configuração do link App Store/Play Store ou upload do APK no bucket privado.

A leitura e a atualização usam o usuário autenticado com papel **admin** no Supabase. Sem Supabase
configurado, as páginas mostram um aviso e o login continua no modo demonstração.

> A autenticação usa **Supabase Auth** quando `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` existem.
> O cadastro público de novos usuários está desativado; o usuário admin recebe o papel
> `app_metadata.role = "admin"`.

## Auditoria e performance

- **Busca**: coluna gerada `search_text` (nome, razão social, CNPJ, e-mail, cidade, telefones,
  protocolo e equipamentos) com índice **GIN/pg_trgm**, usada por ILIKE no servidor.
- **Paginação**: `range` de 20 itens com `count=exact`, ordenação estável por `created_at, id` e
  índices compostos `(created_at desc, id desc)` e `(status, created_at desc, id desc)`.
- **Integridade**: índice único parcial garante **um cadastro aprovado por CNPJ**; constraints de
  formato para CNPJ, CEP, UF, e-mail, telefone e WhatsApp.
- **Escrita protegida**: o `anon` não insere direto na tabela. O cadastro passa pela RPC
  `criar_solicitacao`, que valida e normaliza no banco, gera o protocolo, força `status='aprovado'`
  e é idempotente (retorna o protocolo existente).
- **RLS**: `anon` só lê `configuracoes` e executa as RPCs públicas; `authenticated` só acessa dados
  se `is_admin()` (papel no `app_metadata`). Bucket e configurações também são admin-only.
- **Bundle**: landing carrega ~118 kB gzip; admin, modal de cadastro e client do Supabase são
  carregados sob demanda (code splitting).

Testes executados via REST: insert anônimo direto retorna `permission denied`; RPC cria e
idempotiza; admin lê/busca/pagina/atualiza; usuário comum vê lista vazia, estatísticas zeradas e não
altera registros.

## Landing page

Âncoras seguem a referência: `#inicio`, `#equipamentos`, `#como`, `#atendimento`, `#conheca` e
`#rodape`.

1. Header vermelho fixo + hero com imagem, selo e faixa de públicos
2. Catálogo comercial (9 equipamentos)
3. Como funciona (3 passos)
4. Central de atendimento (atalhos para o cadastro)
5. Portfólio de bebidas (4 categorias)
6. “Mais visibilidade para suas bebidas”
7. “Seu ponto de venda merece atenção”
8. CTA final + banner “Transforme seu ponto de venda”
9. Rodapé

- Todos os CTAs abrem o **cadastro em 4 etapas** (`src/components/request/`): identificação, dados
  do estabelecimento, perfil comercial e escolha do comodato, com validação por campo e protocolo
  final.
- Na **etapa 4** o cliente escolhe até **dois** equipamentos entre os 9 do catálogo (geladeiras,
  balcões, expositores, cooler, post-mix e mesas/cadeiras), com imagens, contador e limite visual.
  A seleção fica em `equipamentos_selecionados` (array) e também em `equipamento_interesse` (texto
  para exibição).
- Após **Finalizar cadastro** começa a sequência de loading (“Preparando”, “Analisando”,
  “Verificando”, “Finalizando”) e a tela verde **Cadastro aprovado** com o(s) equipamento(s), CTA
  para baixar o app e fallback de suporte. **Sem captcha.**
- A consulta de CNPJ tem **cache + rate limit** no cliente (2 s entre consultas e 10/min) e, antes
  de chamar a BrasilAPI, verifica no Supabase se o CNPJ já tem cadastro aprovado — nesse caso o
  cliente vai direto para a tela final com o aviso “Cadastro já aprovado”.
- O envio grava no **Supabase** quando configurado; sem credenciais, usa um stub local (nada é
  gravado) para permitir testar o fluxo.
- O fluxo comercial (cards, rodapé, botão flutuante e CTAs) abre o cadastro. O **suporte** fica no
  WhatsApp +55 19 99850-5139, com link no rodapé, na central de atendimento e nas telas de erro de
  cadastro/download. Não há chat em tempo real.
- O formulário tem validação por campo (destaques em vermelho) e fallback de suporte se o envio
  falhar ou o download do app não funcionar.

## Suporte

O WhatsApp de suporte é configurado em `src/lib/config.ts`:

- número exibido: **+55 19 99850-5139**
- link: `https://wa.me/5519998505139` com mensagem pronta (“Olá! Preciso de ajuda.”)
- usado no rodapé, na central de atendimento, no erro de envio do cadastro e no card do aplicativo
  na tela de aprovação. Se o download falhar, o cliente fala direto com o suporte.

## Supabase

O client está em `src/lib/supabase.ts`, o envio em `src/lib/requests.ts` e a checagem de cadastro
aprovado em `src/lib/registration.ts`.

1. Crie o projeto no Supabase.
2. Aplique as migrations de `supabase/migrations/` (SQL Editor, CLI `npx supabase db push` ou MCP):
   - `20261126120000_create_solicitacoes.sql` — cadastros da landing.
   - `20261126130000_configuracoes_e_app.sql` — configurações, bucket `app-downloads` e RPC de
     consulta de cadastro aprovado.
   - `20261126140000_auditoria_performance_seguranca.sql` — pg_trgm, índices, constraints, RPC de
     cadastro, estatísticas e RLS por papel admin.
   - `20261126150000_escolha_comodato.sql` — coluna `equipamentos_selecionados`, limite de dois
     equipamentos e primeira versão da RPC de cadastro atualizada.
   - `20261126160000_todos_equipamentos_comodato.sql` — lista completa dos 9 equipamentos na RPC,
     mantendo o limite de dois por cadastro.
3. Configure o Supabase no build. Neste projeto, o `.env.production` já contém a URL e a
   **publishable key** públicas do projeto. Para outro ambiente, use `.env.local`/variáveis da
   Cloudflare:

   ```bash
   VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
   VITE_SUPABASE_ANON_KEY=sua-anon-key-ou-publishable-key
   ```

4. Crie o usuário do admin em **Authentication → Users** (email + senha) e defina
   `app_metadata.role = "admin"`. Mantenha o signup público desativado. O login do painel usa
   Supabase Auth quando configurado; sem credenciais, continua no modo demonstração.
5. Reinicie o `npm run dev`.

- Tabela `public.solicitacoes`: protocolo único, dados do CNPJ (razão social/situação), endereço,
  contato, perfil comercial, status, origem, `search_text` gerado e timestamps.
- Tabela `public.configuracoes`: fonte do app (`url` ou `file`), URL externa, caminho/nome do APK.
- RLS: `anon` só lê `configuracoes` e executa as RPCs públicas; `authenticated` só lê/atualiza com
  `is_admin()`; o `anon` não insere direto em `solicitacoes`.
- Use somente a chave **publishable/anon** no navegador. Nunca exponha a `service_role` com prefixo
  `VITE_`.
- O formulário passa pela RPC `criar_solicitacao` e grava `status = 'aprovado'` para manter o fluxo
  da tela verde. O atalho **“cadastro já aprovado”** também usa uma RPC pública enxuta que devolve
  apenas o protocolo.
- O projeto atual já está configurado (migrations aplicadas, usuário admin criado e signups
  desativados). Ao criar outro ambiente, repita os passos acima e gere os tipos com
  `supabase gen types typescript`.

## Aplicativo oficial (admin)

A tela **Aplicativo** (no menu do admin) grava em `public.configuracoes`. O admin escolhe:

- **Link externo** — App Store, Play Store ou qualquer URL; o botão da tela de aprovação abre
  direto.
- **Arquivo APK** — upload para o bucket privado `app-downloads`; o botão aponta para a Edge
  Function `app-download`, que gera uma URL assinada (5 min) e redireciona.

Nada de link fixo na Cloudflare. A Edge Function já está publicada:

```bash
npx supabase functions deploy app-download --remote=SEU_PROJECT_REF --no-verify-jwt --yes
```

O `supabase/config.toml` já marca `verify_jwt = false` para essa função. Sem configuração salva, o
botão na tela de aprovação fica desabilitado com “Disponível em breve na loja oficial”. Configure o
destino em **Aplicativo** no painel.

## Consulta de CNPJ

No passo 1 do cadastro, ao completar um CNPJ válido, a BrasilAPI é consultada automaticamente
(`src/lib/cnpj.ts`):

- exibe a **situação cadastral** (ex.: ATIVA) e a razão social;
- pré-preenche nome fantasia, CEP, endereço, cidade/UF, e-mail e telefone;
- em erro (não encontrado, limite de consultas ou conexão), avisa e libera o preenchimento manual.

A BrasilAPI (https://brasilapi.com.br) é pública, gratuita e com CORS liberado. Para produção, a
recomendação é passar a consulta por um Worker nosso (cache + rate limit) — a função já isola o
provedor para facilitar a troca.

## Mídias

As imagens da referência já estão em **`src/assets/media/`** e são resolvidas automaticamente pelo
slug (nome do arquivo sem extensão). Para trocar por uma versão oficial, substitua o arquivo mantendo
o mesmo nome. Formatos aceitos: jpg, jpeg, png, webp, avif e svg.

| Arquivo                       | Onde aparece                         | Dimensões originais |
| ----------------------------- | ------------------------------------ | ------------------- |
| `equip-1.jpg`                 | Hero e catálogo (1 porta)            | 425×578             |
| `equip-2.jpg` … `equip-6.jpg` | Catálogo                             | 425×578             |
| `equip-3.jpg`                 | Catálogo + seção “Mais visibilidade” | 425×578             |
| `cooler-mini.png`             | Catálogo — Cooler                    | 447×447             |
| `post-mix.png`                | Catálogo — Post-Mix                  | 500×500             |
| `mesas-cadeiras.png`          | Catálogo — Mesas e cadeiras          | 1304×1960           |
| `categoria-1.png` … `4.png`   | Portfólio de bebidas                 | ~134×120            |

- O **logo é texto** (Georgia itálico + subtítulo), como no site original — não existe arquivo de
  logo. O componente `Logo` aceita um arquivo opcional `logo.*` em `src/assets/media/` caso queiram
  trocar por uma marca em imagem.
- O favicon oficial está em `public/favicon.svg` (quadrado vinho, “S” branco e “+” vermelho).
- `equip-7.jpg` existe no material original, mas não é usado pela página.
- `mesas-cadeiras.png` é pesada (~2,8 MB); vale otimizar quando a mídia definitiva chegar.

## Identidade visual

Paleta oficial em `src/index.css` (bloco `@theme`):

| Token           | Hex                   | Uso                               |
| --------------- | --------------------- | --------------------------------- |
| `brand-600`     | `#E5231A`             | vermelho principal                |
| `wine-900`      | `#681A34`             | vinho secundário                  |
| `ink`           | `#17191D`             | texto principal                   |
| `muted`         | `#687079`             | texto secundário                  |
| `light`         | `#F5F5F6`             | fundo claro                       |
| `brand-700`     | `#C91F19`             | menu mobile / hover               |
| `wine-border`   | `#7B2344`             | borda dos cards do portfólio      |
| `focus`         | `#FFB03A`             | contorno de foco (âmbar)          |
| `info-50`/`700` | `#E3F0FF` / `#21496B` | caixa de informação do formulário |
| `blush`         | `#F9E9E7`             | rosa claro (hero)                 |
| `cream`         | `#FFF3F1`             | rosa do gradiente dos cards       |
| `wine-mist`     | `#F4E7EB`             | rosa vinho (bloco “destaque”)     |

Tipografia: **DM Sans** no corpo e **Outfit** nos títulos (letter-spacing `-0.035em`). H1 do hero em
`clamp(42px, 5vw, 72px)`.

Layout **mobile-first**: breakpoints em `min-width`, alvos de toque de pelo menos 44px e inputs com
16px no mobile (evita o zoom automático do iOS). O modal tem scrollbar fina no padrão do design.

## Scripts

| Script                 | O que faz                                      |
| ---------------------- | ---------------------------------------------- |
| `npm run dev`          | Servidor de desenvolvimento                    |
| `npm run build`        | Typecheck + build de produção em `dist/`       |
| `npm run preview`      | Prévia local do build                          |
| `npm run typecheck`    | Checagem de tipos                              |
| `npm run lint`         | Oxlint                                         |
| `npm run format`       | Prettier                                       |
| `npm run format:check` | Verifica formatação                            |
| `npm run deploy`       | Build + `wrangler deploy` (Cloudflare Workers) |
| `npm run cf:dev`       | Build + preview do Worker localmente           |

## Deploy na Cloudflare

### Opção A — Cloudflare Pages (tela “Build settings”)

É a tela com **Framework preset / Build output directory**. Use:

- **Framework preset:** `None` (ou `Vite`, se preferir o preenchimento automático)
- **Build command:** `npm run build`
- **Build output directory:** `dist` (não use `/`)
- **Root directory:** deixe vazio (o projeto está na raiz do repo)
- **Production branch:** `main`
- **Environment variables:**
  - `NODE_VERSION=22` (obrigatório)
  - `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` são opcionais como override: o
    `.env.production` já contém a URL e a publishable key públicas deste projeto

O arquivo `public/_redirects` já faz o fallback do SPA, então rotas como `/admin/login` funcionam
ao atualizar a página. O `public/_headers` aplica cache e headers de segurança. O `wrangler.jsonc`
não é usado pelo Pages.

> Variáveis `VITE_*` são embutidas no build. Se mudar alguma, dispare um novo deploy.
> O `.env.production` só contém chaves públicas (publishable). Nunca coloque `service_role` ou PAT
> no repositório. Depois do primeiro deploy, adicione o domínio de dev em **Custom domains**.

### Opção B — Cloudflare Workers (wrangler)

`wrangler.jsonc` já configura `assets.directory: ./dist`, fallback de SPA (React Router) e os
headers de segurança.

1. Cloudflare → **Workers & Pages → Create → Workers → Connect to Git**.
2. Build command: `npm run build`
3. Deploy command: `npx wrangler deploy`
4. Variáveis: `NODE_VERSION=22` (as variáveis do Supabase são opcionais como override do
   `.env.production`)
5. Em **Settings → Domains & Routes**, adicione o domínio/subdomínio de dev.

Deploy manual:

```bash
npm run deploy
```

## Pendências antes de produção

- [x] Configurar Supabase, aplicar as cinco migrations e testar RLS
- [x] Criar usuário admin com papel `admin`, desativar signups e publicar a Edge Function
- [ ] Configurar o link/APK do aplicativo em **Aplicativo** no painel
- [ ] Fazer o deploy do novo build na Cloudflare e configurar o domínio de dev
- [ ] Rotacionar os tokens expostos (GitHub PAT e Supabase PAT) e trocar a senha demo do admin
- [ ] CRUD de contratos/clientes no Supabase (telas legadas ainda são mock e estão fora do menu)
- [ ] Mover a consulta de CNPJ para um Worker (hoje cache/rate limit no cliente)
- [ ] Integrar chat em tempo real (o suporte por WhatsApp já está ativo)
- [ ] Substituir as imagens ilustrativas pelas mídias oficiais, se houver
- [ ] Otimizar `mesas-cadeiras.png`
- [ ] Ajustes finais de SEO/Open Graph
- [ ] Domínio de produção no Cloudflare
