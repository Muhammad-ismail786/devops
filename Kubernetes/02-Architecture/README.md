# Kubernetes Architecture

## Overview

Kubernetes Architecture explains how a Kubernetes cluster is structured, how its components communicate, and how workloads are scheduled, managed, and maintained.

A Kubernetes cluster consists of two major parts:

- **Control Plane:** Manages the overall cluster state and makes cluster-level decisions.
- **Worker Nodes:** Run application workloads inside Pods.

Understanding Kubernetes architecture is essential for deploying, managing, troubleshooting, and operating production Kubernetes clusters.

## Learning Objectives

By the end of this topic, I should be able to:

- Explain Kubernetes cluster architecture.
- Understand the difference between Control Plane and Worker Nodes.
- Explain the responsibilities of Kubernetes Control Plane components.
- Understand how Kubernetes components communicate.
- Explain how a Pod gets scheduled onto a Worker Node.
- Understand how Kubernetes maintains the desired cluster state.
- Inspect Kubernetes components using kubectl.
- Understand the role of the container runtime and networking components.

## 1. Kubernetes Cluster Architecture

A Kubernetes cluster is a collection of machines (physical or virtual) that work together to run containerized applications.

The cluster contains:

1. Control Plane components.
2. Worker Node components.
3. Container Runtime.
4. Networking and communication components.

### High-Level Architecture

```text
                  Kubernetes Cluster
                          |
              +-----------+-----------+
              |                       |
         Control Plane             Worker Node
              |                       |
       +------+------+         +------+------+
       |      |      |         |      |      |
   API     etcd  Scheduler  Kubelet  Kube-  Container
  Server                  Proxy  Runtime
       |
   Controller
   Manager
                                  |
                                Pods
                                  |
                              Containers
```

## 2. Control Plane

The Control Plane manages the Kubernetes cluster.

It makes decisions about scheduling, monitors cluster resources, and ensures that the actual state of the cluster matches the desired state.

### Main Responsibilities

- Manage the cluster state.
- Accept API requests.
- Schedule Pods onto suitable Nodes.
- Monitor resources and workloads.
- Run controllers that reconcile desired and actual states.

### Control Plane Components

#### 2.1 API Server

The API Server is the main entry point to the Kubernetes Control Plane.

All Kubernetes API operations are processed through the API Server.

Responsibilities:

- Receives requests from kubectl and other clients.
- Validates and processes API requests.
- Authenticates and authorizes requests.
- Reads and updates cluster state through etcd.
- Exposes the Kubernetes API to other components.

Example:

```bash
kubectl get nodes
kubectl get pods
kubectl get deployments
```

These commands communicate with the Kubernetes API Server.

#### 2.2 etcd

etcd is a distributed key-value database used by Kubernetes to store cluster state and configuration data.

It stores information such as:

- Nodes.
- Pods.
- Deployments.
- Services.
- ConfigMaps.
- Secrets.
- Other Kubernetes resource objects.

Why it matters:

Kubernetes needs a reliable place to store its desired and actual cluster configuration.

Important:

- etcd is critical to the Kubernetes Control Plane.
- Losing etcd data can result in losing cluster state.
- Production clusters require proper etcd backup and recovery procedures.

#### 2.3 Scheduler

The Kubernetes Scheduler decides which Worker Node should run a newly created Pod.

It considers factors such as:

- Available CPU and memory.
- Resource requests.
- Node selectors.
- Affinity and anti-affinity rules.
- Taints and tolerations.
- Other scheduling constraints.

Example:

When a Deployment requests three replicas, Kubernetes needs to place those Pods on suitable Nodes.

The Scheduler selects an appropriate Node for each unscheduled Pod.

#### 2.4 Controller Manager

The Controller Manager runs controllers that continuously monitor Kubernetes resources.

Controllers compare:

- Desired State: What should exist.
- Actual State: What currently exists.

If these states do not match, controllers take corrective actions.

