// content.js — Page-level UI: floating read button + audio player
// Communicates with background.js for API calls.

(function () {
    "use strict";

    // ── State ─────────────────────────────────────────────────────────────

    let audioQueue = []; // Sparse array: index → { audioUrl, text }
    let currentIndex = 0;
    let totalChunks = 0;
    let loadedCount = 0;
    let currentAudio = null;
    let isPlaying = false;

    // ── Floating "Read" button ────────────────────────────────────────────

    document.addEventListener("mouseup", (e) => {
        const sel = window.getSelection();
        const txt = sel?.toString().trim();
        if (txt && txt.length > 20) {
            showReadBtn(e.clientX, e.clientY, txt);
        }
    });

    document.addEventListener("mousedown", (e) => {
        const btn = document.getElementById("tts-read-btn");
        if (btn && !btn.contains(e.target)) btn.remove();
    });

    function showReadBtn(x, y, text) {
        document.getElementById("tts-read-btn")?.remove();

        const btn = document.createElement("button");
        btn.id = "tts-read-btn";
        btn.innerHTML =
            `<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">` +
            `<path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/>` +
            `</svg> Read`;

        Object.assign(btn.style, {
            left: `${Math.min(x + 8, window.innerWidth - 110)}px`,
            top: `${Math.max(y - 46, 8)}px`,
        });

        btn.addEventListener("click", () => {
            btn.remove();
            startReading(text);
        });

        document.body.appendChild(btn);
        setTimeout(() => btn.remove(), 4000);
    }

    // ── Player UI ─────────────────────────────────────────────────────────

    function getPlayer() {
        return document.getElementById("tts-player");
    }

    function createPlayer() {
        if (getPlayer()) return;

        const el = document.createElement("div");
        el.id = "tts-player";
        el.innerHTML = `
      <div class="tts-header">
        <div class="tts-title">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" style="color:#a78bfa">
            <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
          </svg>
          TTS Reader
        </div>
        <button class="tts-close" id="tts-close" title="Close">✕</button>
      </div>
      <div class="tts-status" id="tts-status">Initializing…</div>
      <div class="tts-progress-wrap">
        <div class="tts-progress-bar" id="tts-progress-bar" style="width:0%"></div>
      </div>
      <div class="tts-controls">
        <button class="tts-btn" id="tts-prev" title="Previous chunk">⏮</button>
        <button class="tts-btn tts-play-btn" id="tts-playpause" title="Play / Pause">⏸</button>
        <button class="tts-btn" id="tts-stop" title="Stop">⏹</button>
        <div class="tts-speed-wrap">
          <span class="tts-speed-label">Speed</span>
          <select id="tts-speed">
            <option value="0.75">0.75×</option>
            <option value="1.0" selected>1×</option>
            <option value="1.25">1.25×</option>
            <option value="1.5">1.5×</option>
            <option value="2.0">2×</option>
          </select>
        </div>
      </div>
    `;

        document.body.appendChild(el);

        document.getElementById("tts-close").addEventListener("click", closePlayer);
        document.getElementById("tts-stop").addEventListener("click", stopReading);
        document.getElementById("tts-playpause").addEventListener("click", togglePlayPause);
        document.getElementById("tts-prev").addEventListener("click", prevChunk);
        document.getElementById("tts-speed").addEventListener("change", (e) => {
            if (currentAudio) currentAudio.playbackRate = parseFloat(e.target.value);
        });
    }

    function setStatus(text) {
        const el = document.getElementById("tts-status");
        if (el) el.textContent = text;
    }

    function setProgress(idx, total) {
        const bar = document.getElementById("tts-progress-bar");
        if (bar && total > 0) bar.style.width = `${((idx + 1) / total) * 100}%`;
    }

    // ── Playback ──────────────────────────────────────────────────────────

    function playChunk(index) {
        if (index >= totalChunks) {
            setStatus("Done ✓");
            setProgress(totalChunks - 1, totalChunks);
            return;
        }

        const item = audioQueue[index];
        if (!item) {
            // Chunk not yet loaded — poll
            setStatus(`Waiting for audio chunk ${index + 1}/${totalChunks}…`);
            setTimeout(() => playChunk(index), 400);
            return;
        }

        if (currentAudio) {
            currentAudio.pause();
            currentAudio.onended = null;
        }

        const speed = parseFloat(document.getElementById("tts-speed")?.value || "1.0");
        const audio = new Audio(item.audioUrl);
        audio.playbackRate = speed;
        currentAudio = audio;
        isPlaying = true;
        currentIndex = index;

        setStatus(`Playing ${index + 1} of ${totalChunks}`);
        setProgress(index, totalChunks);
        document.getElementById("tts-playpause").textContent = "⏸";

        audio.play().catch((err) => setStatus(`Playback error: ${err.message}`));
        audio.onended = () => playChunk(currentIndex + 1);
    }

    function togglePlayPause() {
        if (!currentAudio) return;
        if (isPlaying) {
            currentAudio.pause();
            isPlaying = false;
            document.getElementById("tts-playpause").textContent = "▶";
        } else {
            currentAudio.play();
            isPlaying = true;
            document.getElementById("tts-playpause").textContent = "⏸";
        }
    }

    function prevChunk() {
        const target = Math.max(0, currentIndex - 1);
        playChunk(target);
    }

    function stopReading() {
        if (currentAudio) {
            currentAudio.pause();
            currentAudio.onended = null;
            currentAudio = null;
        }
        isPlaying = false;
        setStatus("Stopped");
        document.getElementById("tts-playpause").textContent = "▶";
        setProgress(-1, 1); // reset
        const bar = document.getElementById("tts-progress-bar");
        if (bar) bar.style.width = "0%";
    }

    function closePlayer() {
        stopReading();
        getPlayer()?.remove();
    }

    // ── Entry point ───────────────────────────────────────────────────────

    function startReading(text) {
        audioQueue = [];
        currentIndex = 0;
        totalChunks = 0;
        loadedCount = 0;

        createPlayer();
        setStatus("Processing…");

        chrome.runtime.sendMessage({ action: "processAndSpeak", text });
    }

    // ── Background message handler ────────────────────────────────────────

    chrome.runtime.onMessage.addListener((msg) => {
        switch (msg.action) {
            case "readText":
                startReading(msg.text);
                break;

            case "ttsStatus":
                setStatus(msg.status);
                break;

            case "ttsSummary":
                // Summary mode: show text briefly before audio starts
                console.info("[TTS Reader] Summary:\n", msg.summary);
                break;

            case "ttsReady":
                totalChunks = msg.totalChunks;
                audioQueue = new Array(totalChunks).fill(null);
                setStatus(`Loading ${totalChunks} audio chunk(s)…`);
                break;

            case "ttsChunk":
                audioQueue[msg.chunkIndex] = msg;
                loadedCount++;
                setStatus(`Loading audio ${loadedCount}/${totalChunks}…`);
                // Kick off playback as soon as chunk 0 arrives
                if (msg.chunkIndex === 0 && !isPlaying) {
                    playChunk(0);
                }
                break;

            case "ttsDone":
                // All chunks delivered — playback will continue naturally
                break;

            case "ttsError":
                setStatus(`⚠ ${msg.error}`);
                break;
        }
    });
})();
