# Docker Architecture

## 1. Introduction to Docker Architecture

Docker uses a client-server architecture to build, distribute, and run containerized applications.

The main components of Docker architecture are:

- Docker Client
- Docker Daemon
- Docker Engine
- Docker Images
- Docker Containers
- Docker Registry

These components work together to execute Docker commands and manage containerized applications.

Understanding Docker architecture helps developers understand what happens internally when they execute commands such as:

```bash
docker pull nginx
docker run nginx
docker build -t my-app .
docker ps
```

---

## 2. Docker Architecture Overview

Docker follows a client-server architecture.

The Docker Client communicates with the Docker Daemon through a REST API, usually over a Unix socket or another configured transport.

The Docker Daemon performs operations such as:

- Building images
- Pulling images
- Creating containers
- Starting containers
- Managing networks
- Managing volumes

### Docker Architecture Diagram

```mermaid
flowchart TB
    C["Docker Client (CLI)"]
    API["Docker REST API"]
    D["Docker Daemon (dockerd)"]
    I["Docker Images"]
    CON["Docker Containers"]
    N["Docker Networks"]
    V["Docker Volumes"]
    R["Docker Registry"]

    C --> API
    API <--> D
    D --> I
    D --> CON
    D --> N
    D --> V
    D <--> R
```

### Architecture Workflow

1. A developer executes a Docker command.
2. Docker Client receives the command.
3. The client sends a request to the Docker Daemon through the Docker API.
4. Docker Daemon processes the request.
5. The daemon performs the required operation.
6. The result is returned to the Docker Client.

Example:

```bash
docker run nginx
```

Docker performs the following operations:

1. Checks whether the Nginx image exists locally.
2. Pulls the image from a registry if necessary.
3. Creates a container from the image.
4. Configures the container.
5. Starts the container.
6. Returns the result to the client.

---

## 3. Docker Client

The Docker Client is the command-line interface (CLI) used by developers to interact with Docker.

The Docker Client allows users to send commands to the Docker Daemon.

### Common Docker Client Commands

```bash
docker --version
docker info
docker images
docker ps
docker pull nginx
docker run nginx
docker stop my-nginx
```

### How Docker Client Works

When a developer executes:

```bash
docker ps
```

The following process happens:

1. Docker CLI receives the command.
2. CLI creates an API request.
3. The request is sent to Docker Daemon.
4. Docker Daemon retrieves running container information.
5. Docker Client displays the result.

### Important Point

Docker Client does not directly create or manage containers.

It sends requests to Docker Daemon, which performs the actual operations.

---

## 4. Docker Daemon

Docker Daemon is a background service responsible for managing Docker objects.

Its executable is:

```text
dockerd
```

The Docker Daemon is responsible for:

- Building images
- Creating containers
- Starting and stopping containers
- Managing networks
- Managing volumes
- Communicating with container registries

### Docker Daemon Workflow

```mermaid
flowchart TD
    C["Docker Client"]
    D["Docker Daemon"]
    IMG["Image Management"]
    CON["Container Management"]
    NET["Network Management"]
    VOL["Volume Management"]

    C --> D
    D --> IMG
    D --> CON
    D --> NET
    D --> VOL
```

### Example

When a developer executes:

```bash
docker run nginx
```

Docker Daemon handles the container creation and startup process.

### Important Point

Docker Daemon usually runs in the background.

Developers interact with it through the Docker Client rather than manually managing its internal operations.

---

## 5. Docker Engine

Docker Engine is the core technology responsible for building and running containers.

It includes several important components:

- Docker CLI
- Docker Daemon
- Docker API
- Container runtime components

### Docker Engine Architecture

```mermaid
flowchart TB
    CLI["Docker CLI"]
    API["Docker API"]
    D["Docker Daemon"]
    CONTAINERD["containerd"]
    RUNC["runc"]
    NS["Linux Kernel Features"]

    CLI <--> API
    API <--> D
    D <--> CONTAINERD
    CONTAINERD --> RUNC
    RUNC --> NS
```

### Important Components

| Component | Responsibility |
|---|---|
| Docker CLI | Accepts Docker commands |
| Docker API | Provides communication interface |
| Docker Daemon | Manages Docker objects |
| containerd | Manages container lifecycle operations |
| runc | Creates and runs containers using OCI specifications |
| Linux Kernel | Provides isolation and resource-control features |

### Understanding containerd

containerd is a container runtime responsible for managing container lifecycle operations.

It handles tasks such as:

- Managing container images
- Managing container execution
- Managing container lifecycle
- Coordinating container runtime operations

### Understanding runc

runc is a low-level container runtime.

It creates and starts containers according to the Open Container Initiative (OCI) runtime specification.

### Important Point

Docker Engine uses multiple components internally to run containers.

