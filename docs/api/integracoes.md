# Integrações — Suporte-Trabalhos

## MySQL

- Tecnologia oficial de persistência observada.
- Ligação por `mysql2/promise`.
- Configurada por `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` e `DB_NAME`.
- Estado operacional não confirmado nesta auditoria.

## Supabase Auth

- Provider opcional selecionado por `AUTH_PROVIDER=supabase`.
- A sessão Supabase é validada no backend.
- O perfil deve existir no MySQL e estar associado à identidade Supabase.
- A criação automática de perfil não é esperada.
- Apenas utilizadores com perfil administrativo podem aceder ao painel.

## Supabase Storage

- Utilitário frontend existente.
- Não foi confirmado um fluxo operacional obrigatório.
- Os anexos reais continuam gravados em `uploads/` pela implementação Express observada.

## SMTP/Nodemailer

- Configurado no backend para email de verificação e recuperação.
- Produção exige host e remetente.
- Em desenvolvimento, o link pode ser escrito em logs.
- Não foi confirmado um sistema de templates nem envio de mudanças de estado.

## CORS

- Origem configurada por `CORS_ORIGIN`.
- Múltiplas origens são separadas por vírgula.

## Integrações não confirmadas

- WhatsApp.
- Pagamento.
- Integração CRM.
- Analytics.
- Monitorização.
- CI/CD.
- Backup externo automático.
