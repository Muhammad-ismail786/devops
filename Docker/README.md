# Docker

Docker is the containerization section of this repository. The goal is to understand how images are built, how containers run, and how containers communicate and persist data.

## Learning path

| # | Topic | Folder |
|---|---|---|
| 01 | Introduction | `01-Introduction/` |
| 02 | Architecture | `02-Architecture/` |
| 03 | Images | `03-Images/` |
| 04 | Containers | `04-Containers/` |
| 05 | Dockerfile | `05-Dockerfile/` |
| 06 | Volumes | `06-Volumes/` |
| 07 | Networks | `07-Networks/` |
| 08 | Docker Compose | `08-Docker-Compose/` |
| 09 | Docker Hub & Registry | `09-Docker-Hub-Registry/` |
| 10 | Multi-Stage Builds | `10-Docker-Multi-Stage-Builds/` |
| 11 | Security | `11-Docker-Security/` |
| 12 | Projects | `12-Projects/` |

## Recommended practice sequence

```bash
docker version
docker info
docker images
docker pull nginx:stable
docker run --name web -d -p 8080:80 nginx:stable
docker ps
docker logs web
docker exec -it web sh
docker stop web
docker rm web
```

Open `http://localhost:8080` after starting the container.

## Documentation standard

For each topic, document:
- What it is and why it is needed
- Architecture and lifecycle
- Important commands with explanations
- A small reproducible lab
- Verification and expected output
- Common errors and troubleshooting
- Security and production considerations

## Official resources

- [Docker documentation](https://docs.docker.com/)
- [Docker getting started](https://docs.docker.com/get-started/)
- [Docker Compose documentation](https://docs.docker.com/compose/)
