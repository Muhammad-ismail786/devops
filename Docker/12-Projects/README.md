# Docker Projects

## Learning Objectives

By the end of this topic, you should be able to:

- Apply Docker concepts in real-world projects.
- Containerize backend applications.
- Run multiple services using Docker Compose.
- Connect applications with databases through Docker networks.
- Persist database data using Docker volumes.
- Configure environment variables and secrets safely.
- Build optimized images using multi-stage builds.
- Apply container security best practices.
- Debug and troubleshoot containerized applications.
- Design production-oriented Docker environments.

---

## 1. Introduction to Docker Projects

Learning Docker commands and concepts is important, but real understanding comes from building complete applications.

In real-world development, applications usually contain multiple components:

- Backend API.
- Frontend application.
- Database.
- Cache.
- Reverse proxy.
- Background worker.

Docker allows us to package and run these components in isolated containers.

Docker Compose allows us to manage multiple containers through one configuration file.

### Why Do We Need Practical Projects?

Imagine a company developing an e-commerce application.

The application requires:

1. Backend API to handle business logic.
2. PostgreSQL to store application data.
3. Redis to cache frequently accessed data.
4. Nginx to handle incoming HTTP requests.

Without containerization, developers may need to install and configure each service manually.

With Docker, developers can start the complete application environment using:

```bash
docker compose up -d
```

---

## 2. Docker Project Architecture

A typical containerized application may look like this:

```text
                  Client / Browser
                         |
                         v
                    Nginx Proxy
                         |
                         v
                   Backend API
                    /       \
                   /         \
                  v           v
             PostgreSQL     Redis
                  |           |
                  v           v
             Data Volume   Cache Data
```

### Components

| Component | Responsibility |
|---|---|
| Nginx | Reverse proxy and HTTP traffic routing |
| Backend API | Application business logic |
| PostgreSQL | Persistent relational data |
| Redis | In-memory caching |
| Docker Network | Communication between containers |
| Docker Volume | Persistent data storage |
| Docker Compose | Manages the application services |

---

## 3. Project Development Workflow

Every project in this repository should follow a consistent workflow.

```text
Understand Requirements
         |
         v
Design Application Architecture
         |
         v
Create Application Code
         |
         v
Write Dockerfile
         |
         v
Configure Docker Compose
         |
         v
Configure Networks and Volumes
         |
         v
Build Docker Images
         |
         v
Run Containers
         |
         v
Test Application
         |
         v
Debug and Optimize
         |
         v
Document the Project
```

---

## 4. Project 1: Nginx Web Server

### Objective

Run a custom static website inside an Nginx Docker container.

### Concepts Covered

- Docker images.
- Docker containers.
- Port mapping.
- Bind mounts.
- Container logs.
- Docker networking.

### Project Structure

```text
01-nginx-web-server/
│
├── README.md
├── html/
│   └── index.html
└── compose.yaml
```

### HTML Example

Create `html/index.html`:

```html
<!DOCTYPE html>
<html>
<head>
    <title>Docker Web Server</title>
</head>
<body>
    <h1>Welcome to Docker Projects</h1>
    <p>This website is running inside an Nginx container.</p>
</body>
</html>
```

### Docker Compose Configuration

Create `compose.yaml`:

```yaml
services:
  nginx:
    image: nginx:stable-alpine
    container_name: nginx-project
    ports:
      - "8090:80"
    volumes:
      - ./html:/usr/share/nginx/html:ro
    restart: unless-stopped
```

### Run the Project

```bash
docker compose up -d
```

### Verify

```bash
docker compose ps
```

Open:

http://localhost:8090

Expected result: The custom HTML page should appear.

### Cleanup

```bash
docker compose down
```

---

## 5. Project 2: Node.js API with PostgreSQL

### Objective

Build a containerized Node.js backend API connected to a PostgreSQL database.

### Concepts Covered

- Dockerfile.
- Docker Compose.
- Multi-container applications.
- Environment variables.
- Docker networks.
- Named volumes.
- Database health checks.

### Project Architecture

```text
             Client
               |
               v
         Node.js API
               |
               v
          PostgreSQL
               |
               v
         Named Volume
```

