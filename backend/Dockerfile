FROM node:22

WORKDIR /backend

COPY package*.json ./

RUN npm install

COPY . .

RUN useradd -m appuser

USER appuser

EXPOSE 8080

CMD ["npm", "run", "dev-server"]