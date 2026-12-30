# Kubernetes ConfigMaps and Secrets

## Learning Objectives

By the end of this topic, I should be able to explain and demonstrate:

- What ConfigMaps are and why they are needed.
- What Secrets are and why they are needed.
- The difference between ConfigMaps and Secrets.
- How to create ConfigMaps using YAML and kubectl.
- How to create Secrets using YAML and kubectl.
- How to inject configuration into containers using environment variables.
- How to mount ConfigMaps and Secrets as files.
- How to update configuration and understand its effect on running Pods.
- How to troubleshoot configuration-related issues.

## 1. What Is a ConfigMap?

A ConfigMap is a Kubernetes object used to store non-sensitive configuration data as key-value pairs.

It allows us to keep application configuration separate from application code and container images.

For example, an application may need:

- Database host.
- Database port.
- Application environment.
- API endpoint.
- Feature flags.

Instead of hardcoding these values inside application code or a Docker image, we can store them in a ConfigMap.

### Why Do We Need ConfigMaps?

Imagine the same application running in development, testing, and production environments.

Each environment may use different configuration values.

Without ConfigMaps, we might need to build a different container image for each environment.

With ConfigMaps:

1. We build the application image once.
2. We store environment-specific configuration in separate ConfigMaps.
3. We provide the correct configuration to the application.
4. We can change configuration without rebuilding the image.

### Example ConfigMap

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
data:
  APP_ENV: production
  DATABASE_HOST: postgres-service
  DATABASE_PORT: "5432"
```

## 2. What Is a Secret?

A Secret is a Kubernetes object used to store sensitive information.

Examples include:

- Database passwords.
- API tokens.
- Authentication credentials.
- TLS certificates.
- Private keys.

Instead of placing sensitive values directly inside application code or container images, we can store them in Kubernetes Secrets.

### Example Secret

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: app-secret
type: Opaque
stringData:
  DATABASE_USERNAME: admin
  DATABASE_PASSWORD: change-me
```

`stringData` allows us to provide plain text values in the YAML file. Kubernetes converts these values into the Secret's encoded data representation.

**Important:** Base64 encoding is not encryption. Secrets are not automatically secure merely because their values appear encoded.

For production environments, configure encryption at rest, restrict access using RBAC, and follow appropriate secret-management practices.

## 3. ConfigMap vs Secret

| Feature | ConfigMap | Secret |
|---|---|---|
| Purpose | Non-sensitive configuration | Sensitive information |
| Examples | Host, port, environment | Password, token, key |
| Data representation | Plain text | Base64-encoded data |
| Encryption | Not intended for secrets | Requires appropriate encryption configuration |
| Access control | Kubernetes RBAC | Kubernetes RBAC |
| Typical type | ConfigMap | Opaque |

**Rule:** Use ConfigMaps for ordinary configuration and Secrets for sensitive information.

## 4. Creating ConfigMaps

There are multiple ways to create a ConfigMap.

### 4.1 Create ConfigMap Using YAML

Example:

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
data:
  APP_ENV: development
  DATABASE_HOST: postgres-service
  DATABASE_PORT: "5432"
```

Apply it:

```bash
kubectl apply -f configmap.yaml
```

### 4.2 Create ConfigMap Using kubectl

```bash
kubectl create configmap app-config \
  --from-literal=APP_ENV=development \
  --from-literal=DATABASE_HOST=postgres-service
```

### 4.3 Inspect ConfigMap

```bash
kubectl get configmaps
kubectl describe configmap app-config
kubectl get configmap app-config -o yaml
```

## 5. Creating Secrets

### 5.1 Create Secret Using YAML

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: app-secret
type: Opaque
stringData:
  DATABASE_USERNAME: admin
  DATABASE_PASSWORD: change-me
```

Apply it:

```bash
kubectl apply -f secret.yaml
```

### 5.2 Create Secret Using kubectl

