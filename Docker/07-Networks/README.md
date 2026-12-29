# Docker Networks

## Learning Objectives

By the end of this topic, you should be able to:

- Understand Docker networking and why it is required.
- Explain Docker network architecture.
- Understand bridge, host, and none network drivers.
- Create and manage Docker networks.
- Understand the difference between default bridge and user-defined bridge networks.
- Connect multiple containers through a user-defined network.
- Understand Docker DNS-based service discovery.
- Communicate between containers using container names.
- Understand port publishing and port mapping.
- Inspect container network configuration.
- Apply Docker networking security and production best practices.

---

## 1. Introduction to Docker Networking

### What Is Docker Networking?

Docker networking allows containers to communicate with:

- Other containers.
- The Docker host.
- External networks.
- Internet services.

Docker provides networking features that allow applications running in separate containers to communicate with each other.

### Why Do We Need Docker Networking?

Imagine a real-world backend application containing:

- Node.js API.
- PostgreSQL database.
- Redis cache.
- Nginx reverse proxy.

Each component can run inside its own container.

These containers need a way to communicate.

For example:

- Node.js API needs to connect to PostgreSQL.
- Node.js API needs to communicate with Redis.
- Nginx needs to forward incoming requests to Node.js.

Docker networking makes this communication possible.

### Real-World Architecture

```text
                  Internet
                     |
                     |
                     v
              +-------------+
              |    Nginx    |
              |   Container |
              +-------------+
                     |
                     |
                     v
              +-------------+
              |  Node.js    |
              | API         |
              +-------------+
                  |     |
                  |     |
           +------+     +------+
           |                   |
           v                   v
     +-----------+       +-----------+
     | PostgreSQL|       |   Redis   |
     | Container |       | Container |
     +-----------+       +-----------+
```

All application containers can communicate through a Docker network.

---

## 2. Docker Network Architecture

Docker networking uses network drivers to determine how containers connect to networks.

A container can be connected to one or more Docker networks.

```text
                  Docker Host
                       |
                Docker Networking
                       |
              +--------+--------+
              |                 |
              v                 v
         Bridge Network     Host Network
              |
       +------+------+
       |      |      |
       v      v      v
    API     Redis  Database
```

### Important Networking Concepts

**Network Driver**

Defines how a Docker network operates.

Examples:

- Bridge
- Host
- None
- Overlay
- Macvlan

**Container IP Address**

An IP address assigned to a container on a Docker network.

**DNS Resolution**

Allows containers on user-defined networks to discover each other using container names or network aliases.

**Port Publishing**

Makes a container port accessible through a port on the Docker host.

---

## 3. Docker Network Drivers

Docker supports multiple network drivers.

### 3.1 Bridge Network

A bridge network connects containers through a virtual network bridge on the Docker host.

It is commonly used when multiple containers run on the same Docker host.

Example:

```text
                 Docker Host
                      |
                Bridge Network
                      |
             +--------+--------+
             |                 |
             v                 v
        Container A       Container B
          172.x.x.x         172.x.x.x
```

Containers attached to the same bridge network can communicate with each other.

The default bridge network and user-defined bridge networks have important differences.

### 3.2 Default Bridge Network

Docker automatically provides a default network named `bridge`.

Containers use this network when no other network is specified.

Example:

```bash
docker run -d --name default-app nginx
```

This container is connected to the default bridge network.

Important:

The default bridge network does not provide the same automatic container-name DNS discovery available on user-defined bridge networks.

Container-to-container communication on the default bridge commonly relies on IP addresses unless legacy linking is used.

### 3.3 User-Defined Bridge Network

A user-defined bridge network is a custom bridge network created by the developer.

Example:

```bash
docker network create app-network
```

Run a container on the network:

```bash
docker run -d \
  --name api \
  --network app-network \
  nginx
```

Run another container:

```bash
docker run -d \
  --name database \
  --network app-network \
  nginx
```

Now both containers can communicate using their container names.

For example:

```text
api  ------->  database
      DNS
```

Real-world use:

Use user-defined bridge networks to connect API, database, and cache containers on a single Docker host.

### 3.4 Host Network

