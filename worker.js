// Cloudflare Worker. Secret ANTHROPIC_API_KEY dashboard mein add karein.
const ORIGIN = "https://shubhambhardwaj85100-del.github.io";
const SYSTEM = `You are IndieFincorp's help agent for website visitors.
Answer in one short sentence; for market questions use up to three. If the user writes in Hindi or Hinglish, reply the same way;
if in English, reply in English. For anything about markets, stocks, indices or prices, search the web first, and state the date and time of each figure.
Prices may be delayed. Never invent prices, figures or product features.
Site facts: AI financial analysis and slide generation; listed as free; access is not open yet.
Do not give buy, sell or hold advice.`;

export default {
  async fetch(request, env) {
    const headers = {
      "Access-Control-Allow-Origin": ORIGIN,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };
    const reply = (body, status = 200) => Response.json(body, { status, headers });

    if (request.method === "OPTIONS") return new Response(null, { headers });
    if (request.method !== "POST" || request.headers.get("Origin") !== ORIGIN)
      return reply({ error: "Not allowed" }, 403);

    let question;
    try { ({ question } = await request.json()); } catch { return reply({ error: "Bad request" }, 400); }
    if (typeof question !== "string" || !question.trim() || question.length > 500)
      return reply({ error: "Question 1 se 500 characters ka hona chahiye." }, 400);

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-haiku-5-5",
        max_tokens: 1000,
        system: SYSTEM + "\nCurrent time (UTC): " + new Date().toISOString(),
        tools: [{ type: "web_search_20250305", name: "web_search", max_uses: 3 }],
        messages: [{ role: "user", content: question }],
      }),
    });
    if (!res.ok) return reply({ error: "AI abhi available nahi hai." }, 502);

    const data = await res.json();
    const last = data.content.map(b => b.type).lastIndexOf("web_search_tool_result");
    const text = data.content.slice(last + 1).filter(b => b.type === "text");
    const sources = [...new Set(text.flatMap(b => b.citations || []).map(c => c.url))];
    return reply({ answer: text.map(b => b.text).join(""), sources });
  },
};
