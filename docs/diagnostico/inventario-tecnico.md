# Inventário Técnico — Suporte-Trabalhos

**Data:** 30 de dezembro de 2026

**Âmbito:** inspeção estática do repositório e execução segura dos testes e da compilação existentes.

**Limites:** não foram iniciadas a API nem a base de dados MySQL, não foram aplicadas migrations e não foram executados fluxos integrados contra dados reais.

## Resumo inicial

O projecto é uma aplicação full-stack em TypeScript com frontend React, API Express e persistência MySQL. Existe um backend modular, navegação por hash no frontend, autenticação legada JWT ou integração Supabase, gestão de pedidos, catálogo, demonstrações e notificações.

O estado de implementação é mais avançado do que o documento histórico `docs/DIAGNOSTICO_TECNICO_SUPORTE_TRABALHOS.md` descreve. Esse documento é anterior à reorganização actual e contém referências obsoletas. A organização actual está documentada em `docs/architecture/PROJECT_STRUCTURE.md`.

## Evidências verificadas

| Componente | Finalidade | Localização | Estado | Observações |
|---|---|---|---|---|
| Frontend | Interface React e navegação | `src/` | Implementado; parcialmente verificado | React 19, TypeScript e Vite. A compilação passou. Não foi feito teste visual nem E2E completo. |
| Aplicação raiz | Rotas hash e composição das páginas | `src/App.tsx`, `src/main.tsx` | Implementado | Não usa React Router. Existe redirecionamento de rotas administrativas para autenticação. |
| Estado global | Sessão, utilizador, pedidos e dados partilhados | `src/context/AppContext.tsx` | Implementado; não integrado em runtime | Precisa de API e MySQL disponíveis para validação funcional completa. |
| Serviços de API | Transporte HTTP e sessões | `src/api/client.ts`, `src/api/endpoints.ts` | Implementado | Centraliza URLs e token. |
| Funcionalidades frontend | Catálogo, pedidos, autenticação, workspace e demos | `src/features/` | Implementadas em parte substancial | Cada domínio tem componentes e serviços próprios. |
| Backend | API de negócio | `server/` | Implementado; parcialmente verificado | Express 5 organizado em módulos. Testes de autorização e rate limiting passaram. |
| API | Endpoints HTTP REST | `server/modules/*/*.routes.ts` | Implementado; parcialmente verificado | Os endpoints estão separados por domínio e usam Zod, autenticação e autorização. |
| Base de dados | Persistência relacional | `database/schema.sql`, `database/migrations/`, `server/database/` | Implementada no repositório; não verificada em runtime | MySQL via `mysql2/promise`. Não foi confirmado um servidor MySQL disponível. |
| Migrations | Evolução controlada do schema | `database/migrations/` | Implementadas | Existem migrations 0001 a 0003. Não foram aplicadas nesta auditoria. |
| Seed | Dados iniciais e conta administrativa | `database/seeds/seed.ts` | Implementado | Não foi executado nesta auditoria. |
| Autenticação | JWT legado e/ou Supabase | `server/modules/auth/`, `server/auth/`, `server/middlewares/` | Implementado em dois providers; parcialmente verificado | Provider selecionado por configuração. Os testes não exercitam login real contra utilizadores ou Supabase. |
| Anexos | Upload e validação de pedidos | `server/modules/requests/requests.routes.ts`, `uploads/` | Implementado | Limite de 5 MB, tipos PDF/JPG/PNG e validação da assinatura. A persistência privada deve continuar a ser validada end-to-end. |
| Testes | Garantia automatizada existente | `tests/` | Implementado e executado | 13 testes passaram. Não existe cobertura E2E nem UI. |
| Documentação | README e documentação técnica | `README.md`, `docs/` | Existente, parcialmente desatualizada | O documento histórico anterior não reflete todas as alterações actuais. |
| Build | Compilação completa | `package.json`, `tsconfig*.json`, `vite.config.ts` | Verificado | `npm run build` passou; o Vite emitiu apenas um aviso de tamanho de bundle. |

## Estrutura principal

```text
src/                 Frontend React
server/              API Express
database/schema.sql  Schema MySQL
database/migrations/ Evolução SQL do schema
database/seeds/      Dados iniciais
shared/              Contratos e constantes partilhados
tests/               Testes automatizados Node
docs/                Documentação técnica
public/              Ficheiros estáticos públicos
uploads/             Anexos de pedidos
```

## Pacotes e scripts relevantes

| Item | Evidência |
|---|---|
| Runtime frontend | React 19, React DOM 19 |
| Build frontend | Vite 8, TypeScript 5/7 conforme configuração, Tailwind CSS v4 |
| Runtime backend | Express 5, Node.js, TypeScript |
| Persistência | MySQL via `mysql2/promise` |
| Segurança/sessão | JWT, bcryptjs, CORS, Zod e Supabase SDK |
| Upload | Multer |
| Email | Nodemailer |
| Testes | Node test runner, `tsx` |
| Scripts | `dev`, `dev:server`, `dev:client`, `build`, `start`, `db:init`, `db:migrate`, `test`, `typecheck`, `preview`, `format` |

