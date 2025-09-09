# -------------------------------------------------------
# Stage 1: Build Next.js app with Node 20
# -------------------------------------------------------
FROM node:20-alpine AS builder

# Set working directory inside container
WORKDIR /app

# Install system dependencies required for better-sqlite3
RUN apk add --no-cache python3 make g++

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy project files and build
COPY . .
RUN npm run build

# -------------------------------------------------------
# Stage 2: Run the app in production
# -------------------------------------------------------
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

# Copy built app and node_modules from builder
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./

# Expose port for Next.js
EXPOSE 3000

# Run Next.js app
CMD ["npm", "start"]
