# Kubernetes ReplicaSets

## Overview

A ReplicaSet is a Kubernetes workload resource that maintains a stable number of running Pod replicas.

Its primary responsibility is to ensure that the actual number of matching Pods always approaches the desired number defined in its configuration.

If a Pod is deleted, crashes, or becomes unavailable, the ReplicaSet Controller attempts to create a replacement Pod.

ReplicaSets provide the self-healing mechanism used by Kubernetes Deployments to maintain application availability.

In most application deployments, ReplicaSets are managed indirectly through Deployments rather than created manually.

## Learning Objectives

By the end of this topic, I should be able to:

- Explain what a ReplicaSet is.
- Understand why ReplicaSets are required.
- Understand how ReplicaSets maintain the desired Pod count.
- Create ReplicaSets using YAML manifests.
- Understand labels and selectors.
- Understand the relationship between Deployments, ReplicaSets, and Pods.
- Inspect ReplicaSet ownership using ownerReferences.
- Understand desired, current, and ready replicas.
- Understand Pod template hashes.
- Perform scaling operations.
- Demonstrate ReplicaSet self-healing.
- Troubleshoot common ReplicaSet problems.

## 1. What Is a ReplicaSet?

A ReplicaSet is a Kubernetes resource that maintains a specified number of identical Pod replicas.

For example, if a ReplicaSet is configured with three replicas, Kubernetes attempts to keep three matching Pods running.

If one Pod is deleted, the ReplicaSet Controller creates another Pod to restore the desired count.

### Example

```text
             ReplicaSet
                  |
          Desired Replicas: 3
                  |
        +---------+---------+
        |         |         |
      Pod 1     Pod 2     Pod 3
```

If Pod 2 is deleted:

```text
             ReplicaSet
                  |
          Desired Replicas: 3
                  |
        +---------+---------+
        |                   |
      Pod 1               Pod 3
                            |
                     Replacement Pod
                            |
                          Pod 4
```

The ReplicaSet Controller continuously works to maintain the desired number of Pods.

## 2. Why Do We Need ReplicaSets?

Without a ReplicaSet, manually created Pods are not automatically replaced when deleted.

ReplicaSets solve this problem by maintaining the desired number of matching Pods.

### Main Benefits

- Maintains the desired number of Pods.
- Automatically replaces deleted Pods.
- Helps maintain application availability.
- Supports horizontal scaling.
- Provides a consistent set of application replicas.
- Works with Deployments to support rolling updates.

## 3. ReplicaSet YAML Structure

ReplicaSets are defined using Kubernetes YAML manifests.

Example:

```yaml
apiVersion: apps/v1
kind: ReplicaSet

metadata:
  name: nginx-replicaset

spec:
  replicas: 3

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

### Explanation

| Field | Purpose |
|---|---|
| apiVersion | Kubernetes API version |
| kind | Resource type |
| metadata | ReplicaSet name and metadata |
| spec | Desired configuration |
| replicas | Desired number of Pods |
| selector | Identifies Pods managed by the ReplicaSet |
| matchLabels | Labels that Pods must match |
| template | Defines how new Pods should be created |
| containers | Container configuration |
| image | Container image |

Important:

The Pod template labels must match the ReplicaSet selector.

## 4. Creating a ReplicaSet

Create a file named:

`nginx-replicaset.yaml`

Apply the manifest:

```bash
kubectl apply -f nginx-replicaset.yaml
```

Check ReplicaSets:

```bash
kubectl get replicasets
```

Check Pods:

```bash
kubectl get pods
```

Display additional details:

```bash
kubectl get replicasets -o wide
```

Inspect the ReplicaSet:

```bash
kubectl describe replicaset nginx-replicaset
```

## 5. Understanding Replica Counts

ReplicaSets expose three important replica counts.

| Field | Meaning |
|---|---|
| DESIRED | Number of Pods requested in the configuration |
| CURRENT | Number of Pods currently associated with the ReplicaSet |
| READY | Number of Pods currently ready to serve |

Example:

```text
NAME               DESIRED   CURRENT   READY
nginx-replicaset   3         3         3
```

This means:

- Kubernetes should maintain three Pods.
- Three Pods currently exist.
- All three Pods are ready.

Another example:

```text
NAME               DESIRED   CURRENT   READY
nginx-replicaset   3         3         2
```

This means three Pods exist, but only two are ready.

## 6. Labels and Selectors

Labels are key-value pairs attached to Kubernetes resources.

Selectors allow ReplicaSets to identify which Pods they should manage.

Example:

```yaml
selector:
  matchLabels:
    app: nginx
