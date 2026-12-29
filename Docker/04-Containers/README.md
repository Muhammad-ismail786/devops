# Docker Containers

## Learning Objectives

By the end of this topic, you should be able to explain and demonstrate:

- What Docker containers are and how they work.
- The difference between Docker images and containers.
- Container lifecycle and states.
- How Docker manages container processes.
- Process isolation using Linux namespaces and cgroups.
- How to run containers in foreground and detached mode.
- How to publish container ports.
- How to view container logs.
- How to execute commands inside running containers.
- How to configure environment variables.
- How to configure container restart policies.
- How to inspect container configuration and state.
- How to stop, start, restart, and remove containers.
- How to monitor container resource usage.
- How to troubleshoot common container problems.

---

## 1. Introduction to Docker Containers

A Docker container is an isolated environment in which an application and its required processes run.

Containers are created from Docker images.

A container includes:

- Application process.
- Container filesystem.
- Runtime configuration.
- Environment variables.
- Network configuration.
- Resource limitations.
- Writable filesystem layer.

Containers share the host operating system kernel instead of running a complete guest operating system for each container.

### Real-World Example

Suppose we have a Node.js backend application.

Normally, we need to install Node.js, dependencies, and configure the application environment.

With Docker, we can package the application environment into an image and run it as a container.

```bash
docker run -d --name my-backend node:22-alpine
```

This command creates and starts a container using the Node.js image.

Note: This example uses the image's default Node.js process. For a real backend, we would provide the application files and startup command.

---

## 2. Why Do We Need Docker Containers?

Applications often behave differently across development, testing, and production environments.

Common problems include:

- Dependency conflicts.
- Different runtime versions.
- Application environment inconsistencies.
- Difficult deployment processes.
- Manual configuration errors.
- Applications interfering with each other.
- Difficult application scaling.

Docker containers help solve these problems by providing isolated and repeatable application environments.

### Benefits

1. **Isolation:** Applications run in separate environments.
2. **Portability:** Containers can run across compatible Docker environments.
3. **Consistency:** The same image provides a consistent application environment.
4. **Fast Startup:** Containers usually start faster than virtual machines.
5. **Resource Efficiency:** Containers share the host kernel.
6. **Scalability:** Multiple containers can run from the same image.
7. **Reproducibility:** Applications can be deployed using repeatable configurations.

### Trade-offs

- Containers share the host kernel, so they are not equivalent to full virtual machines.
- Incorrect resource limits can affect host performance.
- Containers are temporary by design; important data needs persistent storage.
- Poor security configuration can expose the host or other services.
- Container networking and orchestration add operational complexity.

---

## 3. Docker Image vs Docker Container

An image and a container are related but different concepts.

| Docker Image | Docker Container |
|---|---|
| Read-only template | Created instance of an image |
| Contains application files and dependencies | Runs application processes |
| Used to create containers | Uses an image as its starting point |
| Can be reused | Has an independent writable layer |
| Does not execute an application itself | Executes application processes |

### Diagram

```text
              Docker Image
               nginx:latest
                    |
          ---------------------
          |         |         |
          v         v         v
       Container Container Container
       nginx-1    nginx-2    nginx-3
```

One image can create multiple containers.

Each container has its own configuration, process state, network settings, and writable layer.

---

## 4. Docker Container Architecture

A container is not a complete virtual machine.

It uses operating system features to isolate processes.

Important Linux technologies include:

### 4.1 Namespaces

Namespaces provide isolation between processes and system resources.

Examples:

- PID namespace: Isolates process IDs.
- Network namespace: Isolates network interfaces and routing.
- Mount namespace: Isolates filesystem mount points.
- UTS namespace: Isolates hostname information.
- IPC namespace: Isolates inter-process communication.
- User namespace: Maps user and group IDs.

### 4.2 Control Groups (cgroups)

Control groups manage and account for resource usage.

They can control:

- CPU usage.
- Memory usage.
- Process limits.
- Other system resources.

### Architecture Diagram

```text
              Host Linux Kernel
                     |
        -----------------------------
        |             |             |
        v             v             v
    Container 1   Container 2   Container 3
        |             |             |
      nginx          redis         node.js
        |             |             |
    Namespaces      Namespaces    Namespaces
    and cgroups     and cgroups   and cgroups
```

