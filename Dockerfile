FROM artifactory.prod.hulu.com/docker-remote/library/node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm install -g npm@11 && npm ci

COPY . .
RUN npm run format:check
RUN npm run lint
RUN npm run build_dev


FROM artifactory.prod.hulu.com/docker-remote/library/nginx:alpine

RUN apk add --no-cache gettext

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf.template /etc/nginx/conf.d/default.conf

# index.html carries ${SITE_*} placeholders that the entrypoint fills in at startup.
RUN mv /usr/share/nginx/html/index.html /usr/share/nginx/html/index.html.template

COPY docker-entrypoint.sh /docker-entrypoint.sh
RUN chmod +x /docker-entrypoint.sh

EXPOSE 80
ENTRYPOINT ["/docker-entrypoint.sh"]
