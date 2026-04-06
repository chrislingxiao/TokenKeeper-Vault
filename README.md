# TokenKeeper Vault

Chrome Extension for secure token management with end-to-end encryption.

## Features

- 🔐 **End-to-End Encryption** - Tokens are encrypted locally before storage
- 📱 **Import/Export** - Backup and restore your tokens
- 🔒 **Auto-Lock** - Automatic lock after inactivity

### 🚧 Planned Features (Phase 2)

- 📋 **Smart Token Detection** - Auto-detect tokens from clipboard, MD, TXT files
- 🖼️ **OCR Support** - Extract tokens from screenshots using Tesseract.js
- 🌐 **Auto-Fill** - Content script detects API key input fields on websites

## Development

```bash
# Install dependencies
npm install

# Development mode
npm run dev

# Build for production
npm run build
```

## Load Extension in Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select the `dist` folder

## Project Structure

```
src/
├── core/
│   ├── crypto/        # Web Crypto API encryption
│   ├── storage/       # chrome.storage wrapper
│   ├── sync/          # Sync logic (future)
│   └── types/         # TypeScript types
├── ui/
│   ├── components/    # React components
│   ├── screens/       # Screen components
│   └── styles/        # Tailwind styles
├── extension/
│   ├── background/    # Service worker
│   ├── content/       # Content script
│   ├── popup/         # Popup UI
│   └── options/       # Options page
├── utils/
│   └── tokenExtractor.ts  # Token detection engine
└── store/
    └── index.ts       # Zustand store
```

## Architecture

This extension is a Chrome Extension port of the TokenKeeper desktop app:

- **Storage**: Uses `chrome.storage.local` instead of localStorage
- **Encryption**: Uses Web Crypto API instead of Electron's safeStorage
- **File Access**: Limited to user-selected files (browser security)
- **OCR**: Tesseract.js runs in popup/offscreen document

## License

MIT
