# ThumbnailForge AI — Revised Studio

## Run locally
Open `index.html` in a modern browser, or serve this folder with a local static server.

## Included
- 23 uploaded reference thumbnails in `assets/templates/`.
- Selectable thumbnail layouts and live canvas redraws.
- Live preview updates while editing the title, description, template, style, emotion, uploaded photo, thumbnail color, and font.
- Rectangular / rounded-rectangle subject frames (no oval photo crops).
- Emotion is treated as a creative direction and is not printed on the artwork.
- No ThumbnailForge watermark is rendered on exported artwork.
- PNG export at 1280 × 720.
- Pinterest, Cosmos and Behance inspiration search links.

## AI integration

The editor now uses two server-side Vercel Functions:

- `POST /api/generate-thumbnail` — OpenRouter prepares a detailed image prompt, then Gemini generates the thumbnail image.
- `POST /api/remove-background` — Gemini attempts to isolate the uploaded subject and returns it only when the generated PNG includes a real alpha channel.

The browser calls these routes; provider credentials are never sent to the browser. The functions accept PNG, JPEG, or WEBP input images up to 5 MB. Requests are validated and rate-limited on a best-effort per-instance basis.

### Vercel environment variables

Set these as **Sensitive** variables in the Vercel project:

- `GEMINI_API_KEY` (or existing `GEMINI`) — Google AI Studio Gemini API key.
- `OPENROUTER_API_KEY` (or existing `OPENROUTER`) — OpenRouter API key.
- Optional: `GEMINI_IMAGE_MODEL` (defaults to `gemini-3.1-flash-image`).
- Optional: `OPENROUTER_MODEL` (defaults to `openrouter/auto`).

The existing production variables named `GEMINI` and `OPENROUTER` are supported without exposing or copying their values. Add the same keys to Preview/Development only if you want to test those environments.

### Important behavior and costs

- AI generation makes a text request to OpenRouter followed by an image-generation request to Gemini. Provider usage may incur charges according to each provider's account and model pricing.
- Selecting one of the supplied reference designs continues to load that exact design unchanged; AI generation is skipped for that selection.
- Background removal is accepted only when Gemini returns a PNG with an alpha channel. If it returns an opaque image, the API reports that it did not remove the background instead of pretending the task succeeded.
- No API key should be placed in HTML, browser JavaScript, or GitHub.

## Latest editor updates
- Template gallery moved below the editor and above the footer.
- Category filters and horizontally scrollable template shelves work on desktop and mobile.
- Selecting one of the 23 supplied reference designs places that exact reference artwork in the live preview without adding generated text, shapes, or effects over it.
- Added canvas presets for YouTube, Instagram square, Instagram Story/Reels, TikTok, Facebook, and X. PNG export uses the selected output dimensions and preserves the original composition with contain-fit padding where aspect ratios differ.
- Improved headline fitting and mobile overflow handling.

## Responsive and security updates
- Removed the public API integration/settings form and its unused styles.
- Corrected invalid literal escape characters in the stylesheet so responsive media queries apply.
- Stacked the three how-it-works cards on narrow screens to prevent horizontal overflow.
- Updated helper text to avoid implying that AI generation or background removal is already connected.
