FROM node:20.18.1-alpine

WORKDIR /server

COPY package.json yarn.lock lerna.json ./

COPY packages/linter/package.json ./packages/linter/package.json
COPY packages/server/package.json ./packages/server/package.json

RUN yarn config set network-timeout 600000 -g && yarn install

COPY packages/linter ./packages/linter
COPY packages/server ./packages/server
RUN yarn server:build

EXPOSE 8080

CMD ["yarn", "server:prod"]