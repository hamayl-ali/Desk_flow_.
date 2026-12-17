# DeskFlow — Full-Stack Multi-Tenant Support Ticket Management System

DeskFlow is a full-stack support ticket management platform. It combines a Next.js web application with a Node.js and Express backend, allowing multiple organizations to manage support operations through a shared, tenant-isolated system.

The backend provides JWT-based authentication, role-based access control, tenant isolation, REST APIs, real-time communication, Redis caching and rate limiting, Kafka-based event processing, audit logging, and Docker-based deployment.

The frontend provides workspace registration, login, dashboard, ticket management, ticket details, pricing, and administrative interface pages.

## Project Documentation

- [API Documentation](docs/API.md)
- [System Architecture](docs/architecture.md)
- [Database Design](docs/database-design.md)
- [Project Report](docs/PROJECT_REPORT.md)
- [Live Demo Guide](docs/demo/DeskFlow_Live_Demo_Guide.docx)
- [Screenshots and Demonstration Evidence](docs/screenshots/DeskFlow_Screenshots.pdf)

## 1. Project Objectives

The main objectives of DeskFlow are:

- Provide a centralized support ticket management system.
- Support multiple organizations using tenant isolation.
- Implement secure authentication and authorization.
- Allow customers to create and track support tickets.
- Allow support agents to manage and update tickets.
- Allow administrators to assign tickets and manage organizational support operations.
- Provide real-time ticket notifications.
- Improve performance through Redis caching.
- Process ticket events asynchronously through Apache Kafka.
- Maintain audit records of ticket-related activities.
- Simplify deployment using Docker Compose.

## 2. Key Features

### Authentication and Security
- Company registration and tenant creation.
- User login using email, password, and company subdomain.
- Password hashing using bcrypt.
- JWT access and refresh tokens.
- Refresh token rotation and logout.
- Request validation using Zod.
- Security headers using Helmet.
- API and authentication rate limiting.

### Multi-Tenant Architecture
- Multiple organizations supported by one application.
- Each organization has an independent tenant identifier.
- User and ticket operations are scoped to the authenticated tenant.
- Users cannot access another organization's tickets.

### Role-Based Access Control

DeskFlow supports three roles:

| Role | Permissions |
|---|---|
| Admin | Manage tickets, update tickets, assign agents, and access administrative functionality |
| Agent | View tickets and update ticket status or priority |
| Customer | Create tickets, view permitted tickets, and add comments |

### Ticket Management
- Create support tickets.
- Retrieve ticket lists.
- Retrieve individual tickets.
- Update ticket status and priority.
- Assign tickets to support agents.
- Add comments to tickets.
- Filter and paginate ticket listings.

Supported priorities: `low`, `medium`, `high`, `urgent`.

Supported statuses: `open`, `in_progress`, `resolved`, `closed`.

### Real-Time Communication
- Socket.IO integration.
- JWT-authenticated socket connections.
- Tenant and user-specific socket rooms.
- Real-time ticket creation, update, assignment, and comment events.

### Caching and Rate Limiting
- Redis-based caching for ticket listings.
- Cache invalidation after ticket modifications.
- Redis-backed API rate limiting.
- Stricter rate limiting for authentication endpoints.

### Event Processing and Audit Logging
- Apache Kafka event producer and consumer.
- Ticket events published to `deskflow-ticket-events`.
- Asynchronous event processing.
- MongoDB audit log storage.
- Event identifiers to support idempotent audit processing.

### Containerization
- Dockerfile for the API.
- Docker Compose orchestration.
- MongoDB, Redis, Kafka, and API containers.
- Health checks and persistent Docker volumes.

## 3. Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | REST API framework |
| MongoDB | Primary database |
| Mongoose | MongoDB object modeling |
| Redis | Caching and rate limiting |
| Apache Kafka | Asynchronous event processing |
| Socket.IO | Real-time communication |
| JWT | Authentication |
| bcrypt | Password hashing |
| Zod | Request validation |
| Docker | Application containerization |
| Docker Compose | Service orchestration |
| Node.js Test Runner | Automated integration testing |

## Frontend Application

The frontend is located in `frontend/` and uses Next.js 15, React 19, TypeScript, Tailwind CSS 4, and TanStack Query.

Implemented application pages include:

- Landing and pricing pages.
- Workspace registration and login.
- Dashboard.
- Ticket listing and creation.
- Individual ticket details.
- Administrative user interface.

Authentication is routed through Next.js API endpoints and HTTP-only cookies. The backend is responsible for enforcing authentication, authorization, and tenant-level data access.

### Run the frontend locally

Start the backend and its Docker services first. Then, in a separate terminal:

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev -- --port 3001
```

The frontend expects the backend API at `http://localhost:3000` by default. Adjust `API_INTERNAL_URL` in `frontend/.env.local` when using a different backend address.

Open `http://localhost:3001` in your browser.

For frontend-specific instructions, see [frontend/README.md](frontend/README.md).

## 4. System Architecture

The application follows a layered backend architecture.

