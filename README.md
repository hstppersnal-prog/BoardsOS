# Icon instructions

The project already includes usable local icons; no icon download is required.

- `icon.svg` — editable vector source used as the browser favicon.
- `icon-192.png` — standard Android/desktop PWA icon, 192 × 192.
- `apple-touch-icon.png` — iOS home-screen icon, 180 × 180.
- `icon-512.png` — standard high-resolution PWA icon, 512 × 512.
- `icon-maskable-512.png` — maskable Android icon, 512 × 512, with artwork inside the safe zone.

To replace them, keep the same filenames or update both `manifest.json` and the cache list in `sw.js`. Use square PNG files, avoid transparent edges for maskable icons, and keep important artwork within the central 80% safe circle. Also update `icons/icon.svg` and the `apple-touch-icon` link in `index.html` if your branding changes.

After replacing icons, increment the `CACHE` version in `sw.js` (for example `boardtopper-os-v1.0.1`) so installed clients refresh their offline cache. Test installation in a private window and then reload once offline.
