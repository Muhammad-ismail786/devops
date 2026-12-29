# Docker Hub and Registry

## Learning Objectives

By the end of this topic, you should be able to:

- Understand Docker Hub and container registries.
- Explain repositories, images, and tags.
- Create a Docker Hub account and repository.
- Authenticate Docker CLI with Docker Hub.
- Tag and push Docker images to Docker Hub.
- Pull images from remote registries.
- Understand public and private repositories.
- Work with private container registries.
- Apply security best practices when publishing images.

---

## 1. Introduction to Docker Registry

A Docker Registry is a service that stores and distributes Docker images.

When we build an image on our local machine, that image is available locally. If another developer or production server needs the same image, we need a way to share it.

A Docker Registry solves this problem by allowing developers to upload and download container images.

### Why Do We Need a Registry?

Imagine a development team working on the same application:

1. A developer builds a Docker image.
2. The developer pushes the image to a registry.
3. Another developer pulls that image.
4. A deployment server pulls the same image.
5. Everyone uses the same application image.

Without a registry, developers would need to manually transfer image files between machines.

### Real-World Example

A developer builds an application image:

```bash
docker build -t my-api:v1 .
```

The developer pushes it to Docker Hub:

```bash
docker push username/my-api:v1
```

A production server downloads it:

```bash
docker pull username/my-api:v1
```

Now the production server can run the same application image.

---

## 2. What Is Docker Hub?

Docker Hub is Docker's cloud-based image registry.

It allows developers to:

- Store Docker images.
- Share images with other developers.
- Download official images.
- Publish application images.
- Create public and private repositories.
- Manage image tags.

Website:

https://hub.docker.com/

### Common Docker Hub Image Examples

| Image | Purpose |
|---|---|
| `nginx` | Web server |
| `httpd` | Apache web server |
| `postgres` | PostgreSQL database |
| `redis` | In-memory data store |
| `node` | Node.js runtime |
| `python` | Python runtime |

These images can be downloaded using `docker pull`.

---

## 3. Docker Registry vs Docker Hub

These two terms are related, but they are not identical.

| Docker Registry | Docker Hub |
|---|---|
| General service for storing images | A hosted registry service |
| Can be self-hosted or cloud-hosted | Hosted by Docker |
| Can be private or public | Supports public and private repositories |
| Can be operated by an organization | Managed by Docker |

**Important:** Docker Hub is one example of a container registry. Other options include Amazon ECR, Azure Container Registry, and GitHub Container Registry.

---

## 4. Registry Architecture

The following diagram explains how developers and servers communicate with a registry.

```text
                 Developer Machine
                +-------------------+
                |                   |
                |   Docker Client   |
                |                   |
                |   Local Image     |
                +---------+---------+
                          |
                          | docker push
                          |
                          v
                +-------------------+
                |                   |
                |   Docker Hub      |
                |                   |
                |   Repository      |
                |   Image Tags      |
                |                   |
                +---------+---------+
                          ^
                          |
                          | docker pull
                          |
                +---------+---------+
                |                   |
                | Production Server |
                |                   |
                |   Docker Engine   |
                |                   |
                +-------------------+
```

### How It Works

1. Docker Client communicates with the registry.
2. The client uploads an image using `docker push`.
3. The registry stores the image layers and manifest.
4. Another machine downloads the image using `docker pull`.
5. Docker Engine uses the downloaded image to create containers.

---

## 5. Understanding Docker Repository

A repository is a named collection of related Docker images.

For example:

```text
username/my-api
```

This repository can contain multiple versions of an application.

```text
username/my-api:v1
username/my-api:v2
username/my-api:latest
```

Each tag identifies a particular image version or release.

### Repository Naming Format

```text
[REGISTRY_HOST]/[NAMESPACE]/[REPOSITORY]:[TAG]
```

Example:

```text
docker.io/ismail786/my-api:v1
```

| Component | Meaning |
|---|---|
| `docker.io` | Docker Hub registry |
| `ismail786` | Docker Hub username or namespace |
| `my-api` | Repository name |
| `v1` | Image tag |

For Docker Hub, the registry hostname can normally be omitted:

```text
ismail786/my-api:v1
```

---

## 6. Understanding Image Tags

Tags help us identify different versions of an image.

Example:

```text
my-api:v1
my-api:v2
my-api:latest
my-api:production
my-api:development
```

### Why Are Tags Important?

