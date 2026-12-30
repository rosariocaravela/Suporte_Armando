# Requisitos Não Funcionais — Suporte-Trabalhos

## RNF-001 — Autorização administrativa

- Operações administrativas devem exigir autenticação e papel `admin`.
- Evidência: `requireAuth`, `requireAdmin`.
- Estado: Implementado e verificado negativamente por testes.

## RNF-002 — Validação de entrada

- Payloads JSON devem ser validados antes da lógica de negócio.
- Evidência: Zod nos módulos auth, catalog, requests e demos.
- Estado: Implementado; cobertura não integral.

## RNF-003 — Proteção de anexos

- Apenas PDF, JPG e PNG até 5 MB.
- Confirmar assinatura do conteúdo e impedir acesso público.
- Evidência: `requests.routes.ts`.
- Estado: Parcialmente implementado; download privado confirmado, mas não testado em integração.

## RNF-004 — Limitação de frequência

- Pedidos públicos, autenticação e operações demo devem possuir limites.
- Evidência: `createRateLimiter`.
- Estado: Implementado em memória e verificado com testes.
- Limitação: em várias instâncias será necessário armazenamento partilhado.

## RNF-005 — Configuração segura

- Credenciais não podem ser expostas ou usar valores fixos em produção.
- Evidência: `security.ts` e configuração de ambiente.
- Estado: Requer correção operacional para o segredo JWT em produção.

## RNF-006 — CORS

- Apenas origens configuradas devem chamar a API.
- Evidência: `server/app.ts`, `server/config/security.ts`.
- Estado: Implementado no repositório e pendente de validação em deployment.

## RNF-007 — Privacidade

- Dados de pedidos e anexos não podem ser expostos a utilizadores não autorizados.
- Estado: Métodos administrativos protegidos existem; associacão por email requer análise jurídica/técnica.

## RNF-008 — Respostas de erro

- Erros ao utilizador devem ser claros e não expor dados internos.
- Estado: Parcial; o middleware central existe, mas deve evitar detalhes técnicos.

## RNF-009 — Compatibilidade

- Interface deve suportar navegadores modernos e tamanhos desktop/mobile.
- Estado: Evidência CSS; sem auditoria automatizada ou visual concluída.

## RNF-010 — Acessibilidade

- Navegação por teclado, landmarks e labels devem ser mantidos.
- Evidência: link de salto e elementos semânticos.
- Estado: Parcial; auditoria WCAG pendente.

## RNF-011 — Desempenho

- Catálogo, dashboard e pedidos devem apresentar estados de carregamento.
- Estado: Parcial; sem metas quantitativas ou testes de carga.

## RNF-012 — Disponibilidade

- API deve verificar o estado da base de dados.
- Evidência: `/api/health`.
- Estado: Implementado.

## RNF-013 — Manutenibilidade

- Código deve estar organizado por módulos e separação de responsabilidades.
- Evidência: routes/controllers/services/repositories/schemas.
- Estado: Implementado.

## RNF-014 — Recuperação

- Migrations e schema devem ser aplicados através de comandos explícitos.
- Estado: Implementado no código; backup/restore não foi demonstrado.

## RNF-015 — Testabilidade

- API deve ser iniciada sem efeitos externos quando testada.
- Evidência: `createApp` e testes Node.
- Estado: Implementado parcialmente.