### Project Structure

```text
02-node-postgres/
│
├── README.md
├── api/
│   ├── Dockerfile
│   ├── package.json
│   └── server.js
│
├── compose.yaml
├── .env.example
└── .dockerignore
```

### package.json

```json
{
  "name": "node-postgres-api",
  "version": "1.0.0",
  "main": "server.js",
  "scripts": {
    "start": "node server.js"
  },
  "dependencies": {
    "express": "^5.0.0",
    "pg": "^8.13.0"
  }
}
```

### server.js

```javascript
const express = require("express");
const { Pool } = require("pg");

const app = express();
const port = 3000;

const pool = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 5432),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD
});

app.get("/", (req, res) => {
    res.json({
        message: "Node.js API is running inside Docker"
    });
});

app.get("/health", async (req, res) => {
    try {
        await pool.query("SELECT 1");

        res.json({
            status: "healthy",
            database: "connected"
        });
    } catch (error) {
        res.status(503).json({
            status: "unhealthy",
            database: "disconnected"
        });
    }
});

app.listen(port, "0.0.0.0", () => {
    console.log(`API running on port ${port}`);
});
```

### Dockerfile

Create `api/Dockerfile`:

```dockerfile
FROM node:22-alpine AS dependencies

WORKDIR /app

COPY package.json ./

RUN npm install --omit=dev

FROM node:22-alpine AS runtime

WORKDIR /app

ENV NODE_ENV=production

COPY --from=dependencies /app/node_modules ./node_modules
COPY package.json ./
COPY server.js ./

USER node

EXPOSE 3000

CMD ["node", "server.js"]
```

### Environment Configuration

Create `.env.example`:

```env
DB_HOST=database
DB_PORT=5432
DB_NAME=appdb
DB_USER=appuser
DB_PASSWORD=change-this-local-password
```

Copy `.env.example` to `.env` and set a local development password.

Do not commit `.env` to Git.

### Docker Compose

Create `compose.yaml`:

```yaml
services:
  api:
    build:
      context: ./api
    container_name: node-api
    ports:
      - "3001:3000"
    environment:
      DB_HOST: database
      DB_PORT: 5432
      DB_NAME: ${DB_NAME:-appdb}
      DB_USER: ${DB_USER:-appuser}
      DB_PASSWORD: ${DB_PASSWORD:?Set DB_PASSWORD in .env}
    depends_on:
      database:
        condition: service_healthy
    networks:
      - backend
    restart: unless-stopped

  database:
    image: postgres:17-alpine
    container_name: postgres-db
    environment:
      POSTGRES_DB: ${DB_NAME:-appdb}
      POSTGRES_USER: ${DB_USER:-appuser}
      POSTGRES_PASSWORD: ${DB_PASSWORD:?Set DB_PASSWORD in .env}
    volumes:
      - postgres-data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U $${POSTGRES_USER} -d $${POSTGRES_DB}"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - backend
    restart: unless-stopped

networks:
  backend:
    driver: bridge

volumes:
  postgres-data:
```

### .dockerignore

```text
node_modules
npm-debug.log
.env
.git
```

### Run the Project

```bash
docker compose up --build -d
```

### Verify

```bash
docker compose ps
```

Check API logs:

```bash
docker compose logs api
```

Check database logs:

```bash
docker compose logs database
```

Test the API:

```bash
curl http://localhost:3001
```

Test database connectivity:

```bash
curl http://localhost:3001/health
```

Expected health response:

```json
{
  "status": "healthy",
  "database": "connected"
}
```

### Verify Persistent Data

```bash
docker volume ls
```

The `postgres-data` volume should exist.

Stop the project:

```bash
docker compose down
```

Start it again:

```bash
docker compose up -d
```

The named volume preserves database data across container recreation.

### Cleanup

```bash
docker compose down -v
```

**Warning:** This removes the project's named volume and its database data. Use only when you intentionally want to delete the lab data.

---

## 6. Project 3: Node.js API with Redis

### Objective

Build a Node.js application that uses Redis for caching.

### Concepts Covered