Examples:

- Deployment Controller manages Deployments and their ReplicaSets.
- ReplicaSet Controller maintains the desired number of Pods.
- Node Controller monitors Node availability.

This reconciliation process is one of the fundamental mechanisms behind Kubernetes self-healing.

## 3. Worker Nodes

Worker Nodes are machines where application workloads actually run.

Each Worker Node contains components responsible for managing Pods, running containers, and handling networking.

### Worker Node Components

#### 3.1 Kubelet

Kubelet is an agent that runs on every Worker Node.

Responsibilities:

- Communicates with the Kubernetes API Server.
- Receives Pod specifications assigned to its Node.
- Ensures the required containers are running.
- Monitors Pod and container health.
- Reports Node and Pod status to the Control Plane.

#### 3.2 Kube-proxy

Kube-proxy is responsible for implementing Kubernetes Service networking on Nodes in clusters that use it.

Responsibilities:

- Implements Service networking rules.
- Helps route traffic to the appropriate backend Pods.
- Supports communication through Kubernetes Services.

Note: Some Kubernetes networking implementations replace kube-proxy with alternative mechanisms.

#### 3.3 Container Runtime

The Container Runtime is responsible for running containers.

Kubernetes uses the Container Runtime Interface (CRI) to communicate with supported container runtimes.

Examples:

- containerd
- CRI-O

Docker Engine is not directly used as a CRI runtime by modern Kubernetes. Docker-built images can still run in Kubernetes when they follow the supported container image format.

## 4. Kubernetes Networking Components

Kubernetes networking enables communication between:

- Containers inside Pods.
- Different Pods.
- Pods across Worker Nodes.
- Applications and Services.
- External clients and cluster workloads.

### CoreDNS

CoreDNS provides DNS-based service discovery inside the Kubernetes cluster.

For example, an application can connect to a MongoDB Service using its Kubernetes Service name:

```text
mongo-service
```

Instead of manually managing Pod IP addresses, applications can use stable Service DNS names.

### Container Network Interface (CNI)

CNI is a standard interface used by Kubernetes container runtimes to configure container networking.

CNI plugins provide networking functionality such as:

- Pod IP allocation.
- Pod-to-Pod communication.
- Network connectivity across Nodes.
- Network policies, when supported by the plugin.

Examples:

- Calico
- Cilium
- Flannel

## 5. How Kubernetes Components Communicate

Kubernetes components communicate through the Kubernetes API Server.

A simplified workflow:

1. A user creates or updates a Kubernetes resource using kubectl.
2. kubectl sends the request to the API Server.
3. The API Server validates and processes the request.
4. The cluster state is stored in etcd.
5. Controllers observe resource changes.
6. The Scheduler assigns unscheduled Pods to suitable Nodes.
7. The Kubelet on the selected Node receives the Pod specification.
8. The Kubelet communicates with the container runtime.
9. The required containers are started.
10. The Kubelet reports the Pod status back to the API Server.

## 6. Desired State and Reconciliation

Kubernetes uses a declarative model.

Instead of manually managing every container, users describe the desired state in Kubernetes manifests.

Example:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: nginx-deployment
spec:
  replicas: 2
  selector:
    matchLabels:
      app: nginx
  template:
    metadata:
      labels:
        app: nginx
    spec:
      containers:
        - name: nginx
          image: nginx:stable
          ports:
            - containerPort: 80
