// NLP Processing Library for FAQ System
class NLPProcessor {
    constructor() {
        this.stopWords = new Set([
            'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from',
            'has', 'he', 'in', 'is', 'it', 'its', 'of', 'on', 'that', 'the',
            'to', 'was', 'will', 'with', 'would', 'you', 'your', 'i', 'me',
            'my', 'we', 'our', 'they', 'them', 'their', 'what', 'which', 'who',
            'when', 'where', 'why', 'how', 'can', 'could', 'should', 'may',
            'might', 'do', 'does', 'did', 'have', 'had', 'am', 'been', 'being'
        ]);
        
        this.stemDict = {
            'running': 'run', 'runs': 'run', 'ran': 'run',
            'shipping': 'ship', 'shipped': 'ship', 'ships': 'ship',
            'ordering': 'order', 'ordered': 'order', 'orders': 'order',
            'returning': 'return', 'returned': 'return', 'returns': 'return',
            'tracking': 'track', 'tracked': 'track', 'tracks': 'track',
            'paying': 'pay', 'paid': 'pay', 'pays': 'pay', 'payment': 'pay',
            'refunding': 'refund', 'refunded': 'refund', 'refunds': 'refund',
            'buying': 'buy', 'bought': 'buy', 'buys': 'buy',
            'selling': 'sell', 'sold': 'sell', 'sells': 'sell',
            'working': 'work', 'worked': 'work', 'works': 'work',
            'helping': 'help', 'helped': 'help', 'helps': 'help',
            'getting': 'get', 'got': 'get', 'gets': 'get',
            'making': 'make', 'made': 'make', 'makes': 'make',
            'taking': 'take', 'took': 'take', 'takes': 'take',
            'coming': 'come', 'came': 'come', 'comes': 'come',
            'going': 'go', 'went': 'go', 'goes': 'go'
        };
        
        this.intents = {
            'question': ['what', 'how', 'when', 'where', 'why', 'which', 'who'],
            'request': ['can', 'could', 'would', 'please', 'help', 'need', 'want'],
            'problem': ['issue', 'problem', 'error', 'wrong', 'broken', 'not working'],
            'information': ['tell', 'explain', 'show', 'describe', 'info', 'about'],
            'policy': ['policy', 'rule', 'term', 'condition', 'agreement'],
            'account': ['account', 'profile', 'login', 'password', 'register'],
            'order': ['order', 'purchase', 'buy', 'cart', 'checkout'],
            'shipping': ['ship', 'delivery', 'send', 'receive', 'tracking'],
            'payment': ['pay', 'payment', 'card', 'billing', 'charge', 'refund'],
            'return': ['return', 'exchange', 'refund', 'cancel']
        };
    }

    // Tokenize text into words
    tokenize(text) {
        if (!text || typeof text !== 'string') return [];
        
        // Convert to lowercase and split by non-word characters
        return text.toLowerCase()
            .replace(/[^\w\s]/g, ' ')
            .split(/\s+/)
            .filter(token => token.length > 0);
    }

    // Remove stop words
    removeStopWords(tokens) {
        return tokens.filter(token => !this.stopWords.has(token));
    }

    // Simple stemming using dictionary
    stem(word) {
        return this.stemDict[word] || word;
    }

    // Apply stemming to all tokens
    stemTokens(tokens) {
        return tokens.map(token => this.stem(token));
    }

    // Clean and preprocess text
    preprocess(text, options = {}) {
        const {
            enableStopWords = true,
            enableStemming = true,
            minWordLength = 2
        } = options;

        // Tokenize
        let tokens = this.tokenize(text);
        
        // Remove stop words if enabled
        if (enableStopWords) {
            tokens = this.removeStopWords(tokens);
        }
        
        // Apply stemming if enabled
        if (enableStemming) {
            tokens = this.stemTokens(tokens);
        }
        
        // Filter by minimum word length
        tokens = tokens.filter(token => token.length >= minWordLength);
        
        return {
            original: text,
            tokens: tokens,
            processed: tokens.join(' '),
            wordCount: tokens.length
        };
    }

    // Calculate TF (Term Frequency)
    calculateTF(tokens) {
        const tf = {};
        const totalTokens = tokens.length;
        
        for (const token of tokens) {
            tf[token] = (tf[token] || 0) + 1;
        }
        
        // Normalize by total tokens
        for (const token in tf) {
            tf[token] = tf[token] / totalTokens;
        }
        
        return tf;
    }

    // Calculate IDF (Inverse Document Frequency)
    calculateIDF(documents) {
        const idf = {};
        const totalDocs = documents.length;
        
        // Get all unique terms
        const allTerms = new Set();
        documents.forEach(doc => {
            doc.tokens.forEach(token => allTerms.add(token));
        });
        
        // Calculate IDF for each term
        for (const term of allTerms) {
            const docsWithTerm = documents.filter(doc => 
                doc.tokens.includes(term)
            ).length;
            
            idf[term] = Math.log(totalDocs / (docsWithTerm + 1));
        }
        
        return idf;
    }

    // Calculate TF-IDF vectors
    calculateTFIDF(documents) {
        const idf = this.calculateIDF(documents);
        
        return documents.map(doc => {
            const tf = this.calculateTF(doc.tokens);
            const tfidf = {};
            
            for (const token of doc.tokens) {
                tfidf[token] = tf[token] * (idf[token] || 0);
            }
            
            return {
                ...doc,
                tfidf: tfidf
            };
        });
    }