- Redis containers.
- Docker Compose.
- Internal service communication.
- Environment variables.
- Caching.
- Service dependencies.

### Architecture

```text
          Client
             |
             v
         Node.js API
             |
             v
           Redis
             |
             v
         Cache Data
```

### Project Structure

```text
03-node-redis/
│
├── README.md
├── Dockerfile
├── package.json
├── server.js
└── compose.yaml
```

### package.json

```json
{
  "name": "node-redis-api",
  "version": "1.0.0",
  "main": "server.js",
  "scripts": {
    "start": "node server.js"
  },
  "dependencies": {
    "express": "^5.0.0",
    "redis": "^4.7.0"
  }
}
```

### server.js

```javascript
const express = require("express");
const { createClient } = require("redis");

const app = express();
const port = 3000;

const redis = createClient({
    url: process.env.REDIS_URL || "redis://redis:6379"
});

redis.on("error", (error) => {
    console.error("Redis error:", error);
});

async function start() {
    await redis.connect();

    app.get("/", (req, res) => {
        res.json({
            message: "Node.js API with Redis"
        });
    });

    app.get("/cache", async (req, res) => {
        let value = await redis.get("visit-count");

        if (!value) {
            value = "0";
        }

        value = String(Number(value) + 1);

        await redis.set("visit-count", value);

        res.json({
            visits: Number(value)
        });
    });

    app.listen(port, "0.0.0.0", () => {
        console.log(`API running on port ${port}`);
    });
}

start().catch((error) => {
    console.error(error);
    process.exit(1);
});
```

### Dockerfile

```dockerfile
FROM node:22-alpine

WORKDIR /app

COPY package.json ./

RUN npm install --omit=dev

COPY server.js ./

USER node

EXPOSE 3000

CMD ["node", "server.js"]
```

### Docker Compose

```yaml
services:
  api:
    build: .
    ports:
      - "3002:3000"
    environment:
      REDIS_URL: redis://redis:6379
    depends_on:
      redis:
        condition: service_healthy
    networks:
      - backend
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 5
    networks:
      - backend
    restart: unless-stopped

networks:
  backend:
    driver: bridge
```

### Run the Project

```bash
docker compose up --build -d
```

### Test the API

```bash
curl http://localhost:3002
```

Test the cache endpoint multiple times:

```bash
curl http://localhost:3002/cache
```

Each request should increase the visit count.

### Cleanup

```bash
docker compose down
```

---

## 7. Project 4: React Frontend with Nginx

### Objective

Build a frontend application and serve the production build through Nginx.

### Concepts Covered

- Multi-stage builds.
- Frontend build tools.
- Nginx.
- Static file serving.
- Image optimization.
- Port mapping.

### Architecture

```text
       React Source Code
              |
              v
        Node.js Builder
              |
              v
        Production Files
              |
              v
          Nginx Image
              |
              v
         Browser Access
```

### Example Multi-Stage Dockerfile

```dockerfile
FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build

FROM nginx:alpine AS runtime

COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
```

The builder stage generates production frontend files.

The runtime stage serves those files using Nginx.

**Note:** This example assumes the frontend build output is stored in `dist`. Adjust the path if the framework uses another output directory.

---

## 8. Project 5: Python FastAPI with PostgreSQL

### Objective

Containerize a Python FastAPI backend and connect it to PostgreSQL.

### Concepts Covered

- Python Docker images.
- FastAPI.
- Dockerfile.
- Docker Compose.
- PostgreSQL.
- Named volumes.
- Health checks.
- Non-root users.

### Architecture

```text
             Client
               |
               v
           FastAPI
               |
               v
          PostgreSQL
               |
               v
          Named Volume
```

### Project Structure

```text
05-fastapi-postgres/
│
├── README.md
├── app/
│   ├── main.py
│   └── requirements.txt
├── Dockerfile
└── compose.yaml
```

### requirements.txt

```text
fastapi
uvicorn[standard]
psycopg[binary]
```

For production, pin and lock dependency versions.

### main.py