Suppose an application has three releases:

- `v1`: First release.
- `v2`: Second release.
- `v3`: Third release.

A deployment server can select a specific version instead of always downloading the newest image.

### Important Note About Latest

`latest` is just a tag name. It does not automatically mean the newest or most stable version.

For production environments, prefer explicitly versioned tags or immutable image digests.

---

## 7. Creating a Docker Hub Account

Before pushing images, create a Docker Hub account.

Website:

https://hub.docker.com/

Steps:

1. Open Docker Hub.
2. Create an account.
3. Verify your email if requested.
4. Sign in.
5. Open your repositories.
6. Create a repository named `docker-registry-lab`.

For this practical, use a repository you control.

You can choose:

- Public repository: Anyone can pull the image.
- Private repository: Access is restricted to authorized users.

**Important:** Replace `YOUR_DOCKERHUB_USERNAME` in the following examples with your actual Docker Hub username.

---

## 8. Docker Hub Authentication

Before pushing images, authenticate your Docker CLI.

Command:

```bash
docker login
```

Purpose:

- Connects Docker CLI to a registry.
- Authenticates your Docker Hub account.
- Allows authorized push and pull operations.

Expected result:

```text
Login Succeeded
```

### Security Recommendation

For interactive authentication, use Docker's supported browser-based login flow when available.

For automation, use a Docker Hub personal access token rather than your account password.

Example:

```bash
docker login --username YOUR_DOCKERHUB_USERNAME
```

Docker prompts for a password or access token.

Do not write your password or token directly in scripts, Dockerfiles, or Git repositories.

---

## 9. Tagging an Image for Docker Hub

Docker Hub expects an image name containing your Docker Hub namespace and repository.

Suppose we have a local image:

```text
nginx:latest
```

We can tag it for our Docker Hub account:

```bash
docker tag nginx:latest YOUR_DOCKERHUB_USERNAME/docker-registry-lab:v1
```

Purpose:

- Creates another reference to the existing image.
- Associates the image with your Docker Hub username.
- Prepares the image for pushing.

Expected result:

```bash
docker images
```

You should see both image names:

```text
REPOSITORY                                      TAG
nginx                                           latest
YOUR_DOCKERHUB_USERNAME/docker-registry-lab    v1
```

**Important:** Tagging does not upload or duplicate the image. It creates another local name for the same image.

---

## 10. Pushing an Image to Docker Hub

After tagging, upload the image to Docker Hub.

Command:

```bash
docker push YOUR_DOCKERHUB_USERNAME/docker-registry-lab:v1
```

Purpose:

- Uploads the image to Docker Hub.
- Publishes the image under your repository.
- Makes it available to authorized users.

Expected result:

```text
The push refers to repository
docker.io/YOUR_DOCKERHUB_USERNAME/docker-registry-lab

v1: digest: sha256:... size: ...
```

The image should now appear in your Docker Hub repository.

Website:

https://hub.docker.com/

---

## 11. Pulling an Image from Docker Hub

Once an image is available in a registry, another machine can download it.

Command:

```bash
docker pull YOUR_DOCKERHUB_USERNAME/docker-registry-lab:v1
```

Purpose:

- Downloads the image from Docker Hub.
- Stores it in the local Docker image cache.
- Allows containers to be created from that image.

Verify:

```bash
docker images
```

Expected result:

```text
REPOSITORY                                      TAG
YOUR_DOCKERHUB_USERNAME/docker-registry-lab    v1
```

### Run the Pulled Image

```bash
docker run -d -p 8086:80 --name registry-lab YOUR_DOCKERHUB_USERNAME/docker-registry-lab:v1
```

Purpose:

- Creates a container from the downloaded image.
- Maps host port `8086` to container port `80`.
- Runs the container in detached mode.

Open:

http://localhost:8086

You should see the Nginx welcome page.

---

## 12. Public vs Private Repositories

Docker Hub supports public and private repositories.

| Public Repository | Private Repository |
|---|---|
| Anyone can pull the image | Only authorized users can pull |
| Suitable for open-source images | Suitable for internal applications |
| Image is publicly accessible | Access is restricted |
| No authentication required for public pulls | Authentication and authorization required |

### When Should We Use Public Repositories?

- Open-source projects.
- Public demo applications.
- Learning and practice images.
- Images intended for public distribution.

### When Should We Use Private Repositories?

