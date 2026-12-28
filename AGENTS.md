# AGENTS.md

## Sobre o projeto

**clone-tabnews-ia** é uma implementação do [TabNews](https://tabnews.com.br) para o [curso.dev](https://curso.dev), construída utilizando agentes de IA.

## Stack

- Next.js 16 (App Router)
- React 19
- JavaScript (sem TypeScript)

## Comandos

- `npm run dev` — servidor de desenvolvimento
- `npm run build` — build de produção
- `npm run start` — inicia o build de produção
- `npm test` — sobe o banco (Docker), faz o build, sobe o servidor e roda os testes

## Banco de dados

- PostgreSQL 19.0 no Docker: `infra/compose.yaml`; credenciais em `.env.development`.
- Subir à mão: `docker compose -f infra/compose.yaml up -d --wait`.

## Regras

- Toda rota precisa de um teste e2e em `tests/`, que acessa o servidor e o banco de verdade (sem mocks). O `tests/global-setup.js` já sobe o banco e o servidor.
- Siga o GitHub Flow: nunca faça commit direto na `main`. Atualize a `main` (`git switch main && git pull`), crie uma branch a partir dela, abra um PR e faça o merge por ele.
- Depois do merge, apague a branch remota e a local.
