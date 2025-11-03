FROM node:20-alpine

# diretório de trabalho
WORKDIR /app

# copiar apenas package.json para instalar dependências
COPY package*.json ./

RUN npm install

# copiar o restante do código
COPY . .

EXPOSE 3001

# usar o script dev do Next.js para hot reload
CMD ["npm", "run", "dev"]