Containers share the host kernel but have isolated process environments.

### Real-World Example

A company may run:

- Nginx in one container.
- Node.js API in another container.
- Redis in another container.

Each service can operate independently while sharing the host kernel.

---

## 5. Container Lifecycle

A Docker container moves through different states during its lifecycle.

Important states include:

| State | Meaning |
|---|---|
| Created | Container has been created but not started |
| Running | Container process is executing |
| Paused | Container processes are temporarily frozen |
| Restarting | Container is being restarted |
| Exited | Main container process has stopped |
| Dead | Container is in an unrecoverable state |

### Lifecycle Diagram

```text
       Docker Image
            |
            v
         Created
            |
            v
         Running
         /  |  \
        /   |   \
       v    v    v
    Paused Exited Restarting
       |       |
       v       v
    Running  Running
```

The actual lifecycle depends on the operations performed and the container's main process.

### Common Lifecycle Commands

#### Create a container

```bash
docker create --name my-container nginx
```

Creates a container without starting it.

#### Start a container

```bash
docker start my-container
```

Starts an existing stopped container.

#### Stop a container

```bash
docker stop my-container
```

Requests graceful termination of the container's main process.

#### Restart a container

```bash
docker restart my-container
```

Stops and starts an existing container.

#### Pause a container

```bash
docker pause my-container
```

Freezes its processes temporarily.

#### Unpause a container

```bash
docker unpause my-container
```

Resumes paused processes.

#### Remove a container

```bash
docker rm my-container
```

Removes a stopped container.

Important: Removing a container does not normally remove its image or named volumes.

---

## 6. Foreground and Detached Containers

Docker containers can run in foreground or detached mode.

### 6.1 Foreground Mode

By default, `docker run` attaches your terminal to the container's main process.

Example:

```bash
docker run --name foreground-nginx nginx
```

Characteristics:

- Terminal remains attached.
- Application output can appear in the terminal.
- Useful for debugging and development.
- Stopping the attached process with Ctrl+C can stop the container.

### 6.2 Detached Mode

The `-d` flag runs the container in the background.

Example:

```bash
docker run -d --name background-nginx nginx
```

Characteristics:

- Terminal returns immediately.
- Container continues running in the background.
- Useful for web servers and backend services.
- Logs can be viewed separately.

### Comparison

| Foreground | Detached |
|---|---|
| Terminal attached | Runs in background |
| Output visible in terminal | Logs accessed separately |
| Useful for debugging | Useful for services |
| No `-d` flag | Uses `-d` flag |

---

## 7. Container Port Mapping

Containers have their own network environment.

An application running inside a container may listen on a container port.

To access it from the host machine, we can publish a port.

### Port Mapping Syntax

```bash
docker run -d -p HOST_PORT:CONTAINER_PORT nginx
```

Example:

```bash
docker run -d -p 8080:80 --name web-container nginx
```

### Understanding the Mapping

```text
Browser
   |
   | http://localhost:8080
   |
   v
Host Machine
   |
   | Port 8080
   |
   v
Docker Port Publishing
   |
   | Port 80
   |
   v
Nginx Container
```

Here:

- `8080` is the host port.
- `80` is the container port.
- Nginx listens inside the container on port 80.

### Important Port Options

Publish a port:

```bash
-p 8080:80
```

Publish only on localhost:

```bash
-p 127.0.0.1:8080:80
```

Publish multiple ports:

```bash
-p 8080:80 -p 8443:443
```

Publish a random host port:

```bash
-P
```

The `-P` flag publishes ports declared in the image configuration to dynamically assigned host ports.

---

## 8. Viewing Container Logs

The `docker logs` command displays output produced by a container's main process.

### Syntax

```bash
docker logs CONTAINER_NAME
```

Example:

```bash
docker logs web-container
```

### Important Flags

#### Follow logs continuously

```bash
docker logs -f web-container
```

The `-f` flag follows new log output.

#### Display recent logs

```bash
docker logs --tail 50 web-container
```

Displays the last 50 log lines.

#### Display timestamps

```bash
docker logs -t web-container
```

Adds timestamps to log entries.

#### Combine options

```bash
docker logs -f --tail 100 -t web-container
```

