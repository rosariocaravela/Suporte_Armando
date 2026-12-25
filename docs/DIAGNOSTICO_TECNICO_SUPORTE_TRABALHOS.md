# Diagnóstico técnico — Suporte-Trabalhos

**Data da auditoria:** 23 de dezembro de 2026  
**Âmbito:** análise estática do repositório, compilação de produção e inspeção limitada do frontend local.  
**Alterações realizadas:** apenas este relatório. Não foram executados comandos de inicialização do servidor/API ou de alteração da base de dados.

> **Nota de contexto:** este é um relatório histórico da estrutura anterior à reorganização arquitectural. Os caminhos citados correspondem ao estado do projecto na data da auditoria; para a organização actual, consulte [PROJECT_STRUCTURE.md](architecture/PROJECT_STRUCTURE.md).

## 1. Resumo executivo

O repositório contém uma aplicação full-stack já substancial: frontend React, API Express, autenticação JWT, schema MySQL, catálogo, pedidos, mensagens, notificações e três demonstrações interativas. Não é um projecto Supabase nem usa React Router: a aplicação é escrita em TypeScript, a navegação é feita por hash e os dados são persistidos em MySQL.

O frontend e o backend passam pela compilação TypeScript e o Vite produz o bundle de produção. O HTML da página inicial também foi renderizado no preview local. Contudo, não foi possível validar uma jornada completa: não há MySQL a escutar na porta local habitual, o browser recebe `502 Bad Gateway` nas chamadas `/api/catalog/*` e a API não foi iniciada para evitar executar o bootstrap que cria schema e dados de demonstração.

**Risco prioritário:** a configuração local usa o valor de fallback do segredo JWT definido no código. O projecto também cria uma conta administrativa de demonstração com credenciais fixas e apresenta as credenciais de teste na documentação e na página de autenticação. Estes mecanismos não devem ser usados num ambiente exposto. Há ainda associação de pedidos antigos por email sem verificação do endereço, uploads públicos cuja validação confia no MIME enviado pelo cliente e rotas de demonstração públicas que alteram dados partilhados.

| Área | Conclusão |
|---|---|
| Compilação | `npm run build` concluído com sucesso |
| Preview | Página inicial renderiza; as chamadas da API falham com 502 |
| MySQL | Serviço local não acessível em `127.0.0.1:3306` |
| Fluxos com persistência | Não verificados end-to-end |
| Testes automatizados | Não foram encontrados scripts nem ficheiros de testes no repositório versionado |
| Dependências vulneráveis | Não verificável: o registry npm não estava acessível |
| Supabase / PostgreSQL | Não encontrados; a implementação existente usa MySQL |

## 2. Inventário

### 2.1 Estrutura relevante

```text
.
├── .figma/
│   └── make/                 Configuração de execução/deploy Figma Make
├── database/
│   └── schema.sql            Criação da base MySQL, tabelas, índices e FKs
├── public/
│   ├── favicon.png
│   └── images/               Imagens estáticas usadas pelo site
├── server/
│   ├── auth.ts               JWT e middleware de autenticação/autorização
│   ├── config.ts             Variáveis de ambiente e valores por omissão
│   ├── db.ts                 Pool MySQL e execução do schema
│   ├── index.ts              Bootstrap Express, CORS, estáticos e rotas
│   ├── initDb.ts             Inicialização explícita do schema e seed
│   ├── seed.ts               Dados iniciais e demonstrações
│   └── routes/               Autenticação, catálogo, pedidos, notificações e demos
├── shared/
│   └── types.ts              Tipos partilhados entre cliente e API
├── src/
│   ├── api/client.ts         Cliente HTTP e armazenamento do token
│   ├── components/           Navegação, rodapé, ícones, notificações e UI partilhada
│   ├── context/AppContext.tsx Estado global, sessão, catálogo e pedidos
│   ├── pages/                Páginas React
│   ├── App.tsx                Rotas hash e composição do site
│   ├── Applications.tsx      Demos Papelaria+, Dia a Dia e Florir
│   └── *.css                 Estilos globais e específicos
├── .env.example              Modelo de configuração local
├── package.json              Scripts e dependências
├── package-lock.json         Lockfile npm
├── pnpm-lock.yaml            Lockfile pnpm
├── tsconfig*.json            Configuração TypeScript cliente/servidor
├── vite.config.ts            Aliases, plugins e proxy local para /api e /uploads
└── README.md                 Resumo, arquitectura e instruções de execução
```

`node_modules/`, `.git/`, artefactos de build e o conteúdo de `uploads/` não são código-fonte versionado. O ficheiro `.env` local está ignorado pelo Git; a auditoria verificou apenas o estado das variáveis, sem copiar os seus valores para este documento. O `.env` não aparece na lista de ficheiros versionados.

### 2.2 Tecnologias efectivamente encontradas

| Tecnologia | Uso observado |
|---|---|
| React 19 + TypeScript | Interface e componentes em `src/` |
| Vite 8 + Tailwind CSS v4 | Servidor de desenvolvimento e build frontend; Tailwind está instalado/configurado |
| Express 5 + Node.js + TypeScript | API separada em `server/` |
| MySQL + `mysql2` | Persistência, schema em `database/schema.sql` |
| JWT + bcryptjs | Sessão bearer e hash de palavras-passe |
| Zod | Validação de vários payloads recebidos pela API |
| Multer | Recepção de anexos |
| React Router | Não encontrado; `src/App.tsx` implementa rotas baseadas em `window.location.hash` |
| Supabase / PostgreSQL / Supabase Storage | Não encontrados nas dependências ou no código analisado |
| JavaScript sem tipos | A aplicação própria está predominantemente em TypeScript (`.ts`/`.tsx`) |