    // Calculate cosine similarity between two TF-IDF vectors
    cosineSimilarity(vector1, vector2) {
        const keys1 = Object.keys(vector1);
        const keys2 = Object.keys(vector2);
        const allKeys = new Set([...keys1, ...keys2]);
        
        let dotProduct = 0;
        let magnitude1 = 0;
        let magnitude2 = 0;
        
        for (const key of allKeys) {
            const val1 = vector1[key] || 0;
            const val2 = vector2[key] || 0;
            
            dotProduct += val1 * val2;
            magnitude1 += val1 * val1;
            magnitude2 += val2 * val2;
        }
        
        magnitude1 = Math.sqrt(magnitude1);
        magnitude2 = Math.sqrt(magnitude2);
        
        if (magnitude1 === 0 || magnitude2 === 0) {
            return 0;
        }
        
        return dotProduct / (magnitude1 * magnitude2);
    }

    // Detect intent from text
    detectIntent(tokens) {
        const intentScores = {};
        
        for (const [intent, keywords] of Object.entries(this.intents)) {
            let score = 0;
            
            for (const token of tokens) {
                if (keywords.includes(token)) {
                    score += 1;
                }
                
                // Check for partial matches
                for (const keyword of keywords) {
                    if (token.includes(keyword) || keyword.includes(token)) {
                        score += 0.5;
                    }
                }
            }
            
            // Normalize by keyword count
            intentScores[intent] = score / keywords.length;
        }
        
        // Find the intent with highest score
        const bestIntent = Object.entries(intentScores)
            .reduce((best, [intent, score]) => 
                score > best.score ? { intent, score } : best,
                { intent: 'general', score: 0 }
            );
        
        return {
            intent: bestIntent.intent,
            confidence: Math.min(bestIntent.score, 1.0),
            allScores: intentScores
        };
    }

    // Find similar text using various similarity measures
    findSimilar(queryText, documents, options = {}) {
        const {
            threshold = 0.3,
            maxResults = 5,
            enableStopWords = true,
            enableStemming = true
        } = options;

        // Preprocess query
        const queryProcessed = this.preprocess(queryText, {
            enableStopWords,
            enableStemming
        });

        // Preprocess documents
        const docsProcessed = documents.map((doc, index) => ({
            ...this.preprocess(doc.question, { enableStopWords, enableStemming }),
            originalIndex: index,
            answer: doc.answer,
            category: doc.category || 'general'
        }));

        // Calculate TF-IDF
        const allDocs = [queryProcessed, ...docsProcessed];
        const tfidfDocs = this.calculateTFIDF(allDocs);
        
        const queryTFIDF = tfidfDocs[0].tfidf;
        const docsTFIDF = tfidfDocs.slice(1);

        // Calculate similarities
        const similarities = docsTFIDF.map(doc => {
            const similarity = this.cosineSimilarity(queryTFIDF, doc.tfidf);
            
            return {
                similarity: similarity,
                document: documents[doc.originalIndex],
                category: doc.category,
                processedQuery: queryProcessed,
                processedDoc: doc
            };
        });

        // Sort by similarity and filter by threshold
        const results = similarities
            .filter(result => result.similarity >= threshold)
            .sort((a, b) => b.similarity - a.similarity)
            .slice(0, maxResults);

        // Detect intent
        const intentInfo = this.detectIntent(queryProcessed.tokens);

        return {
            query: queryText,
            processedQuery: queryProcessed,
            intent: intentInfo,
            results: results,
            totalMatches: results.length,
            bestMatch: results[0] || null,
            processingStats: {
                originalWords: queryText.split(/\s+/).length,
                processedWords: queryProcessed.tokens.length,
                stopWordsRemoved: queryText.split(/\s+/).length - queryProcessed.tokens.length
            }
        };
    }

    // Enhance query with synonyms and related terms
    expandQuery(tokens) {
        const synonyms = {
            'help': ['assistance', 'support', 'aid'],
            'buy': ['purchase', 'order', 'get'],
            'problem': ['issue', 'trouble', 'error'],
            'fast': ['quick', 'rapid', 'speedy'],
            'money': ['payment', 'cost', 'price'],
            'send': ['ship', 'deliver', 'mail'],
            'get': ['receive', 'obtain', 'acquire']
        };

        const expanded = [...tokens];
        
        for (const token of tokens) {
            if (synonyms[token]) {
                expanded.push(...synonyms[token]);
            }
        }

        return [...new Set(expanded)]; // Remove duplicates
    }

    // Generate processing report
    generateProcessingReport(queryText, results, processingTime) {
        const steps = [];
        
        steps.push(`1. Input: "${queryText}"`);
        steps.push(`2. Tokenized: ${results.processedQuery.tokens.length} tokens`);
        steps.push(`3. Removed stop words: ${results.processingStats.stopWordsRemoved} words`);
        steps.push(`4. Applied stemming to normalize word forms`);
        steps.push(`5. Calculated TF-IDF vectors for similarity`);
        steps.push(`6. Computed cosine similarity with ${results.results.length} matches`);
        steps.push(`7. Detected intent: ${results.intent.intent} (${(results.intent.confidence * 100).toFixed(1)}%)`);
        steps.push(`8. Processing completed in ${processingTime}ms`);

        return steps;
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = NLPProcessor;
} else if (typeof window !== 'undefined') {
    window.NLPProcessor = NLPProcessor;
}