# Stage 1: Build the Next.js application
FROM node:18-alpine AS builder

# Set the working directory
WORKDIR /app

# Copy package.json and package-lock.json first to cache the dependencies layer
# We use this multi-step approach to ensure dependencies are installed correctly
# inside the container, regardless of host machine state.
COPY package.json .
# NOTE: If you use 'npm ci' instead of 'npm install', it relies on package-lock.json
# and is often faster and more reliable in CI/CD environments.
RUN npm install

# Copy the rest of the application code
COPY . .

# Optional: If you are building for production later, you'd run 'npm run build' here.
# For development, we just need the node_modules installed.


# Stage 2: Development Runtime
FROM node:18-alpine

# Set the working directory
WORKDIR /app

# Copy only the necessary files from the builder stage
# This includes node_modules and the rest of the source code
COPY --from=builder /app /app

# Expose the port Next.js runs on
EXPOSE 3000

# The command is defined in docker-compose.yml: npm run dev
# The `volumes` mount in docker-compose will handle hot reloading of source code,
# and the anonymous volume mount for `/app/node_modules` in docker-compose.yml 
# prevents the host's dependencies from overwriting the container's dependencies.
# This setup ensures 'next' is found and development is smooth.
