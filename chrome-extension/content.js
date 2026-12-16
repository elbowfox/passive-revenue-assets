// content.js - Injects UI on selection
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "showRewriter") {
    showPopup(request.text);
  }
});

function showPopup(originalText) {
  const existing = document.getElementById("toneshift-popup");
  if (existing) existing.remove();

  const popup = document.createElement("div");
  popup.id = "toneshift-popup";
  popup.innerHTML = `
    <div class="ts-header">ToneShift AI <span class="ts-close">×</span></div>
    <select id="ts-tone">
      <option value="professional">Professional</option>
      <option value="casual">Casual</option>
      <option value="concise">Concise</option>
      <option value="persuasive">Persuasive</option>
      <option value="friendly">Friendly</option>
      <option value="formal">Formal</option>
    </select>
    <textarea id="ts-original" readonly>${originalText}</textarea>
    <button id="ts-rewrite">Rewrite</button>
    <textarea id="ts-result" placeholder="Rewritten text will appear here..."></textarea>
    <button id="ts-copy">Copy</button>
    <div class="ts-status"></div>
  `;
  document.body.appendChild(popup);

  popup.style.position = "fixed";
  popup.style.top = "100px";
  popup.style.right = "20px";
  popup.style.zIndex = "999999";

  popup.querySelector(".ts-close").onclick = () => popup.remove();

  popup.querySelector("#ts-rewrite").onclick = async () => {
    const tone = popup.querySelector("#ts-tone").value;
    const status = popup.querySelector(".ts-status");
    status.textContent = "Rewriting...";

    chrome.runtime.sendMessage({ action: "checkLicense" }, async (resp) => {
      if (!resp.isPro && resp.uses >= 10) {
        status.textContent = "Daily limit reached. Upgrade for unlimited.";
        return;
      }
      const apiKey = await getApiKey();
      if (!apiKey) {
        status.textContent = "Set OpenAI API key in extension options.";
        return;
      }
      try {
        const response = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [{
              role: "system",
              content: `Rewrite the following text in a ${tone} tone. Keep meaning intact. Output only the rewritten text.`
            }, {
              role: "user",
              content: originalText
            }],
            max_tokens: 500
          })
        });
        const data = await response.json();
        const rewritten = data.choices[0].message.content.trim();
        popup.querySelector("#ts-result").value = rewritten;
        status.textContent = "Done!";
        chrome.runtime.sendMessage({ action: "incrementUse" });
      } catch (e) {
        status.textContent = "Error: " + e.message;
      }
    });
  };

  popup.querySelector("#ts-copy").onclick = () => {
    const result = popup.querySelector("#ts-result").value;
    navigator.clipboard.writeText(result);
    popup.querySelector(".ts-status").textContent = "Copied!";
  };
}

async function getApiKey() {
  return new Promise(resolve => {
    chrome.storage.local.get("openaiKey", data => resolve(data.openaiKey || ""));
  });
}
