# API Документация

## Базовый URL
```
http://localhost:5000/api
```

## Аутентификация

### POST /auth/login
Вход в систему для операторов.

**Запрос:**
```json
{
  "email": "operator@clinic.com",
  "password": "operator123"
}
```

**Ответ (успех):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "64f8a1b2c3d4e5f6a7b8c9d0",
    "email": "operator@clinic.com",
    "role": "operator"
  }
}
```

**Ответ (ошибка):**
```json
{
  "message": "Неверные учетные данные"
}
```

### GET /auth/verify
Проверка токена авторизации.

**Заголовки:**
```
Authorization: Bearer <token>
```

**Ответ:**
```json
{
  "user": {
    "id": "64f8a1b2c3d4e5f6a7b8c9d0",
    "email": "operator@clinic.com",
    "role": "operator"
  }
}
```

## Заявки

### POST /requests
Создание новой заявки (публичный endpoint).

**Запрос:**
```json
{
  "fullName": "Иванов Иван Иванович",
  "phone": "+7 (999) 123-45-67",
  "problem": "Болит голова уже неделю"
}
```

**Ответ (успех):**
```json
{
  "message": "Заявка успешно отправлена",
  "request": {
    "id": "64f8a1b2c3d4e5f6a7b8c9d1",
    "fullName": "Иванов Иван Иванович",
    "phone": "+7 (999) 123-45-67",
    "problem": "Болит голова уже неделю",
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

### GET /requests
Получение списка заявок (требует авторизации).

**Заголовки:**
```
Authorization: Bearer <token>
```

**Параметры запроса:**
- `page` (number) - номер страницы (по умолчанию 1)
- `limit` (number) - количество записей на странице (по умолчанию 10)
- `search` (string) - поисковый запрос
- `sortBy` (string) - поле для сортировки (createdAt, fullName, status)
- `sortOrder` (string) - порядок сортировки (asc, desc)

**Пример запроса:**
```
GET /requests?page=1&limit=10&search=Иванов&sortBy=createdAt&sortOrder=desc
```

**Ответ:**
```json
{
  "requests": [
    {
      "_id": "64f8a1b2c3d4e5f6a7b8c9d1",
      "fullName": "Иванов Иван Иванович",
      "phone": "+7 (999) 123-45-67",
      "problem": "Болит голова уже неделю",
      "status": "new",
      "notes": "",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalItems": 47,
    "itemsPerPage": 10
  }
}
```

### PATCH /requests/:id/status
Обновление статуса заявки (требует авторизации).

**Заголовки:**
```
Authorization: Bearer <token>
```

**Запрос:**
```json
{
  "status": "in_progress",
  "notes": "Связались с пациентом, записали на завтра"
}
```

**Возможные статусы:**
- `new` - Новая
- `in_progress` - В работе
- `completed` - Завершена

**Ответ:**
```json
{
  "message": "Статус заявки обновлен",
  "request": {
    "_id": "64f8a1b2c3d4e5f6a7b8c9d1",
    "fullName": "Иванов Иван Иванович",
    "phone": "+7 (999) 123-45-67",
    "problem": "Болит голова уже неделю",
    "status": "in_progress",
    "notes": "Связались с пациентом, записали на завтра",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T11:15:00.000Z"
  }
}
```

### GET /requests/:id
Получение заявки по ID (требует авторизации).

**Заголовки:**
```
Authorization: Bearer <token>
```

**Ответ:**
```json
{
  "_id": "64f8a1b2c3d4e5f6a7b8c9d1",
  "fullName": "Иванов Иван Иванович",
  "phone": "+7 (999) 123-45-67",
  "problem": "Болит голова уже неделю",
  "status": "new",
  "notes": "",
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z"
}
```

## Коды ошибок

- `400` - Неверный запрос (ошибки валидации)
- `401` - Не авторизован
- `404` - Ресурс не найден
- `500` - Внутренняя ошибка сервера

## Примеры использования с curl

### Создание заявки
```bash
curl -X POST http://localhost:5000/api/requests \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Петров Петр Петрович",
    "phone": "+7 (888) 555-44-33",
    "problem": "Температура 38 градусов"
  }'
```

### Вход в систему
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "operator@clinic.com",
    "password": "operator123"
  }'
```

### Получение заявок
```bash
curl -X GET "http://localhost:5000/api/requests?page=1&limit=5" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Обновление статуса заявки
```bash
curl -X PATCH http://localhost:5000/api/requests/64f8a1b2c3d4e5f6a7b8c9d1/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "status": "completed",
    "notes": "Пациент записан на прием"
  }'
```
