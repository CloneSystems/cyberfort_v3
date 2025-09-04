# CyberFort Installation Guide

This guide provides two methods to install and run the CyberFort cybersecurity compliance assessment platform(GRC).

## Prerequisites

- Docker and Docker Compose installed on your system
- Git (to clone the repository)
- Minimum 8GB RAM and 4 CPU cores recommended
- At least 20GB of free disk space

## Method 1: Docker Compose (Recommended)

The easiest way to get CyberFort up and running is using Docker Compose, which orchestrates all services automatically.

### Steps:

1. **Clone the repository:**
   ```bash
   git clone https://github.com/miaritisnestor/cyberfort.git
   cd cyberfort_project
   ```

2. **Start all services:**
   ```bash
   docker-compose up -d
   ```

3. **Verify services are running:**
   ```bash
   docker-compose ps
   ```

4. **Access the application:**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:8000
   - Database: localhost:5433

### To stop the services:
```bash
docker-compose down
```

### To view logs:
```bash
docker-compose logs -f [service-name]
```

---

## Method 2: Manual Docker Build and Run

This method gives you more control over individual services and is useful for development or troubleshooting.

### Prerequisites:
```bash
docker login
```

### Step 1: Build All Docker Images

Navigate to each service directory and build the images:

**Security Scanning Services:**
```bash
# ZAP Proxy
cd zap_proxy_rest_api
docker build -t zap .
cd ..

# Nmap
cd nmap_rest_api
docker build -t nmap .
cd ..

# OSV Scanner
cd osv_scanner_rest_api
docker build -f Dockerfile.arm64 -t osv .
cd ..

# Semgrep
cd semgrep_rest_api
docker build -t semgrep .
cd ..
```

**Core Services:**
```bash
# Ollama LLM
cd ollama
docker build -t llm .
cd ..

# PostgreSQL Database
cd postgres
docker build -t cyberfort_postgres .
cd ..

# Backend API
cd cyberfort_rest_api
docker build -t cyberfort_backend .
cd ..

# Frontend
cd cyberfort_front_end
docker build -t cyberfort_frontend .
cd ..
```

### Step 2: Create Docker Network

Create a custom network for service communication:
```bash
docker network create cyberfort-network
```

### Step 3: Run All Containers

**Security Scanning Services:**
```bash
docker run -d --name zap -p 8010:8000 zap
docker run -d --name nmap -p 8011:8000 nmap
docker run -d --name osv -p 8012:8000 osv
docker run -d --name semgrep -p 8013:8000 semgrep
```

**Core Services:**
```bash
# LLM Service
docker run -d --name llm -p 11434:11434 llm

# Database
docker run —name cyberfort_db -p 5433:5432 cyberfort_postgres

# Backend API (wait for database to be ready)
sleep 10
docker run -d --name cyberfort_backend -p 8000:8000 cyberfort_backend

# Frontend
docker run -d --name cyberfort_frontend -p 5173:5173 cyberfort_frontend
```

### Step 4: Connect Services to Network

Ensure all services are connected to the network:
```bash
docker network create cyberfort-network
docker network connect cyberfort-network cyberfort_db
docker network connect cyberfort-network cyberfort_backend
```

### Step 5: Verify Installation

Check that all containers are running:
```bash
docker ps
```

### Access the Application:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000
- **Database**: localhost:5433
- **Security Services**:
  - ZAP Proxy: http://localhost:8010
  - Nmap: http://localhost:8011
  - OSV Scanner: http://localhost:8012
  - Semgrep: http://localhost:8013
- **LLM Service**: http://localhost:11434

---

## Troubleshooting

### Common Issues:

1. **Port conflicts**: Ensure the required ports are not in use by other applications
2. **Docker network issues**: Remove and recreate the network if needed:
   ```bash
   docker network rm cyberfort-network
   docker network create cyberfort-network
   ```
3. **Container startup order**: The backend depends on the database. Ensure the database is fully started before running the backend.
4. **Resource constraints**: Ensure your system has sufficient resources (RAM/CPU/Disk)

### Stopping Services (Method 2):
```bash
# Stop all containers
docker stop cyberfort_frontend cyberfort_backend cyberfort_db llm zap nmap osv semgrep

# Remove all containers
docker rm cyberfort_frontend cyberfort_backend cyberfort_db llm zap nmap osv semgrep

# Remove network
docker network rm cyberfort-network
```

### Viewing Logs:
```bash
docker logs [container-name]
# Example:
docker logs cyberfort_backend
```

---

## Default Credentials

- **Super Admin User**: 
  - Email: superadmin@clone-systems.com
  - Password: (set during initial setup)

## Service Ports Summary

| Service | Port | Description |
|---------|------|-------------|
| Frontend | 5173 | React web application |
| Backend API | 8000 | FastAPI REST service |
| Database | 5433 | PostgreSQL database |
| ZAP Proxy | 8010 | Security scanning service |
| Nmap | 8011 | Network scanning service |
| OSV Scanner | 8012 | Vulnerability scanning service |
| Semgrep | 8013 | Code analysis service |
| Ollama LLM | 11434 | AI/ML inference service |

## Next Steps

After successful installation:
1. Access the frontend at http://localhost:5173
2. Log in with the default super admin credentials
3. Configure your organization and users
4. Start creating compliance frameworks and assessments

For development setup and contribution guidelines, please refer to the main README.md file.