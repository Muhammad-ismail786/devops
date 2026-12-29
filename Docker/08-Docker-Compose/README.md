# Docker Compose

## Learning Objectives

By the end of this topic, you should be able to:

- Understand what Docker Compose is and why it is used.
- Explain the difference between Docker CLI and Docker Compose.
- Understand Compose YAML structure.
- Define and configure services.
- Configure networks and volumes.
- Manage environment variables.
- Understand service dependencies and startup order.
- Build application images using Compose.
- Start, stop, inspect, and remove Compose applications.
- Understand health checks and service readiness.
- Use Docker Compose for multi-container applications.
- Apply Docker Compose security and production best practices.

---

## 1. Introduction to Docker Compose

### What Is Docker Compose?

Docker Compose is a tool for defining and running multi-container Docker applications.

It allows developers to describe an application's services, networks, volumes, and configuration in a YAML file.

Instead of running multiple `docker run` commands manually, we can define everything in a single Compose configuration file.

The default filename is:

```text
compose.yaml
```

Docker also supports:

```text
compose.yml
docker-compose.yaml
docker-compose.yml
```

For new projects, prefer `compose.yaml`.

### Why Do We Need Docker Compose?

Imagine a backend application containing:

- Node.js API.
- PostgreSQL database.
- Redis cache.
- Nginx reverse proxy.

Without Docker Compose, we would need separate commands to create and configure every container.

We would also need to manage:

- Container names.
- Networks.
- Volumes.
- Environment variables.
- Port mappings.
- Service dependencies.

Docker Compose manages these configurations together.

### Without Docker Compose

```text
Developer
    |
    +---- docker run PostgreSQL
    |
    +---- docker run Redis
    |
    +---- docker run Node.js API
    |
    +---- docker run Nginx
```

Every service requires separate configuration and management.

### With Docker Compose

```text
             Developer
                 |
                 |
                 v
             compose.yaml
                 |
                 |
             docker compose up
                 |
                 v
          Docker Compose
                 |
       +---------+---------+
       |         |         |
       v         v         v
   PostgreSQL  Redis    Node.js API
       |         |         |
       +---------+---------+
                 |
                 v
              Nginx
```

One configuration file manages the application services.

---

## 2. Docker Compose Architecture

Docker Compose reads the YAML configuration and communicates with the Docker Engine to create and manage the required resources.

```text
             compose.yaml
                  |
                  |
                  v
           Docker Compose CLI
                  |
                  |
                  v
             Docker API
                  |
                  |
                  v
             Docker Engine
                  |
       +----------+----------+
       |          |          |
       v          v          v
   Containers  Networks   Volumes
       |
       v
 Running Application
```

### Important Components

**Compose File**

A YAML file describing the application's configuration.

**Services**

Define the containers that make up an application.

**Networks**

Define how application services communicate.

**Volumes**

Define persistent storage for application data.

**Environment Variables**

Provide configuration values to services.

**Dependencies**

Define relationships between services and their startup order.

---

## 3. Understanding Compose YAML Structure

A Compose file uses YAML syntax.

Example:

```yaml
services:
  web:
    image: nginx
    ports:
      - "8080:80"

  database:
    image: postgres:17
    environment:
      POSTGRES_PASSWORD: example
```

### Explanation

**services**

Defines the application services.

**web**

The service name. Docker Compose creates a container for this service.

**image**

Specifies which Docker image to use.

**ports**

Publishes container ports to the host.

**environment**

Defines environment variables inside the container.

### Important YAML Rules

- Use spaces for indentation.
- Do not use tabs for indentation.
- Keep child properties correctly indented.
- Use quotes for port mappings.
- YAML indentation determines the configuration structure.

---

## 4. Compose Services

### What Is a Service?

A service represents an application component defined in the Compose file.

Each service typically runs one or more containers.

Example:

```yaml
services:
  api:
    image: nginx

  database:
    image: postgres:17

  redis:
    image: redis:7
```

Here we have three services:

- `api`
- `database`
- `redis`

Compose manages these services as one application.

### Service Configuration

