# Suporte-Trabalhos — Plataforma Full-Stack (TypeScript + MySQL)

Plataforma de serviços tecnológicos, desenvolvimento de software, análise de dados e assistência informática, convertida para uma arquitetura completa em **TypeScript + React + Express + MySQL**.

## Arquitetura

- **Frontend:** React 19, TypeScript, Vite e Tailwind CSS v4 (`src/`). O router importa directamente os componentes de cada funcionalidade; os serviços de autenticação, catálogo, pedidos, notificações e demonstrações estão agrupados em `src/features/`.
- **API:** Express 5 em TypeScript. `server/app.ts` compõe middlewares e módulos; `server/index.ts` verifica o schema e as migrations antes de iniciar.
- **Módulos do backend:** `server/modules/` separa rotas, controllers, services, repositories e schemas Zod por domínio.
- **Base de dados:** MySQL via `mysql2/promise`; `DB_NAME` seleciona a base-alvo. `server/database/connection.ts` cria essa base se necessário e aplica o schema de tabelas em `database/schema.sql`; migrations versionadas ficam em `database/migrations/` e o seed em `database/seeds/`.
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

# 2. Definir DB_NAME para a base pretendida; configurar JWT_SECRET, APP_BASE_URL, SMTP_* e a palavra-passe do seed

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

O comando `db:init` e o arranque da API usam a base definida por `DB_NAME`. Use um nome diferente para staging e produção; o ficheiro `database/schema.sql` contém apenas as definições das tabelas e não seleciona uma base fixa.

Em produção, `JWT_SECRET` é obrigatório. `CORS_ORIGIN` aceita uma lista de origens separadas por vírgula. Migrations são aplicadas apenas através dos comandos explícitos `npm run db:init` ou `npm run db:migrate`, nunca no arranque normal do servidor.

Os clientes não têm registo nem login. O login do painel é exclusivo para administradores autorizados; não existe registo público administrativo.

### Criar o primeiro administrador em staging

O provisionamento é local e não abre registo público. Confirme que `DB_NAME` aponta para uma base terminada em `_staging` e que `AUTH_PROVIDER=supabase`, depois execute:

```bash
npm run admin:create-profile -- --confirm-staging
```

O comando pede nome e email, confirma a base de destino e cria apenas um perfil `admin` MySQL, sem password. Depois, crie ou convide no Supabase Auth uma conta com o mesmo email e confirme o endereço antes do primeiro login. O backend associa as contas nesse login. O comando recusa bases não-staging, contas existentes e a criação de um segundo administrador.

## Migração gradual para Supabase Auth

O provider permanece no valor atual até a validação do staging ser concluída; não o ative em produção durante os testes. A autenticação administrativa utiliza email e palavra-passe do Supabase, sem OTP e sem registo pelo frontend. O backend só associa uma identidade Supabase a um perfil MySQL que já tenha a função `admin`; não cria perfis de utilizador automaticamente. A recuperação da palavra-passe usa o fluxo de email do Supabase.

Para preparar um staging, configure as URLs e chaves do mesmo projeto, mantendo a chave secreta apenas no backend e usando a publishable key no frontend. Configure `SUPABASE_EXPECTED_PROJECT_REF`, `SUPABASE_PRODUCTION_PROJECT_REF` e `SUPABASE_IMPORT_TARGET=staging`. Com Supabase e target `staging`, a API não insere dados de demonstração automaticamente. Desative o registo de novos utilizadores nas definições Auth do projeto staging e autorize previamente apenas as contas administrativas.

A migration `0003_public_requests_admin_workflow.sql` acrescenta clientes, orçamento em meticais (MT), histórico de estados e notas internas. Faça backup e valide a migration em staging; ela não é executada automaticamente. Não a aplique em produção sem autorização explícita.

O importador de hashes abaixo é uma ferramenta legada de migração de contas e não é necessário para a associação administrativa descrita acima. Não o execute sem rever o objetivo, validar as migrations em staging e ter um backup restaurável:

```bash
npm run auth:import:supabase
```

O comando exige `SUPABASE_EXPECTED_PROJECT_REF` e compara-o com o projeto no URL. A simulação não cria identidades nem escreve vínculos. A execução efetiva exige explicitamente `npm run auth:import:supabase -- --apply --confirm-staging-import`, só aceita `SUPABASE_IMPORT_TARGET=staging`, rejeita conflitos e hashes incompatíveis e preserva os hashes e registos MySQL. Não execute a importação contra produção nem antes de validar a compatibilidade bcrypt num projeto de staging.

## Documentação técnica

A documentação organizada por engenharia de produto, arquitetura e qualidade está disponível em [`docs/README.md`](docs/README.md).

Documentos essenciais:

- [Inventário técnico](docs/diagnostico/inventario-tecnico.md)
- [Análise de lacunas](docs/diagnostico/analise-de-lacunas.md)
- [Visão do produto e requisitos](docs/produto/)
- [Arquitetura e base de dados](docs/arquitetura/)
- [API e integrações](docs/api/)
- [Testes e resultados](docs/testes/)
- [Organização Scrum](docs/gestao/organizacao-scrum.md)
