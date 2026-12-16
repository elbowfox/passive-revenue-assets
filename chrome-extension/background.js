// background.js - Service Worker
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "toneshift",
    title: "ToneShift AI: Rewrite selection",
    contexts: ["selection"]
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "toneshift" && info.selectionText) {
    chrome.tabs.sendMessage(tab.id, { action: "showRewriter", text: info.selectionText });
  }
});

// Handle license check (placeholder - integrate with Gumroad/LemonSqueezy webhook later)
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "checkLicense") {
    chrome.storage.local.get(["licenseKey", "dailyUses", "lastReset"], (data) => {
      const today = new Date().toDateString();
      let uses = data.dailyUses || 0;
      if (data.lastReset !== today) uses = 0;
      const isPro = !!data.licenseKey; // Simple check; validate against backend in production
      sendResponse({ isPro, uses, limit: isPro ? Infinity : 10 });
    });
    return true;
  }
  if (request.action === "incrementUse") {
    chrome.storage.local.get(["dailyUses", "lastReset"], (data) => {
      const today = new Date().toDateString();
      let uses = (data.lastReset === today ? data.dailyUses : 0) + 1;
      chrome.storage.local.set({ dailyUses: uses, lastReset: today });
      sendResponse({ success: true });
    });
    return true;
  }
});
