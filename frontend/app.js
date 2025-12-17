/**
 * Competitor Monitor - Frontend Application
 * Мониторинг конкурентов - MVP ассистент
 */

// === State ===
const state = {
    currentTab: 'text',
    selectedImage: null,
    isLoading: false
};

// === DOM Elements ===
const elements = {
    // Navigation
    navButtons: document.querySelectorAll('.nav-btn'),
    tabContents: document.querySelectorAll('.tab-content'),
    
    // Text analysis
    competitorText: document.getElementById('competitor-text'),
    analyzeTextBtn: document.getElementById('analyze-text-btn'),
    
    // Image analysis
    uploadZone: document.getElementById('upload-zone'),
    imageInput: document.getElementById('image-input'),
    previewContainer: document.getElementById('preview-container'),
    imagePreview: document.getElementById('image-preview'),
    removeImageBtn: document.getElementById('remove-image'),
    analyzeImageBtn: document.getElementById('analyze-image-btn'),
    
    // Parse demo
    urlInput: document.getElementById('url-input'),
    parseBtn: document.getElementById('parse-btn'),
    
    // History
    historyList: document.getElementById('history-list'),
    clearHistoryBtn: document.getElementById('clear-history-btn'),
    
    // Results
    resultsSection: document.getElementById('results-section'),
    resultsContent: document.getElementById('results-content'),
    closeResultsBtn: document.getElementById('close-results'),
    
    // Loading
    loadingOverlay: document.getElementById('loading-overlay')
};

