# Docker Images

## Learning Objectives

By the end of this topic, you should be able to explain and demonstrate:

- What Docker images are and why they are needed.
- The difference between Docker images and containers.
- How Docker image layers work.
- How image caching improves performance.
- What image tags are and how to use them.
- What Docker registries are.
- How to pull images from Docker Hub.
- How to inspect Docker images.
- How to understand image history.
- How to tag and rename images.
- How to identify and remove unused images.
- How to follow image management best practices.

---

## 1. Introduction to Docker Images

A Docker image is a read-only template used to create Docker containers.

It contains everything required to run an application, including:

- Application files.
- Runtime dependencies.
- Required libraries.
- System tools.
- Default configuration.
- Application startup instructions.

A container is created from an image.

### Real-World Example

Suppose we want to run an Nginx web server.

Instead of manually installing Nginx, configuring its dependencies, and preparing its environment, we can download an existing Nginx image and create a container from it.

```bash
docker pull nginx
docker run -d --name my-nginx nginx
```

The first command downloads the image.

The second command creates and starts a container using that image.

---

## 2. Why Do We Need Docker Images?

Without Docker images, developers would need to manually prepare application environments on different machines.

This can cause problems:

- Different dependency versions.
- Different operating system configurations.
- Missing libraries.
- Inconsistent application environments.
- Difficult deployment processes.
- Repeated manual installation.

Docker images solve these problems by packaging an application environment into a reusable template.

### Benefits

1. **Consistency:** The same image can be used across development, testing, and production.
2. **Portability:** Images can be distributed between different environments.
3. **Reusability:** One image can create multiple containers.
4. **Versioning:** Different image versions can be maintained using tags.
5. **Efficiency:** Shared image layers reduce unnecessary duplication.
6. **Faster Deployment:** Applications can be started without manually installing their dependencies.

### Trade-offs

- Images require disk storage.
- Large images take longer to download and distribute.
- Unnecessary packages increase image size and attack surface.
- Image updates require rebuilding and redeploying dependent containers.
- Poor image version management can cause inconsistent deployments.

---

## 3. Docker Image vs Docker Container

These two concepts are closely related but are not the same.

| Docker Image | Docker Container |
|---|---|
| Read-only template | Running or stopped instance |
| Used to create containers | Created from an image |
| Contains application files and dependencies | Executes the application |
| Can be reused | Has its own writable layer |
| Does not run by itself | Runs when started |

### Architecture Diagram

```text
                 Docker Image
                 (nginx:latest)
                       |
             ---------------------
             |         |         |
             v         v         v
          Container Container Container
          nginx-1    nginx-2    nginx-3
```

One image can create multiple independent containers.

### Real-World Example

An organization may use one Nginx image to create multiple containers:

- One container for development.
- One container for testing.
- One container for production.

All three containers can originate from the same image.

---

## 4. Docker Image Layers

Docker images are built using multiple layers.

Each instruction in a Dockerfile can create a new filesystem layer.

For example:

```dockerfile
FROM python:3.12-slim

WORKDIR /app

COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

COPY . .

CMD ["python", "app.py"]
```

### Understanding the Layers

The image contains filesystem changes produced by instructions such as:

1. `FROM` — Uses a base image.
2. `WORKDIR` — Sets the working directory.
3. `COPY requirements.txt .` — Adds the dependency file.
4. `RUN` — Installs dependencies.
5. `COPY . .` — Adds application source files.
6. `CMD` — Defines the default startup command.

Not every Dockerfile instruction creates a filesystem layer. For example, `CMD` defines image configuration rather than adding a filesystem layer.

### Layer Diagram

```text
+----------------------------------+
| Application Configuration       |
+----------------------------------+
| Application Source Code          |
+----------------------------------+
| Python Dependencies               |
+----------------------------------+
| Working Directory / Filesystem    |
+----------------------------------+
| Base Image: Python 3.12 Slim      |
+----------------------------------+
```

### Why Are Layers Important?

Docker uses layers to avoid rebuilding or downloading unchanged filesystem content unnecessarily.

For example:

If application source code changes but dependencies remain the same, Docker may reuse the dependency installation layer from its build cache.

This makes image builds faster.

### Important Concepts

- **Layer:** A filesystem change stored as part of an image.
- **Layer Reuse:** Multiple images can share common layers.
- **Build Cache:** Previously built results that Docker can reuse.
- **Copy-on-Write:** A container can add or modify files without modifying the original image layers.

---

## 5. Docker Image Tags

A tag identifies a particular image version or variant.

Example:

