<div align="center">

  <img src="assets/svg-scrapper-hero.svg" width="100%" alt="SVG Scrapper cold-chrome icon workbench">

  # SVG SCRAPPER

  ### Find the right vector. Shape it. Ship it.

  <p>
    A chrome-styled SVG icon workbench for searching, inspecting, customizing,<br>
    extracting, and batch-downloading icons from popular collections.
  </p>

  <a href="https://soheil-aghayani.github.io/svg-scrapper/">
    <img src="https://img.shields.io/badge/LIVE%20SITE-OPEN-22c55e?style=for-the-badge&labelColor=080b0f" alt="Open the live SVG Scrapper site">
  </a>
  <a href="https://github.com/Soheil-Aghayani/svg-scrapper/actions/workflows/deploy-pages.yml">
    <img src="https://img.shields.io/github/actions/workflow/status/Soheil-Aghayani/svg-scrapper/deploy-pages.yml?branch=main&style=for-the-badge&label=SITE%20BUILD" alt="SVG Scrapper site build status">
  </a>
  <a href="https://github.com/Soheil-Aghayani/svg-scrapper">
    <img src="https://img.shields.io/badge/SOURCE-GITHUB-f8fafc?style=for-the-badge&labelColor=080b0f" alt="Open the SVG Scrapper source repository">
  </a>
</div>

<br>

<div align="center">

`WEB WORKBENCH`  /  `PYTHON PIPELINE`  /  `NODE UTILITY`

`JavaScript`  `Python`  `Node.js`  `Vite`  `Iconify API`

</div>

## What this is

SVG Scrapper makes the SVG asset hunt feel like a proper instrument. Search across 334k+ icons or narrow the scan to a collection, inspect the results in a live grid, tune color and size, copy the exact path data, and export the assets you need.

It is intentionally small and direct. The dashboard is framework-free, the CLIs are easy to run from a terminal, and the project keeps the useful parts of an icon workflow in one place.

```text
input      keyword, collection prefix, or source URL
signal     Iconify catalog and search API
workbench  live preview, filtering, selection, and styling
output     path data, SVG markup, individual files, ZIP, or sprite
```

## Open the site

