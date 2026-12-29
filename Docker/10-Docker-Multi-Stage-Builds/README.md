# Docker Multi-Stage Builds

## Learning Objectives

By the end of this topic, you should be able to:

- Understand Docker multi-stage builds.
- Explain build stages and stage separation.
- Understand the difference between builder and runtime environments.
- Create multiple stages inside a Dockerfile.
- Copy artifacts between build stages.
- Reduce final Docker image sizes.
- Build production-ready Docker images.
- Compare single-stage and multi-stage image sizes.
- Apply security and optimization best practices.

---

## 1. Introduction to Multi-Stage Builds

A multi-stage build is a Docker feature that allows us to use multiple `FROM` instructions inside a single Dockerfile.

Each `FROM` instruction starts a new build stage.

We can use one stage to build our application and another stage to run it.

The final image only needs the files required to run the application. Build tools, compilers, and temporary dependencies can be left behind in earlier stages.

### Why Do We Need Multi-Stage Builds?

Imagine we are building a Go application.

To compile a Go application, we need:

- Go compiler.
- Go development tools.
- Source code.
- Dependencies.

But after compilation, we may only need the compiled binary to run the application.

If we include everything in the final image, it becomes unnecessarily large.

Multi-stage builds solve this problem by separating the build environment from the runtime environment.

### Real-World Example

A developer builds a Go application:

1. The builder stage downloads dependencies.
2. The builder stage compiles the application.
3. The runtime stage receives only the compiled binary.
4. The final image does not contain the Go compiler or source code.

This produces a smaller and more focused runtime image.

---

## 2. Single-Stage vs Multi-Stage Builds

### Single-Stage Build

In a single-stage Dockerfile, building and running happen in the same image.

```dockerfile
FROM golang:1.24

WORKDIR /app

COPY . .

RUN go build -o app .

CMD ["./app"]
```

This image includes:

- Go compiler.
- Go development tools.
- Application source code.
- Dependencies.
- Compiled application.

The runtime image contains tools that are no longer required after compilation.

### Multi-Stage Build

In a multi-stage Dockerfile, we separate building and running.

```dockerfile
FROM golang:1.24 AS builder

WORKDIR /app

COPY . .

RUN go build -o app .

FROM debian:bookworm-slim

WORKDIR /app

COPY --from=builder /app/app .

CMD ["./app"]
```

The first stage builds the application.

The second stage contains only the runtime environment and compiled application.

### Comparison

| Single-Stage Build | Multi-Stage Build |
|---|---|
| Build and runtime share one image | Build and runtime are separated |
| May contain development tools | Can exclude development tools |
| Usually larger for compiled applications | Often smaller for compiled applications |
| Simpler for basic applications | Better control over production contents |
| More unnecessary components may remain | Smaller attack surface when designed correctly |

---

## 3. Understanding Build Stages

A build stage is an independent section of a Dockerfile that starts with a `FROM` instruction.

Example:

```dockerfile
FROM golang:1.24 AS builder

WORKDIR /app

COPY . .

RUN go build -o app .

FROM debian:bookworm-slim

WORKDIR /app

COPY --from=builder /app/app .

CMD ["./app"]
```

There are two stages.

### Stage 1: Builder

```dockerfile
FROM golang:1.24 AS builder
```

This stage uses a Go image to compile the application.

The name `builder` allows later stages to reference it.

### Stage 2: Runtime

```dockerfile
FROM debian:bookworm-slim
```

This stage starts a new image.

It does not automatically inherit files from the builder stage.

### Copying Files Between Stages

```dockerfile
COPY --from=builder /app/app .
```

This instruction copies the compiled application from the builder stage into the current stage.

Only the specified file is copied.

---

## 4. Multi-Stage Build Architecture

```text
              Dockerfile
                  |
                  v
        +----------------------+
        |    Builder Stage     |
        |----------------------|
        | Go Compiler          |
        | Source Code          |
        | Dependencies         |
        | Build Tools          |
        +----------+-----------+
                   |
                   | Compile Application
                   |
                   v
             Application Binary
                   |
                   | COPY --from=builder
                   |
                   v
        +----------------------+
        |    Runtime Stage     |
        |----------------------|
        | Runtime Environment  |
        | Application Binary   |
        +----------+-----------+
                   |
                   v
             Final Image
```

The builder stage creates the application artifact.

The runtime stage receives only what is required to execute the application.

---

## 5. Important Dockerfile Instructions

### FROM

