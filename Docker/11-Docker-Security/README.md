# Docker Security

## Learning Objectives

By the end of this topic, you should be able to:

- Understand Docker security fundamentals.
- Explain why containers should run as non-root users.
- Choose minimal and trusted base images.
- Scan Docker images for vulnerabilities.
- Understand Docker secrets and sensitive data handling.
- Explain Linux capabilities.
- Restrict container privileges.
- Use read-only container filesystems.
- Apply resource limits and security options.
- Build and run more secure Docker containers.

---

## 1. Introduction to Docker Security

Docker security is the practice of protecting containerized applications, images, infrastructure, and sensitive data from unauthorized access and attacks.

Containers provide isolation, but they are not automatically secure.

A poorly configured container can expose:

- Sensitive application data.
- Host system resources.
- API keys and passwords.
- Network services.
- Application dependencies with known vulnerabilities.

### Why Do We Need Docker Security?

Imagine a company running an application inside a Docker container.

If the container runs as root and an attacker exploits a vulnerability in the application, the attacker may gain unnecessary privileges inside the container.

If the container has excessive permissions or access to sensitive host resources, the impact can become much more serious.

Docker security helps reduce these risks through isolation, restricted permissions, trusted images, and secure configuration.

### Real-World Example

An organization runs a Node.js API inside Docker.

A secure configuration should:

1. Use a trusted and maintained base image.
2. Install only required dependencies.
3. Run the application as a non-root user.
4. Avoid storing passwords in the image.
5. Restrict container capabilities.
6. Use a read-only filesystem when possible.
7. Scan the image for known vulnerabilities.

---

## 2. Docker Security Architecture

Docker security involves several layers.

```text
                Docker Security
                       |
       +---------------+---------------+
       |               |               |
       v               v               v
   Image Security  Container Security  Host Security
       |               |               |
       |               |               |
  Trusted Images    Non-root User    Host Protection
  Image Scanning    Capabilities     Docker Daemon
  Minimal Images    Read-only FS     Kernel Security
       |               |               |
       +---------------+---------------+
                       |
                       v
                Application Security
                       |
                       v
                 Secure Container
```

### Security Layers

| Layer | Responsibility |
|---|---|
| Image Security | Protect images from vulnerable dependencies and malicious content |
| Container Security | Restrict permissions and runtime access |
| Host Security | Protect the host operating system and Docker Engine |
| Application Security | Protect application code, authentication, and data |

---

## 3. Running Containers as Non-Root Users

By default, many container images run processes as root unless the image or runtime configuration specifies another user.

Root is the superuser inside a Linux environment.

Running applications as root gives them more privileges than they usually need.

### Why Is Running as Root Dangerous?

If an attacker exploits an application vulnerability, the attacker may gain root privileges inside the container.

This can increase the impact of the attack, especially if additional container privileges or host resources are exposed.

### What Is a Non-Root User?

A non-root user is a regular Linux user without full administrative privileges.

For example:

```text
root
appuser
node
www-data
```

### Dockerfile Example

```dockerfile
FROM node:22-slim

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev

COPY . .

RUN groupadd -r appgroup && useradd -r -g appgroup appuser

USER appuser

EXPOSE 3000

CMD ["node", "server.js"]
```

Explanation:

- `groupadd` creates a Linux group.
- `useradd` creates a regular Linux user.
- `USER appuser` switches the default execution user.
- The application runs without root privileges.

**Important:** Ensure that the application has permission to access its required files and directories after switching users.

---

## 4. Minimal Base Images

A base image provides the operating system environment and tools needed by an application.

Examples:

```dockerfile
FROM ubuntu:24.04
```

```dockerfile
FROM debian:bookworm-slim
```

```dockerfile
FROM alpine:3.21
```

### What Is a Minimal Base Image?

A minimal base image contains only the components required by the application.

Examples include:

- Alpine Linux.
- Debian Slim.
- Distroless images.
- Scratch images.

### Why Use Minimal Images?

A smaller base image can reduce:

- Unnecessary packages.
- Image size.
- Number of potential vulnerable components.
- Attack surface.

### Comparison

| Image Type | Description |
|---|---|
| Ubuntu | General-purpose Linux image with many tools |
| Debian Slim | Smaller Debian-based image |
| Alpine | Lightweight Linux distribution |
| Distroless | Contains application runtime dependencies without a typical shell or package manager |
| Scratch | Empty base image |

**Important:** Smaller does not automatically mean more secure. Choose a maintained image compatible with your application and security requirements.

