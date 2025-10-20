# URL Shortener API

[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10-red.svg)](https://nestjs.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue.svg)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED.svg)](https://www.docker.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

API RESTful para encurtamento de URLs com autenticação JWT, desenvolvida com NestJS, TypeScript e PostgreSQL. O projeto segue princípios de Clean Code e foi arquitetado pensando em escalabilidade e manutenibilidade.

## Índice

- [Funcionalidades](#funcionalidades)
- [Arquitetura](#arquitetura)
- [Tecnologias](#tecnologias)
- [Pré-requisitos](#pré-requisitos)
- [Instalação e Execução](#instalação-e-execução)
- [Documentação da API](#documentação-da-api)
- [Endpoints](#endpoints)
- [Exemplos de Uso](#exemplos-de-uso)
- [Testes](#testes)
- [Escalabilidade](#escalabilidade)
- [Segurança](#segurança)
- [Deploy](#deploy)
- [Monitoramento](#monitoramento)
- [Contribuição](#contribuição)

## Funcionalidades

### Principais Recursos

- **Autenticação JWT**: Sistema completo de cadastro e login de usuários
- **Encurtamento de URLs**: Geração automática de slugs únicos de 6 caracteres
- **Aliases Customizados**: Usuários autenticados podem criar links personalizados (3-30 caracteres)
- **Contagem de Acessos**: Rastreamento detalhado de cliques em cada URL encurtada
- **Soft Delete**: Exclusão lógica com preservação de dados históricos
- **Documentação Swagger**: API completamente documentada e interativa
- **Testes Abrangentes**: Cobertura de testes unitários e end-to-end
- **Docker Ready**: Containerização completa para desenvolvimento e produção
- **Health Checks**: Monitoramento de saúde da aplicação
- **Validações Robustas**: Validação completa de entrada de dados

### Regras de Negócio

- **Slugs Automáticos**: 6 caracteres exatos, case-sensitive, alfanuméricos
- **Aliases Customizados**: 3-30 caracteres, apenas `[a-z0-9-_]`, case-insensitive
- **URLs Válidas**: Validação de formato e esquema (http/https)
- **Unicidade**: Aliases únicos, sem colisão com slugs gerados
- **Timestamps**: `createdAt` e `updatedAt` automáticos
- **Soft Delete**: Campo `deletedAt` para exclusão lógica

## Arquitetura

### Diagrama de Arquitetura

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Client App    │    │   Load Balancer │    │   API Gateway   │
│   (Frontend)    │◄──►│   (Nginx/HAProxy)│◄──►│   (Kong/AWS)    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                                        │
                                                        ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Redis Cache   │◄──►│  NestJS API     │◄──►│   PostgreSQL    │
│   (Sessions)    │    │  (Application)  │    │   (Database)    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                                ▼
                       ┌─────────────────┐
                       │   Monitoring    │
                       │ (Prometheus +   │
                       │   Grafana)      │
                       └─────────────────┘
```

### Estrutura de Camadas

```
src/
├── auth/                 # Autenticação e autorização
│   ├── dto/             # Data Transfer Objects
│   ├── guards/          # Guards de autenticação
│   ├── strategies/      # Estratégias JWT
│   └── *.service.ts     # Lógica de negócio
├── users/               # Gerenciamento de usuários
│   ├── entities/        # Entidades TypeORM
│   └── *.service.ts     # Serviços de usuário
├── short-urls/          # Encurtamento de URLs
│   ├── dto/             # DTOs de validação
│   ├── entities/        # Entidade ShortUrl
│   ├── utils/           # Utilitários (geração de slug)
│   └── *.service.ts     # Lógica de encurtamento
├── health/              # Health checks
└── main.ts              # Ponto de entrada
```

### Componentes Principais

1. **API Layer**: Controllers e DTOs para validação de entrada
2. **Business Layer**: Services com lógica de negócio pura
3. **Data Layer**: Entities e Repositories com TypeORM
4. **Auth Layer**: JWT Strategy e Guards para autenticação
5. **Utils Layer**: Utilitários para geração de slugs e validações

## Tecnologias

### Stack Principal

- **Backend**: Node.js 18+, NestJS 10, TypeScript 5.0
- **Database**: PostgreSQL 15
- **ORM**: TypeORM com migrations automáticas
- **Authentication**: JWT, Passport.js
- **Validation**: Class Validator, Class Transformer
- **Documentation**: Swagger/OpenAPI 3.0
- **Testing**: Jest, Supertest
- **Containerization**: Docker, Docker Compose

### Ferramentas de Desenvolvimento

- **Code Quality**: ESLint, Prettier
- **Git Hooks**: Husky, lint-staged
- **CI/CD**: GitHub Actions
- **Infrastructure**: Terraform, Kubernetes
- **Monitoring**: Prometheus, Grafana

## Pré-requisitos

### Sistema Operacional

- **Windows**: Windows 10/11 com WSL2 (recomendado)
- **macOS**: macOS 10.15+
- **Linux**: Ubuntu 20.04+ ou equivalente

### Software Necessário

- **Node.js**: 18.0.0 ou superior
- **Docker**: 20.10.0 ou superior
- **Docker Compose**: 2.0.0 ou superior
- **Git**: 2.30.0 ou superior
- **npm**: 8.0.0 ou superior

### Verificação de Pré-requisitos

```bash
# Verificar versões
node --version    # v18.0.0+
npm --version     # 8.0.0+
docker --version  # 20.10.0+
docker-compose --version  # 2.0.0+
git --version     # 2.30.0+
```

## Instalação e Execução

### 1. Clone do Repositório

```bash
# Clone o repositório
git clone <repository-url>
cd url-shortener-api

# Verifique se está na branch correta
git branch
```

### 2. Configuração do Ambiente

```bash
# Copie o arquivo de exemplo
cp env.example .env

# Edite as variáveis de ambiente
nano .env  # ou code .env
```

**Variáveis de Ambiente Essenciais:**

```env
# Database
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=postgres
DATABASE_NAME=url_shortener

# JWT
JWT_SECRET=your-super-secure-jwt-secret-key-here
JWT_EXPIRES_IN=24h

# Application
NODE_ENV=development
PORT=3000
BASE_URL=http://localhost:3000
```

### 3. Execução com Docker (Recomendado)

#### Ambiente de Produção

```bash
# Iniciar em modo produção
docker-compose up --build

# Executar em background
docker-compose up -d --build

# Ver logs
docker-compose logs -f

# Parar serviços
docker-compose down
```

### 4. Execução Local (Desenvolvimento)

```bash
# Instalar dependências
npm install

# Executar em modo desenvolvimento
npm run start:dev

# Executar em modo produção
npm run start:prod

# Executar com debug
npm run start:debug
```

### 5. Verificação da Instalação

```bash
# Health check
curl http://localhost:3000/health

# Documentação Swagger
# Acesse: http://localhost:3000/docs
```

## Documentação da API

### Acesso à Documentação

Após iniciar a aplicação, acesse:

- **Swagger UI**: http://localhost:3000/docs
- **JSON Schema**: http://localhost:3000/docs-json
- **Health Check**: http://localhost:3000/health

### Recursos da Documentação

- **Endpoints Interativos**: Teste diretamente na interface
- **Schemas de Dados**: Modelos de request/response
- **Autenticação**: Configuração de JWT tokens
- **Exemplos**: Casos de uso práticos
- **Códigos de Status**: Documentação completa de respostas

## Endpoints

### Autenticação

| Método | Endpoint | Descrição | Autenticação | Body |
|--------|----------|-----------|--------------|------|
| POST | `/auth/register` | Registrar novo usuário | Não | `{email, password}` |
| POST | `/auth/login` | Login do usuário | Não | `{email, password}` |

### URLs Encurtadas

| Método | Endpoint | Descrição | Autenticação | Body |
|--------|----------|-----------|--------------|------|
| POST | `/shorten` | Criar URL encurtada | Sim | `{originalUrl, customAlias?}` |
| GET | `/my-urls` | Listar URLs do usuário | Sim | - |
| PUT | `/my-urls/:id` | Atualizar URL | Sim | `{originalUrl, customAlias?}` |
| DELETE | `/my-urls/:id` | Excluir URL (soft delete) | Sim | - |
| GET | `/:slug` | Redirecionar para URL original | Não | - |

### Sistema

| Método | Endpoint | Descrição | Autenticação |
|--------|----------|-----------|--------------|
| GET | `/health` | Health check da aplicação | Não |

## Exemplos de Uso

### 1. Registrar Usuário

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "usuario@exemplo.com",
    "password": "senha123"
  }'
```

**Resposta:**
```json
{
  "message": "Usuário registrado com sucesso",
  "user": {
    "id": 1,
    "email": "usuario@exemplo.com",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### 2. Login

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "usuario@exemplo.com",
    "password": "senha123"
  }'
```

**Resposta:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "usuario@exemplo.com"
  }
}
```

### 3. Criar URL Encurtada (Slug Automático)

```bash
curl -X POST http://localhost:3000/shorten \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_JWT_TOKEN" \
  -d '{
    "originalUrl": "https://www.google.com/search?q=exemplo"
  }'
```

**Resposta:**
```json
{
  "id": 1,
  "originalUrl": "https://www.google.com/search?q=exemplo",
  "shortUrl": "http://localhost:3000/AbC123",
  "slug": "AbC123",
  "accessCount": 0,
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

### 4. Criar URL com Alias Customizado

```bash
curl -X POST http://localhost:3000/shorten \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_JWT_TOKEN" \
  -d '{
    "originalUrl": "https://www.google.com/search?q=exemplo",
    "customAlias": "meu-link"
  }'
```

**Resposta:**
```json
{
  "id": 2,
  "originalUrl": "https://www.google.com/search?q=exemplo",
  "shortUrl": "http://localhost:3000/meu-link",
  "slug": "meu-link",
  "accessCount": 0,
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

### 5. Listar URLs do Usuário

```bash
curl -X GET http://localhost:3000/my-urls \
  -H "Authorization: Bearer SEU_JWT_TOKEN"
```

**Resposta:**
```json
[
  {
    "id": 1,
    "originalUrl": "https://www.google.com/search?q=exemplo",
    "shortUrl": "http://localhost:3000/AbC123",
    "slug": "AbC123",
    "accessCount": 5,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
]
```

### 6. Atualizar URL

```bash
curl -X PUT http://localhost:3000/my-urls/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_JWT_TOKEN" \
  -d '{
    "originalUrl": "https://www.novosite.com"
  }'
```

### 7. Excluir URL (Soft Delete)

```bash
curl -X DELETE http://localhost:3000/my-urls/1 \
  -H "Authorization: Bearer SEU_JWT_TOKEN"
```

### 8. Redirecionamento

```bash
# Acesse diretamente no navegador ou via curl
curl -I http://localhost:3000/AbC123

# Resposta: HTTP/1.1 302 Found
# Location: https://www.google.com/search?q=exemplo
```

## Testes

### Executar Testes

```bash
# Testes unitários
npm run test

# Testes com cobertura
npm run test:cov

# Testes E2E
npm run test:e2e

# Testes em modo watch
npm run test:watch

# Testes específicos
npm run test -- --testNamePattern="AuthService"
```

### Cobertura de Testes

```bash
# Gerar relatório de cobertura
npm run test:cov

# Abrir relatório no navegador
npm run test:cov:open
```

### Estrutura de Testes

```
test/
├── app.e2e-spec.ts           # Testes E2E principais
src/
├── auth/
│   └── auth.service.spec.ts  # Testes do AuthService
├── short-urls/
│   ├── short-urls.service.spec.ts
│   └── utils/
│       └── slug-generator.util.spec.ts
```

### Cenários de Teste

- **Autenticação**: Registro, login, validação de JWT
- **Encurtamento**: Criação, validação, unicidade
- **Aliases**: Validação de formato, unicidade
- **Redirecionamento**: Contagem de acessos, URLs inválidas
- **CRUD**: Listagem, atualização, exclusão lógica
- **Validações**: URLs inválidas, campos obrigatórios

## Escalabilidade

### Visão Geral da Escalabilidade

O sistema de encurtamento de URLs foi projetado para escalar de **milhares** para **milhões** de URLs e **bilhões** de redirecionamentos. A arquitetura suporta crescimento tanto horizontal (mais servidores) quanto vertical (servidores mais potentes).

### Cenários de Escala

#### **Fase 1: Inicial (0-100K URLs)**
- **1 servidor** de aplicação
- **1 banco PostgreSQL** standalone
- **Redis** para cache de sessões
- **~1K requests/segundo**

#### **Fase 2: Crescimento (100K-10M URLs)**
- **3-5 servidores** de aplicação
- **Load balancer** (Nginx/HAProxy)
- **PostgreSQL** com read replicas
- **Redis Cluster** para cache
- **~10K requests/segundo**

#### **Fase 3: Alta Demanda (10M+ URLs)**
- **Microserviços** separados
- **Database sharding**
- **CDN global**
- **Message queues**
- **~100K+ requests/segundo**

---

### Escalabilidade Horizontal

#### 1. **Load Balancing e Distribuição de Carga**

##### **Nginx Load Balancer**
```nginx
# nginx.conf
upstream api_cluster {
    least_conn;  # Balanceamento por menor conexão
    server api-1:3000 weight=3 max_fails=3 fail_timeout=30s;
    server api-2:3000 weight=3 max_fails=3 fail_timeout=30s;
    server api-3:3000 weight=2 max_fails=3 fail_timeout=30s;
    keepalive 32;
}

server {
    listen 80;
    location / {
        proxy_pass http://api_cluster;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_connect_timeout 5s;
        proxy_send_timeout 10s;
        proxy_read_timeout 10s;
    }
}
```

##### **HAProxy Configuration**
```haproxy
# haproxy.cfg
global
    maxconn 4096

defaults
    mode http
    timeout connect 5000ms
    timeout client 50000ms
    timeout server 50000ms

frontend http_front
    bind *:80
    default_backend api_servers

backend api_servers
    balance roundrobin
    option httpchk GET /health
    server api1 api-1:3000 check
    server api2 api-2:3000 check
    server api3 api-3:3000 check
```

#### 2. **Arquitetura de Microserviços**

##### **Separação por Domínio**
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   API Gateway   │    │   Auth Service  │    │  Shorten Service│
│   (Kong/Istio)  │◄──►│   (JWT/OAuth)   │◄──►│  (URL Creation) │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│  Redirect Service│    │ Analytics Service│    │  User Service   │
│  (URL Redirect) │    │  (Metrics/Logs) │    │  (User Mgmt)    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

##### **Serviços Específicos**
- **Auth Service**: Autenticação, autorização, JWT
- **Shorten Service**: Criação de URLs, validação, aliases
- **Redirect Service**: Redirecionamento, contagem de acessos
- **Analytics Service**: Métricas, relatórios, dashboards
- **User Service**: Gerenciamento de usuários, perfis
- **Notification Service**: Webhooks, emails, alertas

#### 3. **API Gateway e Service Mesh**

##### **Kong API Gateway**
```yaml
# kong.yml
services:
  - name: auth-service
    url: http://auth-service:3000
    plugins:
      - name: rate-limiting
        config:
          minute: 100
          hour: 1000
      - name: jwt
        config:
          secret_is_base64: false

  - name: shorten-service
    url: http://shorten-service:3000
    plugins:
      - name: rate-limiting
        config:
          minute: 50
          hour: 500
      - name: request-size-limiting
        config:
          allowed_payload_size: 1024

routes:
  - name: auth-routes
    service: auth-service
    paths:
      - /auth
  - name: shorten-routes
    service: shorten-service
    paths:
      - /shorten
      - /my-urls
```

##### **Istio Service Mesh**
```yaml
# istio-gateway.yaml
apiVersion: networking.istio.io/v1alpha3
kind: Gateway
metadata:
  name: url-shortener-gateway
spec:
  selector:
    istio: ingressgateway
  servers:
  - port:
      number: 80
      name: http
      protocol: HTTP
    hosts:
    - api.urlshortener.com
---
apiVersion: networking.istio.io/v1alpha3
kind: VirtualService
metadata:
  name: url-shortener-vs
spec:
  hosts:
  - api.urlshortener.com
  gateways:
  - url-shortener-gateway
  http:
  - match:
    - uri:
        prefix: /auth
    route:
    - destination:
        host: auth-service
        port:
          number: 3000
  - match:
    - uri:
        prefix: /shorten
    route:
    - destination:
        host: shorten-service
        port:
          number: 3000
```

#### 4. **Database Sharding e Particionamento**

##### **Sharding por Usuário**
```sql
-- Shard 1: Usuários 1-1000000
CREATE TABLE short_urls_shard_1 (
    id BIGSERIAL PRIMARY KEY,
    user_id INTEGER CHECK (user_id BETWEEN 1 AND 1000000),
    slug VARCHAR(30) NOT NULL,
    original_url TEXT NOT NULL,
    access_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    deleted_at TIMESTAMP NULL,
    UNIQUE(slug)
) PARTITION BY HASH(user_id);

-- Shard 2: Usuários 1000001-2000000
CREATE TABLE short_urls_shard_2 (
    id BIGSERIAL PRIMARY KEY,
    user_id INTEGER CHECK (user_id BETWEEN 1000001 AND 2000000),
    slug VARCHAR(30) NOT NULL,
    original_url TEXT NOT NULL,
    access_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    deleted_at TIMESTAMP NULL,
    UNIQUE(slug)
) PARTITION BY HASH(user_id);
```

##### **Sharding por Slug (Consistent Hashing)**
```typescript
// Shard resolver baseado em hash do slug
class ShardResolver {
  private shards: string[] = [
    'shard_1', 'shard_2', 'shard_3', 'shard_4'
  ];

  getShard(slug: string): string {
    const hash = this.hashFunction(slug);
    const shardIndex = hash % this.shards.length;
    return this.shards[shardIndex];
  }

  private hashFunction(slug: string): number {
    let hash = 0;
    for (let i = 0; i < slug.length; i++) {
      const char = slug.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }
}
```

##### **Read Replicas e Write Splitting**
```typescript
// Database connection manager
class DatabaseManager {
  private writeConnection: Connection;
  private readConnections: Connection[];

  async write(query: string, params: any[]): Promise<any> {
    return this.writeConnection.query(query, params);
  }

  async read(query: string, params: any[]): Promise<any> {
    const replica = this.getRandomReadReplica();
    return replica.query(query, params);
  }

  private getRandomReadReplica(): Connection {
    const index = Math.floor(Math.random() * this.readConnections.length);
    return this.readConnections[index];
  }
}
```

#### 5. **CDN e Cache Distribuído**

##### **CloudFlare Configuration**
```javascript
// CloudFlare Workers para redirecionamento
addEventListener('fetch', event => {
  event.respondWith(handleRequest(event.request))
})

async function handleRequest(request) {
  const url = new URL(request.url)
  const slug = url.pathname.substring(1)
  
  // Cache no edge por 1 hora
  const cache = caches.default
  const cacheKey = new Request(`https://api.urlshortener.com/${slug}`)
  
  let response = await cache.match(cacheKey)
  
  if (!response) {
    response = await fetch(`https://api.urlshortener.com/${slug}`)
    if (response.ok) {
      response = new Response(response.body, {
        status: response.status,
        headers: {
          ...response.headers,
          'Cache-Control': 'public, max-age=3600'
        }
      })
      event.waitUntil(cache.put(cacheKey, response.clone()))
    }
  }
  
  return response
}
```

##### **Redis Cluster para Cache**
```yaml
# redis-cluster.yml
version: '3.8'
services:
  redis-node-1:
    image: redis:7-alpine
    command: redis-server --cluster-enabled yes --cluster-config-file nodes.conf --cluster-node-timeout 5000 --appendonly yes --port 7001
    ports:
      - "7001:7001"
    volumes:
      - redis-data-1:/data

  redis-node-2:
    image: redis:7-alpine
    command: redis-server --cluster-enabled yes --cluster-config-file nodes.conf --cluster-node-timeout 5000 --appendonly yes --port 7002
    ports:
      - "7002:7002"
    volumes:
      - redis-data-2:/data

  redis-node-3:
    image: redis:7-alpine
    command: redis-server --cluster-enabled yes --cluster-config-file nodes.conf --cluster-node-timeout 5000 --appendonly yes --port 7003
    ports:
      - "7003:7003"
    volumes:
      - redis-data-3:/data
```

---

### Escalabilidade Vertical

#### 1. **Database Optimization**

##### **Índices Otimizados**
```sql
-- Índices para queries frequentes
CREATE INDEX CONCURRENTLY idx_short_urls_slug_hash ON short_urls USING hash(slug);
CREATE INDEX CONCURRENTLY idx_short_urls_user_id_created ON short_urls(user_id, created_at DESC);
CREATE INDEX CONCURRENTLY idx_short_urls_access_count ON short_urls(access_count DESC) WHERE deleted_at IS NULL;
CREATE INDEX CONCURRENTLY idx_short_urls_created_at_partial ON short_urls(created_at) WHERE deleted_at IS NULL;

-- Índice parcial para URLs ativas
CREATE INDEX CONCURRENTLY idx_short_urls_active ON short_urls(slug) WHERE deleted_at IS NULL;

-- Índice para analytics
CREATE INDEX CONCURRENTLY idx_short_urls_analytics ON short_urls(created_at, access_count) WHERE deleted_at IS NULL;
```

##### **Connection Pooling (PgBouncer)**
```ini
# pgbouncer.ini
[databases]
url_shortener = host=postgres port=5432 dbname=url_shortener

[pgbouncer]
listen_addr = 0.0.0.0
listen_port = 6432
auth_type = md5
auth_file = /etc/pgbouncer/userlist.txt
pool_mode = transaction
max_client_conn = 1000
default_pool_size = 25
reserve_pool_size = 5
reserve_pool_timeout = 3
max_db_connections = 100
```

##### **Query Optimization**
```sql
-- Query otimizada para redirecionamento
EXPLAIN (ANALYZE, BUFFERS) 
SELECT original_url, access_count 
FROM short_urls 
WHERE slug = $1 AND deleted_at IS NULL;

-- Query otimizada para listagem de usuário
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, slug, original_url, access_count, created_at
FROM short_urls 
WHERE user_id = $1 AND deleted_at IS NULL
ORDER BY created_at DESC
LIMIT 20 OFFSET $2;
```

#### 2. **Caching Strategy Avançada**

##### **Multi-Level Caching**
```typescript
// Cache em múltiplas camadas
class CacheManager {
  private l1Cache: Map<string, any> = new Map(); // In-memory
  private redis: Redis; // L2 Cache
  private cdn: CDNService; // L3 Cache

  async get(key: string): Promise<any> {
    // L1: In-memory cache (1ms)
    let value = this.l1Cache.get(key);
    if (value) return value;

    // L2: Redis cache (5ms)
    value = await this.redis.get(key);
    if (value) {
      this.l1Cache.set(key, value);
      return value;
    }

    // L3: CDN cache (50ms)
    value = await this.cdn.get(key);
    if (value) {
      await this.redis.setex(key, 3600, value);
      this.l1Cache.set(key, value);
      return value;
    }

    return null;
  }

  async set(key: string, value: any, ttl: number = 3600): Promise<void> {
    // L1: In-memory
    this.l1Cache.set(key, value);
    
    // L2: Redis
    await this.redis.setex(key, ttl, value);
    
    // L3: CDN
    await this.cdn.set(key, value, ttl);
  }
}
```

##### **Cache Warming Strategy**
```typescript
// Pre-carregamento de URLs populares
class CacheWarmer {
  async warmPopularUrls(): Promise<void> {
    const popularUrls = await this.getPopularUrls(1000);
    
    for (const url of popularUrls) {
      await this.cacheManager.set(
        `url:${url.slug}`, 
        url.original_url, 
        86400 // 24 horas
      );
    }
  }

  private async getPopularUrls(limit: number): Promise<ShortUrl[]> {
    return this.database.query(`
      SELECT slug, original_url 
      FROM short_urls 
      WHERE deleted_at IS NULL 
      ORDER BY access_count DESC 
      LIMIT $1
    `, [limit]);
  }
}
```

#### 3. **Performance Monitoring e APM**

##### **Métricas Customizadas**
```typescript
// Métricas de negócio
class MetricsCollector {
  private prometheus = require('prom-client');

  private urlCreationCounter = new this.prometheus.Counter({
    name: 'url_shortener_created_total',
    help: 'Total number of URLs created',
    labelNames: ['user_type', 'has_custom_alias']
  });

  private redirectCounter = new this.prometheus.Counter({
    name: 'url_shortener_redirects_total',
    help: 'Total number of redirects',
    labelNames: ['slug_type', 'status']
  });

  private responseTimeHistogram = new this.prometheus.Histogram({
    name: 'url_shortener_response_time_seconds',
    help: 'Response time for API endpoints',
    labelNames: ['method', 'endpoint', 'status_code'],
    buckets: [0.1, 0.5, 1, 2, 5, 10]
  });

  recordUrlCreation(userType: string, hasCustomAlias: boolean): void {
    this.urlCreationCounter.inc({
      user_type: userType,
      has_custom_alias: hasCustomAlias.toString()
    });
  }

  recordRedirect(slugType: string, status: string): void {
    this.redirectCounter.inc({
      slug_type: slugType,
      status: status
    });
  }
}
```

##### **Health Checks Avançados**
```typescript
// Health check detalhado
@Controller('health')
export class HealthController {
  @Get()
  async getHealth(): Promise<any> {
    const checks = await Promise.allSettled([
      this.checkDatabase(),
      this.checkRedis(),
      this.checkDiskSpace(),
      this.checkMemoryUsage()
    ]);

    const results = checks.map((check, index) => ({
      service: ['database', 'redis', 'disk', 'memory'][index],
      status: check.status === 'fulfilled' ? 'healthy' : 'unhealthy',
      details: check.status === 'fulfilled' ? check.value : check.reason
    }));

    const overallStatus = results.every(r => r.status === 'healthy') 
      ? 'healthy' : 'unhealthy';

    return {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      checks: results
    };
  }
}
```

---

### Principais Desafios e Soluções

#### 1. **Geração de Slugs Únicos em Alta Concorrência**

##### **Desafio**
- **Colisões**: Múltiplas requisições simultâneas podem gerar o mesmo slug
- **Performance**: Geração sequencial é lenta
- **Distribuição**: Slugs devem ser únicos globalmente

##### **Soluções Implementadas**

**A) Algoritmo Snowflake Distribuído**
```typescript
class SnowflakeGenerator {
  private machineId: number;
  private sequence: number = 0;
  private lastTimestamp: number = 0;

  constructor(machineId: number) {
    this.machineId = machineId;
  }

  generateId(): string {
    let timestamp = Date.now();
    
    if (timestamp < this.lastTimestamp) {
      throw new Error('Clock moved backwards');
    }

    if (timestamp === this.lastTimestamp) {
      this.sequence = (this.sequence + 1) & 4095; // 12 bits
      if (this.sequence === 0) {
        timestamp = this.waitNextMillis(this.lastTimestamp);
      }
    } else {
      this.sequence = 0;
    }

    this.lastTimestamp = timestamp;

    const id = ((timestamp - 1609459200000) << 22) | 
                (this.machineId << 12) | 
                this.sequence;

    return this.encodeBase62(id);
  }

  private encodeBase62(num: number): string {
    const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
    let result = '';
    
    while (num > 0) {
      result = chars[num % 62] + result;
      num = Math.floor(num / 62);
    }
    
    return result.padStart(6, '0');
  }
}
```

**B) Database Constraints com Retry**
```typescript
class SlugGenerator {
  async generateUniqueSlug(): Promise<string> {
    const maxRetries = 5;
    
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      const slug = this.generateRandomSlug();
      
      try {
        await this.database.query(
          'INSERT INTO short_urls (slug) VALUES ($1) ON CONFLICT DO NOTHING',
          [slug]
        );
        
        // Verificar se foi inserido
        const result = await this.database.query(
          'SELECT id FROM short_urls WHERE slug = $1',
          [slug]
        );
        
        if (result.rows.length > 0) {
          return slug;
        }
      } catch (error) {
        if (attempt === maxRetries - 1) throw error;
        await this.delay(Math.random() * 100); // Backoff aleatório
      }
    }
    
    throw new Error('Failed to generate unique slug after retries');
  }
}
```

#### 2. **Contagem de Acessos em Alta Frequência**

##### **Desafio**
- **Race Conditions**: Múltiplos acessos simultâneos
- **Performance**: Updates frequentes no banco
- **Consistência**: Contadores devem ser precisos

##### **Soluções Implementadas**

**A) Atomic Operations**
```sql
-- Update atômico com retry
UPDATE short_urls 
SET access_count = access_count + 1,
    last_accessed = NOW()
WHERE slug = $1 AND deleted_at IS NULL
RETURNING access_count;
```

**B) Message Queue para Batch Processing**
```typescript
// Producer: Enviar eventos para fila
class AccessCounter {
  async recordAccess(slug: string): Promise<void> {
    await this.messageQueue.publish('access_events', {
      slug,
      timestamp: Date.now(),
      userAgent: this.getUserAgent(),
      ip: this.getClientIP()
    });
  }
}

// Consumer: Processar em lotes
class AccessProcessor {
  private batch: AccessEvent[] = [];
  private batchSize = 100;
  private flushInterval = 5000; // 5 segundos

  async processBatch(): Promise<void> {
    if (this.batch.length === 0) return;

    const updates = this.batch.reduce((acc, event) => {
      acc[event.slug] = (acc[event.slug] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Update em lote
    for (const [slug, count] of Object.entries(updates)) {
      await this.database.query(`
        UPDATE short_urls 
        SET access_count = access_count + $1,
            last_accessed = NOW()
        WHERE slug = $2
      `, [count, slug]);
    }

    this.batch = [];
  }
}
```

**C) Redis Counters com Sincronização**
```typescript
class RedisCounter {
  async incrementAccess(slug: string): Promise<number> {
    const key = `access_count:${slug}`;
    const count = await this.redis.incr(key);
    
    // Sincronizar com banco a cada 100 acessos
    if (count % 100 === 0) {
      await this.syncToDatabase(slug, count);
    }
    
    return count;
  }

  private async syncToDatabase(slug: string, count: number): Promise<void> {
    await this.database.query(`
      UPDATE short_urls 
      SET access_count = $1,
          last_accessed = NOW()
      WHERE slug = $2
    `, [count, slug]);
  }
}
```

#### 3. **Rate Limiting e Prevenção de Abuso**

##### **Desafio**
- **DDoS**: Ataques de negação de serviço
- **Spam**: Criação excessiva de URLs
- **Abuse**: Uso indevido da API

##### **Soluções Implementadas**

**A) Redis-based Rate Limiting**
```typescript
class RateLimiter {
  async checkLimit(identifier: string, limit: number, window: number): Promise<boolean> {
    const key = `rate_limit:${identifier}`;
    const current = await this.redis.incr(key);
    
    if (current === 1) {
      await this.redis.expire(key, window);
    }
    
    return current <= limit;
  }

  async checkUserLimit(userId: number): Promise<boolean> {
    return this.checkLimit(`user:${userId}`, 100, 3600); // 100 req/hora
  }

  async checkIPLimit(ip: string): Promise<boolean> {
    return this.checkLimit(`ip:${ip}`, 1000, 3600); // 1000 req/hora
  }
}
```

**B) Sliding Window Rate Limiting**
```typescript
class SlidingWindowRateLimiter {
  async checkLimit(identifier: string, limit: number, window: number): Promise<boolean> {
    const now = Date.now();
    const key = `sliding:${identifier}`;
    
    // Remover entradas antigas
    await this.redis.zremrangebyscore(key, 0, now - window);
    
    // Contar requisições no window
    const count = await this.redis.zcard(key);
    
    if (count >= limit) {
      return false;
    }
    
    // Adicionar nova requisição
    await this.redis.zadd(key, now, `${now}-${Math.random()}`);
    await this.redis.expire(key, Math.ceil(window / 1000));
    
    return true;
  }
}
```

#### 4. **Database Performance com Milhões de Registros**

##### **Desafio**
- **Queries Lentas**: Consultas em tabelas grandes
- **Índices**: Manutenção de índices eficientes
- **Particionamento**: Distribuição de dados

##### **Soluções Implementadas**

**A) Índices Compostos Otimizados**
```sql
-- Índice para redirecionamento (query mais frequente)
CREATE INDEX CONCURRENTLY idx_short_urls_redirect 
ON short_urls(slug) 
WHERE deleted_at IS NULL;

-- Índice para listagem de usuário
CREATE INDEX CONCURRENTLY idx_short_urls_user_list 
ON short_urls(user_id, created_at DESC) 
WHERE deleted_at IS NULL;

-- Índice para analytics
CREATE INDEX CONCURRENTLY idx_short_urls_analytics 
ON short_urls(created_at, access_count DESC) 
WHERE deleted_at IS NULL;

-- Índice para limpeza de dados antigos
CREATE INDEX CONCURRENTLY idx_short_urls_cleanup 
ON short_urls(deleted_at) 
WHERE deleted_at IS NOT NULL;
```

**B) Particionamento por Data**
```sql
-- Tabela particionada por mês
CREATE TABLE short_urls (
    id BIGSERIAL,
    user_id INTEGER NOT NULL,
    slug VARCHAR(30) NOT NULL,
    original_url TEXT NOT NULL,
    access_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    deleted_at TIMESTAMP NULL,
    PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);

-- Partições mensais
CREATE TABLE short_urls_2024_01 PARTITION OF short_urls
FOR VALUES FROM ('2024-01-01') TO ('2024-02-01');

CREATE TABLE short_urls_2024_02 PARTITION OF short_urls
FOR VALUES FROM ('2024-02-01') TO ('2024-03-01');
```

**C) Connection Pooling Otimizado**
```typescript
// Configuração de pool otimizada
const dbConfig = {
  host: process.env.DATABASE_HOST,
  port: parseInt(process.env.DATABASE_PORT),
  database: process.env.DATABASE_NAME,
  user: process.env.DATABASE_USERNAME,
  password: process.env.DATABASE_PASSWORD,
  max: 20, // Máximo de conexões
  min: 5,  // Mínimo de conexões
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
  acquireTimeoutMillis: 60000,
  createTimeoutMillis: 30000,
  destroyTimeoutMillis: 5000,
  reapIntervalMillis: 1000,
  createRetryIntervalMillis: 200,
  // Configurações específicas para PostgreSQL
  statement_timeout: 30000,
  query_timeout: 30000,
  application_name: 'url-shortener-api'
};
```

#### 5. **Monitoramento e Observabilidade**

##### **Desafio**
- **Visibilidade**: Entender comportamento em produção
- **Alertas**: Detectar problemas rapidamente
- **Métricas**: Medir performance e uso

##### **Soluções Implementadas**

**A) Métricas de Negócio**
```typescript
// Métricas específicas do domínio
class BusinessMetrics {
  private prometheus = require('prom-client');

  private urlCreationRate = new this.prometheus.Counter({
    name: 'url_shortener_creation_rate',
    help: 'Rate of URL creation',
    labelNames: ['user_type', 'alias_type']
  });

  private redirectLatency = new this.prometheus.Histogram({
    name: 'url_shortener_redirect_duration',
    help: 'Duration of redirect operations',
    labelNames: ['cache_hit', 'status'],
    buckets: [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1, 2, 5]
  });

  private activeUsers = new this.prometheus.Gauge({
    name: 'url_shortener_active_users',
    help: 'Number of active users in the last hour'
  });

  recordUrlCreation(userType: string, hasCustomAlias: boolean): void {
    this.urlCreationRate.inc({
      user_type: userType,
      alias_type: hasCustomAlias ? 'custom' : 'generated'
    });
  }

  recordRedirect(duration: number, cacheHit: boolean, status: string): void {
    this.redirectLatency.observe(
      { cache_hit: cacheHit.toString(), status },
      duration
    );
  }
}
```

**B) Distributed Tracing**
```typescript
// Tracing com OpenTelemetry
import { trace, context } from '@opentelemetry/api';

class TracedService {
  private tracer = trace.getTracer('url-shortener');

  async createShortUrl(data: CreateShortUrlDto): Promise<ShortUrl> {
    const span = this.tracer.startSpan('create_short_url');
    
    try {
      span.setAttributes({
        'user.id': data.userId,
        'url.length': data.originalUrl.length,
        'has.custom_alias': !!data.customAlias
      });

      const result = await this.performCreation(data);
      
      span.setStatus({ code: SpanStatusCode.OK });
      span.setAttributes({
        'short_url.id': result.id,
        'short_url.slug': result.slug
      });

      return result;
    } catch (error) {
      span.setStatus({ 
        code: SpanStatusCode.ERROR, 
        message: error.message 
      });
      throw error;
    } finally {
      span.end();
    }
  }
}
```

---

### Métricas de Escalabilidade

#### **KPIs de Performance**
- **Throughput**: URLs criadas por segundo
- **Latência**: Tempo de resposta P95/P99
- **Disponibilidade**: Uptime 99.9%+
- **Escalabilidade**: Capacidade de crescimento linear

#### **Métricas de Negócio**
- **Crescimento**: URLs criadas por dia
- **Engajamento**: Taxa de redirecionamento
- **Retenção**: Usuários ativos mensais
- **Qualidade**: Taxa de erro < 0.1%

#### **Métricas Técnicas**
- **CPU Usage**: < 70% em média
- **Memory Usage**: < 80% em média
- **Database Connections**: < 80% do pool
- **Cache Hit Rate**: > 90% para redirecionamentos

---

### Roadmap de Escalabilidade

#### **Fase 1: Otimização (0-1M URLs)**
- [ ] Implementar Redis caching
- [ ] Otimizar queries de banco
- [ ] Adicionar connection pooling
- [ ] Implementar rate limiting

#### **Fase 2: Distribuição (1M-10M URLs)**
- [ ] Load balancer com múltiplas instâncias
- [ ] Read replicas do banco
- [ ] CDN para redirecionamentos
- [ ] Message queues para analytics

#### **Fase 3: Microserviços (10M+ URLs)**
- [ ] Separar em microserviços
- [ ] Database sharding
- [ ] Service mesh (Istio)
- [ ] Event-driven architecture

#### **Fase 4: Global (100M+ URLs)**
- [ ] Multi-region deployment
- [ ] Global CDN
- [ ] Database replication global
- [ ] Edge computing para redirecionamentos

## Segurança

### Medidas Implementadas

#### 1. **Autenticação e Autorização**
- **JWT**: Tokens com expiração configurável
- **Password Hashing**: bcrypt com salt rounds
- **Guards**: Proteção de rotas sensíveis
- **Role-based Access**: Controle granular de permissões

#### 2. **Validação de Dados**
```typescript
// Validação robusta de entrada
@IsUrl({ protocols: ['http', 'https'] })
@IsNotEmpty()
originalUrl: string;

@IsOptional()
@IsString()
@Length(3, 30)
@Matches(/^[a-z0-9-_]+$/i)
customAlias?: string;
```

#### 3. **Proteção de Rotas**
- **CORS**: Configuração adequada para produção
- **Helmet**: Headers de segurança
- **Rate Limiting**: Prevenção de ataques DDoS
- **Input Sanitization**: Limpeza de dados de entrada

#### 4. **Secrets Management**
- **Environment Variables**: Secrets não hardcoded
- **Docker Secrets**: Gerenciamento seguro em containers
- **Vault**: Centralização de secrets em produção

### Configurações de Segurança

#### 1. **JWT Configuration**
```typescript
// JWT com configurações seguras
{
  secret: process.env.JWT_SECRET,
  expiresIn: '24h',
  algorithm: 'HS256'
}
```

#### 2. **CORS Configuration**
```typescript
// CORS para produção
{
  origin: process.env.ALLOWED_ORIGINS?.split(',') || false,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}
```

#### 3. **Rate Limiting**
```typescript
// Rate limiting por IP e usuário
{
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // máximo 100 requests por IP
  message: 'Muitas tentativas, tente novamente em 15 minutos'
}
```

## Deploy

### Deploy em Produção

#### 1. **Variáveis de Ambiente Obrigatórias**

```env
# Database
DATABASE_HOST=your-production-db-host
DATABASE_PORT=5432
DATABASE_USERNAME=your-db-user
DATABASE_PASSWORD=your-secure-password
DATABASE_NAME=url_shortener_prod

# JWT
JWT_SECRET=your-super-secure-jwt-secret-key-256-bits
JWT_EXPIRES_IN=24h

# Application
NODE_ENV=production
PORT=3000
BASE_URL=https://your-domain.com

# Security
ALLOWED_ORIGINS=https://your-frontend.com,https://your-admin.com
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

#### 2. **Docker Compose para Produção**

```yaml
version: '3.8'
services:
  app:
    image: your-registry/url-shortener:latest
    environment:
      - NODE_ENV=production
    restart: unless-stopped
    depends_on:
      - postgres
      - redis
    networks:
      - app-network

  postgres:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=url_shortener_prod
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=${DATABASE_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - app-network

  redis:
    image: redis:7-alpine
    restart: unless-stopped
    networks:
      - app-network

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - app
    networks:
      - app-network

volumes:
  postgres_data:

networks:
  app-network:
    driver: bridge
```

#### 3. **Kubernetes Deployment**

```yaml
# k8s/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: url-shortener-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: url-shortener-api
  template:
    metadata:
      labels:
        app: url-shortener-api
    spec:
      containers:
      - name: api
        image: your-registry/url-shortener:latest
        ports:
        - containerPort: 3000
        env:
        - name: NODE_ENV
          value: "production"
        - name: DATABASE_HOST
          valueFrom:
            secretKeyRef:
              name: db-secret
              key: host
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
```

#### 4. **Terraform Infrastructure**

```hcl
# terraform/main.tf
resource "aws_ecs_cluster" "url_shortener" {
  name = "url-shortener-cluster"
}

resource "aws_ecs_service" "url_shortener" {
  name            = "url-shortener-service"
  cluster         = aws_ecs_cluster.url_shortener.id
  task_definition = aws_ecs_task_definition.url_shortener.arn
  desired_count   = 3
}

resource "aws_rds_instance" "postgres" {
  identifier = "url-shortener-db"
  engine     = "postgres"
  engine_version = "15.4"
  instance_class = "db.t3.micro"
  allocated_storage = 20
  db_name    = "url_shortener"
  username   = "postgres"
  password   = var.db_password
}
```

### CI/CD Pipeline

#### 1. **GitHub Actions**

```yaml
# .github/workflows/ci.yml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run test
      - run: npm run test:e2e

  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Build Docker image
        run: docker build -t url-shortener:${{ github.sha }} .
      - name: Push to registry
        run: docker push your-registry/url-shortener:${{ github.sha }}

  deploy:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - name: Deploy to production
        run: |
          kubectl set image deployment/url-shortener-api \
            api=your-registry/url-shortener:${{ github.sha }}
```

## Monitoramento

### Métricas Importantes

#### 1. **Performance Metrics**
- **Response Time**: Tempo de resposta por endpoint
- **Throughput**: Requests por segundo
- **Error Rate**: Taxa de erros 4xx/5xx
- **CPU/Memory Usage**: Utilização de recursos

#### 2. **Business Metrics**
- **URLs Created**: URLs criadas por dia/hora
- **Access Count**: Total de acessos
- **Active Users**: Usuários ativos
- **Popular URLs**: URLs mais acessadas

#### 3. **Infrastructure Metrics**
- **Database Connections**: Conexões ativas
- **Cache Hit Rate**: Taxa de acerto do cache
- **Disk Usage**: Uso de disco
- **Network I/O**: Tráfego de rede

### Health Checks

#### 1. **Application Health**
```bash
# Health check endpoint
curl http://localhost:3000/health

# Resposta esperada
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 3600,
  "database": "connected",
  "redis": "connected"
}
```

#### 2. **Database Health**
```sql
-- Verificar conexões ativas
SELECT count(*) FROM pg_stat_activity;

-- Verificar tamanho do banco
SELECT pg_size_pretty(pg_database_size('url_shortener'));

-- Verificar índices
SELECT schemaname, tablename, indexname, idx_tup_read, idx_tup_fetch 
FROM pg_stat_user_indexes;
```

#### 3. **Monitoring Stack**
```yaml
# docker-compose.monitoring.yml
version: '3.8'
services:
  prometheus:
    image: prom/prometheus
    ports:
      - "9090:9090"
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml

  grafana:
    image: grafana/grafana
    ports:
      - "3001:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
    volumes:
      - grafana_data:/var/lib/grafana

  node-exporter:
    image: prom/node-exporter
    ports:
      - "9100:9100"
```

### Alertas Recomendados

#### 1. **Critical Alerts**
- **High Error Rate**: > 5% de erros 5xx
- **High Response Time**: > 2 segundos
- **Database Down**: Conexão perdida
- **High Memory Usage**: > 90% de memória

#### 2. **Warning Alerts**
- **High CPU Usage**: > 80% de CPU
- **Low Disk Space**: < 20% de espaço livre
- **High Database Connections**: > 80% do pool
- **Cache Miss Rate**: > 30% de cache miss

## Contribuição

### Workflow de Contribuição

#### 1. **Fork e Clone**
```bash
# Fork o repositório no GitHub
# Clone seu fork
git clone https://github.com/SEU_USUARIO/url-shortener-api.git
cd url-shortener-api

# Adicione o repositório original como upstream
git remote add upstream https://github.com/ORIGINAL_REPO/url-shortener-api.git
```

#### 2. **Criar Branch**
```bash
# Crie uma branch para sua feature
git checkout -b feature/nova-funcionalidade

# Ou para bugfix
git checkout -b bugfix/corrigir-problema
```

#### 3. **Desenvolvimento**
```bash
# Instale dependências
npm install

# Execute testes
npm run test

# Desenvolva sua feature
# Siga os padrões de código
# Adicione testes
# Atualize documentação
```

#### 4. **Commit e Push**
```bash
# Adicione suas mudanças
git add .

# Commit com mensagem descritiva
git commit -m "feat: adicionar nova funcionalidade de analytics"

# Push para sua branch
git push origin feature/nova-funcionalidade
```

#### 5. **Pull Request**
- Abra um Pull Request no GitHub
- Descreva suas mudanças
- Referencie issues relacionadas
- Aguarde review e aprovação

### Padrões de Código

#### 1. **Conventional Commits**
```bash
# Tipos de commit
feat: nova funcionalidade
fix: correção de bug
docs: documentação
style: formatação
refactor: refatoração
test: testes
chore: tarefas de manutenção

# Exemplos
git commit -m "feat: adicionar rate limiting por usuário"
git commit -m "fix: corrigir validação de URL"
git commit -m "docs: atualizar README com novos endpoints"
```

#### 2. **Code Style**
- **ESLint**: Configuração automática
- **Prettier**: Formatação automática
- **TypeScript**: Tipagem estrita
- **Naming**: camelCase para variáveis, PascalCase para classes

#### 3. **Testes**
- **Cobertura**: Mínimo 80% de cobertura
- **Unit Tests**: Para services e utilities
- **E2E Tests**: Para endpoints principais
- **Mocks**: Para dependências externas

### Reportar Bugs

#### 1. **Template de Bug Report**
```markdown
**Descrição do Bug**
Descrição clara e concisa do problema.

**Passos para Reproduzir**
1. Vá para '...'
2. Clique em '...'
3. Veja o erro

**Comportamento Esperado**
O que deveria acontecer.

**Comportamento Atual**
O que está acontecendo.

**Ambiente**
- OS: [ex: Windows 10]
- Node.js: [ex: 18.0.0]
- Docker: [ex: 20.10.0]

**Logs**
```
Logs relevantes aqui
```
```

#### 2. **Template de Feature Request**
```markdown
**Funcionalidade Solicitada**
Descrição clara da funcionalidade desejada.

**Problema que Resolve**
Qual problema esta funcionalidade resolve.

**Solução Proposta**
Como você imagina que deveria funcionar.

**Alternativas Consideradas**
Outras soluções que você considerou.

**Contexto Adicional**
Qualquer contexto adicional relevante.
```

## Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

```
MIT License

Copyright (c) 2024 URL Shortener API

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Autor

Desenvolvido seguindo princípios de **Clean Code** e **Arquitetura Limpa**, com foco em:

- **Código Limpo**: Legibilidade, manutenibilidade e testabilidade
- **Arquitetura Escalável**: Preparado para crescimento e alta demanda
- **Boas Práticas**: Padrões da indústria e convenções estabelecidas
- **Documentação Completa**: Facilita onboarding e manutenção
- **Testes Abrangentes**: Garantia de qualidade e confiabilidade

---

## Próximos Passos

### Melhorias Futuras

- [ ] **Analytics Dashboard**: Interface para visualizar métricas
- [ ] **Bulk Operations**: Operações em lote para URLs
- [ ] **QR Code Generation**: Geração automática de QR codes
- [ ] **Custom Domains**: Suporte a domínios personalizados
- [ ] **API Rate Limiting**: Limitação por usuário e IP
- [ ] **Webhook Support**: Notificações para eventos
- [ ] **Multi-tenant**: Suporte a múltiplos clientes
- [ ] **Mobile App**: Aplicativo móvel nativo

### Otimizações Técnicas

- [ ] **Redis Caching**: Cache de URLs frequentes
- [ ] **Database Indexing**: Otimização de queries
- [ ] **CDN Integration**: Distribuição global de conteúdo
- [ ] **Microservices**: Separação em serviços independentes
- [ ] **Event Sourcing**: Rastreamento de eventos
- [ ] **CQRS**: Separação de comandos e consultas

---

**Obrigado por usar a URL Shortener API!**

Para dúvidas, sugestões ou problemas, abra uma [issue](https://github.com/SEU_REPO/issues) ou entre em contato.

**Happy Coding!**