## Funcionalidades confirmadas no repositório

- Navegação para início, serviços, preços, portfólio, demos, sobre, contactos e área administrativa.
- Catálogo de serviços, projectos e preços.
- Solicitação pública de serviços com formulário e anexo.
- Autenticação administrativa e sincronização de perfil.
- Administração de pedidos, estados, notas internas e clientes.
- Notificações persistidas.
- Demonstrações interactivas com dados próprios em MySQL.
- Validação de payloads Zod em vários módulos.
- Rate limiting em memória para autenticação, pedidos públicos e demos.
- Download de anexos apenas por rota autenticada administrativa.

## Estado dos componentes

### Frontend

- Implementado e compilado com sucesso.
- Baseado em rotas hash próprias, não em React Router.
- A área administrativa é protegida visualmente e no backend por papel.
- Existem estados de interface para carregamento e mensagens de erro em partes da aplicação.
- Não foi verificada uma jornada completa em browser com API e base de dados.

### Backend

- Implementado em módulos por domínio.
- Define routes, controllers, services, repositories e schemas Zod.
- Usa middlewares de autenticação, autorização, erro e rate limiting.
- O arranque exige a migration `0001_email-verification.sql`.
- O provider de autenticação é configurado por `AUTH_PROVIDER`.

### API

- Express REST com endpoints públicos e administrativos.
- Os testes confirmam bloqueios básicos de perfil, pedidos, anexos, preços internos e registo público.
- Não existe OpenAPI/Swagger versionado.
- Não foram confirmadas todas as respostas HTTP por exercício integrado.

### Base de dados

- Schema SQL versionado e migrations SQL disponíveis.
- O schema inclui utilizadores, catálogo, pedidos, mensagens, notificações e dados de demonstração.
- Não foram executadas migrations nesta auditoria.
- Não foi confirmado que o ambiente local MySQL esteja disponível.

### Testes

- `npm test`: 13 testes passaram.
- `npm run build`: compilação completa passou.
- Os testes existentes cobrem principalmente autorização, rate limiting, normalização de telefone, importação Supabase, armazenamento e verificação de email.
- Não existem testes E2E, componentes React, segurança ou regressão de base de dados identificados.

## Configuração e integrações

Existem variáveis para porta, MySQL, JWT, CORS, SMTP, URL da aplicação e Supabase. Os valores não devem ser reproduzidos nesta documentação.

Integrações observadas:

- Supabase Auth para autenticação opcional.
- Supabase Storage: existe configuração/utilitário no frontend, mas o uso operacional deve ser confirmado em fluxo integrado.
- Nodemailer para email.
- MySQL como persistência principal.

Integrações não confirmadas no código:

- WhatsApp.
- Gateways de pagamento.
- Analytics.
- ML/IA.
- Docker ou pipeline CI/CD.
- Monitorização externa.

## Resultados dos testes

| Comando | Resultado | Observação |
|---|---|---|
| `npm test` | 13 aprovados, 0 falhas | Execução segura; inclui testes de API in-memory sem MySQL. |
| `npm run build` | Aprovado | Frontend e backend compilados; apenas aviso de tamanho de bundle no Vite. |

## Ficheiros redundantes ou pontos a investigar

1. Existem dois lockfiles (`package-lock.json` e `pnpm-lock.yaml`). É necessário confirmar qual gestor é oficial.
2. Há documentação histórica que não corresponde totalmente ao estado atual e pode induzir conclusões erradas.
3. Os CSS são distribuídos por vários ficheiros globais e específicos; deve verificar-se a existência de regras duplicadas ou não utilizadas.
4. O projecto contém utilitários/UI legados que podem não estar referenciados; é necessário medir uso real por dependências antes de remover qualquer ficheiro.
5. O provider Supabase está configurado no ambiente local, mas o estado real da conta, políticas e banco externo não deve ser assumido sem validação do ambiente autorizado.
6. Não há configuração CI/CD, Docker ou script de backup no repositório identificado.
7. O deployment Figma Make, se usado, precisa de backend e MySQL adicionais; não basta servir o bundle estático.

## Documentação anterior

`docs/DIAGNOSTICO_TECNICO_SUPORTE_TRABALHOS.md` é um diagnóstico histórico datado de 23 de dezembro de 2026. Deve ser marcado como histórico ou atualizado, porque afirma que não existiam testes, embora os testes actuais estejam presentes e o repositório tenha sido reorganizado.

## Questões pendentes

- Qual provider de autenticação é oficial em produção: legado JWT ou Supabase?
- Qual base de dados e ambiente de staging são autorizados para testes?
- Quais utilizadores existem além de administradores, clientes e visitantes?
- Quais estados e transições de pedidos foram aprovados pelo responsável do produto?
- Quais dados podem ser vistos por clientes e quais são estritamente administrativos?
- Qual política de retenção, descarte e recuperação se aplica a anexos?
- Qual processo de backup, restore e migrations é requerido em produção?
- Qual versão do MySQL será suportada oficialmente?
- Qual plataforma de deployment executará API e frontend?
- Qual fornecedor será responsável pelo envio de email?
