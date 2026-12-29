# Dockerfile

## Learning Objectives

By the end of this topic, you should be able to:

- Understand what a Dockerfile is and why it is used.
- Explain how Docker builds an image from a Dockerfile.
- Understand `FROM`, `WORKDIR`, `COPY`, `RUN`, `ENV`, `EXPOSE`, `CMD`, and `ENTRYPOINT`.
- Understand build context and `.dockerignore`.
- Explain Docker image layers and build cache.
- Write a Dockerfile for a Node.js application.
- Build, inspect, and run a custom Docker image.
- Apply Dockerfile security and production best practices.

---

## 1. Introduction to Dockerfile

### What Is a Dockerfile?

A Dockerfile is a text file containing instructions that Docker uses to build a Docker image.

Instead of manually installing dependencies, copying application files, and configuring an environment inside a container, we define these steps in a Dockerfile.

Docker reads the instructions and builds an image automatically.

### Why Do We Need a Dockerfile?

Without a Dockerfile:

- Developers manually configure environments.
- Different developers may install different dependency versions.
- Deployment steps become repetitive.
- Reproducing an environment becomes difficult.

With a Dockerfile:

- Application environments can be defined as code.
- Builds can be repeated consistently.
- Dependencies can be installed automatically.
- Images can be shared across development, testing, and production.

### Dockerfile Workflow

```text
        Application Source Code
                  |
                  v
             Dockerfile
                  |
                  v
             docker build
                  |
                  v
              Docker Image
                  |
                  v
              docker run
                  |
                  v
           Docker Container
                  |
                  v
          Running Application
```

### Real-World Example

Imagine a Node.js backend application.

It requires:

- Node.js runtime.
- Application source code.
- npm dependencies.
- Environment configuration.
- A command to start the server.

A Dockerfile defines these requirements so Docker can build a reusable image.

---

## 2. Dockerfile Instructions

A Dockerfile consists of instructions. Each instruction defines a particular step in the image-building process.

### 2.1 FROM

`FROM` defines the base image.

Every normal Dockerfile starts with a `FROM` instruction.

Example:

```dockerfile
FROM node:22-alpine
```

Explanation:

- `node` is the image name.
- `22` is the Node.js major version.
- `alpine` identifies the Alpine Linux-based image variant.

Real-world use:

Use an appropriate runtime image as the starting point for your application.

### 2.2 WORKDIR

`WORKDIR` defines the working directory inside the image.

Example:

```dockerfile
WORKDIR /app
```

Docker creates the directory if it does not exist and uses it for subsequent relative instructions.

Real-world use:

Keep application files organized inside `/app`.

### 2.3 COPY

`COPY` copies files from the build context into the image.

Example:

```dockerfile
COPY package*.json ./
```

Explanation:

- `package*.json` matches package-related JSON files, such as `package.json` and `package-lock.json`.
- `./` means the current working directory inside the image.

Another example:

```dockerfile
COPY . .
```

This copies the remaining application files into the working directory.

### 2.4 RUN

`RUN` executes a command during image building.

Example:

```dockerfile
RUN npm install
```

This installs application dependencies while building the image.

Important:

`RUN` executes during image build, not every time a container starts.

### 2.5 ENV

`ENV` defines environment variables inside the image.

Example:

```dockerfile
ENV NODE_ENV=production
```

Another example:

```dockerfile
ENV PORT=3000
```

Real-world use:

Configure application settings without hardcoding them into application source code.

Sensitive credentials should not be stored in Dockerfile `ENV` instructions.

### 2.6 EXPOSE

`EXPOSE` documents the port on which the application expects to listen.

Example:

```dockerfile
EXPOSE 3000
```

Important:

`EXPOSE` does not publish the port to the host machine.

To publish a port, use:

```bash
docker run -p 3000:3000 my-node-app
```

### 2.7 CMD

`CMD` defines the default command or arguments executed when a container starts.

Example:

```dockerfile
CMD ["node", "server.js"]
```

Important:

- `CMD` runs when the container starts.
- A command supplied to `docker run` can replace the default `CMD`.
- Prefer the JSON array form for predictable signal handling.

### 2.8 ENTRYPOINT

`ENTRYPOINT` defines the main executable for a container.

Example:

```dockerfile
ENTRYPOINT ["node", "server.js"]
```

It is useful when a container should always run a particular executable.

### CMD vs ENTRYPOINT

