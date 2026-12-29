# Docker Volumes

## Learning Objectives

By the end of this topic, you should be able to:

- Understand why Docker volumes are needed.
- Explain container writable layers and data persistence.
- Understand named volumes, anonymous volumes, bind mounts, and tmpfs mounts.
- Create, inspect, list, and remove Docker volumes.
- Attach volumes to containers.
- Understand volume lifecycle and data persistence.
- Share data between multiple containers.
- Back up and restore volume data.
- Understand volume permissions and security.
- Apply Docker volume best practices in production.

---

## 1. Introduction to Docker Volumes

### What Are Docker Volumes?

Docker volumes are a mechanism for storing data outside a container's writable filesystem.

Containers are designed to be replaceable. When a container is removed, its writable layer is also removed.

This creates a problem when applications need to preserve important data.

For example:

- Database records.
- Uploaded user files.
- Application-generated reports.
- Configuration and application data.

Docker volumes solve this problem by storing data independently of the container lifecycle.

### Why Do We Need Docker Volumes?

Imagine running a PostgreSQL database inside a Docker container.

A user creates an account and saves important information.

If the container is removed without persistent storage, its writable-layer data is lost.

With a volume, database files can remain available even after the original container is removed.

### Without a Volume

```text
       Docker Container
       +----------------+
       | PostgreSQL     |
       |                |
       | Database Files |
       +----------------+
                |
                v
       Container Removed
                |
                v
          Data Lost
```

### With a Volume

```text
       Docker Container
       +----------------+
       | PostgreSQL     |
       |                |
       +----------------+
                |
                v
          Docker Volume
       +----------------+
       | Database Files |
       |                |
       +----------------+
                |
                v
       Container Removed
                |
                v
          Data Remains
```

---

## 2. Docker Storage Architecture

Docker containers use a layered filesystem.

The image provides read-only filesystem layers, while a running container has a writable layer on top.

When a container writes data without a volume or mount, that data normally goes into its writable layer.

When a volume or mount is attached, the mounted location is backed by that storage instead.

```text
          Docker Container
       +----------------------+
       | Application          |
       |                      |
       | /app                 |
       | /var/lib/data        |
       +----------------------+
                  |
          +-------+-------+
          |               |
          v               v
    Writable Layer    Mounted Storage
          |               |
          v               v
    Container Data    Docker Volume
                          |
                          v
                    Persistent Data
```

### Important Concepts

**Read-only Image Layers**

Image layers contain the files and instructions used to create containers.

**Writable Layer**

Each container gets its own writable layer. Changes made outside mounted locations are stored here.

**Mounted Storage**

A mount connects a path inside a container to storage managed outside the container's writable layer.

---

## 3. Types of Docker Storage

Docker provides different storage mechanisms for different requirements.

### 3.1 Named Volumes

A named volume is a Docker-managed storage location identified by a name.

Example:

```bash
docker volume create app-data
```

Attach it to a container:

```bash
docker run -d \
  --name volume-app \
  --mount source=app-data,target=/app/data \
  nginx
```

Explanation:

- `docker volume create` creates a named volume.
- `app-data` is the volume name.
- `--mount` attaches storage to the container.
- `source=app-data` identifies the volume.
- `target=/app/data` specifies its location inside the container.

Real-world use:

Store PostgreSQL database files, application uploads, or other persistent application data.

### 3.2 Anonymous Volumes

Anonymous volumes are created without explicitly specifying a volume name.

Example:

```bash
docker run -d \
  --name anonymous-app \
  -v /app/data \
  nginx
```

Docker automatically creates a volume and mounts it at `/app/data`.

Important:

Anonymous volumes can be harder to identify and manage than named volumes.

### 3.3 Bind Mounts

A bind mount connects a specific directory or file on the host machine to a path inside a container.

Example:

```bash
docker run -d \
  --name bind-app \
  --mount type=bind,source=/home/user/project,target=/app \
  nginx
```

Explanation:

- `type=bind` specifies a bind mount.
- `source` identifies the host directory.
- `target` identifies the container directory.

Real-world use:

During development, source-code changes on the host can appear immediately inside the container.

Important:

The host source path must exist or be handled according to the bind-mount configuration.

### 3.4 tmpfs Mounts

A tmpfs mount stores data in host memory rather than persistent disk storage.

Example:

```bash
docker run -d \
  --name tmpfs-app \
  --mount type=tmpfs,target=/app/temp \
  nginx
```

Real-world use:

Temporary files or sensitive temporary data that should not be stored in the container's writable layer.

Important:

- tmpfs data does not survive container removal.
- It is not suitable for persistent application data.
- Memory consumption must be considered.

---

## 4. Named Volumes vs Bind Mounts vs tmpfs

| Feature | Named Volume | Bind Mount | tmpfs |
|---|---|---|---|
| Storage managed by | Docker | Host filesystem | Host memory |
| Persistent after container removal | Yes | Yes | No |
| Host path required | No | Yes | No |
| Typical use | Database storage | Development files | Temporary data |
| Docker-managed lifecycle | Yes | No | Mount lifecycle |

