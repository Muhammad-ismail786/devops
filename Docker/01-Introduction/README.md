# Docker Introduction

## 1. What Is Docker?

Docker is an open-source platform that allows developers to build, package, distribute, and run applications inside isolated environments called containers.

A container includes an application and the dependencies required to run it, such as:

- Application source code
- Runtime environment
- Libraries
- Dependencies
- Configuration

Docker helps applications run consistently across different environments, including development, testing, and production.

### Simple Example

Suppose a developer creates a Node.js application that requires Node.js 22 and several npm packages.

Without Docker, another developer must install the correct Node.js version, install all dependencies, and configure the environment manually.

With Docker, the application and its required environment can be packaged into an image. Other developers can use that image to run the application without manually setting up every dependency.

---

## 2. Why Do We Need Docker?

Before containerization became widely adopted, developers frequently faced environment-related problems.

Consider this situation:

A developer builds an application on a Windows machine. The application works correctly on that machine but fails when deployed to a Linux server.

Possible reasons include:

- Different runtime versions
- Missing dependencies
- Different system libraries
- Configuration differences
- Operating system differences

This problem is commonly described as:

**"It works on my machine!"**

Docker helps reduce these inconsistencies by providing a consistent application environment.

### Problems Docker Helps Solve

| Problem | How Docker Helps |
|---|---|
| Different development environments | Provides consistent container environments |
| Missing dependencies | Packages required dependencies |
| Difficult application setup | Simplifies application startup |
| Deployment inconsistencies | Uses the same image across environments |
| Application isolation | Runs applications in separate containers |
| Resource overhead | Shares the host operating system kernel |

---

## 3. How Does Docker Work?

Docker uses images and containers to run applications.

### Basic Workflow

1. A developer writes application code.
2. A Dockerfile defines how to package the application.
3. Docker builds an image using the Dockerfile.
4. The image is used to create a container.
5. The container runs the application.

### Docker Workflow Diagram

```mermaid
flowchart TD
    A["Application Source Code"] --> B["Dockerfile"]
    B --> C["Docker Image"]
    C --> D["Docker Container"]
    D --> E["Running Application"]
```

### Understanding the Components

| Component | Description |
|---|---|
| Dockerfile | Instructions for building an image |
| Docker Image | A packaged application environment |
| Docker Container | A running instance of an image |
| Docker Engine | Software responsible for building and running containers |
| Docker Registry | A location for storing and distributing images |

These components will be explained in detail in their dedicated topics.

---

## 4. Docker in a Real-World Application

Consider a backend application with three components:

- Node.js backend
- PostgreSQL database
- Redis cache

Without Docker, developers may need to install and configure all three components separately.

With Docker, each component can run in its own container.

### Example Architecture

```mermaid
flowchart TD
    U["User"] --> API["Node.js Backend Container"]
    API --> DB["PostgreSQL Container"]
    API --> R["Redis Container"]
```

### Benefits

- Each application component has an isolated environment.
- Dependencies can be managed separately.
- Developers can reproduce the environment.
- Applications can be deployed consistently.
- Components can be updated independently.

---

## 5. Docker Images and Containers: A First Look

Two fundamental Docker concepts are images and containers.

### Docker Image

A Docker image is a read-only template used to create containers.

It contains the application and the filesystem layers required to run it.

Example:

```bash
docker pull nginx
```

This command downloads the Nginx image from the default Docker registry.

### Docker Container

A container is an instance created from a Docker image.

Example:

```bash
docker run -d -p 8080:80 --name my-nginx nginx
```

This command creates and starts an Nginx container.

The difference between images and containers will be covered in detail in the dedicated Docker Images and Docker Containers topics.

---

## 6. Installing Docker

Docker installation depends on the operating system.

Official installation documentation:

