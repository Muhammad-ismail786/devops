# Kubernetes Deployments

## Overview

A Deployment is a Kubernetes workload resource that manages stateless application Pods through ReplicaSets.

It provides a declarative way to define and manage application workloads.

Instead of manually creating and maintaining Pods, developers define the desired state in a Deployment manifest. Kubernetes continuously works to maintain that state.

Deployments also provide important application management capabilities, including:

- Replica management.
- Rolling updates.
- Rollbacks.
- Revision history.
- Declarative configuration updates.
- Application rollout monitoring.

Deployments are commonly used to run stateless applications such as web servers, REST APIs, and frontend applications.

## Learning Objectives

By the end of this topic, I should be able to:

- Explain what a Kubernetes Deployment is.
- Understand the relationship between Deployments, ReplicaSets, and Pods.
- Create Deployments using YAML manifests.
- Understand Deployment configuration fields.
- Scale applications using Deployments.
- Perform rolling updates.
- Understand rollout strategies.
- Monitor Deployment rollout status.
- View Deployment revision history.
- Roll back to previous revisions.
- Pause and resume Deployment rollouts.
- Update container images and configuration.
- Understand Deployment availability and replica status.
- Troubleshoot common Deployment problems.

## 1. What Is a Deployment?

A Deployment is a Kubernetes resource that manages application Pods using ReplicaSets.

It allows developers to describe how an application should run and how many replicas should be maintained.

For example, a Deployment can request three replicas of an Nginx application.

Kubernetes creates a ReplicaSet, and that ReplicaSet maintains the required Pods.

### Deployment Architecture

```text
             Kubernetes Deployment
                       |
                       v
                  ReplicaSet
                       |
             +---------+---------+
             |         |         |
           Pod 1     Pod 2     Pod 3
             |         |         |
          Nginx     Nginx     Nginx
```

## 2. Why Do We Need Deployments?

Managing individual Pods manually becomes difficult when applications grow.

Deployments solve this problem by providing a declarative and automated way to manage application workloads.

### Main Benefits

- Maintain the desired number of Pods.
- Automatically replace missing Pods through ReplicaSets.
- Update application versions safely.
- Roll back unsuccessful deployments.
- Maintain revision history.
- Scale application workloads.
- Monitor application rollout progress.

## 3. Deployment YAML Structure

Kubernetes Deployments are commonly defined using YAML manifests.

Example:

```yaml
apiVersion: apps/v1
kind: Deployment

metadata:
  name: nginx-deployment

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
| metadata | Deployment name and metadata |
| spec | Desired Deployment configuration |
| replicas | Desired number of Pod replicas |
| selector | Identifies Pods managed by the Deployment |
| template | Defines the Pod configuration |
| containers | Defines containers inside the Pod |
| image | Container image |
| ports | Container ports |

Important:

The Deployment selector must match the labels defined in its Pod template.

## 4. Creating a Deployment

Create a file named:

`nginx-deployment.yaml`

Apply the manifest:

```bash
kubectl apply -f nginx-deployment.yaml
```

Check Deployments:

```bash
kubectl get deployments
```

Check Pods:

```bash
kubectl get pods
```

Check ReplicaSets:

```bash
kubectl get replicasets
```

Inspect the Deployment:

```bash
kubectl describe deployment nginx-deployment
```

## 5. Understanding Deployment Status

The following command displays Deployment status:

```bash
kubectl get deployments
```

Example:

```text
NAME               READY   UP-TO-DATE   AVAILABLE   AGE
nginx-deployment   3/3     3            3           5m
```

### Important Fields

| Field | Meaning |
|---|---|
| READY | Ready replicas compared with desired replicas |
| UP-TO-DATE | Replicas updated to match the latest Pod template |
| AVAILABLE | Replicas available to serve |
| AGE | Time since Deployment creation |

Example:

```text
READY: 2/3
UP-TO-DATE: 3
AVAILABLE: 2
```

This means:

- Three replicas are requested.
- All three Pods have the latest template.
- Only two replicas are ready and available.

## 6. Deployment, ReplicaSet, and Pod Relationship

A Deployment does not directly create containers.

It manages ReplicaSets, and ReplicaSets manage Pods.

```text
             Deployment
                  |
          +-------+-------+
          |               |
     Old ReplicaSet   New ReplicaSet
          |               |
       Old Pods         New Pods
                           |
                       Containers
```

Responsibilities:

- Deployment manages ReplicaSets and application rollouts.
- ReplicaSet maintains the desired number of Pods.
- Pod provides the execution environment for containers.
- Container runs the application process.

## 7. Scaling Deployments

Scaling means increasing or decreasing the desired number of application replicas.

### Scale to Five Replicas

```bash
kubectl scale deployment nginx-deployment --replicas=5
```

### Scale to Two Replicas

```bash
kubectl scale deployment nginx-deployment --replicas=2
```

### Verify Scaling

```bash
kubectl get deployments
kubectl get pods
```

### Scaling Using YAML

The desired replica count can also be changed inside the manifest:

```yaml
spec:
  replicas: 5
