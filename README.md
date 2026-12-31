# Ranking Poker Guaju Glória

Sistema de ranking de poker do Guaju Glória. Este repositório contém a **estrutura base** do projeto; as regras do ranking (jogadores, etapas, pontuação e premiação) ainda serão definidas.

O projeto é um **monolito**: servidor e frontend ficam no mesmo repositório, com um único `package.json`, e em produção são publicados juntos, em um único deploy.

## Stack

| Camada | Tecnologias |
|---|---|
| Servidor | Node.js 22, TypeScript, Express 5, Prisma 7 (`@prisma/adapter-pg`), PostgreSQL, Joi, Helmet, CORS, Pino + pino-http, Swagger UI |
| Frontend | React 19, Vite 7, Tailwind CSS 4, React Router, fontes locais (@fontsource) |
| Testes | Jest + Supertest (servidor), Vitest + Testing Library (frontend) |
| Qualidade | ESLint 9 (flat config), Husky + commitlint (Conventional Commits), EditorConfig, GitHub Actions |

## Requisitos

- Node.js 22 ou superior
- npm (vem com o Node.js)
- PostgreSQL local

## Como rodar localmente

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Crie o arquivo de ambiente a partir do exemplo e ajuste a `DATABASE_URL` se necessário:

   ```bash
   cp .env.example .env
   ```

   ```env
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/ranking_poker"
   PORT=3000
   ```

3. Crie o banco local (exemplo com `psql`):

   ```bash
   createdb -h localhost -U postgres ranking_poker
   ```

4. Gere o Prisma Client e aplique as migrações:

   ```bash
   npm run prisma:generate
   npm run migrate:dev
   ```

5. Suba o servidor e o frontend juntos:

   ```bash
   npm run dev
   ```

   - Frontend (Vite): http://localhost:5173 — o Vite encaminha `/api` para o Express.
   - API (Express): http://localhost:3000/api/health
   - Documentação da API (Swagger): http://localhost:3000/api/docs

### Produção

```bash
npm run build
npm run migrate:deploy
npm start
```

O `build` gera o Prisma Client, o frontend em `dist/web` e o servidor em `dist/`. O `npm start` executa `node dist/server.js`, que serve a API em `/api`, os arquivos estáticos do frontend e devolve `index.html` para as rotas do SPA (exceto `/api`).

## Scripts

| Script | Descrição |
|---|---|
| `npm run dev` | Sobe o servidor (tsx watch) e o Vite juntos |
| `npm run dev:server` / `npm run dev:web` | Sobe só o servidor ou só o frontend |
| `npm run build` | `prisma generate` + build do frontend + compilação do servidor |
| `npm start` | Executa o servidor compilado (`node dist/server.js`) |
| `npm run lint` | ESLint no servidor, no frontend e nas configurações |
| `npm test` | Testes do servidor (Jest) e do frontend (Vitest) |
| `npm run test:server` / `npm run test:web` | Roda só uma das suítes |
| `npm run prisma:generate` | Gera o Prisma Client |
| `npm run migrate:dev` | Cria e aplica migrações em desenvolvimento |
| `npm run migrate:deploy` | Aplica migrações pendentes |
| `npm run migrate:status` | Mostra o estado das migrações |

## Telas do frontend

| Rota | Tela |
|---|---|
| `/` | Página inicial "Ranking Poker Guaju Glória", com o status da API |
| `/login` | Login visual do organizador, baseado no design do Stitch (`docs/design/stitch`). Não autentica: com os campos preenchidos, leva a `/ranking` |
| `/ranking` | Ranking da temporada com dados simulados e ilustrativos do design do Stitch |
| Qualquer outra | Mostra a página inicial, como antes |

Os tokens do design system ficam no `@theme` de `src/web/index.css`. As fontes (Red Hat Text, Radio Canada Big e Red Hat Mono) vêm dos pacotes `@fontsource/*`, instalados com as dependências, e as imagens ficam em `src/web/assets/`. Para ligar o ranking à API depois, troque a implementação de `obterDadosLogin` e `obterDadosRanking` em `src/web/mocks/dadosSimulados.ts`.

