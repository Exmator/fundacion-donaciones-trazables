FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG VITE_FOUNDATION_PUBLIC_KEY
ARG VITE_HORIZON_URL
ENV VITE_FOUNDATION_PUBLIC_KEY=$VITE_FOUNDATION_PUBLIC_KEY
ENV VITE_HORIZON_URL=$VITE_HORIZON_URL
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