- [Docker Desktop for Windows](https://docs.docker.com/desktop/setup/install/windows-install/)
- [Docker Engine for Ubuntu](https://docs.docker.com/engine/install/ubuntu/)
- [Docker Desktop for Mac](https://docs.docker.com/desktop/setup/install/mac-install/)

### Windows Users

Docker Desktop on Windows can use the WSL 2 backend to run Linux containers.

Requirements generally include:

- Supported Windows version
- WSL 2
- Virtualization support
- Docker Desktop

Official WSL documentation:

https://learn.microsoft.com/en-us/windows/wsl/install

### Verify Docker Installation

After installing Docker, open your terminal and execute:

```bash
docker --version
```

Expected output format:

```text
Docker version XX.XX.X, build XXXXXXX
```

The exact version and build identifier will depend on your installation.

### Verify Docker Engine

```bash
docker info
```

This command displays information about the Docker Engine, including its storage driver, container count, image count, and server configuration.

If Docker Engine is not running, the command may return a connection error.

---

## 7. First Hands-on Lab: Run Your First Container

In this lab, we will download and run the Nginx web server using Docker.

### Objective

- Download a Docker image.
- Create a container.
- Publish a container port.
- Access the running web server.
- Stop and remove the container.

### Step 1: Download the Nginx Image

```bash
docker pull nginx
```

**Explanation:**

- `docker pull` downloads an image.
- `nginx` is the image name.
- Docker downloads it from the default registry if it is not already available locally.

### Step 2: Check Downloaded Images

```bash
docker images
```

Expected output format:

```text
REPOSITORY   TAG       IMAGE ID       CREATED       SIZE
nginx        latest    <image-id>     <time>        <size>
```

The actual image ID, creation time, and size will vary.

### Step 3: Create and Run a Container

```bash
docker run -d -p 8080:80 --name my-nginx nginx
```

**Command breakdown:**

| Part | Meaning |
|---|---|
| `docker run` | Creates and starts a container |
| `-d` | Runs the container in the background |
| `-p` | Publishes a container port on the host |
| `8080:80` | Host port 8080 maps to container port 80 |
| `--name` | Assigns a name to the container |
| `my-nginx` | Name of the container |
| `nginx` | Docker image used to create the container |

### Step 4: Verify the Running Container

```bash
docker ps
```

Expected output format:

```text
CONTAINER ID   IMAGE   COMMAND   STATUS         PORTS                  NAMES
<id>           nginx   ...       Up ...         0.0.0.0:8080->80/tcp   my-nginx
```

### Step 5: Access the Application

Open your browser and visit:

http://localhost:8080

You should see the default Nginx welcome page.

### Step 6: Test Using curl

```bash
curl http://localhost:8080
```

The command should return HTML content from the Nginx web server.

### Step 7: Stop the Container

```bash
docker stop my-nginx
```

This stops the running container.

### Step 8: Remove the Container

```bash
docker rm my-nginx
```

This removes the stopped container.

### Step 9: Verify Cleanup

```bash
docker ps -a
```

The `my-nginx` container should no longer appear.

---

## 8. Common Docker Commands

The following commands are useful when starting with Docker.

| Command | Purpose |
|---|---|
| `docker --version` | Displays Docker version |
| `docker info` | Displays Docker Engine information |
| `docker pull nginx` | Downloads an image |
| `docker images` | Lists local images |
| `docker run nginx` | Creates and runs a container |
| `docker ps` | Lists running containers |
| `docker ps -a` | Lists all containers |
| `docker stop my-nginx` | Stops a container |
| `docker start my-nginx` | Starts an existing stopped container |
| `docker rm my-nginx` | Removes a container |
| `docker rmi nginx` | Removes an image |
| `docker logs my-nginx` | Displays container logs |

---

## 9. Common Problems and Troubleshooting

### Problem 1: Docker Command Not Found

**Error:**

```text
docker: command not found
```

**Possible causes:**

- Docker is not installed.
- Docker CLI is not available in PATH.
- Docker Desktop integration is not enabled for the WSL distribution.

**Solution:**

- Verify Docker installation.
- Start Docker Desktop if using Windows.
- Enable WSL integration in Docker Desktop settings.
- Open a new terminal and execute:

```bash
docker --version
```

### Problem 2: Cannot Connect to Docker Daemon

**Error:**

```text
Cannot connect to the Docker daemon
```

**Possible causes:**

- Docker Engine is not running.
- Docker Desktop has not started.
- The Docker CLI cannot access the configured Docker endpoint.

**Solution:**

Start Docker Desktop or the Docker Engine, depending on your installation, and verify:

```bash
docker info
```

### Problem 3: Port Is Already in Use

**Error:**

```text
Bind for 0.0.0.0:8080 failed: port is already allocated
```

**Possible cause:**

Another process or container is already using port 8080.

**Solution:**

Choose another host port:

```bash
docker run -d -p 8081:80 --name my-nginx nginx
```

Now access:

http://localhost:8081

---

## 10. Docker Best Practices

- Use official images when possible.
- Prefer specific image versions instead of relying on `latest` for reproducible deployments.
- Keep container images small.
- Avoid storing passwords and secrets inside Dockerfiles.
- Remove unnecessary containers and images.
- Use persistent storage when application data must survive container recreation.
- Keep application components isolated where appropriate.
- Regularly update and scan container images.

---

## 11. What We Learned

After completing this topic, you should understand:

- What Docker is.
- Why containerization is useful.
- Which problems Docker helps solve.
- How images and containers relate.
- How to download an image.
- How to create and run a container.
- How to publish a port.
- How to verify, stop, and remove a container.

---

## 12. Practice Exercises

Complete these exercises without directly copying the previous commands.

1. Check your installed Docker version.
2. Download the `httpd` image.
3. List all downloaded images.
4. Create a container named `my-apache`.
5. Publish host port `8082` to container port `80`.
6. Open `http://localhost:8082`.
7. Check the container logs.
8. Stop the container.
9. Remove the container.
10. Verify that the container has been removed.

---

## 13. Official Resources

- [Docker Official Documentation](https://docs.docker.com/)
- [Docker Get Started](https://docs.docker.com/get-started/)
- [Docker Engine Documentation](https://docs.docker.com/engine/)
- [Docker Hub](https://hub.docker.com/)
- [Docker Desktop Documentation](https://docs.docker.com/desktop/)

---