Starts a new build stage.

```dockerfile
FROM golang:1.24
```

### AS

Assigns a name to a build stage.

```dockerfile
FROM golang:1.24 AS builder
```

### COPY

Copies files from the build context or another stage.

Copy from the build context:

```dockerfile
COPY . .
```

Copy from another stage:

```dockerfile
COPY --from=builder /app/app .
```

### WORKDIR

Sets the working directory.

```dockerfile
WORKDIR /app
```

### RUN

Executes commands during image building.

```dockerfile
RUN go build -o app .
```

### CMD

Defines the default command executed when a container starts.

```dockerfile
CMD ["./app"]
```

---

## 6. Understanding Builder and Runtime Separation

Builder and runtime environments have different responsibilities.

### Builder Environment

The builder environment contains everything needed to compile or prepare an application.

Examples:

- Compilers.
- Development dependencies.
- Build tools.
- Source code.
- Package managers.

### Runtime Environment

The runtime environment contains only what is needed to execute the application.

Examples:

- Compiled application.
- Required shared libraries.
- Runtime dependencies.
- Configuration required by the application.

### Real-World Examples

| Application | Builder | Runtime |
|---|---|---|
| Go | Go compiler | Minimal Linux image |
| Java | JDK and Maven | JRE or suitable JDK runtime |
| Node.js | Build tools and dependencies | Node.js runtime and production dependencies |
| React | Node.js and npm | Nginx or another web server |
| Python | Build tools and dependencies | Python runtime and application dependencies |

**Important:** The runtime image must still include every library and dependency needed by the application.

---

## 7. Build Arguments and Stage-Specific Configuration

Build arguments can be used to configure image builds.

Example:

```dockerfile
FROM golang:1.24 AS builder

ARG APP_VERSION=1.0.0

WORKDIR /app

COPY . .

RUN go build -ldflags="-X main.version=${APP_VERSION}" -o app .

FROM debian:bookworm-slim

WORKDIR /app

COPY --from=builder /app/app .

CMD ["./app"]
```

Build with a custom version:

```bash
docker build --build-arg APP_VERSION=2.0.0 -t my-go-app:v2 .
```

Purpose:

- `--build-arg` passes a build-time value.
- `APP_VERSION` is available in the builder stage.
- The value can be used by build commands.

**Security Note:** Never use build arguments for passwords, API keys, or other secrets. Build arguments can appear in build metadata or logs. Use BuildKit secret mounts for build-time secrets.

---

## 8. BuildKit and Multi-Stage Builds

BuildKit is Docker's modern build engine.

It provides advanced build capabilities, including:

- Efficient build caching.
- Parallel execution of independent build steps.
- Build secrets.
- Cache mounts.
- Improved build output.

### Build with BuildKit

```bash
DOCKER_BUILDKIT=1 docker build -t my-go-app:v1 .
```

This enables BuildKit for the build command in environments that support this setting.

Modern Docker installations generally use BuildKit by default.

---

## 9. Selecting a Specific Build Stage

Sometimes we want to build only one stage for testing or debugging.

Docker supports the `--target` option.

Example Dockerfile:

```dockerfile
FROM golang:1.24 AS builder

WORKDIR /app

COPY . .

RUN go build -o app .

FROM debian:bookworm-slim AS runtime

WORKDIR /app

COPY --from=builder /app/app .

CMD ["./app"]
```

Build only the builder stage:

```bash
docker build --target builder -t my-go-app:builder .
```

Build the final runtime image:

```bash
docker build --target runtime -t my-go-app:runtime .
```

Purpose:

- `--target` selects a named stage.
- Useful for debugging and testing.
- Helps separate development and production build workflows.

---

## 10. Hands-on Lab: Go Multi-Stage Build

In this lab, we will create a small Go HTTP application and build it using both single-stage and multi-stage Dockerfiles.

### Project Structure

```text
Multi-Stage-Go/
│
├── main.go
├── go.mod
├── Dockerfile.single
└── Dockerfile.multi
```

### Step 1: Create the Project Directory

```bash
mkdir Multi-Stage-Go
cd Multi-Stage-Go
```

Purpose:

- Creates a separate lab directory.
- Keeps the project files organized.

### Step 2: Create go.mod

Create a file named `go.mod`.

```go
module example.com/multi-stage-go

go 1.24
```

This defines the Go module.

### Step 3: Create main.go

Create a file named `main.go`.

