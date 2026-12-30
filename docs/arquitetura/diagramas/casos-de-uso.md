# Casos de Uso

## Objetivo

Representar os atores e funcionalidades confirmadas ou previstas.

```mermaid
flowchart LR
    Visitante -->|Consulta| Catalogo[Catálogo, portfólio e preços]
    Visitante -->|Submete| Pedido[Pedido ou contacto]
    Visitante -->|Utiliza| Demo[Demonstrações]
    Admin[Administrador] -->|Autentica| Auth[Login administrativo]
    Admin -->|Consulta e gere| Gestao[Pedidos e clientes]
    Admin -->|Atualiza| Precos[Preços]
    Admin -->|Consulta| Anexos[Anexos]
    Admin -->|Adiciona| Notas[Notas internas]
    Admin -->|Recebe| Notificacoes[Notificações]
    Cliente[Cliente] -.pendente de validação.-> Conta[Consulta da própria área]
```

## Relação com requisitos

- RF-001 a RF-005: visitante.
- RF-006 a RF-014: administrador.
- RF-015 e RF-016: demonstrações públicas.
- RF-017: cliente previsto, ainda não confirmado como funcionalidade operacional.
