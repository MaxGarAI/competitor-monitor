#!/usr/bin/env python3
"""
Скрипт для запуска приложения Мониторинг конкурентов
"""
import os
import sys
from pathlib import Path

# Добавляем корневую директорию в PYTHONPATH
root_dir = Path(__file__).parent
sys.path.insert(0, str(root_dir))

def check_requirements():
    """Проверка наличия необходимых зависимостей"""
    try:
        import fastapi
        import uvicorn
        import openai
        import httpx
        import bs4
        import pydantic
        import dotenv
        print("✅ Все зависимости установлены")
        return True
    except ImportError as e:
        print(f"❌ Отсутствует зависимость: {e}")
        print("Установите зависимости: pip install -r requirements.txt")
        return False

def check_env():
    """Проверка конфигурации"""
    env_file = root_dir / ".env"
    
    if not env_file.exists():
        print("⚠️  Файл .env не найден")
        print("Скопируйте .env.example в .env и настройте переменные")
        return False
    
    from dotenv import load_dotenv
    load_dotenv()
    
    openai_key = os.getenv("OPENAI_API_KEY")
    if not openai_key or openai_key == "your_openai_api_key_here":
        print("❌ OPENAI_API_KEY не настроен в .env файле")
        return False
    
    print("✅ Конфигурация корректна")
    return True

def create_directories():
    """Создание необходимых директорий"""
    directories = [
        root_dir / "frontend",
        root_dir / "backend",
        root_dir / "backend" / "models",
        root_dir / "backend" / "services"
    ]
    
    for directory in directories:
        directory.mkdir(exist_ok=True)
    
    print("✅ Директории созданы")

def main():
    """Главная функция запуска"""
    print("🚀 Запуск приложения 'Мониторинг конкурентов'")
    print("=" * 50)
    
    # Проверяем зависимости
    if not check_requirements():
        sys.exit(1)
    
    # Проверяем конфигурацию
    if not check_env():
        sys.exit(1)
    
    # Создаем директории
    create_directories()
    
    # Запускаем приложение
    print("\n🌟 Запуск сервера...")
    print("📱 Веб-интерфейс: http://localhost:8000")
    print("📚 API документация: http://localhost:8000/docs")
    print("🔄 Для остановки нажмите Ctrl+C")
    print("=" * 50)
    
    try:
        import uvicorn
        
        uvicorn.run(
            "backend.main:app",
            host="0.0.0.0",
            port=8000,
            reload=True,
            log_level="info"
        )
    except KeyboardInterrupt:
        print("\n👋 Приложение остановлено")
    except Exception as e:
        print(f"\n❌ Ошибка запуска: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()