O `package.json` apresenta scripts `dev`, `dev:server`, `dev:client`, `build`, `start`, `db:init`, `preview`, `typecheck` e `format`. Não apresenta `test` nem `lint`. Existem simultaneamente `package-lock.json` e `pnpm-lock.yaml`, embora as instruções do README usem npm; isto deixa ambíguo qual lockfile deve ser a fonte de instalação reproduzível.

O ficheiro `.figma/make/deploy.json` declara adapter `static`. Esse alvo, por si só, não executa o servidor Express nem fornece MySQL; a implantação integrada da API exige um destino/backend adicional ou uma arquitectura de deploy diferente. O ambiente remoto não foi inspeccionado.

## 3. Funcionalidades existentes

### Frontend

- **Página inicial:** apresentação dos serviços, preços de referência, portfólio, exemplos e chamadas para acção. Foi a única página observada no browser. A estrutura renderiza, mas os projectos do catálogo não aparecem quando a API falha; os destaques de preços recorrem a valores de apresentação de fallback.
- **Navegação e rodapé:** links hash para serviços, preços, portfólio, sobre, contactos e conta; existe página 404, link para saltar conteúdo e estilos de foco. O estado activo e os menus são controlados localmente.
- **Serviços:** lista com pesquisa e filtros por categoria e página de detalhe com descrição, benefícios e ligação para solicitar serviço. A lista depende do catálogo MySQL.
- **Preços:** apresentação de valores públicos por grupo. A página depende dos dados da API; o endpoint omite itens internos apenas quando não é passado o parâmetro `all=1`.
- **Sobre:** conteúdo institucional e equipa ilustrativa, sem dependência da API.
- **Autenticação:** formulários de registo e login, estados de submissão e apresentação de erros. Não foi encontrada recuperação de palavra-passe, confirmação de email ou gestão de sessões noutros dispositivos.
- **Contactos/pedidos:** formulário de contacto e solicitação, pré-selecção de serviço, anexos opcionais e confirmação visual. A persistência efectiva não pôde ser testada sem API/DB.
- **Área de cliente/admin:** vistas para pedidos, mensagens, estados, propostas, notificações e perfil. Administradores também podem criar/alterar preços. A autorização visual não substitui a validação do servidor.
- **Portfólio/demos:** três experiências de demonstração com estado persistido em tabelas MySQL; não equivalem a funcionalidades multiutilizador de produção e as rotas de mutação estão actualmente públicas.
- **Responsividade/acessibilidade:** há breakpoints CSS, link para saltar para o conteúdo, landmarks e vários labels/estados ARIA. Não foi feita validação manual em múltiplos tamanhos de ecrã nem uma auditoria automática WCAG.
- **Idioma e redes sociais:** a navbar expõe escolha de idioma, mas só muda a opção seleccionada; não há tradução da interface. Os ícones sociais apontam para a página de contactos, não para perfis externos.

### Backend e dados

- **Autenticação:** registo, login, consulta/actualização do perfil; bcrypt para guardar hashes e JWT com validade de sete dias.
- **Catálogo:** leitura de serviços, projectos e preços; criação/actualização de preços reservada ao papel `admin`.
- **Pedidos:** criação pública ou autenticada, mensagens, propostas, anexos, transições de estado e notificações.
- **Área de dados:** schema MySQL com utilizadores, serviços, preços, portfólio, pedidos, mensagens, notificações e tabelas de demonstração; há chaves primárias, índices e algumas chaves estrangeiras.
- **Limitações de gestão:** não foram encontrados endpoints para CRUD administrativo de utilizadores, catálogo de serviços, projectos, vídeos ou conteúdo institucional. Não foi encontrado envio de email/WhatsApp, relatórios operacionais, backup automatizado ou integração de analytics/ML.

## 4. Matriz de diagnóstico

Os estados descrevem evidência disponível nesta auditoria, não a intenção do produto. “Não foi possível verificar” significa que existe implementação no repositório, mas não houve confirmação funcional em runtime.

