export default async function handler(req, res) {
  // 1. Allow browser requests from your Google Classroom / web app (CORS)
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(200).send("Speaking Buddy Vercel Relay is active!");
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "Missing GEMINI_API_KEY in Vercel Environment Variables." });
    }

    const { model, payload } = req.body || {};
    const targetModel = model || "gemini-3.5-flash-lite";
    const googleUrl = `https://generativelanguage.googleapis.com/v1beta/models/${targetModel}:generateContent?key=${apiKey}`;

    const googleResponse = await fetch(googleUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const responseText = await googleResponse.text();
    res.status(googleResponse.status).setHeader("Content-Type", "application/json");
    return res.send(responseText);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}