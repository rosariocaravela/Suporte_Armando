# API — Endpoints

## Convenções

- JSON e multipart/form-data.
- Bearer token no header `Authorization`.
- Autenticação e autorização são aplicadas em routes.
- Erros são devolvidos como JSON com `error`.

## Autenticação

| Método | Caminho | Finalidade | Autenticação |
|---|---|---|---|
| POST | `/api/auth/login` | Login legado | Pública, com rate limit |
| POST | `/api/auth/profile/sync` | Sincronizar perfil Supabase | Supabase bearer |
| POST | `/api/auth/recovery` | Solicitar recuperação | Supabase, confirmar implementação no controller |

Os endpoints exactos de recuperação devem ser confirmados antes de publicação da documentação externa.

## Perfil

| Método | Caminho | Finalidade | Autenticação |
|---|---|---|---|
| GET | `/api/auth/me` | Obter perfil | Admin |
| PATCH | `/api/auth/me` | Atualizar nome/telefone | Admin |

## Catálogo

| Método | Caminho | Finalidade | Autenticação |
|---|---|---|---|
| GET | `/api/catalog/services` | Listar serviços ativos | Pública |
| GET | `/api/catalog/projects` | Listar portfólio | Pública |
| GET | `/api/catalog/prices` | Listar preços públicos | Pública |
| GET | `/api/catalog/prices/internal` | Listar preços internos | Admin |
| POST | `/api/catalog/prices` | Criar preço | Admin |
| PATCH | `/api/catalog/prices/:id` | Atualizar preço | Admin |

## Pedidos

| Método | Caminho | Finalidade | Autenticação |
|---|---|---|---|
| POST | `/api/requests` | Criar pedido público | Pública, com rate limit e upload |
| GET | `/api/requests` | Listar pedidos | Admin |
| GET | `/api/requests/:id/attachment` | Descarregar anexo | Admin |
| POST | `/api/requests/:id/notes` | Criar nota interna | Admin |
| PATCH | `/api/requests/:id/status` | Alterar estado | Admin |

### Payload de pedido

Campos: `name`, `email`, `phone`, `serviceId`, `serviceName`, `category`, `isContactOnly`, `message`, `estimatedBudget`, `budgetCurrency`.

Anexo multipart: `attachment`.

Validações principais:

- Nome entre 2 e 120 caracteres.
- Email válido e até 200 caracteres.
- Mensagem entre 10 e 5000 caracteres.
- Orçamento não negativo até 10 milhões.
- Categoria dentro dos valores de domínio.
- Ficheiro até 5 MB e com tipo assinado permitido.

## Clientes

| Método | Caminho | Finalidade | Autenticação |
|---|---|---|---|
| GET | `/api/clients` | Listar resumo dos clientes | Admin |

## Notificações

| Método | Caminho | Finalidade | Autenticação |
|---|---|---|---|
| GET | `/api/notifications` | Listar notificações | Admin |
| POST | `/api/notifications/read` | Marcar uma ou todas como lidas | Admin |

## Demonstrações

| Método | Caminho | Finalidade | Autenticação |
|---|---|---|---|
| GET | `/api/demo/state` | Ler dados demo | Pública |
| POST | `/api/demo/stock/checkout` | Alterar stock | Pública, rate limit |
| POST | `/api/demo/appointments` | Criar agendamento demo | Pública, rate limit |
| PATCH | `/api/demo/orders/:id` | Avançar estado demo | Pública, rate limit |
| POST | `/api/demo/reset` | Repor dados demo | Pública, rate limit |

## Estado de integridade

| Método | Caminho | Finalidade | Autenticação |
|---|---|---|---|
| GET | `/api/health` | Verificar API e MySQL | Pública |

Não existe documentação OpenAPI/Swagger versionada. A criação de um contrato OpenAPI deve seguir a estabilização dos endpoints de recuperação e mensagens.
