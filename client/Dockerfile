FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json ./
COPY client/package.json client/package-lock.json* ./client/
RUN cd client && npm install
COPY client/ ./client/
ARG VITE_API_URL=/api
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_DEMO_MODE=false
RUN cd client && npm run build

FROM nginx:alpine
COPY --from=builder /app/client/dist /usr/share/nginx/html
COPY nginx/spa.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
