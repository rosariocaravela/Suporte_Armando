# Suporte-Trabalhos — Plataforma Full-Stack (TypeScript + MySQL)

Plataforma de serviços tecnológicos, desenvolvimento de software, análise de dados e assistência informática, convertida para uma arquitetura completa em **TypeScript + React + Express + MySQL**.

## Arquitetura

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4 (`src/`)
- **Backend API:** Express 5 em TypeScript (`server/`)
- **Base de Dados:** MySQL 8 (`database/schema.sql`, ligação via `mysql2/promise`)
- **Tipos Partilhados:** `shared/types.ts`

## Funcionalidades Principais

1. **Catálogo & Preços Dinâmicos (MySQL):** Serviços, projetos do portfólio e tabela de preços carregados diretamente da base de dados.
2. **Autenticação Real (JWT + bcrypt):** Registo de clientes, início de sessão e associação automática de pedidos anteriores pelo email.
3. **Pedidos de Serviço com Anexos:** Submissão de pedidos e contactos com upload de ficheiros (`PDF`, `JPG`, `PNG` até 5 MB) guardados em `uploads/`.
4. **Área do Cliente & Painel Administrativo:**
   - Acompanhamento visual por etapas (`Registado` → `Em análise` → `Proposta` → `Aprovado` → `Concluído`)
   - Conversação por pedido com histórico e timestamps
   - Envio de propostas em EUR com referência à tabela interna
   - Aprovação ou pedido de revisão de proposta pelo cliente
   - Gestão da tabela de preços pelo administrador (CRUD em MySQL)
   - Notificações sincronizadas na base de dados
5. **Portfólio Interativo ligado ao MySQL:** Aplicações *Papelaria+*, *Dia a Dia* e *Florir* com persistência real e reposição de dados iniciais.

## Contas de Teste pré-carregadas

- **Cliente:** `cliente@suporte-trabalhos.pt` / `Cliente123!`
- **Administrador:** `admin@suporte-trabalhos.pt` / `Admin123!`

## Comandos

```bash
# 1. Configurar variáveis de ambiente (.env)
cp .env.example .env

# 2. Inicializar o schema e dados na base de dados MySQL
npm run db:init

# 3. Executar API TypeScript + Frontend Vite em desenvolvimento
npm run dev

# 4. Compilar para produção (TypeScript + Vite)
npm run build
npm start
```
