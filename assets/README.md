# Real-render launch assets

These PNGs are screenshots of the actual local steadyGray React demo using the unchanged tool core. They replace the README's previous illustrative hero and density-meter image; the old files are retained but no longer referenced.

- `hero-real.png`: actual revised demo, After selected at defaults, including controls and limits.
- `before-real.png`: original native paragraph layout selected through Before.
- `after-real.png`: same paragraph and width, After selected at defaults.
- `before-after-real.png`: those two unscaled captures placed beside each other with a 24-raster-pixel gutter. The Before/After captions come from the actual UI. No density meters, invented marks, simulated text or exaggerated correction.
- `real-render-provenance.json`: sample text, browser, font, widths, exact corrections, control values and SHA256 hashes.

From the parent type-tools workspace:

```sh
npm --prefix steadyGray/site run build -- --webpack
npm --prefix steadyGray/site run start -- --hostname 127.0.0.1 --port 4319
# In a separate terminal; PNG capture only:
SITE_URL=http://127.0.0.1:4319 node scripts/capture-steadygray-launch.mjs
```

Uses the existing `steadyGray/site` Playwright installation and parent `pngjs`; does not install packages or edit lockfiles. The script rejects non-local origins. It checks restore, default settings, line membership against native Before layout, parameter/method changes, reset, three viewport widths, cursor Escape and browser errors before delivering assets. It declines the cookie notice and waits for fonts. All images use DPR2 and the same computed typography, with the default letter-spacing correction (max 0.05em, coefficient 2, tolerance 0.01, target auto, no line scaling). The 390px viewport's content column is narrower than 390px due to the site's padding.

Images demonstrate implementation behavior, not visibility, preference or reading benefit. Small or absent changes are valid outcomes. This revised paragraph differs from the published paragraph audited earlier; historical CV figures must not be presented as measurements of these assets. `browser-qa.json` in the launch kit records checks; it is not a perception study. No video is generated.

The supported webpack build flag is used for this environment because Turbopack’s CSS worker could not bind its internal port. No build configuration was edited. November 8 configuration exclusions resolve the Framer module-resolution diagnostics in the distribution build; see the current launch-kit completion report for the separate root test-type check.