---

## 5. Docker Image Scanning

Docker images contain operating system packages, application dependencies, and other components.

Some components may contain known security vulnerabilities.

Image scanning helps identify these vulnerabilities.

### What Is a Vulnerability?

A vulnerability is a weakness in software that an attacker may exploit.

Examples:

- Outdated operating system packages.
- Vulnerable Node.js dependencies.
- Vulnerable Python libraries.
- Insecure application components.

### Why Scan Images?

Before deploying an image to production, we should understand whether it contains known security issues.

### Docker Scout

Docker Scout helps analyze Docker images and identify vulnerabilities.

Example:

```bash
docker scout quickview nginx:latest
```

Purpose:

- Analyzes the selected image.
- Provides an overview of its security status.
- Helps identify potential vulnerabilities.

View detailed CVE information:

```bash
docker scout cves nginx:latest
```

A CVE is a publicly documented identifier for a known cybersecurity vulnerability.

**Note:** Docker Scout availability and features depend on the Docker installation and account. Other image scanners include Trivy and Grype.

---

## 6. Docker Secrets

Applications often need sensitive information such as:

- Database passwords.
- API keys.
- Access tokens.
- Private certificates.
- Encryption keys.

These values are called secrets.

### Why Should We Protect Secrets?

Consider this Dockerfile:

```dockerfile
FROM node:22

WORKDIR /app

ENV DB_PASSWORD=my-secret-password

COPY . .

CMD ["node", "server.js"]
```

This is insecure because sensitive information is embedded in image configuration and may be exposed through image inspection or other metadata.

### Better Approach

Pass sensitive information through a secure secret-management mechanism.

For local development, an environment file can help keep configuration outside the Dockerfile, but it is not a complete production secrets-management solution.

For Docker Swarm services, Docker provides native secrets.

Example:

```bash
docker secret create db_password ./db_password.txt
```

This command creates a Docker Swarm secret from a file.

List secrets:

```bash
docker secret ls
```

**Important:** Docker Swarm secrets are available to Swarm services. They are not automatically available to ordinary standalone containers.

For production, use an appropriate secrets manager such as:

- Docker Swarm secrets.
- AWS Secrets Manager.
- Azure Key Vault.
- HashiCorp Vault.

Never commit real secrets to Git repositories.

---

## 7. Linux Capabilities

Linux capabilities divide traditional root privileges into smaller permission units.

Instead of giving a process all root privileges, we can provide only the capabilities it needs.

### Why Are Capabilities Important?

A container may need a specific privileged operation without needing full root access.

For example, a network service might require permission to bind to a privileged port.

Instead of giving the container all privileges, we can grant a specific capability.

### Common Capabilities

| Capability | Purpose |
|---|---|
| `NET_BIND_SERVICE` | Bind to privileged network ports |
| `NET_ADMIN` | Perform network administration |
| `SYS_ADMIN` | Perform various system administration operations |
| `CHOWN` | Change file ownership |
| `DAC_OVERRIDE` | Bypass some file permission checks |

### Drop All Capabilities

```bash
docker run -d \
  --name secure-nginx \
  --cap-drop=ALL \
  nginx:alpine
```

Purpose:

- `--cap-drop=ALL` removes all Linux capabilities from the container.
- Reduces unnecessary privileges.

However, this may prevent some applications from functioning correctly.

### Add a Required Capability

```bash
docker run -d \
  --name secure-nginx \
  --cap-drop=ALL \
  --cap-add=NET_BIND_SERVICE \
  nginx:alpine
```

This adds only the specified capability back.

**Important:** Test application requirements before dropping or adding capabilities in production.

---

## 8. Read-Only Container Filesystems

A read-only filesystem prevents a container from modifying its root filesystem.

By default, containers have a writable container layer.

If an application is compromised, an attacker may attempt to modify files inside the container.

A read-only filesystem reduces the places where changes can be made.

### Run a Container with Read-Only Filesystem

```bash
docker run -d \
  --name readonly-nginx \
  --read-only \
  nginx:alpine
```

Purpose:

- `--read-only` makes the container root filesystem read-only.
- Prevents normal writes to the container's root filesystem.

Some applications need temporary writable directories.

We can provide temporary writable storage using `tmpfs`.

Example:

```bash
docker run -d \
  --name readonly-nginx \
  --read-only \
  --tmpfs /var/cache/nginx \
  --tmpfs /var/run \
  nginx:alpine
```

