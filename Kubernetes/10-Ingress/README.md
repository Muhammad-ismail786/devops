# Kubernetes Ingress

## Learning Objectives

By the end of this topic, I should be able to explain and demonstrate:

- What Kubernetes Ingress is and why it is needed.
- How Ingress routes external HTTP/HTTPS traffic to Services.
- What an Ingress Controller is.
- The difference between Ingress and Ingress Controller.
- Host-based and path-based routing.
- How to configure TLS/HTTPS.
- How Ingress works with Services and Pods.
- How to configure an Ingress resource using YAML.
- How to troubleshoot Ingress-related issues.
- The role of Gateway API in modern Kubernetes networking.

## 1. What Is Kubernetes Ingress?

Ingress is a Kubernetes API resource that manages external HTTP and HTTPS access to Services inside a cluster.

It provides rules for routing incoming requests to different Services based on hostnames and URL paths.

For example, a company may run multiple applications:

- Frontend application.
- Backend API.
- Admin dashboard.

Instead of exposing every application separately, Ingress can route requests through one external entry point.

### Why Do We Need Ingress?

Without Ingress, we might expose applications using separate NodePort or LoadBalancer Services.

This can become difficult to manage when many applications are running.

Ingress helps us:

- Route HTTP and HTTPS traffic.
- Use domain names.
- Route requests based on URL paths.
- Configure TLS termination.
- Manage multiple applications through a common entry point.

## 2. How Ingress Works

Ingress defines routing rules, while an Ingress Controller implements those rules and handles actual traffic.

Example architecture:

```text
             External User
                   |
                   v
              Internet
                   |
                   v
           Ingress Controller
                   |
             Ingress Rules
              /         \
             /           \
            v             v
      Frontend Service  Backend Service
            |             |
            v             v
        Frontend Pods  Backend Pods
```

Example requests:

```text
https://example.com/
https://example.com/api
https://admin.example.com/
```

Each request can be routed to a different Kubernetes Service.

## 3. Ingress vs Ingress Controller

These two concepts are different.

| Ingress | Ingress Controller |
|---|---|
| Kubernetes API resource. | Software that implements Ingress rules. |
| Defines routing rules. | Processes incoming traffic. |
| Describes desired routing behavior. | Makes routing behavior work. |
| Does not route traffic by itself. | Watches Ingress resources and configures routing. |

Common Ingress Controllers include:

- NGINX Ingress Controller.
- Traefik.
- HAProxy Ingress.
- Cloud-provider-specific controllers.

**Important:** Creating an Ingress resource alone does not make an application accessible. A compatible Ingress Controller must be installed and running.

## 4. Creating an Ingress Resource

Example:

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: webapp-ingress
spec:
  ingressClassName: nginx
  rules:
    - host: example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: webapp-service
                port:
                  number: 80
```

Explanation:

- `apiVersion`: Kubernetes API version.
- `kind`: Defines an Ingress resource.
- `metadata.name`: Ingress resource name.
- `ingressClassName`: Identifies the Ingress Controller class.
- `host`: Domain name used for routing.
- `path`: URL path used for matching.
- `pathType`: Defines how the path is matched.
- `backend.service.name`: Destination Service.
- `backend.service.port.number`: Destination Service port.

## 5. Path-Based Routing

Path-based routing sends requests to different Services based on their URL paths.

Example:

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: application-ingress
spec:
  ingressClassName: nginx
  rules:
    - host: example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: frontend-service
                port:
                  number: 80

          - path: /api
            pathType: Prefix
            backend:
              service:
                name: backend-service
                port:
                  number: 8080
```

Routing behavior:

| Request | Destination |
|---|---|
| `example.com/` | frontend-service |
| `example.com/products` | frontend-service |
| `example.com/api` | backend-service |
| `example.com/api/users` | backend-service |

## 6. Host-Based Routing

Host-based routing sends requests to different Services based on their domain names.

Example:

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: host-ingress
spec:
  ingressClassName: nginx
  rules:
    - host: frontend.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: frontend-service
                port:
                  number: 80

    - host: api.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: backend-service
                port:
                  number: 8080
```

Routing behavior:

- `frontend.example.com` routes to the frontend.
- `api.example.com` routes to the backend.

## 7. Path Types

Kubernetes Ingress supports three path types.

| Path Type | Meaning |
|---|---|
| Exact | Matches the exact URL path. |
| Prefix | Matches a URL path based on path elements. |
| ImplementationSpecific | Matching behavior is defined by the Ingress Controller. |

Example:

```yaml
paths:
  - path: /api
    pathType: Prefix
```

This matches `/api` and paths such as `/api/users`.

## 8. TLS and HTTPS

Ingress can configure TLS termination so external HTTPS traffic is decrypted by the Ingress Controller before being forwarded to backend Services.

A TLS Secret normally contains:

- TLS certificate.
- Private key.

Example:

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: secure-ingress
spec:
  ingressClassName: nginx
  tls:
    - hosts:
        - example.com
      secretName: example-tls-secret
  rules:
    - host: example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: webapp-service
                port:
                  number: 80
```

The referenced Secret must contain the appropriate TLS certificate and private key.

Example Secret creation command:

```bash
kubectl create secret tls example-tls-secret \
  --cert=tls.crt \
  --key=tls.key
```

Never commit real private keys or certificates containing private material to a public GitHub repository.

## 9. IngressClass

IngressClass identifies which Ingress Controller should handle an Ingress resource.

Example:

```yaml
apiVersion: networking.k8s.io/v1
kind: IngressClass
metadata:
  name: nginx
spec:
  controller: k8s.io/ingress-nginx
```

An Ingress can reference this class:

```yaml
spec:
  ingressClassName: nginx
```

