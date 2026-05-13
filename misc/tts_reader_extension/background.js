// background.js — Service Worker
// Handles API calls to Claude (preprocessing/summarization) and OpenAI TTS.
// Sends audio chunks back to the content script as base64 data URLs.

const CLAUDE_API = "https://api.anthropic.com/v1/messages";
const OPENAI_TTS_API = "https://api.openai.com/v1/audio/speech";

// ── Context menu ──────────────────────────────────────────────────────────────

chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: "tts-read",
        title: "Read with TTS Reader",
        contexts: ["selection"],
    });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === "tts-read" && info.selectionText) {
        chrome.tabs.sendMessage(tab.id, {
            action: "readText",
            text: info.selectionText,
        });
    }
});

// ── Message handler ───────────────────────────────────────────────────────────

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.action === "processAndSpeak") {
        processAndSpeak(msg.text, sender.tab.id);
        sendResponse({ ok: true });
        return true;
    }
});

// ── Settings ──────────────────────────────────────────────────────────────────

function getSettings() {
    return new Promise((resolve) => {
        chrome.storage.local.get(
            {
                anthropicKey: "",
                openaiKey: "",
                voice: "nova",
                speed: 1.0,
                mode: "normal",
            },
            resolve
        );
    });
}

// ── Claude preprocessing ──────────────────────────────────────────────────────

async function preprocessWithClaude(text, settings) {
    if (!settings.anthropicKey) return text;

    const isClean = settings.mode === "clean";
    const system = isClean
        ? "You are a text cleaner for text-to-speech. Remove navigation menus, ads, social share buttons, repetitive headers, URLs, and any non-article noise. Preserve all meaningful content. Return only the cleaned text."
        : "You are a summarizer for audio listening. Summarize the text into 3–5 key points as complete, conversational sentences. No bullet points or markdown — flowing prose only. Under 300 words.";

    const res = await fetch(CLAUDE_API, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "x-api-key": settings.anthropicKey,
            "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
            model: "claude-haiku-4-5",
            max_tokens: settings.mode === "summary" ? 1024 : 4096,
            system,
            messages: [{ role: "user", content: text.slice(0, 12000) }],
        }),
    });

    if (!res.ok) return text;
    const data = await res.json();
    return data.content[0].text;
}

// ── Text chunking ─────────────────────────────────────────────────────────────

function splitIntoChunks(text, maxChars = 2000) {
    const chunks = [];
    const paragraphs = text.split(/\n{2,}/);
    let current = "";

    for (const raw of paragraphs) {
        const para = raw.trim();
        if (!para) continue;

        if (current.length + para.length + 2 <= maxChars) {
            current = current ? `${current}\n\n${para}` : para;
        } else {
            if (current) chunks.push(current);

            if (para.length > maxChars) {
                // Split by sentences
                const sentences = para.match(/[^.!?]+[.!?]+/g) || [para];
                let sentChunk = "";
                for (const s of sentences) {
                    if (sentChunk.length + s.length <= maxChars) {
                        sentChunk += " " + s;
                    } else {
                        if (sentChunk.trim()) chunks.push(sentChunk.trim());
                        sentChunk = s;
                    }
                }
                current = sentChunk.trim();
            } else {
                current = para;
            }
        }
    }

    if (current.trim()) chunks.push(current.trim());
    return chunks.filter(Boolean);
}

// ── OpenAI TTS ────────────────────────────────────────────────────────────────

async function textToSpeech(text, settings) {
    const res = await fetch(OPENAI_TTS_API, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${settings.openaiKey}`,
        },
        body: JSON.stringify({
            model: "tts-1",
            input: text,
            voice: settings.voice,
            speed: settings.speed,
            response_format: "mp3",
        }),
    });

    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error?.message || `TTS API error ${res.status}`);
    }

    const buf = await res.arrayBuffer();
    // Convert to base64 data URL
    const bytes = new Uint8Array(buf);
    let binary = "";
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    return `data:audio/mp3;base64,${btoa(binary)}`;
}

// ── Main pipeline ─────────────────────────────────────────────────────────────

async function processAndSpeak(text, tabId) {
    const send = (msg) => chrome.tabs.sendMessage(tabId, msg).catch(() => {});

    const settings = await getSettings();

    if (!settings.openaiKey) {
        send({ action: "ttsError", error: "OpenAI API key not set. Open the extension popup to configure." });
        return;
    }

    send({ action: "ttsStatus", status: "Processing…" });

    try {
        let processed = text;

        if (settings.anthropicKey && (settings.mode === "clean" || settings.mode === "summary")) {
            const label = settings.mode === "summary" ? "Summarizing with Claude…" : "Cleaning text with Claude…";
            send({ action: "ttsStatus", status: label });
            processed = await preprocessWithClaude(text, settings);

            if (settings.mode === "summary") {
                send({ action: "ttsSummary", summary: processed });
            }
        }

        const chunks = splitIntoChunks(processed);
        send({ action: "ttsReady", totalChunks: chunks.length });

        for (let i = 0; i < chunks.length; i++) {
            send({ action: "ttsStatus", status: `Converting audio ${i + 1}/${chunks.length}…` });
            const audioUrl = await textToSpeech(chunks[i], settings);
            send({ action: "ttsChunk", audioUrl, chunkIndex: i, totalChunks: chunks.length });
        }

        send({ action: "ttsDone" });
    } catch (err) {
        send({ action: "ttsError", error: err.message });
    }
}
