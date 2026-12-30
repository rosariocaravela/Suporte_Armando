# Requisitos Funcionais — Suporte-Trabalhos

Estados utilizados:

- **Implementado e verificado:** evidenciado por código e testes ou build executado.
- **Implementado, não verificado:** código encontrado, mas sem execução integrada.
- **Parcialmente implementado:** parte da jornada existe, mas faltam regras ou testes.
- **Não implementado:** ausência confirmada no repositório.
- **Pendente de validação:** depende de decisão humana.

## RF-001 — Consultar serviços

- **Ator:** Visitante
- **Descrição:** Consultar os serviços publicados e abrir os seus detalhes.
- **Evidência:** `src/features/catalog/components/ServicesPage.tsx`, `ServiceDetailPage.tsx`, `GET /api/catalog/services`.
- **Estado:** Implementado, não verificado em integração.
- **Critérios:**
  - Given uma API disponível, when serviços ativos existem, then a página apresenta o catálogo.
  - Given um ID válido, when o visitante abre o detalhe, then a descrição, problema e benefícios são apresentados.
  - Given um ID inexistente, when o visitante abre o detalhe, then uma página 404 deve ser apresentada.

## RF-002 — Consultar portfólio

- **Ator:** Visitante
- **Descrição:** Consultar projectos e abrir páginas/demos correspondentes.
- **Evidência:** `src/features/catalog/components/PortfolioPage.tsx`, `GET /api/catalog/projects`.
- **Estado:** Implementado, não verificado em integração.

## RF-003 — Consultar preços públicos

- **Ator:** Visitante
- **Descrição:** Consultar preços destinados ao público.
- **Evidência:** `src/features/catalog/components/PricesPage.tsx`, `GET /api/catalog/prices`.
- **Estado:** Implementado, não verificado em integração.

## RF-004 — Solicitar um serviço

- **Ator:** Visitante
- **Descrição:** Submeter nome, email, telefone, serviço, mensagem, orçamento e anexo opcional.
- **Evidência:** `src/features/requests/components/ContactRequestPage.tsx`, `POST /api/requests`.
- **Estado:** Implementado, não verificado com MySQL.
- **Critérios:**
  - Given dados válidos, when submetidos, then é criado um pedido com código único.
  - Given campos inválidos, when submetidos, then a API rejeita o pedido com erro compreensível.
  - Given um ficheiro acima de 5 MB ou tipo não permitido, then o anexo é rejeitado.

## RF-005 — Enviar contacto geral

- **Ator:** Visitante
- **Descrição:** Enviar uma mensagem geral sem seleção obrigatória de serviço.
- **Evidência:** `ContactRequestPage.tsx` com `contact=true`.
- **Estado:** Implementado, não verificado.

## RF-006 — Aceder ao painel administrativo

- **Ator:** Administrador
- **Descrição:** Iniciar sessão e consultar o painel administrativo.
- **Evidência:** `AuthPage.tsx`, `WorkspacePage.tsx`, `requireAdmin`.
- **Estado:** Implementado em dois providers; não verificado com sessão real.

## RF-007 — Recuperar palavra-passe

- **Ator:** Administrador
- **Descrição:** Solicitar instruções de redefinição.
- **Evidência:** `AuthPage.tsx`, Supabase reset e `PasswordResetPage.tsx`.
- **Estado:** Parcialmente implementado; depende do provider Supabase.

## RF-008 — Consultar pedidos

- **Ator:** Administrador
- **Descrição:** Listar pedidos e aplicar pesquisa/filtro por estado.
- **Evidência:** `WorkspacePage.tsx`, `GET /api/requests`.
- **Estado:** Implementado, não verificado em integração.

## RF-009 — Alterar estado de pedido

- **Ator:** Administrador
- **Descrição:** Atualizar o estado e manter histórico da alteração.
- **Evidência:** `PATCH /api/requests/:id/status`, tabela `request_status_history`.
- **Estado:** Implementado, não verificado.

## RF-010 — Adicionar nota interna

- **Ator:** Administrador
- **Descrição:** Guardar uma nota privada associada ao pedido.
- **Evidência:** `POST /api/requests/:id/notes`.
- **Estado:** Implementado, não verificado.

## RF-011 — Consultar clientes

- **Ator:** Administrador
- **Descrição:** Consultar lista de clientes e pedidos associados.
- **Evidência:** `GET /api/clients`, tabela `clients`.
- **Estado:** Implementado, não verificado.

## RF-012 — Gerir preços

- **Ator:** Administrador
- **Descrição:** Criar e atualizar preços internos ou públicos.
- **Evidência:** `POST/PATCH /api/catalog/prices`.
- **Estado:** Implementado, não verificado.

## RF-013 — Consultar anexos

- **Ator:** Administrador
- **Descrição:** Aceder ao anexo associado a um pedido.
- **Evidência:** `GET /api/requests/:id/attachment`.
- **Estado:** Parcialmente implementado; autorização administrativa confirmada por código e teste negativo.

## RF-014 — Consultar notificações

- **Ator:** Administrador
- **Descrição:** Consultar notificações persistidas e marcá-las como lidas.
- **Evidência:** `NotificationsMenu.tsx`, `GET/POST /api/notifications`.
- **Estado:** Implementado, não verificado.

## RF-015 — Consultar estado das demos

- **Ator:** Visitante
- **Descrição:** Consultar dados demonstrativos de stock, calendário ou encomendas.
- **Evidência:** `GET /api/demo/state`.
- **Estado:** Implementado, não verificado.

## RF-016 — Utilizar dados de demonstração

- **Ator:** Visitante
- **Descrição:** Alterar dados de demonstração, criar agendamentos e avançar encomendas.
- **Evidência:** `POST/PATCH /api/demo/*`.
- **Estado:** Implementado; operação pública intencional, não adequada a dados reais.

## RF-017 — Consumir conta de cliente

- **Ator:** Cliente
- **Descrição:** Consultar dados próprios e pedidos associados.
- **Estado:** Não implementado como área funcional confirmada.

## RF-018 — Gerir serviços e portfólio

- **Ator:** Administrador
- **Descrição:** Criar, editar e desativar serviços e projectos.
- **Estado:** Não implementado como CRUD administrativo.

## RF-019 — Enviar comunicação por email ao cliente

- **Ator:** Sistema
- **Descrição:** Notificar confirmações, mudanças de estado e documentos.
- **Estado:** Não implementado como requisito completo; existe suporte de email apenas para fluxos de verificação/recuperação.
