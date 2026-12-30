# Kubernetes Monitoring and Logging

## Learning Objectives

By the end of this topic, I should be able to explain and demonstrate:

- Why Kubernetes monitoring is important.
- The difference between monitoring and logging.
- How to monitor Nodes, Pods, and Deployments.
- How to inspect CPU and memory usage.
- What Metrics Server is and how it works.
- How to use kubectl top.
- How Kubernetes application logs work.
- How to collect logs from containers.
- What Prometheus and Grafana are.
- How to monitor Kubernetes workloads using Prometheus and Grafana.
- What alerts are and why they are important.
- How to troubleshoot unhealthy Kubernetes workloads.

## 1. What Is Kubernetes Monitoring?

Kubernetes Monitoring is the process of continuously observing the health, performance, and resource usage of a Kubernetes cluster and its applications.

Monitoring helps us understand:

- Whether Nodes are healthy.
- Whether Pods are running.
- How much CPU applications are consuming.
- How much memory applications are using.
- Whether applications are responding correctly.
- Whether workloads are experiencing failures.

### Why Do We Need Monitoring?

Imagine a production application running inside Kubernetes.

One day:

- CPU usage becomes very high.
- Application response time increases.
- Pods start restarting.
- Users experience errors.

Without monitoring, it may be difficult to identify the problem.

Monitoring helps us detect issues, investigate their causes, and maintain application reliability.

## 2. Monitoring vs Logging

Monitoring and Logging are related but different concepts.

| Monitoring | Logging |
|---|---|
| Observes system health and performance. | Records events and application messages. |
| Uses metrics. | Uses log messages. |
| Shows CPU, memory, latency, and errors. | Shows application output and error details. |
| Helps detect abnormal behavior. | Helps investigate what happened. |

Example:

**Monitoring:**

```text
CPU Usage: 90%
Memory Usage: 85%
Pod Restarts: 5
```

**Logging:**

```text
2026-12-31 10:00:00 ERROR Database connection failed
2026-12-31 10:00:05 INFO Retrying database connection
```

Both are important for troubleshooting production systems.

## 3. Kubernetes Monitoring Architecture

A Kubernetes monitoring system may contain several components.

```text
              Kubernetes Cluster
                      |
          -------------------------
          |           |           |
          v           v           v
         Node        Node        Node
          |           |           |
          v           v           v
         Pods        Pods        Pods
          |           |           |
          -------------------------
                      |
                      v
              Metrics Collection
                      |
                      v
                  Prometheus
                      |
                      v
                   Grafana
                      |
                      v
                 Dashboards
```

This is a common monitoring architecture, although actual production setups can contain additional components.

## 4. Important Monitoring Components

### 4.1 Metrics Server

Metrics Server collects resource usage metrics from Kubernetes Nodes and Pods.

It provides resource metrics through the Kubernetes Metrics API.

It allows us to use commands such as:

```bash
kubectl top nodes
kubectl top pods
```

Metrics Server is useful for resource usage monitoring and Horizontal Pod Autoscaling.

It is not a complete historical monitoring or long-term metrics storage solution.

### 4.2 Prometheus

Prometheus is an open-source monitoring and alerting system.

It collects and stores metrics as time-series data.

It can monitor:

- CPU usage.
- Memory usage.
- Request rates.
- Application errors.
- Network activity.
- Kubernetes cluster health.

Prometheus uses PromQL, a query language for selecting and analyzing metrics.

### 4.3 Grafana

Grafana is a visualization and dashboard platform.

It can connect to Prometheus and display metrics through dashboards.

For example, a Grafana dashboard can show:

- Node CPU usage.
- Pod memory usage.
- Cluster resource consumption.
- Application request rates.
- Error rates.

### 4.4 kube-state-metrics

kube-state-metrics generates metrics about the state of Kubernetes objects.

It provides information about:

- Deployments.
- Pods.
- Nodes.
- ReplicaSets.
- Jobs.
- PersistentVolumeClaims.

It helps Prometheus understand the current state of Kubernetes resources.

### 4.5 Node Exporter

Node Exporter collects hardware and operating system metrics from Linux machines.

Examples:

- CPU statistics.
- Memory usage.
- Disk space.
- Filesystem statistics.
- Network statistics.

It is commonly used with Prometheus to monitor Kubernetes nodes.

## 5. Understanding Metrics

Metrics are numerical measurements that describe system behavior.

Common Kubernetes metrics include:

| Metric | Meaning |
|---|---|
| CPU Usage | Processing resources consumed by workloads. |
| Memory Usage | Memory currently used by workloads. |
| Pod Restarts | Number of container restarts. |
| Network Traffic | Data transferred through the network. |
| Request Rate | Number of application requests over time. |
| Error Rate | Percentage or number of failed requests. |
| Latency | Time taken to process requests. |