Displays the last 100 lines and continues following new output with timestamps.

### Why Are Logs Important?

Logs help developers:

- Identify application errors.
- Investigate container crashes.
- Monitor HTTP requests.
- Debug startup problems.
- Understand application behavior.

Note: `docker logs` shows what the application writes to stdout and stderr. Applications that only write to internal log files may require separate log access or configuration.

---

## 9. Executing Commands Inside Containers

The `docker exec` command executes a new process inside an existing running container.

### Syntax

```bash
docker exec CONTAINER_NAME COMMAND
```

Example:

```bash
docker exec my-nginx pwd
```

Displays the current working directory inside the container.

### Open an Interactive Shell

```bash
docker exec -it my-nginx bash
```

Flags:

- `-i`: Keep standard input open.
- `-t`: Allocate a terminal.
- `bash`: Start a Bash shell.

Some images do not contain Bash. In that case, use:

```bash
docker exec -it my-nginx sh
```

### Useful Commands Inside a Container

```bash
pwd
```

Displays the current directory.

```bash
ls
```

Lists files.

```bash
cat /etc/os-release
```

Displays operating system information.

```bash
ps aux
```

Displays processes, if the required utility is available.

### Exit the Container Shell

```bash
exit
```

Closes the interactive shell and returns to the host terminal.

Exiting an interactive shell does not normally stop the container if its main application process is still running.

---

## 10. Environment Variables

Environment variables provide configuration values to applications.

They are useful for:

- Database connection settings.
- Application environments.
- Service configuration.
- API endpoint configuration.
- Feature flags.

### Set an Environment Variable

```bash
docker run -d --name env-container -e APP_ENV=production nginx
```

The `-e` flag sets an environment variable inside the container.

### Set Multiple Variables

```bash
docker run -d \
  --name backend \
  -e APP_ENV=production \
  -e PORT=3000 \
  node:22-alpine
```

### Using an Environment File

Create a file named `.env`:

```env
APP_ENV=production
PORT=3000
```

Run:

```bash
docker run -d --env-file .env --name backend node:22-alpine
```

The `--env-file` flag loads environment variables from a file.

### Verify Environment Variables

```bash
docker exec backend printenv APP_ENV
```

Expected output:

```text
production
```

### Security Warning

Environment variables are configuration mechanisms, not secure secret storage.

Avoid exposing passwords, tokens, and sensitive credentials through container inspection, logs, or source control.

For production secrets, use an appropriate secrets-management solution.

---

## 11. Container Restart Policies

Restart policies define how Docker handles a container when it exits or when the Docker daemon restarts.

### Available Restart Policies

| Policy | Behavior |
|---|---|
| `no` | Do not automatically restart |
| `on-failure` | Restart when the container exits with a non-zero exit code |
| `always` | Always attempt to restart the container |
| `unless-stopped` | Restart unless the container was explicitly stopped |

### Examples

#### No automatic restart

```bash
docker run -d --restart=no --name app-no-restart nginx
```

#### Restart on failure

```bash
docker run -d --restart=on-failure:5 --name app-retry nginx
```

The container can be restarted up to five times after failures.

#### Always restart

```bash
docker run -d --restart=always --name app-always nginx
```

#### Unless stopped

```bash
docker run -d --restart=unless-stopped --name app-service nginx
```

### Update an Existing Container

```bash
docker update --restart=unless-stopped app-service
```

### Important Considerations

- Restart policies do not replace application health checks.
- A container running successfully does not necessarily mean the application is healthy.
- Restart loops can hide underlying application problems.
- Use appropriate monitoring and alerting in production.

---

## 12. Inspecting Containers

The `docker inspect` command provides detailed information about a container.

Example:

```bash
docker inspect my-nginx
```

It returns JSON information including:

- Container ID.
- Image ID.
- State.
- Process information.
- Network configuration.
- Port mappings.
- Environment variables.
- Mounts.
- Restart policy.

### Display Container State

```bash
docker inspect my-nginx --format '{{json .State}}'
```

### Display Container IP Address

```bash
docker inspect my-nginx --format '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}'
```

### Display Container Image

```bash
docker inspect my-nginx --format '{{.Config.Image}}'
```

---

## 13. Monitoring Container Resources

Docker provides commands to monitor container resource usage.

