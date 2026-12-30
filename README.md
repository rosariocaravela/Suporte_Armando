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
2. **Autenticação administrativa:** Sem registo público. O painel aceita apenas utilizadores autorizados como administradores no MySQL; Supabase Auth usa email e palavra-passe quando o provider Supabase estiver validado e ativado no staging. Clientes não precisam de conta.
3. **Pedidos de serviço públicos:** Submissão sem login, com validação, limite de frequência, anexo opcional e confirmação com identificador único.
4. **Painel administrativo:**
   - Dashboard de pedidos pendentes, em atendimento, concluídos e cancelados
   - Consulta centralizada dos clientes e respetivos pedidos
   - Histórico de alterações de estado e notas internas privadas
   - Gestão da tabela de preços pelo administrador
   - Notificações persistidas e atualizadas periodicamente
5. **Portfólio Interativo ligado ao MySQL:** Aplicações _Papelaria+_, _Dia a Dia_ e _Florir_ com persistência real e reposição de dados iniciais.

## Contas iniciais

Quando a tabela `users` está vazia, o seed cria apenas a conta administrativa inicial usando `SEED_ADMIN_PASSWORD` do `.env`. Define uma palavra-passe local forte antes de executar `npm run db:init`; a credencial não é guardada no código. Utilizadores e hashes já existentes não são substituídos. Os clientes de demonstração são apenas registos de atendimento e não recebem contas de acesso.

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

Os clientes não têm registo nem login. O login do painel é exclusivo para administradores autorizados; não existe registo público administrativo.

## Migração gradual para Supabase Auth

O provider permanece no valor atual até a validação do staging ser concluída; não o ative em produção durante os testes. A autenticação administrativa utiliza email e palavra-passe do Supabase, sem OTP e sem registo pelo frontend. O backend só associa uma identidade Supabase a um perfil MySQL que já tenha a função `admin`; não cria perfis de utilizador automaticamente. A recuperação da palavra-passe usa o fluxo de email do Supabase.

Para preparar um staging, configure as URLs e chaves do mesmo projeto, mantendo a chave secreta apenas no backend e usando a publishable key no frontend. Configure `SUPABASE_EXPECTED_PROJECT_REF`, `SUPABASE_PRODUCTION_PROJECT_REF` e `SUPABASE_IMPORT_TARGET=staging`. Com Supabase e target `staging`, a API não insere dados de demonstração automaticamente. Desative o registo de novos utilizadores nas definições Auth do projeto staging e autorize previamente apenas as contas administrativas.

A migration `0003_public_requests_admin_workflow.sql` acrescenta clientes, orçamento em meticais (MT), histórico de estados e notas internas. Faça backup e valide a migration em staging; ela não é executada automaticamente. Não a aplique em produção sem autorização explícita.

O importador de hashes abaixo é uma ferramenta legada de migração de contas e não é necessário para a associação administrativa descrita acima. Não o execute sem rever o objetivo, validar as migrations em staging e ter um backup restaurável:

```bash
npm run auth:import:supabase
```

O comando exige `SUPABASE_EXPECTED_PROJECT_REF` e compara-o com o projeto no URL. A simulação não cria identidades nem escreve vínculos. A execução efetiva exige explicitamente `npm run auth:import:supabase -- --apply --confirm-staging-import`, só aceita `SUPABASE_IMPORT_TARGET=staging`, rejeita conflitos e hashes incompatíveis e preserva os hashes e registos MySQL. Não execute a importação contra produção nem antes de validar a compatibilidade bcrypt num projeto de staging.
