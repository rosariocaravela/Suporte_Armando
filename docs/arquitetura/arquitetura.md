# Arquitetura — Suporte-Trabalhos

## Vista geral

```mermaid
flowchart LR
    Browser[Browser React] --> App[src/App.tsx]
    App --> Services[src/features/*/services]
    Services --> Client[src/api/client.ts]
    Client -->|HTTP JSON| Express[server/app.ts]
    Express --> Routes[Routes]
    Routes --> Controllers
    Controllers --> ServicesBackend[Services]
    ServicesBackend --> Repositories
    Repositories --> MySQL[(MySQL)]
```

## Frontend

- React 19 e TypeScript.
- Navegação por hash em `src/App.tsx`.
- Estado global em `src/context/AppContext.tsx`.
- Serviços HTTP em `src/features/*/services` e `src/api`.
- Componentes organizados por autenticação, catálogo, pedidos, demos e workspace.

## Backend

- Express 5 em TypeScript.
- `server/app.ts` compõe CORS, JSON, rotas e middleware de erro.
- `server/index.ts` realiza verificação de migrations antes do arranque.
- Cada módulo utiliza, quando aplicável: routes, controller, service, repository e schema Zod.

## Fluxo de uma solicitação

```mermaid
sequenceDiagram
    actor Visitante
    participant UI as React
    participant API as Express
    participant DB as MySQL
    Visitante->>UI: Preenche pedido e anexo
    UI->>API: POST /api/requests
    API->>API: Rate limit, Multer e Zod
    API->>DB: Inserir pedido e cliente
    DB-->>API: Pedido criado
    API-->>UI: Pedido JSON
    UI-->>Visitante: Confirmação com código
```

## Autenticação

- Provider legado: JWT assinado e bcrypt.
- Provider Supabase: validação do access token e associação a perfil MySQL administrativo.
- `requireAuth` resolve o utilizador.
- `requireAdmin` reconsulta o perfil no MySQL antes de autorizar.
- A sessão é enviada como bearer token.

## CORS e segurança

- CORS usa origens separadas por vírgula.
- Credenciais são habilitadas.
- O JWT de desenvolvimento possui fallback conhecido que não deve ser usado em produção.
- Em produção, o código exige configuração de JWT no provider legado.

## Erros

`server/middlewares/errorHandler.ts` centraliza a resposta. `HttpError` permite status explícitos. Mensagens internas devem ser revistas para não expor detalhes técnicos.

## Uploads

- Multer grava em `uploads/`.
- Limite de 5 MB.
- PDF/JPG/PNG.
- Validação dupla por MIME declarado e assinatura inicial.
- Download administrativo protegido por pedido e papel.

## Base de dados

- Pool MySQL em `server/database/connection.ts`.
- `DB_NAME` seleciona a base usada pelo servidor. O bootstrap cria essa base se necessário e aplica as definições de tabelas em `database/schema.sql`, sem nome de base fixo.
- Migrations em `database/migrations/`.
- Seed em `database/seeds/seed.ts`.
- Migrations não são aplicadas automaticamente no arranque.

## Observabilidade

- Logging usa `console` no backend.
- Existe `/api/health`.
- Não foram encontrados tracing distribuído, métricas, alertas ou agregação estruturada.
