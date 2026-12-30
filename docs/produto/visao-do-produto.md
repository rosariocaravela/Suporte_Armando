# Visão do Produto — Suporte-Trabalhos

## Contextualização

O Suporte-Trabalhos é uma plataforma web para apresentação de serviços tecnológicos, consulta de preços e solicitação de assistência ou desenvolvimento. A implementação actual combina React no frontend, Express no backend e MySQL para persistência.

## Problema

Visitantes precisam de encontrar serviços e enviar solicitações sem depender exclusivamente de contactos informais. Administradores precisam de receber, consultar e acompanhar pedidos em fluxo centralizado.

## Necessidade

- Dar a visitantes informações sobre serviços, preços e trabalho realizado.
- Permitir enviar pedidos ou perguntas com dados de contacto e anexos.
- Permitir ao administrador consultar pedidos, clientes, estados e notas.
- Organizar a comunicação e o acompanhamento operacional.

## Objetivo geral

Disponibilizar uma plataforma digital rastreável para apresentação de serviços e gestão administrativa de solicitações.

## Objetivos específicos

1. Publicar catálogo, portfólio e preços.
2. Receber solicitações públicas sem exigência de conta.
3. Permitir a autenticacao e autorização de administradores.
4. Centralizar pedidos, estados, notas e anexos.
5. Apresentar notificações administrativas e dados de clientes.
6. Proteger dados privados e operações administrativas.

## Público-alvo

- Pessoas e organizações que procuram desenvolvimento de software.
- Clientes que necessitam de assistência informática.
- Organizacões interessadas em análise de dados ou serviços digitais.
- Administradores responsáveis pelo atendimento.

## Utilizadores confirmados no modelo

| Ator | Evidência | Responsabilidades |
|---|---|---|
| Visitante | Formulários públicos e catálogo | Consultar conteúdos e enviar pedidos ou contactos. |
| Administrador | Papel `admin`, endpoints protegidos e painel | Gerir pedidos, clientes, preços e perfil administrativo. |
| Cliente | Papel `client` e tabela de utilizadores | Conceito previsto no modelo; nenhuma área administrativa está actualmente disponível para este perfil. |
| Serviços externos | Supabase, SMTP e MySQL | Autenticação, email e persistência, conforme configuração. |

## Benefícios

- Centralização de pedidos.
- Melhor rastreabilidade do atendimento.
- Catálogo e preços disponíveis antes do contacto.
- Evidência de comunicação e histórico de estados.
- Base técnica para evolução do produto.

## Limites confirmados

- Não existe registo público administrativo.
- Não existe uma área funcional confirmada para clientes autenticados além do perfil conceptual.
- Demos são dados separados e não representam clientes reais.
- Não foi confirmada integração com pagamento.
- Não foi confirmada integração operacional com WhatsApp.
- Não foi confirmado envio automático de email além do fluxo de email de verificação/recuperação implementável pelo provider.

## Funcionalidades principais

| Funcionalidade | Estado |
|---|---|
| Catálogo de serviços | Implementado; persistência não verificada em runtime |
| Portfólio e detalhes | Implementado no frontend |
| Preços públicos | Implementado no backend; requer validação integrada |
| Solicitação pública | Implementada; testes básicos não cobrem persistência MySQL |
| Anexos | Implementados com validação de assinatura |
| Login administrativo | Implementado em providers legados/Supabase |
| Recuperação de palavra-passe | Implementada no fluxo Supabase; legada pendente |
| Gestão de pedidos | Implementada no backend e UI administrativa |
| Estados e histórico | Implementados no esquema e serviço |
| Notas internas | Implementadas |
| Gestão de clientes | Implementada como consulta |
| Gestão de preços | Implementada em operações administrativas |
| Demos interativas | Implementadas como dados públicos de demonstração |

## Pressupostos

- MySQL é a persistência oficial.
- Supabase é um provider opcional ou alvo de transição, não uma segunda base de dados confirmada.
- Apenas administradores podem ver pedidos, anexos e dados internos.
- Pedidos públicos não exigem cadastro.
- Demos não usam dados reais de clientes.

## Restrições

- Variáveis sensíveis não podem ser versionadas.
- Anexos não podem ultrapassar 5 MB.
- Apenas PDF, JPG e PNG são aceitos.
- API e frontend podem ser implantados separadamente ou juntos.
- Rate limiting actual é em memória e não é adequado a várias instâncias sem armazenamento partilhado.

## Questões pendentes

1. Qual é o fluxo aprovado para propostas, aprovação e execução por parte do cliente?
2. Clientes autenticados devem consultar pedidos próprios?
3. Qual é a política de retenção dos anexos?
4. Qual provider de autenticação será usado em produção?
5. Quais emails devem ser enviados e por qual fornecedor?
6. Quem pode gerir serviços e projectos, além de preços?
7. Quais métricas operacionais devem existir no dashboard?
