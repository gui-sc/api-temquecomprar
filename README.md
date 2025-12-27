# 🛒 Tem que Comprar - Backend API

API RESTful para gerenciamento de estoque e lista de compras familiar. Construída com Node.js, TypeScript, Express e PostgreSQL.

## 📋 Índice

- [Requisitos](#requisitos)
- [Instalação](#instalação)
- [Configuração](#configuração)
- [Executando a Aplicação](#executando-a-aplicação)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Documentação da API](#documentação-da-api)
  - [Autenticação](#autenticação)
  - [Família](#família)
  - [Produtos](#produtos)
  - [Categorias](#categorias)
  - [Lista de Compras](#lista-de-compras)
  - [Notificações](#notificações)
- [Segurança](#segurança)
- [Tratamento de Erros](#tratamento-de-erros)

## 🔧 Requisitos

- Node.js >= 16.x
- PostgreSQL >= 13.x
- npm ou yarn

## 📦 Instalação

1. Clone o repositório:
```bash
git clone <url-do-repositorio>
cd backend-temquecomprar
```

2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente:
```bash
cp .env.example .env
```

4. Edite o arquivo `.env` com suas configurações.

## ⚙️ Configuração

### Variáveis de Ambiente

```env
NODE_ENV=development
PORT=3000

DB_HOST=localhost
DB_PORT=5432
DB_NAME=temquecomprar
DB_USER=postgres
DB_PASSWORD=postgres

JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this-in-production
JWT_REFRESH_EXPIRES_IN=30d

CORS_ORIGIN=http://localhost:3001

RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

INVITE_TOKEN_EXPIRY_HOURS=72
```

### Configuração do Banco de Dados

1. Crie o banco de dados:
```bash
psql -U postgres
CREATE DATABASE temquecomprar;
\q
```

2. Execute o script de schema:
```bash
psql -U postgres -d temquecomprar -f database/schema.sql
```

3. (Opcional) Execute o script de dados de exemplo:
```bash
psql -U postgres -d temquecomprar -f database/seed.sql
```

## 🚀 Executando a Aplicação

### Modo Desenvolvimento
```bash
npm run dev
```

### Modo Produção
```bash
npm run build
npm start
```

A API estará disponível em `http://localhost:3000`

### Health Check
```bash
curl http://localhost:3000/health
```

## 📁 Estrutura do Projeto

```
backend-temquecomprar/
├── src/
│   ├── config/          # Configurações (DB, env)
│   ├── controllers/     # Controllers das rotas
│   ├── middlewares/     # Middlewares (auth, validação, erros)
│   ├── models/          # Interfaces e tipos TypeScript
│   ├── routes/          # Definição de rotas
│   ├── services/        # Lógica de negócio e acesso a dados
│   ├── utils/           # Utilitários (bcrypt, jwt, errors)
│   ├── app.ts           # Configuração do Express
│   └── server.ts        # Inicialização do servidor
├── database/            # Scripts SQL
├── .env.example         # Exemplo de variáveis de ambiente
├── package.json
└── tsconfig.json
```

## 📚 Documentação da API

**Base URL:** `http://localhost:3000/api`

Todos os endpoints (exceto login, register e token) requerem autenticação via JWT no header:
```
Authorization: Bearer <token>
```

---

## 🔐 Autenticação

### POST /api/login

Autentica um usuário e retorna o token JWT.

**Headers:**
```
Content-Type: application/json
```

**Body:**
```json
{
  "email": "joao@email.com",
  "senha": "senha123"
}
```

**Resposta de Sucesso (200):**
```json
{
  "status": "success",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "usuario": {
      "id": 1,
      "email": "joao@email.com",
      "nome": "João Silva",
      "familiaId": 1
    }
  }
}
```

**Erros Possíveis:**
- `400` - Requisição inválida (email ou senha faltando)
- `401` - Credenciais inválidas
- `429` - Muitas tentativas de login (rate limit: 5 tentativas em 15 minutos)

---

### POST /api/register

Registra um novo usuário e cria ou entra em uma família.

**Headers:**
```
Content-Type: application/json
```

**Body (Criar nova família):**
```json
{
  "email": "maria@email.com",
  "senha": "senha123",
  "nome": "Maria Silva",
  "nomeFamilia": "Família Silva"
}
```

**Body (Entrar com convite):**
```json
{
  "email": "pedro@email.com",
  "senha": "senha123",
  "nome": "Pedro Silva",
  "conviteToken": "abc123def456..."
}
```

**Resposta de Sucesso (201):**
```json
{
  "status": "success",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "usuario": {
      "id": 2,
      "email": "maria@email.com",
      "nome": "Maria Silva",
      "familiaId": 1
    }
  }
}
```

**Erros Possíveis:**
- `400` - Dados inválidos ou convite expirado
- `409` - Email já cadastrado
- `429` - Muitas tentativas de registro (rate limit: 3 tentativas em 1 hora)

---

### POST /api/token

Renova o token JWT usando um refresh token.

**Headers:**
```
Content-Type: application/json
```

**Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Resposta de Sucesso (200):**
```json
{
  "status": "success",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Erros Possíveis:**
- `401` - Refresh token inválido ou expirado

---

## 👨‍👩‍👧‍👦 Família

### GET /api/familia

Retorna informações da família do usuário autenticado.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Resposta de Sucesso (200):**
```json
{
  "status": "success",
  "data": {
    "familia": {
      "id": 1,
      "nome": "Família Silva"
    },
    "membros": [
      {
        "id": 1,
        "nome": "João Silva",
        "email": "joao@email.com"
      },
      {
        "id": 2,
        "nome": "Maria Silva",
        "email": "maria@email.com"
      }
    ],
    "convitesPendentes": [
      {
        "token": "abc123def456...",
        "expiresAt": "2025-12-29T10:00:00.000Z",
        "createdAt": "2025-12-26T10:00:00.000Z"
      }
    ]
  }
}
```

**Erros Possíveis:**
- `401` - Token inválido ou expirado
- `404` - Família não encontrada

---

### POST /api/familia/convite

Gera um token de convite para novos membros.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Body:** (vazio)

**Resposta de Sucesso (201):**
```json
{
  "status": "success",
  "data": {
    "token": "abc123def456...",
    "expiresAt": "2025-12-29T10:00:00.000Z",
    "link": "http://localhost:3000/api/familia/entrar/abc123def456..."
  }
}
```

**Erros Possíveis:**
- `401` - Token inválido ou expirado

---

## 📦 Produtos

### GET /api/produtos

Lista todos os produtos da família.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Resposta de Sucesso (200):**
```json
{
  "status": "success",
  "data": [
    {
      "id": 1,
      "nome": "Arroz",
      "marca": "Tio João",
      "categoria": "Grãos",
      "quantidadeAtual": 3,
      "quantidadeMinima": 2,
      "familiaId": 1,
      "createdAt": "2025-12-26T10:00:00.000Z",
      "updatedAt": "2025-12-26T10:00:00.000Z"
    }
  ]
}
```

**Erros Possíveis:**
- `401` - Token inválido ou expirado

---

### GET /api/produtos/alerta

Lista produtos abaixo do nível mínimo.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Resposta de Sucesso (200):**
```json
{
  "status": "success",
  "data": [
    {
      "id": 2,
      "nome": "Feijão",
      "marca": "Camil",
      "categoria": "Grãos",
      "quantidadeAtual": 1,
      "quantidadeMinima": 2,
      "familiaId": 1,
      "createdAt": "2025-12-26T10:00:00.000Z",
      "updatedAt": "2025-12-26T10:00:00.000Z"
    }
  ]
}
```

**Erros Possíveis:**
- `401` - Token inválido ou expirado

---

### POST /api/produtos

Cria um novo produto.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Body:**
```json
{
  "nome": "Óleo de Soja",
  "marca": "Liza",
  "categoria": "Condimentos",
  "quantidadeAtual": 2,
  "quantidadeMinima": 1
}
```

**Resposta de Sucesso (201):**
```json
{
  "status": "success",
  "data": {
    "id": 7,
    "nome": "Óleo de Soja",
    "marca": "Liza",
    "categoria": "Condimentos",
    "quantidadeAtual": 2,
    "quantidadeMinima": 1,
    "familiaId": 1,
    "createdAt": "2025-12-26T10:00:00.000Z",
    "updatedAt": "2025-12-26T10:00:00.000Z"
  }
}
```

**Erros Possíveis:**
- `400` - Dados inválidos
- `401` - Token inválido ou expirado

---

### PUT /api/produtos/:id

Atualiza um produto existente.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Body (todos os campos são opcionais):**
```json
{
  "nome": "Óleo de Girassol",
  "marca": "Liza",
  "quantidadeAtual": 3
}
```

**Resposta de Sucesso (200):**
```json
{
  "status": "success",
  "data": {
    "id": 7,
    "nome": "Óleo de Girassol",
    "marca": "Liza",
    "categoria": "Condimentos",
    "quantidadeAtual": 3,
    "quantidadeMinima": 1,
    "familiaId": 1,
    "createdAt": "2025-12-26T10:00:00.000Z",
    "updatedAt": "2025-12-26T11:00:00.000Z"
  }
}
```

**Erros Possíveis:**
- `400` - Dados inválidos
- `401` - Token inválido ou expirado
- `403` - Produto não pertence à sua família
- `404` - Produto não encontrado

---

### DELETE /api/produtos/:id

Remove um produto.

**Headers:**
```
Authorization: Bearer <token>
```

**Resposta de Sucesso (200):**
```json
{
  "status": "success",
  "message": "Produto excluído com sucesso"
}
```

**Erros Possíveis:**
- `401` - Token inválido ou expirado
- `403` - Produto não pertence à sua família
- `404` - Produto não encontrado

---

## 🏷️ Categorias

### GET /api/categorias

Lista todas as categorias únicas da família.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Resposta de Sucesso (200):**
```json
{
  "status": "success",
  "data": [
    "Grãos",
    "Laticínios",
    "Bebidas",
    "Condimentos",
    "Massas"
  ]
}
```

**Erros Possíveis:**
- `401` - Token inválido ou expirado

---

## 🛒 Lista de Compras

### GET /api/compras

Lista todos os itens da lista de compras.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Resposta de Sucesso (200):**
```json
{
  "status": "success",
  "data": [
    {
      "id": 1,
      "produtoId": 2,
      "quantidade": 2,
      "adicionadoPor": 1,
      "comprado": false,
      "familiaId": 1,
      "createdAt": "2025-12-26T10:00:00.000Z",
      "updatedAt": "2025-12-26T10:00:00.000Z",
      "produtoNome": "Feijão",
      "produtoMarca": "Camil",
      "adicionadoPorNome": "João Silva"
    }
  ]
}
```

**Erros Possíveis:**
- `401` - Token inválido ou expirado

---

### POST /api/compras

Adiciona um item à lista de compras.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Body:**
```json
{
  "produtoId": 3,
  "quantidade": 2
}
```

**Resposta de Sucesso (201):**
```json
{
  "status": "success",
  "data": {
    "id": 4,
    "produtoId": 3,
    "quantidade": 2,
    "adicionadoPor": 1,
    "comprado": false,
    "familiaId": 1,
    "createdAt": "2025-12-26T10:00:00.000Z",
    "updatedAt": "2025-12-26T10:00:00.000Z"
  }
}
```

**Erros Possíveis:**
- `400` - Dados inválidos
- `401` - Token inválido ou expirado

---

### PATCH /api/compras/:id/comprado

Marca ou desmarca um item como comprado.

**Headers:**
```
Authorization: Bearer <token>
```

**Resposta de Sucesso (200):**
```json
{
  "status": "success",
  "data": {
    "id": 1,
    "produtoId": 2,
    "quantidade": 2,
    "adicionadoPor": 1,
    "comprado": true,
    "familiaId": 1,
    "createdAt": "2025-12-26T10:00:00.000Z",
    "updatedAt": "2025-12-26T11:00:00.000Z"
  }
}
```

**Erros Possíveis:**
- `401` - Token inválido ou expirado
- `403` - Item não pertence à sua família
- `404` - Item não encontrado

---

### DELETE /api/compras/:id

Remove um item da lista de compras.

**Headers:**
```
Authorization: Bearer <token>
```

**Resposta de Sucesso (200):**
```json
{
  "status": "success",
  "message": "Item removido com sucesso"
}
```

**Erros Possíveis:**
- `401` - Token inválido ou expirado
- `403` - Item não pertence à sua família
- `404` - Item não encontrado

---

## 🔔 Notificações

### POST /api/usuarios/token-push

Salva ou atualiza o token de notificação push do usuário.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Body:**
```json
{
  "pushToken": "ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]"
}
```

**Resposta de Sucesso (200):**
```json
{
  "status": "success",
  "message": "Push token atualizado com sucesso"
}
```

**Erros Possíveis:**
- `400` - Push token inválido
- `401` - Token inválido ou expirado

---

## 🔒 Segurança

### Medidas Implementadas

1. **Autenticação JWT**: Tokens de acesso e refresh tokens
2. **Bcrypt**: Senhas criptografadas com salt de 10 rounds
3. **Rate Limiting**: 
   - Login: 5 tentativas em 15 minutos
   - Registro: 3 tentativas em 1 hora
   - Geral: 100 requisições em 15 minutos
4. **CORS**: Configurado para aceitar apenas origens específicas
5. **Helmet**: Headers de segurança HTTP
6. **Validação**: Zod para validação de payloads
7. **Isolamento de Dados**: Validação de familiaId em todas as operações

### Boas Práticas

- Nunca compartilhe o `.env` em produção
- Use HTTPS em produção
- Configure `CORS_ORIGIN` para o domínio do front-end
- Altere `JWT_SECRET` e `JWT_REFRESH_SECRET` para valores seguros
- Mantenha o PostgreSQL atualizado
- Use conexões SSL com o banco de dados em produção

---

## ❌ Tratamento de Erros

Todas as respostas de erro seguem o padrão:

```json
{
  "status": "error",
  "message": "Descrição do erro"
}
```

### Códigos de Status HTTP

- `200` - Sucesso
- `201` - Recurso criado
- `400` - Requisição inválida
- `401` - Não autenticado
- `403` - Sem permissão
- `404` - Recurso não encontrado
- `409` - Conflito (ex: email já existe)
- `429` - Muitas requisições (rate limit)
- `500` - Erro interno do servidor

---

## 📝 Exemplos de Uso com cURL

### Login
```bash
curl -X POST http://localhost:3000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"joao@email.com","senha":"senha123"}'
```

### Criar Produto
```bash
curl -X POST http://localhost:3000/api/produtos \
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \
  -H "Content-Type: application/json" \
  -d '{"nome":"Café","marca":"Pilão","categoria":"Bebidas","quantidadeAtual":2,"quantidadeMinima":1}'
```

### Listar Produtos
```bash
curl -X GET http://localhost:3000/api/produtos \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

### Adicionar à Lista de Compras
```bash
curl -X POST http://localhost:3000/api/compras \
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \
  -H "Content-Type: application/json" \
  -d '{"produtoId":1,"quantidade":2}'
```

---

## 🧪 Testes

Para testar a aplicação com dados de exemplo:

1. Execute o script de seed:
```bash
psql -U postgres -d temquecomprar -f database/seed.sql
```

2. Use as credenciais de teste:
   - Email: `joao@email.com`
   - Senha: `senha123`

---

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/MinhaFeature`)
3. Commit suas mudanças (`git commit -m 'Adiciona MinhaFeature'`)
4. Push para a branch (`git push origin feature/MinhaFeature`)
5. Abra um Pull Request

---

## 📄 Licença

Este projeto está sob a licença ISC.

---

## 👥 Autores

Desenvolvido para o app "Tem que Comprar" - Sistema de gerenciamento de estoque e lista de compras familiar.