| CMD | ENTRYPOINT |
|---|---|
| Defines the default command or arguments | Defines the main executable |
| Can be replaced by a command supplied to `docker run` | Normally remains the executable |
| Useful for default startup behavior | Useful for fixed container behavior |

Example:

```dockerfile
ENTRYPOINT ["node"]
CMD ["server.js"]
```

Docker runs:

```bash
node server.js
```

If you execute:

```bash
docker run my-node-app another.js
```

Docker runs:

```bash
node another.js
```

---

## 3. Docker Build Context

### What Is Build Context?

Build context is the set of files and directories that Docker can access during an image build.

When we execute:

```bash
docker build -t my-node-app .
```

The final `.` means the current directory is the build context.

Docker sends the build context to the builder.

### Build Context Diagram

```text
Project Directory
       |
       v
+-----------------------+
| package.json          |
| package-lock.json     |
| server.js             |
| Dockerfile            |
| .dockerignore         |
| node_modules/         |
+-----------------------+
       |
       | docker build .
       v
   Build Context
       |
       v
   Docker Builder
       |
       v
    Docker Image
```

Important:

A file outside the build context cannot normally be copied using `COPY`.

Keep the build context as small as practical.

---

## 4. Docker Image Layers

### What Are Image Layers?

Docker images are built using layers.

Many Dockerfile instructions create filesystem layers or contribute image configuration.

Example:

```dockerfile
FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

CMD ["node", "server.js"]
```

Conceptual layer structure:

```text
+-----------------------------+
| CMD configuration           |
+-----------------------------+
| Application source files     |
+-----------------------------+
| Installed npm dependencies   |
+-----------------------------+
| package.json and lock file   |
+-----------------------------+
| Working directory metadata   |
+-----------------------------+
| Node.js base image            |
+-----------------------------+
```

Each layer builds upon the previous image state.

### Why Are Layers Important?

- They make image construction reusable.
- They allow Docker to reuse cached build steps.
- They can reduce build time.
- They help identify which build steps changed.

---

## 5. Docker Build Cache

### What Is Build Cache?

Docker can reuse the result of previous build instructions when the relevant instruction and its inputs have not changed.

This avoids repeating unnecessary work.

Example:

```dockerfile
FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

CMD ["node", "server.js"]
```

If only `server.js` changes, Docker may reuse the dependency installation result.

However, if `package.json` or `package-lock.json` changes, Docker may need to run `npm install` again.

### Recommended Instruction Order

1. Copy dependency definition files.
2. Install dependencies.
3. Copy application source code.

This structure helps Docker reuse dependency installation during source-code changes.

### Build Cache Diagram

```text
First Build
    |
    v
FROM
    |
    v
WORKDIR
    |
    v
COPY package files
    |
    v
RUN npm install
    |
    v
COPY source code
    |
    v
Image Created


Second Build (only server.js changed)
    |
    v
FROM            CACHED
    |
    v
WORKDIR         CACHED
    |
    v
COPY packages   CACHED
    |
    v
RUN npm install CACHED
    |
    v
COPY source     REBUILT
    |
    v
Updated Image
```

---

## 6. .dockerignore

### What Is .dockerignore?

`.dockerignore` is a file that tells Docker which files and directories to exclude from the build context.

It works similarly to `.gitignore`, but it controls which files are sent as part of the Docker build context.

Example:

```text
node_modules
.git
.env
npm-debug.log
coverage
dist
```

### Why Do We Need It?

- Prevent unnecessary files from entering the build context.
- Reduce build context size.
- Avoid accidentally copying local dependencies.
- Reduce the risk of including sensitive files.
- Improve build efficiency.

Important:

`.dockerignore` is not a complete secrets-management solution. Use build secrets for sensitive build-time credentials.

---

## 7. Dockerfile vs Docker Image vs Container

| Dockerfile | Docker Image | Docker Container |
|---|---|---|
| Instructions | Built template | Running or created instance |
| Used to build images | Used to create containers | Runs applications |
| Text file | Image artifact | Isolated environment |

Workflow:

```text
Dockerfile
    |
    | docker build
    v
Docker Image
    |
    | docker run
    v
Docker Container
    |
    v
Application Running
```

---

## 8. Hands-on Lab: Build a Node.js Application

In this lab, we will create a small Node.js HTTP application, write a Dockerfile, build a custom image, and run a container.

### Project Structure

```text
Dockerfile-Node-App/
|
|-- Dockerfile
|-- .dockerignore
|-- package.json
|-- package-lock.json
|-- server.js
```