```text
nginx:latest
nginx:1.27
nginx:1.27-alpine
python:3.12-slim
node:22-alpine
```

The general format is:

```text
IMAGE_NAME:TAG
```

Examples:

| Image Reference | Meaning |
|---|---|
| `nginx:latest` | Nginx image with the latest tag |
| `nginx:1.27` | Nginx image tagged 1.27 |
| `nginx:alpine` | Nginx image using an Alpine-based variant |
| `python:3.12-slim` | Slim Python 3.12 image |

### What Is the Latest Tag?

When no tag is specified, Docker generally assumes `latest`.

For example:

```bash
docker pull nginx
```

is equivalent to:

```bash
docker pull nginx:latest
```

Important: `latest` does not automatically mean the newest version every time your local image is used. It is simply a tag that publishers can update.

For production environments, prefer explicitly maintained versions or immutable image digests.

---

## 6. Docker Registry

A Docker registry is a service that stores and distributes Docker images.

Developers can upload images to a registry and download them whenever needed.

### Common Docker Registries

| Registry | Purpose |
|---|---|
| Docker Hub | Public and private container images |
| Amazon ECR | AWS container image registry |
| GitHub Container Registry | Container image storage through GitHub |
| Google Artifact Registry | Container image storage on Google Cloud |
| Azure Container Registry | Container image storage on Microsoft Azure |
| Private Registry | Organization-managed image storage |

### Registry Workflow

```text
Developer
    |
    | docker pull nginx
    v
Docker Client
    |
    v
Docker Registry
    |
    | Image layers
    v
Local Docker Image Storage
    |
    v
Docker Container
```

A registry is different from the local Docker image storage on your machine.

---

## 7. Docker Hub

Docker Hub is a cloud-based registry service provided by Docker.

It allows developers to:

- Find public images.
- Download images.
- Upload their own images.
- Maintain image repositories.
- Manage private repositories.
- Distribute application images.

Website:

https://hub.docker.com/

### Official Image Examples

| Image | Purpose |
|---|---|
| `nginx` | Web server |
| `httpd` | Apache web server |
| `redis` | In-memory data store |
| `postgres` | PostgreSQL database |
| `mysql` | MySQL database |
| `python` | Python runtime |
| `node` | Node.js runtime |

Always verify the publisher and image documentation before using an image in production.

---

## 8. Pulling Docker Images

The `docker pull` command downloads an image from a registry.

### Syntax

```bash
docker pull IMAGE_NAME:TAG
```

### Examples

Download Nginx:

```bash
docker pull nginx
```

Download a specific Nginx tag:

```bash
docker pull nginx:1.27
```

Download Python:

```bash
docker pull python:3.12-slim
```

### Important Flags

| Flag | Purpose |
|---|---|
| `-a` | Pull all tagged images from a repository |
| `--platform` | Specify the target platform, such as `linux/amd64` |

Example:

```bash
docker pull --platform linux/amd64 nginx
```

This requests the image for the specified platform.

### Expected Result

Docker downloads the required image layers and stores the image locally.

---

## 9. Listing Docker Images

The `docker images` command displays images available in local Docker storage.

```bash
docker images
```

Alternative:

```bash
docker image ls
```

### Expected Output

```text
REPOSITORY   TAG       IMAGE ID       CREATED       SIZE
nginx        latest    abc123456789   2 days ago    192MB
httpd        latest    def987654321   3 days ago    148MB
```

### Important Columns

| Column | Meaning |
|---|---|
| REPOSITORY | Image name |
| TAG | Image version or tag |
| IMAGE ID | Image identifier |
| CREATED | Image creation time |
| SIZE | Image size |

---

## 10. Inspecting Docker Images

The `docker image inspect` command displays detailed information about an image.

### Syntax

```bash
docker image inspect IMAGE_NAME
```

Example:

```bash
docker image inspect nginx
```

### Important Information

The inspection output contains:

- Image ID.
- Repository tags.
- Architecture.
- Operating system.
- Image configuration.
- Environment variables.
- Default command.
- Exposed ports.
- Working directory.
- Root filesystem layer information.

### Extract Specific Information

Show the image ID:

```bash
docker image inspect nginx --format '{{.Id}}'
```

Show the image architecture:

```bash
docker image inspect nginx --format '{{.Architecture}}'
```

Show the operating system:

```bash
docker image inspect nginx --format '{{.Os}}'
```

Show image tags:

```bash
docker image inspect nginx --format '{{json .RepoTags}}'
```

---

## 11. Docker Image History

The `docker image history` command displays the history of an image.

It helps developers understand how an image was built and what instructions contributed to it.

### Syntax

