# Estrutura do projecto

## Vista geral

```text
Suporte_Armando/
├── src/                                  Frontend React
│   ├── api/
│   │   ├── client.ts                     Transporte HTTP e token de sessão
│   │   └── endpoints.ts                  Endereços da API
│   ├── components/
│   │   ├── layout/                       Cabeçalho, rodapé e navegação
│   │   ├── shared/                       Ícones, secções e avisos reutilizáveis
│   │   └── ui/                           Componentes de interface
│   ├── features/
│   │   ├── auth/                         Autenticação e sessão
│   │   ├── catalog/                      Serviços, preços e portfólio
│   │   ├── demos/                        Demonstrações interactivas
│   │   ├── notifications/                Notificações e mensagens de estado
│   │   ├── requests/                     Pedidos, formulários e anexos
│   │   └── workspace/                    Área do cliente e painel administrativo
│   ├── pages/
│   │   ├── AboutPage.tsx                 Página institucional
│   │   └── HomePage.tsx                  Página inicial
│   ├── context/
│   │   └── AppContext.tsx                Composição do estado global da aplicação
│   ├── utils/                            Formatação e utilitários de apresentação
│   ├── App.tsx                           Navegação e composição das páginas
│   ├── main.tsx                          Entrada React
│   └── index.css                         Estilos globais
├── server/
│   ├── auth/
│   │   └── token.ts                      Assinatura e verificação JWT
│   ├── config/
│   │   ├── env.ts                        Variáveis e configuração de runtime
│   │   └── security.ts                   Segredo JWT e origens CORS permitidas
│   ├── database/
│   │   ├── connection.ts                 Pool MySQL e bootstrap do schema
│   │   └── migrations.ts                 Registo e execução explícita de migrations
│   ├── middlewares/
│   │   ├── authenticate.ts               Autenticação JWT
│   │   ├── authorize.ts                  Autorização por função
│   │   ├── errorHandler.ts               Respostas de erro centralizadas
│   │   └── rateLimiter.ts                Limitação de pedidos por cliente
│   ├── modules/
│   │   ├── auth/                         Registo e início de sessão
│   │   ├── users/                        Perfil de utilizador
│   │   ├── catalog/                      Catálogo, portfólio e preços
│   │   ├── requests/                     Pedidos, mensagens e anexos
│   │   ├── notifications/                Consulta e leitura de notificações
│   │   └── demos/                        Dados das demonstrações públicas
│   ├── utils/
│   │   └── httpError.ts                  Erros HTTP explícitos
│   ├── app.ts                            Composição do Express para execução/testes
│   ├── index.ts                          Arranque do servidor
│   ├── initDb.ts                         Inicialização do schema e seed
│   └── migrateDb.ts                      Comando explícito de migrations
├── database/
│   ├── migrations/                       Scripts SQL versionados e aditivos
│   ├── seeds/
│   │   └── seed.ts                       Dados de demonstração e contas iniciais
│   └── schema.sql                        Schema MySQL existente, preservado
├── shared/
│   ├── constants/
│   │   └── domain.ts                     Funções, categorias e estados
│   ├── contracts/
│   │   └── index.ts                      Tipos partilhados da API
│   └── types.ts                          Atalho compatível para os contratos partilhados
├── tests/
│   └── backend/                          Testes automatizados
├── public/                               Ficheiros estáticos públicos
├── uploads/                              Anexos privados de pedidos
├── docs/
│   ├── architecture/                     Documentação da arquitectura
│   └── DIAGNOSTICO_TECNICO_SUPORTE_TRABALHOS.md
├── package.json                          Scripts e dependências
├── package-lock.json                     Lockfile npm
├── vite.config.ts                        Configuração do frontend e proxy local
├── tsconfig.json                         Configuração TypeScript do frontend
└── tsconfig.server.json                  Configuração TypeScript do backend
```

As páginas de autenticação, catálogo, pedidos, área de trabalho e demonstrações vivem nas respectivas funcionalidades; o router importa-as directamente. `src/pages/` mantém apenas as páginas gerais. `shared/types.ts` é o ponto de compatibilidade para os imports de tipos existentes, com os contratos definidos em `shared/contracts/`.

## Responsabilidades do backend

