# Docker Setup with External PostgreSQL

This guide explains how to run the CyberFort REST API with an external PostgreSQL container.

## Environment Variables

The following environment variables can be configured:

| Variable | Default | Description |
|----------|---------|-------------|
| `DB_HOST` | `postgres` | PostgreSQL container name or IP address |
| `DB_PORT` | `5432` | PostgreSQL port |
| `POSTGRES_USER` | `postgres` | Database username |
| `POSTGRES_PASSWORD` | `postgres` | Database password |
| `POSTGRES_DB` | `postgres` | Database name |

## Running with Docker Run

```bash
# Build the image
docker build -t cyberfort-api .

# Run with your PostgreSQL container
docker run -d \
  --name cyberfort-api \
  -p 8000:8000 \
  -e DB_HOST=your_postgres_container \
  -e POSTGRES_PASSWORD=your_password \
  -e POSTGRES_DB=your_database \
  --network your_network \
  cyberfort-api
```

## Running with Docker Compose

1. Copy the example compose file:
```bash
cp docker-compose.example.yml docker-compose.yml
```

2. Edit `docker-compose.yml` to match your PostgreSQL setup:
   - Update `DB_HOST` to your PostgreSQL container name
   - Set the correct database credentials
   - Configure the network settings

3. Run the services:
```bash
docker-compose up -d
```

## Network Configuration

Make sure both containers are on the same Docker network:

```bash
# Create a network (if not exists)
docker network create mynetwork

# Run PostgreSQL container on the network
docker run -d \
  --name postgres-db \
  --network mynetwork \
  -e POSTGRES_PASSWORD=mypassword \
  postgres:15

# Run CyberFort API on the same network
docker run -d \
  --name cyberfort-api \
  --network mynetwork \
  -p 8000:8000 \
  -e DB_HOST=postgres-db \
  -e POSTGRES_PASSWORD=mypassword \
  cyberfort-api
```

## Migration Handling

The container automatically:
1. Waits for the database to be ready
2. Runs Alembic migrations (`alembic upgrade head`)
3. Starts the FastAPI application

If migrations fail, the container will exit with an error code.

## Logs

To view logs and migration status:
```bash
docker logs cyberfort-api
```

## Development vs Production

- **Development**: Override environment variables as needed
- **Production**: Use Docker secrets or secure environment variable management