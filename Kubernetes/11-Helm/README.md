# Kubernetes Helm

## Learning Objectives

By the end of this topic, I should be able to explain and demonstrate:

- What Helm is and why it is needed.
- How Helm simplifies Kubernetes application deployment.
- What Helm Charts are.
- Helm Chart directory structure.
- The purpose of Chart.yaml, values.yaml, and templates.
- How Helm templates work.
- How to install and upgrade applications using Helm.
- How to manage Helm releases.
- How to rollback deployments.
- How to use Helm repositories.
- How to create a custom Helm Chart.
- How to manage environment-specific configurations.

## 1. What Is Helm?

Helm is a package manager for Kubernetes.

It helps developers and DevOps engineers package, configure, install, upgrade, and manage Kubernetes applications.

In Kubernetes, applications often require multiple YAML files.

For example, a web application may need:

- Deployment.
- Service.
- ConfigMap.
- Secret.
- Ingress.
- PersistentVolumeClaim.

Managing all these YAML files manually can become difficult, especially when deploying the same application into multiple environments.

Helm solves this problem by organizing Kubernetes manifests into reusable packages called Charts.

## 2. Why Do We Need Helm?

Imagine deploying an application into three environments:

- Development.
- Staging.
- Production.

Each environment may require different values:

| Configuration | Development | Production |
|---|---|---|
| Replicas | 1 | 3 |
| Application image | dev version | stable version |
| CPU | Low | Higher |
| Memory | Low | Higher |
| Ingress | Disabled | Enabled |

Without Helm, we may need to maintain separate YAML files for every environment.

With Helm, we can use one Chart and provide different configuration values.

Benefits:

- Reusable Kubernetes configurations.
- Easier application deployment.
- Environment-specific configuration.
- Versioned releases.
- Upgrade and rollback support.
- Easier management of complex applications.

## 3. What Is a Helm Chart?

A Helm Chart is a collection of files that describe a Kubernetes application.

It contains templates and configuration values used to generate Kubernetes manifests.

Example:

```text
my-chart/
├── Chart.yaml
├── values.yaml
├── charts/
├── templates/
│   ├── deployment.yaml
│   ├── service.yaml
│   ├── ingress.yaml
│   ├── _helpers.tpl
│   └── NOTES.txt
└── .helmignore
```

### Important Files and Directories

| File/Directory | Purpose |
|---|---|
| Chart.yaml | Chart metadata and version information. |
| values.yaml | Default configuration values. |
| charts/ | Dependencies packaged with the Chart. |
| templates/ | Kubernetes manifest templates. |
| _helpers.tpl | Reusable template definitions. |
| NOTES.txt | Instructions displayed after installation. |
| .helmignore | Files excluded when packaging the Chart. |

## 4. Understanding Chart.yaml

Chart.yaml contains information about a Helm Chart.

Example:

```yaml
apiVersion: v2
name: my-chart
description: A Helm chart for deploying a web application
type: application
version: 0.1.0
appVersion: "1.0.0"
```

Important fields:

- `apiVersion`: Helm Chart API version.
- `name`: Chart name.
- `description`: Short description.
- `type`: Application or library.
- `version`: Helm Chart version.
- `appVersion`: Version of the application being packaged.

Chart version and application version are different.

Changing application code does not automatically require changing the Chart version, although Chart changes should normally update the Chart version.

## 5. Understanding values.yaml

values.yaml contains default configuration values used by templates.

Example:

```yaml
replicaCount: 2

image:
  repository: nginx
  tag: stable-alpine
  pullPolicy: IfNotPresent

service:
  type: ClusterIP
  port: 80

resources:
  requests:
    cpu: 100m
    memory: 128Mi
  limits:
    cpu: 500m
    memory: 512Mi
```

These values can be changed without directly modifying every Kubernetes template.

## 6. Understanding Helm Templates

Helm uses Go templates to generate Kubernetes manifests.

Example template:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Release.Name }}
spec:
  replicas: {{ .Values.replicaCount }}
  selector:
    matchLabels:
      app: {{ .Release.Name }}
  template:
    metadata:
      labels:
        app: {{ .Release.Name }}
    spec:
      containers:
        - name: nginx
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag }}"
          ports:
            - containerPort: 80