```bash
docker image history IMAGE_NAME
```

Example:

```bash
docker image history nginx
```

### Important Columns

| Column | Meaning |
|---|---|
| IMAGE | Image or layer identifier |
| CREATED | When the layer was created |
| CREATED BY | Command or instruction responsible |
| SIZE | Size associated with the layer |
| COMMENT | Optional build comment |

### Display Complete Commands

```bash
docker image history --no-trunc nginx
```

The `--no-trunc` flag prevents Docker from shortening long output values.

### Why Is Image History Useful?

- Understanding image construction.
- Identifying large layers.
- Investigating unexpected image size.
- Understanding build instructions.
- Troubleshooting image problems.

Note: Image history is not a complete or guaranteed source-code reconstruction of the original Dockerfile.

---

## 12. Tagging Docker Images

The `docker image tag` command creates another reference to an existing image.

It does not rebuild or duplicate the image's filesystem layers.

### Syntax

```bash
docker image tag SOURCE_IMAGE TARGET_IMAGE
```

### Example

```bash
docker image tag nginx my-nginx:v1
```

This creates a new image reference:

```text
nginx:latest
my-nginx:v1
```

Both references point to the same underlying image ID.

### Why Do We Need Image Tagging?

Tagging is useful when:

- Preparing images for deployment.
- Maintaining application versions.
- Naming images for private registries.
- Organizing development and production releases.

### Example: Tag for Docker Hub

```bash
docker image tag nginx YOUR_DOCKERHUB_USERNAME/my-nginx:v1
```

Replace the placeholder with your Docker Hub username.

To upload the image, authenticate and push it:

```bash
docker login
docker push YOUR_DOCKERHUB_USERNAME/my-nginx:v1
```

Never store Docker Hub passwords or access tokens directly in source code.

---

## 13. Removing Docker Images

The `docker image rm` command removes an image reference from local Docker storage.

### Syntax

```bash
docker image rm IMAGE_NAME
```

Example:

```bash
docker image rm my-nginx:v1
```

### Remove Using Image ID

```bash
docker image rm IMAGE_ID
```

### Important Considerations

Docker may refuse to remove an image if a container references it.

If the image has multiple tags, removing one tag does not necessarily remove the underlying image data.

Do not remove images that are required by running or stopped containers.

---

## 14. Cleaning Up Unused Docker Images

Docker stores downloaded and built images locally.

Over time, unused images can consume disk space.

### Remove Dangling Images

```bash
docker image prune
```

This removes dangling images that are not tagged and are not referenced by containers.

### Remove All Unused Images

```bash
docker image prune -a
```

This removes images not referenced by any container.

### Show Disk Usage

```bash
docker system df
```

### Important Warning

Cleanup commands can remove images that you may want to reuse later.

Before cleanup:

1. Inspect local images.
2. Check which containers depend on them.
3. Understand whether the images can be downloaded or rebuilt again.
4. Use cleanup commands carefully.

Avoid running:

```bash
docker system prune -a --volumes
```

without understanding its effects. It can remove more than just unused images.

---

## 15. Hands-on Lab: Docker Image Management

In this lab, we will practice pulling, inspecting, understanding layers, tagging, and cleaning up images.

### Lab Objectives

- Download an Nginx image.
- List local images.
- Inspect image configuration.
- Explore image history.
- Create a new image tag.
- Verify shared image IDs.
- Remove an unused image reference.
- Verify cleanup.

### Step 1: Pull an Image

```bash
docker pull nginx
```

Purpose: Download the Nginx image from Docker Hub.

Expected result: Docker downloads the required image layers.

### Step 2: List Images

```bash
docker images
```

Purpose: Display locally available images.

Expected result: Nginx appears in the image list.

### Step 3: Inspect the Image

```bash
docker image inspect nginx
```

Purpose: Display detailed image configuration.

Expected result: Docker returns image metadata in JSON format.

### Step 4: Check the Image Architecture

```bash
docker image inspect nginx --format '{{.Architecture}}'
```

Purpose: Display the CPU architecture of the image.

Expected result: A value such as `amd64` or `arm64`.

### Step 5: Explore Image History

```bash
docker image history nginx
```

Purpose: Display image layers and their build history.

Expected result: Docker displays layer-related information.

### Step 6: Create a New Image Tag

```bash
docker image tag nginx my-nginx:v1
```

Purpose: Create a new reference for the existing Nginx image.

Expected result: The image can now be referenced using `my-nginx:v1`.

### Step 7: Verify Both Tags

```bash
docker images
```

Purpose: Verify that both image references exist.

Expected result:

