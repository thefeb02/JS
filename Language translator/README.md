# Language Translator Web Application

A modern, responsive web application for translating text between different languages with support for multiple translation APIs, text-to-speech, and language detection.

## Features

- **Modern UI**: Clean, responsive design that works on desktop and mobile
- **Multiple Translation APIs**: Support for Google Translate, Microsoft Translator, and LibreTranslate
- **Language Detection**: Automatic detection of source language
- **Text-to-Speech**: Listen to both source and translated text
- **Copy to Clipboard**: Easy copying of translations
- **Language Swapping**: Quick swap between source and target languages
- **Character Counter**: Real-time character count with visual feedback
- **Keyboard Shortcuts**: Efficient navigation and controls
- **Settings Panel**: Configure API providers and keys

## Supported Languages

- English
- Spanish
- French
- German
- Italian
- Portuguese
- Russian
- Japanese
- Korean
- Chinese (Simplified)
- Arabic
- Hindi
- Nepali
- Bengali
- Urdu

## Quick Start

1. **Clone or Download** the files to your computer
2. **Open** `index.html` in a web browser
3. **Start translating** immediately with the free demo mode
4. **Configure APIs** (optional) for production use

## File Structure

```
translator/
├── index.html      # Main HTML file
├── style.css       # Styling and responsive design
├── script.js       # JavaScript functionality
└── README.md       # This documentation
```

## Translation APIs Setup

### 1. Google Translate API

**Free Tier**: Limited requests via unofficial endpoint (demo mode)
**Production**: Requires Google Cloud account and API key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable the Google Translate API
4. Create credentials (API key)
5. In the app settings, select "Google Translate" and enter your API key

### 2. Microsoft Translator

**Production**: Requires Azure account and subscription key

1. Go to [Azure Portal](https://portal.azure.com/)
2. Create a "Translator" resource
3. Get your subscription key from the resource
4. In the app settings, select "Microsoft Translator" and enter your key

### 3. LibreTranslate (Recommended for Free Use)

**Free**: No API key required for public instance
**Self-hosted**: Can run your own instance

1. Uses the free public instance at `libretranslate.de`
2. No setup required - works out of the box
3. In the app settings, select "LibreTranslate"

## How to Use

### Basic Translation

1. **Enter text** in the source text area
2. **Select languages** using the dropdown menus
3. **Click "Translate"** or press `Ctrl+Enter`
4. **View translation** in the output area

### Advanced Features

- **Auto-detect**: Set source language to "Auto Detect" for automatic language detection
- **Swap languages**: Click the swap button to reverse source and target languages
- **Copy translation**: Click the copy button to copy translation to clipboard
- **Text-to-speech**: Click the speaker icons to hear the text pronounced
- **Clear text**: Click the X button to clear the input

### Keyboard Shortcuts

- `Ctrl + Enter`: Translate text
- `Ctrl + Shift + T`: Focus on source text area
- `Ctrl + Shift + C`: Copy translation
- `Escape`: Close settings panel

## Configuration

Click the settings button (gear icon) in the bottom-right corner to:

1. **Choose API provider**: Google, Microsoft, or LibreTranslate
2. **Enter API key**: Required for Google and Microsoft APIs
3. **Save settings**: Configuration is saved locally in your browser

## Browser Compatibility

- **Chrome**: Full support
- **Firefox**: Full support
- **Safari**: Full support
- **Edge**: Full support

**Requirements**:
- Modern browser with JavaScript enabled
- Internet connection for API calls
- Web Speech API support for text-to-speech (most modern browsers)

## Troubleshooting

### Translation Not Working

1. **Check internet connection**
2. **Verify API key** (if using Google/Microsoft)
3. **Try different API provider** (switch to LibreTranslate)
4. **Check browser console** for error messages

### Text-to-Speech Not Working

1. **Check browser support** for Web Speech API
2. **Enable audio** in browser settings
3. **Try different language** - some languages may not be supported

### Copy to Clipboard Not Working

1. **Use HTTPS** - clipboard API requires secure connection
2. **Grant permissions** when browser prompts
3. **Try keyboard shortcut** `Ctrl+Shift+C`

## API Rate Limits

### Google Translate (Free)
- Limited requests per day
- May stop working if quota exceeded

### Microsoft Translator
- 2 million characters per month (free tier)
- Higher limits with paid subscription

### LibreTranslate
- No official rate limits on public instance
- May have temporary restrictions during high usage

## Privacy & Security

- **API keys** are stored locally in your browser
- **Text data** is sent to translation services for processing
- **No server-side storage** - everything runs in your browser
- **HTTPS recommended** for secure API communications

## Development

### Local Development

1. Clone the repository
2. Open `index.html` in a web browser
3. No build process required - pure HTML/CSS/JavaScript

### Customization

- **Add languages**: Modify language options in `index.html` and `script.js`
- **Styling**: Edit `style.css` for visual customization
- **API integration**: Extend `script.js` for additional translation services

### Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the MIT License.

## Support

For issues, questions, or feature requests:

1. **Check this README** for common solutions
2. **Test with different APIs** to isolate issues
3. **Check browser console** for technical errors
4. **Verify API credentials** and quotas

## Changelog

### Version 1.0.0
- Initial release
- Support for Google Translate, Microsoft Translator, and LibreTranslate
- Text-to-speech functionality
- Language detection
- Responsive design
- Copy to clipboard
- Settings panel
- Keyboard shortcuts

---

**Made with ❤️ for easy language translation**