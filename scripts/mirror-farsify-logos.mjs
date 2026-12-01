import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const publicRoot = join(repoRoot, "public");
const assetRoot = join(publicRoot, "brands", "farsify");
const catalogPath = join(publicRoot, "farsify-logos.json");
const variants = ["color", "mono"];
const concurrency = 4;
const minimumDelayMs = 100;

const catalog = JSON.parse(await readFile(catalogPath, "utf8"));
if (!Array.isArray(catalog.logos) || catalog.logos.length !== catalog.logoCount) {
  throw new Error("The local Farsify catalog is incomplete or has an unexpected format.");
}

for (const logo of catalog.logos) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(logo.slug)) {
    throw new Error(`Unsafe Farsify logo slug: ${logo.slug}`);
  }
}

const jobs = catalog.logos.flatMap((logo) => variants.map((variant) => ({ logo, variant })));
const stageRoot = await mkdtemp(join(tmpdir(), "svg-scrapper-farsify-"));

function delay(milliseconds) {
  return new Promise((resolveDelay) => setTimeout(resolveDelay, milliseconds));
}

async function fetchLogo(job) {
  const { logo, variant } = job;
  const sourceUrl = `${catalog.source.replace(/\/logos\/?$/, "")}/brand-logos/${variant}/${encodeURIComponent(logo.slug)}.svg`;

  for (let attempt = 0; attempt < 4; attempt += 1) {
    try {
      const response = await fetch(sourceUrl, {
        headers: {
          accept: "image/svg+xml",
          "user-agent": "svg-scrapper-farsify-mirror/1.0",
        },
        signal: AbortSignal.timeout(20000),
      });

      if (!response.ok) {
        if ((response.status === 429 || response.status >= 500) && attempt < 3) {
          await delay(500 * (attempt + 1));
          continue;
        }
        throw new Error(`HTTP ${response.status} for ${sourceUrl}`);
      }

      const bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.length > 2_000_000) throw new Error(`Unexpectedly large SVG (${bytes.length} bytes): ${sourceUrl}`);
      const svg = bytes.toString("utf8");
      if (!/<svg\b[\s\S]*<\/svg>\s*$/i.test(svg) || /<(?:script|foreignObject)\b/i.test(svg)) {
        throw new Error(`The source did not return a safe SVG logo: ${sourceUrl}`);
      }

      const relativePath = `${variant}/${logo.slug}.svg`;
      const stagedPath = join(stageRoot, relativePath);
      await mkdir(dirname(stagedPath), { recursive: true });
      await writeFile(stagedPath, bytes);

      return {
        path: `public/brands/farsify/${relativePath}`,
        sourceUrl,
        bytes: bytes.length,
        sha256: createHash("sha256").update(bytes).digest("hex"),
      };
    } catch (error) {
      if (attempt === 3) throw error;
      await delay(500 * (attempt + 1));
    }
  }

  throw new Error(`Unable to download ${logo.slug} (${variant}).`);
}

const downloaded = new Array(jobs.length);
const errors = [];
let nextJob = 0;
let completed = 0;

async function worker() {
  while (true) {
    const index = nextJob;
    nextJob += 1;
    if (index >= jobs.length) return;

    try {
      downloaded[index] = await fetchLogo(jobs[index]);
      completed += 1;
      if (completed % 50 === 0 || completed === jobs.length) {
        process.stdout.write(`Downloaded ${completed}/${jobs.length} SVGs\n`);
      }
      await delay(minimumDelayMs);
    } catch (error) {
      errors.push(`${jobs[index].logo.slug} (${jobs[index].variant}): ${error.message}`);
    }
  }
}

try {
  await Promise.all(Array.from({ length: concurrency }, worker));
  if (errors.length) {
    throw new Error(`Failed to mirror ${errors.length} logo files:\n${errors.slice(0, 20).join("\n")}`);
  }

  const assets = catalog.logos.map((logo, index) => ({
    slug: logo.slug,
    name: logo.name,
    category: logo.category,
    categoryLabel: logo.categoryLabel,
    variants: {
      color: downloaded[index * variants.length],
      mono: downloaded[index * variants.length + 1],
    },
  }));

  const manifest = {
    sourceCatalog: catalog.source,
    sourceTerms: catalog.terms,
    capturedAt: new Date().toISOString(),
    logoCount: assets.length,
    variantCount: variants.length,
    fileCount: downloaded.length,
    rightsNotice: "Farsify does not own these marks. Each logo remains subject to its brand owner's terms; no blanket license is claimed.",
    assets,
  };

  for (let index = 0; index < jobs.length; index += 1) {
    const destination = join(assetRoot, `${jobs[index].variant}/${jobs[index].logo.slug}.svg`);
    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, await readFile(join(stageRoot, `${jobs[index].variant}/${jobs[index].logo.slug}.svg`)));
  }

  await writeFile(join(assetRoot, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  process.stdout.write(`Mirrored ${assets.length} brands and ${downloaded.length} SVGs into public/brands/farsify.\n`);
} finally {
  const resolvedTempRoot = resolve(tmpdir()) + sep;
  const resolvedStageRoot = resolve(stageRoot);
  if (resolvedStageRoot.startsWith(resolvedTempRoot) && basename(resolvedStageRoot).startsWith("svg-scrapper-farsify-")) {
    await rm(resolvedStageRoot, { recursive: true, force: true });
  }
}
