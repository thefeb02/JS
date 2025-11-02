// FAQ Assistant Application
class FAQAssistant {
    constructor() {
        console.log('FAQ Assistant constructor called');
        
        if (typeof NLPProcessor === 'undefined') {
            console.error('NLPProcessor not loaded!');
            alert('Error: NLP library not loaded. Please check the file paths.');
            return;
        }
        
        this.nlp = new NLPProcessor();
        console.log('NLP Processor initialized:', this.nlp);
        
        this.faqData = this.initializeFAQData();
        console.log('FAQ Data loaded:', this.faqData.length, 'items');
        
        this.settings = {
            similarityThreshold: 0.3,
            maxResults: 3,
            enableStemming: true,
            enableStopWords: true
        };
        
        this.initializeElements();
        this.bindEvents();
        this.renderFAQList();
        this.setupAnalytics();
        
        console.log('FAQ Assistant initialization complete');
    }

    // Initialize FAQ Database
    initializeFAQData() {
        return [
            // General Questions
            {
                id: 1,
                question: "What are your business hours?",
                answer: "We are open Monday through Friday from 9:00 AM to 6:00 PM EST. Our customer service team is available during these hours to assist you with any questions or concerns.",
                category: "general",
                keywords: ["hours", "open", "time", "business", "when"]
            },
            {
                id: 2,
                question: "How can I contact customer support?",
                answer: "You can reach our customer support team through multiple channels: Email us at support@company.com, call us at 1-800-123-4567, or use our live chat feature on this website.",
                category: "general",
                keywords: ["contact", "support", "help", "phone", "email"]
            },
            {
                id: 3,
                question: "Where is your company located?",
                answer: "Our headquarters is located at 123 Business Street, Suite 456, New York, NY 10001. We also have regional offices in California, Texas, and Florida.",
                category: "general",
                keywords: ["location", "address", "where", "office", "headquarters"]
            },

            // Order Related Questions
            {
                id: 4,
                question: "How do I place an order?",
                answer: "To place an order, browse our products, add items to your cart, and proceed to checkout. You'll need to provide shipping information and payment details. You'll receive a confirmation email once your order is placed.",
                category: "orders",
                keywords: ["order", "place", "buy", "purchase", "checkout"]
            },
            {
                id: 5,
                question: "Can I modify or cancel my order?",
                answer: "You can modify or cancel your order within 2 hours of placing it. After this time, your order enters our fulfillment process and cannot be changed. Contact customer support immediately if you need to make changes.",
                category: "orders",
                keywords: ["modify", "cancel", "change", "order", "edit"]
            },
            {
                id: 6,
                question: "How can I track my order?",
                answer: "Once your order ships, you'll receive a tracking number via email. You can track your package on our website's order tracking page or directly on the carrier's website (UPS, FedEx, or USPS).",
                category: "orders",
                keywords: ["track", "tracking", "order", "status", "shipment"]
            },
            {
                id: 7,
                question: "What payment methods do you accept?",
                answer: "We accept all major credit cards (Visa, MasterCard, American Express, Discover), PayPal, Apple Pay, Google Pay, and bank transfers. All payments are processed securely through encrypted connections.",
                category: "orders",
                keywords: ["payment", "pay", "credit card", "paypal", "methods"]
            },

            // Shipping Questions
            {
                id: 8,
                question: "What are your shipping options and costs?",
                answer: "We offer Standard Shipping (5-7 business days, $5.99), Express Shipping (2-3 business days, $12.99), and Overnight Shipping (1 business day, $24.99). Free shipping is available on orders over $50.",
                category: "shipping",
                keywords: ["shipping", "delivery", "cost", "free", "express"]
            },
            {
                id: 9,
                question: "Do you ship internationally?",
                answer: "Yes, we ship to over 50 countries worldwide. International shipping costs vary by destination and typically take 7-14 business days. Customs fees and import duties may apply and are the responsibility of the customer.",
                category: "shipping",
                keywords: ["international", "worldwide", "global", "shipping", "countries"]
            },
            {
                id: 10,
                question: "My package was damaged during shipping. What should I do?",
                answer: "We're sorry to hear about the damage. Please contact us within 48 hours of delivery with photos of the damaged item and packaging. We'll arrange for a replacement or full refund immediately.",
                category: "shipping",
                keywords: ["damaged", "broken", "shipping", "package", "delivery"]
            },

            // Returns and Refunds
            {
                id: 11,
                question: "What is your return policy?",
                answer: "We offer a 30-day return policy for most items. Items must be unused, in original packaging, and returned within 30 days of delivery. Some restrictions apply to personalized items and clearance products.",
                category: "returns",
                keywords: ["return", "policy", "refund", "exchange", "days"]
            },
            {
                id: 12,
                question: "How do I return an item?",
                answer: "To return an item, log into your account, go to Order History, select the item you want to return, and print the prepaid return label. Package the item securely and drop it off at any authorized shipping location.",
                category: "returns",
                keywords: ["return", "how", "process", "label", "shipping"]
            },
            {
                id: 13,
                question: "When will I receive my refund?",
                answer: "Refunds are processed within 3-5 business days after we receive your returned item. The refund will be credited to your original payment method. Credit card refunds may take an additional 1-2 billing cycles to appear.",
                category: "returns",
                keywords: ["refund", "when", "time", "credit", "processing"]
            },
            {
                id: 14,
                question: "Can I exchange an item instead of returning it?",
                answer: "Yes, you can exchange items for a different size, color, or model (if available). The exchange process is similar to returns, but you'll select the replacement item during the return process.",
                category: "returns",
                keywords: ["exchange", "swap", "different", "size", "color"]
            },

            // Account Questions
            {
                id: 15,
                question: "How do I create an account?",
                answer: "Click 'Sign Up' at the top of our website, enter your email address and create a password. You'll receive a verification email to complete the registration process. Having an account allows you to track orders and save addresses.",
                category: "account",
                keywords: ["account", "create", "sign up", "register", "email"]
            },
            {
                id: 16,
                question: "I forgot my password. How can I reset it?",
                answer: "Click 'Forgot Password' on the login page and enter your email address. We'll send you a password reset link. Follow the instructions in the email to create a new password for your account.",
                category: "account",
                keywords: ["password", "forgot", "reset", "login", "access"]
            },
            {
                id: 17,
                question: "How do I update my account information?",
                answer: "Log into your account and go to 'Account Settings' or 'Profile'. There you can update your personal information, shipping addresses, payment methods, and communication preferences.",
                category: "account",
                keywords: ["update", "change", "account", "information", "profile"]
            },
            {
                id: 18,
                question: "Can I delete my account?",
                answer: "Yes, you can delete your account by contacting customer support or using the 'Delete Account' option in your account settings. Please note that this action is permanent and cannot be undone.",
                category: "account",
                keywords: ["delete", "remove", "account", "close", "permanent"]
            },

            // Product Questions
            {
                id: 19,
                question: "Are your products covered by warranty?",
                answer: "Most of our products come with a manufacturer's warranty ranging from 1-3 years depending on the item. Warranty details are listed on each product page. We also offer extended warranty options for select products.",
                category: "general",
                keywords: ["warranty", "guarantee", "coverage", "protection", "defect"]
            },
            {
                id: 20,
                question: "Do you offer bulk discounts?",
                answer: "Yes, we offer volume discounts for bulk orders. Discounts start at 10% for orders of 50+ units and increase based on quantity. Contact our sales team for custom pricing on large orders.",
                category: "general",
                keywords: ["bulk", "wholesale", "discount", "volume", "quantity"]
            }
        ];
    }

