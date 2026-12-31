# SolarMitra — Complete Deployment & DevOps Guide

> From zero to production on Oracle Cloud (free tier, no credit card).
> Covers: Docker, Nginx, SSL, CI/CD, monitoring — everything step by step.

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Prerequisites](#2-prerequisites)
3. [Phase 1: Dockerize the Project](#3-phase-1-dockerize-the-project)
4. [Phase 2: Set Up Oracle Cloud (Free Tier)](#4-phase-2-set-up-oracle-cloud-free-tier)
5. [Phase 3: Set Up MongoDB Atlas (Free)](#5-phase-3-set-up-mongodb-atlas-free)
6. [Phase 4: Deploy to Oracle Cloud VM](#6-phase-4-deploy-to-oracle-cloud-vm)
7. [Phase 5: Domain & SSL (HTTPS)](#7-phase-5-domain--ssl-https)
8. [Phase 6: CI/CD with GitHub Actions](#8-phase-6-cicd-with-github-actions)
9. [Phase 7: Monitoring & Alerting](#9-phase-7-monitoring--alerting)
10. [Phase 8: Infrastructure as Code (Bonus)](#10-phase-8-infrastructure-as-code-bonus)
11. [Environment Variables Reference](#11-environment-variables-reference)
12. [Troubleshooting](#12-troubleshooting)
13. [Concepts Glossary](#13-concepts-glossary)

---

## 1. Architecture Overview

```
                    Internet
                       |
                       v
              +------------------+
              |   Your Domain    |
              | solarmitra.in    |
              | (Cloudflare DNS) |
              +--------+---------+
                       |
                       v
         +----------------------------+
         |   Oracle Cloud VM          |
         |   (ARM, 4 CPU, 24GB RAM)   |
         |                            |
         |  +----------------------+  |
         |  |      Nginx           |  |
         |  |  (reverse proxy +    |  |
         |  |   SSL via Certbot)   |  |
         |  |                      |  |
         |  |  /     -> React      |  |
         |  |  /api  -> Express    |  |
         |  +----------------------+  |
         |                            |
         |  +-----------+ +---------+ |
         |  | React     | | Express | |
         |  | (static)  | | :5000   | |
         |  | via Nginx | | (PM2)   | |
         |  +-----------+ +----+----+ |
         +-------------------------+--+
                                   |
                                   v
                        +----------------+
                        | MongoDB Atlas  |
                        | (Free M0, AWS) |
                        | 512 MB storage |
                        +----------------+
```

**How it works:**
1. User visits `solarmitra.in` -> DNS resolves to your Oracle VM's public IP
2. Nginx receives the request on port 443 (HTTPS)
3. If the path starts with `/api` -> Nginx proxies to Express on port 5000
4. Otherwise -> Nginx serves the React build (static HTML/JS/CSS files)
5. Express connects to MongoDB Atlas over the internet (encrypted)

---

## 2. Prerequisites

### On your local machine

```bash
# Check you have these installed
node --version    # v18.18+ required
npm --version     # 9+
git --version     # any recent version
docker --version  # Install Docker Desktop from docker.com
```

### Accounts to create (all free, no card)

| Service | URL | What for |
|---------|-----|----------|
| **Oracle Cloud** | https://cloud.oracle.com | Free VM (server) |
| **MongoDB Atlas** | https://cloud.mongodb.com | Free database |
| **GitHub** | You already have this | Code + CI/CD |
| **Cloudflare** | https://cloudflare.com | Free DNS + CDN (optional) |
| **UptimeRobot** | https://uptimerobot.com | Free uptime monitoring |

---

## 3. Phase 1: Dockerize the Project

### What is Docker?

Docker packages your app + all its dependencies into a **container** — a lightweight, portable box that runs the same way everywhere. No more "works on my machine" problems.

### 3.1 Create `server/Dockerfile`

This tells Docker how to build your Express server.

```dockerfile
# --- Stage 1: Build ---
FROM node:20-alpine AS builder
WORKDIR /app

# Copy root package.json (needed for workspace reference)
COPY package.json ./
COPY server/package.json server/package-lock.json* ./server/

# Install server dependencies
RUN cd server && npm install

# Copy source code
COPY server/ ./server/

# Build TypeScript -> JavaScript
RUN cd server && npm run build

# --- Stage 2: Run ---
FROM node:20-alpine
WORKDIR /app

# Copy only what's needed to run
COPY --from=builder /app/server/dist ./dist
COPY --from=builder /app/server/node_modules ./node_modules
COPY --from=builder /app/server/package.json ./

# Non-root user for security
RUN addgroup -g 1001 -S appgroup && \
    adduser -S appuser -u 1001 -G appgroup
USER appuser

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
  CMD wget --no-verbose --tries=1 --spider http://localhost:5000/api/health || exit 1

CMD ["node", "dist/server.js"]
```

**Concepts learned:**
- **Multi-stage build**: Build stage has dev tools (TypeScript), run stage is minimal
- **HEALTHCHECK**: Docker automatically checks if your app is alive
- **Non-root user**: Security best practice

### 3.2 Create `client/Dockerfile`

```dockerfile
# --- Stage 1: Build ---
FROM node:20-alpine AS builder
WORKDIR /app

COPY package.json ./
COPY client/package.json client/package-lock.json* ./client/

RUN cd client && npm install

COPY client/ ./client/

# Build React -> static files (HTML/JS/CSS)
ARG VITE_API_URL=/api
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_DEMO_MODE=false

RUN cd client && npm run build

# --- Stage 2: Serve ---
FROM nginx:alpine
COPY --from=builder /app/client/dist /usr/share/nginx/html
COPY nginx/spa.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
```

**Concepts learned:**
- **ARG vs ENV**: ARG is build-time variable, ENV is runtime. VITE_ vars are baked in at build time
- **Nginx serves static files**: React builds to plain HTML/JS/CSS — no Node.js needed to serve it

### 3.3 Create `nginx/spa.conf`

React is a Single Page App — all routes must return `index.html`.

```nginx
server {
    listen 80;
    root /usr/share/nginx/html;
    index index.html;

    # Serve static files directly
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # SPA fallback — any unknown route returns index.html
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### 3.4 Create `docker-compose.yml` (root of project)

Docker Compose runs multiple containers together with one command.

```yaml
version: "3.9"

services:
  server:
    build:
      context: .
      dockerfile: server/Dockerfile
    container_name: solarmitra-server
    restart: unless-stopped
    ports:
      - "5000:5000"
    env_file:
      - ./server/.env.production
    healthcheck:
      test: ["CMD", "wget", "--no-verbose", "--tries=1", "--spider", "http://localhost:5000/api/health"]
      interval: 30s
      timeout: 5s
      retries: 3

  client:
    build:
      context: .
      dockerfile: client/Dockerfile
      args:
        VITE_API_URL: /api
    container_name: solarmitra-client
    restart: unless-stopped
    ports:
      - "3000:80"
    depends_on:
      server:
        condition: service_healthy
```

**Concepts learned:**
- **restart: unless-stopped**: Container auto-restarts on crash or VM reboot
- **depends_on + condition**: Client waits until server is healthy
- **env_file**: Secrets are NOT in the Docker image — injected at runtime

### 3.5 Create `server/.env.production`

```bash
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/solarmitra
JWT_SECRET=<generate-a-64-char-random-string>
DEMO_MODE=false
CLIENT_URL=https://yourdomain.com
GROQ_API_KEY=<your-groq-key>
ADMIN_EMAIL=admin@yourdomain.com
ADMIN_PASSWORD=<strong-password>
```

> **IMPORTANT:** Add `.env.production` to `.gitignore` — NEVER commit secrets.

### 3.6 Create `.dockerignore`

```
node_modules
.git
*.md
.env
.env.*
!.env.example
dist
.DS_Store
```

### 3.7 Test locally

```bash
# Build and run everything
docker compose up --build

# Visit:
# Frontend: http://localhost:3000
# API:      http://localhost:5000/api/health

# Stop everything
docker compose down
```

---

## 4. Phase 2: Set Up Oracle Cloud (Free Tier)

### 4.1 Create an Oracle Cloud account

1. Go to https://cloud.oracle.com -> **Sign Up**
2. Choose a **Home Region** close to your users (e.g., `ap-mumbai-1` for India)
3. Some regions allow signup without a credit card — Mumbai usually does
4. Verify your email, complete the signup

### 4.2 Create a Virtual Cloud Network (VCN)

This is your private network in the cloud — like your building's internal wiring.

1. Go to **Networking -> Virtual Cloud Networks**
2. Click **Start VCN Wizard -> Create VCN with Internet Connectivity**
3. Name: `solarmitra-vcn`
4. Leave defaults -> **Create**

### 4.3 Open firewall ports

By default, everything is blocked. Allow web traffic in.

1. Go to your VCN -> **Public Subnet** -> **Default Security List**
2. Click **Add Ingress Rules** and add:

| Source CIDR | Protocol | Destination Port | Description |
|-------------|----------|-----------------|-------------|
| `0.0.0.0/0` | TCP | 80 | HTTP |
| `0.0.0.0/0` | TCP | 443 | HTTPS |
| `0.0.0.0/0` | TCP | 22 | SSH (already exists) |

**Concept: Security List** = Oracle's firewall. Controls which traffic can enter/leave. Equivalent to AWS Security Groups.

### 4.4 Create a Compute Instance (VM)

1. Go to **Compute -> Instances -> Create Instance**
2. Settings:

| Setting | Value |
|---------|-------|
| **Name** | `solarmitra-prod` |
| **Image** | Ubuntu 22.04 |
| **Shape** | VM.Standard.A1.Flex (ARM — the free one!) |
| **OCPUs** | 2 (up to 4 free) |
| **Memory** | 12 GB (up to 24 GB free) |
| **Network** | Your `solarmitra-vcn`, Public Subnet |
| **Public IP** | Assign a public IPv4 address |

3. **SSH Key**: Click "Generate a key pair" -> **Save Private Key** (download the `.key` file)
   - Save this file safely — it's your ONLY way to access the server
   - On Mac/Linux: `chmod 400 ~/Downloads/ssh-key.key`

4. Click **Create** — wait 2-3 minutes

5. Note the **Public IP Address** (e.g., `129.154.xxx.xxx`)

### 4.5 SSH into your VM

```bash
# Replace with your key path and IP
ssh -i ~/Downloads/ssh-key.key ubuntu@129.154.xxx.xxx
```

**Concept: SSH** = Secure Shell. Encrypted remote terminal access using your private key.

### 4.6 Open firewall on the OS level

Oracle has TWO firewalls: Security List (cloud) AND iptables (OS). Open both.

```bash
# On the VM:
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 80 -j ACCEPT
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 443 -j ACCEPT
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 5000 -j ACCEPT
sudo netfilter-persistent save
```

---

## 5. Phase 3: Set Up MongoDB Atlas (Free)

### 5.1 Create a cluster

1. Go to https://cloud.mongodb.com -> Sign up / Log in
2. **Create a Cluster** -> **M0 Free Tier**
3. Provider: AWS, Region: Mumbai (`ap-south-1`)
4. Cluster name: `solarmitra-cluster`

### 5.2 Create a database user

1. **Database Access -> Add New Database User**
2. Username: `solarmitra-app`
3. Password: Generate a strong one — **save it**
4. Role: `readWriteAnyDatabase`

### 5.3 Allow network access

1. **Network Access -> Add IP Address**
2. Click **Allow Access From Anywhere** (`0.0.0.0/0`)

### 5.4 Get your connection string

1. **Database -> Connect -> Drivers**
2. Copy: `mongodb+srv://solarmitra-app:<password>@solarmitra-cluster.xxxxx.mongodb.net/solarmitra?retryWrites=true&w=majority`
3. Replace `<password>` with your actual password

---

## 6. Phase 4: Deploy to Oracle Cloud VM

### 6.1 Install Docker on the VM

```bash
ssh -i ~/Downloads/ssh-key.key ubuntu@YOUR_VM_IP

# Install Docker
sudo apt update && sudo apt upgrade -y
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER
sudo apt install docker-compose-plugin -y

# Log out and back in
exit
ssh -i ~/Downloads/ssh-key.key ubuntu@YOUR_VM_IP

# Verify
docker --version
docker compose version
```

### 6.2 Clone the repo

```bash
sudo apt install git -y
git clone https://github.com/SuspiciousJudge/Solar-Mitra.git
cd Solar-Mitra
```

### 6.3 Create the production env file

```bash
nano server/.env.production
```

Paste (fill in real values):

```bash
PORT=5000
MONGO_URI=mongodb+srv://solarmitra-app:YOUR_PASSWORD@solarmitra-cluster.xxxxx.mongodb.net/solarmitra?retryWrites=true&w=majority
JWT_SECRET=paste-output-of-openssl-rand-hex-64
DEMO_MODE=false
CLIENT_URL=http://YOUR_VM_IP
GROQ_API_KEY=your-groq-key
ADMIN_EMAIL=admin@solarmitra.in
ADMIN_PASSWORD=a-very-strong-password
```

Generate a JWT secret:

```bash
openssl rand -hex 64
```

### 6.4 Install Nginx (reverse proxy)

We run Nginx on the host (not in Docker) for simpler SSL management.

```bash
sudo apt install nginx certbot python3-certbot-nginx -y
```

### 6.5 Configure Nginx

```bash
sudo nano /etc/nginx/sites-available/solarmitra
```

Paste:

```nginx
server {
    listen 80;
    server_name YOUR_VM_IP;  # Replace with domain later

    # API -> Express
    location /api/ {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # WebSocket for live inverter data
    location /ws {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }

    # Everything else -> React static files
    location / {
        root /home/ubuntu/Solar-Mitra/client/dist;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    # Cache static assets
    location /assets/ {
        root /home/ubuntu/Solar-Mitra/client/dist;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    client_max_body_size 10M;
}
```

Enable the site:

```bash
sudo ln -s /etc/nginx/sites-available/solarmitra /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx
sudo systemctl enable nginx
```

**Concepts learned:**
- **Reverse proxy**: Nginx routes traffic to the right backend
- **proxy_pass**: Forward matching requests to another port/service
- **try_files**: For SPA — if the file doesn't exist, serve index.html

### 6.6 Build and deploy

```bash
cd ~/Solar-Mitra

# Install dependencies
npm install

# Build everything
npm run build

# Install PM2 (keeps your server alive 24/7)
sudo npm install -g pm2

# Start the server with production env
cd server
cp .env.production .env
pm2 start dist/server.js --name solarmitra-api

# Make PM2 start on boot
pm2 startup
# Run the command it outputs, then:
pm2 save
```

**PM2 concepts:**
- **Process Manager**: Keeps Node.js running 24/7, auto-restarts on crash
- `pm2 logs` — view live logs
- `pm2 monit` — CPU/memory dashboard
- `pm2 restart solarmitra-api` — restart after updates

### 6.7 Verify deployment

```bash
# Check server
curl http://localhost:5000/api/health

# Check Nginx routing
curl http://YOUR_VM_IP/api/health

# Check React is served
curl -s http://YOUR_VM_IP | head -5
```

Visit `http://YOUR_VM_IP` in your browser — you should see SolarMitra!

---

## 7. Phase 5: Domain & SSL (HTTPS)

### 7.1 Get a free domain (optional)

| Provider | Free domains | Example |
|----------|-------------|---------|
| **DuckDNS** | .duckdns.org | solarmitra.duckdns.org |
| **No-IP** | .ddns.net | solarmitra.ddns.net |
| Buy a `.in` domain | ~100-200 INR/year | solarmitra.in |

### 7.2 Point DNS to your VM

If using **Cloudflare** (free DNS):
1. Add your domain to Cloudflare
2. Add an **A record**: `@` -> `YOUR_VM_IP` (proxy OFF for now)
3. Wait 5-10 minutes for DNS propagation

### 7.3 Update Nginx with your domain

```bash
sudo nano /etc/nginx/sites-available/solarmitra
```

Change `server_name YOUR_VM_IP;` to:

```nginx
server_name solarmitra.in www.solarmitra.in;
```

```bash
sudo nginx -t && sudo systemctl restart nginx
```

### 7.4 Get free SSL certificate (HTTPS)

```bash
sudo certbot --nginx -d solarmitra.in -d www.solarmitra.in
```

Certbot will:
1. Verify you own the domain
2. Get a free SSL certificate from Let's Encrypt
3. Auto-configure Nginx for HTTPS
4. Set up auto-renewal (certificates last 90 days)

**Concept: SSL/TLS** = Encrypts traffic between browser and server. The padlock icon. Required for PWA and WebSocket.

Verify auto-renewal:

```bash
sudo certbot renew --dry-run
```

### 7.5 Update environment

```bash
# In server/.env.production, change:
CLIENT_URL=https://solarmitra.in

# Restart
pm2 restart solarmitra-api
```

---

## 8. Phase 6: CI/CD with GitHub Actions

### What is CI/CD?

- **CI (Continuous Integration)**: Automatically test code when you push
- **CD (Continuous Deployment)**: Automatically deploy when tests pass

### 8.1 Add SSH key to GitHub Secrets

1. On your **local machine**, generate a deploy key:

```bash
ssh-keygen -t ed25519 -C "deploy@solarmitra" -f ~/.ssh/deploy_solarmitra
```

2. Add the **public key** to your Oracle VM:

```bash
ssh -i ~/Downloads/ssh-key.key ubuntu@YOUR_VM_IP
echo "PASTE_PUBLIC_KEY" >> ~/.ssh/authorized_keys
exit
```

3. GitHub repo -> **Settings -> Secrets and variables -> Actions -> New repository secret**:

| Secret Name | Value |
|-------------|-------|
| `SSH_PRIVATE_KEY` | Contents of `~/.ssh/deploy_solarmitra` (private key) |
| `SSH_HOST` | Your VM's public IP |
| `SSH_USER` | `ubuntu` |

### 8.2 Create `.github/workflows/deploy.yml`

```yaml
name: Deploy SolarMitra

on:
  push:
    branches: [main]
  workflow_dispatch:

jobs:
  test:
    name: Type Check
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 20

      - name: Install dependencies
        run: npm install

      - name: Type-check server
        run: npm --prefix server run typecheck

      - name: Type-check client
        run: npm --prefix client run typecheck

  deploy:
    name: Deploy to Oracle Cloud
    runs-on: ubuntu-latest
    needs: test
    if: github.ref == 'refs/heads/main'

    steps:
      - name: Deploy via SSH
        uses: appleboy/ssh-action@v1
        with:
          host: ${{ secrets.SSH_HOST }}
          username: ${{ secrets.SSH_USER }}
          key: ${{ secrets.SSH_PRIVATE_KEY }}
          script: |
            cd ~/Solar-Mitra
            git pull origin main
            npm install
            npm run build
            pm2 restart solarmitra-api
            sleep 3
            curl -f http://localhost:5000/api/health || exit 1
            echo "Deploy successful!"
```

**Now every push to main auto-deploys.**

---

## 9. Phase 7: Monitoring & Alerting

### 9.1 UptimeRobot (free, 5-minute checks)

1. https://uptimerobot.com -> Sign up
2. Add monitor: HTTP(s), URL: `https://solarmitra.in/api/health`, 5 min interval
3. Add your email for alerts

### 9.2 PM2 Monitoring (built-in)

```bash
# Live dashboard
pm2 monit

# View logs
pm2 logs solarmitra-api

# Auto-restart if memory exceeds 500MB
pm2 start server/dist/server.js --name solarmitra-api --max-memory-restart 500M
```

### 9.3 Sentry (free error tracking — optional)

1. https://sentry.io -> Sign up -> Create React project + Node.js project
2. Install SDKs and add DSN — every production error gets captured with full stack traces

---

## 10. Phase 8: Infrastructure as Code (Bonus)

### Setup Script (`scripts/setup-vm.sh`)

Run on a fresh Ubuntu VM to set up everything:

```bash
#!/bin/bash
set -e

echo "=== Updating system ==="
sudo apt update && sudo apt upgrade -y

echo "=== Installing Docker ==="
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER

echo "=== Installing tools ==="
sudo apt install -y git nginx certbot python3-certbot-nginx

echo "=== Installing Node.js 20 ==="
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2

echo "=== Cloning repo ==="
cd ~
git clone https://github.com/SuspiciousJudge/Solar-Mitra.git

echo "=== Opening firewall ==="
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 80 -j ACCEPT
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 443 -j ACCEPT
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 5000 -j ACCEPT
sudo netfilter-persistent save

echo "=== Done! Next: create server/.env.production, build, and start ==="
```

### Deploy Script (`scripts/deploy.sh`)

```bash
#!/bin/bash
set -e
cd ~/Solar-Mitra
echo "Pulling latest..."
git pull origin main
echo "Building..."
npm install && npm run build
echo "Restarting..."
pm2 restart solarmitra-api
sleep 3
curl -f http://localhost:5000/api/health && echo "Deploy OK!" || echo "FAILED!"
```

---

## 11. Environment Variables Reference

### Server (`server/.env.production`)

| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | No | Express port (default: 5000) |
| `MONGO_URI` | Yes | MongoDB Atlas connection string |
| `JWT_SECRET` | Yes | `openssl rand -hex 64` |
| `DEMO_MODE` | Yes | `false` for production |
| `CLIENT_URL` | Yes | Frontend URL for CORS |
| `GROQ_API_KEY` | No | Groq AI for solar advisor |
| `ADMIN_EMAIL` | No | Default admin login |
| `ADMIN_PASSWORD` | No | Default admin password |

### Client (build-time)

| Variable | Production Value |
|----------|-----------------|
| `VITE_API_URL` | `/api` (proxied by Nginx) |
| `VITE_DEMO_MODE` | `false` |

---

## 12. Troubleshooting

| Problem | Fix |
|---------|-----|
| Can't SSH into VM | Check Security List has port 22 open |
| Site not loading | Check BOTH Oracle firewall AND iptables |
| 502 Bad Gateway | Server not running — `pm2 status`, check logs |
| MongoDB connection refused | Allow `0.0.0.0/0` in Atlas Network Access |
| CORS errors | `CLIENT_URL` must match your domain exactly |
| SSL cert failed | DNS must resolve to VM IP — check with `dig yourdomain.com` |
| PM2 not starting on boot | Run `pm2 startup` then `pm2 save` |

### Debug commands

```bash
pm2 status                                  # What's running?
pm2 logs solarmitra-api --lines 50          # Server logs
sudo tail -f /var/log/nginx/error.log       # Nginx errors
sudo ss -tlnp | grep -E '80|443|5000'      # What's listening?
curl -v http://localhost:5000/api/health    # Test API
df -h                                       # Disk space
free -m                                     # Memory
```

---

## 13. Concepts Glossary

| Concept | What it is | Analogy |
|---------|-----------|---------|
| **VM** | Computer running inside another computer | Renting an apartment |
| **SSH** | Secure remote terminal access | A secure phone line to your server |
| **Docker** | Packages app + deps into a portable container | A shipping container for code |
| **Docker Compose** | Runs multiple containers together | A ship carrying containers |
| **Nginx** | Web server & reverse proxy | A receptionist routing visitors |
| **Reverse Proxy** | Forwards requests to the right backend | Mail sorter at a post office |
| **SSL/TLS** | Encrypts traffic (HTTPS) | Sealed envelope vs postcard |
| **DNS** | Domain names -> IP addresses | Phone book for the internet |
| **CI/CD** | Automated testing + deployment | Factory assembly line |
| **PM2** | Node.js process manager | Watchdog that restarts your app |
| **Firewall** | Controls which traffic is allowed | Security guard at the entrance |
| **VCN** | Virtual Cloud Network | Building's internal wiring |
| **Health Check** | Automated "is it alive?" ping | Pulse check for your app |
| **Environment Variable** | Config that changes per environment | Different phone numbers for home/office |
| **Let's Encrypt** | Free SSL certificate authority | Free notary verifying your identity |
| **CDN** | Caches content globally | Vending machines placed everywhere |

---

## Quick Reference

```bash
# SSH in
ssh -i ~/.ssh/deploy_solarmitra ubuntu@YOUR_VM_IP

# Deploy
cd ~/Solar-Mitra && bash scripts/deploy.sh

# Logs
pm2 logs

# Restart
pm2 restart solarmitra-api

# Status
pm2 status && curl -s localhost:5000/api/health

# SSL renew
sudo certbot renew
```