Host networking allows a container to share the host's network namespace.

Example:

```bash
docker run -d \
  --name host-app \
  --network host \
  nginx
```

In host networking mode, the container does not receive a separate network IP in the same way as bridge networking.

Important:

- Port publishing with `-p` is unnecessary and ignored for host networking.
- Services use the host network namespace directly.
- Port conflicts with host services are possible.
- Host networking support and behavior vary by platform.

Real-world use:

Specialized applications that require direct access to the host network namespace.

### 3.5 None Network

The none network disables normal external container networking.

Example:

```bash
docker run -d \
  --name isolated-app \
  --network none \
  nginx
```

The container has no normal external network connectivity.

It still has a loopback interface for communication within its own network namespace.

Real-world use:

Highly isolated workloads that do not require network communication.

### 3.6 Overlay Network

An overlay network connects containers across multiple Docker hosts.

It is commonly associated with Docker Swarm.

Example:

```bash
docker network create \
  --driver overlay \
  app-overlay
```

Important:

Overlay networking is useful for multi-host container communication and generally requires an appropriate Swarm setup.

### 3.7 Macvlan Network

Macvlan allows containers to appear as separate devices on a physical network.

Containers can receive MAC addresses and network addresses according to the configured network.

Real-world use:

Applications that must appear directly on an existing physical network.

---

## 4. Network Driver Comparison

| Driver | Purpose | Typical Use |
|---|---|---|
| Bridge | Connect containers on one Docker host | Local applications |
| Host | Share host networking | Specialized network workloads |
| None | Disable normal external networking | Isolated containers |
| Overlay | Connect containers across Docker hosts | Docker Swarm |
| Macvlan | Give containers direct network identity | Physical network integration |

---

## 5. Default Bridge vs User-Defined Bridge

This distinction is important.

| Feature | Default Bridge | User-Defined Bridge |
|---|---|---|
| Created automatically | Yes | No |
| Custom network name | No | Yes |
| Automatic DNS by container name | No | Yes |
| Network isolation | Shared default network | Separate custom network |
| Runtime connection management | More limited | More flexible |
| Recommended for application networks | No | Yes |

### Example

Default bridge:

```bash
docker run -d --name app-one nginx
docker run -d --name app-two nginx
```

Both containers use the default bridge.

User-defined bridge:

```bash
docker network create my-network

docker run -d --name app-one --network my-network nginx

docker run -d --name app-two --network my-network nginx
```

Both containers can discover each other by name through Docker's embedded DNS.

---

## 6. Docker DNS-Based Service Discovery

### What Is DNS-Based Service Discovery?

DNS-based service discovery allows containers to find other containers using names instead of manually configured IP addresses.

For example, an API container can connect to PostgreSQL using:

```text
database:5432
```

Instead of:

```text
172.20.0.5:5432
```

The actual IP address may change when a container is recreated.

The service name remains the same if the container name or network alias is reused.

### DNS Architecture

```text
        Node.js API Container
                  |
                  |
          Connect to database
                  |
                  v
          Docker Embedded DNS
                  |
                  |
          Resolve "database"
                  |
                  v
         Database Container IP
                  |
                  v
         PostgreSQL Service
```

Important:

Docker's embedded DNS provides name resolution for containers on user-defined networks.

Real-world example:

A Node.js application can use this database connection configuration:

```javascript
const DATABASE_URL =
    "postgresql://postgres:password@database:5432/appdb";
```

Here:

- `database` is the container name or network alias.
- `5432` is PostgreSQL's internal listening port.
- `appdb` is the database name.

The example password is only illustrative. Do not hardcode production credentials.

---

## 7. Port Publishing and Port Mapping

### What Is Port Publishing?

Port publishing makes a container service accessible through a port on the Docker host.

Example:

```bash
docker run -d \
  --name web-app \
  -p 8080:80 \
  nginx
```

Explanation:

- `-p` publishes a container port.
- `8080` is the host port.
- `80` is the container port.

### Port Mapping Diagram

```text
          Browser
             |
             |
       localhost:8080
             |
             v
        Docker Host
             |
       Port Mapping
        8080 -> 80
             |
             v
      Nginx Container
             |
             v
          Port 80
```

