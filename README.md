

# DevOps Engineering — Roadmaps, Labs & Projects

<p align="center">
  <strong>Learn DevOps by understanding concepts, implementing practical labs, and building real-world projects.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Linux-Learning-black?logo=linux" />
  <img src="https://img.shields.io/badge/Docker-Hands--On-2496ED?logo=docker&logoColor=white" />
  <img src="https://img.shields.io/badge/Kubernetes-Practical-326CE5?logo=kubernetes&logoColor=white" />
  <img src="https://img.shields.io/badge/AWS-Cloud%20Learning-FF9900?logo=amazonaws&logoColor=white" />
  <img src="https://img.shields.io/badge/Terraform-IaC-844FBA?logo=terraform&logoColor=white" />
  <img src="https://img.shields.io/badge/Status-Actively%20Learning-success" />
</p>

## About This Repository

Welcome to my **DevOps Engineering Learning Repository**.

This repository documents my journey of learning DevOps through structured roadmaps, practical implementations, hands-on labs, architecture diagrams, configuration files, and real-world projects.

My goal is to build a strong understanding of DevOps engineering by implementing important concepts rather than simply memorizing commands.

Every topic aims to explain:

- What is it?
- Why is it needed?
- How does it work?
- Where is it used in real-world environments?
- How can it be implemented practically?
- How can it be verified and troubleshooted?

**Learning philosophy:** Understand → Implement → Verify → Document → Commit → Push.

## DevOps Learning Architecture

```mermaid
flowchart TD
    A["DevOps Engineering"]
    A --> B["Linux"]
    A --> C["Git & GitHub"]
    A --> D["Docker"]
    A --> E["Kubernetes"]
    A --> F["CI/CD"]
    A --> G["AWS"]
    A --> H["Terraform"]
    A --> I["Monitoring & Logging"]

    B --> J["System Administration"]
    C --> K["Version Control"]
    D --> L["Containerization"]
    E --> M["Container Orchestration"]
    F --> N["Automation & Deployment"]
    G --> O["Cloud Infrastructure"]
    H --> P["Infrastructure as Code"]
    I --> Q["Observability"]

    J --> R["Reliable Production Systems"]
    K --> R
    L --> R
    M --> R
    N --> R
    O --> R
    P --> R
    Q --> R
```

## Repository Structure

| Directory | Description |
|---|---|
| `Linux/` | Linux fundamentals, commands, administration and shell scripting |
| `Git-GitHub/` | Git, branching, commits, merging and collaboration |
| `Docker/` | Images, containers, Dockerfiles, volumes, networks and Compose |
| `Kubernetes/` | Cluster architecture, workloads, networking and storage |
| `CI-CD/` | Automated pipelines, builds, tests and deployments |
| `AWS/` | Cloud computing, IAM, EC2, VPC, S3, ECR and EKS |
| `Terraform/` | Infrastructure as Code, providers, state and modules |
| `Monitoring-Logging/` | Prometheus, Grafana, logs, metrics and observability |

## Learning Roadmap

### 1. Linux

- Linux fundamentals and distributions
- Filesystem hierarchy
- Essential Linux commands
- Users, groups and permissions
- Processes and services
- Package management
- SSH and networking
- Bash scripting and troubleshooting

### 2. Git & GitHub

- Git architecture and workflow
- Working directory, staging area and repository
- Commits and history
- Branching and merging
- Merge conflicts and rebase
- Remote repositories
- Pull requests and collaboration
- GitHub contribution workflow

### 3. Docker

- Docker fundamentals and architecture
- Docker Engine, Client and Daemon
- Images, layers and containers
- Docker Hub and registries
- Dockerfiles and image builds
- Ports and container networking
- Volumes and bind mounts
- Docker Compose
- Multi-stage builds
- Docker security
- Practical containerized applications

### 4. Kubernetes

- Kubernetes fundamentals and architecture
- Clusters, Nodes and Control Plane
- Pods, ReplicaSets and Deployments
- Services: ClusterIP, NodePort and LoadBalancer
- ConfigMaps and Secrets
- Health checks and probes
- Resource requests and limits
- PersistentVolumes and PersistentVolumeClaims
- Namespaces and Ingress
- Helm and monitoring
- Practical Kubernetes projects

### 5. CI/CD

- Continuous Integration
- Continuous Delivery and Continuous Deployment
- Pipeline architecture
- GitHub Actions and Jenkins
- Automated testing and builds
- Docker image publishing
- Automated deployments

### 6. AWS

- Cloud computing fundamentals
- IAM and security
- VPC, subnets and routing
- EC2 and security groups
- S3 and storage
- Load balancing and Auto Scaling
- ECR, ECS and EKS
- CloudWatch

