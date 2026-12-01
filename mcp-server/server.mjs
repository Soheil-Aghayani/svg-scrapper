import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import { readFile } from "node:fs/promises";
import * as z from "zod/v4";

const apiRoot = "https://api.iconify.design";
const farsifySvgRoot = "https://farsifyui.ir/brand-logos";
const farsifyLocalAssetRoot = new URL("../public/brands/farsify/", import.meta.url);
const farsifyCatalog = JSON.parse(
  await readFile(new URL("../public/farsify-logos.json", import.meta.url), "utf8"),
);
const farsifyCategoryIds = new Set(farsifyCatalog.categories.map(({ id }) => id));
const farsifyLogosBySlug = new Map(farsifyCatalog.logos.map((logo) => [logo.slug, logo]));
const server = new McpServer({
  name: "svg-scrapper-icons",
  version: "0.1.0",
  instructions:
    "Search Iconify and the local Farsify Iranian-brand catalog. Farsify logo SVGs are read from this repository's local snapshot. Prefer the Solar collection when a consistent line icon is requested. Iranian brand marks belong to their respective owners; check their terms before redistribution.",
});

function textResult(value) {
  return { content: [{ type: "text", text: value }] };
}

function errorResult(error) {
  return {
    isError: true,
    content: [{ type: "text", text: error instanceof Error ? error.message : String(error) }],
  };
}

