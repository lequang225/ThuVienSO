FROM node:22-slim

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY src ./src

# Tạo thư mục lưu PDF & ảnh bìa, gán quyền cho user node (UID/GID 1000)
RUN mkdir -p /app/uploads/docs /app/uploads/covers && chown -R node:node /app

ENV NODE_ENV=production \
    PORT=4000 \
    STORAGE_DIR=/app/uploads

USER node
EXPOSE 4000

CMD ["node", "src/server.js"]