```bash
kubectl create secret generic app-secret \
  --from-literal=DATABASE_USERNAME=admin \
  --from-literal=DATABASE_PASSWORD=change-me
```

### 5.3 Inspect Secret

```bash
kubectl get secrets
kubectl describe secret app-secret
kubectl get secret app-secret -o yaml
```

Avoid printing decoded Secret values in terminal logs or sharing them publicly.

## 6. Using ConfigMaps as Environment Variables

A ConfigMap can provide environment variables to a container.

Example Deployment:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: app-deployment
spec:
  replicas: 1
  selector:
    matchLabels:
      app: my-app
  template:
    metadata:
      labels:
        app: my-app
    spec:
      containers:
        - name: app
          image: nginx:stable-alpine
          env:
            - name: APP_ENV
              valueFrom:
                configMapKeyRef:
                  name: app-config
                  key: APP_ENV
```

The container receives the value of `APP_ENV` from the ConfigMap.

## 7. Using Secrets as Environment Variables

A Secret can also provide environment variables.

Example:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: app-deployment
spec:
  replicas: 1
  selector:
    matchLabels:
      app: my-app
  template:
    metadata:
      labels:
        app: my-app
    spec:
      containers:
        - name: app
          image: nginx:stable-alpine
          env:
            - name: DATABASE_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: app-secret
                  key: DATABASE_PASSWORD
```

The application can read the password from its environment.

Avoid exposing environment variables through application logs or diagnostic endpoints.

## 8. Using envFrom

Instead of defining each environment variable individually, we can load all keys from a ConfigMap or Secret.

### Load ConfigMap Values

```yaml
envFrom:
  - configMapRef:
      name: app-config
```

### Load Secret Values

```yaml
envFrom:
  - secretRef:
      name: app-secret
```

This makes it easier to inject multiple configuration values into a container.

Be careful not to load unnecessary Secret values into containers.

## 9. Mounting ConfigMaps as Files

ConfigMaps can also be mounted into containers as files.

Example:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: configmap-pod
spec:
  containers:
    - name: nginx
      image: nginx:stable-alpine
      volumeMounts:
        - name: config-volume
          mountPath: /etc/app-config
  volumes:
    - name: config-volume
      configMap:
        name: app-config
```

Each key in the ConfigMap becomes a file inside the mounted directory.

For example:

```text
/etc/app-config/
├── APP_ENV
├── DATABASE_HOST
└── DATABASE_PORT
```

## 10. Mounting Secrets as Files

Secrets can also be mounted as files.

Example:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: secret-pod
spec:
  containers:
    - name: nginx
      image: nginx:stable-alpine
      volumeMounts:
        - name: secret-volume
          mountPath: /etc/app-secrets
          readOnly: true
  volumes:
    - name: secret-volume
      secret:
        secretName: app-secret
```

The Secret keys become files inside `/etc/app-secrets`.

The mounted directory should be protected using suitable permissions and access controls.

## 11. Updating ConfigMaps and Secrets

Configuration values can change after their creation.

For example:

```bash
kubectl edit configmap app-config
```

Or update a YAML file and apply it again:

```bash
kubectl apply -f configmap.yaml
```

Important behavior:

- Environment variables created from ConfigMaps do not automatically update inside already-running containers.
- Environment variables created from Secrets also do not automatically update inside already-running containers.
- ConfigMap and Secret volumes are updated eventually, except for special cases such as `subPath` mounts.
- Applications must be able to reload updated file contents to use them without restarting.

When an application needs updated environment variables, a new Pod must be created, commonly through a Deployment rollout.

Example:

```bash
kubectl rollout restart deployment app-deployment
```

## 12. ConfigMap and Secret References

A Pod can reference a ConfigMap or Secret by name and key.

Important fields:

