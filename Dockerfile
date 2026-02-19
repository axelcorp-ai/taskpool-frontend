FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3421
CMD ["npx", "next", "dev", "-p", "3421", "-H", "0.0.0.0"]
