# Base de Dados — Suporte-Trabalhos

## Tecnologia

MySQL com tabelas InnoDB, UTF-8 multibyte e integrações via `mysql2/promise`.

## Entidades principais

| Entidade | Tabela | Finalidade |
|---|---|---|
| Utilizador | `users` | Credencial, perfil e papel |
| Cliente | `clients` | Dados agregados de atendimento |
| Serviço | `services` | Catálogo público |
| Preço | `price_items` | Preços públicos e internos |
| Projecto | `portfolio_projects` | Portfólio |
| Pedido | `service_requests` | Solicitações e estado |
| Histórico | `request_status_history` | Alterações de estado |
| Nota | `request_internal_notes` | Comentários privados administrativos |
| Mensagem | `request_messages` | Comunicação associada ao pedido |
| Notificação | `notifications` | Avisos administrativos |
| Demo stock | `demo_stock_products` | Produtos demonstrativos |
| Demo calendário | `demo_appointments` | Agendamentos demonstrativos |
| Demo encomendas | `demo_flower_orders` | Estado demonstrativo de encomendas |

## Relações principais

- `service_requests.client_user_id` referencia `users.id`.
- `service_requests.client_id` referencia `clients.id`.
- Histórico, notas e mensagens referenciam o pedido.
- Histórico e notas referenciam o administrador que executou a ação.
- Mensagens referenciam opcionalmente o utilizador.
- Notificações referenciam utilizador e pedido.

## Campos sensíveis

- Password hash em `users`.
- Dados pessoais em `users`, `clients` e `service_requests`.
- Caminho e nome de anexos em `service_requests`.
- Notas internas em `request_internal_notes`.

## Índices relevantes

- Email único em utilizadores e clientes.
- Código único em pedidos.
- Índices por utilizador, cliente, email e estado do pedido.
- Índices por pedido em histórico, notas e mensagens.
- Índice por audiência, utilizador e leitura em notificações.

## Migrations

- `0001_email-verification.sql`: verificação de email.
- `0002_supabase-managed-passwords.sql`: suporte ao provider Supabase.
- `0003_public_requests_admin_workflow.sql`: clientes, orçamento, estados/histórico e notas.

As migrations não são aplicadas no arranque normal.

## Verificação pendente

- Estado real da base local ou staging.
- Correspondência exacta entre migration e ambiente.
- Chaves estrangeiras históricas.
- Políticas de backup.
- Migração de dados antigos.
- Compatibilidade da versão MySQL.