```

Apply the updated manifest:

```bash
kubectl apply -f nginx-deployment.yaml
```

## 8. Updating a Deployment

Deployments allow applications to be updated by changing the Pod template.

Common updates include:

- Container image versions.
- Container environment variables.
- Resource requests and limits.
- Health probes.
- Pod configuration.

### Update Container Image

```bash
kubectl set image deployment/nginx-deployment nginx=nginx:1.27
```

The command format is:

```text
kubectl set image deployment/<deployment-name> <container-name>=<new-image>
```

Verify the update:

```bash
kubectl get deployments
kubectl rollout status deployment/nginx-deployment
```

## 9. Rolling Updates

A Rolling Update gradually replaces old Pods with new Pods.

Instead of terminating all old Pods at once, Kubernetes manages the transition according to the Deployment update strategy.

### Rolling Update Workflow

```text
       Old ReplicaSet
          Pod 1
          Pod 2
          Pod 3
             |
             v
        Rolling Update
             |
       New ReplicaSet
          Pod 1
          Pod 2
          Pod 3
```

Benefits:

- Reduces application downtime.
- Gradually introduces new application versions.
- Maintains application availability when capacity and readiness permit.
- Supports controlled application updates.

### Rolling Update Configuration

```yaml
spec:
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 25%
      maxUnavailable: 25%
```

#### maxSurge

Defines how many extra Pods can be created above the desired replica count during a rolling update.

#### maxUnavailable

Defines how many Pods may be unavailable during the update.

Percentages are converted into integer Pod counts according to Kubernetes rollout rules.

## 10. Recreate Deployment Strategy

Kubernetes also supports the Recreate strategy.

Example:

```yaml
spec:
  strategy:
    type: Recreate
```

With Recreate:

1. Existing Pods are terminated.
2. New Pods are created using the updated template.

This strategy can cause application downtime during updates.

### RollingUpdate vs Recreate

| Feature | RollingUpdate | Recreate |
|---|---|---|
| Update method | Gradual replacement | Terminate old Pods, then create new ones |
| Downtime | Can minimize downtime | Usually causes downtime |
| Extra Pods | Can temporarily create extra Pods | Does not use rolling surge |
| Use case | Most stateless applications | Applications requiring old and new versions not to overlap |

## 11. Deployment Rollout Status

A rollout represents the progress of an application update.

Check rollout status:

```bash
kubectl rollout status deployment/nginx-deployment
```

This command waits for the rollout to complete or report a failure.

Check Deployment status:

```bash
kubectl get deployments
```

Inspect rollout events:

```bash
kubectl describe deployment nginx-deployment
```

## 12. Deployment Revision History

Kubernetes records Deployment revisions when the Pod template changes.

List rollout history:

```bash
kubectl rollout history deployment/nginx-deployment
```

Inspect a specific revision:

```bash
kubectl rollout history deployment/nginx-deployment --revision=2
```

Revision history helps understand previous Deployment configurations.

Important:

Changes to fields outside the Pod template do not necessarily create a new Deployment revision.

## 13. Rolling Back a Deployment

Rollback means returning to a previous Deployment revision.

### Roll Back to the Previous Revision

```bash
kubectl rollout undo deployment/nginx-deployment
```

### Roll Back to a Specific Revision

```bash
kubectl rollout undo deployment/nginx-deployment --to-revision=2
```

Verify rollback:

```bash
kubectl rollout status deployment/nginx-deployment
kubectl rollout history deployment/nginx-deployment
```

Rollback is useful when a new application version causes errors or unexpected behavior.

## 14. Pause and Resume Deployments

Kubernetes supports pausing and resuming Deployment rollouts.

### Pause a Deployment

```bash
kubectl rollout pause deployment/nginx-deployment
```

### Resume a Deployment

```bash
kubectl rollout resume deployment/nginx-deployment
```

Pausing can be useful when multiple Pod template changes need to be grouped into a single rollout.

## 15. Deployment Selectors and Pod Templates

A Deployment selector identifies the Pods managed by the Deployment.

Example:

```yaml
selector:
  matchLabels:
    app: nginx
```

The Pod template must contain matching labels:

```yaml
template:
  metadata:
    labels:
      app: nginx
```

The Pod template defines how new Pods are created.

Changing the Pod template can trigger a new Deployment rollout.

Important:

Deployment selectors are immutable after creation.

## 16. Deployment Health and Availability

Deployments depend on Pod readiness to determine whether application replicas are available.

Health probes can help Kubernetes determine container health.

### Readiness Probe

Determines whether a container is ready to receive traffic.

### Liveness Probe

Determines whether a container should be restarted.

### Startup Probe

Protects slow-starting applications while they initialize.

Example:

```yaml
containers:
  - name: nginx
    image: nginx:stable
    ports:
      - containerPort: 80

    readinessProbe:
      httpGet:
        path: /
        port: 80
      periodSeconds: 5

    livenessProbe:
      httpGet:
        path: /
        port: 80
      periodSeconds: 10
```

## 17. Deployment Resource Management

Applications should define suitable CPU and memory requests and limits.

Example:

```yaml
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