// === API Functions ===
const api = {
    baseUrl: window.location.origin,
    
    async analyzeText(text) {
        const response = await fetch(`${this.baseUrl}/analyze_text`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text })
        });
        return response.json();
    },
    
    async analyzeImage(file) {
        const formData = new FormData();
        formData.append('file', file);
        
        const response = await fetch(`${this.baseUrl}/analyze_image`, {
            method: 'POST',
            body: formData
        });
        return response.json();
    },
    
    async parseDemo(url) {
        const response = await fetch(`${this.baseUrl}/parse_demo`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url })
        });
        return response.json();
    },
    
    async getHistory() {
        const response = await fetch(`${this.baseUrl}/history`);
        return response.json();
    },
    
    async clearHistory() {
        const response = await fetch(`${this.baseUrl}/history`, {
            method: 'DELETE'
        });
        return response.json();
    }
};
// === UI Functions ===
const ui = {
    showLoading() {
        state.isLoading = true;
        elements.loadingOverlay.style.display = 'flex';
    },
    
    hideLoading() {
        state.isLoading = false;
        elements.loadingOverlay.style.display = 'none';
    },
    
    showTab(tabId) {
        state.currentTab = tabId;
        
        // Update navigation
        elements.navButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tabId);
        });
        
        // Update content
        elements.tabContents.forEach(content => {
            content.classList.toggle('active', content.id === `${tabId}-tab`);
        });
        
        // Load history if needed
        if (tabId === 'history') {
            this.loadHistory();
        }
    },
    
    showResults(html) {
        elements.resultsContent.innerHTML = html;
        elements.resultsSection.style.display = 'block';
        elements.resultsSection.scrollIntoView({ behavior: 'smooth' });
    },
    
    hideResults() {
        elements.resultsSection.style.display = 'none';
    },
    
    showError(message) {
        const html = `
            <div class="error-message">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="12" y1="8" x2="12" y2="12"/>
                    <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                <span>${message}</span>
            </div>
        `;
        this.showResults(html);
    },
    
    renderTextAnalysis(analysis) {
        return `
            ${this.renderResultBlock('Сильные стороны', analysis.strengths, 'strengths')}
            ${this.renderResultBlock('Слабые стороны', analysis.weaknesses, 'weaknesses')}
            ${this.renderResultBlock('Уникальные предложения', analysis.unique_offers, 'unique')}
            ${this.renderResultBlock('Рекомендации', analysis.recommendations, 'recommendations')}
            ${analysis.summary ? `
                <div class="result-block result-summary">
                    <h3>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                            <polyline points="14 2 14 8 20 8"/>
                        </svg>
                        Резюме
                    </h3>
                    <p>${analysis.summary}</p>
                </div>
            ` : ''}
        `;
    },
    
    renderImageAnalysis(analysis) {
        const scorePercent = (analysis.visual_style_score / 10) * 100;
        
        return `
            <div class="result-block">
                <h3>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                        <circle cx="8.5" cy="8.5" r="1.5"/>
                        <polyline points="21 15 16 10 5 21"/>
                    </svg>
                    Описание изображения
                </h3>
                <p>${analysis.description}</p>
            </div>
            
            <div class="result-block">
                <h3>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                    </svg>
                    Оценка визуального стиля
                </h3>
                <div class="score-display">
                    <span class="score-value">${analysis.visual_style_score}/10</span>
                    <div class="score-bar">
                        <div class="score-fill" style="width: ${scorePercent}%"></div>
                    </div>
                </div>
                <p>${analysis.visual_style_analysis}</p>
            </div>
            
            ${this.renderResultBlock('Маркетинговые инсайты', analysis.marketing_insights, 'insights')}
            ${this.renderResultBlock('Рекомендации', analysis.recommendations, 'recommendations')}
        `;
    },
    
    renderParsedContent(data) {
        const parsed = data;
        
        return `
            <div class="parsed-content">
                <div class="label">URL:</div>
                <div class="value">${parsed.url}</div>
                
                <div class="label">Title:</div>
                <div class="value">${parsed.title || 'Не найден'}</div>
                
                <div class="label">H1:</div>
                <div class="value">${parsed.h1 || 'Не найден'}</div>
                
                <div class="label">Первый абзац:</div>
                <div class="value">${parsed.first_paragraph || 'Не найден'}</div>
            </div>
            
            ${parsed.analysis ? this.renderTextAnalysis(parsed.analysis) : ''}
        `;
    },
    
    renderResultBlock(title, items, type) {
        if (!items || items.length === 0) return '';
        
        const icons = {
            strengths: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
            weaknesses: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
            unique: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
            recommendations: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
            insights: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>'
        };
        
        return `
            <div class="result-block">
                <h3>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        ${icons[type] || icons.recommendations}
                    </svg>
                    ${title}
                </h3>
                <ul>
                    ${items.map(item => `<li>${item}</li>`).join('')}
                </ul>
            </div>
        `;
    },
    async loadHistory() {
        try {
            const response = await api.getHistory();
            const historyList = elements.historyList;
            
            if (response.items && response.items.length > 0) {
                historyList.innerHTML = response.items.map(item => {
                    const date = new Date(item.timestamp);
                    const timeStr = date.toLocaleString('ru-RU');
                    
                    const icons = {
                        text: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>',
                        image: '<rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>',
                        parse: '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>'
                    };
                    
                    return `
                        <div class="history-item">
                            <div class="history-icon">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    ${icons[item.request_type] || icons.text}
                                </svg>
                            </div>
                            <div class="history-content">
                                <div class="history-type">${item.request_type}</div>
                                <div class="history-summary">${item.request_summary}</div>
                            </div>
                            <div class="history-time">${timeStr}</div>
                        </div>
                    `;
                }).join('');
            } else {
                historyList.innerHTML = `
                    <div class="history-empty">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="10"/>
                            <polyline points="12 6 12 12 16 14"/>
                        </svg>
                        <p>История пуста</p>
                    </div>
                `;
            }
        } catch (error) {
            console.error('Ошибка загрузки истории:', error);
        }
    }
};

