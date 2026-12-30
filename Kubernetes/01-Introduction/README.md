# Kubernetes Introduction

## Overview

Kubernetes is an open-source container orchestration platform used to deploy, manage, scale, and maintain containerized applications.

It automates many operational tasks involved in running containers across one or multiple machines.

Kubernetes is commonly used in modern DevOps environments to manage application workloads, maintain availability, handle scaling, and automate deployments.

## Learning Objectives

By completing this topic, I should be able to:

- Understand what Kubernetes is and why it exists.
- Explain container orchestration and its importance.
- Understand the difference between containers and container orchestration.
- Identify problems Kubernetes solves in production environments.
- Understand the basic Kubernetes architecture.
- Explain desired state and declarative configuration.
- Understand how Kubernetes continuously maintains application state.
- Understand the relationship between Docker, container runtimes, and Kubernetes.
- Understand the basic purpose of a Kubernetes cluster.
- Install and start Minikube for local Kubernetes development.
- Interact with a Kubernetes cluster using kubectl.
- Inspect cluster information and understand basic Kubernetes resources.

## 1. What Is Kubernetes?

Kubernetes is an open-source container orchestration platform originally developed at Google and now maintained by the Cloud Native Computing Foundation (CNCF).

It helps automate:

- Deployment of containerized applications.
- Application scaling.
- Container scheduling.
- Application recovery and self-healing.
- Service discovery and networking.
- Configuration and secret management.
- Storage orchestration.
- Rolling updates and rollbacks.

### Why Do We Need Kubernetes?

Running a single container is relatively simple with Docker.

However, managing hundreds of containers across multiple machines introduces operational challenges.

For example:

- What happens when a container crashes?
- How do we maintain multiple application instances?
- How do we distribute workloads across servers?
- How do we handle increasing application traffic?
- How do we deploy new application versions without downtime?
- How do we maintain the required number of application instances?

Managing these tasks manually becomes difficult as applications grow.

Kubernetes addresses these challenges through automated container orchestration.

## 2. Container Orchestration

Container orchestration is the automated management of containerized applications.

An orchestration platform coordinates containers across computing resources and manages their lifecycle.

### Main Responsibilities

- Scheduling containers on available machines.
- Maintaining the desired number of application instances.
- Restarting or replacing failed workloads.
- Scaling applications based on requirements.
- Managing application networking.
- Connecting workloads with persistent storage.
- Supporting application updates and rollbacks.

### Without Container Orchestration

Developers and system administrators may need to manually:

- Start and manage containers.
- Monitor container health.
- Replace failed containers.
- Distribute workloads.
- Scale application instances.
- Manage application deployments across servers.

### With Kubernetes

Kubernetes automates these operational responsibilities based on the configuration provided by the user.

## 3. Containers vs Container Orchestration

Containers package applications with their required dependencies and provide an isolated execution environment.

Container orchestration manages the deployment and operation of containers across infrastructure.

| Containers | Container Orchestration |
|---|---|
| Package and run applications | Manage containerized applications |
| Provide process isolation | Coordinate application workloads |
| Run individual application instances | Manage multiple instances |
| Can be started manually | Automate deployment and lifecycle management |
| Example: Docker | Example: Kubernetes |

### Docker and Kubernetes

Docker is a platform and toolset for building and running containers.

Kubernetes is an orchestration platform that manages containerized workloads.

Kubernetes does not require Docker Engine as its container runtime. Modern Kubernetes commonly uses containerd or CRI-O through the Container Runtime Interface (CRI).

Docker images can still be used with Kubernetes because compatible container runtimes can run images built using Docker.

## 4. Basic Kubernetes Architecture

A Kubernetes environment is called a cluster.

A cluster consists of:

- Control Plane
- Worker Nodes

The control plane manages the cluster, while worker nodes run application workloads.

### Architecture Diagram

