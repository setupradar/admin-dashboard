# Stage 1: Build
FROM node:20-alpine AS builder
WORKDIR /app

COPY package*.json ./
COPY . .
RUN npm ci
RUN npm run build

# Stage 2: Serve the built files
FROM node:20-alpine
WORKDIR /app

# Install only the static file server
RUN npm install -g serve

# Copy the build output from builder
COPY --from=builder /app/dist ./dist

EXPOSE 3000
CMD ["serve", "-s", "dist", "-l", "3000"]