Requests help Kubernetes schedule Pods.

Limits define resource usage boundaries.

## 18. Practical Commands

### List Deployments

```bash
kubectl get deployments
```

### List Deployments with Additional Information

```bash
kubectl get deployments -o wide
```

### Inspect a Deployment

```bash
kubectl describe deployment nginx-deployment
```

### View Deployment YAML

```bash
kubectl get deployment nginx-deployment -o yaml
```

### Scale a Deployment

```bash
kubectl scale deployment nginx-deployment --replicas=3
```

### Update Container Image

```bash
kubectl set image deployment/nginx-deployment nginx=nginx:1.27
```

### Check Rollout Status

```bash
kubectl rollout status deployment/nginx-deployment
```

### View Rollout History

```bash
kubectl rollout history deployment/nginx-deployment
```

### Roll Back a Deployment

```bash
kubectl rollout undo deployment/nginx-deployment
```

### Pause a Deployment

```bash
kubectl rollout pause deployment/nginx-deployment
```

### Resume a Deployment

```bash
kubectl rollout resume deployment/nginx-deployment
```

## 19. Troubleshooting Deployments

### Deployment Does Not Become Ready

Possible causes:

- Pods are not starting.
- Containers are crashing.
- Image cannot be pulled.
- Readiness probes are failing.
- Cluster resources are insufficient.

Useful commands:

```bash
kubectl describe deployment nginx-deployment
kubectl get pods
kubectl describe pod <pod-name>
kubectl logs <pod-name>
```

### ImagePullBackOff

Possible causes:

- Incorrect image name.
- Invalid image tag.
- Registry authentication problems.
- Network connectivity issues.

Useful command:

```bash
kubectl describe pod <pod-name>
```

### CrashLoopBackOff

Possible causes:

- Application startup failure.
- Invalid configuration.
- Missing environment variables.
- Application process repeatedly exiting.

Useful commands:

```bash
kubectl logs <pod-name>
kubectl logs <pod-name> --previous
```

### Rollout Stuck

Possible causes:

- New Pods are not becoming ready.
- Insufficient cluster capacity.
- Invalid image or configuration.
- Health probes are failing.

Useful commands:

```bash
kubectl rollout status deployment/nginx-deployment
kubectl describe deployment nginx-deployment
kubectl get replicasets
kubectl get pods
```

## 20. Practical Verification Checklist

After completing the practical exercises, verify:

- [ ] Create a Deployment using YAML.
- [ ] Inspect Deployment configuration.
- [ ] Understand the Deployment, ReplicaSet, and Pod relationship.
- [ ] Scale a Deployment up and down.
- [ ] Update an application container image.
- [ ] Perform a Rolling Update.
- [ ] Understand maxSurge and maxUnavailable.
- [ ] Understand the Recreate strategy.
- [ ] Monitor rollout status.
- [ ] View Deployment revision history.
- [ ] Roll back to a previous revision.
- [ ] Pause and resume a rollout.
- [ ] Configure readiness and liveness probes.
- [ ] Configure resource requests and limits.
- [ ] Troubleshoot common Deployment failures.

## 21. Important Concepts to Remember

| Concept | Purpose |
|---|---|
| Deployment | Manages application Pods through ReplicaSets |
| ReplicaSet | Maintains the desired number of Pods |
| Pod Template | Defines the configuration of new Pods |
| Scaling | Changes the desired replica count |
| Rolling Update | Gradually replaces old Pods |
| Recreate | Replaces old Pods before creating new ones |
| Rollout | Tracks an application update |
| Revision | Records Deployment Pod template history |
| Rollback | Returns to a previous revision |
| maxSurge | Allows temporary extra Pods during an update |
| maxUnavailable | Controls allowed unavailable Pods |
| Readiness Probe | Determines whether a Pod can receive traffic |

## 22. Production Considerations

When using Deployments in production:

- Use multiple replicas for important stateless services.
- Configure readiness, liveness, and startup probes appropriately.
- Set resource requests and limits.
- Use specific image tags instead of relying on mutable `latest` tags.
- Monitor rollout progress.
- Keep sufficient Deployment revision history.
- Use rolling updates where appropriate.
- Plan rollback procedures.
- Use PodDisruptionBudgets when voluntary disruptions need availability protection.
- Avoid directly modifying ReplicaSets managed by Deployments.
- Review Deployment events and application logs during failures.

## 23. Official Documentation

- [Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)
- [ReplicaSets](https://kubernetes.io/docs/concepts/workloads/controllers/replicaset/)
- [Rolling Updates](https://kubernetes.io/docs/tutorials/kubernetes-basics/update/update-intro/)
- [Deployment Rollbacks](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/#rolling-back-a-deployment)
- [kubectl rollout](https://kubernetes.io/docs/reference/kubectl/generated/kubectl_rollout/)
- [Resource Management](https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/)

---

**Learning Outcome:** After completing this topic, you should be able to deploy and manage applications using Kubernetes Deployments, scale replicas, perform rolling updates, inspect revision history, roll back unsuccessful updates, and troubleshoot application rollout problems.