```

Important expressions:

| Expression | Purpose |
|---|---|
| `.Values` | Reads values from configuration files or overrides. |
| `.Release.Name` | Gets the installed release name. |
| `.Chart.Name` | Gets the Chart name. |
| `.Chart.Version` | Gets the Chart version. |
| `{{ }}` | Evaluates a template expression. |

Helm processes the templates and produces ordinary Kubernetes YAML manifests.

## 7. What Is a Helm Release?

A Release is an installed instance of a Helm Chart.

The same Chart can be installed multiple times using different release names.

Example:

```text
my-chart
   |
   |---- development-release
   |
   |---- staging-release
   |
   |---- production-release
```

Each release has its own configuration and revision history.

## 8. Helm Repositories

A Helm repository is a location where Helm Charts are published and distributed.

Repositories allow users to discover and install existing Charts.

Basic commands:

### Add a Repository

```bash
helm repo add bitnami https://charts.bitnami.com/bitnami
```

### Update Repository Information

```bash
helm repo update
```

### List Repositories

```bash
helm repo list
```

### Search for a Chart

```bash
helm search repo nginx
```

### Search All Available Repository Charts

```bash
helm search repo
```

Always verify the publisher, Chart version, application version, and security status before installing a third-party Chart.

## 9. Installing a Helm Chart

A Chart can be installed from a repository or a local directory.

Example:

```bash
helm install my-nginx bitnami/nginx
```

Here:

- `helm install`: Installs a Chart.
- `my-nginx`: Release name.
- `bitnami/nginx`: Chart reference.

### Install a Local Chart

```bash
helm install my-release ./my-chart
```

### Install with a Custom Values File

```bash
helm install my-release ./my-chart \
  -f production-values.yaml
```

## 10. Managing Helm Releases

### List Releases

```bash
helm list
```

### List Releases in All Namespaces

```bash
helm list -A
```

### Get Release Information

```bash
helm status my-release
```

### Get Release Values

```bash
helm get values my-release
```

### Get All Release Values

```bash
helm get values my-release --all
```

### Get Generated Kubernetes Manifests

```bash
helm get manifest my-release
```

## 11. Upgrading a Helm Release

When application configuration changes, an existing release can be upgraded.

Example:

```bash
helm upgrade my-release ./my-chart
```

With a custom values file:

```bash
helm upgrade my-release ./my-chart \
  -f production-values.yaml
```

Helm compares the new rendered manifests with the previous release and applies the necessary changes through Kubernetes.

## 12. Rollback a Helm Release

Helm stores release revision history.

If an upgrade causes problems, we can roll back to an earlier revision.

### View Release History

```bash
helm history my-release
```

### Roll Back to Previous Revision

```bash
helm rollback my-release
```

### Roll Back to a Specific Revision

```bash
helm rollback my-release 1
```

A rollback creates a new release revision that restores the selected previous configuration.

## 13. Uninstall a Helm Release

To remove an installed release:

```bash
helm uninstall my-release
```

Specify a Namespace if required:

```bash
helm uninstall my-release -n production
```

Uninstalling a release removes its Helm-managed Kubernetes resources, but persistent storage and other resources may have separate retention behavior.

Always understand what will be removed before uninstalling a production release.

## 14. Creating a Custom Helm Chart

Helm provides a command to generate a basic Chart structure.

```bash
helm create my-chart
```

This creates a directory containing:

- Chart.yaml.
- values.yaml.
- templates.
- Example Kubernetes templates.
- Helper templates.

The generated Chart can be modified to match application requirements.

### Validate a Chart

```bash
helm lint ./my-chart
```

This checks a Chart for common structural and formatting problems.

### Render Templates Locally

```bash
helm template my-release ./my-chart
```

This renders the Kubernetes manifests without installing the Chart.

### Perform a Dry Run

```bash
helm install my-release ./my-chart --dry-run --debug
```

This helps inspect the installation before applying changes to the cluster.

## 15. Using Different Values for Environments

A single Chart can support multiple environments using separate values files.

Example structure:

```text
my-chart/
├── Chart.yaml
├── values.yaml
├── values-dev.yaml
├── values-staging.yaml
├── values-prod.yaml
└── templates/
    ├── deployment.yaml
    └── service.yaml
