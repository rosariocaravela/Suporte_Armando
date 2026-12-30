# Plano de Testes — Suporte-Trabalhos

## TC-001 — Negar perfil sem autenticação

- **Requisito:** RF-006, RNF-001
- **Resultado:** Aprovado
- **Evidência:** `tests/backend/authRoutes.test.ts`

## TC-002 — Negar preços internos sem administrador

- **Requisito:** RF-012
- **Resultado:** Aprovado
- **Evidência:** `tests/backend/authRoutes.test.ts`

## TC-003 — Não permitir registo público

- **Requisito:** RF-006
- **Resultado:** Aprovado
- **Evidência:** `tests/backend/authRoutes.test.ts`

## TC-004 — Rate limit de pedidos públicos

- **Resultado:** Aprovado
- **Evidência:** sexto pedido retorna HTTP 429 no teste.

## TC-005 — Importação Supabase segura

- **Resultado:** Aprovado
- **Evidência:** `tests/auth/supabaseImport.test.ts`

## TC-006 — Build completo

- **Resultado:** Aprovado
- **Evidência:** `npm run build`

## Casos não executados

| ID | Caso | Motivo |
|---|---|---|
| TC-007 | Criar pedido com MySQL | DB não disponível/não iniciada |
| TC-008 | Login legado real | Requer utilizador e DB autorizados |
| TC-009 | Login Supabase real | Requer staging/credenciais externas |
| TC-010 | Recuperação por email | Requer SMTP e provider de staging |
| TC-011 | Download de anexo | Requer pedido e ficheiro persistidos |
| TC-012 | Alterar estado e histórico | Requer DB integrada |
| TC-013 | Jornada E2E no browser | Sem browser compartilhado para auditoria |
| TC-014 | Auditoria A11y | Ferramentas/testes não existentes |
| TC-015 | Backup/restore | Operação destrutiva/desagregada não autorizada |
