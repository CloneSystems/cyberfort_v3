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

### Database Schema Relationships

**Core Entities:**
- Role has many User
- User belongs to one Role
- Organisation has many User
- User belongs to one Organisation
- Organisation has many Framework
- Framework belongs to one Organisation

**Assessment Framework:**
- AssessmentType has many Question
- Question belongs to one AssessmentType
- Framework has many FrameworkQuestion (junction table)
- Question has many FrameworkQuestion (junction table)
- FrameworkQuestion belongs to one Framework
- FrameworkQuestion belongs to one Question

**Assessment Process:**
- Framework has many Assessment
- Assessment belongs to one Framework
- User has many Assessment
- Assessment belongs to one User
- AssessmentType has many Assessment
- Assessment belongs to one AssessmentType
- Assessment has many Answer
- Answer belongs to one Assessment
- Question has many Answer
- Answer belongs to one Question

**Policy Management:**
- PolicyStatus has many Policy
- Policy belongs to one PolicyStatus
- Policy has many Answer (optional assignment)
- Answer belongs to one Policy (optional)
- Policy has many PolicyFramework (junction table)
- Framework has many PolicyFramework (junction table)
- PolicyFramework belongs to one Policy
- PolicyFramework belongs to one Framework

**Chapter and Objectives:**
- Framework has many Chapter
- Chapter belongs to one Framework
- Chapter has many Objective
- Objective belongs to one Chapter
- ComplianceStatus has many Objective (optional)
- Objective belongs to one ComplianceStatus (optional)
- Policy has many PolicyObjective (junction table)
- Objective has many PolicyObjective (junction table)
- PolicyObjective belongs to one Policy
- PolicyObjective belongs to one Objective

**Evidence and Files:**
- Answer has many Evidence
- Evidence belongs to one Answer

**Product Management:**
- ProductStatus has many Product
- Product belongs to one ProductStatus
- EconomicOperator has many Product
- Product belongs to one EconomicOperator
- ProductType has many Product
- Product belongs to one ProductType
- Criticality has many Product (optional)
- Product belongs to one Criticality (optional)
- Criticality has many CriticalityOption
- CriticalityOption belongs to one Criticality

**Risk Management:**
- ProductType has many Risk (optional)
- Risk belongs to one ProductType (optional)
- ProductType has many RiskCategory (optional)
- RiskCategory belongs to one ProductType (optional)
- RiskSeverity has many Risk (as likelihood)
- Risk belongs to one RiskSeverity (as likelihood)
- RiskSeverity has many Risk (as residual_risk)
- Risk belongs to one RiskSeverity (as residual_risk)
- RiskSeverity has many Risk (as risk_severity_id)
- Risk belongs to one RiskSeverity (as risk_severity_id)
- RiskStatus has many Risk
- Risk belongs to one RiskStatus

## Testing
Test files are present in both frontend and backend directories. Run tests using standard frameworks for each technology stack.