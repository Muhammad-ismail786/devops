# MongoDB + Mongo Express on Kubernetes

A local Kubernetes lab that deploys MongoDB and the Mongo Express web interface on Minikube.

## What this project demonstrates

- Deployments manage MongoDB and Mongo Express Pods.
- A ClusterIP Service gives MongoDB a stable in-cluster DNS name.
- A NodePort Service exposes Mongo Express for local access.
- A ConfigMap stores the MongoDB Service hostname.
- A Kubernetes Secret supplies database credentials at runtime.
- A PersistentVolumeClaim requests storage for MongoDB data.
- Readiness/liveness probes and resource requests/limits demonstrate basic workload operations.

## Architecture

```mermaid
flowchart TD
    B[Browser] -->|NodePort 30200| W[webapp-service]
    W --> ME[Mongo Express Pod :8081]
    ME -->|mongodb:// credentials + mongo-service:27017| MS[mongo-service]
    MS --> M[MongoDB Pod :27017]
    M --> PVC[PersistentVolumeClaim]
    S[Secret: mongo-secret] -. credentials .-> ME
    S -. root credentials .-> M
    CM[ConfigMap: mongo-config] -. service hostname .-> ME
```

## Directory structure

```text
MongoDB-MongoExpress/
├── README.md
├── manifests/
│   ├── mongo-config.yaml
│   ├── mongo-app.yaml
│   ├── web-app.yaml
│   └── secret.example.yaml
└── screenshots/
```

## Prerequisites

- Docker running in the WSL environment used by Minikube.
- Minikube installed.
- `kubectl` installed and configured for the Minikube context.

Check:

```bash
docker --version
minikube version
kubectl version --client
```

## 1. Start the cluster

```bash
minikube start
minikube status
kubectl get nodes -o wide
```

## 2. Create the local Secret

The real `secret.yaml` is ignored by Git. Create it locally from the example:

```bash
cp manifests/secret.example.yaml manifests/secret.yaml
```

Edit `manifests/secret.yaml` and replace the example values with your own local lab credentials. Do not commit this file.

Apply it:

```bash
kubectl apply -f manifests/secret.yaml
```

For a disposable local lab only, the example credentials are not production credentials. Never reuse them outside this local exercise.

## 3. Apply the ConfigMap and MongoDB

```bash
kubectl apply -f manifests/mongo-config.yaml
kubectl apply -f manifests/mongo-app.yaml
```

Wait for MongoDB:

```bash
kubectl rollout status deployment/mongo-deployment
kubectl get pods,pvc,services
```

## 4. Deploy Mongo Express

```bash
kubectl apply -f manifests/web-app.yaml
kubectl rollout status deployment/webapp-deployment
```

## 5. Access the web interface

```bash
minikube service webapp-service --url
```

Open the URL printed by Minikube in your browser. The NodePort configured in the manifest is `30200`; using `minikube service` is preferred because the exact access path depends on the Minikube driver and host networking.

## 6. Verify resources

```bash
kubectl get deployments
kubectl get pods -o wide
kubectl get services
kubectl get configmaps
kubectl get secrets
kubectl get pvc
kubectl logs deployment/mongo-deployment
kubectl logs deployment/webapp-deployment
```

To inspect a failing Pod:

```bash
kubectl describe pod <pod-name>
kubectl get events --sort-by=.metadata.creationTimestamp
```

## 7. Cleanup

This deletes the lab resources, including the PVC and its associated dynamically provisioned storage according to the StorageClass reclaim policy:

```bash
kubectl delete -f manifests/web-app.yaml
kubectl delete -f manifests/mongo-app.yaml
kubectl delete -f manifests/mongo-config.yaml
kubectl delete -f manifests/secret.yaml
```

Delete the local secret file only when you no longer need it:

```bash
rm manifests/secret.yaml
```

To stop Minikube:

```bash
minikube stop
```

## Design notes and limitations

- The MongoDB PVC demonstrates persistence, but this single-replica database deployment is a learning lab, not a production database architecture.
- A PVC does not replace backups. Production databases need tested backup and restore procedures.
- Kubernetes Secret values are not automatically encrypted just because they are Base64 encoded. Configure encryption at rest and restrictive RBAC for production.
- The example uses a NodePort for local learning. Production exposure should use an appropriate ingress/load-balancer and TLS strategy.
- Image tags are pinned for repeatability; update them deliberately after testing.
- Resource requests and limits are starting lab values and should be sized based on measured usage.

## Concepts practised

Deployments, Pods, Services, NodePort, ConfigMaps, Secrets, environment variables, PersistentVolumeClaims, probes, resource requests/limits, DNS-based service discovery, logs, rollout status, and troubleshooting.