Common service properties include:

| Property | Purpose |
|---|---|
| image | Selects an existing image |
| build | Builds an image from a Dockerfile |
| container_name | Sets an explicit container name |
| ports | Publishes container ports |
| environment | Defines environment variables |
| env_file | Loads environment variables from a file |
| volumes | Mounts storage |
| networks | Connects services to networks |
| depends_on | Defines service dependencies |
| restart | Configures restart behavior |
| command | Overrides the default command |
| healthcheck | Defines service health checks |
| deploy | Defines deployment-related configuration |

---

## 5. Compose Networks

Compose automatically creates a default network for an application unless networking is configured differently.

Services on the same Compose network can communicate using their service names.

Example:

```yaml
services:
  api:
    image: nginx

  database:
    image: postgres:17
```

The API service can reach the database service using:

```text
database:5432
```

It does not need the database container's IP address.

### Network Architecture

```text
            Compose Network
                   |
          +--------+--------+
          |                 |
          v                 v
      API Service      Database Service
          |                 |
          +-----------------+
                   |
             Service DNS
```

### Custom Network Example

```yaml
services:
  api:
    image: nginx
    networks:
      - backend

  database:
    image: postgres:17
    networks:
      - backend

networks:
  backend:
    driver: bridge
```

Both services share the `backend` network.

---

## 6. Compose Volumes

Volumes provide persistent storage for services.

Example:

```yaml
services:
  database:
    image: postgres:17
    volumes:
      - postgres-data:/var/lib/postgresql/data

volumes:
  postgres-data:
```

Explanation:

- `postgres-data` is a named volume.
- `/var/lib/postgresql/data` is the PostgreSQL data directory inside the container.
- Docker manages the volume independently of the container lifecycle.

### Volume Architecture

```text
          PostgreSQL Service
                  |
                  |
                  v
          /var/lib/postgresql/data
                  |
                  |
                  v
            Docker Volume
             postgres-data
                  |
                  v
            Persistent Data
```

Important:

Removing a Compose container does not automatically delete its named volume.

However, `docker compose down -v` removes Compose-managed named volumes and attached anonymous volumes. Use it carefully.

---

## 7. Environment Configuration

Environment variables allow applications to receive configuration without hardcoding settings.

Example:

```yaml
services:
  api:
    image: nginx
    environment:
      APP_ENV: production
      PORT: 3000
```

### Using an env_file

Create a file named `.env`:

```env
APP_ENV=development
PORT=3000
```

Compose can also use `.env` for variable interpolation.

To pass variables into a container, configure:

```yaml
services:
  api:
    image: nginx
    env_file:
      - .env
```

### Variable Interpolation Example

```yaml
services:
  api:
    image: nginx
    ports:
      - "${HOST_PORT:-8080}:80"
```

Explanation:

- `${HOST_PORT}` reads a variable.
- `:-8080` provides a default when the variable is unset or empty.
- The container port remains `80`.

Important:

- Keep sensitive `.env` files out of Git.
- Add `.env` to `.gitignore`.
- Use appropriate secrets management for production credentials.
- Do not assume a `.env` file is automatically passed into every container; configure `environment` or `env_file` when needed.

---

## 8. Service Dependencies with depends_on

### What Is depends_on?

`depends_on` defines a dependency between Compose services.

Example:

```yaml
services:
  api:
    image: nginx
    depends_on:
      - database

  database:
    image: postgres:17
```

This tells Compose to start the database service before starting the API service.

Important:

Basic `depends_on` controls startup order. It does not guarantee that the database is ready to accept connections.

### Waiting for Service Health

Use a health check with a dependency condition.

Example:

```yaml
services:
  api:
    image: nginx
    depends_on:
      database:
        condition: service_healthy

  database:
    image: postgres:17
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: example
      POSTGRES_DB: appdb
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d appdb"]
      interval: 5s
      timeout: 3s
      retries: 5
```

Now Compose waits for the database health check to succeed before starting the dependent API service.

Important:

A healthy database does not automatically guarantee that every application-level operation will succeed. Applications should still implement connection retries and error handling.