```go
package main

import (
	"fmt"
	"log"
	"net/http"
)

func main() {
	http.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		fmt.Fprintln(w, "Hello from a Multi-Stage Docker Build!")
	})

	log.Println("Server running on port 8080")

	if err := http.ListenAndServe(":8080", nil); err != nil {
		log.Fatal(err)
	}
}
```

This application starts an HTTP server on port `8080`.

### Step 4: Create a Single-Stage Dockerfile

Create `Dockerfile.single`.

```dockerfile
FROM golang:1.24

WORKDIR /app

COPY go.mod .

COPY main.go .

RUN go build -o app .

EXPOSE 8080

CMD ["./app"]
```

This Dockerfile uses the Go image for both building and running the application.

### Step 5: Build the Single-Stage Image

```bash
docker build -f Dockerfile.single -t multi-stage-demo:single .
```

Purpose:

- `-f` selects the Dockerfile.
- `-t` assigns an image name and tag.
- `.` defines the build context.

Expected result: Docker creates an image named `multi-stage-demo:single`.

### Step 6: Create a Multi-Stage Dockerfile

Create `Dockerfile.multi`.

```dockerfile
FROM golang:1.24 AS builder

WORKDIR /app

COPY go.mod .

COPY main.go .

RUN CGO_ENABLED=0 GOOS=linux go build -o app .

FROM scratch

WORKDIR /app

COPY --from=builder /app/app .

EXPOSE 8080

CMD ["/app/app"]
```

Explanation:

- The builder stage uses the Go compiler.
- `CGO_ENABLED=0` creates a binary without CGO dependencies for this application.
- `GOOS=linux` targets Linux.
- `FROM scratch` starts an empty runtime image.
- `COPY --from=builder` copies only the compiled application.
- The final image does not include the Go compiler or source files.

**Important:** `scratch` is suitable only when the application and its runtime requirements are compatible with an empty image. Applications requiring certificates, timezone data, shared libraries, or other runtime files may need those files copied explicitly or may need a small runtime base image instead.

### Step 7: Build the Multi-Stage Image

```bash
docker build -f Dockerfile.multi -t multi-stage-demo:multi .
```

Expected result: Docker creates an image named `multi-stage-demo:multi`.

### Step 8: Compare Image Sizes

```bash
docker images multi-stage-demo
```

Purpose:

- Displays both lab images.
- Allows comparison of their sizes.

Expected result:

The multi-stage image should be significantly smaller because it contains only the compiled application.

Actual sizes depend on image versions, build configuration, and architecture.

### Step 9: Run the Single-Stage Container

```bash
docker run -d -p 8087:8080 --name single-stage-lab multi-stage-demo:single
```

Open:

http://localhost:8087

Expected response:

```text
Hello from a Multi-Stage Docker Build!
```

### Step 10: Run the Multi-Stage Container

```bash
docker run -d -p 8088:8080 --name multi-stage-lab multi-stage-demo:multi
```

Open:

http://localhost:8088

Expected response:

```text
Hello from a Multi-Stage Docker Build!
```

### Step 11: Verify Both Containers

```bash
docker ps
```

Both lab containers should be running.

Check logs:

```bash
docker logs single-stage-lab
```

```bash
docker logs multi-stage-lab
```

Check the final image contents:

```bash
docker run --rm --entrypoint /bin/sh multi-stage-demo:single
```

This can open a shell in the single-stage image.

The `scratch` image has no shell or standard Linux utilities, so the equivalent command will not work for the multi-stage image. This is expected.

### Step 12: Clean Up the Lab

Remove only the containers created in this exercise:

```bash
docker rm -f single-stage-lab multi-stage-lab
```

Remove only the two lab images:

```bash
docker image rm multi-stage-demo:single multi-stage-demo:multi
```

---

## 11. Comparing Image Sizes

Use:

```bash
docker images multi-stage-demo
```

Example comparison:

| Image | Contents | Expected Size |
|---|---|---|
| `multi-stage-demo:single` | Go compiler, source, dependencies, binary | Larger |
| `multi-stage-demo:multi` | Compiled application only | Smaller |

The exact size difference depends on the base images and application.

### Why Does Image Size Matter?

Smaller images can provide:

- Faster image downloads.
- Faster deployments.
- Lower registry storage usage.
- Less unnecessary software in production.
- A potentially smaller attack surface.

---

## 12. Common Multi-Stage Build Patterns

### Pattern 1: Go Application

