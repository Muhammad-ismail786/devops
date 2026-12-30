# Kubernetes Namespaces

## Learning Objectives

By the end of this topic, I should be able to explain and demonstrate:

- What Kubernetes Namespaces are and why they are needed.
- How Namespaces organize Kubernetes resources.
- Default Kubernetes Namespaces.
- How to create and delete Namespaces.
- How to deploy resources inside a specific Namespace.
- How to switch the default Namespace in kubectl.
- How resource names and DNS work across Namespaces.
- How ResourceQuotas and LimitRanges control resource usage.
- How to troubleshoot Namespace-related issues.

## 1. What Is a Kubernetes Namespace?

A Namespace is a Kubernetes object that provides a logical separation of resources inside a cluster.

It allows teams and applications to organize their resources into separate environments.

For example, one Kubernetes cluster can contain:

- Development environment.
- Testing environment.
- Staging environment.
- Production environment.

Each environment can use its own Namespace.

### Why Do We Need Namespaces?

Imagine a company running many applications inside one Kubernetes cluster.

Without Namespaces, all resources would exist together in the same Namespace, making it harder to organize and manage them.

Namespaces help us:

- Organize applications.
- Separate development and production workloads.
- Avoid resource naming conflicts between different Namespaces.
- Apply access permissions to specific environments.
- Set resource consumption limits.
- Manage workloads more easily.

**Important:** Namespaces provide logical organization and isolation, but they are not a complete security boundary by themselves. Use RBAC, NetworkPolicies, and other security controls where needed.

## 2. How Namespaces Work

A Kubernetes cluster can contain multiple Namespaces.

Each Namespace can contain its own resources, such as:

- Pods.
- Deployments.
- Services.
- ConfigMaps.
- Secrets.
- PersistentVolumeClaims.

Example architecture:

```text
             Kubernetes Cluster
                     |
          -----------------------
          |          |          |
          v          v          v
       default     dev       production
          |          |          |
       Pods       Pods       Pods
       Services   Services   Services
       Deployments Deployments Deployments
```

Resources with the same name can exist in different Namespaces.

For example:

```text
dev/webapp
production/webapp
```

Both Deployments can have the name `webapp` because they belong to different Namespaces.

## 3. Default Kubernetes Namespaces

Kubernetes normally creates several system Namespaces.

| Namespace | Purpose |
|---|---|
| default | Used when no Namespace is specified. |
| kube-system | Contains Kubernetes system components. |
| kube-public | Publicly readable cluster information, by default. |
| kube-node-lease | Contains node lease objects used for node heartbeats. |

You can list all Namespaces using:

```bash
kubectl get namespaces
```

Short form:

```bash
kubectl get ns
```

## 4. Creating a Namespace

There are multiple ways to create a Namespace.

### 4.1 Using kubectl

```bash
kubectl create namespace development
```

### 4.2 Using YAML

Example:

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: development
```

Apply it:

```bash
kubectl apply -f namespace.yaml
```

## 5. Deploying Resources Inside a Namespace

A resource can be created inside a Namespace by specifying `metadata.namespace`.

Example Deployment:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: webapp
  namespace: development
spec:
  replicas: 2
  selector:
    matchLabels:
      app: webapp
  template:
    metadata:
      labels:
        app: webapp
    spec:
      containers:
        - name: nginx
          image: nginx:stable-alpine
          ports:
            - containerPort: 80
```

Apply it:

```bash
kubectl apply -f deployment.yaml
```

The Deployment and its Pods will belong to the `development` Namespace.

## 6. Viewing Resources in Namespaces

### View Namespaces

```bash
kubectl get namespaces
```

### View Pods in the Default Namespace

```bash
kubectl get pods
```

### View Pods in a Specific Namespace

```bash
kubectl get pods -n development
```

### View Deployments in a Namespace

```bash
kubectl get deployments -n development
```

### View Services in a Namespace

```bash
kubectl get services -n development
```

### View All Resources in a Namespace

```bash
kubectl get all -n development
```

Note: `kubectl get all` does not include every Kubernetes resource type. Use specific commands when you need to inspect ConfigMaps, Secrets, PVCs, and other resources.

### View Resources Across All Namespaces

```bash
kubectl get pods -A
```

Or:

```bash
kubectl get deployments --all-namespaces
```

## 7. Deleting a Namespace

A Namespace can be deleted using:

```bash
kubectl delete namespace development
```

**Important:** Deleting a Namespace also deletes the namespaced resources inside it, such as Pods, Deployments, Services, ConfigMaps, and Secrets.

Always verify the Namespace and its contents before deleting it.

## 8. Switching the Default Namespace

By default, kubectl uses the `default` Namespace if no Namespace is specified.

We can change the default Namespace for the current Kubernetes context.

Example:

```bash
kubectl config set-context --current --namespace=development
```

Now commands such as:

```bash
kubectl get pods
```

will use the `development` Namespace by default.

Check the current context:

```bash
kubectl config view --minify
```

Switch back to the default Namespace:

```bash
kubectl config set-context --current --namespace=default
```

## 9. Resource Names Across Namespaces

Resource names must be unique within their Namespace, but the same name can be reused in another Namespace.

Example:

```text
development:
  webapp
  backend-service

production:
  webapp
  backend-service
```

This is useful when deploying the same application into different environments.

## 10. Service DNS Across Namespaces

