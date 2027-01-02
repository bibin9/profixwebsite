# PROfixs website

Marketing website for PROfixs ERP. Plain HTML, CSS and JavaScript: no build step is needed to host it.

## Pages

- `ecosystem-3d.html`: the 3D connected business ecosystem. A 3D city follows one customer order from enquiry to payment. It also has a free-explore mode and the product screens. Devices without 3D get a plain version with the same content and controls.
- `index.html` opens `ecosystem-3d.html`.

## Changing the 3D scene

The scene source is in `src/` (Three.js). After editing it, rebuild the bundle:

```bash
npm install
npm run build     # writes assets/ecosystem-3d.js
```

## Run locally

```bash
python3 -m http.server 4188
# then open http://127.0.0.1:4188/
```

## Publish on GitHub Pages

Settings → Pages → Build and deployment → Deploy from a branch → `main`, folder `/ (root)`.

## Pages and content

| Page | What it is |
| --- | --- |
| `ecosystem-3d.html` | Home: the 3D city, the order lifecycle, product screens, what makes PROfixs different |
| `operations.html` | Why PROfixs: unique features, all modules, industries, editions, demo |
| `sales.html`, `inventory.html`, `purchasing.html`, `finance.html`, `crm.html`, `hr.html`, `manufacturing.html`, `projects.html` | One page per module, each with a playable lifecycle |

The words and sample figures live in `tools/content.py`. Features there come from the PROfixs app's own edition catalog. To change copy, edit it and run `python3 tools/build.py .` from the repository folder. After any change to CSS or JavaScript, run `python3 tools/version.py` so browsers load the new files instead of cached ones.

## The small "s"

The name is shown with a small "s" everywhere. The typefaces in `assets/` draw it that way (made with `scripts/brand-font.py` in the app's repository), so the pages simply say "PROfixs". If a typeface is replaced, run that script on the new file.

## Tests

```bash
npm install && npx playwright install chromium
npm run serve &        # serves this folder on port 4188
npm test
```

`tests/ptest.mjs` plays every module lifecycle step by step and checks each figure, the overview, links and anchors on desktop, phone and reduced motion. `tests/test.mjs` covers the 3D home page: the 8-step order story, Play and Pause, explore mode, product tabs, links and the no-3D fallback.
