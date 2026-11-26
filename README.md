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

Âncoras seguem a referência: `#inicio`, `#equipamentos`, `#como`, `#atendimento`, `#conheca` e
`#rodape`.

1. Header vermelho fixo + hero com imagem, selo e faixa de públicos
2. Catálogo comercial (9 equipamentos)
3. Como funciona (3 passos)
4. Central de atendimento (formulário, chat e WhatsApp)
5. Portfólio de bebidas (4 categorias)
6. “Mais visibilidade para suas bebidas”
7. “Seu ponto de venda merece atenção”
8. CTA final + banner “Transforme seu ponto de venda”
9. Rodapé

- Todos os CTAs abrem o **cadastro em 3 etapas** (`src/components/request/`), com validação de
  CNPJ/CEP/e-mail/telefone, seleção de equipamento e tela de sucesso com protocolo.
- O envio é um **stub** em `src/lib/requests.ts` (não envia nada ainda) — troque por `fetch` quando a
  API estiver pronta. A verificação Turnstile está indicada no passo 3.
- Atendimento flutuante em `src/components/landing/SupportWidget.tsx`: chat de demonstração local,
  atalho para o cadastro e WhatsApp.
- Contatos/WhatsApp ficam em `src/lib/config.ts`.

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

- [ ] Substituir as imagens ilustrativas pelas mídias oficiais, se houver
- [ ] Otimizar `mesas-cadeiras.png`
- [ ] Conectar o formulário ao endpoint real + Turnstile
- [ ] Mover a consulta de CNPJ para um Worker com cache/rate limit
- [ ] Chat/atendimento real (hoje é demonstração local)
- [ ] Autenticação real do painel e API de dados
- [ ] Ajustes finais de SEO/Open Graph
- [ ] Domínio de dev no Cloudflare
