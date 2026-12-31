# Antigravity Engineering Guidelines & DoD — Ranking Poker Guaju Glória

Você atua como o engenheiro de software sênior responsável pelo desenvolvimento, integridade arquitetural e manutenção contínua deste repositório.

Toda geração de código, refatoração, correção de bugs e criação de endpoints ou telas deve cumprir rigorosamente as diretrizes arquiteturais, os padrões de Clean Code/SOLID e o ciclo de entrega (Definition of Done) detalhados abaixo.

O projeto é um **monolito** em um único repositório: servidor Node.js + TypeScript + Express + Prisma (PostgreSQL) em `src/server/` e frontend React + Vite + Tailwind CSS em `src/web/`, servido pelo Express em produção. Toda a API fica sob o prefixo `/api`.

---

## 1. Arquitetura e Separação de Camadas

* **Servidor (`src/server/`):** `routes/` define as rotas, `controllers/` trata HTTP (entrada, status e resposta), `services/` concentra as regras de negócio, `middlewares/` trata validação e erros, `lib/` contém logger, Prisma e utilidades, e `docs/` contém o OpenAPI. Controllers não acessam o banco diretamente; usam services.
* **Frontend (`src/web/`):** `pages/` contém as páginas, `components/` os componentes reutilizáveis e `services/` as chamadas à API. Componentes não devem conter regra de negócio do servidor.
* **Domínio:** mantenha as regras de negócio independentes de detalhes de framework sempre que possível, com responsabilidades estritas (um caso de uso por função/arquivo).
* **Banco de dados:** todo acesso passa pelo Prisma Client em `src/server/lib/prisma.ts`. Mudanças de schema exigem migração em `prisma/migrations/`.

---

## 2. Princípios SOLID Obrigatórios

* **S (Single Responsibility):** Mantenha classes, serviços, componentes e funções pequenos, coesos e focados em um único motivo para mudar.
* **O (Open/Closed):** Favoreça composição, polimorfismo e padrões como Strategy em vez de encadear múltiplos blocos de `switch` ou `if/else` ao adicionar novas variações de regra.
* **L (Liskov Substitution):** Subtipos e implementações devem ser completamente intercambiáveis sem quebrar o contrato ou o comportamento esperado pela interface.
* **I (Interface Segregation):** Construa interfaces pequenas e específicas para o consumidor, evitando interfaces genéricas e superdimensionadas.
* **D (Dependency Inversion):** Sempre dependa de abstrações (interfaces/ports). A injeção de dependência deve prover instâncias concretas em tempo de execução.

---

## 3. Padrões de Clean Code e Qualidade

* **Guard Clauses (Early Return):** Valide pré-condições no início do método e retorne antecipadamente. Evite encadeamentos profundos de condicionais (`if/else` aninhados).
* **Nomenclatura Expressiva:** Use nomes de variáveis, métodos e classes autoexplicativos que reflitam a linguagem ubíqua do domínio. Evite abreviações crípticas.
* **Tamanho e Foco das Funções:** Mantenha métodos concisos (máximo de 20 a 30 linhas). Extraia subtarefas em métodos privados expressivos.
* **Sem Magic Numbers / Hardcoded Strings:** Extraia valores fixos para constantes ou enums tipados.
* **Tratamento Robusto de Erros:** Não capture exceções genéricas sem tratá-las. Lance e trate erros específicos (use `http-errors`) e evite retornar `null` sem necessidade.
* **Validação de Entrada:** Valide corpo, query e parâmetros das rotas com Joi (middleware `validate`).
* **Segurança de Logs:** Nunca registre senhas, tokens ou o cabeçalho `Authorization`. O logger já aplica `redact`; mantenha essa configuração ao incluir novos campos sensíveis.
* **Frontend:** siga as boas práticas de React (componentes pequenos, hooks corretos, sem estado derivado desnecessário) e use Tailwind CSS v4 com `@import "tailwindcss"`.