Os testes do frontend (`npm run test:web`) cobrem as telas novas e a página inicial.

## Estrutura de pastas

```
.
├── .github/workflows/     # CI, auditoria de dependências e Release Please
├── .husky/                # Hook commit-msg (commitlint)
├── antigravity/rules.md   # Diretrizes de desenvolvimento e Definition of Done
├── docs/release-notes/    # Release notes por versão
├── prisma/
│   ├── schema.prisma      # Schema do banco (modelo mínimo de exemplo: Jogador)
│   └── migrations/        # Migrações do Prisma
├── src/
│   ├── server/            # Servidor Express
│   │   ├── app.ts         # Montagem do app (middlewares, /api, estáticos e fallback do SPA)
│   │   ├── server.ts      # Inicialização e encerramento
│   │   ├── routes/        # Rotas da API
│   │   ├── controllers/   # Controllers HTTP
│   │   ├── services/      # Regras de negócio
│   │   ├── middlewares/   # Validação (Joi) e tratamento de erros
│   │   ├── lib/           # Logger (Pino), Prisma e versão
│   │   └── docs/          # Especificação OpenAPI
│   └── web/               # Frontend React + Vite
│       ├── index.html
│       ├── main.tsx
│       ├── App.tsx
│       ├── pages/         # HomePage (/), LoginPage (/login) e RankingPage (/ranking)
│       ├── components/ui/ # Botão, cartão, campo com ícone, abas, selo, avatar e barra de progresso
│       ├── components/ranking/ # Cabeçalho, destaque do líder e linha da classificação
│       ├── mocks/         # Dados simulados do login e do ranking (único módulo de dados)
│       ├── assets/        # Escudo e fotos dos jogadores do design
│       ├── components/    # HealthStatusCard (página inicial)
│       ├── services/      # Chamada a GET /api/health
│       └── lib/           # Utilidades do frontend (normalização da busca)
├── prisma.config.ts
├── vite.config.ts
├── vitest.config.ts
├── jest.config.cjs
├── eslint.config.mjs
├── tsconfig.server.json
├── tsconfig.web.json
└── COMMITS.md
```

## API

| Rota | Descrição |
|---|---|
| `GET /api/health` | Executa `SELECT 1` no banco e responde `status` (`ok` ou `degraded`), `version`, `database` e `timestamp`. Retorna 503 se o banco estiver indisponível. |
| `GET /api/docs` | Swagger UI |
| `GET /api/docs/openapi.json` | Especificação OpenAPI em JSON |

Os logs não registram o cabeçalho `Authorization`, cookies nem tokens (configuração `redact` do Pino).

## Banco de dados

O schema em `prisma/schema.prisma` tem apenas o modelo mínimo de exemplo `Jogador` (`id`, `nome`, `criadoEm`), que será revisto quando o domínio do ranking for definido. A migração inicial está em `prisma/migrations/`.

## Fluxo de branches

- `master`: produção. **Somente o dono do projeto abre pull requests e faz merge na `master`.** Nenhum agente desenvolve, testa ou altera a `master`.
- `dev`: integração das entregas da equipe.
- Cada demanda é feita em uma branch própria, criada a partir da `master`.
- Os pull requests da equipe vão **somente para a `dev`**.
- Depois que o dono leva a entrega para a `master`, a branch da demanda é excluída.

Commits seguem o padrão Conventional Commits; veja [COMMITS.md](COMMITS.md). As diretrizes de desenvolvimento estão em [antigravity/rules.md](antigravity/rules.md) e as notas de versão em [docs/release-notes/](docs/release-notes/).

## Integração contínua

- `ci.yml`: em push e pull request para `master` e `dev`, roda `npm ci`, `prisma generate`, lint, testes e build com Node.js 22.
- `security-audit.yml`: roda `npm audit --audit-level=high`.
- `release.yml`: Release Please na `master`.

Para manter a auditoria sem vulnerabilidades altas, o `package.json` fixa por `overrides` versões corrigidas de `effect` e `mysql2`, dependências transitivas do Prisma.
