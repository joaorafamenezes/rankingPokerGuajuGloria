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
| `npm run build` | `prisma generate` + build do frontend + compilação do servidor + verificação de tipos de `src/index.ts` |
| `npm run typecheck:vercel` | Verifica os tipos de `src/index.ts` (entrada da Vercel); também roda dentro do `build` |
| `npm run build:vercel` | Build usado pela Vercel: executa `npm run build` |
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
| `/ranking` | Classificação com PG, PD e AP, nos períodos Geral e Anual (2026), com os dados simulados do quadro do clube |
| Qualquer outra | Mostra a página inicial, como antes |


### Ranking com PG, PD e AP

A tela `/ranking` mostra um único modelo de jogo, só no frontend, com dados simulados em `src/web/mocks/dadosSimulados.ts`.

- **Períodos:** na aba Classificação, **Geral** é o padrão e **Anual** abre o seletor de ano, que por enquanto só tem 2026.
- **Linha:** posição, imagem e nome; abaixo, apelido, selo e subtítulo quando existirem; depois PG, PD e AP.
- **AP:** PG ÷ PD × 100, arredondado para o percentual inteiro mais próximo (0,5 sobe). Com PD = 0, aparece "—".
- **Ordem:** AP inteiro decrescente; empate por maior PG, maior PD e nome. A posição exibida é a da ordem oficial, mesmo quando a lista é reordenada por PG ou PD.
- **Asterisco:** PD insuficientes (mínimo de 100 por ano). No Anual, PD do ano entre 1 e 99. No Geral, algum ano registrado com PD entre 1 e 99.
- **Totais:** somam só os jogadores do período, e o AP dos totais é a soma de PG dividida pela soma de PD. Geral: 6.390 / 12.650 (51%). 2026: 1.320 / 2.620 (50%).
- A linha "Outros" do quadro não entra nos dados simulados.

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

## Publicação na Vercel

A configuração fica versionada em `vercel.json`. Nada aqui faz deploy: a publicação, as variáveis e os bancos da Vercel são tratados pela equipe responsável, com autorização.

### Como funciona

- **Entrada:** a Vercel usa `src/index.ts`, que importa `express` e exporta por padrão o mesmo app Express do servidor local, sem abrir porta. A execução local continua em `src/server/server.ts` (`npm start` → `dist/server.js`). Os tipos de `src/index.ts` são verificados por `tsconfig.vercel.json`.
- **Build:** o `vercel.json` define `framework: "express"` e `buildCommand: "npm run build:vercel"`. Esse comando executa `npm run build`, que gera o Prisma Client, compila o frontend e o servidor e verifica os tipos da entrada. O frontend fica em `dist/web`.
- **Arquivos estáticos:** a Vercel só publica automaticamente na CDN os arquivos que já existem em `public/` antes do build. Como o frontend é gerado durante o build, a função Express recebe uma única cópia de `dist/web` por `includeFiles` e serve o HTML, o JavaScript, o CSS, as imagens e as fontes. Não copie o frontend para `public/` durante o build nem versione arquivos gerados.
- **Rotas:** `/api`, `/api/*`, os arquivos estáticos e as páginas do frontend chegam à função Express. O fallback do SPA devolve o `index.html` para GET fora de `/api`, então `/`, `/login`, `/ranking` e endereços desconhecidos funcionam. Na Vercel, um arquivo com extensão que não existe (por exemplo, `/assets/nao-existe.js`) responde 404. Não é preciso rewrite no `vercel.json`.
- **Arquivos da função:** `functions["src/index.ts"].includeFiles` inclui uma única cópia de `dist/web/**`, o `package.json` (versão exibida pela API) e os arquivos do Swagger UI (`swagger-ui-dist`). O `index.html` é procurado ao lado do arquivo compilado e, se não estiver lá, em `dist/web` e `public/` a partir da raiz do projeto.
- **Cabeçalhos de segurança:** as páginas servidas pela CDN recebem, pelo `headers` do `vercel.json`, os mesmos cabeçalhos que o Helmet aplica no Express, incluindo `Content-Security-Policy` e `X-Content-Type-Options: nosniff`.
- **Node.js:** `engines.node` é `22.x`, o que fixa a Vercel no Node.js 22. Com `>=22`, a Vercel usaria a versão mais recente.
- **Migrações:** nenhum build, instalação ou inicialização executa migração ou seed. As migrações são manuais e controladas.