- Company applications.
- Internal services.
- Proprietary application images.
- Images that should not be publicly distributed.

**Security Note:** A private repository does not make secrets inside an image safe. Never include passwords, API keys, or private certificates in an image.

---

## 13. Working with Private Registries

Organizations often use private registries to manage their application images.

Examples:

| Registry | Provider |
|---|---|
| Docker Hub | Docker |
| Amazon ECR | AWS |
| Azure Container Registry | Microsoft Azure |
| GitHub Container Registry | GitHub |
| Google Artifact Registry | Google Cloud |

### Why Use a Private Registry?

- Control access to application images.
- Store internal company images.
- Integrate with CI/CD pipelines.
- Manage image versions.
- Control image distribution.

### Example: Private Registry Image Name

```text
registry.example.com/team/my-api:v1
```

Here:

- `registry.example.com` is the registry hostname.
- `team` is the namespace.
- `my-api` is the repository.
- `v1` is the tag.

The registry must exist and be accessible before pushing images to it.

---

## 14. Running a Local Private Registry

Docker provides a registry image that can be used to run a local registry for learning and testing.

Start a local registry:

```bash
docker run -d -p 5000:5000 --name local-registry registry:2
```

Purpose:

- Starts a local Docker Registry service.
- Maps host port `5000` to registry port `5000`.
- Makes the registry accessible at `localhost:5000`.

### Tag an Image for the Local Registry

```bash
docker tag nginx:latest localhost:5000/my-nginx:v1
```

### Push the Image

```bash
docker push localhost:5000/my-nginx:v1
```

### Pull the Image

```bash
docker pull localhost:5000/my-nginx:v1
```

### List Repositories

For a local registry configured with its default catalog API:

```bash
curl http://localhost:5000/v2/_catalog
```

Expected example:

```json
{
  "repositories": [
    "my-nginx"
  ]
}
```

### List Tags

```bash
curl http://localhost:5000/v2/my-nginx/tags/list
```

Expected example:

```json
{
  "name": "my-nginx",
  "tags": [
    "v1"
  ]
}
```

**Important:** This basic local registry is for learning only. It does not provide production-grade authentication, TLS configuration, persistent storage, or access controls.

For production, configure TLS, authentication, authorization, persistent storage, and appropriate network security.

---

## 15. Docker Image Digests

An image tag can point to a different image after it is updated.

For example:

```text
my-api:latest
```

The image behind this tag may change over time.

An image digest identifies image content using a cryptographic hash.

Example:

```text
nginx@sha256:abcdef123456...
```

### Why Are Digests Important?

- Provide an immutable image reference.
- Help ensure deployments use the exact image content.
- Improve release reproducibility.
- Support image integrity verification.

For production deployments, consider using image digests when exact image identity is important.

---

## 16. Hands-on Lab: Push and Pull from Docker Hub

In this lab, we will publish a non-sensitive Nginx image to a Docker Hub repository.

### Step 1: Create a Docker Hub Repository

Create a repository named:

```text
docker-registry-lab
```

Choose public or private visibility.

### Step 2: Authenticate

```bash
docker login
```

Expected result:

```text
Login Succeeded
```

### Step 3: Tag the Existing Nginx Image

```bash
docker tag nginx:latest YOUR_DOCKERHUB_USERNAME/docker-registry-lab:v1
```

### Step 4: Verify the Tag

```bash
docker images
```

Confirm that the tagged image appears.

### Step 5: Push the Image

```bash
docker push YOUR_DOCKERHUB_USERNAME/docker-registry-lab:v1
```

### Step 6: Verify on Docker Hub

Open your repository on Docker Hub and confirm that tag `v1` is available.

### Step 7: Pull the Image

To test downloading the published image, remove only the local tagged reference:

```bash
docker image rm YOUR_DOCKERHUB_USERNAME/docker-registry-lab:v1
```

This removes the local tag, not the remote image. If another local tag references the same image, the underlying image data may remain.

Now pull it again:

```bash
docker pull YOUR_DOCKERHUB_USERNAME/docker-registry-lab:v1
```

### Step 8: Run the Downloaded Image

```bash
docker run -d -p 8086:80 --name registry-lab YOUR_DOCKERHUB_USERNAME/docker-registry-lab:v1
```

Open:

http://localhost:8086

Expected result: Nginx welcome page.

### Step 9: Verify the Container

```bash
docker ps
```

Inspect the container:

```bash
docker inspect registry-lab
```