Docker CLI, Docker Daemon, containerd, and runc have different responsibilities.

---

## 6. Docker Images

A Docker Image is a read-only template used to create containers.

An image contains:

- Application files
- Runtime environment
- Required libraries
- Dependencies
- Configuration

Images are built using Dockerfiles or downloaded from registries.

### Example

Download an Nginx image:

```bash
docker pull nginx
```

List downloaded images:

```bash
docker images
```

Inspect an image:

```bash
docker inspect nginx
```

### Image and Container Relationship

```mermaid
flowchart TD
    I["Docker Image"]
    C1["Container 1"]
    C2["Container 2"]
    C3["Container 3"]

    I --> C1
    I --> C2
    I --> C3
```

One image can be used to create multiple containers.

Each container is a separate instance created from that image.

---

## 7. Docker Containers

A Docker Container is an isolated running instance of an image.

Containers provide isolated environments for applications.

### Container Characteristics

- Containers are isolated from other containers.
- Containers can have their own filesystem.
- Containers can use separate networks.
- Containers can publish ports.
- Containers can use persistent storage through volumes.
- Containers share the host operating system kernel.

### Example

Create an Nginx container:

```bash
docker run -d -p 8080:80 --name my-nginx nginx
```

Check running containers:

```bash
docker ps
```

Access the application:

```text
http://localhost:8080
```

### Container Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Created
    Created --> Running: Start
    Running --> Paused: Pause
    Paused --> Running: Unpause
    Running --> Stopped: Stop
    Stopped --> Running: Start
    Stopped --> Deleted: Remove
    Deleted --> [*]
```

---

## 8. Docker Registry

A Docker Registry is a service used to store and distribute Docker images.

Developers can download images from registries and upload their own images.

Examples include:

- Docker Hub
- GitHub Container Registry
- Amazon Elastic Container Registry
- Azure Container Registry
- Google Artifact Registry

### Registry Workflow

```mermaid
flowchart TD
    D["Developer"]
    CLI["Docker CLI"]
    R["Docker Registry"]
    IMG["Docker Image"]

    D --> CLI
    CLI -->|"docker pull"| R
    R --> IMG
    IMG --> CLI
```

### Pull an Image

```bash
docker pull nginx
```

### Push an Image

First, authenticate:

```bash
docker login
```

Tag your image:

```bash
docker tag my-app:latest YOUR_USERNAME/my-app:latest
```

Push your image:

```bash
docker push YOUR_USERNAME/my-app:latest
```

Replace `YOUR_USERNAME` with your actual registry username.

### Important Point

A registry stores and distributes images.

It does not directly run your application containers.

---

## 9. Docker Hub

Docker Hub is a cloud-based registry service provided by Docker.

It allows developers to:

- Download public images
- Store private images
- Publish custom images
- Share images with teams
- Access official images

Official website:

https://hub.docker.com/

### Example

Download Nginx:

```bash
docker pull nginx
```

Download Ubuntu:

```bash
docker pull ubuntu
```

Download PostgreSQL:

```bash
docker pull postgres
```

### Official Image Naming

Example:

```text
nginx:latest
```

| Part | Meaning |
|---|---|
| nginx | Image repository |
| latest | Image tag |

The `latest` tag does not necessarily mean the newest secure or production-ready release. Use explicit version tags for reproducible deployments.

---

## 10. Docker API

Docker API provides an interface through which Docker Client communicates with Docker Daemon.

The API allows applications and tools to interact with Docker programmatically.

### Communication Flow

```mermaid
sequenceDiagram
    participant U as Developer
    participant C as Docker CLI
    participant A as Docker API
    participant D as Docker Daemon

    U->>C: docker ps
    C->>A: API Request
    A->>D: Request container list
    D-->>A: Container information
    A-->>C: API Response
    C-->>U: Display output
```

### Important Point

Docker CLI is not the only way to interact with Docker.

Other applications can communicate with Docker Daemon through the Docker API.

### Security Note

Access to the Docker API can provide powerful control over the Docker host.

Never expose an unauthenticated Docker API endpoint to an untrusted network.

---

## 11. Docker Architecture in Docker Desktop and WSL 2

Docker Desktop on Windows provides a way to run Linux containers using a lightweight Linux environment.

When using the WSL 2 backend:

- Docker Desktop manages the Docker Engine environment.
- Docker CLI can be used from an integrated WSL distribution.
- Docker commands communicate with the Docker Engine managed by Docker Desktop.
- Linux containers run using the Linux kernel provided by the WSL 2 environment.

### Architecture Diagram

```mermaid
flowchart TB
    W["Windows"]
    DD["Docker Desktop"]
    WSL["WSL 2 Linux Environment"]
    CLI["Docker CLI in Ubuntu"]
    D["Docker Engine"]
    C["Linux Containers"]

    W --> DD
    DD --> WSL
    CLI --> D
    D --> C
    WSL --- D