```mermaid
flowchart TB
    Client[Client / API Consumer]

    subgraph API["DeskFlow API"]
        Express[Express Application]
        Middleware[Authentication / Tenant / RBAC Middleware]
        Routes[REST API Routes]
        Services[Business Logic Services]
        Socket[Socket.IO Server]
    end

    Mongo[(MongoDB)]
    Redis[(Redis)]
    Kafka[(Apache Kafka)]

    Client --> Express
    Client <--> Socket
    Express --> Middleware
    Middleware --> Routes
    Routes --> Services
    Services <--> Mongo
    Services <--> Redis
    Services --> Kafka
    Kafka --> Consumer[Kafka Event Consumer]
    Consumer --> Mongo
    Socket --> Services
```

### Architecture Overview

1. Clients send HTTP requests to the Express API.
2. Authentication middleware validates access tokens.
3. Tenant middleware establishes the current tenant context.
4. Role middleware enforces role-specific permissions.
5. Controllers handle requests and communicate with business services.
6. MongoDB stores tenants, users, tickets, refresh tokens, and audit logs.
7. Redis provides caching and rate-limiting functionality.
8. Kafka processes ticket-related events asynchronously.
9. Socket.IO distributes real-time ticket notifications.

## 5. Project Structure

```text
DeskFlow/
├── docker-compose.yml
├── Dockerfile
├── .dockerignore
├── .env.example
├── package.json
├── package-lock.json
│
├── scripts/
│   ├── api.test.js
│   ├── api.test.backup.js
│   └── socket-test.js
│
└── src/
    ├── app.js
    ├── server.js
    │
    ├── config/
    │   ├── database.js
    │   ├── redis.js
    │   └── kafka.js
    │
    ├── controllers/
    │   ├── auth.controller.js
    │   └── ticket.controller.js
    │
    ├── kafka/
    │   └── ticket.consumer.js
    │
    ├── middleware/
    │   ├── auth.middleware.js
    │   ├── rate-limit.middleware.js
    │   ├── role.middleware.js
    │   └── tenant.middleware.js
    │
    ├── models/
    │   ├── AuditLog.js
    │   ├── RefreshToken.js
    │   ├── Tenant.js
    │   ├── Ticket.js
    │   └── User.js
    │
    ├── routes/
    │   ├── auth.routes.js
    │   ├── health.routes.js
    │   └── ticket.routes.js
    │
    ├── services/
    │   ├── auth.service.js
    │   ├── cache.service.js
    │   ├── event.service.js
    │   └── ticket.service.js
    │
    ├── socket/
    │   ├── io.js
    │   ├── socket.js
    │   └── ticket.events.js
    │
    └── validators/
        ├── auth.validator.js
        └── ticket.validator.js
```

## 6. Prerequisites

For local development:

- Node.js 22 or later.
- npm.
- MongoDB.
- Redis.
- Apache Kafka.

For containerized deployment:

- Docker Engine.
- Docker Compose.

## 7. Installation and Setup

### Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd DeskFlow
```

### Install Dependencies

```bash
npm install
```

### Configure Environment Variables

Create a local environment file:

```bash
cp .env.example .env
```

Configure the required variables:

```env
PORT=3000
NODE_ENV=development

MONGO_URI=mongodb://127.0.0.1:27017/deskflow
REDIS_URL=redis://127.0.0.1:6379
KAFKA_BROKERS=localhost:9092

JWT_ACCESS_SECRET=replace_with_a_long_random_secret
JWT_REFRESH_SECRET=replace_with_another_long_random_secret

JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

CLIENT_URL=http://localhost:5173
```

Use strong, unique JWT secrets. Never commit `.env` or real credentials to version control.

### Run in Development Mode

Ensure MongoDB, Redis, and Kafka are running.

```bash
npm run dev
```

### Run in Production Mode

```bash
npm start
```

## 8. Docker Deployment

Docker Compose starts the API and its infrastructure services.

Build and start the containers:

```bash
docker compose up -d --build
```

Check container status:

```bash
docker compose ps
```

View logs:

```bash
docker compose logs -f
```

View API logs:

```bash
docker compose logs -f api
```

Stop the services:

```bash
docker compose down
```

To stop the services without deleting persistent database volumes, use the command above. Avoid `docker compose down -v` unless you intentionally want to remove the volumes and their stored data.

API base URL:

```text
http://localhost:3000
```

Health endpoint:

```text
GET http://localhost:3000/health/live
```

## 9. API Documentation

Base URL:

```text
http://localhost:3000
```

### Authentication Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/auth/register` | Register a company and administrator |
| POST | `/api/v1/auth/login` | Authenticate a user |
| POST | `/api/v1/auth/refresh` | Refresh authentication tokens |
| POST | `/api/v1/auth/logout` | Revoke a refresh token |

#### Company Registration

`POST /api/v1/auth/register`

Example request:

```json
{
  "companyName": "Acme Corporation",
  "subdomain": "acme",
  "name": "Company Admin",
  "email": "admin@acme.com",
  "password": "SecurePass123"
}
```

#### Login

`POST /api/v1/auth/login`

Example request:

```json
{
  "subdomain": "acme",
  "email": "admin@acme.com",
  "password": "SecurePass123"
}
```

