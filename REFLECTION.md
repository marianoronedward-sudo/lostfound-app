# Cloud & PaaS Reflection

**Project:** Campus Lost & Found (Node.js/Express on Render + MongoDB Atlas)

## Why PaaS (Render) instead of IaaS (managing virtual machines)?

I chose Render, a Platform as a Service, over renting a virtual machine from an IaaS provider such as AWS EC2. The deciding factor is the **Shared Responsibility Model**: it divides who must secure and maintain each layer of the stack.

With **IaaS**, the provider only looks after the physical data center, hardware, and virtualization layer. I would be responsible for the guest operating system, security patches, firewall rules, installing and updating Node.js, a reverse proxy, TLS certificates, process restarts, and scaling. For a small app, most of my effort would go into server administration rather than the application itself, and every missed patch or open port would be my security risk.

With **PaaS**, Render also takes over the operating system, runtime patching, networking, HTTPS certificates, build pipeline, and process management. My responsibilities shrink to the top of the stack: the application code, the data I store, and secrets such as the database connection string (kept as an environment variable, never committed to GitHub). The same applies to MongoDB Atlas, a managed database: Atlas handles hosting, backups, and engine updates, while I control database users, network access, and the data.

| Layer | IaaS (VM) | PaaS (Render + Atlas) |
|---|---|---|
| Physical data center, hardware | Provider | Provider |
| Virtualization | Provider | Provider |
| Operating system and patches | **Me** | Provider |
| Runtime (Node.js), web server, TLS | **Me** | Provider |
| Build and deploy pipeline | **Me** | Provider (auto-deploy from GitHub) |
| Application code | **Me** | **Me** |
| Data, secrets, access control | **Me** | **Me** |

**Advantages for this project:** faster deployment (push to GitHub and Render builds automatically), a smaller attack surface I must manage, a free tier suited to a student project, and a public `.onrender.com` HTTPS URL with no server setup. **Trade-offs:** less control over the OS and infrastructure, some vendor lock-in, and free-tier services spin down when idle, causing a slow first request. For a simple web app that needs no custom OS configuration, these trade-offs are acceptable.

## System Diagram

See `system-diagram.svg` (or the Mermaid version below):

```mermaid
flowchart LR
  A[Client: Web Browser] -- HTTPS requests --> B[Render Web Service<br/>Node.js + Express<br/>your-app.onrender.com]
  B -- Mongoose over TLS --> C[(MongoDB Atlas<br/>Managed Cloud Database)]
  C -- documents --> B
  B -- JSON / HTML --> A
  D[GitHub Repository] -- auto build and deploy --> B
```
