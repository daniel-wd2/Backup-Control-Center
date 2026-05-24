FROM node:22-alpine

WORKDIR /app

RUN apk add --no-cache openssl

ENV DATABASE_URL=postgresql://postgres:postgres@postgres:5432/backup_control_center?schema=public

COPY package*.json ./
COPY prisma ./prisma

RUN npm install

COPY tsconfig*.json ./
COPY nest-cli.json ./
COPY eslint.config.mjs ./
COPY src ./src
COPY test-data ./test-data
COPY backups ./backups

RUN npx prisma generate && npm run build

EXPOSE 3000

CMD ["sh", "-c", "npx prisma db push && npx prisma db seed && node dist/main"]