```

Development:

```bash
helm install my-app ./my-chart -f values-dev.yaml
```

Staging:

```bash
helm install my-app ./my-chart -f values-staging.yaml
```

Production:

```bash
helm install my-app ./my-chart -f values-prod.yaml
```

For an existing release, use `helm upgrade` instead of `helm install`.

## 16. Helm Dependencies

A Chart can depend on other Charts.

Dependencies are declared inside Chart.yaml.

Example:

```yaml
apiVersion: v2
name: my-application
version: 0.1.0

dependencies:
  - name: redis
    version: "20.x.x"
    repository: https://charts.bitnami.com/bitnami
```

Download or update dependencies:

```bash
helm dependency update ./my-chart
```

List dependencies:

```bash
helm dependency list ./my-chart
```

Dependencies help package applications that rely on other Kubernetes components.

## 17. Helm Security Best Practices

- Verify third-party Chart publishers.
- Review templates before installing a Chart.
- Use trusted Chart repositories.
- Avoid storing real passwords or tokens in values.yaml.
- Use Kubernetes Secrets or an external secret-management solution.
- Apply RBAC and least-privilege permissions.
- Pin and review Chart versions.
- Scan container images used by Charts.
- Test upgrades and rollbacks before production deployments.
- Keep Helm and Chart dependencies updated.

## 18. Troubleshooting

### Problem 1: Chart Installation Fails

Possible causes:

- Invalid Chart structure.
- YAML syntax errors.
- Missing dependencies.
- Invalid configuration values.
- Kubernetes resource conflicts.

Useful commands:

```bash
helm lint ./my-chart
helm template my-release ./my-chart
helm install my-release ./my-chart --dry-run --debug
```

### Problem 2: Release Is Not Found

Possible causes:

- Incorrect release name.
- Release belongs to another Namespace.
- Release was uninstalled.

Useful commands:

```bash
helm list -A
helm status my-release -n production
```

### Problem 3: Upgrade Fails

Possible causes:

- Invalid updated templates.
- Unsupported Kubernetes configuration.
- Resource ownership conflicts.
- Incorrect values.
- Kubernetes API validation errors.

Useful commands:

```bash
helm history my-release
helm get values my-release
helm get manifest my-release
helm upgrade my-release ./my-chart --dry-run --debug
```

### Problem 4: Application Is Not Running After Installation

Possible causes:

- Deployment failed to create Pods.
- Image cannot be pulled.
- Configuration is incorrect.
- Service has no ready endpoints.

Useful commands:

```bash
kubectl get pods
kubectl get deployments
kubectl get services
kubectl get events --sort-by=.metadata.creationTimestamp
```

## 19. Learning Checklist

- [ ] Understand Helm and its purpose.
- [ ] Understand Helm Charts.
- [ ] Understand Chart.yaml.
- [ ] Understand values.yaml.
- [ ] Understand Helm templates.
- [ ] Understand Helm Releases.
- [ ] Add and manage Helm repositories.
- [ ] Install a Chart.
- [ ] Upgrade a Release.
- [ ] Roll back a Release.
- [ ] Uninstall a Release.
- [ ] Create a custom Helm Chart.
- [ ] Validate a Chart using helm lint.
- [ ] Render templates using helm template.
- [ ] Use environment-specific values files.
- [ ] Manage Chart dependencies.
- [ ] Apply Helm security best practices.

## 20. Official Documentation

- [Helm Documentation](https://helm.sh/docs/)
- [Helm Charts](https://helm.sh/docs/topics/charts/)
- [Helm Templates](https://helm.sh/docs/topics/charts/#templates-and-values)
- [Helm Commands](https://helm.sh/docs/helm/)
- [Helm Best Practices](https://helm.sh/docs/chart_best_practices/)

---

