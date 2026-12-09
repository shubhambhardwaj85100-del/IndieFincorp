(() => {
  const API_URL = "https://YOUR-WORKER.workers.dev"; // apna Worker URL daalein

  const box = document.createElement("section");
  box.id = "ai-analyst";
  box.innerHTML = `
    <style>
      #ai-analyst{max-width:720px;margin:48px auto;padding:0 16px;font:inherit;color:inherit}
      #ai-analyst textarea,#ai-analyst button{font:inherit;border-radius:6px;padding:12px}
      #ai-analyst textarea{width:100%;box-sizing:border-box;background:transparent;color:inherit;border:1px solid currentColor}
      #ai-analyst button{margin-top:8px;cursor:pointer;background:transparent;color:inherit;border:2px solid currentColor}
      #ai-analyst button:disabled{opacity:.5}
      #ai-analyst output{display:block;margin-top:16px;white-space:pre-wrap;line-height:1.6}
    </style>
    <h2>Help / मदद</h2>
    <label for="ai-q">Apna sawaal Hindi ya English mein likhein</label>
    <textarea id="ai-q" rows="3" maxlength="500" placeholder="Example: Aaj Nifty ka kya haal hai?"></textarea>
    <button type="button">Poochhein / Ask</button>
    <output aria-live="polite"></output>
    <small>AI output may be wrong and market data may be delayed. Not investment advice.</small>`;

  const footer = document.querySelector("footer");
  footer ? footer.before(box) : document.body.append(box);

  const input = box.querySelector("textarea");
  const button = box.querySelector("button");
  const out = box.querySelector("output");

  button.addEventListener("click", async () => {
    const question = input.value.trim();
    if (!question) { out.textContent = "Pehle apna question likhein."; return; }
    button.disabled = true;
    out.textContent = "Soch raha hoon…";
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const data = await res.json();
      out.textContent = data.answer || data.error;
      for (const url of data.sources || []) {
        const link = Object.assign(document.createElement("a"), { href: url, textContent: new URL(url).hostname, target: "_blank", rel: "noopener" });
        link.style.cssText = "display:block;color:inherit";
        out.append(link);
      }
    } catch {
      out.textContent = "Connection nahi ho paya. Dobara try karein.";
    }
    button.disabled = false;
  });
})();
