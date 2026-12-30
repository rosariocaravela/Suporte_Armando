# Casos de Teste — Suporte-Trabalhos

| ID | Requisito | Pré-condição | Passos | Resultado esperado | Estado |
|---|---|---|---|---|---|
| CT-001 | RF-004 | API disponível | Submeter pedido válido sem login | HTTP sucesso e código único | Não executado |
| CT-002 | RF-004 | API disponível | Submeter sem nome/email/mensagem | HTTP 400 com validação | Não executado |
| CT-003 | RF-004 | API disponível | Submeter ficheiro `.exe` | HTTP 400 e ficheiro removido | Não executado |
| CT-004 | RF-006 | Conta admin de staging | Login válido | Token e perfil admin | Não executado |
| CT-005 | RNF-001 | Conta não admin | Aceder `/api/requests` | HTTP 403 | Não executado integrado |
| CT-006 | RF-009 | Pedido existente | Admin altera estado | Estado e histórico atualizados | Não executado |
| CT-007 | RF-010 | Pedido existente | Admin adiciona nota | Nota privada guardada | Não executado |
| CT-008 | RF-013 | Pedido com anexo | Admin solicita download | Conteúdo disponível | Não executado |
| CT-009 | RNF-001 | Pedido com anexo | Visitante solicita download | HTTP 401/403 | Aprovado apenas para rota sem token por testes gerais |
| CT-010 | RF-012 | Admin autenticado | Criar preço válido | Preço persistido | Não executado |
| CT-011 | RF-012 | Usuário não admin | Criar preço | HTTP 403 | Não executado integrado |
| CT-012 | RF-007 | Supabase ativo | Solicitar recuperação | Email ou instruções neutras | Não executado |
