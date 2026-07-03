FROM node:20-alpine as builder

WORKDIR /client

# Copier les fichiers monorepo nécessaires
COPY clients/package.json clients/yarn.lock clients/lerna.json ./

# Copier uniquement le package.json du client
COPY clients/packages/app/package.json ./packages/app/package.json

# Installer les dépendances
RUN yarn config set network-timeout 600000 -g && yarn install

# Copier le code source du client
COPY clients/packages/app ./packages/app

# Build du projet React
WORKDIR /client/packages/app
RUN yarn build

# Étape de production : utiliser Nginx pour servir l'app React
FROM nginx:alpine

COPY --from=builder /client/packages/app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
