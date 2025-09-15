class Traductor01 {
    constructor() {
        this.sourceText = document.getElementById('sourceText');
        this.translatedText = document.getElementById('translatedText');
        this.sourceLanguage = document.getElementById('sourceLanguage');
        this.targetLanguage = document.getElementById('targetLanguage');
        this.swapButton = document.getElementById('swapButton');
        this.loadingMessage = document.getElementById('loadingMessage');
        this.errorMessage = document.getElementById('errorMessage');
        this.charCounter = document.getElementById('charCounter');
        this.clearSource = document.getElementById('clearSource');
        this.clearTarget = document.getElementById('clearTarget');
        
        this.translationTimeout = null;
        this.lastTranslatedText = '';
        
        this.initializeEventListeners();
    }
    
    initializeEventListeners() {
        // Traducción en tiempo real con debounce
        this.sourceText.addEventListener('input', () => {
            this.updateCharCounter();
            this.debounceTranslation();
        });
        
        // Cambio de idiomas
        this.sourceLanguage.addEventListener('change', () => {
            if (this.sourceText.value.trim()) {
                this.translateText();
            }
        });
        
        this.targetLanguage.addEventListener('change', () => {
            if (this.sourceText.value.trim()) {
                this.translateText();
            }
        });
        
        // Intercambiar idiomas
        this.swapButton.addEventListener('click', () => {
            this.swapLanguages();
        });
        
        // Botones de limpiar
        this.clearSource.addEventListener('click', () => {
            this.clearSourceText();
        });
        
        this.clearTarget.addEventListener('click', () => {
            this.clearTargetText();
        });
        
        // Actualizar contador inicial
        this.updateCharCounter();
    }
    
    updateCharCounter() {
        const current = this.sourceText.value.length;
        const max = this.sourceText.maxLength;
        this.charCounter.textContent = `${current}/${max}`;
        
        if (current > max * 0.9) {
            this.charCounter.style.color = '#000000';
            this.charCounter.style.background = '#ffcccc';
        } else {
            this.charCounter.style.color = '#000000';
            this.charCounter.style.background = '#ffffff';
        }
    }
    
    debounceTranslation() {
        clearTimeout(this.translationTimeout);
        
        const text = this.sourceText.value.trim();
        if (!text) {
            this.translatedText.value = '';
            this.hideMessages();
            return;
        }
        
        this.translationTimeout = setTimeout(() => {
            this.translateText();
        }, 500);
    }
    
    async translateText() {
        const text = this.sourceText.value.trim();
        if (!text) {
            this.translatedText.value = '';
            return;
        }
        
        const sourceLang = this.sourceLanguage.value;
        const targetLang = this.targetLanguage.value;
        
        if (sourceLang === targetLang) {
            this.translatedText.value = text;
            return;
        }
        
        this.showLoading();
        
        try {
            const translation = await this.performTranslation(text, sourceLang, targetLang);
            this.translatedText.value = translation;
            this.lastTranslatedText = translation;
            this.hideMessages();
        } catch (error) {
            console.error('Error de traducción:', error);
            this.showError();
        }
    }
    
    async performTranslation(text, sourceLang, targetLang) {
        // Usando MyMemory API que es gratuita y confiable
        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${sourceLang}|${targetLang}`;
        
        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data.responseStatus === 200 && data.responseData) {
                return data.responseData.translatedText;
            } else {
                throw new Error('Error en la respuesta de la API');
            }
        } catch (error) {
            // Fallback a Google Translate API alternativa
            return await this.fallbackTranslation(text, sourceLang, targetLang);
        }
    }
    
    async fallbackTranslation(text, sourceLang, targetLang) {
        // Backup usando una API alternativa gratuita
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;
        
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error('Error en la traducción de respaldo');
        }
        
        const data = await response.json();
        return data[0][0][0];
    }
    
    swapLanguages() {
        const sourceLang = this.sourceLanguage.value;
        const targetLang = this.targetLanguage.value;
        const sourceText = this.sourceText.value;
        const translatedText = this.translatedText.value;
        
        this.sourceLanguage.value = targetLang;
        this.targetLanguage.value = sourceLang;
        this.sourceText.value = translatedText;
        this.translatedText.value = sourceText;
        
        this.updateCharCounter();
        
        if (this.sourceText.value.trim()) {
            this.debounceTranslation();
        }
    }
    
    clearSourceText() {
        this.sourceText.value = '';
        this.translatedText.value = '';
        this.updateCharCounter();
        this.hideMessages();
        this.sourceText.focus();
    }
    
    clearTargetText() {
        this.translatedText.value = '';
    }
    
    showLoading() {
        this.loadingMessage.style.display = 'block';
        this.errorMessage.style.display = 'none';
    }
    
    showError() {
        this.loadingMessage.style.display = 'none';
        this.errorMessage.style.display = 'block';
        setTimeout(() => {
            this.hideMessages();
        }, 5000);
    }
    
    hideMessages() {
        this.loadingMessage.style.display = 'none';
        this.errorMessage.style.display = 'none';
    }
}

// Inicializar la aplicación cuando el DOM esté cargado
document.addEventListener('DOMContentLoaded', () => {
    new Traductor01();
});