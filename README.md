# Testes E2E Full Stack com Playwright e Docker

Exemplo de testes de ponta a ponta em uma aplicação pequena: cadastro de usuários com Next.js, Express e PostgreSQL. O foco são os testes, não a aplicação.

```text
Playwright → Next.js (:3000) → Express (:3001) → PostgreSQL
```

## Como rodar

Requisitos: Docker e Node.js 22.

```bash
docker compose -f docker-compose.e2e.yml up -d --build --wait

cd e2e
npm ci
npx playwright install chromium
npm test                       # ou: npx playwright test --ui

cd ..
docker compose -f docker-compose.e2e.yml down
```

## O que é testado

- Listagem do usuário inicial
- Cadastro que continua lá depois de recarregar a página
- Email repetido, inclusive com maiúsculas diferentes
- Email inválido bloqueado no formulário
- Nome com HTML exibido como texto
- Banco limpo a cada teste
- Validação dos dados na API
- Violações de acessibilidade detectáveis pelo axe

## Decisões

- **Banco limpo antes de cada teste.** O Playwright chama `POST /api/testing/reset`, que apaga os usuários e insere um. Os testes dividem o banco, então rodam um de cada vez.
- **A rota de reset só existe com `NODE_ENV=test`.** O script `scripts/check-reset-disabled.sh` sobe o backend em modo de produção e confere que ela responde 404.
- **O navegador não acessa o backend.** O Next.js chama a API pelo servidor, então não há CORS a liberar.
- **Sem repetição automática.** Um teste que só passa na segunda tentativa esconde um problema.

## Sobre a pasta `frontend`

O código original nunca chegou a este repositório: o Git guardava só um ponteiro para outro repositório, sem endereço. O frontend atual foi reescrito em 2026 a partir do que os testes e este README descreviam.

## Estrutura

```text
backend/    API Express
frontend/   Next.js (App Router)
e2e/        testes Playwright
sql/        criação da tabela
scripts/    verificação da rota de reset
```
