# Kubernetes

Kubernetes is the container orchestration section of this repository. It documents cluster fundamentals, workloads, networking, configuration, storage, and practical deployments.

## Learning path

| # | Topic | Folder |
|---|---|---|
| 01 | Introduction | `01-Introduction/` |
| 02 | Architecture | `02-Architecture/` |
| 03 | Pods | `03-Pods/` |
| 04 | ReplicaSets | `04-ReplicaSets/` |
| 05 | Deployments | `05-Deployments/` |
| 06 | Services | `06-Services/` |
| 07 | ConfigMaps & Secrets | `07-ConfigMaps-Secrets/` |
| 08 | Volumes | `08-Volumes/` |
| 09 | Namespaces | `09-Namespace/` |
| 10 | Ingress | `10-Ingress/` |
| 11 | Helm | `11-Helm/` |
| 12 | Monitoring | `12-Monitoring/` |
| 13 | Projects | `13-Projects/` |

## Local environment

This repository's local Kubernetes labs use Ubuntu on WSL, Docker, Minikube, and `kubectl`.

Check tools:

```bash
docker --version
kubectl version --client
minikube version
```

Start and inspect a local cluster:

```bash
minikube start
minikube status
kubectl get nodes -o wide
kubectl cluster-info
```

## Common kubectl commands

```bash
kubectl get nodes
kubectl get namespaces
kubectl get pods -A
kubectl get deployments
kubectl get services
kubectl get configmaps
kubectl get secrets
kubectl describe pod <pod-name>
kubectl logs <pod-name>
kubectl get events --sort-by=.metadata.creationTimestamp
```

## Project

Start with [`13-Projects/MongoDB-MongoExpress/`](13-Projects/MongoDB-MongoExpress/), a lab that deploys MongoDB and Mongo Express with Deployments, Services, ConfigMap, Secret, and persistent storage.

## Important security note

Do not commit live Kubernetes Secret manifests, kubeconfig files, cloud credentials, or private keys. The project README explains how to create a local Secret that remains outside Git.
