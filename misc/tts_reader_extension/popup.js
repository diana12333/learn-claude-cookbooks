// popup.js — Settings persistence

document.addEventListener("DOMContentLoaded", () => {
    // Load saved settings
    chrome.storage.local.get(
        {
            anthropicKey: "",
            openaiKey: "",
            voice: "nova",
            speed: "1.0",
            mode: "normal",
        },
        (s) => {
            document.getElementById("anthropicKey").value = s.anthropicKey;
            document.getElementById("openaiKey").value = s.openaiKey;
            document.getElementById("voice").value = s.voice;
            document.getElementById("speed").value = String(s.speed);
            setMode(s.mode);
        }
    );

    // Mode card interaction
    document.querySelectorAll(".mode-card").forEach((card) => {
        card.addEventListener("click", () => {
            const radio = card.querySelector("input[type='radio']");
            if (radio) {
                radio.checked = true;
                setMode(radio.value);
            }
        });
    });

    // Save
    document.getElementById("save").addEventListener("click", () => {
        const mode = document.querySelector("input[name='mode']:checked")?.value || "normal";

        const settings = {
            anthropicKey: document.getElementById("anthropicKey").value.trim(),
            openaiKey: document.getElementById("openaiKey").value.trim(),
            voice: document.getElementById("voice").value,
            speed: parseFloat(document.getElementById("speed").value),
            mode,
        };

        chrome.storage.local.set(settings, () => {
            const msg = document.getElementById("saved-msg");
            msg.textContent = "Settings saved ✓";
            setTimeout(() => {
                msg.textContent = "";
            }, 2000);
        });
    });
});

function setMode(mode) {
    document.querySelectorAll(".mode-card").forEach((card) => {
        card.classList.toggle("selected", card.dataset.mode === mode);
    });
}
