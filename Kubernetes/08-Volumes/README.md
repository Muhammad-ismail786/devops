# Kubernetes Volumes and Persistent Storage

## Learning Objectives

By the end of this topic, I should be able to explain and demonstrate:

- Why Kubernetes Volumes are needed.
- Why container filesystems are temporary.
- How Kubernetes Volumes work.
- Different Volume types.
- EmptyDir and HostPath Volumes.
- PersistentVolumes (PV).
- PersistentVolumeClaims (PVC).
- StorageClasses and dynamic provisioning.
- How to mount storage inside containers.
- How to troubleshoot storage-related issues.

## 1. What Is a Kubernetes Volume?

A Kubernetes Volume is a storage resource that can be made available to containers inside a Pod.

Containers have their own filesystem. However, data written inside a container's writable filesystem can be lost when the container is replaced.

Volumes solve this problem by providing storage outside an individual container's writable filesystem.

A Volume is associated with a Pod and can be mounted into one or more containers in that Pod.

### Why Do We Need Volumes?

Imagine a database running inside a container:

1. The database stores customer records inside its container filesystem.
2. The container crashes.
3. Kubernetes replaces the container.
4. Data stored only in the old container's writable layer may be lost.

Using appropriate persistent storage allows the database to keep its data even when containers or Pods are recreated.

## 2. How Volumes Work

A Volume is declared in the Pod specification and mounted into a container at a specified path.

Example architecture:

```text
             Kubernetes Pod
          _____________________
         |                     |
         |     Container       |
         |                     |
         |  /app/data          |
         |       |             |
         |       | Mount       |
         |       v             |
         |   Kubernetes       |
         |     Volume         |
         |_____________________|
```

The container accesses the Volume through its mount path.

Different Volume types have different lifecycles and persistence characteristics.

## 3. Volume Types

Kubernetes supports multiple Volume types.

### 3.1 emptyDir

An emptyDir Volume is created when a Pod is assigned to a node.

It starts empty and can be shared between containers in the same Pod.

Its data survives a container restart within the same Pod, but is deleted when the Pod is removed from the node.

**When to use it:**

- Temporary application files.
- Shared storage between containers in one Pod.
- Cache data.
- Temporary processing data.

Example:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: emptydir-pod
spec:
  containers:
    - name: app
      image: nginx:stable-alpine
      volumeMounts:
        - name: shared-storage
          mountPath: /usr/share/nginx/html
  volumes:
    - name: shared-storage
      emptyDir: {}
```

### 3.2 hostPath

A hostPath Volume mounts a file or directory from the node's filesystem into a Pod.

Example:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: hostpath-pod
spec:
  containers:
    - name: app
      image: nginx:stable-alpine
      volumeMounts:
        - name: host-storage
          mountPath: /app/data
  volumes:
    - name: host-storage
      hostPath:
        path: /data/app
        type: DirectoryOrCreate
```

**When to use it:**

- Certain node-level system workloads.
- Development and testing.
- Situations where direct node filesystem access is required.

**Important:** hostPath is generally unsuitable for ordinary production application storage because it ties a Pod to a particular node's filesystem and can create security risks.

### 3.3 PersistentVolume

A PersistentVolume (PV) is a storage resource available to a Kubernetes cluster.

It represents storage provisioned by an administrator or dynamically created through a StorageClass.

A PV has its own lifecycle, independent of an individual Pod.

Example:

```yaml
apiVersion: v1
kind: PersistentVolume
metadata:
  name: local-pv
spec:
  capacity:
    storage: 1Gi
  accessModes:
    - ReadWriteOnce
  persistentVolumeReclaimPolicy: Retain
  storageClassName: manual
  hostPath:
    path: /mnt/data
```

This example uses hostPath for learning purposes. Production storage should use an appropriate storage backend.

### 3.4 PersistentVolumeClaim

A PersistentVolumeClaim (PVC) is a request for storage made by a user or application.