The exact writable directories depend on the application.

**Important:** A read-only filesystem does not automatically make all mounted volumes or external data read-only. Configure mounts separately.

---

## 9. Docker Privileged Mode

Docker provides a privileged mode that gives a container significantly expanded access to host devices and Linux capabilities.

Example:

```bash
docker run --privileged nginx
```

This should generally be avoided for ordinary application containers.

### Why Is Privileged Mode Dangerous?

It can weaken container isolation and increase the potential impact of a compromised process.

### Safer Alternative

Grant only the specific capability or device access that an application requires.

For example:

```bash
docker run -d \
  --cap-drop=ALL \
  --cap-add=NET_BIND_SERVICE \
  nginx:alpine
```

Use privileged mode only for carefully reviewed workloads that genuinely require it.

---

## 10. Resource Limits

Containers share the host's available resources.

An application that consumes excessive CPU or memory can affect other workloads.

Docker allows resource limits to be configured.

### Memory Limit

```bash
docker run -d \
  --name limited-nginx \
  --memory=256m \
  nginx:alpine
```

Purpose:

- Limits the container's memory usage to 256 MB.

### CPU Limit

```bash
docker run -d \
  --name cpu-limited-nginx \
  --cpus=0.5 \
  nginx:alpine
```

Purpose:

- Limits the container to approximately half of one CPU core's capacity.

Resource limits help improve availability and reduce the impact of resource exhaustion.

---

## 11. Docker Security Options

Docker supports several runtime security options.

### No New Privileges

```bash
docker run -d \
  --name secure-nginx \
  --security-opt=no-new-privileges:true \
  nginx:alpine
```

Purpose:

- Prevents processes inside the container from gaining additional privileges through mechanisms such as setuid or setgid execution.

### Seccomp

Seccomp is a Linux kernel feature that restricts the system calls a process can make.

Docker uses a default seccomp profile on supported Linux configurations.

For many application containers, keeping the default profile is a sensible starting point.

Custom profiles should be tested carefully because blocking required system calls can break applications.

### AppArmor

AppArmor is a Linux security module that can enforce access-control policies for processes.

Docker can use AppArmor profiles on supported Linux hosts.

These host security features depend on the underlying operating system and Docker environment.

---

## 12. Docker Security Hands-on Lab

In this lab, we will compare a default Nginx container with a container running as a non-root user.

We will use a dedicated lab image and containers.

### Project Structure

```text
Docker-Security-Lab/
│
├── Dockerfile
└── index.html
```

### Step 1: Create the Project Directory

```bash
mkdir Docker-Security-Lab
cd Docker-Security-Lab
```

### Step 2: Create index.html

```html
<!DOCTYPE html>
<html>
<head>
    <title>Docker Security Lab</title>
</head>
<body>
    <h1>Docker Security Lab</h1>
    <p>This application is running as a non-root user.</p>
</body>
</html>
```

### Step 3: Create Dockerfile

```dockerfile
FROM nginxinc/nginx-unprivileged:stable-alpine

COPY index.html /usr/share/nginx/html/index.html

EXPOSE 8080

USER 101
```

Explanation:

- `nginx-unprivileged` is an Nginx image designed to run without root privileges.
- `COPY` adds our HTML file.
- Port `8080` is used because an unprivileged process cannot normally bind to privileged ports.
- `USER 101` selects the non-root user configured by this image.

### Step 4: Build the Image

```bash
docker build -t docker-security-lab:v1 .
```

Expected result:

Docker builds an image named `docker-security-lab:v1`.

### Step 5: Run the Container

```bash
docker run -d \
  --name security-nonroot-lab \
  -p 8089:8080 \
  docker-security-lab:v1
```

Purpose:

- Starts the application in detached mode.
- Maps host port `8089` to container port `8080`.

### Step 6: Verify the Container User

```bash
docker exec security-nonroot-lab id
```

Expected result should show a non-zero user ID.

Example:

```text
uid=101(nginx) gid=101(nginx) groups=101(nginx)
```

The exact username and group output can depend on the image version.

### Step 7: Verify the HTTP Response

Open:

http://localhost:8089

Expected response:

```text
Docker Security Lab

This application is running as a non-root user.
```

### Step 8: Verify Container Configuration

```bash
docker inspect security-nonroot-lab --format '{{.Config.User}}'
```

Expected result:

```text
101
```

This confirms the configured container user.

### Step 9: Check Container Logs

```bash
docker logs security-nonroot-lab
```

This displays the application logs.