### Step 1: Create the Project Directory

```bash
mkdir Dockerfile-Node-App
cd Dockerfile-Node-App
```

Purpose:

- `mkdir` creates the project directory.
- `cd` enters the project directory.

### Step 2: Create package.json

Create a file named `package.json`:

```json
{
  "name": "dockerfile-node-app",
  "version": "1.0.0",
  "description": "A simple Node.js application running inside Docker",
  "main": "server.js",
  "scripts": {
    "start": "node server.js"
  }
}
```

### Step 3: Create server.js

Create a file named `server.js`:

```javascript
const http = require("http");

const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
    res.writeHead(200, {
        "Content-Type": "application/json"
    });

    res.end(JSON.stringify({
        message: "Hello from Docker!",
        application: "Node.js",
        status: "running"
    }));
});

server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});
```

Explanation:

- `http` creates a basic HTTP server.
- `process.env.PORT` reads the port from an environment variable.
- `3000` is the default port.
- `0.0.0.0` allows the server to listen on all container network interfaces.
- The server returns a JSON response.

### Step 4: Generate package-lock.json

Run:

```bash
npm install --package-lock-only
```

Purpose:

Generates a lock file for reproducible dependency metadata. This application has no external npm dependencies.

### Step 5: Create Dockerfile

Create a file named `Dockerfile`:

```dockerfile
FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install --omit=dev

ENV NODE_ENV=production
ENV PORT=3000

COPY . .

EXPOSE 3000

CMD ["node", "server.js"]
```

Explanation:

| Instruction | Purpose |
|---|---|
| FROM | Uses Node.js 22 Alpine as the base image |
| WORKDIR | Sets `/app` as the working directory |
| COPY | Copies package files |
| RUN | Installs production dependencies |
| ENV | Defines application environment variables |
| COPY | Copies application source code |
| EXPOSE | Documents port 3000 |
| CMD | Starts the Node.js application |

### Step 6: Create .dockerignore

Create a file named `.dockerignore`:

```text
node_modules
.git
.env
npm-debug.log
coverage
```

Purpose:

Excludes unnecessary and potentially sensitive files from the build context.

### Step 7: Build the Docker Image

```bash
docker build -t my-node-app:v1 .
```

Purpose:

- `docker build` builds an image.
- `-t` assigns a name and tag.
- `my-node-app:v1` is the image name and version.
- `.` specifies the current build context.

Expected result:

Docker processes the Dockerfile and creates a custom image.

### Step 8: Verify the Image

```bash
docker images
```

Purpose:

Lists locally available images.

Expected result:

You should find an image named `my-node-app` with tag `v1`.

### Step 9: Run the Container

```bash
docker run -d -p 3000:3000 --name node-app-container my-node-app:v1
```

Purpose:

- `-d` runs the container in detached mode.
- `-p 3000:3000` maps host port 3000 to container port 3000.
- `--name` assigns a container name.
- `my-node-app:v1` specifies the image.

### Step 10: Verify the Running Container

```bash
docker ps
```

Expected result:

You should see `node-app-container` in the running containers list.

### Step 11: Test the Application

Open:

```text
http://localhost:3000
```

Expected JSON response:

```json
{
  "message": "Hello from Docker!",
  "application": "Node.js",
  "status": "running"
}
```

Alternatively, use:

```bash
curl http://localhost:3000
```

### Step 12: Check Container Logs

```bash
docker logs node-app-container
```

Expected output:

```text
Server running on port 3000
```

### Step 13: Inspect the Image

```bash
docker image inspect my-node-app:v1
```

Purpose:

Displays image configuration, metadata, layers, and other details.

### Step 14: Inspect Image History

```bash
docker history my-node-app:v1
```

Purpose:

Displays the image's build history and layer information.

### Step 15: Test a Custom Environment Variable

```bash
docker run -d -p 3001:4000 -e PORT=4000 --name node-app-env my-node-app:v1
```

Purpose:

- `-e PORT=4000` sets the container's application port.
- `-p 3001:4000` maps host port 3001 to container port 4000.

Test:

```bash
curl http://localhost:3001
```

Expected result:

The same JSON response should be returned.

### Step 16: Cleanup

Remove only the containers created in this lab:

```bash
docker rm -f node-app-container node-app-env
```

Verify:

```bash
docker ps -a
```

The two lab containers should no longer appear.

The image can remain available for future exercises.

**Important:** Do not remove or modify the existing `my-nginx` and `my-apache` containers.