// === Event Handlers ===
const handlers = {
    async analyzeText() {
        const text = elements.competitorText.value.trim();
        
        if (!text) {
            ui.showError('Введите текст для анализа');
            return;
        }
        
        if (text.length < 10) {
            ui.showError('Текст должен содержать минимум 10 символов');
            return;
        }
        
        try {
            ui.showLoading();
            const response = await api.analyzeText(text);
            
            if (response.success && response.analysis) {
                const html = ui.renderTextAnalysis(response.analysis);
                ui.showResults(html);
            } else {
                ui.showError(response.error || 'Ошибка анализа текста');
            }
        } catch (error) {
            ui.showError('Ошибка соединения с сервером');
            console.error('Ошибка анализа текста:', error);
        } finally {
            ui.hideLoading();
        }
    },
    
    async analyzeImage() {
        if (!state.selectedImage) {
            ui.showError('Выберите изображение для анализа');
            return;
        }
        
        try {
            ui.showLoading();
            const response = await api.analyzeImage(state.selectedImage);
            
            if (response.success && response.analysis) {
                const html = ui.renderImageAnalysis(response.analysis);
                ui.showResults(html);
            } else {
                ui.showError(response.error || 'Ошибка анализа изображения');
            }
        } catch (error) {
            ui.showError('Ошибка соединения с сервером');
            console.error('Ошибка анализа изображения:', error);
        } finally {
            ui.hideLoading();
        }
    },
    
    async parseDemo() {
        const url = elements.urlInput.value.trim();
        
        if (!url) {
            ui.showError('Введите URL для парсинга');
            return;
        }
        
        try {
            ui.showLoading();
            const response = await api.parseDemo(url);
            
            if (response.success && response.data) {
                const html = ui.renderParsedContent(response.data);
                ui.showResults(html);
            } else {
                ui.showError(response.error || 'Ошибка парсинга сайта');
            }
        } catch (error) {
            ui.showError('Ошибка соединения с сервером');
            console.error('Ошибка парсинга:', error);
        } finally {
            ui.hideLoading();
        }
    },
    
    async clearHistory() {
        if (!confirm('Вы уверены, что хотите очистить историю?')) {
            return;
        }
        
        try {
            await api.clearHistory();
            ui.loadHistory();
        } catch (error) {
            ui.showError('Ошибка очистки истории');
            console.error('Ошибка очистки истории:', error);
        }
    },
    
    handleImageSelect(file) {
        if (!file) return;
        
        // Проверяем тип файла
        const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        if (!allowedTypes.includes(file.type)) {
            ui.showError('Неподдерживаемый тип файла. Разрешены: JPG, PNG, GIF, WEBP');
            return;
        }
        
        // Проверяем размер файла (10MB)
        if (file.size > 10 * 1024 * 1024) {
            ui.showError('Файл слишком большой. Максимальный размер: 10MB');
            return;
        }
        
        state.selectedImage = file;
        
        // Показываем превью
        const reader = new FileReader();
        reader.onload = (e) => {
            elements.imagePreview.src = e.target.result;
            elements.uploadZone.querySelector('.upload-content').style.display = 'none';
            elements.previewContainer.style.display = 'block';
            elements.analyzeImageBtn.disabled = false;
        };
        reader.readAsDataURL(file);
    },
    
    removeImage() {
        state.selectedImage = null;
        elements.imagePreview.src = '';
        elements.uploadZone.querySelector('.upload-content').style.display = 'block';
        elements.previewContainer.style.display = 'none';
        elements.analyzeImageBtn.disabled = true;
        elements.imageInput.value = '';
    }
};
// === Event Listeners ===
function initEventListeners() {
    // Navigation
    elements.navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            ui.showTab(btn.dataset.tab);
        });
    });
    
    // Text analysis
    elements.analyzeTextBtn.addEventListener('click', handlers.analyzeText);
    
    // Image analysis
    elements.uploadZone.addEventListener('click', () => {
        elements.imageInput.click();
    });
    
    elements.imageInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            handlers.handleImageSelect(file);
        }
    });
    
    elements.removeImageBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        handlers.removeImage();
    });
    
    elements.analyzeImageBtn.addEventListener('click', handlers.analyzeImage);
    
    // Drag & Drop для изображений
    elements.uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        elements.uploadZone.classList.add('dragover');
    });
    
    elements.uploadZone.addEventListener('dragleave', () => {
        elements.uploadZone.classList.remove('dragover');
    });
    
    elements.uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        elements.uploadZone.classList.remove('dragover');
        
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) {
            handlers.handleImageSelect(file);
        }
    });
    
    // Parse demo
    elements.parseBtn.addEventListener('click', handlers.parseDemo);
    
    // History
    elements.clearHistoryBtn.addEventListener('click', handlers.clearHistory);
    
    // Results
    elements.closeResultsBtn.addEventListener('click', () => {
        ui.hideResults();
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Escape - закрыть результаты
        if (e.key === 'Escape' && !elements.resultsSection.hidden) {
            ui.hideResults();
        }
        
        // Ctrl/Cmd + Enter - анализировать в текущей вкладке
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            
            switch (state.currentTab) {
                case 'text':
                    if (elements.competitorText.value.trim()) {
                        handlers.analyzeText();
                    }
                    break;
                case 'image':
                    if (state.selectedImage) {
                        handlers.analyzeImage();
                    }
                    break;
                case 'parse':
                    if (elements.urlInput.value.trim()) {
                        handlers.parseDemo();
                    }
                    break;
            }
        }
    });
}

// === Initialization ===
function init() {
    console.log('🚀 Competitor Monitor - Инициализация');
    
    // Скрываем загрузочный оверлей при инициализации
    ui.hideLoading();
    
    // Инициализируем обработчики событий
    initEventListeners();
    
    // Показываем первую вкладку
    ui.showTab('text');
    
    console.log('✅ Приложение готово к работе');
}

// Запускаем приложение когда DOM загружен
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}