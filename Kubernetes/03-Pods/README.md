# Kubernetes Pods

## Overview

A Pod is the smallest deployable unit in Kubernetes.

Kubernetes does not normally deploy individual containers directly. Instead, it runs containers inside Pods.

A Pod provides a shared execution environment for one or more containers. Containers inside the same Pod share the Pod's network namespace and can share storage volumes.

Understanding Pods is essential because Deployments, ReplicaSets, StatefulSets, and other Kubernetes workload resources ultimately manage Pods.

## Learning Objectives

By the end of this topic, I should be able to:

- Explain what a Kubernetes Pod is.
- Understand why Kubernetes uses Pods.
- Create and manage Pods using YAML manifests.
- Understand Pod lifecycle and phases.
- Understand containers inside a Pod.
- Explain Pod networking and IP addresses.
- Use labels and selectors to identify Pods.
- Understand multi-container Pods.
- Understand Init Containers.
- Configure resource requests and limits.
- Configure container health probes.
- Inspect Pod logs and execute commands inside containers.
- Troubleshoot common Pod failures.

## 1. What Is a Pod?

A Pod is the smallest deployable unit in Kubernetes.

It represents one or more containers that run together as a single application unit.

A Pod provides:

- A shared network environment.
- A shared IP address.
- Shared storage volumes when configured.
- A common lifecycle for its containers.

Most Pods contain one application container. Some Pods contain multiple containers when those containers need to work closely together.

### Example

```text
Kubernetes Cluster
       |
       v
      Pod
       |
       +-------------------+
       |                   |
   Container 1         Container 2
   Application         Sidecar
```

## 2. Why Does Kubernetes Use Pods?

Containers are useful for packaging and running applications, but sometimes multiple containers need to operate together.

For example:

- An application container may need a logging sidecar.
- A web application may need a helper container.
- Containers may need to communicate using localhost.
- Multiple containers may need access to shared files.

Pods provide a common environment for these related containers.

### Important Points

- A Pod can contain one or multiple containers.
- Containers inside a Pod share the same network namespace.
- Containers can communicate through localhost.
- Containers can share storage volumes.
- Containers inside a Pod are scheduled together on the same Node.

## 3. Pod YAML Structure

Kubernetes Pods are commonly defined using YAML manifests.

Example:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: nginx-pod
  labels:
    app: nginx
spec:
  containers:
    - name: nginx
      image: nginx:stable
      ports:
        - containerPort: 80
```

### Explanation

| Field | Purpose |
|---|---|
| apiVersion | Kubernetes API version |
| kind | Resource type |
| metadata | Pod name, labels, and annotations |
| spec | Desired Pod configuration |
| containers | Containers that should run inside the Pod |
| name | Container name |
| image | Container image |
| ports | Ports exposed by the container |

## 4. Creating a Pod

Create a file named `nginx-pod.yaml`.

Apply the manifest:

```bash
kubectl apply -f nginx-pod.yaml
```

Check the Pod:

```bash
kubectl get pods
```

Get additional information:

```bash
kubectl get pods -o wide
```

Inspect the Pod:

```bash
kubectl describe pod nginx-pod
```

Delete the Pod:

```bash
kubectl delete -f nginx-pod.yaml
```

## 5. Pod Lifecycle

A Pod moves through different lifecycle phases during its existence.

The main Pod phases are:

| Phase | Meaning |
|---|---|
| Pending | Pod has been accepted but one or more containers are not ready to run |
| Running | Pod has been bound to a Node and at least one container is running or starting |
| Succeeded | All containers completed successfully and will not restart |
| Failed | All containers have terminated and at least one terminated unsuccessfully |
| Unknown | Kubernetes cannot determine the Pod's state |

### Pod Lifecycle Diagram

```text
       Pod Created
            |
            v
         Pending
            |
            v
         Running
          /   \
         /     \
        v       v
   Succeeded   Failed
