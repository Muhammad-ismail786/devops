# Kubernetes Services

## Learning Objectives

By the end of this topic, I should be able to explain and demonstrate:

- What a Kubernetes Service is and why it is needed.
- How Services provide stable network access to Pods.
- Different Service types: ClusterIP, NodePort, LoadBalancer, and ExternalName.
- How labels and selectors connect Services to Pods.
- How Services distribute traffic across multiple Pods.
- How to inspect and troubleshoot Services.
- How DNS-based service discovery works inside a Kubernetes cluster.

## 1. What Is a Kubernetes Service?

A Kubernetes Service is an object that provides a stable network endpoint to access a group of Pods.

Pods are temporary resources. They can be deleted, recreated, or replaced, and their IP addresses can change.

If an application communicates directly with a Pod IP, that connection may stop working when the Pod is replaced.

A Service solves this problem by providing a stable IP address and DNS name.

### Why Do We Need Services?

Consider an application running inside a Pod:

1. The application receives a Pod IP address.
2. The Pod gets deleted or crashes.
3. Kubernetes creates a replacement Pod.
4. The replacement Pod may receive a different IP address.
5. Applications using the old IP address can no longer reach it.

A Service provides a stable endpoint, so applications do not need to track changing Pod IP addresses.

## 2. How Kubernetes Services Work

A Service uses labels and selectors to identify the Pods that should receive traffic.

The basic workflow:

1. A Service is created with a selector.
2. Kubernetes finds Pods matching that selector.
3. Kubernetes tracks those Pods as Service endpoints.
4. Applications send traffic to the Service IP or DNS name.
5. Traffic is forwarded to an available matching Pod.

### Example Architecture

```text
          Client Application
                  |
                  |
                  v
          Kubernetes Service
             (Stable IP)
                  |
          -----------------
          |       |       |
          v       v       v
        Pod 1   Pod 2   Pod 3
```

The client communicates with the Service instead of depending on individual Pod IP addresses.

## 3. Service Types

Kubernetes provides different Service types for different networking requirements.

### 3.1 ClusterIP

ClusterIP is the default Service type.

It exposes an application using an internal IP address that is accessible from within the cluster.

**When to use it:**

- Internal communication between applications.
- Connecting frontend Pods to backend Pods.
- Connecting applications to databases.
- Exposing services that should not be directly accessible from outside the cluster.

Example:

```yaml
apiVersion: v1
kind: Service
metadata:
  name: backend-service
spec:
  type: ClusterIP
  selector:
    app: backend
  ports:
    - port: 80
      targetPort: 8080
      protocol: TCP
```

### 3.2 NodePort

NodePort exposes a Service on a port of each cluster node.

External clients can access the Service through:

```text
<NodeIP>:<NodePort>
```

The default NodePort range is `30000-32767`.

**When to use it:**

- Local Kubernetes development.
- Learning Kubernetes networking.
- Simple external access in development environments.

Example:

```yaml
apiVersion: v1
kind: Service
metadata:
  name: frontend-service
spec:
  type: NodePort
  selector:
    app: frontend
  ports:
    - port: 80
      targetPort: 8080
      nodePort: 30080
      protocol: TCP
```

### 3.3 LoadBalancer

LoadBalancer exposes a Service externally through a cloud or infrastructure load balancer supported by the Kubernetes environment.

**When to use it:**

- Exposing applications to external users.
- Production environments running on supported cloud platforms.
- Applications that require an external load balancer.

Example:

```yaml
apiVersion: v1
kind: Service
metadata:
  name: public-service
spec:
  type: LoadBalancer
  selector:
    app: frontend
  ports:
    - port: 80
      targetPort: 8080
```

Note: A local Minikube cluster may require additional configuration or a tunnel to provide LoadBalancer functionality.

### 3.4 ExternalName

ExternalName maps a Kubernetes Service name to an external DNS name.

It does not create a normal Pod-backed Service endpoint.

**When to use it:**

- Accessing external databases.
- Connecting to services hosted outside the Kubernetes cluster.
- Providing a Kubernetes DNS alias for an external service.

Example:

```yaml
apiVersion: v1
kind: Service
metadata:
  name: external-database
spec:
  type: ExternalName
  externalName: database.example.com
```

## 4. Important Service Networking Fields

| Field | Purpose |
|---|---|
| `type` | Defines the Service type. |
| `selector` | Identifies matching Pods using labels. |
| `port` | Port exposed by the Service. |
| `targetPort` | Port on the destination Pod/container. |
| `nodePort` | Port exposed on cluster nodes for NodePort Services. |
| `protocol` | Network protocol, usually TCP or UDP. |

### Port vs TargetPort vs NodePort

For example:

```yaml
ports:
  - port: 80
    targetPort: 8080
    nodePort: 30080
```

- `port: 80` — The Service listens on port 80.
- `targetPort: 8080` — Traffic is forwarded to port 8080 on the Pod.
- `nodePort: 30080` — External traffic can enter through the node on port 30080.

## 5. Labels and Selectors

Labels are key-value pairs attached to Kubernetes objects.

Example Pod labels:

```yaml
metadata:
  labels:
    app: backend
```

