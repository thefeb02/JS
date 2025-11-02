class TranslatorApp {
    constructor() {
        this.currentApiProvider = 'mymemory';
        this.apiKey = '';
        this.currentTranslation = '';
        this.isTranslating = false;
        
        this.initializeElements();
        this.bindEvents();
        this.loadConfiguration();
    }

    initializeElements() {
        // Main elements
        this.sourceText = document.getElementById('sourceText');
        this.translatedText = document.getElementById('translatedText');
        this.sourceLanguage = document.getElementById('sourceLanguage');
        this.targetLanguage = document.getElementById('targetLanguage');
        this.translateBtn = document.getElementById('translateBtn');
        
        // Action buttons
        this.clearText = document.getElementById('clearText');
        this.copyTranslation = document.getElementById('copyTranslation');
        this.speakSource = document.getElementById('speakSource');
        this.speakTarget = document.getElementById('speakTarget');
        this.swapLanguages = document.getElementById('swapLanguages');
        
        // Configuration elements
        this.apiConfig = document.getElementById('apiConfig');
        this.settingsToggle = document.getElementById('settingsToggle');
        this.apiProviderSelect = document.getElementById('apiProvider');
        this.apiKeyInput = document.getElementById('apiKey');
        this.saveConfig = document.getElementById('saveConfig');
        
        // Status elements
        this.characterCount = document.getElementById('characterCount');
        this.detectedLanguage = document.getElementById('detectedLanguage');
        this.loadingSpinner = document.getElementById('loadingSpinner');
    }

    bindEvents() {
        // Text input events
        this.sourceText.addEventListener('input', () => {
            this.updateCharacterCount();
            this.toggleTranslateButton();
            this.debounce(this.detectLanguage.bind(this), 500)();
        });

        // Translation button
        this.translateBtn.addEventListener('click', () => this.translateText());

        // Action buttons
        this.clearText.addEventListener('click', () => this.clearSourceText());
        this.copyTranslation.addEventListener('click', () => this.copyToClipboard());
        this.speakSource.addEventListener('click', () => this.speakText(this.sourceText.value, this.sourceLanguage.value));
        this.speakTarget.addEventListener('click', () => this.speakText(this.currentTranslation, this.targetLanguage.value));
        this.swapLanguages.addEventListener('click', () => this.swapLanguages());

        // Configuration
        this.settingsToggle.addEventListener('click', () => this.toggleSettings());
        this.saveConfig.addEventListener('click', () => this.saveConfiguration());

        // Language change events
        this.sourceLanguage.addEventListener('change', () => this.onLanguageChange());
        this.targetLanguage.addEventListener('change', () => this.onLanguageChange());

        // Enter key to translate
        this.sourceText.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                this.translateText();
            }
        });
    }

    updateCharacterCount() {
        const count = this.sourceText.value.length;
        this.characterCount.textContent = `${count}/5000`;
        
        if (count > 4500) {
            this.characterCount.style.color = '#dc3545';
        } else if (count > 4000) {
            this.characterCount.style.color = '#ffc107';
        } else {
            this.characterCount.style.color = '#888';
        }
    }

    toggleTranslateButton() {
        const hasText = this.sourceText.value.trim().length > 0;
        this.translateBtn.disabled = !hasText || this.isTranslating;
    }

    clearSourceText() {
        this.sourceText.value = '';
        this.translatedText.textContent = 'Translation will appear here...';
        this.translatedText.classList.remove('has-content');
        this.currentTranslation = '';
        this.detectedLanguage.textContent = '';
        this.updateCharacterCount();
        this.toggleTranslateButton();
        this.toggleActionButtons(false);
        this.sourceText.focus();
    }

    async translateText() {
        const text = this.sourceText.value.trim();
        if (!text || this.isTranslating) return;

        this.isTranslating = true;
        this.translateBtn.disabled = true;
        this.loadingSpinner.style.display = 'inline-block';
        this.translatedText.textContent = 'Translating...';

        try {
            const translation = await this.callTranslationAPI(text);
            this.displayTranslation(translation);
            
            // Show success message if using fallback
            if (translation.startsWith('[') && translation.includes(']')) {
                this.showMessage('Using offline translation mode', 'info');
            }
        } catch (error) {
            console.error('Translation error:', error);
            this.showError('Translation failed: ' + error.message);
            this.translatedText.textContent = 'Translation failed. Please try again.';
        } finally {
            this.isTranslating = false;
            this.loadingSpinner.style.display = 'none';
            this.toggleTranslateButton();
        }
    }

    async callTranslationAPI(text) {
        const sourceLang = this.sourceLanguage.value === 'auto' ? 'auto' : this.sourceLanguage.value;
        const targetLang = this.targetLanguage.value;

        try {
            switch (this.currentApiProvider) {
                case 'google':
                    return await this.translateWithGoogle(text, sourceLang, targetLang);
                case 'microsoft':
                    return await this.translateWithMicrosoft(text, sourceLang, targetLang);
                case 'libre':
                    return await this.translateWithLibre(text, sourceLang, targetLang);
                case 'mymemory':
                    return await this.translateWithMyMemory(text, sourceLang, targetLang);
                default:
                    throw new Error(`Invalid API provider: ${this.currentApiProvider}`);
            }
        } catch (error) {
            console.log('Translation API failed, using mock translation:', error);
            // Always fall back to mock translation if APIs fail
            return this.mockTranslation(text, targetLang);
        }
    }

    async translateWithGoogle(text, sourceLang, targetLang) {
        // Method 1: Try free Google Translate endpoint
        try {
            const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;
            
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                }
            });
            
            if (response.ok) {
                const data = await response.json();
                
                // Handle detected language
                if (data[2]) {
                    this.updateDetectedLanguage(data[2]);
                }
                
                // Extract translation
                let translation = '';
                if (data[0]) {
                    data[0].forEach(item => {
                        if (item[0]) {
                            translation += item[0];
                        }
                    });
                }
                
                if (translation) return translation;
            }
        } catch (error) {
            console.log('Google Translate free endpoint failed:', error);
        }

        // Method 2: Try with API key if available
        if (this.apiKey) {
            try {
                const url = `https://translation.googleapis.com/language/translate/v2?key=${this.apiKey}`;
                const response = await fetch(url, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        q: text,
                        source: sourceLang === 'auto' ? '' : sourceLang,
                        target: targetLang,
                        format: 'text'
                    })
                });

                if (response.ok) {
                    const data = await response.json();
                    return data.data.translations[0].translatedText;
                }
            } catch (error) {
                console.log('Google Translate API with key failed:', error);
            }
        }

        throw new Error('Google Translate unavailable');
    }

    async translateWithMicrosoft(text, sourceLang, targetLang) {
        if (!this.apiKey) {
            throw new Error('Microsoft Translator API key required');
        }

        const url = 'https://api.cognitive.microsofttranslator.com/translate?api-version=3.0';
        const params = new URLSearchParams({
            'to': targetLang
        });
        
        if (sourceLang !== 'auto') {
            params.append('from', sourceLang);
        }

        const response = await fetch(`${url}&${params}`, {
            method: 'POST',
            headers: {
                'Ocp-Apim-Subscription-Key': this.apiKey,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify([{ text: text }])
        });

        if (!response.ok) {
            throw new Error('Microsoft Translator API error');
        }

        const data = await response.json();
        return data[0].translations[0].text;
    }

    async translateWithLibre(text, sourceLang, targetLang) {
        // LibreTranslate free API with multiple endpoints and CORS proxy
        const endpoints = [
            // Direct endpoints
            'https://libretranslate.de/translate',
            'https://translate.argosopentech.com/translate',
            'https://libretranslate.com/translate',
            // CORS proxy endpoints (for when direct access is blocked)
            'https://api.allorigins.win/raw?url=' + encodeURIComponent('https://libretranslate.de/translate'),
            'https://cors-anywhere.herokuapp.com/https://libretranslate.de/translate'
        ];
        
        const requestBody = {
            q: text,
            source: sourceLang === 'auto' ? 'auto' : sourceLang,
            target: targetLang,
            format: 'text'
        };
        
        for (let i = 0; i < endpoints.length; i++) {
            const url = endpoints[i];
            console.log(`Trying LibreTranslate endpoint ${i + 1}/${endpoints.length}: ${url}`);
            
            try {
                const fetchOptions = {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(requestBody)
                };

                // For CORS proxy endpoints, modify the request
                if (url.includes('allorigins.win')) {
                    fetchOptions.method = 'GET';
                    delete fetchOptions.body;
                    const params = new URLSearchParams({
                        url: 'https://libretranslate.de/translate',
                        method: 'POST',
                        headers: JSON.stringify({'Content-Type': 'application/json'}),
                        body: JSON.stringify(requestBody)
                    });
                    url = `https://api.allorigins.win/get?${params}`;
                }

                const response = await fetch(url, fetchOptions);

                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
                }

                let data = await response.json();
                
                // Handle allorigins.win response format
                if (data.contents) {
                    data = JSON.parse(data.contents);
                }

                if (data.translatedText) {
                    console.log('LibreTranslate success with endpoint:', url);
                    return data.translatedText;
                }
                
                throw new Error('No translation in response');
            } catch (error) {
                console.log(`LibreTranslate endpoint ${i + 1} failed:`, error.message);
                
                // If this is the last endpoint, throw the error
                if (i === endpoints.length - 1) {
                    throw error;
                }
                
                // Continue to next endpoint
                continue;
            }
        }
    }

    async translateWithMyMemory(text, sourceLang, targetLang) {
        // MyMemory Translation API - completely free, no API key needed
        try {
            const langPair = sourceLang === 'auto' ? `en|${targetLang}` : `${sourceLang}|${targetLang}`;
            const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${langPair}`;
            
            console.log('Trying MyMemory API:', url);
            
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'User-Agent': 'Mozilla/5.0 (compatible; TranslatorApp/1.0)'
                }
            });

            if (!response.ok) {
                throw new Error(`MyMemory API error: ${response.status}`);
            }

            const data = await response.json();
            
            if (data.responseStatus === 200 && data.responseData && data.responseData.translatedText) {
                console.log('MyMemory translation successful');
                return data.responseData.translatedText;
            } else {
                throw new Error('MyMemory: No translation available');
            }
        } catch (error) {
            console.log('MyMemory translation failed:', error);
            throw error;
        }
    }

    mockTranslation(text, targetLang) {
        // Enhanced mock translation for demo purposes
        const mockTranslations = {
            'es': this.generateSpanishTranslation(text),
            'fr': this.generateFrenchTranslation(text),
            'de': this.generateGermanTranslation(text),
            'it': this.generateItalianTranslation(text),
            'pt': this.generatePortugueseTranslation(text),
            'ne': this.generateNepaliTranslation(text),
            'hi': this.generateHindiTranslation(text),
            'bn': this.generateBengaliTranslation(text),
            'ur': this.generateUrduTranslation(text),
            'ru': `[RU] ${text}`,
            'ja': `[JA] ${text}`,
            'ko': `[KO] ${text}`,
            'zh': `[ZH] ${text}`,
            'ar': `[AR] ${text}`
        };

        return mockTranslations[targetLang] || `[${targetLang.toUpperCase()}] ${text}`;
    }

    generateSpanishTranslation(text) {
        const commonTranslations = {
            'hello': 'hola',
            'goodbye': 'adiós',
            'thank you': 'gracias',
            'please': 'por favor',
            'yes': 'sí',
            'no': 'no',
            'good morning': 'buenos días',
            'good night': 'buenas noches',
            'how are you': 'cómo estás',
            'what is your name': 'cómo te llamas'
        };
        
        const lowerText = text.toLowerCase();
        for (const [english, spanish] of Object.entries(commonTranslations)) {
            if (lowerText.includes(english)) {
                return text.replace(new RegExp(english, 'gi'), spanish);
            }
        }
        return `[ES] ${text}`;
    }

    generateFrenchTranslation(text) {
        const commonTranslations = {
            'hello': 'bonjour',
            'goodbye': 'au revoir',
            'thank you': 'merci',
            'please': 's\'il vous plaît',
            'yes': 'oui',
            'no': 'non',
            'good morning': 'bonjour',
            'good night': 'bonne nuit',
            'how are you': 'comment allez-vous',
            'what is your name': 'comment vous appelez-vous'
        };
        
        const lowerText = text.toLowerCase();
        for (const [english, french] of Object.entries(commonTranslations)) {
            if (lowerText.includes(english)) {
                return text.replace(new RegExp(english, 'gi'), french);
            }
        }
        return `[FR] ${text}`;
    }

    generateGermanTranslation(text) {
        const commonTranslations = {
            'hello': 'hallo',
            'goodbye': 'auf wiedersehen',
            'thank you': 'danke',
            'please': 'bitte',
            'yes': 'ja',
            'no': 'nein',
            'good morning': 'guten morgen',
            'good night': 'gute nacht',
            'how are you': 'wie geht es dir',
            'what is your name': 'wie heißt du'
        };
        
        const lowerText = text.toLowerCase();
        for (const [english, german] of Object.entries(commonTranslations)) {
            if (lowerText.includes(english)) {
                return text.replace(new RegExp(english, 'gi'), german);
            }
        }
        return `[DE] ${text}`;
    }

    generateItalianTranslation(text) {
        const commonTranslations = {
            'hello': 'ciao',
            'goodbye': 'arrivederci',
            'thank you': 'grazie',
            'please': 'per favore',
            'yes': 'sì',
            'no': 'no',
            'good morning': 'buongiorno',
            'good night': 'buonanotte',
            'how are you': 'come stai',
            'what is your name': 'come ti chiami'
        };
        
        const lowerText = text.toLowerCase();
        for (const [english, italian] of Object.entries(commonTranslations)) {
            if (lowerText.includes(english)) {
                return text.replace(new RegExp(english, 'gi'), italian);
            }
        }
        return `[IT] ${text}`;
    }

    generatePortugueseTranslation(text) {
        const commonTranslations = {
            'hello': 'olá',
            'goodbye': 'tchau',
            'thank you': 'obrigado',
            'please': 'por favor',
            'yes': 'sim',
            'no': 'não',
            'good morning': 'bom dia',
            'good night': 'boa noite',
            'how are you': 'como está',
            'what is your name': 'qual é o seu nome'
        };
        
        const lowerText = text.toLowerCase();
        for (const [english, portuguese] of Object.entries(commonTranslations)) {
            if (lowerText.includes(english)) {
                return text.replace(new RegExp(english, 'gi'), portuguese);
            }
        }
        return `[PT] ${text}`;
    }

    generateNepaliTranslation(text) {
        const commonTranslations = {
            'hello': 'नमस्ते',
            'hi': 'नमस्ते',
            'goodbye': 'अलविदा',
            'bye': 'अलविदा',
            'thank you': 'धन्यवाद',
            'thanks': 'धन्यवाद',
            'please': 'कृपया',
            'yes': 'हो',
            'no': 'होइन',
            'good morning': 'शुभ प्रभात',
            'good night': 'शुभ रात्रि',
            'good evening': 'शुभ साँझ',
            'how are you': 'तपाईं कस्तो छ?',
            'how are you?': 'तपाईं कस्तो छ?',
            'what is your name': 'तपाईंको नाम के हो?',
            'what is your name?': 'तपाईंको नाम के हो?',
            'my name is': 'मेरो नाम',
            'nice to meet you': 'तपाईंलाई भेटेर खुशी लाग्यो',
            'i love you': 'म तिमीलाई माया गर्छु',
            'water': 'पानी',
            'food': 'खाना',
            'house': 'घर',
            'family': 'परिवार',
            'friend': 'साथी',
            'school': 'विद्यालय',
            'work': 'काम',
            'time': 'समय',
            'money': 'पैसा',
            'happy': 'खुसी',
            'sad': 'दुखी'
        };
        
        const lowerText = text.toLowerCase();
        for (const [english, nepali] of Object.entries(commonTranslations)) {
            if (lowerText.includes(english)) {
                return text.replace(new RegExp(english, 'gi'), nepali);
            }
        }
        return `[NE] ${text}`;
    }

    generateHindiTranslation(text) {
        const commonTranslations = {
            'hello': 'नमस्ते',
            'hi': 'नमस्ते',
            'goodbye': 'अलविदा',
            'bye': 'अलविदा',
            'thank you': 'धन्यवाद',
            'thanks': 'धन्यवाद',
            'please': 'कृपया',
            'yes': 'हाँ',
            'no': 'नहीं',
            'good morning': 'सुप्रभात',
            'good night': 'शुभ रात्रि',
            'how are you': 'आप कैसे हैं?',
            'how are you?': 'आप कैसे हैं?',
            'what is your name': 'आपका नाम क्या है?',
            'what is your name?': 'आपका नाम क्या है?',
            'my name is': 'मेरा नाम है',
            'nice to meet you': 'आपसे मिलकर खुशी हुई',
            'i love you': 'मैं तुमसे प्यार करता हूं'
        };
        
        const lowerText = text.toLowerCase();
        for (const [english, hindi] of Object.entries(commonTranslations)) {
            if (lowerText.includes(english)) {
                return text.replace(new RegExp(english, 'gi'), hindi);
            }
        }
        return `[HI] ${text}`;
    }

    generateBengaliTranslation(text) {
        const commonTranslations = {
            'hello': 'হ্যালো',
            'hi': 'হাই',
            'goodbye': 'বিদায়',
            'bye': 'বাই',
            'thank you': 'ধন্যবাদ',
            'thanks': 'ধন্যবাদ',
            'please': 'দয়া করে',
            'yes': 'হ্যাঁ',
            'no': 'না',
            'good morning': 'সুপ্রভাত',
            'good night': 'শুভ রাত্রি',
            'how are you': 'আপনি কেমন আছেন?',
            'how are you?': 'আপনি কেমন আছেন?',
            'what is your name': 'আপনার নাম কি?',
            'what is your name?': 'আপনার নাম কি?',
            'my name is': 'আমার নাম',
            'nice to meet you': 'আপনার সাথে দেখা করে ভাল লাগল'
        };
        
        const lowerText = text.toLowerCase();
        for (const [english, bengali] of Object.entries(commonTranslations)) {
            if (lowerText.includes(english)) {
                return text.replace(new RegExp(english, 'gi'), bengali);
            }
        }
        return `[BN] ${text}`;
    }

    generateUrduTranslation(text) {
        const commonTranslations = {
            'hello': 'ہیلو',
            'hi': 'سلام',
            'goodbye': 'الوداع',
            'bye': 'بای',
            'thank you': 'شکریہ',
            'thanks': 'شکریہ',
            'please': 'براہ کرم',
            'yes': 'ہاں',
            'no': 'نہیں',
            'good morning': 'صبح بخیر',
            'good night': 'شب بخیر',
            'how are you': 'آپ کیسے ہیں؟',
            'how are you?': 'آپ کیسے ہیں؟',
            'what is your name': 'آپ کا نام کیا ہے؟',
            'what is your name?': 'آپ کا نام کیا ہے؟',
            'my name is': 'میرا نام ہے',
            'nice to meet you': 'آپ سے مل کر خوشی ہوئی'
        };
        
        const lowerText = text.toLowerCase();
        for (const [english, urdu] of Object.entries(commonTranslations)) {
            if (lowerText.includes(english)) {
                return text.replace(new RegExp(english, 'gi'), urdu);
            }
        }
        return `[UR] ${text}`;
    }

    displayTranslation(translation) {
        this.currentTranslation = translation;
        this.translatedText.textContent = translation;
        this.translatedText.classList.add('has-content');
        this.toggleActionButtons(true);
    }

    toggleActionButtons(enabled) {
        this.copyTranslation.disabled = !enabled;
        this.speakTarget.disabled = !enabled;
    }

    async copyToClipboard() {
        if (!this.currentTranslation) return;

        try {
            await navigator.clipboard.writeText(this.currentTranslation);
            this.copyTranslation.classList.add('copy-success');
            this.showMessage('Translation copied to clipboard!', 'success');
            
            setTimeout(() => {
                this.copyTranslation.classList.remove('copy-success');
            }, 300);
        } catch (error) {
            this.showError('Failed to copy to clipboard');
        }
    }

    speakText(text, language) {
        if (!text || !('speechSynthesis' in window)) {
            this.showError('Text-to-speech not supported');
            return;
        }

        // Stop any ongoing speech
        speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = this.getLanguageCode(language);
        utterance.rate = 0.8;
        utterance.pitch = 1;

        speechSynthesis.speak(utterance);
    }

    getLanguageCode(langCode) {
        const languageCodes = {
            'en': 'en-US',
            'es': 'es-ES',
            'fr': 'fr-FR',
            'de': 'de-DE',
            'it': 'it-IT',
            'pt': 'pt-PT',
            'ru': 'ru-RU',
            'ja': 'ja-JP',
            'ko': 'ko-KR',
            'zh': 'zh-CN',
            'ar': 'ar-SA',
            'hi': 'hi-IN',
            'ne': 'ne-NP',
            'bn': 'bn-BD',
            'ur': 'ur-PK'
        };
        return languageCodes[langCode] || langCode;
    }

    swapLanguages() {
        if (this.sourceLanguage.value === 'auto') {
            this.showError('Cannot swap when source language is set to auto-detect');
            return;
        }

        const tempLang = this.sourceLanguage.value;
        this.sourceLanguage.value = this.targetLanguage.value;
        this.targetLanguage.value = tempLang;

        // Swap text content if there's a translation
        if (this.currentTranslation) {
            const tempText = this.sourceText.value;
            this.sourceText.value = this.currentTranslation;
            this.translatedText.textContent = tempText;
            this.currentTranslation = tempText;
            this.updateCharacterCount();
        }
    }

    async detectLanguage() {
        const text = this.sourceText.value.trim();
        if (!text || this.sourceLanguage.value !== 'auto') {
            this.detectedLanguage.textContent = '';
            return;
        }

        try {
            // Simple language detection based on character patterns
            const detectedLang = this.simpleLanguageDetection(text);
            this.updateDetectedLanguage(detectedLang);
        } catch (error) {
            console.log('Language detection failed:', error);
        }
    }

    simpleLanguageDetection(text) {
        // Basic language detection patterns
        if (/[\u4e00-\u9fff]/.test(text)) return 'zh';
        if (/[\u3040-\u309f\u30a0-\u30ff]/.test(text)) return 'ja';
        if (/[\uac00-\ud7af]/.test(text)) return 'ko';
        if (/[\u0600-\u06ff]/.test(text)) return 'ar';
        if (/[\u0900-\u097f]/.test(text)) return 'hi';
        if (/[\u0980-\u09ff]/.test(text)) return 'bn';
        if (/[\u0900-\u097f]/.test(text)) return 'ne';
        
        // European language patterns (very basic)
        if (/\b(the|and|is|in|to|of|a|that|it|with|for|as|was|on|are|you)\b/i.test(text)) return 'en';
        if (/\b(el|la|de|que|y|en|un|es|se|no|te|lo|le|da|su|por|son|con|para|una|al|todo|pero|más|muy|ya|yo|él|hasta|dos|entre|sobre|bien|otra|hacer|puede|vida|tiempo|estado|también|dentro|gran|mismo)\b/i.test(text)) return 'es';
        if (/\b(le|de|et|à|un|il|être|et|en|avoir|que|pour|dans|ce|son|une|sur|avec|ne|se|pas|tout|plus|pouvoir|par|je|tu|nous|vous|ils|elles|mais|ou|si|car|donc|or|ni|comme|depuis|pendant|avant|après)\b/i.test(text)) return 'fr';
        if (/\b(der|die|und|in|den|von|zu|das|mit|sich|des|auf|für|ist|im|dem|nicht|ein|eine|als|auch|es|an|werden|aus|er|hat|dass|sie|nach|wird)\b/i.test(text)) return 'de';
        if (/\b(il|di|che|e|la|per|un|in|è|a|non|da|lo|si|ma|con|come|del|questo|le|alla|su|una|tutto|nel|più|sono|lei|anche|ci|se|lui|dopo|molto|già|essere|quando|sua|fatto|stesso|prima|così)\b/i.test(text)) return 'it';
        if (/\b(o|de|que|e|do|da|em|um|para|com|não|uma|os|no|se|na|por|mais|as|dos|como|mas|foi|ao|ele|das|tem|à|seu|sua|ou|ser|quando|muito|há|nos|já|está|eu|também|só|pelo|pela|até|isso|ela|entre|era|depois|sem|mesmo|aos|ter|seus|suas|num|numa|pelos|pelas)\b/i.test(text)) return 'pt';
        
        return 'en'; // Default fallback
    }

    updateDetectedLanguage(langCode) {
        const languageNames = {
            'en': 'English',
            'es': 'Spanish',
            'fr': 'French',
            'de': 'German',
            'it': 'Italian',
            'pt': 'Portuguese',
            'ru': 'Russian',
            'ja': 'Japanese',
            'ko': 'Korean',
            'zh': 'Chinese',
            'ar': 'Arabic',
            'hi': 'Hindi',
            'ne': 'Nepali',
            'bn': 'Bengali',
            'ur': 'Urdu'
        };
        
        const langName = languageNames[langCode] || langCode;
        this.detectedLanguage.textContent = `Detected: ${langName}`;
    }

    onLanguageChange() {
        if (this.sourceLanguage.value !== 'auto') {
            this.detectedLanguage.textContent = '';
        } else {
            this.detectLanguage();
        }
    }

    toggleSettings() {
        this.apiConfig.classList.toggle('show');
    }

    saveConfiguration() {
        const provider = this.apiProviderSelect.value;
        const key = this.apiKeyInput.value;

        // Save to localStorage
        localStorage.setItem('translator_api_provider', provider);
        localStorage.setItem('translator_api_key', key);

        this.currentApiProvider = provider;
        this.apiKey = key;

        this.showMessage('Configuration saved successfully!', 'success');
        this.toggleSettings();
    }

    loadConfiguration() {
        const savedProvider = localStorage.getItem('translator_api_provider');
        const savedKey = localStorage.getItem('translator_api_key');

        if (savedProvider) {
            this.apiProviderSelect.value = savedProvider;
            this.currentApiProvider = savedProvider;
        }

        if (savedKey) {
            this.apiKeyInput.value = savedKey;
            this.apiKey = savedKey;
        }
    }

    showMessage(message, type) {
        // Create and show temporary message
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type} show`;
        messageDiv.textContent = message;
        
        // Insert after header
        const header = document.querySelector('header');
        header.parentNode.insertBefore(messageDiv, header.nextSibling);
        
        // Remove after 3 seconds
        setTimeout(() => {
            messageDiv.remove();
        }, 3000);
    }

    showError(message) {
        this.showMessage(message, 'error');
    }

    showInfo(message) {
        this.showMessage(message, 'info');
    }

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TranslatorApp();
});

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl+Shift+T to focus on source text
    if (e.ctrlKey && e.shiftKey && e.key === 'T') {
        e.preventDefault();
        document.getElementById('sourceText').focus();
    }
    
    // Ctrl+Shift+C to copy translation
    if (e.ctrlKey && e.shiftKey && e.key === 'C') {
        e.preventDefault();
        document.getElementById('copyTranslation').click();
    }
    
    // Escape to close settings
    if (e.key === 'Escape') {
        const apiConfig = document.getElementById('apiConfig');
        if (apiConfig.classList.contains('show')) {
            apiConfig.classList.remove('show');
        }
    }
});