### Variáveis de ambiente

| Variável | Local | Vercel (execução) | Migrações |
|---|---|---|---|
| `DATABASE_URL` | Obrigatória (conexão direta com o PostgreSQL local) | Alternativa, se `DATABASE_URL_POOLED` estiver ausente ou vazia | Única variável usada (`prisma.config.ts`) |
| `DATABASE_URL_POOLED` | Opcional | Preferida (pool de conexões) | Nunca usada |
| `PORT` | Opcional (padrão 3000) | Não usada (definida pela plataforma) | — |
| `NODE_ENV` | Opcional (`development`, `test` ou `production`) | Definida pela plataforma | — |
| `LOG_LEVEL` | Opcional (padrão `info`) | Opcional | — |
| `CORS_ORIGIN` | Opcional (vazio = mesma origem) | Opcional | — |

No Prisma Postgres, a integração cria `DATABASE_URL` (direta) e `DATABASE_URL_POOLED` (pool). O Prisma 7 não usa `directUrl`. Veja também o [.env.example](.env.example). Nunca versione `.env` nem coloque valores reais no repositório, e não use o prefixo `VITE_` em variáveis de banco.

### Ambientes

- O banco é o **Prisma Postgres**.
- **DEV:** o banco `prisma-postgres-cyan-mirror` fica somente no Preview da branch `dev`, no endereço automático `rankingpokerguajugloria-git-dev-joao-rfm-projects.vercel.app`.
- **Produção:** acompanha a branch `master` e terá um banco próprio, ainda a ser criado. Enquanto ele não existir, `/api/health` responde 503 em produção e o frontend continua carregando.
- Nenhum ambiente de produção ou outro Preview deve receber as variáveis do banco de DEV.

### Ordem de publicação e migração

1. Integrar esta branch na `dev` por pull request, após aprovação do QA.
2. Conferir na Vercel a Production Branch `master`, o preset Express e o Node.js 22.
3. Configurar as variáveis de banco somente no ambiente de Preview da `dev`.
4. Publicar o Preview da `dev` (com autorização).
5. Aplicar a migração do banco de DEV manualmente, com `DATABASE_URL` apontando para a conexão direta desse banco: `npm run migrate:deploy`. Depois, conferir com `npm run migrate:status`.
6. Criar o banco de produção depois, separadamente, antes de levar a aplicação para a `master`.

### Validação local

Sem login, `vercel build` pede as configurações do projeto. Para validar localmente sem conta, crie `.vercel/project.json` (ignorado pelo Git) com configurações fictícias e rode o build:

```bash
mkdir -p .vercel
echo '{ "settings": { "framework": "express", "nodeVersion": "22.x" } }' > .vercel/project.json
npx vercel build --standalone --output .vercel/output
```

Não use `vercel pull`, `vercel env pull`, `--yes`, `--prod` nem faça deploy para essa validação. Faça a validação em uma cópia limpa, sem `dist/`, `public/` e saída anterior. O resultado fica em `.vercel/output`: `functions/index.func/` é a função, com Node.js `nodejs22.x`. Com `--standalone`, todos os arquivos da função são copiados para essa pasta, e `functions/index.func/dist/web/` deve ter o mesmo conteúdo de `dist/web`. Sem essa opção, os arquivos de `includeFiles` aparecem no `filePathMap` de `functions/index.func/.vc-config.json` e são enviados a partir do projeto no deploy. A pasta `static/` pode não existir, porque a própria função serve o frontend. Se a CLI alterar o `package-lock.json`, descarte essa alteração.