Instead of directly depending on the details of a storage system, a Pod can request storage through a PVC.

Example:

```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: app-pvc
spec:
  accessModes:
    - ReadWriteOnce
  storageClassName: manual
  resources:
    requests:
      storage: 1Gi
```

Kubernetes attempts to bind the PVC to a suitable PV.

### 3.5 StorageClass

A StorageClass describes a class of storage and the provisioner used to create it.

It allows Kubernetes to dynamically provision storage when a PVC requests it.

Example:

```yaml
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: example-storage
provisioner: kubernetes.io/no-provisioner
volumeBindingMode: WaitForFirstConsumer
```

This example is for static local storage workflows. It does not dynamically create storage because it uses a no-provisioner configuration.

Actual dynamic provisioning requires a compatible storage provisioner.

## 4. PV vs PVC vs StorageClass

| Resource | Purpose |
|---|---|
| PersistentVolume | Represents available storage. |
| PersistentVolumeClaim | Requests storage. |
| StorageClass | Defines how storage can be provisioned. |

### How They Work Together

```text
       Application Pod
              |
              v
       PersistentVolumeClaim
              |
              v
       PersistentVolume
              |
              v
       Storage Backend
```

With dynamic provisioning, the StorageClass helps Kubernetes create the required PersistentVolume automatically.

## 5. Access Modes

Access modes describe how a Volume can be mounted by workloads.

| Access Mode | Meaning |
|---|---|
| ReadWriteOnce (RWO) | Can be mounted as read-write by a single node at a time. |
| ReadOnlyMany (ROX) | Can be mounted read-only by many nodes. |
| ReadWriteMany (RWX) | Can be mounted read-write by many nodes. |
| ReadWriteOncePod (RWOP) | Can be mounted read-write by a single Pod. |

The exact supported modes depend on the storage driver.

Important: ReadWriteOnce means one node, not necessarily one Pod. Multiple Pods on the same node may be able to use the Volume.

## 6. Reclaim Policies

A reclaim policy determines what happens to a PersistentVolume after its PVC is deleted and the claim is released.

Common policies:

### Retain

The underlying storage is retained for manual recovery or cleanup.

### Delete

The PersistentVolume and its associated storage asset may be deleted, depending on the storage provisioner.

### Recycle

This is deprecated and should not be used for new storage configurations.

Always understand the reclaim policy before deleting PVCs in an environment containing important data.

## 7. Mounting a PVC Inside a Pod

A Pod can use a PVC through its `persistentVolumeClaim` Volume source.

Example:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: storage-pod
spec:
  containers:
    - name: app
      image: nginx:stable-alpine
      volumeMounts:
        - name: app-storage
          mountPath: /usr/share/nginx/html
  volumes:
    - name: app-storage
      persistentVolumeClaim:
        claimName: app-pvc
```

The container can now read and write files through the mounted directory, subject to storage permissions and access modes.

## 8. Storage in Stateful Applications

Databases and other stateful applications need reliable storage.

For example:

```text
          MongoDB Pod
               |
               v
         MongoDB Container
               |
               v
           /data/db
               |
               v
        PersistentVolumeClaim
               |
               v
         PersistentVolume
               |
               v
          Storage Backend
```

If a container or Pod is replaced, the application can reconnect to its persistent storage.

For applications with stable network identities and per-replica storage requirements, Kubernetes StatefulSets can be used with volumeClaimTemplates.

## 9. StatefulSet and Persistent Storage

A StatefulSet manages stateful applications that may require:

- Stable Pod identities.
- Ordered deployment and scaling.
- Stable network identities.
- Separate persistent storage for each replica.

Example:

```yaml
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: database
spec:
  serviceName: database
  replicas: 1
  selector:
    matchLabels:
      app: database
  template:
    metadata:
      labels:
        app: database
    spec:
      containers:
        - name: database
          image: mongo:6.0
          volumeMounts:
            - name: database-storage
              mountPath: /data/db
  volumeClaimTemplates:
    - metadata:
        name: database-storage
      spec:
        accessModes:
          - ReadWriteOnce
        resources:
          requests:
            storage: 1Gi
