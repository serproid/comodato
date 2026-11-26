# Comodato App

Landing page + painel administrativo para gestão de contratos de comodato.

## Stack

- [React 19](https://react.dev) + [TypeScript](https://www.typescriptlang.org)
- [Vite](https://vite.dev) (build/dev server)
- [Tailwind CSS v4](https://tailwindcss.com) (via `@tailwindcss/vite`)
- [React Router v7](https://reactrouter.com) (rotas SPA)
- [lucide-react](https://lucide.dev) (ícones)
- [Oxlint](https://oxc.rs) + [Prettier](https://prettier.io) (qualidade de código)
- [Cloudflare Workers](https://developers.cloudflare.com/workers/) (deploy da SPA com assets estáticos)

## Começando

```bash
npm install
cp .env.example .env   # opcional (no Windows: copy .env.example .env)
npm run dev
```

O app roda em `http://localhost:5173`.

### Rotas

| Rota                   | Descrição                              |
| ---------------------- | -------------------------------------- |
| `/`                    | Landing page                           |
| `/admin/login`         | Login do painel (demo: qualquer senha) |
| `/admin`               | Visão geral                            |
| `/admin/contratos`     | Contratos                              |
| `/admin/clientes`      | Clientes                               |
| `/admin/configuracoes` | Configurações                          |

> A autenticação é um **placeholder** (`src/lib/auth.ts`) que só grava uma flag no
> `localStorage`. Troque por autenticação real antes de produção.

## Scripts

| Script                 | O que faz                                      |
| ---------------------- | ---------------------------------------------- |
| `npm run dev`          | Servidor de desenvolvimento                    |
| `npm run build`        | Typecheck + build de produção em `dist/`       |
| `npm run preview`      | Prévia local do build                          |
| `npm run typecheck`    | Checagem de tipos                              |
| `npm run lint`         | Oxlint                                         |
| `npm run format`       | Prettier (formata todo o projeto)              |
| `npm run format:check` | Verifica formatação sem alterar arquivos       |
| `npm run deploy`       | Build + `wrangler deploy` (Cloudflare Workers) |
| `npm run cf:dev`       | Build + preview do Worker localmente           |

## Estrutura

```
src/
  app/            # router e layout raiz
  components/
    layout/       # header/footer do site e layout do admin
    ui/           # Button, Card, Badge, Field, Container, Logo
  lib/            # config, cn (classes), auth (placeholder)
  pages/
    landing/      # landing page
    admin/        # login, dashboard, contratos, clientes, configurações
  index.css       # Tailwind + tokens de tema (cores, fonte)
```

### Design

- Os tokens de marca ficam em `src/index.css` no bloco `@theme` (ex.: `--color-brand-*`,
  `--font-sans`). Ajustar a paleta/tipografia é só editar ali.
- Fonte: Inter Variable (via `@fontsource-variable/inter`). Para trocar, instale o pacote da
  fonte desejada e atualize `--font-sans`.
- Dados das telas são **mockados** dentro de cada página — prontos para trocar por chamadas de API.

## Deploy no Cloudflare Workers

O projeto já tem `wrangler.jsonc` configurado com:

- `assets.directory: ./dist`
- `not_found_handling: single-page-application` (fallback do SPA para o React Router)
- `public/_headers` com cache de assets e headers de segurança

### Deploy automático (GitHub → Cloudflare)

1. Suba o repositório no GitHub.
2. No dashboard da Cloudflare, vá em **Workers & Pages → Create → Workers → Connect to Git**.
3. Selecione o repositório.
4. Configure:
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy`
   - **Variável de ambiente:** `NODE_VERSION=22` (recomendado)
5. Cada push na branch principal gera um deploy automático.
6. Em **Settings → Domains & Routes**, adicione o domínio/subdomínio de dev do cliente.

### Deploy manual

```bash
npm run deploy
```

## Próximos passos

- [ ] Aplicar identidade visual (cores, tipografia, logo) a partir das referências
- [ ] Integrar API/autenticação real
- [ ] Substituir dados mockados por dados da API
- [ ] Code splitting das rotas do admin
- [ ] Configurar domínio de dev no Cloudflare