```

The Pod template must contain the matching label:

```yaml
template:
  metadata:
    labels:
      app: nginx
```

Find matching Pods:

```bash
kubectl get pods -l app=nginx
```

Inspect labels:

```bash
kubectl get pods --show-labels
```

Important:

Incorrect or mismatched selectors can prevent a ReplicaSet from managing its intended Pods.

ReplicaSet selectors are immutable after creation.

## 7. How ReplicaSet Self-Healing Works

Self-healing means Kubernetes automatically attempts to restore the desired state when managed Pods disappear or become unavailable.

Example:

Desired replicas:

```yaml
spec:
  replicas: 3
```

Current state:

```text
Pod 1: Running
Pod 2: Running
Pod 3: Running
```

If Pod 2 is deleted:

1. ReplicaSet Controller observes that fewer Pods exist than desired.
2. It identifies the difference between desired and actual replica counts.
3. It creates a replacement Pod using the Pod template.
4. The new Pod is scheduled onto a suitable Node.
5. The container starts.
6. Kubernetes updates the Pod status.

The ReplicaSet continues working until the desired state is restored.

## 8. Scaling ReplicaSets

Scaling means increasing or decreasing the desired number of Pod replicas.

### Scale to Five Replicas

```bash
kubectl scale replicaset nginx-replicaset --replicas=5
```

### Scale to Two Replicas

```bash
kubectl scale replicaset nginx-replicaset --replicas=2
```

### Verify Scaling

```bash
kubectl get replicasets
kubectl get pods
```

Important:

When a ReplicaSet is managed by a Deployment, scaling should normally be performed through the Deployment rather than directly on its ReplicaSet.

## 9. ReplicaSet and Pod Relationship

A ReplicaSet manages Pods through labels and selectors.

The Pod template defines how new Pods should be created.

```text
              ReplicaSet
                   |
             Pod Template
                   |
          +--------+--------+
          |        |        |
        Pod 1    Pod 2    Pod 3
```

The ReplicaSet does not directly run containers. It creates and maintains Pods, and those Pods run containers.

## 10. ReplicaSet and Deployment Relationship

A Deployment is a higher-level Kubernetes resource that manages ReplicaSets.

Deployments provide additional functionality such as:

- Rolling updates.
- Rollback to previous revisions.
- Declarative application updates.
- ReplicaSet management.
- Application rollout status.

Architecture:

```text
              Deployment
                   |
          +--------+--------+
          |                 |
     Old ReplicaSet    New ReplicaSet
          |                 |
      Old Pods          New Pods
```

When a Deployment's Pod template changes, Kubernetes creates a new ReplicaSet and manages the rollout.

Old ReplicaSets may remain with zero replicas so previous revisions can be used for rollback.

In normal application workflows, users manage Deployments rather than manually creating ReplicaSets.

## 11. OwnerReferences

Kubernetes uses ownerReferences to represent ownership relationships between resources.

A ReplicaSet created by a Deployment normally contains an owner reference pointing to that Deployment.

Example:

```yaml
metadata:
  ownerReferences:
    - apiVersion: apps/v1
      kind: Deployment
      name: webapp-deployment
      controller: true
