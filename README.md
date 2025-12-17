# Мониторинг конкурентов - AI Ассистент

Полнофункциональное мультимодальное приложение для анализа конкурентов с поддержкой текста и изображений.

## 🚀 Возможности

### Анализ текста конкурентов
- Структурированный анализ текстового контента
- Выявление сильных и слабых сторон
- Определение уникальных предложений
- Рекомендации по улучшению стратегии

### Анализ изображений
- Анализ баннеров, скриншотов сайтов, упаковки товаров
- Оценка визуального стиля (0-10 баллов)
- Маркетинговые инсайты
- Рекомендации по дизайну

### Парсинг сайтов
- Автоматическое извлечение контента с сайтов конкурентов
- Анализ title, H1 и первого абзаца
- Комплексный анализ извлеченного контента

### История запросов
- Сохранение последних 10 запросов
- Просмотр и управление историей
- Быстрый доступ к предыдущим анализам

## 🛠 Технологии

**Backend:**
- FastAPI (Python)
- OpenAI API (GPT-4o-mini)
- Pydantic для валидации данных
- httpx для HTTP-запросов
- BeautifulSoup для парсинга HTML

**Frontend:**
- Vanilla JavaScript (ES6+)
- Modern CSS с CSS Grid/Flexbox
- Responsive дизайн
- Drag & Drop для изображений

## 📦 Установка и запуск

### 1. Клонирование репозитория
```bash
git clone <repository-url>
cd competitor-monitor
```

### 2. Установка зависимостей
```bash
pip install -r requirements.txt
```

### 3. Настройка окружения
```bash
cp .env.example .env
```

Отредактируйте файл `.env` и добавьте ваш OpenAI API ключ:
```env
OPENAI_API_KEY=your_openai_api_key_here
```

### 4. Запуск приложения
```bash
python -m backend.main
```

Приложение будет доступно по адресу: http://localhost:8000

## 📁 Структура проекта

```
competitor-monitor/
├── backend/                 # Backend приложение
│   ├── __init__.py
│   ├── main.py             # Главный файл FastAPI
│   ├── config.py           # Конфигурация
│   ├── models/             # Pydantic модели
│   │   ├── __init__.py
│   │   └── schemas.py
│   └── services/           # Бизнес-логика
│       ├── __init__.py
│       ├── openai_service.py
│       ├── parser_service.py
│       └── history_service.py
├── frontend/               # Frontend приложение
│   ├── index.html         # Главная страница
│   ├── styles.css         # Стили
│   └── app.js            # JavaScript логика
├── requirements.txt       # Python зависимости
├── .env.example          # Пример конфигурации
└── README.md            # Документация
```

## 🔧 API Endpoints

### Анализ текста
```http
POST /analyze_text
Content-Type: application/json

{
    "text": "Текст для анализа"
}
```

### Анализ изображения
```http
POST /analyze_image
Content-Type: multipart/form-data

file: <image_file>
```

### Парсинг сайта
```http
POST /parse_demo
Content-Type: application/json

{
    "url": "https://example.com"
}
```

### История запросов
```http
GET /history          # Получить историю
DELETE /history       # Очистить историю
```

### Проверка здоровья
```http
GET /health          # Статус сервиса
```

## 🎯 Использование

### Анализ текста
1. Перейдите на вкладку "Анализ текста"
2. Вставьте текст конкурента в поле ввода
3. Нажмите "Проанализировать"
4. Получите структурированный анализ

### Анализ изображений
1. Перейдите на вкладку "Анализ изображений"
2. Загрузите изображение (drag & drop или выбор файла)
3. Нажмите "Проанализировать"
4. Получите анализ визуального стиля и маркетинговые инсайты

### Парсинг сайтов
1. Перейдите на вкладку "Парсинг сайта"
2. Введите URL сайта конкурента
3. Нажмите "Парсить и анализировать"
4. Получите извлеченный контент и его анализ

## ⚙️ Конфигурация

Основные настройки в файле `.env`:

- `OPENAI_API_KEY` - API ключ OpenAI (обязательно)
- `OPENAI_MODEL` - Модель для анализа текста (по умолчанию: gpt-4o-mini)
- `OPENAI_VISION_MODEL` - Модель для анализа изображений (по умолчанию: gpt-4o-mini)
- `API_HOST` - Хост API сервера (по умолчанию: 0.0.0.0)
- `API_PORT` - Порт API сервера (по умолчанию: 8000)
- `MAX_HISTORY_ITEMS` - Максимальное количество записей в истории (по умолчанию: 10)

## 🔒 Безопасность

- Все входные данные валидируются через Pydantic
- Ограничения на размер загружаемых файлов (10MB)
- Поддержка только безопасных форматов изображений
- Таймауты для внешних HTTP-запросов

## 🚀 Развертывание

### Docker (рекомендуется)
```bash
# Создайте Dockerfile
FROM python:3.11-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .
EXPOSE 8000

CMD ["python", "-m", "backend.main"]
```

### Systemd Service
```ini
[Unit]
Description=Competitor Monitor
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/path/to/competitor-monitor
Environment=PATH=/path/to/venv/bin
ExecStart=/path/to/venv/bin/python -m backend.main
Restart=always

[Install]
WantedBy=multi-user.target
```

## 📝 Лицензия

MIT License

## 🤝 Поддержка

Если у вас есть вопросы или предложения, создайте issue в репозитории.