Cada módulo de negócio usa, quando aplicável, as seguintes camadas:

1. **Routes** declaram caminhos HTTP e associam autenticação, autorização, limites e controllers.
2. **Controllers** validam o pedido e formam a resposta HTTP.
3. **Services** coordenam as regras de negócio.
4. **Repositories** executam as consultas parametrizadas MySQL.
5. **Schemas** definem validação Zod dos dados recebidos.

`auth` trata credenciais e tokens; `users` trata o perfil; `catalog` trata serviços, projectos e preços; `requests` trata pedidos, mensagens, estados e anexos; `notifications` trata notificações; `demos` mantém os dados das demonstrações interactivas. As demonstrações usam tabelas próprias, separadas dos pedidos reais.

`server/app.ts` cria a aplicação Express sem iniciar o processo. `server/index.ts` verifica o schema, confirma que as migrations necessárias foram aplicadas e só então carrega os dados de demonstração e inicia a API. O código importa directamente de `server/auth/`, `server/config/`, `server/middlewares/` e `server/database/`.

## Fluxo de comunicação

```text
Componente React
  → estado global (AppContext) ou serviço da funcionalidade
  → src/api/client.ts (token e HTTP) + src/api/endpoints.ts
  → server/app.ts
  → módulo Express: route → controller → service → repository
  → MySQL através de server/database/connection.ts
  → resposta JSON → estado/contexto → interface
```

No registo, a API cria a conta sem sessão iniciada e envia um token de confirmação de uso único. Só após a confirmação associa pedidos anónimos existentes ao utilizador; pedidos novos também só ficam ligados a um utilizador quando há uma sessão autenticada. O login de uma conta já verificada pode associar pedidos anteriores correspondentes ao email confirmado.

Os tipos da API estão em `shared/contracts/`; `shared/constants/` mantém valores de domínio comuns ao cliente e ao servidor. `shared/types.ts` continua disponível para imports antigos.

Os anexos seguem um fluxo separado: são gravados em `uploads/`, validados pelo tipo declarado e pela assinatura do conteúdo, e só podem ser descarregados pela rota autenticada do pedido, após verificação do proprietário ou de um administrador. A pasta não é exposta por `express.static`.

## Base de dados e preservação

`DB_NAME` seleciona a base MySQL usada pela aplicação. `server/database/connection.ts` cria essa base se necessário e aplica `database/schema.sql`, que contém as definições das tabelas sem fixar um nome de base. `database/seeds/seed.ts` preserva o seed idempotente, sem substituir utilizadores existentes. Quando a tabela de utilizadores está vazia, a palavra-passe da conta administrativa inicial vem de `SEED_ADMIN_PASSWORD`; clientes de demonstração não recebem contas de acesso.

As migrations ficam apenas em `database/migrations/` para evitar duas localizações concorrentes. `npm run db:migrate` regista o schema actual como baseline e aplica scripts ainda não registados; `npm run db:init` também aplica migrations antes do seed. Migrations não são aplicadas automaticamente no arranque da API: a API falha com uma instrução explícita se faltar uma migration necessária. `0001_email-verification.sql` adiciona `users.email_verified` com `DEFAULT 1` (preserva o acesso das contas existentes) e cria a tabela dos tokens. Faça backup antes de aplicar migrations num ambiente com dados importantes.

## Configuração e limitações conhecidas

- Em produção, `JWT_SECRET` é obrigatório; `CORS_ORIGIN` define as origens permitidas.
- O registo exige `SMTP_HOST` e `SMTP_FROM` em produção; `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` e `APP_BASE_URL` são configuráveis no `.env`. Em desenvolvimento sem SMTP, o link de confirmação é escrito nos logs da API.
- O rate limiter actual guarda contadores em memória, adequado a uma única instância. Várias instâncias precisam de um armazenamento partilhado.
- O seed de utilizadores novos exige palavras-passe configuradas no `.env`; hashes de contas já existentes não são alterados.
- A ligação a MySQL e os fluxos integrados dependem de um serviço MySQL disponível. Não executar `db:init` ou `db:migrate` em dados importantes sem backup.
- Os endpoints das demonstrações são públicos por desenho e alteram apenas tabelas `demo_*`; o reset está limitado por rate limit.
