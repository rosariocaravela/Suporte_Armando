# Suporte-Trabalhos — Plataforma Full-Stack (TypeScript + MySQL)

Plataforma de serviços tecnológicos, desenvolvimento de software, análise de dados e assistência informática, convertida para uma arquitetura completa em **TypeScript + React + Express + MySQL**.

## Arquitetura

- **Frontend:** React 19, TypeScript, Vite e Tailwind CSS v4 (`src/`). O router importa directamente os componentes de cada funcionalidade; os serviços de autenticação, catálogo, pedidos, notificações e demonstrações estão agrupados em `src/features/`.
- **API:** Express 5 em TypeScript. `server/app.ts` compõe middlewares e módulos; `server/index.ts` verifica o schema e as migrations antes de iniciar.
- **Módulos do backend:** `server/modules/` separa rotas, controllers, services, repositories e schemas Zod por domínio.
- **Base de dados:** MySQL via `mysql2/promise`; ligação em `server/database/connection.ts`, schema de bootstrap em `database/schema.sql`, migrations versionadas em `database/migrations/` e seed em `database/seeds/`.
- **Contratos partilhados:** `shared/contracts/`, com constantes de domínio em `shared/constants/` e uma entrada compatível em `shared/types.ts`.
- **Uploads:** anexos ficam em `uploads/` e são servidos pela API apenas após autenticação e verificação de acesso ao pedido; não são servidos por `express.static`.

O detalhe da árvore, das responsabilidades e do fluxo está em [`docs/architecture/PROJECT_STRUCTURE.md`](docs/architecture/PROJECT_STRUCTURE.md).

## Funcionalidades Principais

1. **Catálogo & Preços Dinâmicos (MySQL):** Serviços, projetos do portfólio e tabela de preços carregados diretamente da base de dados.
2. **Autenticação:** O modo atual mantém JWT + bcrypt. Está preparada uma migração gradual para Supabase Auth, conservando os perfis, papéis, IDs e relações de pedidos no MySQL.
3. **Pedidos de Serviço com Anexos:** Submissão de pedidos e contactos com upload de ficheiros (`PDF`, `JPG`, `PNG` até 5 MB) guardados em `uploads/`.
4. **Área do Cliente & Painel Administrativo:**
   - Acompanhamento visual por etapas (`Registado` → `Em análise` → `Proposta` → `Aprovado` → `Concluído`)
   - Conversação por pedido com histórico e timestamps
   - Envio de propostas em EUR com referência à tabela interna
   - Aprovação ou pedido de revisão de proposta pelo cliente
   - Gestão da tabela de preços pelo administrador (CRUD em MySQL)
   - Notificações sincronizadas na base de dados
5. **Portfólio Interativo ligado ao MySQL:** Aplicações _Papelaria+_, _Dia a Dia_ e _Florir_ com persistência real e reposição de dados iniciais.

## Contas iniciais

Quando a tabela `users` está vazia, o seed cria as contas iniciais usando `SEED_ADMIN_PASSWORD` e `SEED_CLIENT_PASSWORD` do `.env`. Define palavras-passe locais fortes antes de executar `npm run db:init`; as credenciais não são guardadas no código. Utilizadores e hashes já existentes não são substituídos.

## Comandos

```bash
# 1. Configurar variáveis de ambiente (.env)
cp .env.example .env

# 2. Definir JWT_SECRET, APP_BASE_URL, SMTP_* e as palavras-passe do seed no .env

# 3. Inicializar o schema, migrations e dados de demonstração na base MySQL
npm run db:init

# 4. Executar API TypeScript + frontend Vite em desenvolvimento
npm run dev

# 5. Verificar tipos e testes
npm run typecheck
npm run test

# 6. Aplicar migrations SQL pendentes (com backup prévio)
npm run db:migrate

# 7. Compilar para produção (TypeScript + Vite)
npm run build
npm start
```

Em produção, `JWT_SECRET` é obrigatório. `CORS_ORIGIN` aceita uma lista de origens separadas por vírgula. Migrations são aplicadas apenas através dos comandos explícitos `npm run db:init` ou `npm run db:migrate`, nunca no arranque normal do servidor.

O registo exige confirmação por email. Configure `SMTP_HOST`, `SMTP_PORT` e `SMTP_FROM` (e credenciais, se necessárias); `APP_BASE_URL` deve apontar para o endereço público do frontend. Em desenvolvimento, sem SMTP, o link é apresentado nos logs da API. Para bases de dados existentes, faça backup e execute `npm run db:migrate` antes de iniciar a API; a migration de confirmação preserva as contas existentes como já verificadas.

## Migração gradual para Supabase Auth

O provider permanece `legacy` por padrão. Para preparar um ambiente de staging, configure no `.env` `AUTH_PROVIDER=supabase`, `VITE_AUTH_PROVIDER=supabase`, as URLs e chaves correspondentes do mesmo projeto e `SUPABASE_IMPORT_TARGET=staging`. A chave secreta Supabase é apenas do backend; no frontend use a chave publishable. Configure `SUPABASE_EXPECTED_PROJECT_REF` e `SUPABASE_PRODUCTION_PROJECT_REF` com as referências distintas dos projetos. Configure o template **Confirm sign up** do Supabase para apresentar `{{ .Token }}` e defina a validade dos códigos para cinco minutos. O Supabase aplica limites nativos de envio e verificação por utilizador/IP; reveja os limites de `/auth/v1/verify` no Dashboard antes de produção. SMS não está ativo sem fornecedor configurado.

Antes de importar contas, aplique e valide as migrations necessárias num staging com backup restaurável. O importador de hashes tem simulação por padrão:

```bash
npm run auth:import:supabase
```

O comando exige `SUPABASE_EXPECTED_PROJECT_REF` e compara-o com o projeto no URL. A simulação não cria identidades nem escreve vínculos. A execução efetiva exige explicitamente `npm run auth:import:supabase -- --apply --confirm-staging-import`, só aceita `SUPABASE_IMPORT_TARGET=staging`, rejeita conflitos e hashes incompatíveis e preserva os hashes e registos MySQL. Não execute a importação contra produção nem antes de validar a compatibilidade bcrypt num projeto de staging.