    // Initialize DOM elements
    initializeElements() {
        console.log('Initializing DOM elements...');
        
        // Chat elements
        this.userInput = document.getElementById('userInput');
        this.sendButton = document.getElementById('sendButton');
        this.chatMessages = document.getElementById('chatMessages');
        this.statusIndicator = document.getElementById('statusIndicator');

        console.log('userInput:', this.userInput);
        console.log('sendButton:', this.sendButton);
        console.log('chatMessages:', this.chatMessages);

        // FAQ elements
        this.faqList = document.getElementById('faqList');
        this.faqSearch = document.getElementById('faqSearch');
        this.categoryButtons = document.querySelectorAll('.category-btn');

        // Analytics elements
        this.analyticsPanel = document.getElementById('analyticsPanel');
        this.toggleAnalytics = document.getElementById('toggleAnalytics');
        this.tokenCount = document.getElementById('tokenCount');
        this.cleanedWords = document.getElementById('cleanedWords');
        this.bestScore = document.getElementById('bestScore');
        this.confidence = document.getElementById('confidence');
        this.detectedIntent = document.getElementById('detectedIntent');
        this.matchedCategory = document.getElementById('matchedCategory');
        this.processingSteps = document.getElementById('processingSteps');

        // Settings elements
        this.settingsToggle = document.getElementById('settingsToggle');
        this.settingsMenu = document.getElementById('settingsMenu');
        this.similarityThreshold = document.getElementById('similarityThreshold');
        this.thresholdValue = document.getElementById('thresholdValue');
        this.maxResults = document.getElementById('maxResults');
        this.enableStemming = document.getElementById('enableStemming');
        this.enableStopWords = document.getElementById('enableStopWords');
    }