| Funcionalidade | Estado | Evidência | Problema | Acção necessária |
|---|---|---|---|---|
| Página inicial e layout base | IMPLEMENTADO E FUNCIONAL | Renderização observada no preview; `src/pages/HomePage.tsx`, `src/App.tsx` | Conteúdo dinâmico incompleto quando o backend não responde | Mostrar estado de erro/carregamento explícito e validar API num ambiente funcional |
| Roteamento hash, navegação e 404 | PARCIALMENTE IMPLEMENTADO | `src/App.tsx`; componentes `Header`/`Footer` | Rotas são manuais; páginas dependentes de API não foram exercitadas | Testar cada rota, navegação por teclado e refresh directo |
| Catálogo de serviços e detalhes | IMPLEMENTADO COM ERROS | UI em `src/pages/ServicesPage.tsx` e `ServiceDetailPage.tsx`; API em `server/routes/catalogRoutes.ts` | Browser recebeu 502 em `/api/catalog/*`; erros do catálogo são apenas registados na consola | Disponibilizar API/DB e apresentar falha de carga ao utilizador |
| Pesquisa e filtros de serviços | PARCIALMENTE IMPLEMENTADO | `src/pages/ServicesPage.tsx` | Lógica cliente existe; sem lista carregada não pode ser validada | Testes de filtro, query string e estados vazios |
| Preços públicos | IMPLEMENTADO COM ERROS | `src/pages/PricesPage.tsx`; `GET /api/catalog/prices` | Dados MySQL não acessíveis; o endpoint `?all=1` expõe também preços internos sem autenticação | Restringir preço interno e testar leitura pública/admin |
| Edição/criação administrativa de preços | NÃO FOI POSSÍVEL VERIFICAR | `WorkspacePage.tsx`; `server/routes/catalogRoutes.ts` | Sem backend/DB; não há remoção nem edição de todos os atributos do item | Testar como admin e completar o ciclo administrativo necessário |
| Login, registo e sessão | NÃO FOI POSSÍVEL VERIFICAR | `AuthPage.tsx`, `AppContext.tsx`, `authRoutes.ts` | API e MySQL não estavam acessíveis; sem recuperação/validação de email; credenciais demonstrativas fixas estão expostas no produto | Validar em DB de teste e corrigir os achados de segurança antes de uso real |
| Perfis de cliente | NÃO FOI POSSÍVEL VERIFICAR | `PATCH /api/auth/me`; formulário em `WorkspacePage.tsx` | Fluxo depende da API; email não pode ser alterado e não há eliminação/portabilidade de conta | Testes de autorização e requisitos de privacidade |
| Solicitação de serviço/contacto | NÃO FOI POSSÍVEL VERIFICAR | `ContactRequestPage.tsx`; `POST /api/requests` | Sem DB/API; formulário permite pedido de visitante, mas associação por email não verificado tem risco de privacidade | Testar visitante/cliente e implementar verificação de identidade |
| Upload e consulta de anexos | IMPLEMENTADO COM ERROS | Multer em `server/routes/requestRoutes.ts`; `/uploads` estático em `server/index.ts` | O upload não foi testado; validação confia em MIME do cliente e ficheiros ficam publicamente acessíveis por URL | Validar conteúdo real e tornar armazenamento/descarga privado |
| Lista/histórico de pedidos e mensagens | NÃO FOI POSSÍVEL VERIFICAR | `GET /api/requests`, `POST /:id/messages`; `WorkspacePage.tsx` | Fonte MySQL indisponível; consulta não tem paginação para pedidos/mensagens | Testar isolamento por cliente e adicionar paginação |
| Propostas, aprovação e estados | PARCIALMENTE IMPLEMENTADO | `PATCH /:id/status`, `POST /:id/messages`; UI `WorkspacePage.tsx` | API permite a cliente marcar estados permitidos sem validar que existe proposta ou o estado anterior | Formalizar máquina de estados e validar transições no servidor |
| Notificações | PARCIALMENTE IMPLEMENTADO | `server/routes/notificationRoutes.ts`, `NotificationsMenu.tsx` | Persistidas em DB, mas não há canal em tempo real; mensagens de erro não são apresentadas consistentemente | Validar ciclo de leitura e clarificar que actualização não é realtime |
| Demos de portfólio | IMPLEMENTADO COM ERROS | `Applications.tsx`, `server/routes/demoRoutes.ts`, tabelas `demo_*` | API indisponível no teste; rotas de escrita/reset não exigem autenticação e alteram o mesmo estado partilhado | Isolar dados de demonstração e proteger operações mutáveis |
| Schema e persistência MySQL | NÃO FOI POSSÍVEL VERIFICAR | `database/schema.sql`, `server/db.ts` | Schema está no repositório; nenhum MySQL local/remoto foi validado e não foram executadas migrações | Validar numa DB isolada, versionar migrações e testar backup/restore |
| Supabase Auth, PostgreSQL, RLS e Storage | NÃO IMPLEMENTADO | Sem SDK/configuração Supabase; MySQL e JWT próprios encontrados | Stack de referência não corresponde à implementação existente; RLS não existe em MySQL | Decidir manter MySQL ou migrar apenas mediante decisão explícita e plano |
| Recuperação de palavra-passe/email de transacção | NÃO IMPLEMENTADO | Sem rotas/serviço de email encontrados; `authRoutes.ts` | Utilizador não consegue recuperar acesso pela aplicação | Definir fluxo verificado e fornecedor de email |
| Gestão de utilizadores/serviços/vídeos/conteúdo | NÃO IMPLEMENTADO | Não há rotas/CRUD correspondentes nos ficheiros versionados | O painel admin cobre pedidos e preços, não a administração completa descrita no plano | Definir escopo e implementar após segurança e testes |
| Testes automatizados e lint | NÃO IMPLEMENTADO | Sem scripts `test`/`lint` no `package.json`; sem ficheiros de teste versionados | Regressões de fluxos e controlo de permissões não são detectadas automaticamente | Criar testes focados de API e UI e configurar lint |
| CI/CD, Docker e backups | NÃO IMPLEMENTADO | Sem workflows, Dockerfiles ou scripts de backup na árvore versionada | Sem validação automatizada/deploy reproduzível nem recuperação operacional demonstrada | Criar pipeline, deploy backend adequado e procedimento testado de backup |
| Traduções, analytics, ML e relatórios | NÃO IMPLEMENTADO | Não encontrados serviços ou processamento correspondentes | São apenas oportunidades; textos de serviços/demos não comprovam a funcionalidade | Tratar como backlog futuro, sem declarar implementação existente |

## 5. Problemas técnicos

### P0 — Bloqueadores antes de qualquer exposição pública

1. **Segredo JWT inseguro por omissão.** `server/config.ts` fornece um segredo fixo quando `JWT_SECRET` não está configurado; o `.env` local foi verificado como estando nesse estado. Como os papéis são transportados no JWT e `requireAdmin` confia no papel assinado, um segredo conhecido permite falsificação de tokens privilegiados. Não se reproduziu qualquer ataque. A inicialização deve falhar se não existir segredo forte e exclusivo.
2. **Credenciais administrativas de demonstração fixas e publicadas.** `server/seed.ts` cria contas demo se a tabela de utilizadores estiver vazia; `src/pages/AuthPage.tsx` e `README.md` disponibilizam acesso rápido/dados de teste, incluindo uma conta admin. Os valores foram deliberadamente omitidos deste relatório. Estes acessos não podem existir num ambiente público de produção.

