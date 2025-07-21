# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

CyberFort is a cybersecurity compliance assessment platform with a microservices architecture. It includes a React frontend, FastAPI backend, and multiple security scanning services (Nmap, ZAP Proxy, Semgrep, OSV Scanner) orchestrated with Docker Compose.

## Architecture

### Core Components
- **Frontend**: React + TypeScript + Vite + Ant Design, using Zustand for state management and Wouter for routing
- **Backend**: FastAPI with SQLAlchemy ORM, PostgreSQL database
- **Security Services**: Containerized microservices for vulnerability scanning
- **LLM Integration**: Ollama with Mistral 7B model for AI-powered analysis

### Directory Structure
- `cyberfort_front_end/` - React frontend application
- `cyberfort_rest_api/` - FastAPI backend with MVC architecture
- `nmap_rest_api/`, `zap_proxy_rest_api/`, `semgrep_rest_api/`, `osv_scanner_rest_api/` - Security scanning microservices
- `ollama/` - LLM service container
- `postgres/` - Database initialization scripts

### Backend Architecture
The FastAPI backend follows MVC pattern:
- `models/` - SQLAlchemy database models
- `repositories/` - Data access layer
- `routers/` - API controllers/endpoints  
- `services/` - Business logic layer
- `seeds/` - Database seeding utilities
- `dtos/` - Pydantic schemas for request/response validation

### Frontend Architecture  
React application with:
- `pages/` - Route components for different screens
- `components/` - Reusable UI components
- `store/` - Zustand stores for state management
- `constants/` - API URLs and grid column definitions
- `utils/` - PDF generation utilities

## Development Commands

### Frontend Development
```bash
cd cyberfort_front_end
npm install          # Install dependencies
npm run dev          # Start development server (port 5173)
npm run build        # Build for production
npm run lint         # Run ESLint
npm run preview      # Preview production build
```

### Backend Development
```bash
cd cyberfort_rest_api
pip install -r requirements.txt    # Install dependencies
uvicorn app.main:app --reload      # Start development server (port 8000)
```

### Docker Development
```bash
docker-compose up -d               # Start all services
docker-compose down                # Stop all services
docker-compose logs [service]      # View service logs
```

## Service Ports
- Frontend: 5173
- Backend API: 8000  
- Database: 5433 (mapped from 5432)
- ZAP Proxy: 8010
- Nmap: 8011
- OSV Scanner: 8012
- Semgrep: 8013
- Ollama LLM: 11434

## Key Features
- User authentication and role-based access control
- Framework-based compliance assessments
- Risk and policy management
- Product registration and tracking
- Security scanning integration (OWASP ZAP, Nmap, Semgrep, OSV)
- PDF export functionality
- AI-powered analysis with Ollama/Mistral

## Database
PostgreSQL with UUID primary keys, role-based user system, and comprehensive audit trailing. Database automatically seeds on startup with default roles, organizations, and lookup data.

## Testing
Test files are present in both frontend and backend directories. Run tests using standard frameworks for each technology stack.