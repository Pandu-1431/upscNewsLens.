# Frontend Dockerfile - React Vite Application
# Production build for UpscLensNews frontend

# ==================== BUILD STAGE ====================
FROM node:18-alpine AS builder

# Set working directory
WORKDIR /app/frontend

# Copy package configuration files
COPY package.json package-lock.json ./

# Install dependencies for building
RUN npm ci

# Copy application source code
COPY . .

# Build production-optimized React application
RUN npm run build:frontend

# ==================== PRODUCTION STAGE ====================
FROM node:18-alpine

# Set working directory
WORKDIR /app/frontend

# Install serve to host static files
RUN npm install -g serve

# Copy built files from builder stage
COPY --from=builder /app/frontend/dist ./dist

# Set environment to production
ENV NODE_ENV=production

# Expose frontend port
EXPOSE 5173

# Health check to verify frontend is serving
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost:5173 || exit 1

# Startup command - serve the static files
CMD ["serve", "-s", "dist", "-l", "5173"]
