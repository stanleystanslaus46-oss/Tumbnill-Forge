const { json, limit, parseImage, geminiImage } = require("../lib/ai");
module.exports = async function handler(req, res) {
  if (req.method !== "POST") return json(res, 405, { error: "Method not allowed." });
  if (!limit(req)) return json(res, 429, { error: "Too many requests. Please wait one minute and try again." });
  const geminiKey = process.env.GEMINI_API_KEY || process.env.GEMINI;
  const routerKey = process.env.OPENROUTER_API_KEY || process.env.OPENROUTER;
  if (!geminiKey || !routerKey) return json(res, 503, { error: "AI providers are not fully configured. Check GEMINI and OPENROUTER in Vercel Environment Variables." });
  try {
    const { title = "", description = "", style = "Creator", emotion = "Curiosity", font = "Anton", accent = "", image = "" } = req.body || {};
    const clean = v => String(v || "").trim().slice(0, 1200);
    const safeTitle = clean(title), safeDescription = clean(description);
    if (!safeTitle && !safeDescription) return json(res, 400, { error: "Add a video title or describe the thumbnail idea." });
    const uploaded = parseImage(image);
    const brief = [
      "Create a detailed visual-generation prompt for a high-click-through YouTube thumbnail.",
      "Return only the prompt, no explanations or markdown.",
      "Canvas: 16:9 landscape, 1280x720 composition.",
      "Video title: " + safeTitle,
      "Video description: " + safeDescription,
      "Visual style: " + clean(style),
      "Emotion: " + clean(emotion),
      "Typography direction: " + clean(font),
      "Accent palette: " + clean(accent),
      uploaded ? "Use the supplied reference photo as the main subject; preserve the person's identity and recognizable features." : "Create a suitable subject and scene for the topic.",
      "Make the composition readable at small size, with strong focal hierarchy and safe margins. Render the title text exactly and legibly: " + safeTitle + ". Do not add watermarks or unrelated text."
    ].join("\n");
    const textResponse = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: "Bearer " + routerKey, "Content-Type": "application/json", "X-OpenRouter-App-Visibility": "hidden" },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL || "openrouter/auto",
        messages: [
          { role: "system", content: "You are an expert YouTube thumbnail art director. Produce concise, actionable image-generation prompts. Avoid claims or text not supplied by the user." },
          { role: "user", content: brief }
        ],
        max_tokens: 500,
        temperature: 0.7
      })
    });
    const textPayload = await textResponse.json().catch(() => ({}));
    if (!textResponse.ok) return json(res, textResponse.status, { error: textPayload.error?.message || "OpenRouter could not prepare the thumbnail prompt." });
    const imagePrompt = textPayload.choices?.[0]?.message?.content?.trim();
    if (!imagePrompt) return json(res, 502, { error: "OpenRouter returned an empty design prompt." });
    const result = await geminiImage(geminiKey, uploaded, imagePrompt);
    return json(res, 200, { imageData: "data:" + result.mimeType + ";base64," + result.data, promptUsed: imagePrompt, model: process.env.GEMINI_IMAGE_MODEL || "gemini-3.1-flash-image" });
  } catch (error) {
    return json(res, error.status || 400, { error: error.message || "Thumbnail generation failed." });
  }
};
module.exports.config = { api: { bodyParser: { sizeLimit: "8mb" } } };