### P1 — Segurança, privacidade e integridade

1. **Pedidos de visitante associados por email sem prova de posse.** O registo liga pedidos sem utilizador ao email da nova conta (`server/routes/authRoutes.ts`). O formulário também associa um pedido ao utilizador encontrado pelo email (`server/routes/requestRoutes.ts`). Não há confirmação do email; assim, uma conta criada com endereço de outra pessoa pode herdar pedidos de visitante e respectivos dados/anexos.
2. **Uploads não privados e verificação insuficiente do conteúdo.** A API aceita upload no endpoint público, filtra apenas pelo `mimetype` informado pelo cliente e conserva a extensão original; a pasta é publicada por `express.static`. Não há validação de assinatura do ficheiro, autorização por pedido, varredura, quota de utilizador ou política explícita de retenção. Além de divulgação de anexos, tipos de conteúdo activos enviados com MIME forjado devem ser considerados risco de XSS armazenado até serem bloqueados.
3. **Rotas de demonstração mutáveis sem autenticação.** `server/routes/demoRoutes.ts` permite a qualquer visitante actualizar stock, criar compromissos, avançar encomendas e chamar reset. O reset apaga/recria as tabelas de demonstração; checkout pode alterar o stock comum e não impede pedidos maiores do que o disponível, apenas limita o resultado a zero. Não usar estas tabelas como dados reais.
4. **CORS aberto.** `server/index.ts` reflecte qualquer origem (`origin: true`) com credenciais habilitadas. A configuração `CORS_ORIGIN` existe em `server/config.ts`, mas não é aplicada pelo middleware. Restringir a lista de origens do frontend e não permitir credenciais se não forem necessárias.
5. **Segurança da sessão no browser.** O JWT é guardado em `localStorage` (`src/api/client.ts`) e permanece válido por sete dias (`server/auth.ts`); não há revogação/rotação de sessão nem revalidação da função do utilizador em cada pedido. Uma falha XSS futura pode expor tokens persistentes.
6. **Sem limitação de tentativas.** Não foram encontrados rate limits para login, registo, pedidos ou uploads. A palavra-passe mínima definida no registo é curta para uma aplicação que guarda dados pessoais.
7. **Erros internos enviados ao cliente.** O middleware global responde com a mensagem original da excepção e classifica genericamente erros como HTTP 400. O endpoint de health também devolve detalhes da falha de DB. Mensagens SQL/infraestrutura podem ser expostas e os códigos HTTP não distinguem erro interno de input inválido.

### P2 — Qualidade, consistência e operação

- **Endpoint de preços internos público:** `GET /api/catalog/prices?all=1` inclui itens ocultos sem `requireAuth` ou `requireAdmin`.
- **Transições de estado incompletas:** a API permite a cliente marcar pedido como `aprovado` ou `em_analise` sem verificar estado anterior, proposta existente ou elegibilidade. A UI restringe alguns botões, mas um cliente pode chamar a API directamente.
- **Operações compostas sem transacção:** registo + associação de pedidos, criação de pedido + mensagem + notificações, resposta + estado e operações demo fazem várias queries separadas. Uma falha a meio deixa dados parciais. O código do pedido é calculado com `MAX(id)` antes do insert, criando risco de colisão em submissões concorrentes.
- **Schema sem migrações versionadas:** há um único `schema.sql` baseado em `CREATE ... IF NOT EXISTS`; isto não actualiza tabelas existentes com alterações futuras. O arranque do servidor executa o schema e seed automaticamente.
- **Erros de backend mascarados no frontend:** `AppContext` termina o estado de carregamento e apenas regista falhas de catálogo/workspace na consola. `Applications.tsx` mantém dados de fallback se a API falhar. O utilizador pode interpretar um estado local como dados actuais.
- **Sem paginação/limites de consulta de trabalho:** o painel admin carrega todos os pedidos e mensagens associados em cada refresh; não existe paginação, pesquisa no servidor ou política de retenção.
- **Persistência/realtime não equivalem a actualização em tempo real:** notificações e demos estão guardadas em MySQL, mas não há WebSocket/SSE nem polling observado. Algumas legendas afirmam “tempo real”.
- **Deploy não integrado:** o alvo Figma Make é estático, enquanto a aplicação necessita de Express e MySQL. Não foi encontrada configuração versionada de deploy da API, Docker, CI/CD ou provisionamento da base.
- **Lockfiles concorrentes:** dois lockfiles podem produzir instalações diferentes se a equipa alternar entre npm e pnpm.
- **Falha de catálogo confirmada em runtime:** o contexto faz pedidos à API ao iniciar; no teste local, as chamadas foram respondidas pelo proxy Vite com 502. A aplicação renderiza a homepage, mas perde itens dinâmicos.
- **Conteúdo ainda demonstrativo:** imagens de equipa são explicitamente ilustrativas; os dados e datas das demos são estáticos/semeados. Não devem ser confundidos com clientes ou operações reais.

### Base de dados e isolamento

O schema inclui chaves estrangeiras entre pedidos, utilizadores, mensagens e notificações, índices e consultas SQL maioritariamente parametrizadas. As rotas de pedidos procuram restringir as listas de cliente por `client_user_id` ou email e há middleware de admin em algumas operações.

Não há RLS porque a base é MySQL e a aplicação não usa Supabase. O isolamento depende integralmente das condições SQL e do middleware da API. A associação por email não verificado fragiliza esse modelo. A DB remota, utilizadores/grants, firewall, TLS, backups, dados existentes e políticas de retenção não foram inspeccionados.

## 6. Segurança

### Achados priorizados