Metrics help identify performance problems before they become serious failures.

## 6. Checking Cluster Resources

Kubernetes provides commands for inspecting resource usage and workload health.

### View Nodes

```bash
kubectl get nodes
```

### View Node Details

```bash
kubectl describe nodes
```

### View Pods

```bash
kubectl get pods -A
```

### View Deployments

```bash
kubectl get deployments -A
```

### View Resource Usage of Nodes

```bash
kubectl top nodes
```

### View Resource Usage of Pods

```bash
kubectl top pods
```

### View Pod Usage in All Namespaces

```bash
kubectl top pods -A
```

### View Containers Individually

```bash
kubectl top pods --containers
```

Note: `kubectl top` requires a working Metrics API, commonly provided by Metrics Server.

## 7. Understanding Metrics Server

Metrics Server collects resource usage information from Kubelets and exposes it through the Kubernetes Metrics API.

Architecture:

```text
              Kubernetes Nodes
                     |
                     v
                  Kubelet
                     |
                     v
               Metrics Server
                     |
                     v
              Kubernetes Metrics API
                     |
                     v
                  kubectl top
```

### Check Metrics API

```bash
kubectl get apiservices
```

Look for:

```text
v1beta1.metrics.k8s.io
```

### Check Metrics Server

```bash
kubectl get deployment metrics-server -n kube-system
```

### Inspect Metrics Server Logs

```bash
kubectl logs deployment/metrics-server -n kube-system
```

The exact installation and configuration depend on the Kubernetes environment.

## 8. Kubernetes Logging

Logging is the process of recording application and system events.

Kubernetes normally captures the standard output and standard error streams of containers.

Applications should write their logs to:

- STDOUT.
- STDERR.

The container runtime and Kubernetes logging infrastructure make these logs available through Kubernetes tools.

### View Pod Logs

```bash
kubectl logs <pod-name>
```

### View Logs from a Specific Container

```bash
kubectl logs <pod-name> -c <container-name>
```

### Follow Logs in Real Time

```bash
kubectl logs -f <pod-name>
```

### View Previous Container Logs

```bash
kubectl logs <pod-name> --previous
```

This is useful when a container has restarted and we need to inspect the previous instance's logs.

### View Logs with Timestamps

```bash
kubectl logs <pod-name> --timestamps
```

### View Logs from a Deployment

```bash
kubectl logs deployment/<deployment-name>
```

## 9. Centralized Logging

In a cluster with many Pods and Nodes, checking logs manually becomes difficult.

Centralized logging collects logs from different workloads and stores them in a common system.

Common logging tools include:

- Fluent Bit.
- Fluentd.
- Elasticsearch.
- OpenSearch.
- Loki.
- Grafana.

Example architecture:

```text
             Kubernetes Cluster
                     |
          -----------------------
          |          |          |
          v          v          v
        Node 1     Node 2     Node 3
          |          |          |
          v          v          v
         Pods       Pods       Pods
          |          |          |
          -----------------------
                     |
                     v
             Log Collection Agent
                     |
                     v
              Central Log Storage
                     |
                     v
              Logging Dashboard
```

Centralized logging makes it easier to search, filter, and investigate logs across the entire cluster.

## 10. Prometheus and Grafana Architecture

Prometheus and Grafana are commonly used together.

```text
              Kubernetes Cluster
                      |
          --------------------------
          |            |           |
          v            v           v
       Kubelet    kube-state-   Node Exporter
                    metrics
          |            |           |
          --------------------------
                      |
                      v
                  Prometheus
                      |
                      v
                    Grafana
                      |
                      v
                  Dashboards
```

Prometheus collects and stores metrics.

Grafana queries Prometheus and visualizes those metrics through dashboards.

## 11. PromQL Basics

PromQL is the query language used by Prometheus.

It allows us to select, filter, and calculate metrics.

Examples:

### Select a Metric

```promql
up
```

Shows whether monitored targets are available.

### CPU Usage

```promql
rate(container_cpu_usage_seconds_total[5m])
```

Calculates the average CPU usage rate over a five-minute window for matching time series.

### Memory Usage

```promql
container_memory_working_set_bytes
```

Returns container memory working-set measurements where the metric is available.

### HTTP Request Rate

```promql
rate(http_requests_total[5m])
```

Calculates the average request rate over five minutes.

Actual metric availability and labels depend on the exporters and monitoring configuration.

## 12. Kubernetes Alerts

Alerting helps notify engineers when important conditions occur.

Examples:

- Node becomes unavailable.
- Pod repeatedly restarts.
- CPU usage becomes too high.
- Memory usage approaches its limit.
- Application error rate increases.
- PersistentVolume runs out of capacity.