```python
import os

import psycopg
from fastapi import FastAPI

app = FastAPI()

def get_connection():
    return psycopg.connect(
        host=os.environ["DB_HOST"],
        port=os.environ.get("DB_PORT", "5432"),
        dbname=os.environ["DB_NAME"],
        user=os.environ["DB_USER"],
        password=os.environ["DB_PASSWORD"],
    )

@app.get("/")
def root():
    return {"message": "FastAPI is running inside Docker"}

@app.get("/health")
def health():
    try:
        with get_connection() as connection:
            connection.execute("SELECT 1")

        return {
            "status": "healthy",
            "database": "connected"
        }
    except Exception:
        return {
            "status": "unhealthy",
            "database": "disconnected"
        }
```

### Dockerfile

```dockerfile
FROM python:3.12-slim

WORKDIR /app

COPY app/requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

COPY app/ .

RUN useradd --create-home appuser

USER appuser

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Docker Compose

```yaml
services:
  api:
    build: .
    ports:
      - "8000:8000"
    environment:
      DB_HOST: database
      DB_PORT: 5432
      DB_NAME: appdb
      DB_USER: appuser
      DB_PASSWORD: ${DB_PASSWORD:?Set DB_PASSWORD in .env}
    depends_on:
      database:
        condition: service_healthy
    networks:
      - backend
    restart: unless-stopped

  database:
    image: postgres:17-alpine
    environment:
      POSTGRES_DB: appdb
      POSTGRES_USER: appuser
      POSTGRES_PASSWORD: ${DB_PASSWORD:?Set DB_PASSWORD in .env}
    volumes:
      - postgres-data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U $${POSTGRES_USER} -d $${POSTGRES_DB}"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - backend
    restart: unless-stopped

networks:
  backend:
    driver: bridge

volumes:
  postgres-data:
```

Create `.env`:

```env
DB_PASSWORD=change-this-local-password
```

Do not commit `.env` to Git.

### Run the Project

```bash
docker compose up --build -d
```

### Test

```bash
curl http://localhost:8000
```

Open the API documentation:

http://localhost:8000/docs

Test the health endpoint:

```bash
curl http://localhost:8000/health
```

### Cleanup

```bash
docker compose down
```

---

## 9. Project 6: Nginx Reverse Proxy with Multiple Backend Services

### Objective

Use Nginx as a reverse proxy in front of multiple backend services.

### Concepts Covered

- Reverse proxy.
- Docker networking.
- Service discovery.
- Port mapping.
- Multiple containers.
- Nginx configuration.

### Architecture

```text
                  Browser
                     |
                     v
                  Nginx
                     |
              Docker Network
                 /       \
                v         v
             API 1      API 2
