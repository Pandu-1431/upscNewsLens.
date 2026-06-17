# Backend Dockerfile - Node.js + Express + PostgreSQL
# Multi-stage production build for UpscLensNews backend API

# ==================== BUILD STAGE ====================
FROM node:18-alpine AS builder

# Set working directory
WORKDIR /app/backend

# Copy package configuration files
COPY package.json package-lock.json ./

# Install dependencies with npm ci for production-grade reliability
RUN npm ci --only=production

# Copy application source code
COPY . .

# Verify build (optional - ensures all dependencies are correct)
RUN npm run lint:fix || true

# ==================== PRODUCTION STAGE ====================
FROM node:18-alpine

# Set working directory
WORKDIR /app/backend

# Copy node_modules from builder stage (optimizes image size)
COPY --from=builder /app/backend/node_modules ./node_modules

# Copy application files from builder
COPY --from=builder /app/backend . .

# Set environment to production
ENV NODE_ENV=production

# Expose backend server port
EXPOSE 5000

# Health check to verify backend is running
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:5000/api/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# Startup command - run the Express server
CMD ["node", "server.js"]
