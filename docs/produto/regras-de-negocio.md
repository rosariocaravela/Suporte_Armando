# Regras de Negocio — Suporte-Trabalhos

## Regras confirmadas

### Pedidos

- Um pedido público recebe um código único.
- Um pedido pode estar apenas nos estados: `pendente`, `em_analise`, `em_atendimento`, `aguardando_cliente`, `concluido` ou `cancelado`.
- Alterações de estado são registadas em histórico.
- Notas internas são identificadas como conteúdo privado.
- Apenas administradores podem listar pedidos, anexos, notas internas e alterar estados.
- Pedidos novos podem incluir um orçamento estimado em MZN.
- A categoria é `digital`, `assistencia` ou `dados`.
- Pedidos públicos têm limite de frequência em memória.

### Anexos

- O tamanho máximo é 5 MB.
- Os tipos permitidos são PDF, JPG e PNG.
- A validação considera também a assinatura inicial do conteúdo.

### Utilizadores

- Existem papéis `client` e `admin`.
- O registo público administrativo não existe.
- Operações de perfil estão reservadas a administradores no estado actual.
- Supabase exige email confirmado para sessão no backend.
- Requisições administrativas revalidam o perfil MySQL como administrador.

### Catálogo e preços

- Serviços possuem categoria e ordem de apresentação.
- Preços podem ser públicos ou internos.
- O endpoint administrativo interno exige autenticação e papel `admin`.
- Preços possuem área, grupo público, valor opcional, qualificador, unidade e visibilidade.

### Demos

- Demos usam tabelas separadas das entidades reais.
- Operações públicas de alteração possuem rate limiting.
- Reset altera apenas dados demonstrativos.

## Regras pendentes de validação

1. Transições permitidas entre estados.
2. Quando uma proposta é criada e como é representada.
3. Quem pode aprovar ou cancelar pedidos.
4. Validade de uma proposta.
5. Prazo de atendimento ou SLA.
6. Política de associação de pedidos por email.
7. Exclusão, retenção e portabilidade de dados pessoais.
8. Permissões futuras para utilizadores `client`.
9. Conversão de orçamento e unidades monetárias.
10. Regras de aprovação para edicão de serviços e portfólio.
