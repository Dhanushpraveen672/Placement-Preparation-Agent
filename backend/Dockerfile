FROM node:20-alpine

WORKDIR /app

# Copy dependency schemas for both directories
COPY backend/package*.json ./backend/
COPY agent/package*.json ./agent/

# Install dependencies
RUN cd backend && npm install --production
RUN cd agent && npm install --production

# Copy source trees
COPY backend/ ./backend/
COPY agent/ ./agent/

EXPOSE 5000

ENV NODE_ENV=production

# Boot Express using root workspace folder mappings
CMD ["node", "backend/src/index.js"]