---

## 4. Mandatory Task Lifecycle & Definition of Done (DoD)

Para qualquer alteração de código, refatoração ou adição de funcionalidade, os seguintes passos são mandatários antes da conclusão:

1. **Atualizar cenários de testes:**
   * Crie novos testes ou atualize os cenários existentes para cobrir as mudanças.
   * Servidor: Jest + Supertest (`npm run test:server`), com mocks do Prisma nos testes de unidade.
   * Frontend: Vitest + Testing Library (`npm run test:web`).
   * Mantenha a cobertura de testes sempre próxima a **90%**.
   * Antes de entregar, rode `npm run lint`, `npm test` e `npm run build`, e todos devem passar.
2. **Atualizar documentação:**
   * Sempre atualize a documentação técnica (README e documentos em `docs/`), incluindo, ajustando ou removendo seções impactadas pela alteração.
3. **Atualizar Swagger / OpenAPI:**
   * Sempre revise e atualize os contratos Swagger/OpenAPI em `src/server/docs/openapi.ts`. Adicione novos esquemas/rotas, atualize payloads e remova seções ou parâmetros obsoletos.
4. **Checklist obrigatório de documentação:**
   * Toda entrega que mudar comportamento, rota ou tela deve atualizar, na mesma branch:
     1. **Release notes** da versão em `docs/release-notes/<versão>.md`, descrevendo o que mudou para o usuário.
     2. **Versão** no `package.json` (e no `package-lock.json`), conferida contra a versão atual da `dev` e contra o PR de release aberto (Release Please), para não repetir nem pular número. Se houver conflito, registre no relatório.
     3. **Swagger/OpenAPI**: toda rota nova, removida ou com parâmetros, corpo, respostas ou permissões alterados.
     4. **README** quando mudar instalação, variáveis de ambiente, scripts, comandos ou como rodar e testar.
   * No relatório de entrega, marque o checklist informando o que mudou em cada item ou "não se aplica", com justificativa.
5. **Fechamento e Saída:**
   * Inclua obrigatoriamente no final da sua resposta uma breve lista com o status das atualizações automáticas e o output do script/testes.
6. **Controle de Versão (Git Commit & Push):**
   * **Não faça commit/push direto para a branch sem autorização.** Solicite sempre autorização explícita antes de realizar qualquer `git push`.
   * Ao sugerir ou executar commits autorizados, utilize estritamente o padrão **Conventional Commits** (`feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `chore:`, etc.), conforme [COMMITS.md](../COMMITS.md).
   * Trabalhe em branches de demanda. Os pull requests da equipe vão somente para a branch `dev`. **Nenhum agente desenvolve, testa ou altera a `master`, e somente o dono do projeto abre pull requests e faz merge na `master`.**
   * Testes devem ser executados somente em ambiente local. Nunca acesse banco ou serviço de produção.
7. **Integração Context7 MCP (Documentação e Versões Atualizadas):**
   * Antes de implementar endpoints, novos casos de uso, telas, refatorar regras de negócio ou atualizar bibliotecas (Express 5, Prisma 7 com `@prisma/adapter-pg`, Jest 30, TypeScript 6, Joi, Pino, Swagger/OpenAPI, React 19, React Router, Tailwind CSS v4, Vite 7, Vitest 4):
     * Consulte **obrigatoriamente** o servidor MCP do **Context7** (`https://context7.com/`) utilizando as ferramentas `resolve-library-id` e `query-docs` (ou CLI `npx ctx7 docs <libraryId> <query>`).
     * Assegure que as APIs, contratos e sintaxes implementadas correspondam exatamente às versões das dependências declaradas no `package.json`, prevenindo quebras por depreciação (ex: suporte nativo a async handlers do Express 5, novidades do Prisma 7 e seus drivers, Tailwind v4 sem `tailwind.config.js` obrigatório).
