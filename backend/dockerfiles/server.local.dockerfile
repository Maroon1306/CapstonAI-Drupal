FROM node:20.18.1-alpine

WORKDIR /server

COPY package.json yarn.lock lerna.json ./

COPY packages/linter/package.json ./packages/linter/package.json
COPY packages/server/package.json ./packages/server/package.json

RUN yarn config set network-timeout 600000 -g && yarn install --frozen-lockfile

COPY packages/linter ./packages/linter
COPY packages/server ./packages/server

EXPOSE 3000

# # On suppose que NestJS a un endpoint /health
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD curl -f http://localhost:4000/health || exit 1

CMD yarn server:develop