The public dashboard is available at **[soheil-aghayani.github.io/svg-scrapper](https://soheil-aghayani.github.io/svg-scrapper/)**.

Every push to `main` runs the Vite production build and deploys the `dist/` artifact through [GitHub Pages](.github/workflows/deploy-pages.yml). The relative Vite base keeps the same build usable at localhost and under the repository site path.

## Feature surface

| Surface | Built for |
| --- | --- |
| Global search | Search the full catalog for terms like `arrow`, `cloud`, or `starfield` |
| Collection mode | Search within Lucide, Heroicons, Tabler, Material, flags, logos, emoji, and other preset packs |
| Iranian logos | Search 417 Farsify SVG brands and local additions by name; each logo has a profile with its category and source |
| Source URLs | Paste a collection prefix, Farsify logo URL, or legacy AllSVGIcons URL alias |
| Live controls | Filter the loaded grid, change preview color and size, then select or clear icons |
| Copy actions | Copy a single path, complete styled SVG markup, or a JSON map of selected paths |
| Export actions | Save one SVG or download selected and filtered icons as a ZIP archive |
| Python pipeline | Download full collections concurrently and create directories, ZIPs, path JSON, or SVG sprites |
| Node utility | Download a limited collection into a directory with a companion `_paths.json` file |

## The workflow

```text
Search a word, pack, or source URL
                  |
                  v
       Query the Iconify catalog
                  |
                  v
           Fetch SVG markup
                  |
                  v
     Preview -> shape -> copy or ship
```

The browser and both command-line downloaders use the public Iconify API directly. Iranian-logo metadata, both Farsify SVG variants, and local additions such as Mahoor Gallery are stored in this repository. The Mahoor Gallery card uses a vector trace of the official PNG and keeps the original PNG as its source; brand profiles distinguish business category from catalog source. Farsify SVGs are read only when previewed or selected. Legacy AllSVGIcons pack and collection URLs are accepted only to resolve an Iconify collection prefix; no SVG downloads are sent to AllSVGIcons.

## Run it locally

Requirements: Node.js 18+ and npm.

```bash
git clone https://github.com/Soheil-Aghayani/svg-scrapper.git
cd svg-scrapper
npm install
npm run dev
```

Open the localhost URL printed by Vite. To test the production bundle:

```bash
npm run build
npm run preview
```

The live dashboard uses the browser Clipboard API, network requests to the icon services, and JSZip from its CDN URL for ZIP creation.

## MCP server for AI assistants

The repository includes a local, read-only MCP server in [`mcp-server/`](mcp-server/). It searches Iconify and the Farsify Iranian-logo catalog, and fetches individual SVGs; it does not call allsvgicons.com or require an AllSVGIcons account. The server runs locally over `stdio`; GitHub Pages hosts only the static browser workbench. See the [Persian setup guide](mcp-server/README.md).

| Tool | Purpose |
| --- | --- |
| `search_icons` | Search all Iconify collections or restrict results to one prefix, such as `solar` |
| `fetch_icon_svg` | Fetch one SVG by its full name, such as `solar:calendar-date-linear` |
| `get_collection_info` | Read a collection's title, author, size, and license details |
| `search_farsify_logos` | Search Iranian brand logos by Persian name, category, and color variant |
| `fetch_farsify_logo_svg` | Fetch one listed logo's color or monochrome SVG |

### Set up with Codex on Windows

Requirements: Node.js 18+ and the Codex CLI. Run these commands from the repository root:

```powershell
npm run mcp:install
npm run mcp:setup:codex
codex mcp get svg-scrapper-icons
```

Restart Codex after setup. It launches the server when a tool is needed, so no separate terminal needs to stay open. The setup script updates only a registration that already points to this project or its previous standalone location; it stops if another server already owns the same name.

The MCP uses the public Iconify API without an API key and reads Farsify SVGs from the local snapshot. Farsify says the logos belong to their respective brands, so check the brand's terms before redistribution. The linked [Farsify GitHub repository](https://github.com/mmdju/farsify) contains React interface components; its [logo catalog](https://farsifyui.ir/logos) is served separately and is the source recorded in the local asset manifest.

## Python pipeline

```bash
# Download a complete collection into a ZIP archive
python svg_scraper.py --pack lucide --zip lucide_icons.zip

# Save a limited collection to a directory
python svg_scraper.py --pack heroicons --output ./heroicons --limit 100

# Extract path d attributes into JSON
python svg_scraper.py --pack circle-flags --export-paths flags_paths.json

# Build an SVG sprite with concurrent downloads
python svg_scraper.py --pack circle-flags --limit 200 --workers 12 --export-sprite flags_sprite.svg
```

| Option | Purpose |
| --- | --- |
| `--pack`, `-p` | Iconify collection prefix; legacy AllSVGIcons URLs are also accepted as prefix aliases |
| `--url`, `-u` | Alias for `--pack` |
| `--output`, `-o` | Directory for individual SVG files |
| `--zip`, `-z` | ZIP archive destination |
| `--export-paths` | JSON file containing extracted `path[d]` values |
| `--export-sprite` | Combined SVG sprite-sheet destination |
| `--limit`, `-l` | Maximum number of icons; `0` means all |
| `--workers`, `-w` | Concurrent download workers; default is `20` |

## Node utility

```bash
node cli.js --pack lucide --limit 30 --output ./lucide_icons
node cli.js --pack simple-icons --limit 50 --output ./brand_icons
```

The Node.js utility reads the Iconify collection catalog, downloads SVG files from Iconify, and writes `_paths.json` beside them.

## Project map

```text
index.html                    SEO-ready dashboard shell
style.css                     Cold-chrome interface system
app.js                        Search, preview, selection, and export logic
svg_scraper.py                Concurrent Python downloader and exporter
cli.js                        Node.js collection downloader
mcp-server/                   Local stdio MCP server for AI assistants
public/farsify-logos.json     Farsify Iranian-logo names and category index
public/brands/                Mahoor Gallery and 417 Iranian brand logo snapshots
public/brands/local-iranian-brands.json  Additional local Iranian brand catalog
scripts/mirror-farsify-logos.mjs  Rebuild the local Farsify SVG snapshot
vite.config.js                Relative asset base for GitHub Pages
public/robots.txt             Crawler instructions and sitemap location
public/sitemap.xml            Public site URL for search engines
assets/svg-scrapper-hero.svg  README visual identity
.github/workflows/             Build and deploy pipeline
```

## Site and SEO details

The dashboard carries a descriptive title, keyword-aware description, author and application metadata, Open Graph and Twitter tags, canonical URL, theme metadata, and `SoftwareApplication` structured data. `robots.txt` and `sitemap.xml` are copied into the production build for the public site.

The visual language is deliberate: graphite surfaces, brushed-steel highlights, a restrained signal-green accent, mono labels, and small tactile states that keep the tool feeling technical without turning it into visual noise.

## Data, licensing, and responsible use

- Persian text in the browser UI uses the locally hosted Estedad 8.5 variable font. It is licensed under SIL OFL 1.1; see [`assets/fonts/README.md`](assets/fonts/README.md) and [`public/fonts/OFL-Estedad.txt`](public/fonts/OFL-Estedad.txt).
- The header and logo detail controls use Solar linear icons by 480 Design, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Catalogs and search results come from the public [Iconify API](https://iconify.design/docs/api/).
- The browser, command-line tools, and MCP fetch SVGs from the [public Iconify API](https://iconify.design/docs/api/). Legacy AllSVGIcons URLs are treated only as collection-name aliases.
- The browser and MCP read the local [Farsify Iranian-logo catalog](https://farsifyui.ir/logos) snapshot and local color and monochrome SVGs. `public/brands/farsify/manifest.json` records the source URL and SHA-256 for each file. The browser also indexes local additions from `public/brands/local-iranian-brands.json`; Mahoor Gallery has a traced SVG plus its original PNG source.
- Farsify's [terms](https://farsifyui.ir/terms) state that brand logos belong to their owners and each brand's terms apply. The snapshot documentation does not claim a blanket license; check each brand's terms before redistribution. `public/brands/README.md` records the Mahoor Gallery source and vector-trace details.
- Icon collections can have different authors and licenses. Review the source collection license before redistributing downloaded assets.
- SVG Scrapper is an independent utility and is not affiliated with Iconify or allsvgicons.com.
- Be considerate of public APIs and source services. Avoid unnecessarily large or repeated downloads.

## About the builder

SVG Scrapper is built by [Soheil Aghayani](https://github.com/Soheil-Aghayani), an environmental engineer and software developer who likes turning complex information into useful tools and clear interfaces.

<div align="center">
  <br>
  <sub>Built with curiosity, clean vectors, and a little chrome.</sub>
</div>