```dockerfile
FROM golang:1.24 AS builder

WORKDIR /app

COPY . .

RUN CGO_ENABLED=0 go build -o app .

FROM scratch

COPY --from=builder /app/app /app

CMD ["/app"]
```

### Pattern 2: Node.js Application

```dockerfile
FROM node:22 AS builder

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build

FROM node:22-slim AS runtime

WORKDIR /app

ENV NODE_ENV=production

COPY package*.json ./

RUN npm ci --omit=dev

COPY --from=builder /app/dist ./dist

EXPOSE 3000

CMD ["node", "dist/server.js"]
```

This is an example for a Node.js project that produces `dist/server.js`. Adjust the paths and runtime dependencies to match the actual application.

### Pattern 3: React Application

```dockerfile
FROM node:22 AS builder

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build

FROM nginx:alpine AS runtime

COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
```

The builder stage creates the frontend production files.

The runtime stage serves those files through Nginx.

---

## 13. Troubleshooting

| Problem | Possible Cause | How to Investigate |
|---|---|---|
| Build fails | Dockerfile syntax or build-context issue | Review build output and Dockerfile |
| `COPY --from` fails | Incorrect stage name or source path | Verify stage name and generated artifact |
| Executable not found | Wrong binary path or missing permissions | Inspect the build output and `COPY` destination |
| Container exits | Application error or missing runtime dependency | Run `docker logs <container>` |
| `exec format error` | Binary built for a different architecture | Verify `GOOS` and `GOARCH` |
| Application cannot start | Missing shared library or runtime files | Inspect runtime dependencies |
| Image is still large | Builder image accidentally used as final stage | Check the final `FROM` instruction |

---

## 14. Production Considerations

### 14.1 Security

- Use trusted and maintained base images.
- Keep compilers and development tools out of runtime images.
- Scan final images for vulnerabilities.
- Never include credentials in Dockerfiles.
- Run containers as non-root users when practical.
- Use BuildKit secret mounts for build-time secrets.

### 14.2 Image Optimization

- Copy only required artifacts.
- Use appropriate runtime base images.
- Use `.dockerignore` to exclude unnecessary files.
- Use build cache efficiently.
- Avoid unnecessary package installations.

### 14.3 Reliability

- Pin base image versions.
- Use image digests when exact reproducibility is required.
- Verify application behavior in the final runtime image.
- Include all required runtime libraries and certificates.
- Test images on the target architecture.

### 14.4 Resource Usage

- Smaller images reduce transfer and storage requirements.
- Smaller images can improve deployment speed.
- Runtime resource usage still depends on application behavior and container limits.

### 14.5 Reproducible Builds

A reproducible build aims to produce the same output from the same inputs and build environment.

Best practices:

- Pin base image versions or digests.
- Lock application dependencies.
- Use deterministic build commands where possible.
- Avoid downloading unpinned dependencies.
- Keep build configuration under version control.

---

## 15. What We Learned

After completing this topic, you should understand:

- What multi-stage builds are.
- Why multiple `FROM` instructions are used.
- How builder and runtime stages work.
- How `COPY --from` transfers build artifacts.
- How to create smaller Docker images.
- How to compare single-stage and multi-stage builds.
- How to use BuildKit.
- How to select a specific build stage.
- How to prepare production-ready images.
- Why reproducible builds matter.

---

## 16. Practice Exercises

### Beginner

1. Create a Dockerfile with two stages.
2. Name the first stage `builder`.
3. Copy a file from the builder stage into the final stage.
4. Build and inspect the final image.

### Intermediate

1. Convert an existing Go application to a multi-stage Dockerfile.
2. Build single-stage and multi-stage images.
3. Compare their sizes.
4. Run both containers.
5. Verify both applications return the same HTTP response.

### Advanced

1. Create a multi-stage Dockerfile for a Node.js API.
2. Separate dependency installation, build, and runtime stages.
3. Use `.dockerignore`.
4. Use BuildKit caching.
5. Run the final container as a non-root user.
6. Scan the final image for vulnerabilities.

---

## 17. Official Documentation

- [Docker Multi-Stage Builds](https://docs.docker.com/build/building/multi-stage/)
- [Docker Build Documentation](https://docs.docker.com/build/)
- [Docker BuildKit](https://docs.docker.com/build/buildkit/)
- [Dockerfile Reference](https://docs.docker.com/reference/dockerfile/)
- [Docker Build Best Practices](https://docs.docker.com/build/building/best-practices/)

---
