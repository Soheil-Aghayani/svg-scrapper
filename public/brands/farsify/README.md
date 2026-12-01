# Farsify Iranian logo snapshot

This directory stores the ۴۱۷ entries in Farsify's public Iranian brand catalog in both color and monochrome variants (۸۳۴ SVG files). The browser and the local MCP server read these checked-in files, so they do not need to request logo SVGs from Farsify at runtime.

- Catalog source: [Farsify logos](https://farsifyui.ir/logos)
- Asset path pattern: `https://farsifyui.ir/brand-logos/{color|mono}/{slug}.svg`
- License and rights: [Farsify terms](https://farsifyui.ir/terms)
- Integrity and provenance: [`manifest.json`](manifest.json) records each source URL, file size, and SHA-256 checksum.
- Refresh command: `npm run logos:mirror:farsify` (requires network access to Farsify).

Farsify states that it does not own these marks; each logo remains the property of its brand owner and is subject to that brand's terms. This repository does not claim a blanket license, brand endorsement, or affiliation with Farsify or the represented brands. Check the relevant brand's terms before redistributing a logo.
