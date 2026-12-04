const collectButton = document.getElementById("collect");
const statusBox = document.getElementById("status");
const outputBox = document.getElementById("output");

collectButton.addEventListener("click", async () => {
  collectButton.disabled = true;
  statusBox.textContent = "確認中…";
  outputBox.textContent = "";

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.id || !tab.url) {
      throw new Error("アクティブなタブを確認できません。");
    }

    const url = new URL(tab.url);
    if (url.hostname !== "x.com" && url.hostname !== "www.x.com") {
      throw new Error("Xのプロフィールまたはタイムラインを開いてください。");
    }

    const capturedAt = new Date().toISOString();
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: collectFromPage,
      args: [tab.url, capturedAt]
    });
    const result = results && results[0] ? results[0].result : null;
    if (!result) {
      throw new Error("ページから結果を受け取れませんでした。");
    }

    statusBox.textContent = result.counts.uniquePosts + "件を確認しました。表示されたJSONはこのポップアップ内だけにあります。";
    outputBox.textContent = JSON.stringify(result, null, 2);
  } catch (error) {
    statusBox.textContent = error && error.message ? error.message : "取得に失敗しました。";
  } finally {
    collectButton.disabled = false;
  }
});