### Step 10: Clean Up the Lab

Remove only the container created for this exercise:

```bash
docker rm -f security-nonroot-lab
```

Remove the lab image:

```bash
docker image rm docker-security-lab:v1
```

---

## 13. Verifying Security Settings

Docker provides commands to inspect container security configuration.

### Inspect the Container User

```bash
docker inspect <container-name> --format '{{.Config.User}}'
```

### Inspect Read-Only Root Filesystem

```bash
docker inspect <container-name> --format '{{.HostConfig.ReadonlyRootfs}}'
```

Expected output:

```text
true
```

when the container was started with `--read-only`.

### Inspect Security Options

```bash
docker inspect <container-name> --format '{{json .HostConfig.SecurityOpt}}'
```

### Inspect Capabilities

```bash
docker inspect <container-name> --format '{{json .HostConfig.CapDrop}}'
```

### Monitor Container Resources

```bash
docker stats
```

Displays live CPU, memory, network, and block I/O statistics.

---

## 14. Troubleshooting

| Problem | Possible Cause | How to Investigate |
|---|---|---|
| Container exits | Application error or missing permissions | `docker logs <container>` |
| Permission denied | Non-root user cannot access a required file | Inspect file ownership and permissions |
| Nginx cannot write files | Root filesystem is read-only | Check required writable directories and mounts |
| Application cannot bind to port | Process lacks permission for a privileged port | Use an unprivileged port or a required capability |
| Image scanning fails | Scanner unavailable or registry authentication issue | Check scanner installation and registry access |
| Container cannot start | Security restrictions block required operations | Inspect logs and runtime security settings |
| Application runs out of memory | Memory limit is too restrictive | Check `docker stats` and container events |

---

## 15. Production Security Checklist

### Image Security

- Use trusted and maintained base images.
- Prefer minimal images where practical.
- Scan images for vulnerabilities.
- Pin image versions or digests.
- Rebuild images regularly to receive security updates.

### Container Security

- Run applications as non-root users.
- Drop unnecessary Linux capabilities.
- Avoid privileged mode.
- Use read-only root filesystems where possible.
- Apply resource limits.
- Enable `no-new-privileges` where compatible.

### Secrets Management

- Never store passwords in Dockerfiles.
- Never commit secrets to Git.
- Use dedicated secrets-management systems.
- Restrict access to sensitive configuration.
- Rotate credentials when necessary.

### Host Security

- Keep Docker Engine and the host operating system updated.
- Restrict access to the Docker daemon.
- Protect the Docker socket.
- Use appropriate network isolation.
- Monitor container activity.

### Operational Security

- Review image vulnerabilities.
- Monitor container logs.
- Maintain image update policies.
- Back up important data.
- Test security settings before production deployment.

---

## 16. What We Learned

After completing this topic, you should understand:

- Docker security fundamentals.
- Why non-root users matter.
- How minimal images reduce unnecessary components.
- How image scanning works.
- How to manage sensitive information.
- What Linux capabilities are.
- How read-only filesystems work.
- Why privileged mode is risky.
- How to configure resource limits.
- How Docker security options improve isolation.
- How to verify security settings.

---

## 17. Practice Exercises

### Beginner

1. Run a container as a non-root user.
2. Verify its user ID.
3. Inspect its configured user.
4. Compare a minimal image with a larger base image.

### Intermediate

1. Run a container with `--read-only`.
2. Add a writable temporary directory using `--tmpfs`.
3. Drop all Linux capabilities.
4. Configure a memory limit.
5. Enable `no-new-privileges`.

### Advanced

1. Scan an application image for vulnerabilities.
2. Create a secure multi-stage Dockerfile.
3. Run the final image as a non-root user.
4. Configure a read-only root filesystem.
5. Use a secrets manager for application credentials.
6. Document a production container security policy.

---

## 18. Official Documentation

- [Docker Documentation](https://docs.docker.com/)
- [Docker Security](https://docs.docker.com/engine/security/)
- [Docker Scout](https://docs.docker.com/scout/)
- [Docker Secrets](https://docs.docker.com/engine/swarm/secrets/)
- [Docker Run Reference](https://docs.docker.com/reference/cli/docker/container/run/)
- [Docker Build Best Practices](https://docs.docker.com/build/building/best-practices/)
- [Linux Capabilities](https://man7.org/linux/man-pages/man7/capabilities.7.html)
- [Linux Seccomp](https://docs.docker.com/engine/security/seccomp/)

---