```

Note: Pod phase is not the same as every possible `kubectl get pods` STATUS display. For example, `CrashLoopBackOff` is a container waiting state, not a Pod phase.

## 6. Pod Status and Container States

Kubernetes reports container states separately from Pod phases.

Container states include:

- Waiting
- Running
- Terminated

Useful command:

```bash
kubectl describe pod nginx-pod
```

This displays container states, restart information, events, and other details.

## 7. Pod Networking

Every Pod receives its own IP address from the cluster network.

Containers inside the same Pod share the network namespace.

This means:

- Containers share the same Pod IP.
- Containers can communicate using localhost.
- Containers share the same network port space.
- Different Pods normally communicate using their Pod IP addresses or Services.

Example:

```text
Pod A
IP: 10.244.0.5
   |
   +-- Container 1
   |
   +-- Container 2

Pod B
IP: 10.244.0.6
   |
   +-- Container 1
```

Important: Pod IP addresses are not stable application endpoints. Pods may be replaced and receive new IP addresses. Kubernetes Services provide stable network access to workloads.

## 8. Pod Labels and Selectors

Labels are key-value pairs attached to Kubernetes resources.

Selectors identify resources using their labels.

Example:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: nginx-pod
  labels:
    app: nginx
    environment: development
spec:
  containers:
    - name: nginx
      image: nginx:stable
```

Find Pods using a label:

```bash
kubectl get pods -l app=nginx
```

Find Pods using multiple labels:

```bash
kubectl get pods -l app=nginx,environment=development
```

Labels are commonly used by ReplicaSets, Deployments, and Services to identify their target Pods.

## 9. Multiple Containers in a Pod

A Pod can contain multiple containers.

This pattern is useful when containers must share resources and work closely together.

Example:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: multi-container-pod
spec:
  containers:
    - name: nginx
      image: nginx:stable
      ports:
        - containerPort: 80

    - name: sidecar
      image: busybox:stable
      command: ["sh", "-c", "while true; do echo Sidecar running; sleep 10; done"]
```

Both containers:

- Run inside the same Pod.
- Share the Pod network namespace.
- Can communicate through localhost.
- Can share volumes when configured.

Note: Containers in the same Pod must not try to bind the same network port.

## 10. Init Containers

Init Containers run before the main application containers start.

They are commonly used for initialization tasks such as:

- Preparing files.
- Checking dependencies.
- Waiting for required services.
- Performing initial configuration.

Example:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: init-container-pod
spec:
  initContainers:
    - name: initialization
      image: busybox:stable
      command: ["sh", "-c", "echo Initializing application"]

  containers:
    - name: nginx
      image: nginx:stable
      ports:
        - containerPort: 80
```

Kubernetes runs the Init Container to successful completion before starting the application containers.

## 11. Resource Requests and Limits

Containers can request CPU and memory resources.

### Requests

Requests define the amount of CPU and memory Kubernetes uses when scheduling a Pod.

### Limits

Limits define resource usage boundaries enforced by Kubernetes and the container runtime.

Example:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: resource-limits-pod
spec:
  containers:
    - name: nginx
      image: nginx:stable
      resources:
        requests:
          cpu: "100m"
          memory: "64Mi"
        limits:
          cpu: "500m"
          memory: "128Mi"
```

Important:

- CPU requests and limits are measured in CPU units.
- `100m` means 0.1 CPU core.
- Memory is commonly expressed in Mi or Gi.
- Exceeding a memory limit can result in an Out Of Memory (OOM) termination.
- CPU limits can cause throttling when exceeded.

## 12. Container Health Probes

Kubernetes provides health probes to monitor application containers.

### Liveness Probe

Determines whether a container should be restarted because it is unhealthy.

### Readiness Probe

Determines whether a container is ready to receive traffic.

### Startup Probe

Determines whether an application has finished starting.

Example:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: probe-pod
spec:
  containers:
    - name: nginx
      image: nginx:stable
      ports:
        - containerPort: 80

      startupProbe:
        httpGet:
          path: /
          port: 80
        periodSeconds: 5
        failureThreshold: 30

      livenessProbe:
        httpGet:
          path: /
          port: 80
        periodSeconds: 10

      readinessProbe:
        httpGet:
          path: /
          port: 80
        periodSeconds: 5
```