A Service can select Pods using:

```yaml
selector:
  app: backend
```

The Service forwards traffic only to matching Pods.

If the selector does not match any Pod labels, the Service will have no usable Pod endpoints.

## 6. Service Discovery and DNS

Kubernetes provides DNS-based service discovery through its cluster DNS system, commonly CoreDNS.

Applications can communicate with Services using their DNS names instead of IP addresses.

Example:

```text
backend-service
```

Within the same namespace, an application can generally use the Service name directly.

For a Service in another namespace:

```text
backend-service.production
```

The fully qualified DNS name follows this pattern:

```text
<service-name>.<namespace>.svc.cluster.local
```

Example:

```text
backend-service.production.svc.cluster.local
```

This makes communication between applications easier and more reliable.

## 7. Endpoints and EndpointSlices

Kubernetes tracks the Pods receiving traffic through EndpointSlices.

EndpointSlices contain information about the network endpoints associated with a Service.

When matching Pods become ready or unavailable, Kubernetes updates the relevant endpoint information.

Useful commands:

```bash
kubectl get endpoints
kubectl get endpointslices
kubectl describe service backend-service
```

Note: The Endpoints API is older. EndpointSlices are the modern mechanism used by Kubernetes to represent Service endpoints.

## 8. Traffic Distribution

A Service can distribute traffic across multiple matching Pods.

For example:

```text
             Backend Service
                    |
          ---------------------
          |         |         |
          v         v         v
        Pod 1     Pod 2     Pod 3
```

Traffic distribution depends on the Service implementation and cluster networking configuration.

Kubernetes Service traffic normally targets eligible endpoints, including readiness-aware endpoint selection.

## 9. Practical Commands

### List Services

```bash
kubectl get services
```

### List Services in All Namespaces

```bash
kubectl get services -A
```

### Describe a Service

```bash
kubectl describe service backend-service
```

### Get Service YAML

```bash
kubectl get service backend-service -o yaml
```

### Get Service IP

```bash
kubectl get service backend-service
```

### Get Service Endpoints

```bash
kubectl get endpoints backend-service
```

### Get EndpointSlices

```bash
kubectl get endpointslices
```

### Create a ClusterIP Service

```bash
kubectl expose deployment backend-deployment \
  --name=backend-service \
  --port=80 \
  --target-port=8080 \
  --type=ClusterIP
```

### Create a NodePort Service

```bash
kubectl expose deployment frontend-deployment \
  --name=frontend-service \
  --port=80 \
  --target-port=8080 \
  --type=NodePort
```

### Delete a Service

```bash
kubectl delete service backend-service
```

## 10. Service Troubleshooting

### Problem 1: Service Has No Endpoints

Possible causes:

- Service selector does not match Pod labels.
- Matching Pods do not exist.
- Pods are not Ready.

Useful commands:

```bash
kubectl get pods --show-labels
kubectl describe service backend-service
kubectl get endpoints backend-service
kubectl get endpointslices
```

### Problem 2: Service Is Not Reachable

Possible causes:

- Incorrect Service port.
- Incorrect targetPort.
- Application is not listening on the expected container port.
- Network policies or CNI networking issues.

Useful commands:

```bash
kubectl describe service backend-service
kubectl get pods -o wide
kubectl get endpoints backend-service
kubectl logs <pod-name>
```

### Problem 3: NodePort Is Not Accessible

Possible causes:

- Incorrect NodePort.
- Node network access restrictions.
- Local cluster networking limitations.
- Firewall configuration.

Useful command:

```bash
kubectl get service frontend-service
```

For Minikube, the following command can help access a NodePort Service:

```bash
minikube service frontend-service
```

## 11. Production Considerations

- Prefer ClusterIP for internal application communication.
- Expose only services that need external access.
- Use LoadBalancer or Ingress according to application requirements.
- Use meaningful labels and selectors.
- Verify Service endpoints when troubleshooting connectivity.
- Configure NetworkPolicies where network isolation is required.
- Avoid relying on individual Pod IP addresses.
- Understand that a Service provides stable discovery and routing, not application-level authentication or encryption.

## 12. Learning Checklist

- [ ] Understand why Kubernetes Services are needed.
- [ ] Understand how Services select Pods.
- [ ] Create a ClusterIP Service.
- [ ] Create a NodePort Service.
- [ ] Understand LoadBalancer Services.
- [ ] Understand ExternalName Services.
- [ ] Understand port, targetPort, and nodePort.
- [ ] Understand labels and selectors.
- [ ] Understand Kubernetes Service DNS.
- [ ] Inspect Endpoints and EndpointSlices.
- [ ] Verify traffic between applications.
- [ ] Troubleshoot Service connectivity.

## 13. Official Documentation

- [Kubernetes Services](https://kubernetes.io/docs/concepts/services-networking/service/)
- [Service Types](https://kubernetes.io/docs/concepts/services-networking/service/#publishing-services-service-types)
- [DNS for Services and Pods](https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/)
- [EndpointSlices](https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/)
- [Connecting Applications with Services](https://kubernetes.io/docs/tutorials/services/connect-applications-service/)

---