```text
                  Kubernetes Cluster
                         |
              +----------------------+
              |     Control Plane    |
              |                      |
              |  API Server          |
              |  Scheduler           |
              |  Controller Manager  |
              |  etcd                |
              +----------------------+
                         |
                 Manages Workloads
                         |
          +--------------+--------------+
          |                             |
    Worker Node 1                 Worker Node 2
          |                             |
     +---------+                   +---------+
     |  Pod 1  |                   |  Pod 3  |
     |         |                   |         |
     |Container|                   |Container|
     +---------+                   +---------+
          |                             |
     +---------+                   +---------+
     |  Pod 2  |                   |  Pod 4  |
     |         |                   |         |
     |Container|                   |Container|
     +---------+                   +---------+
```

Detailed architecture components will be covered in the Kubernetes Architecture topic.

## 5. Desired State

Desired state describes how the user wants the Kubernetes application or resource to look.

For example:

- Application should have 3 running replicas.
- Application should use a specific container image.
- Application should expose a particular port.

Kubernetes continuously works to maintain the desired state.

### Example

Suppose we define:

```yaml
replicas: 3
```

This means Kubernetes should maintain three application instances.

If one instance fails, Kubernetes works to create a replacement and restore the desired number.

### Desired State vs Actual State

| Desired State | Actual State |
|---|---|
| What the user wants | What currently exists |
| Defined in configuration | Observed in the cluster |
| Example: 3 replicas | Example: 2 running replicas |
| Target condition | Current condition |

Kubernetes controllers continuously compare these states and take corrective actions when necessary.

## 6. Declarative Configuration

Kubernetes supports declarative configuration.

Declarative configuration means describing the desired result instead of manually specifying every individual operation.

For example:

Instead of manually starting three application containers, we describe that three replicas should exist.

Kubernetes uses this configuration to create and maintain the required resources.

### Declarative vs Imperative Approach

| Imperative | Declarative |
|---|---|
| Describe individual actions | Describe the desired result |
| Focus on how to perform an operation | Focus on what the final state should be |
| Example: create a resource using a command | Example: define a resource in YAML |
| User manages individual steps | Kubernetes controllers reconcile state |

Kubernetes commonly uses YAML manifest files to describe resources declaratively.

## 7. Control Loop

A control loop is a continuous process through which Kubernetes monitors resources and attempts to maintain their desired state.

### How It Works

1. User defines the desired state.
2. Kubernetes receives the configuration.
3. Controllers observe the current state.
4. Controllers compare actual state with desired state.
5. If differences exist, Kubernetes takes corrective actions.
6. The process continues until the desired state is maintained.

### Control Loop Diagram

```text
       Desired State
             |
             v
       Kubernetes API
             |
             v
       Controller
             |
             v
       Observe Actual State
             |
             v
       Compare Both States
             |
        +----+----+
        |         |
      Match    Difference
        |         |
        v         v
      Wait     Take Action
        |         |
        |         v
        |     Reconcile State
        |         |
        +---------+
             |
        Repeat Loop
```

This continuous reconciliation process is one of the fundamental principles of Kubernetes.

## 8. Kubernetes Cluster

A Kubernetes cluster is a group of machines working together to run and manage containerized applications.

A cluster contains:

- One or more control plane nodes.
- One or more worker nodes.

In production, clusters are generally distributed across multiple machines.

For local development and learning, Minikube can create a Kubernetes cluster on a single computer.

## 9. Minikube

Minikube is a tool that creates and manages a local Kubernetes cluster.

It is useful for:

- Learning Kubernetes.
- Practising kubectl commands.
- Testing Kubernetes YAML manifests.
- Running local development workloads.
- Understanding Kubernetes resources without requiring cloud infrastructure.

Minikube supports different drivers, including Docker.

For this repository, we will use Minikube with Docker as the driver where supported by the local environment.

## 10. kubectl

`kubectl` is the command-line tool used to communicate with the Kubernetes API server.

It allows users to:

- Inspect cluster resources.
- Create and update resources.
- Deploy applications.
- Monitor workloads.
- View application logs.
- Troubleshoot Kubernetes resources.

Example:

```bash
kubectl get nodes
```

