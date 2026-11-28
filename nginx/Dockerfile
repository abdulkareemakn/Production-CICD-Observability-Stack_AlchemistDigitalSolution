# syntax=docker/dockerfile:1

FROM nginx/nginx-unprivileged:1.31.9-alpine

COPY --chown=nginx:nginx default.conf /etc/nginx/conf.d/default.conf

USER nginx

EXPOSE 8080
