FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY tsconfig.json ./
COPY src ./src
COPY scripts ./scripts
# El backend reutiliza formatos, contratos y reglas de los tableros.
COPY web/src/features/dashboards/shared ./web/src/features/dashboards/shared
COPY web/src/features/dashboards/admin/model ./web/src/features/dashboards/admin/model
RUN mkdir /data && chown node:node /data
USER node
EXPOSE 3000
CMD ["npm", "start"]
