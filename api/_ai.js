const rate = new Map();
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
function json(res, status, body) { res.status(status).setHeader("Cache-Control","no-store").json(body); }
function limit(req) {
  const ip = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown").split(",")[0].trim();
  const now = Date.now(), recent = (rate.get(ip) || []).filter(t => now - t < 60_000);
  if (recent.length >= 5) return false;
  recent.push(now); rate.set(ip, recent); return true;
}
function parseImage(value) {
  if (!value) return null;
  const m = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(value);
  if (!m) throw new Error("The uploaded image must be a PNG, JPG or WEBP data URL.");
  const data = Buffer.from(m[2], "base64");
  if (!data.length || data.length > MAX_IMAGE_BYTES) throw new Error("Uploaded images must be 5 MB or smaller.");
  return { mime_type: m[1], data: data.toString("base64") };
}
async function geminiImage(apiKey, input, prompt) {
  const parts = [{ type: "text", text: prompt }];
  if (input) parts.unshift({ type: "image", mime_type: input.mime_type, data: input.data });
  const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
    method: "POST",
    headers: { "x-goog-api-key": apiKey, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: process.env.GEMINI_IMAGE_MODEL || "gemini-3.1-flash-image",
      input: parts,
      response_format: { type: "image", mime_type: "image/png", aspect_ratio: "16:9", image_size: "1K" },
      store: false
    })
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload.error?.message || "Gemini image generation failed.";
    const err = new Error(message); err.status = response.status; throw err;
  }
  const output = payload.output_image || (payload.steps || []).flatMap(s => s.content || []).find(c => c.type === "image");
  if (!output?.data) throw new Error("Gemini returned no image. Try a more specific prompt.");
  return { data: output.data, mimeType: output.mime_type || "image/png" };
}
module.exports = { json, limit, parseImage, geminiImage };