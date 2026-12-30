# Organização Scrum — Suporte-Trabalhos

## Evidência actual

Não foram identificadas sprints anteriores versionadas. A gestão abaixo é uma proposta futura, não histórico.

## Product Backlog recomendado

| ID | Título | Prioridade | Estado |
|---|---|---|---|
| PB-001 | Garantir segurança de secrets e startup | Crítica | Proposto |
| PB-002 | Validar staging MySQL e migrations | Crítica | Proposto |
| PB-003 | Testar autenticação oficial e recuperação | Alta | Proposto |
| PB-004 | Corrigir associação segura de pedidos | Alta | Proposto |
| PB-005 | Validar anexos e acesso privado | Alta | Proposto |
| PB-006 | Formalizar máquina de estados | Alta | Proposto |
| PB-007 | Cobertura E2E crítica | Alta | Proposto |
| PB-008 | OpenAPI dos endpoints | Média | Proposto |
| PB-009 | CI/CD e backup | Média | Proposto |
| PB-010 | Área funcional de cliente | Média | Pendente de validação |
| PB-011 | CRUD de serviços e portfólio | Média | Pendente |
| PB-012 | Comunicação por email | Média | Pendente |
| PB-013 | Métricas e observabilidade | Baixa | Pendente |

## Próximas sprints propostas

### Sprint proposta 1 — Segurança e ambiente seguro

- Confirmar staging.
- Validar secrets e startup.
- Definir provider oficial.
- Executar migrations em banco descartável.
- Testar login e recuperação.

### Sprint proposta 2 — Pedidos e privacidade

- Corrigir associação por email.
- Testar anexos.
- Formalizar estados.
- Testar histórico e notas.

### Sprint proposta 3 — Qualidade de entrega

- Criar CI.
- E2E crítico.
- OpenAPI.
- Backup/restore.
- Acessibilidade básica.

## Definition of Ready

Uma história está pronta quando possui:

- ator e necessidade clara;
- requisitos associados;
- critérios de aceitação;
- dependências identificadas;
- dados de teste;
- risco e impacto conhecidos.

## Definition of Done

Uma história está concluída quando:

- implementação e revisão estão completas;
- testes relevantes passam;
- critérios de aceitação são demonstrados;
- documentação direta é atualizada;
- erros críticos conhecidos foram resolvidos;
- credenciais e dados reais não são adicionados ao repositório.

## Redmine

O Redmine deve conter gestão de trabalho e sprints. GitHub deve conter código, documentos, commits e pull requests.

Estrutura sugerida:

- Projeto: `Suporte-Trabalhos`.
- Tipos: História, Bug, Tarefa técnica, Ensaio.
- Categorias: Segurança, Auth, Pedidos, Catálogo, Infra, QA.
- Estados: Novo, Pronto, Em análise, Em desenvolvimento, Em teste, Concluído, Bloqueado.
- Prioridades: Crítica, Alta, Média, Baixa.
- Versões: sprints propostas ou releases futuras.

Não duplicar descrições completas de histórias no GitHub e no Redmine.
