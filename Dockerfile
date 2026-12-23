FROM nginx/nginx-unprivileged:1.31.8-alpine-slim

ARG PORT=8080
ENV PORT=${PORT}

COPY --chown=101:101 deploy/nginx-site.conf.template /etc/nginx/templates/default.conf.template
COPY --chown=101:101 --chmod=0555 deploy/40-invitation-config.sh /docker-entrypoint.d/40-invitation-config.sh
COPY --chown=101:101 index.html styles.css app.js invitation.js favicon.svg /usr/share/nginx/html/
COPY --chown=101:101 assets/ /usr/share/nginx/html/assets/

EXPOSE ${PORT}
STOPSIGNAL SIGQUIT

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null "http://127.0.0.1:${PORT}/" || exit 1