Kubernetes Services have DNS names.

Within the same Namespace, an application can normally access a Service using its name:

```text
backend-service
```

To access a Service in another Namespace, use:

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

This allows applications in different Namespaces to communicate using Kubernetes DNS.

## 11. ResourceQuota

A ResourceQuota limits the total amount of resources that can be consumed by objects inside a Namespace.

It can limit:

- CPU requests.
- CPU limits.
- Memory requests.
- Memory limits.
- Number of Pods.
- Number of Services.
- Number of PersistentVolumeClaims.

Example:

```yaml
apiVersion: v1
kind: ResourceQuota
metadata:
  name: development-quota
  namespace: development
spec:
  hard:
    requests.cpu: "2"
    requests.memory: 2Gi
    limits.cpu: "4"
    limits.memory: 4Gi
    pods: "10"
```

Apply it:

```bash
kubectl apply -f resource-quota.yaml
```

Inspect it:

```bash
kubectl describe resourcequota development-quota -n development
```

## 12. LimitRange

A LimitRange defines default and allowed resource requests and limits for individual containers or other supported resources inside a Namespace.

Example:

```yaml
apiVersion: v1
kind: LimitRange
metadata:
  name: development-limits
  namespace: development
spec:
  limits:
    - type: Container
      defaultRequest:
        cpu: 100m
        memory: 128Mi
      default:
        cpu: 500m
        memory: 512Mi
      max:
        cpu: "1"
        memory: 1Gi
```

Apply it:

```bash
kubectl apply -f limit-range.yaml
```

Inspect it:

```bash
kubectl describe limitrange development-limits -n development
```

### ResourceQuota vs LimitRange

| ResourceQuota | LimitRange |
|---|---|
| Controls total Namespace consumption. | Controls individual resource defaults and boundaries. |
| Can limit the number of Pods. | Can set default CPU and memory values. |
| Applies to a Namespace's aggregate usage. | Applies to individual objects such as containers. |

## 13. Namespace Isolation and Security

Namespaces provide logical separation, but resources in different Namespaces can still communicate unless additional controls prevent it.

For stronger isolation:

- Use Role-Based Access Control (RBAC).
- Configure NetworkPolicies.
- Apply ResourceQuotas and LimitRanges.
- Restrict access to Secrets.
- Use separate service accounts and permissions where appropriate.
- Follow least-privilege access.

## 14. Practical Commands

### Create a Namespace

```bash
kubectl create namespace development
```

### List Namespaces

```bash
kubectl get ns
```

### Describe a Namespace

```bash
kubectl describe namespace development
```

### Get Pods in a Namespace

```bash
kubectl get pods -n development
```

### Get All Resources in a Namespace

```bash
kubectl get all -n development
```

### Get Resources Across All Namespaces

```bash
kubectl get pods -A
```

### Create a Resource in a Namespace

```bash
kubectl apply -f deployment.yaml -n development
```

### Delete a Namespace

```bash
kubectl delete namespace development
```

### Check Current Context Namespace

```bash
kubectl config view --minify
```

## 15. Troubleshooting

### Problem 1: Resource Not Found

Possible causes:

- The resource exists in another Namespace.
- The command is using the wrong Namespace.
- The resource name is incorrect.

Useful commands:

```bash
kubectl get pods -A
kubectl get deployments -A
kubectl get services -A
```

### Problem 2: Application Cannot Access a Service

Possible causes:

- Incorrect Service name.
- Incorrect Namespace in the DNS name.
- Service has no ready endpoints.
- NetworkPolicy blocks communication.
- Application or DNS configuration is incorrect.

Useful commands:

```bash
kubectl get services -A
kubectl get endpointslices -A
kubectl get pods -n <namespace>
```

### Problem 3: Resource Creation Is Rejected

Possible causes:

- ResourceQuota has been exceeded.
- LimitRange constraints are violated.
- User does not have sufficient RBAC permissions.

Useful commands:

```bash
kubectl describe resourcequota -n development
kubectl describe limitrange -n development
kubectl auth can-i create pods -n development
```

## 16. Learning Checklist

- [ ] Understand Kubernetes Namespaces.
- [ ] Understand why Namespaces are needed.
- [ ] Understand default Kubernetes Namespaces.
- [ ] Create a Namespace using kubectl.
- [ ] Create a Namespace using YAML.
- [ ] Deploy resources inside a Namespace.
- [ ] View resources in specific Namespaces.
- [ ] View resources across all Namespaces.
- [ ] Switch the default Namespace.
- [ ] Understand Service DNS across Namespaces.
- [ ] Understand ResourceQuota.
- [ ] Understand LimitRange.
- [ ] Understand Namespace security and isolation.
- [ ] Troubleshoot Namespace-related issues.

## 17. Official Documentation

- [Namespaces](https://kubernetes.io/docs/concepts/overview/working-with-objects/namespaces/)
- [Configure a Default Namespace](https://kubernetes.io/docs/tasks/administer-cluster/namespaces/)
- [Resource Quotas](https://kubernetes.io/docs/concepts/policy/resource-quotas/)
- [Limit Ranges](https://kubernetes.io/docs/concepts/policy/limit-range/)
- [Network Policies](https://kubernetes.io/docs/concepts/services-networking/network-policies/)
- [RBAC Authorization](https://kubernetes.io/docs/reference/access-authn-authz/rbac/)

---