This command displays the nodes registered in the Kubernetes cluster.

## Hands-On Lab

### Lab Objectives

By completing this lab, I should be able to:

- Start a local Kubernetes cluster using Minikube.
- Understand the relationship between Minikube and Docker.
- Inspect the Kubernetes cluster.
- Identify the control plane and worker node.
- Communicate with the cluster using kubectl.
- Understand the difference between a container runtime and an orchestrator.

### Prerequisites

- Linux environment or WSL 2 with Ubuntu.
- Docker Desktop with WSL integration.
- Minikube.
- kubectl.
- Basic Docker knowledge.

### Practical Implementation

The actual implementation will be documented step by step during the hands-on learning session.

Record every command, its purpose, expected output, and observed result.

### Useful Commands

Inspect cluster nodes:

```bash
kubectl get nodes
```

Get detailed node information:

```bash
kubectl get nodes -o wide
```

Display cluster information:

```bash
kubectl cluster-info
```

List available resources:

```bash
kubectl get all
```

List pods:

```bash
kubectl get pods -o wide
```

Inspect resource details:

```bash
kubectl describe <resource-type> <resource-name>
```

Display recent cluster events:

```bash
kubectl get events --sort-by=.metadata.creationTimestamp
```

Explore Kubernetes resource documentation:

```bash
kubectl explain <resource-type>
```

## Verification

After completing the practical lab, verify:

- Minikube cluster is running.
- kubectl can communicate with the Kubernetes API server.
- Cluster nodes are registered.
- Node status is `Ready`.
- Cluster information is accessible.
- Basic Kubernetes resource inspection commands work.

Record the exact commands and observed outputs.

## Troubleshooting

Start troubleshooting with these commands:

Check cluster status:

```bash
minikube status
```

Check Kubernetes nodes:

```bash
kubectl get nodes -o wide
```

Check cluster information:

```bash
kubectl cluster-info
```

Inspect node details:

```bash
kubectl describe node <node-name>
```

Check recent cluster events:

```bash
kubectl get events --sort-by=.metadata.creationTimestamp
```

Common issues to investigate:

- Minikube cluster is not running.
- Docker driver is unavailable.
- kubectl cannot connect to the API server.
- Node status is not `Ready`.
- Insufficient system resources.
- Kubernetes configuration or context problems.

Document the root cause, investigation steps, and verified solution for every issue encountered.

## Production Considerations

Kubernetes introduces powerful automation, but operating a cluster also introduces additional complexity.

Important considerations include:

- **Availability:** Design workloads and infrastructure to reduce single points of failure.
- **Security:** Apply authentication, authorization, network policies, and least-privilege access.
- **Resource Usage:** Configure suitable CPU and memory requests and limits.
- **Scaling:** Select suitable scaling strategies based on workload requirements.
- **Networking:** Understand service communication, DNS, and network security.
- **Storage:** Plan persistent storage and backup strategies.
- **Monitoring:** Monitor cluster health and application performance.
- **Backup and Recovery:** Protect cluster configuration and application data.

A local Minikube environment is suitable for learning but does not automatically provide the reliability or availability of a production cluster.

## Expected Learning Outcome

After completing this introduction, I should understand:

- Why Kubernetes exists.
- What container orchestration means.
- How Kubernetes differs from Docker.
- What a Kubernetes cluster is.
- What desired state and declarative configuration mean.
- How Kubernetes control loops maintain application state.
- The basic purpose of Minikube and kubectl.

## Official Documentation

- [Kubernetes Official Documentation](https://kubernetes.io/docs/)
- [Kubernetes Concepts](https://kubernetes.io/docs/concepts/)
- [Kubernetes Architecture](https://kubernetes.io/docs/concepts/architecture/)
- [Minikube Documentation](https://minikube.sigs.k8s.io/docs/)
- [kubectl Documentation](https://kubernetes.io/docs/reference/kubectl/)
- [Container Runtime Interface (CRI)](https://kubernetes.io/docs/concepts/containers/cri/)

---