| ID | Prioridade | Achado verificado no código/configuração | Recomendação |
|---|---|---|---|
| SEC-01 | P0 | JWT usa segredo de fallback conhecido; confirmado que o ambiente local recorre a esse fallback | Remover fallback, exigir segredo aleatório forte e único no arranque, rodar segredo e invalidar tokens antigos |
| SEC-02 | P0 | Conta admin demo com credenciais fixas criada em seed e acesso de teste exposto na UI/README | Desactivar seed de contas por omissão; credenciais demo só em ambiente local isolado; remover acesso rápido em builds públicos |
| SEC-03 | P1 | Pedidos guest são ligados a contas pelo email sem verificação | Verificar email; usar associação autenticada/claim explícito e não expor pedidos anteriores por simples correspondência de texto |
| SEC-04 | P1 | Upload público confia em MIME indicado pelo cliente e fica servido publicamente | Verificar magic bytes/extensão, limitar tipo/tamanho, armazenar fora do webroot, autorizar download e impor quotas |
| SEC-05 | P1 | Rotas `/api/demo/*` de escrita/reset sem autenticação | Usar base/tenant demo isolado, impor limites e impedir que visitantes alterem dados partilhados |
| SEC-06 | P1 | CORS reflecte origens arbitrárias; `CORS_ORIGIN` não aplicado | Allowlist explícita de origens e política de credenciais mínima |
| SEC-07 | P1 | Token bearer persistido em localStorage por sete dias, sem revogação | Reduzir duração e implementar rotação/revogação; avaliar cookie HttpOnly/Secure/SameSite com protecção CSRF adequada |
| SEC-08 | P2 | Sem rate limit/monitorização de autenticação e uploads | Limites por IP/conta, atraso progressivo, registo sem segredos e alertas |
| SEC-09 | P2 | Mensagem interna de excepção devolvida ao cliente; health expõe detalhes de DB | Resposta genérica 500, IDs de correlação e logs internos sanitizados |
| SEC-10 | P2 | Preços ocultos acessíveis por parâmetro público `all=1` | Exigir papel admin nesse modo e confirmar ausência de dados comerciais sensíveis |

### Credenciais e configuração

- `.env` está ignorado pelo Git e não aparece nos ficheiros versionados; `.env.example` contém placeholders. Não foram divulgados valores do `.env`.
- A configuração local tem o segredo JWT no fallback de desenvolvimento e a palavra-passe MySQL vazia. Isto não prova que um servidor externo tenha a mesma configuração, mas é uma configuração local inadequada para produção.
- O README, o ecrã de autenticação e o seed contêm credenciais fixas de demonstração. Este relatório não reproduz utilizadores nem palavras-passe.
- O código usa bcrypt para hashes e queries parametrizadas para os principais valores SQL. Isto não resolve os problemas de identidade, credenciais demo, upload, CORS ou autorização descritos acima.
- Não foi feito scan activo, teste de intrusão, teste destrutivo, auditoria remota ou tentativa de autenticação.

## 7. Testes e verificações

| Verificação | Comando/abordagem | Resultado |
|---|---|---|
| Build frontend/backend | `npm run build` | **Passou.** TypeScript cliente, compilação TypeScript do servidor e `vite build`; 2666 módulos transformados e bundle produzido |
| Diagnósticos do editor | Consulta de problemas do workspace | Nenhum erro reportado |
| MySQL local | Teste TCP a `127.0.0.1:3306` | **Indisponível** |
| Preview | Vite isolado, sem iniciar API; homepage aberta no browser | HTML e UI inicial renderizados |
| Integração catálogo/API | Observação de chamadas do browser via proxy `/api` | **Falhou:** respostas 502; catálogo não carregou. Console registou falhas de catálogo |
| Porta de preview preexistente | Acesso a `localhost:8443` | Ligação recusada; foi usado Vite temporário na porta configurada do projecto e depois terminado |
| Auditoria de dependências | `npm audit --omit=dev` | **Não concluída:** registry npm inacessível (`getaddrinfo ENOENT`); não há resultado que permita afirmar que as dependências estão livres de vulnerabilidades |
| Lint | Verificação dos scripts existentes | Não há script `lint`; não executado |
| Testes | Inspecção de scripts e ficheiros versionados | Não há script `test` nem suite de testes encontrada |
| Inicialização API/DB | Não executada | Deliberadamente omitida: `server/index.ts` chama criação do schema e seed ao iniciar |
| `db:init`, deploy e migrações | Não executados | Sem alterações na base de dados ou deploy |

**Limite importante:** o build confirma compilação e bundling, não confirma integração, permissões nem comportamento em produção. A API não foi iniciada porque `start()` executa `ensureDatabaseSchema()` e `seedDatabase()`.

## 8. Alinhamento com o plano de estudos de 90 dias