```

In this example:

- The desired number of replicas is two.
- Kubernetes continuously works to maintain two Pods.
- If a Pod is deleted, the ReplicaSet Controller creates a replacement.
- If the desired replica count changes, Kubernetes adjusts the workload.

This continuous process is called reconciliation.

## 7. Practical Commands

The following commands help inspect Kubernetes architecture and cluster components.

### Cluster Information

```bash
kubectl cluster-info
```

Displays Kubernetes Control Plane and cluster service information.

### List Nodes

```bash
kubectl get nodes -o wide
```

Displays cluster Nodes and additional details.

### Inspect a Node

```bash
kubectl describe node minikube
```

Displays Node conditions, capacity, allocatable resources, labels, taints, and running Pods.

### List System Namespaces

```bash
kubectl get namespaces
```

Displays namespaces available in the cluster.

### Inspect Control Plane Components

```bash
kubectl get pods -n kube-system
```

Displays Kubernetes system Pods running in the kube-system namespace.

### Inspect a Specific Component

```bash
kubectl describe pod <pod-name> -n kube-system
```

Displays detailed information about a selected system Pod.

### Inspect Cluster Resources

```bash
kubectl get deployments,replicasets,pods
```

Displays Deployments, ReplicaSets, and Pods together.

## 8. Practical Verification Checklist

After implementing the practical exercises, verify:

- [ ] Kubernetes Control Plane is accessible.
- [ ] Worker Nodes are in Ready state.
- [ ] Kubernetes system components are running.
- [ ] API Server responds to kubectl requests.
- [ ] Node conditions show healthy status.
- [ ] Pod scheduling works.
- [ ] Kubelet successfully manages application Pods.
- [ ] Kubernetes controllers maintain the desired state.
- [ ] Self-healing behavior works when a managed Pod is deleted.

## 9. Common Troubleshooting Scenarios

### Node NotReady

Possible causes:

- Kubelet is unavailable.
- Container runtime is unhealthy.
- Node networking problems.
- Resource pressure.

Useful command:

```bash
kubectl describe node <node-name>
```

### Pod Stuck in Pending

Possible causes:

- Insufficient CPU or memory.
- Scheduling constraints.
- Node taints without matching tolerations.
- No suitable Worker Node.

Useful command:

```bash
kubectl describe pod <pod-name>
```

### Control Plane Connection Error

Possible causes:

- API Server unavailable.
- Incorrect kubeconfig.
- Cluster not running.
- Network connectivity issues.

Useful command:

```bash
kubectl cluster-info
```

### System Component Not Running

Useful command:

```bash
kubectl get pods -n kube-system
```

Inspect the affected Pod:

```bash
kubectl describe pod <pod-name> -n kube-system
```

## 10. Production Considerations

When operating Kubernetes in production:

- Use multiple Control Plane Nodes for high availability.
- Protect etcd with regular backups.
- Monitor Node and Control Plane health.
- Configure appropriate CPU and memory requests and limits.
- Secure API Server access.
- Apply Role-Based Access Control (RBAC).
- Use reliable container networking.
- Monitor cluster events and resource utilization.
- Plan cluster upgrades and disaster recovery.

## 11. Important Concepts to Remember

| Component | Main Responsibility |
|---|---|
| API Server | Main Kubernetes API entry point |
| etcd | Stores cluster state |
| Scheduler | Assigns Pods to Nodes |
| Controller Manager | Runs reconciliation controllers |
| Kubelet | Manages Pods on a Node |
| Kube-proxy | Implements Service networking |
| Container Runtime | Runs containers |
| CoreDNS | Provides cluster DNS |
| CNI | Configures container networking |

## 12. Official Documentation

- [Kubernetes Architecture](https://kubernetes.io/docs/concepts/architecture/)
- [Kubernetes Components](https://kubernetes.io/docs/concepts/overview/components/)
- [Nodes](https://kubernetes.io/docs/concepts/architecture/nodes/)
- [Cluster Architecture](https://kubernetes.io/docs/concepts/architecture/)
- [Container Runtime](https://kubernetes.io/docs/setup/production-environment/container-runtimes/)
- [Cluster Networking](https://kubernetes.io/docs/concepts/cluster-administration/networking/)

---

**Learning Outcome:** After completing this topic, you should understand how Kubernetes Control Plane and Worker Node components work together to manage workloads, maintain cluster state, schedule Pods, and provide reliable application execution.
