# Dockerfile — « exécution seulement » (Option A vue dans le cours, semaine 7).
# Le dossier dist/ est déjà construit et validé par le job CI, qui le transmet en artefact :
# il n'y a aucune compilation à refaire ici.
FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY dist /usr/share/nginx/html

# Exécution sans privilèges root (principe du moindre privilège, semaine 7).
RUN sed -i 's,/run/nginx.pid,/tmp/nginx.pid,' /etc/nginx/nginx.conf && \
    chown -R nginx:nginx /var/cache/nginx /var/log/nginx /etc/nginx/conf.d /usr/share/nginx/html

USER nginx

EXPOSE 8080
