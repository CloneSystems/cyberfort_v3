# CyberFort Installation Guide

This guide provides two methods to install and run the CyberFort cybersecurity compliance assessment platform(GRC).

## Prerequisites

- Docker and Docker Compose installed on your system
- Git (to clone the repository)
- Minimum 8GB RAM and 4 CPU cores recommended
- At least 20GB of free disk space

#Steps:
Build images:

cd cyberfort

cd zap_proxy_rest_api
docker build -t zap .

cd..
cd nmap_rest_api
docker build -t nmap .

cd..
cd osv_scanner_rest_api
docker build -f Dockerfile.amd64 -t osv .

cd..
cd semgrep_rest_api
docker build -t semgrep .

cd..
cd ollama
docker build -t llm .

cd ..
cd postgres
docker build -f Dockerfile.defaults -t cyberfort_postgres .

cd ..
cd cyberfort_rest_api
docker build -t cyberfort_backend .

cd ..
cd cyberfort_front_end
docker build -t cyberfort_frontend .


Create Network:
docker network create cyberfort-network


Run Containers:
docker run -d --name zap --network cyberfort-network -p 8010:8000 zap
docker run -d --name nmap --network cyberfort-network -p 8011:8000 nmap
docker run -d --name osv --network cyberfort-network -p 8012:8000 osv
docker run -d --name semgrep --network cyberfort-network -p 8013:8000 semgrep
docker run -d --name llm --network cyberfort-network -p 11434:11434 llm
docker run -d --name cyberfort_db --network cyberfort-network -p 5433:5432 cyberfort_postgres 
docker run -d --name cyberfort_backend --network cyberfort-network -p 5174:8000 cyberfort_backend
docker run -d --name cyberfort_frontend -p 5173:5173 cyberfort_frontend

### Access the Application via the linux environment(not inside the docker container):
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5174
- **Database**: localhost:5433
- **Security Services**:
  - ZAP Proxy: http://localhost:8010
  - Nmap: http://localhost:8011
  - OSV Scanner: http://localhost:8012
  - Semgrep: http://localhost:8013
- **LLM Service**: http://localhost:11434

---

## Troubleshooting
to reinstall a container:
cd path_to_dockerfile
docker build -t container_name .
docker stop container_name -> stops the container
docker rm container_name -> removes the container
docker run ..... to run the container again

## Service Ports Summary

| Service | Port | Description |
|---------|------|-------------|
| Frontend | 5173 | React web application |
| Backend API | 5174 | FastAPI REST service |
| Database | 5433 | PostgreSQL database |
| ZAP Proxy | 8010 | Security scanning service |
| Nmap | 8011 | Network scanning service |
| OSV Scanner | 8012 | Vulnerability scanning service |
| Semgrep | 8013 | Code analysis service |
| Ollama LLM | 11434 | AI/ML inference service |