```

A StatefulSet creates a separate PVC for each Pod using its volumeClaimTemplates.

## 10. Practical Commands

### List PersistentVolumes

```bash
kubectl get pv
```

### List PersistentVolumeClaims

```bash
kubectl get pvc
```

### List StorageClasses

```bash
kubectl get storageclass
```

### Describe a PersistentVolume

```bash
kubectl describe pv <pv-name>
```

### Describe a PersistentVolumeClaim

```bash
kubectl describe pvc <pvc-name>
```

### List Pods

```bash
kubectl get pods
```

### Inspect Pod Volume Mounts

```bash
kubectl describe pod <pod-name>
```

### Get PVC YAML

```bash
kubectl get pvc <pvc-name> -o yaml
```

### Check Storage-Related Events

```bash
kubectl get events --sort-by=.metadata.creationTimestamp
```

## 11. Troubleshooting

### Problem 1: PVC Is Pending

Possible causes:

- No matching PersistentVolume exists.
- StorageClass is incorrect.
- Dynamic provisioner is unavailable.
- Requested capacity or access mode is unsupported.
- Volume binding is waiting for a suitable consumer.

Useful commands:

```bash
kubectl get pvc
kubectl describe pvc <pvc-name>
kubectl get pv
kubectl get storageclass
```

### Problem 2: Pod Cannot Mount a Volume

Possible causes:

- PVC does not exist.
- Volume name is incorrect.
- Storage backend is unavailable.
- Access mode is incompatible.
- Node cannot mount the storage.

Useful commands:

```bash
kubectl describe pod <pod-name>
kubectl get pvc
kubectl get pv
```

### Problem 3: Data Is Missing

Possible causes:

- Data was stored only in the container filesystem.
- An emptyDir Volume was used and the Pod was deleted.
- The Pod is using a different PVC.
- Storage permissions prevent access.
- The underlying storage or reclaim policy caused data loss.

Always verify the Volume type, PVC binding, mount path, and storage backend before assuming data has been preserved.

## 12. Production Best Practices

- Use persistent storage for databases and important application data.
- Prefer dynamically provisioned storage when supported and appropriate.
- Understand the storage driver's capabilities.
- Select suitable access modes.
- Review reclaim policies before deleting PVCs.
- Back up important data regularly.
- Test restoration procedures.
- Avoid hostPath for ordinary production application storage.
- Monitor storage capacity and performance.
- Use StatefulSets where stable identities and per-replica storage are required.

## 13. Learning Checklist

- [ ] Understand why Kubernetes Volumes are needed.
- [ ] Understand container filesystem limitations.
- [ ] Understand emptyDir.
- [ ] Understand hostPath.
- [ ] Understand PersistentVolumes.
- [ ] Understand PersistentVolumeClaims.
- [ ] Understand StorageClasses.
- [ ] Understand static and dynamic provisioning.
- [ ] Understand Volume access modes.
- [ ] Understand reclaim policies.
- [ ] Mount a PVC inside a Pod.
- [ ] Understand StatefulSet storage.
- [ ] Verify data persistence.
- [ ] Troubleshoot storage problems.

## 14. Official Documentation

- [Volumes](https://kubernetes.io/docs/concepts/storage/volumes/)
- [Persistent Volumes](https://kubernetes.io/docs/concepts/storage/persistent-volumes/)
- [Storage Classes](https://kubernetes.io/docs/concepts/storage/storage-classes/)
- [Persistent Volume Claims](https://kubernetes.io/docs/concepts/storage/persistent-volumes/#persistentvolumeclaims)
- [StatefulSets](https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/)

---
