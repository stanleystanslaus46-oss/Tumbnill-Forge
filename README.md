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

## AI integration status
The current project is a functional front-end editor. It does **not** perform true AI background removal or AI image generation by itself. Those require a backend API route and a provider key. The public-facing API settings form has been removed.

Recommended secure backend routes:
- `POST /api/remove-background` — accepts an uploaded image as multipart form data and returns a transparent PNG/WebP.
- `POST /api/generate-thumbnail` — accepts title, description, template, thumbnail style, emotion, selected colors, font, and the cut-out subject image; returns a generated image.

Keep provider API keys in server-side environment variables (for example `BACKGROUND_REMOVAL_API_KEY` and `IMAGE_GENERATION_API_KEY`). Never put production keys in browser JavaScript, HTML, or a public GitHub repository. 
## Important
When `/api/remove-background` is connected, wire its transparent image response into the upload pipeline before drawing the subject. When `/api/generate-thumbnail` is connected, use its returned image as the generated artwork while preserving the existing live editor controls for subsequent revisions.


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