## 13. Pod Logs

Logs help understand what an application is doing and diagnose errors.

Display logs:

```bash
kubectl logs nginx-pod
```

Follow logs continuously:

```bash
kubectl logs -f nginx-pod
```

For a multi-container Pod:

```bash
kubectl logs nginx-pod -c nginx
```

Display logs from a previous container instance:

```bash
kubectl logs nginx-pod --previous
```

## 14. Execute Commands Inside a Pod

Use `kubectl exec` to run commands inside a running container.

Example:

```bash
kubectl exec -it nginx-pod -- sh
```

For a multi-container Pod:

```bash
kubectl exec -it nginx-pod -c nginx -- sh
```

The `-c` option selects a specific container.

## 15. Troubleshooting Pods

### Pod Stuck in Pending

Possible causes:

- Insufficient CPU or memory.
- No suitable Node.
- Scheduling constraints.
- Storage or volume problems.

Useful command:

```bash
kubectl describe pod nginx-pod
```

### ImagePullBackOff

Possible causes:

- Incorrect image name.
- Invalid image tag.
- Registry authentication problems.
- Network connectivity issues.

Useful command:

```bash
kubectl describe pod nginx-pod
```

### CrashLoopBackOff

Possible causes:

- Application startup errors.
- Incorrect configuration.
- Missing environment variables.
- Application process repeatedly exiting.

Useful commands:

```bash
kubectl logs nginx-pod
kubectl logs nginx-pod --previous
kubectl describe pod nginx-pod
```

### Pod Not Ready

Possible causes:

- Readiness probe failure.
- Application initialization is incomplete.
- Required dependencies are unavailable.

Useful command:

```bash
kubectl describe pod nginx-pod
```

## 16. Practical Verification Checklist

After completing the practical exercises, verify:

- [ ] Create a Pod using a YAML manifest.
- [ ] Inspect Pod configuration using describe.
- [ ] Identify Pod phase and container state.
- [ ] Find Pod IP and assigned Node.
- [ ] Select Pods using labels.
- [ ] Run commands inside a container.
- [ ] Read application logs.
- [ ] Deploy a multi-container Pod.
- [ ] Deploy a Pod with an Init Container.
- [ ] Configure CPU and memory requests and limits.
- [ ] Configure liveness, readiness, and startup probes.
- [ ] Troubleshoot common Pod errors.

## 17. Important Concepts to Remember

| Concept | Purpose |
|---|---|
| Pod | Smallest deployable Kubernetes unit |
| Container | Runs the application process |
| Pod IP | Network identity of a Pod |
| Labels | Identify and organize resources |
| Selectors | Select resources using labels |
| Init Container | Performs initialization before application containers |
| Sidecar | Helper container running alongside an application |
| Requests | Resources used for scheduling |
| Limits | Resource usage boundaries |
| Liveness Probe | Checks whether a container should be restarted |
| Readiness Probe | Checks whether a container can receive traffic |
| Startup Probe | Checks whether an application has started |

## 18. Official Documentation

- [Pods](https://kubernetes.io/docs/concepts/workloads/pods/)
- [Pod Lifecycle](https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/)
- [Init Containers](https://kubernetes.io/docs/concepts/workloads/pods/init-containers/)
- [Multi-container Pods](https://kubernetes.io/docs/concepts/workloads/pods/sidecar-containers/)
- [Pod Networking](https://kubernetes.io/docs/concepts/workloads/pods/)
- [Resource Management](https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/)
- [Configure Liveness, Readiness and Startup Probes](https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/)
- [Debugging Pods](https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/)

---

**Learning Outcome:** After completing this topic, you should understand how Kubernetes Pods work, create and manage Pods using YAML, configure containers and health checks, inspect logs, and troubleshoot common Pod problems.