| Fase | Aplicação directa ao projecto | Lacunas a trabalhar / laboratório complementar |
|---|---|---|
| **1 — Diagnóstico e reforço** | Inventário, TypeScript, estrutura React/Express, Git, variáveis de ambiente e análise de SQL são imediatamente aplicáveis. A auditoria detectou segredo JWT de fallback, MySQL indisponível e lockfiles duplicados. | Executar com uma DB descartável e documentar setup sem usar dados de produção; praticar SQL com schema e relações existentes. |
| **2 — Engenharia de Software** | Maior aplicação directa: componentes React, API Express, validação Zod, CRUD, MySQL, autenticação, autorização e isolamento de pedidos. | Testes unitários/integrados, transacções, máquina de estados, verificação de email, paginação, migrations e gestão de erros. |
| **3 — Redes e Infraestrutura** | DNS/TCP/IP/TLS/firewall são relevantes para expor com segurança o frontend, API e MySQL; backup e recuperação são requisitos operacionais. | VLAN, OSPF, switching, DHCP e NAT não são features da aplicação: praticar em laboratório de rede separado. Não expor MySQL à Internet. |
| **4 — DevOps e Gestão** | Aplicação directa a Node, `.env`, build, deploy e separação frontend/API/DB. CI pode executar build e testes; Nginx pode servir frontend e encaminhar API. | Docker/Compose, pipeline GitHub Actions, gestão de secrets, migrations no deploy e ambiente de staging. O adapter estático actual não executa a API. |
| **5 — Dados e Inteligência Artificial** | O projecto pode gerar métricas agregadas de pedidos, categorias, tempos de resposta e vendas demo se houver dados legítimos e finalidade definida. | Python/Pandas/SQL analítico/ETL/ML não estão implementados. Começar com dados sintéticos ou minimizados, sem enviar dados pessoais para ferramentas externas. IA só após requisitos, consentimento e controlos de privacidade. |
| **6 — Integração e apresentação** | README, diagramas, testes, documentação de API, evidências de build e deploy são directamente aplicáveis. | Produzir diagramas de arquitectura/ER, demonstrar fluxos em ambiente isolado, validar segurança, documentar limites e preparar apresentação sem credenciais activas. |

## 9. Backlog de implementação

Prioridades: **P0** impede exposição segura; **P1** risco alto ou fundação necessária; **P2** qualidade/funcionalidade; **P3** evolução futura. O backlog não foi implementado nesta auditoria.

### P0 — Crítico

#### SEC-01 — Remover segredos e contas privilegiadas por omissão

- **Problema que resolve:** segredo JWT fixo por fallback e conta administrativa de demonstração com acesso previsível.
- **Ficheiros envolvidos:** `server/config.ts`, `server/auth.ts`, `server/seed.ts`, `src/pages/AuthPage.tsx`, `README.md`, `.env.example`.
- **Conhecimentos necessários:** gestão de secrets, JWT, configuração por ambiente, gestão segura de contas.
- **Dependências:** nenhuma; primeira tarefa antes de disponibilizar qualquer instância.
- **Resultado esperado:** aplicação recusa arrancar sem segredo forte; nenhum utilizador admin/demo nasce automaticamente em produção; UI pública não disponibiliza login rápido.
- **Critérios de aceitação:** teste confirma falha de arranque sem `JWT_SECRET`; segredo nunca aparece em logs; seed de contas demo é opt-in e bloqueado em produção; credenciais antigas deixam de funcionar após rotação.
- **Testes necessários:** testes de configuração, login, autorização admin e verificação do bundle/docs para credenciais.

### P1 — Alta prioridade

#### SEC-02 — Verificar email e proteger associação de pedidos guest

- **Problema que resolve:** utilização de email não verificado para reclamar pedidos e dados anteriormente enviados.
- **Ficheiros envolvidos:** `server/routes/authRoutes.ts`, `server/routes/requestRoutes.ts`, `server/auth.ts`, `src/pages/AuthPage.tsx`, `src/pages/ContactRequestPage.tsx`.
- **Conhecimentos necessários:** identidade, verificação de email, autorização por objecto e privacidade.
- **Dependências:** SEC-01; definir serviço de email/transacção.
- **Resultado esperado:** pedidos só ficam ligados a conta depois de prova de posse ou acção autenticada explícita.
- **Critérios de aceitação:** conta com endereço não verificado não lista pedidos guest; utilizador não consegue reclamar pedidos de terceiro por email; email inválido/pendente não ganha permissões.
- **Testes necessários:** cenários de visitante, cliente autenticado, email de terceiro, associação válida e acesso a IDs alheios.

#### SEC-03 — Tornar os anexos seguros e privados

- **Problema que resolve:** validação MIME insuficiente e acesso estático público a anexos potencialmente pessoais.
- **Ficheiros envolvidos:** `server/routes/requestRoutes.ts`, `server/index.ts`, `server/config.ts`, `src/api/client.ts`, `src/pages/ContactRequestPage.tsx`.
- **Conhecimentos necessários:** uploads, validação de conteúdo, armazenamento privado, autorização por pedido.
- **Dependências:** SEC-02 para definir identidade/ownership; decisão de armazenamento e retenção.
- **Resultado esperado:** anexos verificados, não servidos como conteúdo activo público e apenas descarregáveis por utilizador autorizado.
- **Critérios de aceitação:** correspondência entre extensão, MIME e assinatura; bloqueio de ficheiros não autorizados; limite por pedido/utilizador; falha de formulário não deixa ficheiro órfão; URL pública não dá acesso sem autorização.
- **Testes necessários:** ficheiros válidos, MIME forjado, extensão falsa, tamanho acima do limite, utilizador não proprietário e upload repetido.

#### SEC-04 — Isolar e limitar as demonstrações públicas

- **Problema que resolve:** visitantes conseguem alterar estado compartilhado e repor tabelas demo sem autenticação.
- **Ficheiros envolvidos:** `server/routes/demoRoutes.ts`, `server/seed.ts`, `src/Applications.tsx`, `database/schema.sql`.
- **Conhecimentos necessários:** autorização, ambientes de demonstração, concorrência/consistência.
- **Dependências:** SEC-01; definição de dados e experiência permitidos a visitantes.
- **Resultado esperado:** demonstrações não alteram dados de produção nem são resetáveis por qualquer visitante.
- **Critérios de aceitação:** operações demo usam DB/tenant isolado; reset não é público; checkout valida stock e não aceita quantidades impossíveis; compromissos não permitem slots inválidos.
- **Testes necessários:** chamadas sem token, concorrência de checkout, stock insuficiente, slot duplicado e reset autorizado.

#### SEC-05 — Restringir CORS, autenticação e exposição de erros

