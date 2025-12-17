# Документация API - Мониторинг конкурентов

## Обзор

Мониторинг конкурентов - это MVP ассистент для анализа конкурентной среды с поддержкой мультимодальности (текст + изображения). Система предоставляет REST API для анализа контента конкурентов и веб-интерфейс для удобного взаимодействия.

## Архитектура системы

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   OpenAI API    │
│   (HTML/JS/CSS) │◄──►│   (FastAPI)     │◄──►│   (GPT-4o-mini) │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                              │
                              ▼
                       ┌─────────────────┐
                       │   History       │
                       │   (JSON file)   │
                       └─────────────────┘
```

### Компоненты

1. **Frontend** - Современный веб-интерфейс с поддержкой drag & drop
2. **Backend** - FastAPI сервер с валидацией данных
3. **OpenAI Integration** - Интеграция с GPT-4o-mini для анализа
4. **History Service** - Локальное хранение истории запросов
5. **Parser Service** - Парсинг веб-страниц конкурентов

## API Endpoints

### Base URL
```
http://localhost:8000
```

### 1. Анализ текста конкурента

**Endpoint:** `POST /analyze_text`

**Описание:** Анализирует текстовый контент конкурента и возвращает структурированную аналитику.

**Request Body:**
```json
{
    "text": "string (min_length=10)"
}
```

**Response:**
```json
{
    "success": true,
    "analysis": {
        "strengths": ["сильная сторона 1", "сильная сторона 2"],
        "weaknesses": ["слабая сторона 1", "слабая сторона 2"],
        "unique_offers": ["уникальное предложение 1"],
        "recommendations": ["рекомендация 1", "рекомендация 2"],
        "summary": "Краткое резюме анализа"
    },
    "error": null
}
```

**Пример запроса:**
```bash
curl -X POST "http://localhost:8000/analyze_text" \
     -H "Content-Type: application/json" \
     -d '{
       "text": "Наша компания предлагает инновационные решения в области искусственного интеллекта. Мы используем передовые технологии машинного обучения для создания продуктов, которые помогают бизнесу автоматизировать процессы и повышать эффективность."
     }'
```

### 2. Анализ изображения конкурента

**Endpoint:** `POST /analyze_image`

**Описание:** Анализирует изображение (баннер, сайт, упаковка) и возвращает маркетинговые инсайты.

**Request:** `multipart/form-data`
- `file`: Изображение (JPEG, PNG, GIF, WEBP, до 10MB)

**Response:**
```json
{
    "success": true,
    "analysis": {
        "description": "Детальное описание изображения",
        "marketing_insights": ["инсайт 1", "инсайт 2"],
        "visual_style_score": 8,
        "visual_style_analysis": "Анализ визуального стиля",
        "recommendations": ["рекомендация 1", "рекомендация 2"]
    },
    "error": null
}
```

**Пример запроса:**
```bash
curl -X POST "http://localhost:8000/analyze_image" \
     -F "file=@screenshot.png"
```

### 3. Парсинг и анализ сайта

**Endpoint:** `POST /parse_demo`

**Описание:** Парсит веб-страницу конкурента, извлекает контент и анализирует его.

**Request Body:**
```json
{
    "url": "string"
}
```

**Response:**
```json
{
    "success": true,
    "data": {
        "url": "https://example.com",
        "title": "Заголовок страницы",
        "h1": "Главный заголовок",
        "first_paragraph": "Первый абзац текста",
        "analysis": {
            "strengths": ["сильная сторона 1"],
            "weaknesses": ["слабая сторона 1"],
            "unique_offers": ["уникальное предложение 1"],
            "recommendations": ["рекомендация 1"],
            "summary": "Резюме анализа"
        },
        "error": null
    },
    "error": null
}
```

**Пример запроса:**
```bash
curl -X POST "http://localhost:8000/parse_demo" \
     -H "Content-Type: application/json" \
     -d '{"url": "https://competitor-site.com"}'
```

### 4. История запросов

#### Получить историю
**Endpoint:** `GET /history`

**Response:**
```json
{
    "items": [
        {
            "id": "uuid",
            "timestamp": "2024-01-01T12:00:00",
            "request_type": "text|image|parse",
            "request_summary": "Краткое описание запроса",
            "response_summary": "Краткое описание ответа"
        }
    ],
    "total": 5
}
```

#### Очистить историю
**Endpoint:** `DELETE /history`

**Response:**
```json
{
    "success": true,
    "message": "История очищена"
}
```

### 5. Проверка здоровья сервиса

**Endpoint:** `GET /health`

**Response:**
```json
{
    "status": "healthy",
    "service": "Competitor Monitor",
    "version": "1.0.0"
}
```

## Модели данных

### CompetitorAnalysis
```python
class CompetitorAnalysis(BaseModel):
    strengths: List[str]           # Сильные стороны (3-5 пунктов)
    weaknesses: List[str]          # Слабые стороны (3-5 пунктов)
    unique_offers: List[str]       # Уникальные предложения (3-5 пунктов)
    recommendations: List[str]     # Рекомендации (3-5 пунктов)
    summary: str                   # Общее резюме