```text
REPOSITORY   TAG       IMAGE ID
nginx        latest    abc123456789
my-nginx     v1        abc123456789
```

The actual image ID will be different on your machine.

Both tags should point to the same image ID.

### Step 8: Remove the New Tag

```bash
docker image rm my-nginx:v1
```

Purpose: Remove the additional image reference.

Expected result: The `my-nginx:v1` tag is removed.

Important: This does not necessarily remove the underlying image because `nginx:latest` still references it.

### Step 9: Verify Cleanup

```bash
docker images
```

Purpose: Confirm that the additional tag has been removed.

Expected result: The original Nginx image remains available.

### Step 10: Check Docker Disk Usage

```bash
docker system df
```

Purpose: Display Docker's disk usage.

Expected result: Docker displays storage consumed by images, containers, volumes, and build cache.

---

## 16. Verification Checklist

After completing the lab, verify the following:

- [ ] Nginx image was downloaded successfully.
- [ ] Local images were listed.
- [ ] Image configuration was inspected.
- [ ] Image architecture was identified.
- [ ] Image history was examined.
- [ ] A new image tag was created.
- [ ] Both tags shared the same image ID.
- [ ] The additional tag was removed.
- [ ] Original image remained available.
- [ ] Docker disk usage was inspected.

---

## 17. Common Problems and Troubleshooting

| Problem | Possible Cause | Investigation |
|---|---|---|
| Image pull fails | Network or registry issue | Check internet connection and registry availability |
| Image not found | Incorrect image name or tag | Verify the image name on Docker Hub |
| Permission denied | Authentication or permission issue | Check Docker access and registry authentication |
| Image cannot be removed | A container references the image | Inspect containers using the image |
| Image size is too large | Unnecessary dependencies or files | Examine image history |
| Platform mismatch | Image architecture differs from target | Inspect architecture and platform settings |
| Unexpected image version | Mutable tag such as `latest` | Inspect image digest and use explicit versions |

---

## 18. Docker Image Best Practices

### 1. Use Specific Image Tags

Prefer:

```dockerfile
FROM python:3.12-slim
```

Instead of:

```dockerfile
FROM python:latest
```

### 2. Use Minimal Base Images

Smaller base images can reduce download time, storage requirements, and attack surface.

### 3. Avoid Unnecessary Dependencies

Only install packages required by your application.

### 4. Use Trusted Images

Prefer verified publishers and official images.

### 5. Scan Images for Vulnerabilities

Use image scanning tools to identify known vulnerabilities before deployment.

### 6. Pin Production Images

For reproducible deployments, consider pinning images using immutable digests.

Example:

```dockerfile
FROM nginx@sha256:YOUR_VERIFIED_DIGEST
```

Use an actual verified digest rather than copying a placeholder.

### 7. Clean Up Unused Images

Remove unnecessary images carefully to control disk usage.

### 8. Do Not Store Secrets in Images

Never include passwords, API keys, access tokens, or private credentials in image layers.

---

## 19. What We Learned

In this topic, we covered:

- Docker images and their purpose.
- Difference between images and containers.
- Image layers and build caching.
- Image tags and versioning.
- Docker registries and Docker Hub.
- Pulling and listing images.
- Inspecting image configuration.
- Understanding image history.
- Tagging and removing images.
- Cleaning up unused images.
- Docker image best practices.

---

## 20. Practice Exercises

Complete these exercises without copying the lab commands blindly.

### Exercise 1: Image Discovery

1. Download the Redis image.
2. List all local images.
3. Identify the Redis image tag.
4. Find its architecture.

### Exercise 2: Image Inspection

1. Inspect the Redis image.
2. Find its operating system.
3. Find its image ID.
4. Examine its image history.

### Exercise 3: Image Tagging

1. Create a new tag named `my-redis:v1`.
2. Verify that both references share the same image ID.
3. Remove the additional tag.
4. Verify that the original image still exists.

### Exercise 4: Image Cleanup

1. Review locally available images.
2. Check Docker disk usage.
3. Identify dangling images.
4. Remove dangling images.
5. Verify the cleanup.

---

## 21. Official Documentation

- [Docker Images Overview](https://docs.docker.com/get-started/docker-concepts/building-images/)
- [Docker Image CLI Reference](https://docs.docker.com/reference/cli/docker/image/)
- [Docker Pull Reference](https://docs.docker.com/reference/cli/docker/image/pull/)
- [Docker Inspect Reference](https://docs.docker.com/reference/cli/docker/inspect/)
- [Docker Hub](https://hub.docker.com/)
- [Docker Build Cache](https://docs.docker.com/build/cache/)

---