---

## 9. Building Images with Docker Compose

Compose can build an image using a Dockerfile.

Example project structure:

```text
my-app/
|
|-- compose.yaml
|-- Dockerfile
|-- package.json
|-- server.js
```

Compose configuration:

```yaml
services:
  api:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
```

Explanation:

- `build` tells Compose to build an image.
- `context` specifies the build context.
- `dockerfile` specifies the Dockerfile name.

Build the image:

```bash
docker compose build
```

Build and start the service:

```bash
docker compose up --build
```

---

## 10. Docker Compose Lifecycle Commands

### Start Services

```bash
docker compose up
```

Purpose:

Creates and starts the services defined in the Compose file.

### Start in Detached Mode

```bash
docker compose up -d
```

Purpose:

Starts services in the background.

### Build and Start

```bash
docker compose up --build -d
```

Purpose:

Builds or rebuilds images before starting services.

### List Services

```bash
docker compose ps
```

Purpose:

Displays containers belonging to the Compose project.

### View Logs

```bash
docker compose logs
```

Purpose:

Displays logs from all Compose services.

### Follow Logs

```bash
docker compose logs -f
```

Purpose:

Continuously displays new log output.

### View Logs for One Service

```bash
docker compose logs api
```

Purpose:

Displays logs for the selected service.

### Stop Services

```bash
docker compose stop
```

Purpose:

Stops running services without removing their containers.

### Start Existing Services

```bash
docker compose start
```

Purpose:

Starts previously created stopped containers.

### Restart Services

```bash
docker compose restart
```

Purpose:

Restarts Compose-managed services.

### Remove Application Containers and Networks

```bash
docker compose down
```

Purpose:

Stops and removes Compose containers and project networks.

Important:

Named volumes are preserved by default.

### Remove Containers, Networks, and Volumes

```bash
docker compose down -v
```

Purpose:

Also removes Compose-managed named and attached anonymous volumes.

Warning:

This can permanently delete application data. Do not use it when persistent data must be preserved.

---

## 11. Hands-on Lab: Node.js API and PostgreSQL with Docker Compose

In this lab, we will run a Node.js API and PostgreSQL database using one Compose file.

### Project Architecture

```text
             Browser / Client
                    |
                    |
               localhost:3000
                    |
                    v
              Node.js API
                    |
                    |
             Compose Network
                    |
                    v
               PostgreSQL
                    |
                    v
              Docker Volume
```

### Project Structure

```text
Compose-Node-Postgres/
|
|-- compose.yaml
|-- Dockerfile
|-- .dockerignore
|-- .env
|-- package.json
|-- server.js
```

### Step 1: Create the Project Directory

```bash
mkdir Compose-Node-Postgres
cd Compose-Node-Postgres
```

Purpose:

Creates and opens the application directory.

### Step 2: Create package.json

```json
{
  "name": "compose-node-postgres",
  "version": "1.0.0",
  "description": "Node.js API with PostgreSQL using Docker Compose",
  "main": "server.js",
  "scripts": {
    "start": "node server.js"
  },
  "dependencies": {
    "express": "^5.1.0",
    "pg": "^8.16.3"
  }
}
```

### Step 3: Create server.js

```javascript
const express = require("express");
const { Pool } = require("pg");

const app = express();

const PORT = process.env.PORT || 3000;

const pool = new Pool({
    host: process.env.DB_HOST || "database",
    port: Number(process.env.DB_PORT || 5432),
    user: process.env.DB_USER || "app",
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || "appdb"
});

app.get("/", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW() AS current_time");

        res.json({
            message: "Node.js API connected to PostgreSQL!",
            database: "connected",
            currentTime: result.rows[0].current_time
        });
    } catch (error) {
        console.error("Database connection failed:", error.message);

        res.status(503).json({
            message: "Database is temporarily unavailable"
        });
    }
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`API running on port ${PORT}`);
});
```

### Step 4: Create Dockerfile

```dockerfile
FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install --omit=dev

ENV NODE_ENV=production

COPY . .

EXPOSE 3000

CMD ["node", "server.js"]
```

