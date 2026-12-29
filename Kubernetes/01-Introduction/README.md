# Kubernetes Introduction

## Learning objectives

Understand and practise:
- Container orchestration; why Kubernetes; containers vs orchestration; desired state; declarative configuration; control loop.

## Why it matters

Explain the operational problem this Kubernetes feature solves and what would happen without it.

## Core concepts

For each concept, add:
1. A beginner-friendly definition.
2. Why Kubernetes needs it.
3. How it works internally.
4. A small architecture or request-flow diagram.
5. A real-world example and limitations.

## Hands-on lab

Start Minikube, inspect the cluster, and explain the difference between a container runtime and an orchestrator.

## Useful commands

```bash
kubectl get all
kubectl get pods -o wide
kubectl describe <resource-type> <resource-name>
kubectl get events --sort-by=.metadata.creationTimestamp
kubectl explain <resource-type>
```

Replace placeholders with the resource type and name used in the lab.

## Verification

Record the exact command, expected status, and observed result. Include screenshots only when they add useful evidence.

## Troubleshooting

Start with:

```bash
kubectl get pods -o wide
kubectl describe pod <pod-name>
kubectl logs <pod-name>
kubectl get events --sort-by=.metadata.creationTimestamp
```

Explain the root cause of each issue you encounter rather than recording only the fix.

## Production considerations

Document availability, security, resource usage, scaling, backup/recovery, and operational trade-offs relevant to this topic.

## Official documentation

- [Kubernetes documentation](https://kubernetes.io/docs/)