### Display Running Containers

```bash
docker ps
```

### Display All Containers

```bash
docker ps -a
```

The `-a` flag includes stopped containers.

### Live Resource Statistics

```bash
docker stats
```

Displays live resource usage.

Important metrics include:

- CPU usage.
- Memory usage.
- Memory limit.
- Network input/output.
- Block input/output.
- Process count.

### Display a Specific Container

```bash
docker stats my-nginx
```

Use Ctrl+C to stop the live statistics display.

### Display Processes Inside a Container

```bash
docker top my-nginx
```

Displays processes running inside the specified container.

---

## 14. Container Resource Limits

Containers can be configured with resource limits.

These limits help prevent one application from consuming excessive host resources.

### Memory Limit

```bash
docker run -d --memory=512m --name limited-nginx nginx
```

Limits the container's memory usage to 512 MB.

### CPU Limit

```bash
docker run -d --cpus=1.5 --name cpu-nginx nginx
```

Limits the container to a maximum CPU quota equivalent to 1.5 CPUs.

### Combined Example

```bash
docker run -d \
  --name production-nginx \
  --memory=512m \
  --cpus=1.5 \
  nginx
```

Important: Resource limits should be based on application requirements and actual monitoring data.

---

## 15. Hands-on Lab: Managing Docker Containers

In this lab, we will run a web container and practice container management.

### Lab Objectives

- Run an Nginx container.
- Publish a host port.
- Verify the running container.
- Access the web application.
- Inspect container configuration.
- View container logs.
- Execute commands inside the container.
- Configure environment variables.
- Explore restart policies.
- Stop and remove a test container.

### Step 1: Run a Web Container

```bash
docker run -d -p 8085:80 --name container-lab nginx
```

Purpose:

- `run`: Create and start a container.
- `-d`: Run in detached mode.
- `-p 8085:80`: Publish host port 8085 to container port 80.
- `--name`: Assign a readable container name.

Expected result: Docker returns the new container ID.

### Step 2: Verify the Container

```bash
docker ps
```

Expected result: `container-lab` appears with a running status.

### Step 3: Access the Application

Open:

```text
http://localhost:8085
```

Expected result: The Nginx welcome page appears.

### Step 4: Inspect the Container

```bash
docker inspect container-lab
```

Expected result: Docker displays the container's configuration and runtime information.

### Step 5: View Container Logs

```bash
docker logs container-lab
```

Expected result: Any available application output appears.

Refresh the browser and inspect logs again to observe HTTP access requests.

### Step 6: Execute a Command

```bash
docker exec container-lab pwd
```

Expected result: The current working directory inside the container is displayed.

### Step 7: Open an Interactive Shell

```bash
docker exec -it container-lab sh
```

Inside the container:

```bash
pwd
ls
cat /etc/os-release
```

Exit:

```bash
exit
```

### Step 8: Configure an Environment Variable

Create another test container:

```bash
docker run -d \
  --name env-lab \
  -e APP_ENV=development \
  nginx
```

Verify:

```bash
docker exec env-lab printenv APP_ENV
```

Expected output:

```text
development
```

### Step 9: Inspect Restart Policy

```bash
docker inspect container-lab --format '{{.HostConfig.RestartPolicy.Name}}'
```

Expected result:

```text
no
```

The default restart policy is `no`.

### Step 10: Monitor Resources

```bash
docker stats container-lab
```

Expected result: Docker displays CPU and memory statistics.

Press Ctrl+C to exit.

### Step 11: Stop the Test Containers

```bash
docker stop container-lab env-lab
```

Purpose: Gracefully stop both test containers.

### Step 12: Remove the Test Containers

```bash
docker rm container-lab env-lab
```

Purpose: Remove the stopped test containers.

### Step 13: Verify Cleanup

```bash
docker ps -a
```

Expected result: `container-lab` and `env-lab` should no longer appear.

Note: Existing containers such as `my-nginx` and `my-apache` are not part of this cleanup exercise and should remain untouched.

---

## 16. Verification Checklist

After completing the lab, verify:

- [ ] Nginx container started successfully.
- [ ] Host port 8085 was mapped to container port 80.
- [ ] Nginx page opened in the browser.
- [ ] Container configuration was inspected.
- [ ] Container logs were examined.
- [ ] Commands were executed inside the container.
- [ ] Environment variable was configured and verified.
- [ ] Restart policy was inspected.
- [ ] Resource usage was monitored.
- [ ] Test containers were stopped.
- [ ] Test containers were removed.
- [ ] Existing containers were not affected.

---

## 17. Common Problems and Troubleshooting

| Symptom | Possible Cause | How to Investigate |
|---|---|---|
| Container exits immediately | Main process ended or application error | `docker logs <container>` |
| Port is unavailable | Host port already in use | Inspect existing containers and host processes |
| Container is not visible in `docker ps` | Container is stopped | Use `docker ps -a` |
| Cannot execute a command | Container is not running | Inspect container state |
| Bash command not found | Image does not include Bash | Try `sh` |
| Application is unreachable | Incorrect port mapping or application binding | Inspect port mappings and application logs |
| Environment variable missing | Incorrect variable name or configuration | Use `docker exec <container> printenv` |
| Container repeatedly restarts | Application startup failure or restart policy | Inspect logs and restart policy |
| Container uses too much memory | Missing or insufficient resource limits | Use `docker stats` |

---

## 18. Production Considerations

### 1. Use Non-Root Users

Avoid running applications as root unless required.

Use a dedicated application user inside the container.

### 2. Configure Resource Limits

Set appropriate CPU and memory limits based on application requirements.

### 3. Use Restart Policies Carefully

Configure restart behavior according to the service's operational requirements.

### 4. Keep Containers Small

Use minimal images and avoid unnecessary packages.

### 5. Protect Sensitive Information

Never hardcode passwords, API keys, or tokens in container images.

### 6. Monitor Application Health

Use health checks and monitoring tools to detect unhealthy services.

### 7. Handle Application Logs Properly

Prefer writing application logs to stdout and stderr so Docker logging systems can collect them.

### 8. Use Persistent Storage

Do not depend on a container's writable layer for important data.

Use Docker volumes or other persistent storage solutions.

### 9. Secure Container Networking

Expose only required ports and avoid unnecessary public access.

### 10. Use Specific Image Versions

Prefer explicit image tags or immutable digests for reproducible deployments.

---

## 19. What We Learned

In this topic, we covered:

- Docker containers and their purpose.
- Image versus container.
- Container architecture.
- Namespaces and cgroups.
- Container lifecycle.
- Foreground and detached modes.
- Port mapping.
- Container logs.
- Executing commands inside containers.
- Environment variables.
- Restart policies.
- Container inspection.
- Resource monitoring and limits.
- Troubleshooting and production best practices.

---

## 20. Practice Exercises

### Exercise 1: Container Lifecycle

1. Create a container named `lifecycle-lab`.
2. Inspect its initial state.
3. Start the container.
4. Verify its running state.
5. Pause and unpause it.
6. Stop and remove it.
7. Verify that it no longer exists.

### Exercise 2: Port Mapping

1. Run an Nginx container on host port 8090.
2. Open it in your browser.
3. Inspect its port mapping.
4. View its access logs.

### Exercise 3: Environment Variables

1. Run a container with `APP_ENV=testing`.
2. Execute `printenv` inside the container.
3. Verify the configured value.
4. Inspect the container configuration.

### Exercise 4: Restart Policies

1. Create a container with `unless-stopped`.
2. Inspect its restart policy.
3. Change the restart policy using `docker update`.
4. Verify the updated configuration.

### Exercise 5: Resource Monitoring

1. Run a test container.
2. Monitor it using `docker stats`.
3. Apply a memory limit.
4. Inspect the resource configuration.

---

## 21. Official Documentation

- [Docker Containers Overview](https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/)
- [Docker Run Reference](https://docs.docker.com/reference/cli/docker/container/run/)
- [Docker Container CLI](https://docs.docker.com/reference/cli/docker/container/)
- [Docker Logs](https://docs.docker.com/reference/cli/docker/container/logs/)
- [Docker Exec](https://docs.docker.com/reference/cli/docker/container/exec/)
- [Docker Resource Constraints](https://docs.docker.com/engine/containers/resource_constraints/)
- [Docker Restart Policies](https://docs.docker.com/engine/containers/start-containers-automatically/)

---
