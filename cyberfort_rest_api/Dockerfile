# Use Python 3.12 slim as the base image
FROM python:3.12-slim

# Install PostgreSQL client for database health checks
RUN apt-get update && apt-get install -y \
    postgresql-client \
    && rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /app

# Copy requirements file
COPY requirements.txt .

# Install dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of the application
COPY . .

# Copy startup script and make it executable
COPY start.sh .
RUN chmod +x start.sh

# Set default environment variables for database connection
# These can be overridden at runtime via docker run -e or docker-compose
ENV CONTAINER_ENV=docker
ENV DB_HOST=cyberfort_db
ENV DB_PORT=5432
ENV POSTGRES_USER=postgres
ENV POSTGRES_PASSWORD=postgres
ENV POSTGRES_DB=postgres

# Expose port 8000
EXPOSE 8000

# Use the startup script as the entry point
CMD ["./start.sh"]