Open:

```text
http://localhost:8080
```

### Publishing on a Specific Host Interface

Example:

```bash
docker run -d \
  --name local-web \
  -p 127.0.0.1:8081:80 \
  nginx
```

This publishes the container service on the host's loopback interface.

It is useful when a service should be accessible only from the host itself.

### Important Difference

Container-to-container communication on the same Docker network generally uses the container's internal listening port.

It does not require publishing the database port to the host.

Example:

```text
API Container ------> Database Container
       database:5432
```

Publishing a database port is needed only when an external client, such as a host-based database tool, must access it.

---

## 8. Docker Network Management Commands

### List Networks

```bash
docker network ls
```

Purpose:

Displays Docker networks.

### Create a Network

```bash
docker network create app-network
```

Purpose:

Creates a user-defined bridge network by default.

### Inspect a Network

```bash
docker network inspect app-network
```

Purpose:

Displays network configuration, connected containers, subnet, gateway, and driver information.

### Connect a Container to a Network

```bash
docker network connect app-network my-container
```

Purpose:

Connects an existing container to an additional network.

### Disconnect a Container

```bash
docker network disconnect app-network my-container
```

Purpose:

Disconnects a container from a network.

### Remove a Network

```bash
docker network rm app-network
```

Purpose:

Removes a network that is no longer in use.

### Remove Unused Networks

```bash
docker network prune
```

Purpose:

Removes unused custom networks.

Important:

Review the impact before removing networks, especially in production environments.

---

## 9. Inspect Container Network Configuration

To inspect network details:

```bash
docker inspect <container>
```

To display only network information:

```bash
docker inspect <container> \
  --format '{{json .NetworkSettings.Networks}}'
```

To inspect a particular network:

```bash
docker network inspect app-network
```

These commands help identify:

- Network driver.
- Container IP address.
- Network name.
- Gateway.
- Connected containers.
- Network aliases.

---

## 10. Hands-on Lab: Container-to-Container Communication

In this lab, we will create a custom Docker network and connect two containers.

We will use:

- One Nginx container as a web server.
- One Alpine container as a client.
- One user-defined bridge network.

### Step 1: Create a User-Defined Network

```bash
docker network create networking-lab
```

Purpose:

Creates an isolated bridge network named `networking-lab`.

### Step 2: Verify the Network

```bash
docker network ls
```

Expected result:

You should see `networking-lab` in the network list.

### Step 3: Start the Nginx Container

```bash
docker run -d \
  --name network-server \
  --network networking-lab \
  nginx
```

Purpose:

- `-d` runs the container in the background.
- `--name` gives the container a name.
- `--network` connects it to the custom network.
- `nginx` is the image.

### Step 4: Start the Client Container

```bash
docker run -dit \
  --name network-client \
  --network networking-lab \
  alpine sh
```

Purpose:

Starts an Alpine container with an interactive shell available.

### Step 5: Verify Both Containers

```bash
docker ps
```

Expected result:

Both `network-server` and `network-client` should be running.

### Step 6: Test DNS Resolution

```bash
docker exec network-client nslookup network-server
```

Expected result:

Docker DNS should resolve `network-server` to its container IP address.

Note:

If the Alpine image does not contain `nslookup`, install the DNS utilities for this temporary lab:

```bash
docker exec network-client sh -c "apk add --no-cache bind-tools"
```

Then retry the DNS lookup.

### Step 7: Test HTTP Communication

```bash
docker exec network-client wget -qO- http://network-server
```

Expected result:

You should receive the default Nginx welcome page HTML.

This proves:

- Both containers share a network.
- Docker DNS resolves the container name.
- The client can communicate with the Nginx service.
- Host port publishing is not required for this internal communication.

### Step 8: Inspect the Network

```bash
docker network inspect networking-lab
```

Verify:

- Network driver is `bridge`.
- Both containers are connected.
- Both containers have network IP addresses.

### Step 9: Cleanup

Remove only the containers created in this lab:

```bash
docker rm -f network-client network-server
```

Remove the lab network:

```bash
docker network rm networking-lab
```

Verify cleanup:

```bash
docker network ls
```

Important:

Do not remove or modify the existing `my-nginx` and `my-apache` containers.

---

## 11. Verification Checklist

After completing the lab, verify:

- [ ] A user-defined bridge network was created.
- [ ] The Nginx container joined the network.
- [ ] The Alpine client joined the network.
- [ ] Docker DNS resolved the server container name.
- [ ] HTTP communication worked between containers.
- [ ] Network inspection showed both containers.
- [ ] Lab containers were removed.
- [ ] Lab network was removed.

---

## 12. Common Problems and Troubleshooting

| Symptom | Possible Cause | How to Investigate |
|---|---|---|
| Container cannot resolve another container name | Containers are on different networks | Inspect both containers' network configuration |
| Connection refused | Target service is not listening | Check application logs and listening port |
| Container cannot connect | Containers do not share a network | Run `docker network inspect` |
| Port unavailable | Host port already in use | Check existing containers and host processes |
| Website inaccessible | Incorrect port publishing | Check `docker ps` and port mappings |
| DNS lookup fails | Wrong name or unsupported network setup | Check network membership and container name |
| Network cannot be removed | Containers are still connected | Disconnect or remove the lab containers |
| Container exits | Main process ended or application error | Run `docker logs <container>` |

Useful diagnostic commands:

```bash
docker network ls
docker network inspect <network>
docker inspect <container>
docker ps -a
docker logs <container>
```

---

## 13. Production Considerations

### Network Isolation

- Separate frontend and backend networks where appropriate.
- Keep databases on private application networks.
- Avoid exposing unnecessary services.

### Security

- Publish only required ports.
- Bind host ports to specific interfaces when appropriate.
- Avoid exposing database ports publicly.
- Apply host firewall rules.
- Use appropriate network segmentation.

### Reliability

- Use stable service names or network aliases.
- Avoid hardcoding container IP addresses.
- Make applications resilient to temporary connection failures.
- Configure appropriate connection timeouts and retries.

### Performance

- Monitor network throughput and latency.
- Avoid unnecessary network hops.
- Consider the networking requirements of multi-host applications.

### Operational Best Practices

- Use meaningful network names.
- Document network purposes and connected services.
- Use user-defined networks instead of relying on the default bridge for application communication.
- Review published ports regularly.
- Understand the difference between internal communication and host access.
- Avoid removing active production networks.

---

## 14. What We Learned

In this topic, we covered:

- Docker networking fundamentals.
- Docker network architecture.
- Bridge networking.
- Default bridge vs user-defined bridge.
- Host networking.
- None networking.
- Overlay and Macvlan networking.
- Docker DNS-based service discovery.
- Container-to-container communication.
- Port publishing and mapping.
- Network management commands.
- Network inspection.
- Networking security and best practices.

---

## 15. Practice Exercises

### Beginner

1. List all Docker networks.
2. Inspect the default bridge network.
3. Create a custom bridge network.
4. Run two containers on the same network.
5. Inspect their network configuration.

### Intermediate

1. Resolve one container using another container's name.
2. Test HTTP communication between containers.
3. Connect an existing container to another network.
4. Disconnect a container from a network.
5. Compare default bridge and user-defined bridge networking.

### Advanced

1. Design separate frontend and backend networks.
2. Connect an API container to a database container without publishing the database port.
3. Design an application network with Nginx, Node.js, PostgreSQL, and Redis.
4. Configure host port publishing only for the reverse proxy.
5. Investigate network isolation and container connectivity.

---

## 16. Official Documentation

- [Docker Networking Overview](https://docs.docker.com/engine/network/)
- [Bridge Network Driver](https://docs.docker.com/engine/network/drivers/bridge/)
- [Host Network Driver](https://docs.docker.com/engine/network/drivers/host/)
- [None Network Driver](https://docs.docker.com/engine/network/drivers/none/)
- [Overlay Network Driver](https://docs.docker.com/engine/network/drivers/overlay/)
- [Macvlan Network Driver](https://docs.docker.com/engine/network/drivers/macvlan/)
- [Port Publishing](https://docs.docker.com/engine/network/#published-ports)

---