The class name must match an available IngressClass and its controller must be installed and configured.

## 10. Installing an Ingress Controller

An Ingress Controller must be installed before Ingress routing can work.

For Minikube, the Ingress addon can be enabled:

```bash
minikube addons enable ingress
```

Check the controller:

```bash
kubectl get pods -n ingress-nginx
```

Check available IngressClasses:

```bash
kubectl get ingressclass
```

Note: The exact installation method depends on the Kubernetes environment. Production clusters may use Helm or provider-specific installation methods.

## 11. Applying and Inspecting Ingress

Apply an Ingress manifest:

```bash
kubectl apply -f ingress.yaml
```

List Ingress resources:

```bash
kubectl get ingress
```

Describe an Ingress:

```bash
kubectl describe ingress webapp-ingress
```

Get Ingress YAML:

```bash
kubectl get ingress webapp-ingress -o yaml
```

List Ingress resources across all Namespaces:

```bash
kubectl get ingress -A
```

Check Ingress Controller logs:

```bash
kubectl logs -n ingress-nginx deployment/ingress-nginx-controller
```

The Deployment name may differ depending on the installation method.

## 12. Testing Ingress Routing

After configuring the Ingress Controller, DNS or local hostname resolution must point the requested domain to the controller's reachable IP address.

For local development, a hostname can be mapped to the appropriate IP in the local hosts file.

Example:

```text
<INGRESS-IP> example.com
```

Then test the application:

```bash
curl http://example.com
```

For HTTPS:

```bash
curl https://example.com
```

When testing with a self-signed certificate, additional certificate trust configuration may be required.

## 13. Ingress vs NodePort vs LoadBalancer

| Feature | NodePort | LoadBalancer | Ingress |
|---|---|---|---|
| External access | Yes | Yes | Through its Controller |
| HTTP routing rules | No built-in routing rules | No built-in routing rules | Yes |
| Host-based routing | No | No | Yes |
| Path-based routing | No | No | Yes |
| TLS configuration | Not provided by Service itself | Not provided by Service itself | Supported through Controller configuration |
| Typical use | Development and simple access | External Service exposure | HTTP/HTTPS application routing |

Ingress is designed primarily for HTTP and HTTPS traffic. It is not a general replacement for every kind of Service networking.

## 14. Troubleshooting

### Problem 1: Ingress Has No Address

Possible causes:

- Ingress Controller is not installed.
- Controller is not running.
- Controller has not processed the Ingress.
- Environment does not provide an external address.

Useful commands:

```bash
kubectl get ingress
kubectl get pods -A
kubectl describe ingress webapp-ingress
```

### Problem 2: Application Returns 404

Possible causes:

- Hostname does not match.
- URL path does not match.
- Incorrect path type.
- Ingress Controller has no matching route.

Useful commands:

```bash
kubectl describe ingress webapp-ingress
kubectl get ingressclass
kubectl logs -n ingress-nginx deployment/ingress-nginx-controller
```

### Problem 3: Service Returns 503

Possible causes:

- Backend Service has no ready endpoints.
- Service port is incorrect.
- Selector does not match Pod labels.
- Backend Pods are not Ready.

Useful commands:

```bash
kubectl get services
kubectl get endpointslices
kubectl get pods
kubectl describe service webapp-service
```

### Problem 4: HTTPS Is Not Working

Possible causes:

- TLS Secret does not exist.
- Certificate or private key is invalid.
- Hostname does not match the certificate.
- TLS configuration is incorrect.

Useful commands:

```bash
kubectl get secrets
kubectl describe ingress secure-ingress
```

## 15. Production Best Practices

- Use a maintained Ingress Controller.
- Configure TLS for public applications.
- Use valid certificates and renew them before expiration.
- Keep private keys out of source control.
- Use separate hostnames or paths for different applications.
- Restrict access to sensitive administrative endpoints.
- Monitor Ingress Controller health and logs.
- Configure appropriate resource requests and limits.
- Understand Controller-specific annotations before using them.
- Keep the Ingress Controller and its dependencies updated.

## 16. Gateway API

Gateway API is a newer Kubernetes API family for managing network traffic.

It provides more expressive and extensible traffic-routing capabilities than the traditional Ingress API.

Important Gateway API resources include:

- GatewayClass.
- Gateway.
- HTTPRoute.
- GRPCRoute.
- TCPRoute.

Ingress remains widely used, but Kubernetes documentation recommends considering Gateway API for new advanced routing requirements.

Gateway API requires a compatible implementation to provide its functionality.

## 17. Learning Checklist

- [ ] Understand Kubernetes Ingress.
- [ ] Understand why Ingress is needed.
- [ ] Understand Ingress vs Ingress Controller.
- [ ] Install an Ingress Controller.
- [ ] Create an Ingress resource.
- [ ] Configure path-based routing.
- [ ] Configure host-based routing.
- [ ] Understand Ingress path types.
- [ ] Understand IngressClass.
- [ ] Configure TLS/HTTPS.
- [ ] Test Ingress routing.
- [ ] Inspect Ingress Controller logs.
- [ ] Troubleshoot routing problems.
- [ ] Understand Gateway API basics.

## 18. Official Documentation

- [Ingress](https://kubernetes.io/docs/concepts/services-networking/ingress/)
- [Ingress Controllers](https://kubernetes.io/docs/concepts/services-networking/ingress-controllers/)
- [Ingress TLS](https://kubernetes.io/docs/concepts/services-networking/ingress/#tls)
- [Minikube Ingress](https://minikube.sigs.k8s.io/docs/handbook/addons/ingress/)
- [Gateway API](https://gateway-api.sigs.k8s.io/)

---

