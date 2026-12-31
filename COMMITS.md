# Guia Rápido de Commits — Ranking Poker Guaju Glória

Este repositório adota o padrão **Conventional Commits** para automação de releases e changelog via GitHub Actions (*Release Please*). O hook `commit-msg` (husky + commitlint) rejeita mensagens fora do padrão.

---

## Formato Básico

```bash
git commit -m "<tipo>(<escopo>): <descrição no imperativo e em minúsculas>"
```

A descrição deve ser escrita em português do Brasil.

### Tipos e Efeito no Versionamento:
- `fix:` ➔ Correção de bug (Gera versão **PATCH**: `0.1.0` ➔ `0.1.1`)
- `feat:` ➔ Nova funcionalidade (Gera versão **MINOR**: `0.1.0` ➔ `0.2.0`)
- `feat!:` ou `fix!:` ➔ Quebra de contrato/API ou de comportamento (Gera versão **MAJOR**: `0.1.0` ➔ `1.0.0`)
- `refactor:` ➔ Refatoração interna sem alterar comportamento (Sem alteração de versão)
- `test:` ➔ Criação ou atualização de testes (Sem alteração de versão)
- `docs:` ➔ Documentação, release notes ou Swagger (Sem alteração de versão)
- `style:` ➔ Ajustes visuais, CSS, Tailwind ou lint (Sem alteração de versão)
- `chore:` ➔ Manutenção de dependências, builds, Prisma (Sem alteração de versão)

### Escopos sugeridos:
- `(ranking)` — Regras e telas do ranking
- `(jogadores)` — Cadastro de jogadores
- `(api)` — Rotas, controllers e serviços do servidor
- `(web)` — Componentes e páginas do frontend
- `(db)` — Migrações e schema do Prisma
- `(ui)` — Componentes base de interface
- `(ci)` — Workflows e ferramentas de qualidade

### Exemplos:
- `feat(jogadores): adiciona cadastro de jogadores`
- `fix(api): retorna 503 no health quando o banco esta indisponivel`
- `test(web): adiciona teste da pagina inicial`

## Branches

- Trabalhe sempre em uma branch da demanda, criada a partir da `master`.
- Pull requests da equipe vão somente para a branch `dev`.
- Somente o dono do projeto abre pull requests e faz merge na `master`.