```

This tells Kubernetes that the ReplicaSet is controlled by the specified Deployment.

Inspect ReplicaSet YAML:

```bash
kubectl get replicaset nginx-replicaset -o yaml
```

Look for:

```yaml
ownerReferences:
```

A manually created ReplicaSet may not have a Deployment owner reference.

## 12. Pod Template Hash

ReplicaSets created by Deployments commonly contain a label named:

`pod-template-hash`

Example:

```text
app=webapp,pod-template-hash=87b4496c8
```

Kubernetes generates this hash based on the Pod template.

It helps distinguish Pods belonging to different Deployment revisions.

For example:

```text
webapp-deployment-7f455c76dd
webapp-deployment-87b4496c8
```

These are different ReplicaSets associated with different Pod templates.

The hash is generated and managed by Kubernetes. It should not be manually assigned.

## 13. Practical Commands

### List ReplicaSets

```bash
kubectl get replicasets
```

### List ReplicaSets with Additional Information

```bash
kubectl get replicasets -o wide
```

### Inspect a ReplicaSet

```bash
kubectl describe replicaset nginx-replicaset
```

### Inspect ReplicaSet YAML

```bash
kubectl get replicaset nginx-replicaset -o yaml
```

### List Pods Managed by a Label

```bash
kubectl get pods -l app=nginx
```

### Display Pod Labels

```bash
kubectl get pods --show-labels
```

### Scale a ReplicaSet

```bash
kubectl scale replicaset nginx-replicaset --replicas=3
```

### Delete a ReplicaSet

```bash
kubectl delete -f nginx-replicaset.yaml
```

Note: Deleting a ReplicaSet normally also deletes the Pods it controls. Do not use deletion commands against existing project workloads unless the impact is understood.

## 14. Troubleshooting ReplicaSets

### ReplicaSet Shows Desired 3 but Ready 0

Possible causes:

- Invalid container image.
- ImagePullBackOff.
- CrashLoopBackOff.
- Insufficient cluster resources.
- Pod configuration errors.

Useful commands:

```bash
kubectl describe replicaset nginx-replicaset
kubectl get pods
kubectl describe pod <pod-name>
```

### ReplicaSet Does Not Create Pods

Possible causes:

- Incorrect Pod template.
- Invalid selector.
- Selector and template labels do not match.
- Admission or API validation errors.

Inspect the ReplicaSet:

```bash
kubectl describe replicaset nginx-replicaset
```

### Pods Are Not Ready

Possible causes:

- Application startup failure.
- Failed readiness probe.
- Missing configuration.
- Unavailable dependencies.

Useful commands:

```bash
kubectl describe pod <pod-name>
kubectl logs <pod-name>
```

### Too Many or Unexpected Pods

Possible causes:

- Multiple ReplicaSets selecting overlapping Pods.
- Incorrect selectors.
- Another controller managing matching Pods.

Inspect labels and selectors carefully before changing resources.

## 15. Practical Verification Checklist

After completing the practical exercises, verify:

- [ ] Create a ReplicaSet using YAML.
- [ ] Understand the Pod template.
- [ ] Configure the desired replica count.
- [ ] Verify desired, current, and ready replicas.
- [ ] Understand labels and selectors.
- [ ] Scale a ReplicaSet up and down.
- [ ] Delete a managed Pod and verify automatic replacement.
- [ ] Inspect ReplicaSet YAML.
- [ ] Understand ownerReferences.
- [ ] Understand the Pod template hash.
- [ ] Verify the relationship between Deployment, ReplicaSet, and Pods.
- [ ] Troubleshoot common ReplicaSet problems.

## 16. Important Concepts to Remember

| Concept | Purpose |
|---|---|
| ReplicaSet | Maintains the desired number of Pods |
| Desired Replicas | Number of Pods requested |
| Current Replicas | Number of Pods currently associated |
| Ready Replicas | Number of Pods ready to serve |
| Selector | Identifies Pods managed by the ReplicaSet |
| Pod Template | Defines how new Pods are created |
| Self-Healing | Replaces missing Pods |
| Deployment | Manages ReplicaSets and application rollouts |
| OwnerReferences | Records resource ownership |
| Pod Template Hash | Distinguishes Deployment Pod templates |

## 17. Official Documentation

- [ReplicaSets](https://kubernetes.io/docs/concepts/workloads/controllers/replicaset/)
- [Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)
- [Labels and Selectors](https://kubernetes.io/docs/concepts/overview/working-with-objects/labels/)
- [Kubernetes Objects](https://kubernetes.io/docs/concepts/overview/working-with-objects/)

---

**Learning Outcome:** After completing this topic, you should understand how ReplicaSets maintain Pod availability, how labels and selectors identify managed Pods, how self-healing works, and how Deployments use ReplicaSets to manage application workloads.