A successful login returns user information and authentication tokens.

### Ticket Endpoints

All ticket endpoints require:

```http
Authorization: Bearer <ACCESS_TOKEN>
```

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/v1/tickets` | Create a ticket | Authenticated users |
| GET | `/api/v1/tickets` | List tickets | Authenticated users |
| GET | `/api/v1/tickets/:id` | Retrieve a ticket | Authenticated users |
| PATCH | `/api/v1/tickets/:id` | Update ticket status or priority | Admin, Agent |
| PATCH | `/api/v1/tickets/:id/assign` | Assign ticket to an agent | Admin |
| POST | `/api/v1/tickets/:id/comments` | Add a comment | Authenticated users, subject to ownership rules |

#### Create Ticket

`POST /api/v1/tickets`

```json
{
  "title": "Unable to access account",
  "description": "I cannot log into my account.",
  "category": "Account Support",
  "priority": "high"
}
```

#### Update Ticket

`PATCH /api/v1/tickets/:id`

```json
{
  "status": "in_progress",
  "priority": "high"
}
```

#### Assign Ticket

`PATCH /api/v1/tickets/:id/assign`

```json
{
  "assignedTo": "AGENT_USER_OBJECT_ID"
}
```

#### Add Comment

`POST /api/v1/tickets/:id/comments`

```json
{
  "message": "We are investigating this issue."
}
```

### Health Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health/live` | API liveness check |
| GET | `/health/protected` | Authentication check |
| GET | `/health/tenant` | Tenant-context check |
| GET | `/health/admin` | Admin authorization check |
| GET | `/health/agent` | Agent/admin authorization check |

## 10. Real-Time Events

DeskFlow uses Socket.IO for real-time communication.

Clients authenticate using their JWT access token in the Socket.IO handshake:

```javascript
const socket = io('http://localhost:3000', {
    auth: {
        token: ACCESS_TOKEN
    }
});
```

Supported events:

| Event | Description |
|---|---|
| `connection:ready` | Successful socket connection |
| `ticket:created` | New ticket created |
| `ticket:updated` | Ticket updated |
| `ticket:assigned` | Ticket assigned |
| `ticket:comment_added` | New ticket comment |

## 11. Kafka Event Processing

DeskFlow publishes ticket-related events to:

```text
deskflow-ticket-events
```

Kafka producer and consumer components handle asynchronous event processing.

The consumer processes events and stores audit records in MongoDB.

Audit information includes:

- Event identifier.
- Tenant identifier.
- Actor identifier.
- Ticket identifier.
- Event type.
- Event metadata.
- Event occurrence timestamp.

The audit consumer uses an upsert strategy to avoid inserting duplicate audit records for the same event identifier.

## 12. Database Collections

DeskFlow uses MongoDB with Mongoose models.

| Collection | Purpose |
|---|---|
| Tenants | Stores organization information |
| Users | Stores users and their tenant-specific roles |
| Tickets | Stores support tickets and comments |
| RefreshTokens | Stores hashed refresh-token records |
| AuditLogs | Stores processed ticket event records |

Tenant identifiers are used to scope tenant-owned users and tickets.

Important indexes support tenant-specific lookups, ticket filtering, and audit-log retrieval.

## 13. Automated Testing

DeskFlow uses Node.js's built-in test runner.

The automated test suite covers:

- API health checks.
- Admin authentication.
- Unauthenticated request rejection.
- Invalid ticket data validation.
- Ticket creation and retrieval.
- Ticket listing.
- Agent authentication and authorization.
- Customer authentication and authorization.
- Customer ticket creation.
- Cross-tenant ticket isolation.

Run the tests:

```bash
npm test
```

The completed test run produced:

| Result | Count |
|---|---:|
| Passed | 16 |
| Failed | 0 |
| Skipped | 0 |

## 14. Security Measures

DeskFlow implements several security mechanisms:

- bcrypt password hashing.
- JWT-based access and refresh tokens.
- Refresh-token rotation and revocation.
- Authentication middleware.
- Role-based access control.
- Tenant-scoped data access.
- Zod request validation.
- Helmet security headers.
- API rate limiting.
- Stricter authentication rate limiting.
- Hashed refresh-token storage.
- Audit event processing.

## 15. Future Improvements

Potential future improvements include:

- Administrative dashboard and frontend interface.
- More extensive automated Socket.IO tests.
- Expanded automated testing for refresh-token rotation and logout.
- Production-grade MongoDB authentication and authorization.
- Kafka replication and high-availability configuration.
- Centralized monitoring and observability.
- CI/CD pipeline integration.
- Advanced reporting and ticket analytics.

## 16. Conclusion

DeskFlow demonstrates a modular, multi-tenant backend architecture for support ticket management.

The project combines REST APIs, authentication, tenant isolation, role-based access control, real-time communication, caching, asynchronous event processing, audit logging, and containerized deployment.

The implementation demonstrates how multiple backend technologies can work together to build a scalable and maintainable support management system.

---

**Project:** DeskFlow  
**Version:** 1.0.0  
**Runtime:** Node.js  
**License:** Add the license applicable to your repository.
