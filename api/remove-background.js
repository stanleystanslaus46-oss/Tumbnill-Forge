const { json, limit, parseImage, geminiImage } = require("../lib/ai");
module.exports = async function handler(req, res) {
  if (req.method !== "POST") return json(res, 405, { error: "Method not allowed." });
  if (!limit(req)) return json(res, 429, { error: "Too many requests. Please wait one minute and try again." });
  const key = process.env.GEMINI_API_KEY || process.env.GEMINI;
  if (!key) return json(res, 503, { error: "Gemini is not configured. Check the GEMINI environment variable in Vercel." });
  try {
    const input = parseImage(req.body?.image);
    if (!input) return json(res, 400, { error: "Upload a photo before removing its background." });
    const prompt = "Precisely isolate the main foreground subject from this image. Remove the entire original background and return only the subject on a fully transparent background with clean, natural edges, preserving hair, fine details, clothing, proportions and identity. Do not replace the background with white, grey, a checkerboard, or a solid color. Return a PNG with real transparency.";
    const result = await geminiImage(key, input, prompt);
    const bytes = Buffer.from(result.data, "base64");
    const isPng = bytes.length > 26 && bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
    const colorType = isPng ? bytes[25] : -1;
    if (!isPng || (colorType !== 4 && colorType !== 6)) {
      return json(res, 422, { error: "Gemini returned an image without an alpha channel. No background was removed; try again or use a dedicated background-removal provider." });
    }
    return json(res, 200, { imageData: "data:image/png;base64," + result.data, transparent: true });
  } catch (error) {
    return json(res, error.status || 400, { error: error.message || "Background removal failed." });
  }
};
module.exports.config = { api: { bodyParser: { sizeLimit: "8mb" } } };