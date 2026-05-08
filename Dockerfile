# ============================================
# BACKEND NODE JS (ECS FARGATE READY)
# ============================================

FROM node:18-alpine

WORKDIR /app

# Install dependencies OS
RUN apk add --no-cache dumb-init wget

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY src ./src

# Create non-root user
RUN addgroup -S nodejs && adduser -S nodejs -G nodejs

RUN chown -R nodejs:nodejs /app
USER nodejs

# Health check (ECS-friendly)
HEALTHCHECK --interval=30s --timeout=10s --retries=3 \
CMD wget -qO- http://localhost:3000/api/health || exit 1

EXPOSE 3000

ENTRYPOINT ["dumb-init", "--"]

CMD ["node", "src/app.js"]