async function getJson(url) {
  const response = await fetch(url, {
    headers: { accept: "application/json", "user-agent": "svg-scrapper-icons-mcp/0.1.0" },
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error(`Iconify request failed (${response.status}).`);
  return response.json();
}

function normalizeSearchText(value) {
  return String(value || "")
    .normalize("NFKC")
    .replace(/[\u200c\u200f\u0640\s]+/g, " ")
    .replace(/ك/g, "ک")
    .replace(/ي/g, "ی")
    .trim()
    .toLocaleLowerCase("fa");
}

async function getFarsifySvg(slug, variant) {
  const url = `${farsifySvgRoot}/${variant}/${encodeURIComponent(slug)}.svg`;
  const assetPath = `public/brands/farsify/${variant}/${slug}.svg`;
  const svg = await readFile(new URL(`${variant}/${encodeURIComponent(slug)}.svg`, farsifyLocalAssetRoot), "utf8");
  if (!/<svg\b/i.test(svg) || /<(?:script|foreignObject)\b/i.test(svg)) {
    throw new Error("The local Farsify snapshot does not contain a safe SVG logo.");
  }
  return { url, assetPath, svg };
}

server.registerTool(
  "search_icons",
  {
    description: "Search Iconify for SVG icons. Optionally limit results to a collection such as solar, lucide, or logos.",
    inputSchema: z.object({
      query: z.string().trim().min(1).max(80),
      collection: z.string().trim().min(1).max(40).optional(),
      limit: z.number().int().min(1).max(25).default(12),
    }),
  },
  async ({ query, collection, limit }) => {
    try {
      if (collection && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(collection)) {
        throw new Error("Collection name must contain lowercase letters, digits, or hyphens.");
      }
      const url = new URL(`${apiRoot}/search`);
      url.searchParams.set("query", query);
      url.searchParams.set("limit", String(limit));
      if (collection) url.searchParams.set("prefix", collection);
      const data = await getJson(url);
      return textResult(JSON.stringify({
        query,
        collection: collection || "all",
        total: data.total ?? null,
        icons: Array.isArray(data.icons) ? data.icons : [],
        source: "Iconify API",
      }));
    } catch (error) {
      return errorResult(error);
    }
  },
);

server.registerTool(
  "fetch_icon_svg",
  {
    description: "Fetch the SVG source for one icon by its full Iconify name, for example solar:calendar-date-linear.",
    inputSchema: z.object({
      icon: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*:[a-z0-9]+(?:-[a-z0-9]+)*$/),
    }),
  },
  async ({ icon }) => {
    try {
      const [prefix, name] = icon.split(":");
      const url = new URL(`${apiRoot}/${prefix}.json`);
      url.searchParams.set("icons", name);
      const data = await getJson(url);
      const iconData = data.icons?.[name];
      if (!iconData) throw new Error(`Icon not found: ${icon}`);
      const width = Number(iconData.width || data.width || 24);
      const height = Number(iconData.height || data.height || 24);
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${iconData.body}</svg>`;
      return textResult(JSON.stringify({ icon, width, height, svg }));
    } catch (error) {
      return errorResult(error);
    }
  },
);

server.registerTool(
  "get_collection_info",
  {
    description: "Get the title, author, size, and license details for an Iconify collection before using or redistributing its icons.",
    inputSchema: z.object({
      collection: z.string().trim().min(1).max(40).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    }),
  },
  async ({ collection }) => {
    try {
      const url = new URL(`${apiRoot}/collection`);
      url.searchParams.set("prefix", collection);
      url.searchParams.set("info", "1");
      const data = await getJson(url);
      const info = data.info || {};
      return textResult(JSON.stringify({
        prefix: data.prefix || collection,
        title: info.name || data.title || null,
        total: data.total ?? null,
        author: info.author || null,
        license: info.license || null,
        source: "Iconify API",
      }));
    } catch (error) {
      return errorResult(error);
    }
  },
);

server.registerTool(
  "search_farsify_logos",
  {
    description: "Search the 417 Iranian brand logos catalog from Farsify, optionally filtering by category. Returns source SVG URLs for the color or monochrome variant.",
    inputSchema: z.object({
      query: z.string().trim().max(80).optional(),
      category: z.string().trim().min(1).max(32).optional(),
      variant: z.enum(["color", "mono"]).default("color"),
      limit: z.number().int().min(1).max(25).default(12),
    }),
  },
  async ({ query, category, variant, limit }) => {
    try {
      if (category && !farsifyCategoryIds.has(category)) {
        throw new Error(`Unknown Farsify category: ${category}`);
      }
      const normalizedQuery = normalizeSearchText(query);
      const matches = farsifyCatalog.logos
        .filter((logo) => !category || logo.category === category)
        .filter((logo) => !normalizedQuery || normalizeSearchText(`${logo.name} ${logo.slug} ${logo.categoryLabel}`).includes(normalizedQuery))
        .sort((a, b) => a.name.localeCompare(b.name, "fa"));
      return textResult(JSON.stringify({
        query: query || "",
        category: category || "all",
        variant,
        total: matches.length,
        logos: matches.slice(0, limit).map((logo) => ({
          slug: logo.slug,
          name: logo.name,
          category: logo.category,
          categoryLabel: logo.categoryLabel,
          assetPath: `public/brands/farsify/${variant}/${logo.slug}.svg`,
          sourceUrl: `${farsifySvgRoot}/${variant}/${encodeURIComponent(logo.slug)}.svg`,
        })),
        source: farsifyCatalog.source,
        terms: farsifyCatalog.terms,
      }));
    } catch (error) {
      return errorResult(error);
    }
  },
);

server.registerTool(
  "fetch_farsify_logo_svg",
  {
    description: "Fetch the SVG source for one Iranian brand logo listed in Farsify, using its slug and color or monochrome variant.",
    inputSchema: z.object({
      slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
      variant: z.enum(["color", "mono"]).default("color"),
    }),
  },
  async ({ slug, variant }) => {
    try {
      const logo = farsifyLogosBySlug.get(slug);
      if (!logo) throw new Error(`Farsify logo not found: ${slug}`);
      const { url, svg } = await getFarsifySvg(slug, variant);
      return textResult(JSON.stringify({
        slug,
        name: logo.name,
        category: logo.category,
        categoryLabel: logo.categoryLabel,
        variant,
        svgUrl: url,
        assetPath,
        svg,
        terms: farsifyCatalog.terms,
      }));
    } catch (error) {
      return errorResult(error);
    }
  },
);

await server.connect(new StdioServerTransport());