```

### ImageAnalysis
```python
class ImageAnalysis(BaseModel):
    description: str               # Описание изображения
    marketing_insights: List[str]  # Маркетинговые инсайты (3-5 пунктов)
    visual_style_score: int       # Оценка стиля (0-10)
    visual_style_analysis: str    # Анализ визуального стиля
    recommendations: List[str]     # Рекомендации (3-5 пунктов)
```

### HistoryItem
```python
class HistoryItem(BaseModel):
    id: str                       # Уникальный идентификатор
    timestamp: datetime           # Время создания
    request_type: str            # Тип запроса (text/image/parse)
    request_summary: str         # Краткое описание запроса (до 200 символов)
    response_summary: str        # Краткое описание ответа (до 500 символов)
```

## Мультимодальные функции

### Анализ текста
- **Входные данные:** Текст от 10 символов
- **Обработка:** GPT-4o-mini анализирует контент
- **Выходные данные:** Структурированный анализ с 4 категориями
- **Время обработки:** 3-10 секунд

### Анализ изображений
- **Входные данные:** Изображения JPEG/PNG/GIF/WEBP до 10MB
- **Обработка:** GPT-4o-mini с vision capabilities
- **Выходные данные:** Описание + маркетинговые инсайты + оценка стиля
- **Время обработки:** 5-15 секунд

### Парсинг сайтов
- **Входные данные:** URL сайта
- **Обработка:** BeautifulSoup извлекает контент → GPT-4o-mini анализирует
- **Выходные данные:** Извлеченный контент + анализ
- **Время обработки:** 5-20 секунд (зависит от скорости сайта)

## Обработка ошибок

### HTTP Status Codes
- `200` - Успешный запрос
- `400` - Ошибка валидации данных
- `422` - Ошибка обработки данных
- `500` - Внутренняя ошибка сервера

### Типичные ошибки

#### Анализ текста
```json
{
    "success": false,
    "analysis": null,
    "error": "Текст должен содержать минимум 10 символов"
}
```

#### Анализ изображений
```json
{
    "success": false,
    "analysis": null,
    "error": "Неподдерживаемый тип файла. Разрешены: image/jpeg, image/png, image/gif, image/webp"
}
```

#### Парсинг сайтов
```json
{
    "success": false,
    "data": null,
    "error": "HTTP ошибка: 404"
}
```

## Конфигурация

### Переменные окружения
```env
# OpenAI
OPENAI_API_KEY=sk-...                    # Обязательно
OPENAI_MODEL=gpt-4o-mini                 # Модель для текста
OPENAI_VISION_MODEL=gpt-4o-mini          # Модель для изображений

# API
API_HOST=0.0.0.0                         # Хост сервера
API_PORT=8000                            # Порт сервера

# История
HISTORY_FILE=history.json                # Файл истории
MAX_HISTORY_ITEMS=10                     # Макс. записей в истории

# Парсер
PARSER_TIMEOUT=10                        # Таймаут парсинга (сек)
PARSER_USER_AGENT=Mozilla/5.0...         # User-Agent для запросов
```

### Ограничения
- **Размер изображения:** до 10MB
- **Типы изображений:** JPEG, PNG, GIF, WEBP
- **Длина текста:** минимум 10 символов
- **История:** максимум 10 записей
- **Таймаут парсинга:** 10 секунд

## Примеры использования

### JavaScript (Frontend)
```javascript
// Анализ текста
const analyzeText = async (text) => {
    const response = await fetch('/analyze_text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
    });
    return response.json();
};

// Анализ изображения
const analyzeImage = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch('/analyze_image', {
        method: 'POST',
        body: formData
    });
    return response.json();
};
```

### Python (Client)
```python
import requests

# Анализ текста
response = requests.post(
    'http://localhost:8000/analyze_text',
    json={'text': 'Текст для анализа'}
)
result = response.json()

# Анализ изображения
with open('image.jpg', 'rb') as f:
    response = requests.post(
        'http://localhost:8000/analyze_image',
        files={'file': f}
    )
result = response.json()
```

## Производительность

### Рекомендуемые характеристики сервера
- **CPU:** 2+ ядра
- **RAM:** 4GB+
- **Диск:** 10GB+ свободного места
- **Сеть:** Стабильное подключение к интернету

### Оптимизация
- Используйте кэширование для повторных запросов
- Настройте rate limiting для API
- Мониторьте использование OpenAI API
- Регулярно очищайте историю запросов

## Безопасность

### Рекомендации
- Храните OPENAI_API_KEY в безопасности
- Используйте HTTPS в продакшене
- Настройте CORS для фронтенда
- Ограничьте размер загружаемых файлов
- Валидируйте все входные данные
- Мониторьте использование API

### Защита от злоупотреблений
- Rate limiting на уровне API
- Валидация типов файлов
- Ограничения на размер запросов
- Таймауты для внешних запросов