```

### Verify Docker Environment

```bash
docker info
```

Look for:

```text
Operating System: Docker Desktop
OSType: linux
Architecture: x86_64
```

The exact output depends on your environment.

### Important Point

In this setup, Docker Desktop manages the Engine. Ubuntu WSL provides the terminal from which you execute Docker commands.

---

## 12. Hands-on Labs

Complete these labs to understand how Docker architecture works in practice.

### Lab 1: Inspect Docker Client and Server

Check Docker version:

```bash
docker --version
```

Display Docker Engine information:

```bash
docker info
```

Observe:

- Client version
- Server version
- Operating system
- Architecture
- Number of containers
- Number of images

### Lab 2: Understand Image and Container Relationship

Download Nginx:

```bash
docker pull nginx
```

List images:

```bash
docker images
```

Create two containers from the same image:

```bash
docker run -d -p 8081:80 --name nginx-one nginx
docker run -d -p 8083:80 --name nginx-two nginx
```

List containers:

```bash
docker ps
```

Open:

```text
http://localhost:8081
http://localhost:8083
```

Observe that both containers use the same image but have separate container identities.

### Lab 3: Inspect Container Configuration

Run:

```bash
docker inspect nginx-one
```

Observe information such as:

- Container ID
- Image ID
- Network settings
- Port bindings
- Mount configuration
- Runtime configuration

### Lab 4: Inspect Docker Images

Run:

```bash
docker image inspect nginx
```

Observe:

- Image ID
- Image tags
- Architecture
- Operating system
- Exposed ports
- Image configuration

### Lab 5: Understand Registry Communication

Run:

```bash
docker pull hello-world
```

Then:

```bash
docker images
```

Observe that Docker downloads the image from a registry if it is not already available locally.

---

## 13. Common Problems and Troubleshooting

### Problem 1: Cannot Connect to Docker Daemon

Possible causes:

- Docker Desktop is not running.
- Docker Engine is not available.
- Docker CLI cannot access the configured Docker endpoint.

Verify:

```bash
docker info
```

### Problem 2: Docker Command Not Found in WSL

Possible causes:

- Docker Desktop WSL integration is disabled.
- Docker CLI is unavailable in the WSL distribution.

Solution:

1. Open Docker Desktop.
2. Go to Settings.
3. Open Resources → WSL Integration.
4. Enable integration for Ubuntu.
5. Open a new WSL terminal.

Verify:

```bash
docker --version
```

### Problem 3: Container Name Already Exists

Example:

```text
The container name is already in use
```

Check existing containers:

```bash
docker ps -a
```

Use another container name or remove the old container if it is no longer needed.

### Problem 4: Port Already Allocated

Example:

```text
Bind for 0.0.0.0:8080 failed: port is already allocated
```

Use another available host port.

---

## 14. Docker Architecture Best Practices

- Understand the difference between Docker Client and Docker Daemon.
- Use trusted image registries.
- Prefer official images when appropriate.
- Use specific image tags for reproducible deployments.
- Avoid exposing the Docker API publicly.
- Keep Docker Engine and Docker Desktop updated.
- Understand container runtime responsibilities.
- Monitor container resource usage.
- Use volumes for persistent application data.
- Apply appropriate access controls to Docker resources.

---

## 15. What We Learned

After completing this topic, you should understand:

- Docker client-server architecture.
- Docker Client and its responsibilities.
- Docker Daemon and its responsibilities.
- Docker Engine components.
- containerd and runc.
- Docker Images and Containers.
- Docker Registry and Docker Hub.
- Docker API communication.
- Docker Desktop with WSL 2.
- How Docker components work together.

---

## 16. Practice Exercises

Complete these exercises independently.

1. Display Docker Client and Server versions.
2. Display Docker Engine information.
3. Download the Ubuntu image.
4. Download the Nginx image.
5. Create two containers using the same Nginx image.
6. Publish them on two different host ports.
7. Inspect both containers.
8. Inspect the Nginx image.
9. Identify the difference between an image ID and a container ID.
10. Explain the responsibilities of Docker Client, Docker Daemon, and Docker Registry.

---

## 17. Official Resources

- [Docker Architecture Overview](https://docs.docker.com/get-started/docker-overview/)
- [Docker Engine Documentation](https://docs.docker.com/engine/)
- [Docker CLI Reference](https://docs.docker.com/reference/cli/docker/)
- [Docker API Documentation](https://docs.docker.com/reference/api/engine/)
- [Docker Hub](https://hub.docker.com/)
- [containerd Documentation](https://containerd.io/)
- [Open Container Initiative](https://opencontainers.org/)

---
