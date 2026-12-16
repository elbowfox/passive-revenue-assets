document.getElementById("saveKey").onclick = () => {
  const key = document.getElementById("apiKey").value;
  chrome.storage.local.set({ openaiKey: key }, () => {
    document.getElementById("status").textContent = "API key saved.";
  });
};

document.getElementById("saveLicense").onclick = () => {
  const license = document.getElementById("license").value;
  chrome.storage.local.set({ licenseKey: license }, () => {
    document.getElementById("status").textContent = "License activated (validate on backend for production).";
  });
};

chrome.storage.local.get(["openaiKey", "licenseKey"], data => {
  if (data.openaiKey) document.getElementById("apiKey").value = data.openaiKey;
  if (data.licenseKey) document.getElementById("license").value = data.licenseKey;
});