Check logs:

```bash
docker logs registry-lab
```

### Step 10: Clean Up the Lab

Remove only the lab container:

```bash
docker rm -f registry-lab
```

Do not remove the existing `my-nginx` or `my-apache` containers.

---

## 17. Important Docker Registry Commands

| Command | Purpose |
|---|---|
| `docker login` | Authenticate with a registry |
| `docker logout` | Log out from a registry |
| `docker tag` | Assign a new image name or tag |
| `docker push` | Upload an image |
| `docker pull` | Download an image |
| `docker search nginx` | Search Docker Hub for images |
| `docker images` | List local images |
| `docker image inspect nginx` | Inspect image metadata |
| `docker manifest inspect nginx:latest` | Inspect a registry image manifest |
| `docker image rm IMAGE` | Remove a local image reference |

---

## 18. Troubleshooting

| Problem | Possible Cause | How to Investigate |
|---|---|---|
| `unauthorized: authentication required` | Not authenticated or insufficient permissions | Run `docker login` and verify repository access |
| `denied: requested access to the resource is denied` | Incorrect username, repository name, or permissions | Check the image name and Docker Hub permissions |
| `tag does not exist` | Incorrect or missing image tag | Run `docker images` |
| `manifest unknown` | Image or tag does not exist in the registry | Verify repository and tag |
| `connection refused` | Registry is unavailable | Check registry service and network |
| `port is already allocated` | Registry port is already in use | Choose another host port |
| `no basic auth credentials` | Registry authentication is missing | Authenticate with the correct registry |

---

## 19. Production Considerations

### 19.1 Security

- Never publish secrets inside Docker images.
- Use access tokens instead of account passwords in automation.
- Restrict access to private repositories.
- Enable TLS for registry communication.
- Scan images for known vulnerabilities.
- Use trusted base images.

### 19.2 Image Versioning

- Use meaningful version tags.
- Avoid relying only on `latest`.
- Keep release tags consistent.
- Use image digests when immutable references are required.

### 19.3 Reliability

- Use a reliable registry service.
- Configure persistent storage for self-hosted registries.
- Back up registry data.
- Monitor registry availability.
- Define image retention policies.

### 19.4 CI/CD Integration

A typical CI/CD pipeline performs these steps:

```text
Developer pushes code
        |
        v
CI Pipeline starts
        |
        v
Build Docker Image
        |
        v
Run Tests
        |
        v
Scan Image
        |
        v
Push Image to Registry
        |
        v
Deploy Image
```

### 19.5 Resource and Storage Management

- Remove unused images and old tags when appropriate.
- Configure storage capacity.
- Monitor registry disk usage.
- Avoid keeping unnecessary image versions indefinitely.

---

## 20. What We Learned

After completing this topic, you should understand:

- What a Docker Registry is.
- What Docker Hub provides.
- The difference between a registry and a repository.
- How image tags work.
- How Docker authentication works.
- How to tag and push images.
- How to pull images from a registry.
- The difference between public and private repositories.
- How to run a local registry.
- Why image digests matter.
- How registries fit into CI/CD pipelines.

---

## 21. Practice Exercises

### Beginner

1. Create a Docker Hub account.
2. Create a public repository.
3. Authenticate using Docker CLI.
4. Tag an existing Nginx image.
5. Push the image to Docker Hub.

### Intermediate

1. Pull your published image.
2. Create a second tag named `v2`.
3. Push the second tag.
4. Create a private repository.
5. Compare public and private repository access.

### Advanced

1. Run a local Docker Registry.
2. Push an image to the local registry.
3. Pull the same image.
4. Inspect repository tags through the Registry API.
5. Design a registry workflow for a CI/CD pipeline.

---

## 22. Official Documentation

- [Docker Hub](https://hub.docker.com/)
- [Docker Hub Documentation](https://docs.docker.com/docker-hub/)
- [Docker Registry Documentation](https://docs.docker.com/registry/)
- [Docker Image Tag](https://docs.docker.com/reference/cli/docker/image/tag/)
- [Docker Image Push](https://docs.docker.com/reference/cli/docker/image/push/)
- [Docker Image Pull](https://docs.docker.com/reference/cli/docker/image/pull/)
- [Docker Login](https://docs.docker.com/reference/cli/docker/login/)
- [Docker Image Digests](https://docs.docker.com/dhi/core-concepts/digests/)

---