### Step 5: Create .dockerignore

```text
node_modules
.git
.env
npm-debug.log
coverage
```

### Step 6: Create .env

```env
POSTGRES_USER=app
POSTGRES_PASSWORD=local-dev-password
POSTGRES_DB=appdb
API_PORT=3000
```

Important:

These are local development credentials only. Do not use these example credentials in production.

### Step 7: Create compose.yaml

```yaml
services:
  api:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - "${API_PORT:-3000}:3000"
    environment:
      PORT: 3000
      DB_HOST: database
      DB_PORT: 5432
      DB_USER: ${POSTGRES_USER}
      DB_PASSWORD: ${POSTGRES_PASSWORD}
      DB_NAME: ${POSTGRES_DB}
    depends_on:
      database:
        condition: service_healthy
    networks:
      - backend

  database:
    image: postgres:17
    environment:
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: ${POSTGRES_DB}
    volumes:
      - postgres-data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB}"]
      interval: 5s
      timeout: 3s
      retries: 5
    networks:
      - backend

networks:
  backend:
    driver: bridge

volumes:
  postgres-data:
```

### Step 8: Start the Application

```bash
docker compose up --build -d
```

Purpose:

- Builds the Node.js API image.
- Creates the Compose network.
- Creates the PostgreSQL volume.
- Starts the database and API services.
- Waits for the database health check before starting the API.

### Step 9: Verify Running Services

```bash
docker compose ps
```

Expected result:

You should see two services:

- `api`
- `database`

The database should report a healthy status once its health check succeeds.

### Step 10: Check Application Logs

```bash
docker compose logs
```

Or:

```bash
docker compose logs api
```

Expected output should include:

```text
API running on port 3000
```

### Step 11: Test the API

Open:

```text
http://localhost:3000
```

Expected JSON response:

```json
{
  "message": "Node.js API connected to PostgreSQL!",
  "database": "connected",
  "currentTime": "..."
}
```

Alternatively:

```bash
curl http://localhost:3000
```

### Step 12: Verify the Database

```bash
docker compose exec database psql -U app -d appdb -c "SELECT NOW();"
```

Purpose:

Executes a PostgreSQL query inside the running database service.

Expected result:

PostgreSQL returns the current database server time.

### Step 13: Inspect Compose Services

```bash
docker compose config
```

Purpose:

Displays the resolved Compose configuration after variable interpolation and configuration merging.

Important:

The resolved output may contain sensitive values. Do not share it publicly or commit it to Git.

### Step 14: Stop and Remove the Application

```bash
docker compose down
```

Purpose:

Stops and removes the application containers and project network.

The named PostgreSQL volume remains available.

### Step 15: Start the Application Again

```bash
docker compose up -d
```

Purpose:

Starts the application again using the existing configuration and persistent volume.

Verify:

```bash
docker compose ps
```

Test:

```bash
curl http://localhost:3000
```

The API should connect to the existing PostgreSQL database.

### Step 16: Final Cleanup

After completing the lab:

```bash
docker compose down -v
```

Purpose:

Removes the lab containers, project network, and named volume.

Warning:

The PostgreSQL data stored in the lab volume will be deleted.

Run this only when you no longer need the lab database.

---

## 12. Verification Checklist

After completing the lab, verify:

- [ ] Compose YAML file was created successfully.
- [ ] Node.js image was built.
- [ ] PostgreSQL service started.
- [ ] Database health check succeeded.
- [ ] API service started.
- [ ] Both services joined the backend network.
- [ ] API communicated with PostgreSQL using the service name.
- [ ] API returned a successful HTTP response.
- [ ] PostgreSQL data used a named volume.
- [ ] `docker compose down` preserved the named volume.
- [ ] The application started again successfully.

---

## 13. Common Problems and Troubleshooting