### When Should We Use Each?

**Named Volume**

Use when application data must persist independently of containers.

Example: PostgreSQL database storage.

**Bind Mount**

Use when a container needs direct access to files on the host.

Example: Local development with live source-code changes.

**tmpfs**

Use when data should exist temporarily in memory.

Example: Temporary processing files.

---

## 5. Docker Volume Management Commands

### List Volumes

```bash
docker volume ls
```

Purpose:

Lists Docker volumes available on the current Docker host.

### Create a Volume

```bash
docker volume create app-data
```

Purpose:

Creates a named volume called `app-data`.

### Inspect a Volume

```bash
docker volume inspect app-data
```

Purpose:

Displays information such as volume name, driver, mountpoint, and labels.

### Remove a Volume

```bash
docker volume rm app-data
```

Purpose:

Removes a volume that is not being used by a container.

### Remove Unused Volumes

```bash
docker volume prune
```

Purpose:

Removes unused anonymous volumes according to Docker's current prune behavior and confirmation.

Important:

Review the impact before pruning. Do not use volume cleanup commands on production data without a verified backup and explicit approval.

---

## 6. Volume Lifecycle

A Docker volume has a lifecycle independent of the container that uses it.

```text
       Create Volume
             |
             v
       Create Container
             |
             v
       Attach Volume
             |
             v
       Write Application Data
             |
             v
       Remove Container
             |
             v
       Volume Still Exists
             |
             v
       Create New Container
             |
             v
       Attach Existing Volume
             |
             v
       Previous Data Available
```

Important:

Removing a container does not automatically remove a named volume.

However, commands such as `docker rm -v` and `docker run --rm` can affect associated anonymous volumes. Named volumes are not automatically deleted merely because their container is removed.

---

## 7. Sharing Volumes Between Containers

Multiple containers can use the same named volume.

Example:

```bash
docker volume create shared-data
```

First container:

```bash
docker run -d \
  --name app-one \
  --mount source=shared-data,target=/data \
  nginx
```

Second container:

```bash
docker run -d \
  --name app-two \
  --mount source=shared-data,target=/data \
  nginx
```

Both containers can access the same volume contents.

```text
        Container One
              |
              |
              v
        +-------------+
        | shared-data |
        +-------------+
              ^
              |
              |
        Container Two
```

Important:

When multiple containers write to the same files, the application must handle concurrency and data consistency correctly.

---

## 8. Docker Volume Backup and Restore

Persistent data should also be backed up.

Docker volumes can be backed up using a temporary container with access to the volume.

### Backup Example

Create a volume:

```bash
docker volume create backup-data
```

Create a temporary backup directory on the host:

```bash
mkdir -p backups
```

Back up the volume:

```bash
docker run --rm \
  --mount source=backup-data,target=/source,readonly \
  --mount type=bind,source="$(pwd)/backups",target=/backup \
  alpine \
  tar -czf /backup/backup-data.tar.gz -C /source .
```

Explanation:

- `--rm` removes the temporary backup container after it exits.
- `--mount source=backup-data` attaches the volume.
- `readonly` prevents the backup container from modifying the source volume.
- The bind mount provides a location for the backup archive.
- `tar -czf` creates a compressed archive.

### Restore Example

Restore data into the volume:

```bash
docker run --rm \
  --mount source=backup-data,target=/target \
  --mount type=bind,source="$(pwd)/backups",target=/backup,readonly \
  alpine \
  tar -xzf /backup/backup-data.tar.gz -C /target
```

Important:

A file-level archive is not automatically a database-consistent backup. For databases such as PostgreSQL and MySQL, use database-aware backup methods and coordinate backups with the database's consistency requirements.

---

## 9. Hands-on Lab: Docker Volume Persistence

In this lab, we will:

1. Create a named volume.
2. Run a container using that volume.
3. Write data inside the mounted directory.
4. Remove the container.
5. Create another container using the same volume.
6. Verify that the original data still exists.

### Step 1: Create a Named Volume

```bash
docker volume create persistence-data
```

Expected result:

```text
persistence-data
```

### Step 2: Verify the Volume

```bash
docker volume ls
```

Expected result:

You should see `persistence-data` in the volume list.

### Step 3: Create a Container Using the Volume

```bash
docker run -dit \
  --name volume-lab \
  --mount source=persistence-data,target=/data \
  alpine sh
```

Explanation:

- `-d` runs the container in the background.
- `-i` keeps standard input open.
- `-t` allocates a terminal.
- `--name` assigns a container name.
- `--mount` attaches the named volume.
- `alpine` is the container image.
- `sh` starts a shell.

### Step 4: Write Data Into the Volume

```bash
docker exec volume-lab sh -c 'echo "Docker volume persistence works!" > /data/message.txt'
```

Purpose:

Creates a file inside the mounted volume.