```

### Why Use a Reverse Proxy?

A reverse proxy receives client requests and forwards them to backend services.

It can provide:

- A single entry point.
- Request routing.
- TLS termination.
- Centralized access logging.
- Additional security controls.

### Example Nginx Configuration

```nginx
server {
    listen 80;

    location /api/ {
        proxy_pass http://api:3000/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

In this example, requests under `/api/` are forwarded to the service named `api` on port `3000`.

The `api` hostname is resolved through Docker's user-defined network DNS.

---

## 10. Project 7: Complete Three-Tier Application

### Objective

Combine multiple Docker concepts into a single application architecture.

### Architecture

```text
                  Browser
                     |
                     v
                  Nginx
                     |
                     v
                Backend API
                  /     \
                 v       v
            PostgreSQL  Redis
                 |       |
                 v       v
              Volume    Cache
```

### Components

| Service | Technology | Purpose |
|---|---|---|
| Frontend | React | User interface |
| Reverse Proxy | Nginx | Routes HTTP requests |
| Backend | Node.js or FastAPI | Business logic |
| Database | PostgreSQL | Persistent data |
| Cache | Redis | Fast data access |

### Concepts Applied

- Multi-stage Dockerfiles.
- Docker Compose.
- Named volumes.
- User-defined bridge networks.
- Environment variables.
- Health checks.
- Non-root users.
- Image scanning.
- Resource limits.
- Reverse proxy configuration.

This project represents a realistic starting point for containerized application development.

---

## 11. Common Commands for Docker Projects

| Command | Purpose |
|---|---|
| `docker compose up -d` | Start project services |
| `docker compose up --build -d` | Build images and start services |
| `docker compose ps` | List project containers |
| `docker compose logs` | View service logs |
| `docker compose logs -f api` | Follow API logs |
| `docker compose exec api sh` | Open a shell inside the API container |
| `docker compose restart` | Restart project services |
| `docker compose stop` | Stop services |
| `docker compose down` | Stop and remove project containers and networks |
| `docker compose down -v` | Also remove Compose-managed named volumes |
| `docker images` | List local images |
| `docker volume ls` | List volumes |
| `docker network ls` | List networks |

---

## 12. Troubleshooting

| Problem | Possible Cause | How to Investigate |
|---|---|---|
| Container exits | Application error or missing configuration | `docker compose logs` |
| API cannot connect to database | Incorrect hostname, credentials, or database readiness | Inspect environment variables and database logs |
| Port already in use | Another process or container uses the port | Choose another host port |
| Image build fails | Dockerfile or build-context issue | Review build output and `.dockerignore` |
| Data disappears | Data was stored in the container writable layer | Use a named volume |
| Service hostname not resolved | Containers are not connected to the same user-defined network | Inspect Docker networks |
| Permission denied | Incorrect ownership or user permissions | Inspect file permissions and configured user |
| Application is unhealthy | Failed health check or dependency issue | Inspect health status and service logs |

---

## 13. Production Considerations

### Security

- Use trusted base images.
- Run containers as non-root users.
- Scan images for vulnerabilities.
- Do not store secrets in images.
- Restrict network access.
- Avoid privileged containers.

### Reliability

- Add health checks.
- Use restart policies where appropriate.
- Keep persistent data in volumes.
- Back up databases.
- Monitor application logs.

### Image Optimization

- Use multi-stage builds.
- Exclude unnecessary files with `.dockerignore`.
- Pin dependency versions.
- Use small and maintained runtime images.

### Configuration

- Keep configuration outside application images.
- Use environment-specific settings.
- Use dedicated secrets managers for production credentials.
- Never commit real `.env` files.

### Resource Management

- Set CPU and memory limits where appropriate.
- Monitor resource usage.
- Avoid unnecessary containers and services.
- Configure storage and log retention.

---

## 14. Project Documentation Standard

Every project in this repository should contain a README with the following sections:

1. Project Overview.
2. Learning Objectives.
3. Architecture Diagram.
4. Technologies Used.
5. Project Structure.
6. Prerequisites.
7. Environment Configuration.
8. Dockerfile Explanation.
9. Docker Compose Explanation.
10. How to Build and Run.
11. How to Test.
12. How to Inspect Logs.
13. Troubleshooting.
14. Cleanup.
15. Security Considerations.

The goal is to make every project understandable and executable without requiring a video tutorial.

---

## 15. What We Learned

After completing these projects, you should be able to:

- Containerize static websites.
- Run backend applications inside Docker.
- Connect APIs with databases.
- Use Redis for caching.
- Build frontend production images.
- Use multi-stage builds.
- Configure reverse proxies.
- Manage multiple containers using Compose.
- Persist database data.
- Apply Docker security practices.
- Troubleshoot real-world containerized applications.

---

## 16. Recommended Project Completion Order

Complete projects in the following order:

| Order | Project | Difficulty |
|---|---|---|
| 1 | Nginx Web Server | Beginner |
| 2 | Node.js API + PostgreSQL | Intermediate |
| 3 | Node.js API + Redis | Intermediate |
| 4 | React + Nginx | Intermediate |
| 5 | FastAPI + PostgreSQL | Intermediate |
| 6 | Nginx Reverse Proxy | Advanced |
| 7 | Complete Three-Tier Application | Advanced |

---

## 17. Official Documentation

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose](https://docs.docker.com/compose/)
- [Dockerfile Reference](https://docs.docker.com/reference/dockerfile/)
- [Docker Networking](https://docs.docker.com/engine/network/)
- [Docker Volumes](https://docs.docker.com/engine/storage/volumes/)
- [Docker Security](https://docs.docker.com/engine/security/)

---
