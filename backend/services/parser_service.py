"""
Сервис для парсинга веб-страниц
"""
from typing import Optional, Tuple
import httpx
from bs4 import BeautifulSoup

from backend.config import settings


class ParserService:
    """Парсинг веб-страниц"""
    
    def __init__(self):
        self.timeout = settings.parser_timeout
        self.user_agent = settings.parser_user_agent
    
    async def parse_url(self, url: str) -> Tuple[Optional[str], Optional[str], Optional[str], Optional[str]]:
        """
        Парсит URL и извлекает title, h1, первый абзац
        
        Returns:
            Tuple[title, h1, first_paragraph, error]
        """
        # Добавляем протокол если его нет
        if not url.startswith(('http://', 'https://')):
            url = 'https://' + url
        
        try:
            async with httpx.AsyncClient(
                timeout=self.timeout,
                follow_redirects=True
            ) as client:
                response = await client.get(
                    url,
                    headers={"User-Agent": self.user_agent}
                )
                response.raise_for_status()
                
                html = response.text
                soup = BeautifulSoup(html, 'lxml')
                
                # Извлекаем title
                title = None
                title_tag = soup.find('title')
                if title_tag:
                    title = title_tag.get_text(strip=True)
                
                # Извлекаем h1
                h1 = None
                h1_tag = soup.find('h1')
                if h1_tag:
                    h1 = h1_tag.get_text(strip=True)
                
                # Извлекаем первый абзац
                first_paragraph = None
                
                # Пробуем найти абзац в основном контенте
                main_content = soup.find(['main', 'article']) or soup.find('body')
                if main_content:
                    # Ищем первый непустой абзац
                    for p in main_content.find_all('p'):
                        text = p.get_text(strip=True)
                        if len(text) > 50:  # Минимальная длина для значимого абзаца
                            first_paragraph = text[:500]  # Ограничиваем длину
                            break
                
                return title, h1, first_paragraph, None
                
        except httpx.TimeoutException:
            return None, None, None, "Превышено время ожидания запроса"
        except httpx.HTTPStatusError as e:
            return None, None, None, f"HTTP ошибка: {e.response.status_code}"
        except httpx.RequestError as e:
            return None, None, None, f"Ошибка запроса: {str(e)}"
        except Exception as e:
            return None, None, None, f"Неизвестная ошибка: {str(e)}"


# Глобальный экземпляр
parser_service = ParserService()