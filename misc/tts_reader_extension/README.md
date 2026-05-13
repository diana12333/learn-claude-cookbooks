# TTS Reader — Chrome Extension

Select any text on any webpage and listen to it with high-quality AI voices.

**Stack:** Claude Haiku (text preprocessing & summarization) + OpenAI TTS (speech synthesis)

## Features

| Feature | Description |
|---|---|
| Select & Read | Highlight text → floating **Read** button → instant playback |
| Context menu | Right-click selection → "Read with TTS Reader" |
| Normal mode | Reads selected text exactly as-is |
| Clean mode | Claude removes ads, navigation, and noise before reading |
| Summary mode | Claude condenses to key points, then reads them aloud |
| Player controls | Play/pause, stop, previous chunk, adjustable speed |
| Progress bar | Visual indicator across chunked long-form content |

## Installation (Chrome / Brave / Edge)

1. Clone or download this repository
2. Open `chrome://extensions`
3. Enable **Developer mode** (top-right toggle)
4. Click **Load unpacked** → select the `misc/tts_reader_extension/` folder
5. The TTS Reader icon appears in your toolbar

## Configuration

Click the extension icon and enter:

- **OpenAI API Key** — required for TTS. Get one at [platform.openai.com](https://platform.openai.com/api-keys)
- **Anthropic API Key** — optional. Required for Clean and Summary modes. Get one at [console.anthropic.com](https://console.anthropic.com)

Choose your preferred voice and reading mode, then click **Save Settings**.

## Usage

### Method 1 — Floating button
1. Select text on any page (at least 20 characters)
2. A **Read** button appears near the cursor
3. Click it — playback starts automatically

### Method 2 — Right-click menu
1. Select text
2. Right-click → **Read with TTS Reader**

### Player controls
| Button | Action |
|---|---|
| ⏸ / ▶ | Pause / Resume |
| ⏮ | Jump to previous chunk |
| ⏹ | Stop and reset |
| Speed | Change playback rate on-the-fly |
| ✕ | Close player |

## Reading Modes

| Mode | Claude required? | Best for |
|---|---|---|
| Normal | No | Short selections, quick reads |
| Clean | Yes | Web articles with ads/navigation |
| Summary | Yes | Long articles, newsletters, research |

## How It Works

```
Select text
    │
    ▼
[background.js] — Claude Haiku (if clean/summary mode)
    │               ↳ preprocess_text() or summarize_text()
    │
    ▼
Split into ≤2000-char chunks (sentence/paragraph boundaries)
    │
    ▼
OpenAI TTS (tts-1, streaming chunks)
    │
    ▼
[content.js] — Audio queue → plays chunk 0 immediately
                             → pre-loads remaining chunks
```

## Project Structure

```
tts_reader_extension/
├── manifest.json     # Extension manifest (MV3)
├── background.js     # Service worker: Claude + TTS API calls
├── content.js        # Page UI: floating button + audio player
├── styles.css        # Player and button styles
├── popup.html        # Settings popup UI
└── popup.js          # Settings persistence (chrome.storage)
```

## For the Full Python Pipeline

See [`../text_to_speech_reader.ipynb`](../text_to_speech_reader.ipynb) for a Jupyter notebook demonstrating the same pipeline with inline audio playback and file export.