### Step 5: Read the Data

```bash
docker exec volume-lab cat /data/message.txt
```

Expected output:

```text
Docker volume persistence works!
```

### Step 6: Inspect the Container Mount

```bash
docker inspect volume-lab --format '{{json .Mounts}}'
```

Purpose:

Displays the mounts attached to the container.

Verify:

- Type is `volume`.
- Name is `persistence-data`.
- Destination is `/data`.

### Step 7: Remove the Container

```bash
docker rm -f volume-lab
```

Purpose:

Removes only the temporary lab container.

Important:

This does not remove the named volume `persistence-data`.

### Step 8: Verify the Volume Still Exists

```bash
docker volume ls
```

Expected result:

`persistence-data` should still appear.

### Step 9: Create a New Container Using the Same Volume

```bash
docker run --rm \
  --mount source=persistence-data,target=/data \
  alpine \
  cat /data/message.txt
```

Expected output:

```text
Docker volume persistence works!
```

This proves that the data survived removal of the original container.

### Step 10: Cleanup

After completing the experiment, remove the lab volume:

```bash
docker volume rm persistence-data
```

Important:

Only remove this volume after verifying the persistence experiment. Never remove volumes containing important application or production data.

---

## 10. Verification Checklist

After completing the lab, verify:

- [ ] Named volume was created successfully.
- [ ] Container used the named volume.
- [ ] Data was written into the mounted directory.
- [ ] Data could be read from the container.
- [ ] Container was removed.
- [ ] Named volume remained available.
- [ ] A new container accessed the previous data.
- [ ] Lab resources were cleaned up safely.

---

## 11. Common Problems and Troubleshooting

| Symptom | Possible Cause | How to Investigate |
|---|---|---|
| Volume not found | Incorrect volume name | Run `docker volume ls` |
| Volume cannot be removed | Volume is still in use | Inspect containers using it |
| Permission denied | Incorrect file ownership or permissions | Check ownership inside the container |
| Data is missing | Wrong mount destination or volume | Run `docker inspect <container>` |
| Bind mount fails | Invalid host path | Check the host directory |
| Container exits | Main process ended or application error | Run `docker logs <container>` |
| Data disappears | tmpfs or container writable layer was used | Check the mount configuration |
| Backup archive missing | Incorrect bind-mount source path | Check the host backup directory |

Useful commands:

```bash
docker volume ls
docker volume inspect <volume>
docker inspect <container>
docker ps -a
docker logs <container>
```

---

## 12. Production Considerations

### Data Persistence

Use named volumes for persistent application data.

### Backup and Recovery

- Schedule regular backups.
- Test restore procedures.
- Store backups separately from the Docker host.
- Monitor backup failures.

### Security

- Restrict access to sensitive volumes.
- Avoid unnecessary root access.
- Use correct file permissions.
- Protect database and application data.
- Never expose sensitive volume contents unnecessarily.

### Reliability

- Plan for host disk failures.
- Monitor available disk space.
- Verify backup integrity.
- Use appropriate database backup procedures.

### Performance

- Choose appropriate storage drivers.
- Monitor disk I/O.
- Avoid unnecessary bind mounts in production.
- Understand the storage performance characteristics of the host.

### Operational Best Practices

- Use meaningful volume names.
- Keep persistent data separate from application containers.
- Document which services use each volume.
- Avoid removing volumes as part of routine container cleanup.
- Do not assume a Docker volume is automatically backed up.
- Consider storage encryption and access controls.

---

## 13. What We Learned

In this topic, we covered:

- Docker storage architecture.
- Container writable layers.
- Named volumes.
- Anonymous volumes.
- Bind mounts.
- tmpfs mounts.
- Volume lifecycle.
- Sharing volumes between containers.
- Volume backup and restore.
- Data persistence.
- Production storage best practices.

---

## 14. Practice Exercises

### Beginner

1. Create a named volume called `student-data`.
2. Inspect the volume.
3. Attach it to an Alpine container.
4. Create a text file inside the volume.
5. Read the file from the container.

### Intermediate

1. Remove the container and attach the same volume to another container.
2. Verify that the original file still exists.
3. Create two containers that share a named volume.
4. Create a bind mount and modify a file from the host.
5. Compare named volumes with bind mounts.

### Advanced

1. Back up a named volume using a temporary container.
2. Restore the backup into a separate volume.
3. Verify restored files.
4. Design persistent storage for a PostgreSQL application.
5. Document a backup and recovery strategy for a production service.

---

## 15. Official Documentation

- [Docker Volumes](https://docs.docker.com/engine/storage/volumes/)
- [Bind Mounts](https://docs.docker.com/engine/storage/bind-mounts/)
- [tmpfs Mounts](https://docs.docker.com/engine/storage/tmpfs/)
- [Docker Storage Overview](https://docs.docker.com/engine/storage/)
- [Docker Volume CLI Reference](https://docs.docker.com/reference/cli/docker/volume/)

---