| Field | Purpose |
|---|---|
| `configMapKeyRef` | Reads one key from a ConfigMap |
| `secretKeyRef` | Reads one key from a Secret |
| `configMapRef` | Loads ConfigMap keys through `envFrom` |
| `secretRef` | Loads Secret keys through `envFrom` |
| `configMap` | Mounts a ConfigMap as a volume |
| `secret` | Mounts a Secret as a volume |

If a required ConfigMap, Secret, or key is missing, the Pod may fail to start correctly.

## 13. Security Best Practices

- Never commit real passwords, tokens, or private keys to GitHub.
- Keep sensitive values out of public YAML files.
- Use `secret.example.yaml` with placeholder values when documenting examples.
- Add real Secret files to `.gitignore`.
- Enable encryption at rest for Kubernetes Secrets.
- Use RBAC to restrict who can read or modify Secrets.
- Avoid giving applications access to Secrets they do not need.
- Consider an external secret manager for production workloads.
- Rotate credentials periodically.
- Do not assume Base64 encoding provides security.

## 14. Practical Commands

### List ConfigMaps

```bash
kubectl get configmaps
```

### List Secrets

```bash
kubectl get secrets
```

### Describe a ConfigMap

```bash
kubectl describe configmap app-config
```

### Describe a Secret

```bash
kubectl describe secret app-secret
```

### Get ConfigMap YAML

```bash
kubectl get configmap app-config -o yaml
```

### Get Secret YAML

```bash
kubectl get secret app-secret -o yaml
```

### Delete a ConfigMap

```bash
kubectl delete configmap app-config
```

### Delete a Secret

```bash
kubectl delete secret app-secret
```

## 15. Troubleshooting

### Problem 1: ConfigMap Not Found

Possible causes:

- ConfigMap does not exist.
- ConfigMap is in a different namespace.
- Incorrect ConfigMap name.

Useful commands:

```bash
kubectl get configmaps
kubectl describe pod <pod-name>
```

### Problem 2: Secret Not Found

Possible causes:

- Secret does not exist.
- Secret name is incorrect.
- Secret is in a different namespace.

Useful commands:

```bash
kubectl get secrets
kubectl describe pod <pod-name>
```

### Problem 3: Environment Variable Is Missing

Possible causes:

- Incorrect key name.
- Incorrect ConfigMap or Secret reference.
- Deployment has not created replacement Pods after a configuration change.

Useful commands:

```bash
kubectl describe pod <pod-name>
kubectl logs <pod-name>
kubectl exec <pod-name> -- printenv
```

### Problem 4: Pod Cannot Start

Check Pod events and container state:

```bash
kubectl describe pod <pod-name>
kubectl get pods
```

Look for missing configuration references, invalid keys, and volume mount errors.

## 16. Learning Checklist

- [ ] Understand ConfigMaps and their purpose.
- [ ] Understand Secrets and their purpose.
- [ ] Understand the difference between ConfigMaps and Secrets.
- [ ] Create ConfigMaps using YAML.
- [ ] Create ConfigMaps using kubectl.
- [ ] Create Secrets using YAML.
- [ ] Create Secrets using kubectl.
- [ ] Inject ConfigMaps as environment variables.
- [ ] Inject Secrets as environment variables.
- [ ] Use `envFrom`.
- [ ] Mount ConfigMaps as files.
- [ ] Mount Secrets as files.
- [ ] Understand configuration updates and Pod restarts.
- [ ] Apply Secret security best practices.
- [ ] Troubleshoot missing configuration references.

## 17. Official Documentation

- [ConfigMaps](https://kubernetes.io/docs/concepts/configuration/configmap/)
- [Secrets](https://kubernetes.io/docs/concepts/configuration/secret/)
- [Configure a Pod to Use a ConfigMap](https://kubernetes.io/docs/tasks/configure-pod-container/configure-pod-configmap/)
- [Configure a Pod to Use a Secret](https://kubernetes.io/docs/tasks/inject-data-application/distribute-credentials-secure/)

---

