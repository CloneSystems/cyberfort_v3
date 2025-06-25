# Use Node.js as the base image
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package.json and package-lock.json
COPY package.json package-lock.json ./

# Install dependencies
RUN npm ci

# Copy the rest of the application code
COPY . .

# Build the application and ignore errors
RUN npm run build || true

# Expose the port the app will run on
EXPOSE 5173

# Command to run the application - bind to all interfaces
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
