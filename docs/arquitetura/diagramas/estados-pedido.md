# Estados do Pedido

## Objetivo

Documentar o conjunto de estados existentes no contrato partilhado e no enum da base.

```mermaid
stateDiagram-v2
    [*] --> pendente
    pendente --> em_analise
    em_analise --> em_atendimento
    em_atendimento --> aguardando_cliente
    aguardando_cliente --> em_atendimento
    em_atendimento --> concluido
    pendente --> cancelado
    em_analise --> cancelado
    em_atendimento --> cancelado
    aguardando_cliente --> cancelado
    concluido --> [*]
    cancelado --> [*]
```

## Observação

O modelo permite estados no enum, mas não contém regras formais de transição no backend. As transições acima são uma proposta; devem ser aprovadas pelo responsável do produto antes de serem implementadas como validação do servidor.
