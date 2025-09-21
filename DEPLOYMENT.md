# Инструкции по развертыванию

## Локальная разработка

1. **Клонируйте репозиторий**
   ```bash
   git clone <repository-url>
   cd clinic-requests-system
   ```

2. **Установите зависимости**
   ```bash
   npm run install-all
   ```

3. **Настройте переменные окружения**
   ```bash
   cd server
   cp env.example .env
   # Отредактируйте .env файл
   ```

4. **Инициализируйте базу данных**
   ```bash
   node initUser.js
   ```

5. **Запустите приложение**
   ```bash
   cd ..
   npm run dev
   ```

## Развертывание на сервере

### 1. Подготовка сервера

- Установите Node.js (версия 18 или выше)
- Установите MongoDB или используйте MongoDB Atlas
- Установите PM2 для управления процессами

### 2. Настройка переменных окружения

Создайте `.env` файл на сервере:

```bash
# MongoDB
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database-name

# JWT Secret (сгенерируйте случайную строку)
JWT_SECRET=your-super-secret-jwt-key-here

# Порт
PORT=5000
```

### 3. Сборка и запуск

```bash
# Установка зависимостей
npm run install-all

# Сборка frontend
npm run build

# Инициализация базы данных
cd server && node initUser.js

# Запуск с PM2
pm2 start server/index.js --name "clinic-api"
pm2 serve client/dist 3000 --name "clinic-frontend"
```

### 4. Настройка Nginx (опционально)

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Frontend
    location / {
        proxy_pass http://localhost:3000;
    }

    # API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 5. Настройка HTTPS (рекомендуется)

Используйте Let's Encrypt для получения SSL сертификата:

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

## Docker развертывание

### 1. Создайте Dockerfile для backend

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY server/package*.json ./
RUN npm install
COPY server/ .
EXPOSE 5000
CMD ["npm", "start"]
```

### 2. Создайте Dockerfile для frontend

```dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY client/package*.json ./
RUN npm install
COPY client/ .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### 3. Docker Compose

```yaml
version: '3.8'
services:
  mongodb:
    image: mongo:latest
    environment:
      MONGO_INITDB_ROOT_USERNAME: admin
      MONGO_INITDB_ROOT_PASSWORD: password
    ports:
      - "27017:27017"

  backend:
    build: ./server
    environment:
      MONGODB_URI: mongodb://admin:password@mongodb:27017/clinic-requests?authSource=admin
      JWT_SECRET: your-jwt-secret
    ports:
      - "5000:5000"
    depends_on:
      - mongodb

  frontend:
    build: ./client
    ports:
      - "3000:80"
    depends_on:
      - backend
```

## Мониторинг и логирование

### PM2 мониторинг

```bash
# Просмотр статуса
pm2 status

# Просмотр логов
pm2 logs

# Перезапуск
pm2 restart all

# Мониторинг в реальном времени
pm2 monit
```

### Логирование

Добавьте в `server/index.js`:

```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});
```

## Резервное копирование

### MongoDB

```bash
# Создание бэкапа
mongodump --uri="mongodb+srv://username:password@cluster.mongodb.net/database-name" --out=backup/

# Восстановление
mongorestore --uri="mongodb+srv://username:password@cluster.mongodb.net/database-name" backup/
```

### Автоматическое резервное копирование

```bash
# Добавьте в crontab
0 2 * * * /path/to/backup-script.sh
```

## Безопасность

1. **Измените все пароли по умолчанию**
2. **Используйте HTTPS**
3. **Настройте файрвол**
4. **Регулярно обновляйте зависимости**
5. **Мониторьте логи на предмет подозрительной активности**
6. **Используйте сильные JWT секреты**
7. **Ограничьте доступ к базе данных**