| Symptom | Possible Cause | How to Investigate |
|---|---|---|
| Compose file not found | Wrong working directory | Check current directory and Compose filename |
| YAML parsing error | Incorrect indentation or syntax | Review YAML formatting |
| Container exits | Main process ended or application error | Run `docker compose logs` |
| Port unavailable | Host port already in use | Check existing containers and host processes |
| Image build fails | Dockerfile or build-context issue | Review build output and `.dockerignore` |
| Database connection refused | Database not ready or incorrect configuration | Check database logs and health status |
| API cannot resolve database | Services are not on a shared network | Inspect Compose networks |
| Environment variable missing | Incorrect `.env` or interpolation | Run `docker compose config` carefully |
| Data disappears | Volume not configured or deleted | Inspect Compose volume configuration |
| Dependency starts too early | Health check or dependency configuration missing | Review `depends_on` |

Useful diagnostic commands:

```bash
docker compose ps
docker compose logs
docker compose logs api
docker compose logs database
docker compose config
docker compose exec database psql -U app -d appdb
docker network ls
docker volume ls
```

---

## 14. Production Considerations

### Security

- Never commit production credentials to Git.
- Protect `.env` files.
- Use Docker secrets or an appropriate external secrets manager.
- Avoid exposing database ports publicly.
- Run services with least privilege.
- Use trusted and maintained base images.

### Reliability

- Configure health checks.
- Implement application-level connection retries.
- Use persistent volumes for important data.
- Establish database backup and recovery procedures.
- Understand restart policies.
- Avoid assuming that startup order guarantees service readiness.

### Resource Management

- Set appropriate CPU and memory limits.
- Monitor resource usage.
- Avoid unnecessary services.
- Monitor disk usage of persistent volumes.

### Image Management

- Pin image versions intentionally.
- Avoid depending on floating `latest` tags.
- Scan images for vulnerabilities.
- Rebuild images when security updates are required.

### Operational Best Practices

- Keep Compose files organized.
- Separate development and production configurations when needed.
- Use meaningful service and volume names.
- Document environment variables.
- Keep secrets out of resolved configuration output.
- Use `docker compose down` carefully.
- Never use `docker compose down -v` when persistent data must be retained.
- Test backup and restore procedures.

### Development vs Production

Docker Compose is excellent for local development, testing, and many single-host deployments.

For larger distributed production environments, evaluate orchestration platforms such as Kubernetes or Docker Swarm based on operational requirements.

---

## 15. What We Learned

In this topic, we covered:

- Docker Compose fundamentals.
- Compose architecture.
- Compose YAML structure.
- Services.
- Networks.
- Volumes.
- Environment configuration.
- Service dependencies.
- Health checks.
- Image building.
- Compose lifecycle commands.
- Multi-container application deployment.
- Troubleshooting.
- Production best practices.

---

## 16. Practice Exercises

### Beginner

1. Create a Compose file with an Nginx service.
2. Publish Nginx on host port 8086.
3. Start the service using detached mode.
4. Check the service using `docker compose ps`.
5. View its logs.
6. Remove the application using `docker compose down`.

### Intermediate

1. Create a Node.js API and PostgreSQL application.
2. Add a custom bridge network.
3. Add a named volume for PostgreSQL.
4. Configure environment variables.
5. Add a PostgreSQL health check.
6. Configure `depends_on` with `service_healthy`.
7. Verify communication using the database service name.

### Advanced

1. Add Redis to the application.
2. Add an Nginx reverse proxy.
3. Create separate frontend and backend networks.
4. Prevent the database from being published to the host.
5. Add health checks to application services.
6. Implement a production-oriented Compose configuration.
7. Design a database backup and restore strategy.

---

## 17. Official Documentation

- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Compose File Reference](https://docs.docker.com/reference/compose-file/)
- [Compose Services](https://docs.docker.com/reference/compose-file/services/)
- [Compose Networks](https://docs.docker.com/reference/compose-file/networks/)
- [Compose Volumes](https://docs.docker.com/reference/compose-file/volumes/)
- [Compose Environment Variables](https://docs.docker.com/compose/how-tos/environment-variables/)
- [Compose Startup Order](https://docs.docker.com/compose/how-tos/startup-order/)
- [Docker Compose CLI](https://docs.docker.com/reference/cli/docker/compose/)

---
