# Análise de Lacunas — Suporte-Trabalhos

## Matriz funcional

| ID | Requisito | Estado | Evidência | Lacuna/Ação |
|---|---|---|---|---|
| RF-001 | Consultar serviços | Parcial | `src/features/catalog`, `server/modules/catalog` | Validar MySQL e estados vazios |
| RF-002 | Consultar portfólio | Parcial | Catálogo frontend/backend | Validar API |
| RF-003 | Consultar preços públicos | Parcial | Catálogo frontend/backend | Confirmar dados públicos |
| RF-004 | Solicitar serviço | Parcial | Formulário e API | Testar persistência e anexos |
| RF-005 | Enviar contacto | Parcial | Formulário público | Testar persistência |
| RF-006 | Login administrativo | Parcial | Auth frontend/backend | Testar provider oficial |
| RF-007 | Recuperação | Parcial | Supabase/UI | Validar email e tokens |
| RF-008 | Consultar pedidos | Parcial | Workspace/API | Testar MySQL e filtros |
| RF-009 | Alterar estado | Parcial | API/workspace | Formalizar transições |
| RF-010 | Nota interna | Implementado não integrado | API/workspace | Testar persistência |
| RF-011 | Consultar clientes | Parcial | API/workspace | Validar dados e regras |
| RF-012 | Gerir preços | Parcial | API/workspace | Testar CRUD e visibilidade |
| RF-013 | Consultar anexos | Implementado no código | Rota protegida | Testar conteúdo e privacidade |
| RF-014 | Notificações | Parcial | API/menu | Definir tempo real/polling |
| RF-015 | Demos | Implementado não integrado | API/dados demo | Confirmar isolamento |
| RF-017 | Área do cliente | Não implementado | Modelo possui role client | Decidir escopo |
| RF-018 | CRUD de serviços/portfólio | Não implementado | Apenas leitura no backend | Desenvolver |
| RF-019 | Comunicação por email | Não implementado completo | Suporte limitado | Definir templates e eventos |

## Problemas por severidade

### Crítico

1. Configuração de produção do JWT e secrets.
2. Uso seguro de credenciais Supabase/Supabase secret.
3. Associacão de pedidos por email não verificada.
4. Ausência de validação end-to-end em ambiente real.

### Alto

1. Anexos devem manter-se privados e usar retenção definida.
2. Falta formalizar máquina de estados.
3. Demos permitem mutações públicas.
4. Faltam validações de aplicação completas para MySQL.
5. Falta contrato OpenAPI.

### Médio

1. Rate limiter em memória não serve horizontalmente.
2. Erros internos podem expor detalhes.
3. Sem CI/CD, Docker ou backup demonstrado.
4. Sem testes E2E, carga ou acessibilidade.
5. Bundle principal acima de 500 KB.

### Baixo

1. Dois lockfiles podem criar divergência.
2. Documentação histórica está desatualizada.
3. CSS pode conter código não utilizado.
4. Falta unificar idioma técnico e nomenclatura.

## Riscos

| Risco | Impacto | Mitigação |
|---|---|---|
| Secret fraco ou divulgado | Falsificação de sessão/admin | Secrets fortes, rotações e secret scanning |
| Vazamento de dados pessoais | Privacidade e integridade | Controles de acesso, retention e auditoria |
| Falha de migrations | Indisponibilidade | Backup, staging, comando explícito |
| Horizontal scaling | Rate limiting inconsistente | Redis ou armazenamento partilhado |
| API externa indisponível | Catálogo sem dados | Estados de erro e fallback controlado |
| Demos públicas alteradas | Dados demonstrativos inconsistentes | Se realizar reset e rate limit |

## Ações prioritárias

1. Definir ambiente oficial e provider de autenticação.
2. Remover secrets conhecidos e validar startup seguro.
3. Criar staging MySQL válido e executar migrations.
4. Testar jornadas críticas end-to-end.
5. Corrigir privacidade de anexos e associação por email.
6. Formalizar estados e transições de pedidos.
7. Criar CI com typecheck, build e testes.
8. Publicar OpenAPI.
9. Documentar backup/restore e deployment.
