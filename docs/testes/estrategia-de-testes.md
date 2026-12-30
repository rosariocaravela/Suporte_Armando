# Estratégia de Testes — Suporte-Trabalhos

## Executado nesta auditoria

| Comando | Resultado | Data |
|---|---|---|
| `npm test` | 13 testes aprovados | 30-12-2026 |
| `npm run build` | Build aprovado | 30-12-2026 |

## Inventário existente

| Ficheiro | Tipo | Objetivo |
|---|---|---|
| `tests/backend/authRoutes.test.ts` | Integração HTTP in-memory | Acesso administrativo, registo público e rate limit |
| `tests/backend/rateLimiter.test.ts` | Unidade/integração Express | Contagem e retorno HTTP 429 |
| `tests/auth/phone.test.ts` | Unidade | Normalização de telefones |
| `tests/auth/supabaseImport.test.ts` | Unidade | Segurança da importação Supabase |
| `tests/auth/supabaseStorage.test.ts` | Unidade | Persistência tab-scoped do PKCE |

## Pirâmide recomendada

1. Testes unitários para normalização, mapeamentos e regras puras.
2. Testes de integração para Express, MySQL, autenticação e anexos.
3. Testes de API isolados por ambiente staging.
4. Testes E2E para jornadas críticas.
5. Testes de segurança e regressão antes de produção.

## Casos prioritários

- Login com provider legado.
- Login e sincronização Supabase.
- Recuperação de palavra-passe.
- Solicitar serviço como visitante.
- Rejeitar ficheiros inválidos.
- Consultar/descarregar anexo como admin.
- Impedir cliente ou visitante de acesso administrativo.
- Criar, listar e atualizar pedido.
- Alterar estado e confirmar histórico.
- Criar nota interna.
- Consultar e atualizar preços.
- Verificar CORS.
- Validar health check e indisponibilidade da DB.
- Operar migrations em banco descartável.

## Ambiente

Os testes podem criar servidor Express em porta aleatória. Testes com MySQL devem usar base de dados staging descartável e nunca o banco de produção.

## Limitações conhecidas

- Não há testes de componentes React.
- Não há testes E2E.
- Não há testes de carga.
- Não há auditoria automática de acessibilidade.
- Não há testes de backup/restore.
- Não há CI/CD.