    // Bind event listeners
    bindEvents() {
        console.log('Binding events...');
        
        // Chat events
        if (this.sendButton) {
            this.sendButton.addEventListener('click', () => {
                console.log('Send button clicked!');
                this.handleUserQuery();
            });
            console.log('Send button event bound successfully');
        } else {
            console.error('Send button not found!');
        }
        
        if (this.userInput) {
            this.userInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    console.log('Enter key pressed!');
                    this.handleUserQuery();
                }
            });
            console.log('User input events bound successfully');
        } else {
            console.error('User input not found!');
        }

        // Suggestion buttons
        document.querySelectorAll('.suggestion-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const question = e.target.dataset.question;
                this.userInput.value = question;
                this.handleUserQuery();
            });
        });

        // FAQ search and categories
        this.faqSearch.addEventListener('input', () => this.filterFAQs());
        this.categoryButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.filterByCategory(e.target.dataset.category));
        });

        // Analytics toggle
        this.toggleAnalytics.addEventListener('click', () => {
            this.analyticsPanel.classList.toggle('collapsed');
        });

        // Settings
        this.settingsToggle.addEventListener('click', () => {
            this.settingsMenu.classList.toggle('show');
        });

        this.similarityThreshold.addEventListener('input', (e) => {
            this.settings.similarityThreshold = parseFloat(e.target.value);
            this.thresholdValue.textContent = e.target.value;
        });

        this.maxResults.addEventListener('input', (e) => {
            this.settings.maxResults = parseInt(e.target.value);
        });

        this.enableStemming.addEventListener('change', (e) => {
            this.settings.enableStemming = e.target.checked;
        });

        this.enableStopWords.addEventListener('change', (e) => {
            this.settings.enableStopWords = e.target.checked;
        });

        // Close settings when clicking outside
        document.addEventListener('click', (e) => {
            if (!this.settingsToggle.contains(e.target) && !this.settingsMenu.contains(e.target)) {
                this.settingsMenu.classList.remove('show');
            }
        });
    }

    // Handle user query
    async handleUserQuery() {
        console.log('handleUserQuery called');
        const query = this.userInput.value.trim();
        console.log('Query:', query);
        
        if (!query) {
            console.log('Empty query, returning');
            return;
        }

        // Clear input and show processing state
        this.userInput.value = '';
        this.setProcessingState(true);
        this.addMessage(query, 'user');

        try {
            const startTime = performance.now();
            
            // Process query with NLP
            const results = this.nlp.findSimilar(query, this.faqData, this.settings);
            
            const endTime = performance.now();
            const processingTime = Math.round(endTime - startTime);

            // Update analytics
            this.updateAnalytics(results, processingTime);

            // Generate response
            if (results.results.length > 0) {
                const bestMatch = results.results[0];
                const response = this.generateResponse(bestMatch, results.results.length);
                this.addMessage(response.text, 'bot', response.metadata);
            } else {
                const fallbackResponse = this.generateFallbackResponse(query, results.intent);
                this.addMessage(fallbackResponse, 'bot');
            }

        } catch (error) {
            console.error('Error processing query:', error);
            this.addMessage('Sorry, I encountered an error while processing your question. Please try again.', 'bot');
        } finally {
            this.setProcessingState(false);
        }
    }

    // Generate response based on best match
    generateResponse(bestMatch, totalMatches) {
        const similarity = (bestMatch.similarity * 100).toFixed(1);
        
        let response = bestMatch.document.answer;
        
        // Add additional context if multiple matches found
        if (totalMatches > 1) {
            response += `\n\nI found ${totalMatches} related answers. Would you like me to show you the others as well?`;
        }

        return {
            text: response,
            metadata: {
                similarity: similarity,
                category: bestMatch.category,
                confidence: bestMatch.similarity > 0.7 ? 'High' : bestMatch.similarity > 0.4 ? 'Medium' : 'Low'
            }
        };
    }

    // Generate fallback response when no good matches found
    generateFallbackResponse(query, intentInfo) {
        const intent = intentInfo.intent;
        
        const fallbackResponses = {
            'question': "I understand you're asking a question, but I couldn't find a specific answer in our FAQ. Could you try rephrasing your question or contact our support team?",
            'request': "I see you're looking for help with something. While I couldn't find an exact match, our customer support team would be happy to assist you directly.",
            'problem': "I notice you might be experiencing an issue. For technical problems not covered in our FAQ, please contact our support team with specific details.",
            'account': "For account-related questions not covered in our FAQ, please log into your account or contact customer support for personalized assistance.",
            'order': "For specific order inquiries, please check your order status in your account or contact customer support with your order number.",
            'general': "I couldn't find a specific answer to your question. Please try different keywords or contact our customer support team for personalized help."
        };

        return fallbackResponses[intent] || fallbackResponses['general'];
    }

    // Add message to chat
    addMessage(text, sender, metadata = null) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;

        const avatarDiv = document.createElement('div');
        avatarDiv.className = 'message-avatar';
        avatarDiv.innerHTML = sender === 'bot' ? '<i class="fas fa-robot"></i>' : '<i class="fas fa-user"></i>';

        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';

        const textDiv = document.createElement('div');
        textDiv.className = 'message-text';
        textDiv.textContent = text;

        const timeDiv = document.createElement('div');
        timeDiv.className = 'message-time';
        timeDiv.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        contentDiv.appendChild(textDiv);
        contentDiv.appendChild(timeDiv);

        // Add metadata for bot responses
        if (sender === 'bot' && metadata) {
            const metaDiv = document.createElement('div');
            metaDiv.className = 'message-match-info';
            metaDiv.innerHTML = `
                <span class="match-score">Match: ${metadata.similarity}%</span> • 
                Category: ${metadata.category} • 
                Confidence: ${metadata.confidence}
            `;
            contentDiv.appendChild(metaDiv);
        }

        messageDiv.appendChild(avatarDiv);
        messageDiv.appendChild(contentDiv);

        this.chatMessages.appendChild(messageDiv);
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }

    // Set processing state
    setProcessingState(isProcessing) {
        if (isProcessing) {
            this.statusIndicator.textContent = 'Processing...';
            this.statusIndicator.className = 'status-processing';
            this.sendButton.disabled = true;
            this.sendButton.innerHTML = '<div class="loading-spinner"></div>';
        } else {
            this.statusIndicator.textContent = 'Ready';
            this.statusIndicator.className = 'status-ready';
            this.sendButton.disabled = false;
            this.sendButton.innerHTML = '<i class="fas fa-paper-plane"></i>';
        }
    }

    // Update analytics display
    updateAnalytics(results, processingTime) {
        this.tokenCount.textContent = results.processedQuery.tokens.length;
        this.cleanedWords.textContent = results.processedQuery.wordCount;
        
        if (results.bestMatch) {
            this.bestScore.textContent = (results.bestMatch.similarity * 100).toFixed(1) + '%';
            this.confidence.textContent = results.bestMatch.similarity > 0.7 ? 'High' : 
                                        results.bestMatch.similarity > 0.4 ? 'Medium' : 'Low';
            this.matchedCategory.textContent = results.bestMatch.category;
        } else {
            this.bestScore.textContent = '0%';
            this.confidence.textContent = 'Low';
            this.matchedCategory.textContent = 'None';
        }

        this.detectedIntent.textContent = results.intent.intent;

        // Update processing steps
        const steps = this.nlp.generateProcessingReport(results.query, results, processingTime);
        this.processingSteps.innerHTML = steps.map(step => 
            `<div class="step-item">${step}</div>`
        ).join('');
    }

    // Setup analytics panel
    setupAnalytics() {
        // Initially collapsed on mobile
        if (window.innerWidth < 768) {
            this.analyticsPanel.classList.add('collapsed');
        }
    }

    // Render FAQ list
    renderFAQList(filteredFAQs = null) {
        const faqs = filteredFAQs || this.faqData;
        
        this.faqList.innerHTML = faqs.map(faq => `
            <div class="faq-item" data-category="${faq.category}">
                <div class="faq-question">
                    <span>${faq.question}</span>
                    <span class="faq-category-tag">${faq.category}</span>
                    <i class="fas fa-chevron-down"></i>
                </div>
                <div class="faq-answer">
                    ${faq.answer}
                </div>
            </div>
        `).join('');

        // Add click handlers for accordion
        this.faqList.querySelectorAll('.faq-question').forEach(question => {
            question.addEventListener('click', () => {
                const item = question.parentElement;
                item.classList.toggle('active');
            });
        });
    }

    // Filter FAQs by search term
    filterFAQs() {
        const searchTerm = this.faqSearch.value.toLowerCase();
        
        if (!searchTerm) {
            this.renderFAQList();
            return;
        }

        const filtered = this.faqData.filter(faq => 
            faq.question.toLowerCase().includes(searchTerm) ||
            faq.answer.toLowerCase().includes(searchTerm) ||
            faq.keywords.some(keyword => keyword.includes(searchTerm))
        );

        this.renderFAQList(filtered);
    }

    // Filter FAQs by category
    filterByCategory(category) {
        // Update active category button
        this.categoryButtons.forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-category="${category}"]`).classList.add('active');

        if (category === 'all') {
            this.renderFAQList();
        } else {
            const filtered = this.faqData.filter(faq => faq.category === category);
            this.renderFAQList(filtered);
        }
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing FAQ Assistant...');
    try {
        new FAQAssistant();
        console.log('FAQ Assistant initialized successfully');
    } catch (error) {
        console.error('Error initializing FAQ Assistant:', error);
    }
});