Prometheus commonly uses Alertmanager to manage and route alerts.

Example alert rule:

```yaml
groups:
  - name: kubernetes-alerts
    rules:
      - alert: HighCPUUsage
        expr: 100 - (avg by (instance) (rate(node_cpu_seconds_total{mode="idle"}[5m])) * 100) > 80
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: High CPU usage detected
          description: CPU usage has remained above 80% for 5 minutes.
```

This is an illustrative rule. Its exact metric availability depends on the Node Exporter configuration.

## 13. Health Checks and Monitoring

Kubernetes provides probes to check application health.

These probes are important for monitoring application behavior and managing container lifecycle.

### Liveness Probe

Checks whether a container is still alive.

If the liveness probe repeatedly fails, Kubernetes may restart the container.

### Readiness Probe

Checks whether a container is ready to receive traffic.

If readiness fails, the Pod is removed from the Service's ready endpoints.

### Startup Probe

Allows slow-starting applications time to initialize before liveness and readiness checks take effect.

Example:

```yaml
livenessProbe:
  httpGet:
    path: /health
    port: 8080
  initialDelaySeconds: 10
  periodSeconds: 10

readinessProbe:
  httpGet:
    path: /ready
    port: 8080
  initialDelaySeconds: 5
  periodSeconds: 5
```

These probes help Kubernetes react to application health conditions.

## 14. Monitoring Best Practices

- Monitor Nodes, Pods, and application workloads.
- Track CPU and memory usage.
- Monitor Pod restarts and failures.
- Collect application logs using STDOUT and STDERR.
- Use centralized logging for larger clusters.
- Set useful alerts for critical conditions.
- Monitor persistent storage capacity.
- Monitor application latency and error rates.
- Keep monitoring components updated.
- Protect monitoring dashboards and endpoints.
- Define appropriate retention and storage policies.
- Test alerting and recovery procedures.

## 15. Troubleshooting

### Problem 1: kubectl top Does Not Work

Possible causes:

- Metrics Server is not installed.
- Metrics Server is not running.
- Metrics API is unavailable.
- Metrics collection has not started successfully.

Useful commands:

```bash
kubectl get pods -n kube-system
kubectl get apiservices
kubectl logs deployment/metrics-server -n kube-system
```

### Problem 2: Pod Logs Are Empty

Possible causes:

- Application does not write to STDOUT or STDERR.
- Wrong Pod or container name.
- Application has not generated logs.
- Container has already exited.

Useful commands:

```bash
kubectl get pods
kubectl logs <pod-name>
kubectl describe pod <pod-name>
```

### Problem 3: Pod Keeps Restarting

Possible causes:

- Application crashes.
- Out-of-memory termination.
- Failed liveness probe.
- Incorrect application configuration.
- Missing dependencies.

Useful commands:

```bash
kubectl get pods
kubectl describe pod <pod-name>
kubectl logs <pod-name> --previous
```

### Problem 4: Grafana Dashboard Shows No Data

Possible causes:

- Prometheus data source is incorrect.
- Prometheus is not collecting metrics.
- Exporters are unavailable.
- Dashboard queries use incorrect metric names or labels.

Useful commands:

```bash
kubectl get pods -A
kubectl get services -A
kubectl get endpointslices -A
```

## 16. Learning Checklist

- [ ] Understand Kubernetes Monitoring.
- [ ] Understand Monitoring vs Logging.
- [ ] Understand Metrics Server.
- [ ] Understand Prometheus.
- [ ] Understand Grafana.
- [ ] Understand kube-state-metrics.
- [ ] Understand Node Exporter.
- [ ] Check Node and Pod resource usage.
- [ ] Use kubectl top.
- [ ] Inspect Kubernetes application logs.
- [ ] Understand centralized logging.
- [ ] Understand PromQL basics.
- [ ] Understand Alertmanager and alert rules.
- [ ] Understand Kubernetes health probes.
- [ ] Troubleshoot monitoring and logging problems.

## 17. Official Documentation

- [Kubernetes Monitoring](https://kubernetes.io/docs/concepts/cluster-administration/monitoring/)
- [Metrics Server](https://github.com/kubernetes-sigs/metrics-server)
- [Prometheus Documentation](https://prometheus.io/docs/introduction/overview/)
- [Grafana Documentation](https://grafana.com/docs/)
- [kube-state-metrics](https://github.com/kubernetes/kube-state-metrics)
- [Node Exporter](https://github.com/prometheus/node_exporter)
- [Kubernetes Logging](https://kubernetes.io/docs/concepts/cluster-administration/logging/)
- [Kubernetes Probes](https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/)

---