- **Problema que resolve:** CORS permissivo, ausência de limites de tentativas e resposta de erro demasiado detalhada.
- **Ficheiros envolvidos:** `server/index.ts`, `server/config.ts`, `server/auth.ts`, rotas em `server/routes/`.
- **Conhecimentos necessários:** CORS, HTTP, rate limiting, logging seguro.
- **Dependências:** SEC-01.
- **Resultado esperado:** origem permitida explícita, limites para autenticação/uploads e erros internos sem detalhe da infraestrutura.
- **Critérios de aceitação:** origem não listada é recusada; `CORS_ORIGIN` é efectivamente usado; erros internos devolvem 500 genérico e ID de correlação; login tem limites.
- **Testes necessários:** preflight permitido/negado, origem hostil, limite de login e erro simulado de DB.

#### DB-01 — Versionar migrações e proteger operações compostas

- **Problema que resolve:** schema só cria tabelas inexistentes; operações de negócio podem ficar parcialmente aplicadas e código do pedido pode colidir em concorrência.
- **Ficheiros envolvidos:** `database/schema.sql`, `server/db.ts`, `server/index.ts`, `server/routes/authRoutes.ts`, `server/routes/requestRoutes.ts`, `server/routes/demoRoutes.ts`.
- **Conhecimentos necessários:** modelação relacional, migrations, transacções, locks/identificadores.
- **Dependências:** SEC-01; criar DB de staging/CI.
- **Resultado esperado:** evolução reprodutível do schema e consistência atómica de registos relacionados.
- **Critérios de aceitação:** migrações aplicam-se numa DB vazia e numa DB da versão anterior; pedido, mensagem e notificações são atómicos; identificador de pedido é único sob concorrência.
- **Testes necessários:** migração ida/volta conforme ferramenta, falha injectada a meio, duas submissões simultâneas e constraints de FK.

#### OPS-01 — Definir deploy compatível com frontend, API e MySQL

- **Problema que resolve:** configuração de deploy estática não executa API nem fornece DB.
- **Ficheiros envolvidos:** `.figma/make/deploy.json`, `vite.config.ts`, `package.json`, `README.md`, novos ficheiros de infra apenas após escolha do destino.
- **Conhecimentos necessários:** Node.js, CI/CD, TLS, DNS, Nginx/hosting e gestão de secrets.
- **Dependências:** SEC-01, DB-01 e decisão explícita sobre hosting.
- **Resultado esperado:** frontend e API acessíveis em ambiente de staging com DB privada e configuração documentada.
- **Critérios de aceitação:** deploy de staging serve SPA e API; MySQL não fica público; healthcheck não expõe dados internos; secrets não estão no Git; instrução de rollback existe.
- **Testes necessários:** smoke test HTTP, healthcheck, login de teste, pedido de teste e rollback sem dados de produção.

### P2 — Prioridade média

#### QA-01 — Criar testes automatizados para fluxos e autorização

- **Problema que resolve:** ausência de suite de testes para funcionalidades críticas.
- **Ficheiros envolvidos:** `package.json`, `server/routes/*`, `src/pages/*`, novos ficheiros de teste e configuração.
- **Conhecimentos necessários:** testes TypeScript/React/API, fixtures e DB isolada.
- **Dependências:** DB-01; staging/DB de teste.
- **Resultado esperado:** regressões de login, pedido, proposta, status e isolamento detectadas no CI.
- **Critérios de aceitação:** testes cobrem papéis cliente/admin, ownership, estados inválidos, erros API e componentes de formulário; não dependem de DB de produção.
- **Testes necessários:** comandos de unit/integration/UI executados localmente e na pipeline.

#### FE-01 — Corrigir estados de carga, falha e actualização do frontend

- **Problema que resolve:** falhas API ficam só na consola ou são substituídas por dados fallback apresentados como actuais.
- **Ficheiros envolvidos:** `src/context/AppContext.tsx`, `src/Applications.tsx`, `src/pages/*`, `src/api/client.ts`, componentes de notificações.
- **Conhecimentos necessários:** React, estados assíncronos, acessibilidade e comunicação de erros.
- **Dependências:** QA-01.
- **Resultado esperado:** páginas distinguem carregamento, vazio, erro e dados de demonstração; actualização não é descrita como tempo real sem suporte.
- **Critérios de aceitação:** API indisponível produz aviso accionável; nenhum fallback é apresentado como persistido; acções bloqueadas durante falhas.
- **Testes necessários:** simular resposta 5xx, timeout, lista vazia e sucesso; verificar anúncio acessível do erro.

#### ADM-01 — Completar gestão administrativa do catálogo e do conteúdo

- **Problema que resolve:** painel admin gere pedidos e parte dos preços, mas não serviços, utilizadores, projectos, vídeos ou conteúdo.
- **Ficheiros envolvidos:** `server/routes/catalogRoutes.ts`, `database/schema.sql`, `src/pages/WorkspacePage.tsx`, `src/pages/ServicesPage.tsx`, `src/pages/PortfolioPage.tsx`.
- **Conhecimentos necessários:** CRUD, autorização por papel, validação e desenho de interface.
- **Dependências:** SEC-01, SEC-05, DB-01, QA-01; requisitos funcionais confirmados pelo proprietário.
- **Resultado esperado:** operações administrativas necessárias são explícitas e protegidas, sem criar funcionalidades fictícias.
- **Critérios de aceitação:** requisitos aprovados; API valida todos os campos; cliente sem papel admin recebe 403; catálogo actualizado aparece no site.
- **Testes necessários:** CRUD em DB de teste e chamadas com papéis cliente/admin.

#### OPS-02 — Operação segura: backups, logs e retenção