---

## 9. Dockerfile Best Practices

### 9.1 Use a Suitable Base Image

Choose an appropriate and maintained base image.

Example:

```dockerfile
FROM node:22-alpine
```

### 9.2 Use Specific Image Tags

Avoid relying on an unpinned `latest` tag for production builds.

Use an intentionally selected version or digest.

### 9.3 Use .dockerignore

Exclude:

- `.git`
- `node_modules`
- `.env`
- Temporary files
- Build artifacts that are not needed

### 9.4 Optimize Build Cache

Copy dependency files before application source code.

This helps reuse dependency installation layers.

### 9.5 Avoid Running as Root

For production applications, prefer a dedicated non-root user.

Example:

```dockerfile
USER node
```

Ensure application files and required directories have appropriate permissions before switching users.

### 9.6 Do Not Store Secrets in Dockerfile

Never hardcode:

- Database passwords
- API keys
- Access tokens
- Private credentials

Use appropriate runtime secrets management.

### 9.7 Use Exec Form for CMD

Recommended:

```dockerfile
CMD ["node", "server.js"]
```

Avoid relying on shell-form startup commands when proper signal handling matters.

### 9.8 Keep Images Small

- Use appropriate base images.
- Exclude unnecessary files.
- Avoid unnecessary build tools in runtime images.
- Consider multi-stage builds for more complex applications.

---

## 10. Common Problems and Troubleshooting

| Problem | Possible Cause | Solution |
|---|---|---|
| Dockerfile not found | Incorrect build directory | Run build from the directory containing the Dockerfile or specify `-f` |
| COPY failed | File outside build context | Check build context and source paths |
| npm install failed | Invalid package files or network issue | Inspect npm error output |
| Port unavailable | Host port already in use | Select another host port |
| Container exits | Application startup error | Check `docker logs` |
| Application inaccessible | Incorrect listening address or port mapping | Check server binding and `docker run -p` |
| Build is unexpectedly slow | Large build context or cache invalidation | Improve `.dockerignore` and instruction order |
| Environment variable missing | Incorrect variable name or configuration | Check `ENV` and `docker run -e` |

Useful diagnostic commands:

```bash
docker logs <container>
docker inspect <container>
docker image inspect <image>
docker history <image>
docker ps -a
```

---

## 11. Production Considerations

Before deploying a Dockerfile-based application:

- Use maintained and appropriately pinned base images.
- Run the application as a non-root user.
- Do not include secrets in image layers.
- Keep the build context small.
- Use `.dockerignore`.
- Optimize build cache usage.
- Install only required production dependencies.
- Ensure the application handles termination signals properly.
- Configure health checks where appropriate.
- Define resource limits at deployment time.
- Scan images for known vulnerabilities.
- Use multi-stage builds when build tools are unnecessary at runtime.
- Rebuild images when base image security updates are required.

---

## 12. What We Learned

In this topic, we covered:

- Dockerfile fundamentals.
- Dockerfile instructions.
- Build context.
- Image layers.
- Build cache.
- `.dockerignore`.
- CMD vs ENTRYPOINT.
- Building a custom Node.js image.
- Running and testing a custom container.
- Dockerfile best practices and troubleshooting.

---

## 13. Practice Exercises

### Beginner

1. Create a Dockerfile for a simple Node.js application.
2. Change the application's default port using `ENV`.
3. Build an image with a different tag.
4. Inspect the image configuration.
5. View image history.

### Intermediate

1. Change the order of Dockerfile instructions and observe build-cache behavior.
2. Add more unnecessary files to the project and exclude them using `.dockerignore`.
3. Compare image builds with and without cache.
4. Use `ENTRYPOINT` and `CMD` together.
5. Run the same image with different environment variables.

### Advanced

1. Create a production-ready Dockerfile.
2. Run the application as a non-root user.
3. Pin the base image by digest.
4. Implement a multi-stage build.
5. Scan the resulting image for vulnerabilities.

---

## 14. Official Documentation

- [Dockerfile Reference](https://docs.docker.com/reference/dockerfile/)
- [Docker Build Documentation](https://docs.docker.com/build/)
- [Build Context](https://docs.docker.com/build/concepts/context/)
- [Build Cache Optimization](https://docs.docker.com/build/cache/optimize/)
- [Docker Build Best Practices](https://docs.docker.com/build/building/best-practices/)
- [Docker .dockerignore](https://docs.docker.com/build/concepts/context/#dockerignore-files)

---