### 7. Terraform

- Infrastructure as Code
- Providers and resources
- Variables and outputs
- Terraform state
- Remote state
- Modules and workspaces
- Plan, apply and destroy

### 8. Monitoring & Logging

- Metrics, logs and traces
- Prometheus
- Grafana
- Alertmanager
- Loki
- Application monitoring
- Kubernetes observability

## Hands-on Projects

Projects are implemented step by step and documented with their architecture, configuration, commands and verification results.

| Project | Technologies | Status |
|---|---|---|
| Nginx Web Server | Docker, Nginx, Compose, Bind Mounts | Completed |
| Node.js API + PostgreSQL | Node.js, Express, PostgreSQL, Docker Compose | Completed |
| MongoDB + Mongo Express | Kubernetes, Minikube, YAML | Implemented |
| Node.js API + Redis | Node.js, Redis, Docker | Planned |
| FastAPI + PostgreSQL | Python, FastAPI, PostgreSQL, Docker | Planned |
| Nginx Reverse Proxy | Nginx, Docker Networking | Planned |
| Three-Tier Application | Docker, Database, Backend, Frontend | Planned |
| CI/CD Pipeline | GitHub Actions, Docker | Planned |
| AWS Container Deployment | AWS, ECR, EKS | Planned |

See [Docker Projects](Docker/12-Projects/README.md) and [Kubernetes Projects](Kubernetes/13-Projects/README.md).

## Docker Project Architecture

```mermaid
flowchart TB
    U["User / Browser"]
    U --> N["Nginx Web Server"]
    U --> API["Node.js API"]
    API --> DB["PostgreSQL Database"]
    N --> H["Static Website"]
    DB --> V["Persistent Docker Volume"]
```

## Daily Learning & GitHub Contribution Workflow

Whenever I learn and implement a new topic, I update the relevant documentation, configuration files, practical exercises or projects and push the changes to GitHub.

```mermaid
flowchart TD
    A["Learn a New Concept"]
    B["Understand the Architecture"]
    C["Implement Practically"]
    D["Verify the Result"]
    E["Update Documentation"]
    F["Git Add"]
    G["Git Commit"]
    H["Git Push"]
    I["GitHub Repository Updated"]

    A --> B --> C --> D --> E --> F --> G --> H --> I
```

Typical Git commands:

```bash
git status
git diff
git add .
git commit -m "docs(docker): document Docker networking"
git push origin main
```

Commit messages describe the actual work completed.

Examples:

```text
docs(linux): document file permissions
feat(docker): implement nginx web server
feat(docker): add nodejs postgres project
docs(kubernetes): explain service networking
feat(terraform): add vpc configuration
```

**Important:** Contributions should represent genuine learning, implementation, documentation or improvements. GitHub contribution graph eligibility also depends on account email and repository settings.

## Documentation Standards

Each topic follows a consistent documentation structure:

1. Definition
2. Why it matters
3. How it works
4. Architecture diagrams
5. Real-world use cases
6. Practical implementation
7. Commands and configuration
8. Expected output and verification
9. Troubleshooting
10. Security considerations
11. Official documentation

## Screenshots & Visual Documentation

Screenshots and visual references will be maintained alongside their relevant projects.

Example structure:

```text
Docker/
└── 12-Projects/
    ├── README.md
    ├── 01-nginx-web-server/
    │   ├── README.md
    │   └── screenshots/
    └── 02-nodejs-postgres/
        ├── README.md
        └── screenshots/
```

Screenshots will demonstrate actual implementations, successful container execution, API responses, architecture and verification results.

## Development Environment

My current learning environment:

- Windows
- Ubuntu on WSL 2
- Visual Studio Code
- Docker Desktop
- Minikube
- kubectl
- Git and GitHub

## Security Principles

- Never commit real passwords, API keys or private keys.
- Keep `.env` files out of Git.
- Use `.env.example` for sample configuration.
- Never publish actual Kubernetes Secrets.
- Use non-root containers where practical.
- Prefer persistent volumes for database storage.
- Review configuration files before publishing them.

## Learning Progress

This repository is continuously updated as new concepts and projects are completed.

A topic is marked completed only after its documentation and practical implementation have been verified.

## Author

**Muhammad Ismail**

Software Engineer | Backend Developer | DevOps Learner

- GitHub: [Muhammad-ismail786](https://github.com/Muhammad-ismail786)
- LinkedIn: [Muhammad Ismail](https://www.linkedin.com/in/muhammad-ismail-6460a332/)

---

<p align="center">
  <strong>Learn the fundamentals. Build the systems. Automate the workflow. Operate reliably.</strong>
</p>
