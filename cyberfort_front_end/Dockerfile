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

# Set NODE_ENV to production to ensure production build
ENV NODE_ENV=production

# Build the application for production (skip TypeScript compilation)
RUN npx vite build

# Install serve to serve the built application
RUN npm install -g serve

# Expose port 5173
EXPOSE 5173

# Serve the built application
CMD ["serve", "-s", "dist", "-l", "5173", "-p", "5173"]