- **Problema que resolve:** não foi encontrada rotina de backup, restauração, monitorização ou política de retenção.
- **Ficheiros envolvidos:** documentação operacional e futura configuração de deploy/DB.
- **Conhecimentos necessários:** MySQL backup/restore, observabilidade e privacidade.
- **Dependências:** OPS-01, DB-01 e política de retenção definida.
- **Resultado esperado:** procedimento reproduzível para recuperar dados e diagnosticar falhas sem registar segredos/PII desnecessária.
- **Critérios de aceitação:** backup automatizado cifrado; restore ensaiado em ambiente separado; logs com retenção e acesso definidos.
- **Testes necessários:** exercício periódico de restore e verificação de integridade.

### P3 — Melhorias futuras

#### DATA-01 — Métricas e análise de dados com privacidade

- **Problema que resolve:** métricas, ETL, dashboards e previsões do plano de estudos não existem na aplicação actual.
- **Ficheiros envolvidos:** novos módulos de análise apenas após definição; potencialmente dados agregados exportados do MySQL.
- **Conhecimentos necessários:** SQL analítico, Python, Pandas, ETL e privacidade.
- **Dependências:** OPS-02, política de dados e volume suficiente de dados legítimos.
- **Resultado esperado:** indicadores úteis de procura/tempos/serviços sem expor dados pessoais.
- **Critérios de aceitação:** finalidade e métricas aprovadas; processamento reproduzível; dados minimizados/agregados; resultados validados.
- **Testes necessários:** reconciliação SQL/Python, qualidade de dados e revisão de privacidade.

#### LAB-01 — Laboratórios de redes e infraestrutura

- **Problema que resolve:** VLAN, switching, routing, OSPF, DHCP, DNS, ACL e NAT não são funcionalidades do produto web.
- **Ficheiros envolvidos:** laboratório complementar, não alterações ao código desta aplicação.
- **Conhecimentos necessários:** TCP/IP, Linux e equipamentos/simuladores de rede.
- **Dependências:** plano de estudos; nenhuma dependência da aplicação.
- **Resultado esperado:** demonstrar segmentação, firewall e resolução de nomes para uma topologia de staging sem expor MySQL.
- **Critérios de aceitação:** diagrama e configuração de laboratório documentados; API acessível apenas pelas redes necessárias.
- **Testes necessários:** conectividade permitida/bloqueada, resolução DNS, ACL e recuperação da configuração.

## 10. Roadmap

1. **Fase 1 — Diagnóstico e reforço:** concluir SEC-01; limpar configuração local para staging sem divulgar segredos; escolher um MySQL descartável; consolidar qual package manager/lockfile é oficial; documentar como executar sem tocar em produção.
2. **Fase 2 — Engenharia de Software:** SEC-02, SEC-03, SEC-04 e SEC-05; em seguida DB-01 e QA-01. Formalizar máquina de estados e testes de isolamento antes de ampliar o painel admin.
3. **Fase 3 — Redes e Infraestrutura:** executar LAB-01 em laboratório independente; definir TLS, DNS, firewall e acesso privado à DB para o staging. Não ligar OSPF/VLANs ou outros laboratórios directamente ao produto.
4. **Fase 4 — DevOps e Gestão:** OPS-01 para alojar SPA/API/DB de forma compatível; pipeline build/test; migrations em staging; depois OPS-02 com backups e restore verificado.
5. **Fase 5 — Dados e Inteligência Artificial:** apenas após dados estáveis, consentimento/retensão e segurança, avaliar DATA-01; começar por SQL analítico e dados sintéticos/agregados, não por ML especulativo.
6. **Fase 6 — Integração e apresentação:** concluir ADM-01 conforme requisitos confirmados, FE-01, testes finais e auditoria; actualizar README, diagramas ER/arquitectura, evidências, limites e demonstração sem credenciais públicas.

### Primeiras cinco tarefas recomendadas

1. **SEC-01:** retirar segredo JWT de fallback e bloquear deploy com contas/credenciais admin fixas.
2. **SEC-02:** impedir associação/consulta de pedidos por email não verificado.
3. **SEC-03:** tornar anexos verificados e privados.
4. **SEC-04:** isolar as demonstrações e remover mutações/reset públicos sobre estado partilhado.
5. **DB-01:** criar migrations e transacções para suportar evolução segura e testes repetíveis.

## 11. Conclusão

O projecto está num estágio funcionalmente avançado de protótipo, com a apresentação e a maioria dos fluxos principais já representados no código. Ainda não há evidência suficiente para afirmar que a aplicação completa funciona de ponta a ponta: a API e a base de dados não estavam disponíveis, e o browser confirmou falhas de proxy para o catálogo.

O primeiro passo não deve ser acrescentar páginas ou mudar de stack. Deve ser tornar a configuração de autenticação segura, remover acessos administrativos fixos, corrigir a associação de pedidos e proteger anexos/demos. Depois, validar as operações numa base de teste, introduzir migrations/transacções e automatizar os testes. Só então faz sentido escolher o deploy backend, completar administração e expandir para CI/CD, análise de dados e apresentação final.

### Limitações desta auditoria

- Sem acesso à DB remota, painel de hosting, logs de produção, GitHub Actions ou configuração real do serviço.
- Sem execução de registo, login, upload, CRUD ou reset: dependem de API/DB e podem gravar dados.
- Sem scan de vulnerabilidades de dependências, devido a indisponibilidade de rede para o registry npm.
- Sem teste manual de todos os breakpoints, leitores de ecrã, navegadores ou permissões em runtime.
- Achados de segurança são análise estática/configuracional; não foram explorados nem confirmados por teste ofensivo.
- O estado de ficheiros e configuração local não deve ser extrapolado automaticamente para ambientes remotos.
