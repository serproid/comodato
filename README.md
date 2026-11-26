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

| Rota                   | Descrição                              |
| ---------------------- | -------------------------------------- |
| `/`                    | Landing page                           |
| `/admin/login`         | Login do painel (demo: qualquer senha) |
| `/admin`               | Visão geral                            |
| `/admin/contratos`     | Contratos                              |
| `/admin/clientes`      | Clientes                               |
| `/admin/configuracoes` | Configurações                          |

> A autenticação é um **placeholder** (`src/lib/auth.ts`). Troque por autenticação real antes de
> produção.

## Landing page

Seções na ordem da referência: hero, faixa de benefícios, catálogo (9 equipamentos), como funciona,
central de atendimento, portfólio de bebidas, mais visibilidade, atendimento comercial, CTA final +
banner e rodapé.

- Todos os CTAs abrem o **cadastro em 3 etapas** (`src/components/request/`), com validação de
  CNPJ/CEP/e-mail/telefone, seleção de equipamento e tela de sucesso com protocolo.
- O envio é um **stub** em `src/lib/requests.ts` (não envia nada ainda) — troque por `fetch` quando a
  API estiver pronta. A verificação Turnstile está indicada no passo 3.
- Atendimento flutuante em `src/components/landing/SupportWidget.tsx`: chat de demonstração local,
  atalho para o cadastro e WhatsApp.
- Contatos/WhatsApp ficam em `src/lib/config.ts`.

## Mídias (importante)

Solte as imagens em **`src/assets/media/`** com o slug como nome do arquivo. O build detecta
automaticamente (jpg, jpeg, png, webp, avif ou svg) e o placeholder correspondente é substituído sem
alterar código. Enquanto o arquivo não existir, aparece um espaço reservado com o nome esperado.

| Arquivo (slug)                | Onde aparece                         | Tamanho recomendado               |
| ----------------------------- | ------------------------------------ | --------------------------------- |
| `logo`                        | Header, rodapé, login e admin        | SVG/PNG com fundo transparente    |
| `hero-equipamento`            | Hero                                 | 1200×900 px (4:3)                 |
| `equip-1` … `equip-6`         | Catálogo (1 a 6)                     | 1200×900 px (4:3)                 |
| `cooler-mini`                 | Catálogo — Cooler                    | 1000×750 px (PNG transparente ok) |
| `post-mix`                    | Catálogo — Post-Mix                  | 1000×750 px (PNG transparente ok) |
| `mesas-cadeiras`              | Catálogo — Mesas e cadeiras          | 1000×750 px (PNG transparente ok) |
| `equip-3`                     | Catálogo + seção “Mais visibilidade” | 1200×900 px (4:3)                 |
| `categoria-1` … `categoria-4` | Portfólio de bebidas                 | 1000×750 px (4:3)                 |

Exemplo: `src/assets/media/hero-equipamento.jpg`.

## Design

Tokens em `src/index.css` (bloco `@theme`):

- Vermelho: `--color-brand-600: #e5231a`
- Vinho: `--color-wine-900: #681a34`
- Preto: `--color-ink: #17191d`
- Cinza texto: `--color-muted: #687079`
- Fundo claro: `--color-light: #f5f5f6`
- Títulos: Outfit · Texto: DM Sans

Animações fiéis à referência: hover dos cards (elevação + sombra), scroll suave, transição dos
passos do formulário e menu mobile. Há respeito a `prefers-reduced-motion`.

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

## Deploy no Cloudflare Workers

`wrangler.jsonc` já configura `assets.directory: ./dist`, fallback de SPA (React Router) e
`public/_headers` com cache e headers de segurança.

### Deploy automático (GitHub → Cloudflare)

1. Suba o repositório no GitHub.
2. Cloudflare → **Workers & Pages → Create → Workers → Connect to Git**.
3. Build command: `npm run build`
4. Deploy command: `npx wrangler deploy`
5. Variável de ambiente: `NODE_VERSION=22`
6. Em **Settings → Domains & Routes**, adicione o domínio/subdomínio de dev do cliente.

### Deploy manual

```bash
npm run deploy
```

## Pendências antes de produção

- [ ] Aplicar as mídias oficiais (tabela acima)
- [ ] Conectar o formulário ao endpoint real + Turnstile
- [ ] Chat/atendimento real (hoje é demonstração local)
- [ ] Autenticação real do painel e API de dados
- [ ] Ajustes finais de SEO/Open Graph
- [ ] Domínio de dev no Cloudflare
