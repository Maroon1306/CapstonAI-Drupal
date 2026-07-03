FROM node:20-alpine as builder

WORKDIR /client

# Copier les fichiers monorepo nécessaires
COPY package.json yarn.lock lerna.json ./

# Copier uniquement le package.json du client
COPY packages/app/package.json ./packages/app/package.json

# Installer les dépendances
RUN yarn config set network-timeout 600000 -g && yarn install

# Copier le code source du client
COPY packages/app ./packages/app

ARG VITE_API_URL
ENV VITE_API_URL=${VITE_API_URL}

# Build du projet React
WORKDIR /client/packages/app
RUN VITE_API_URL=${VITE_API_URL} yarn build

# Étape de production : utiliser Nginx pour servir l'app React
FROM nginx:alpine

# Modifier la conf Nginx pour écouter sur 8080
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

COPY --from=builder /client/packages/app/dist /usr/share/nginx/html

EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
