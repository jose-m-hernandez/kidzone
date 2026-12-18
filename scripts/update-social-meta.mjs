// Generate chat previews from shelf metadata so titles and screenshot sizes stay in sync.
import { readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { projectRecord } from "./update-project-index.mjs";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const site = "https://jose-m-hernandez.github.io/kidzone/";
const begin = "<!-- social-meta:begin -->";
const end = "<!-- social-meta:end -->";

export function escapeAttribute(value) {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

async function jpegSize(file) {
  const data = await readFile(file);
  let offset = 2;
  while (data[0] === 0xff && data[1] === 0xd8 && data[offset] === 0xff) {
    while (data[offset] === 0xff) offset++;
    const marker = data[offset++];
    if (marker === 0xda || marker === 0xd9 || offset + 2 > data.length) break;
    if (marker === 1 || (marker >= 0xd0 && marker <= 0xd7)) continue;
    const length = data.readUInt16BE(offset);
    if (length < 2 || offset + length > data.length) break;
    // SOF markers exclude the Huffman table, JPEG extensions and arithmetic tables.
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      if (length < 8) break;
      return { height: data.readUInt16BE(offset + 3), width: data.readUInt16BE(offset + 5) };
    }
    offset += length;
  }
  throw new Error(`${file}: missing or invalid JPEG frame header.`);
}

export async function updatePage(base, path, { title, summary, href, screenshot, alt }) {
  const file = join(base, path);
  const html = await readFile(file, "utf8");
  const head = html.match(/<head\b[^>]*>[\s\S]*?<\/head>/i)?.[0];
  if (!head) throw new Error(`${path}: missing head.`);
  const start = head.indexOf(begin);
  const stop = head.indexOf(end);
  if (start < 0 && stop < 0 && /<meta\b[^>]*property=["']og:/i.test(head)) {
    return `Preserved handwritten metadata in ${path}`;
  }
  if ((start < 0) !== (stop < 0) || stop < start) throw new Error(`${path}: broken social markers.`);

  const { width, height } = await jpegSize(join(base, screenshot));
  const image = new URL(screenshot, site).href;
  const tags = {
    "og:type": "website", "og:site_name": "Kidzone", "og:title": title,
    "og:description": summary, "og:url": new URL(href, site).href,
    "og:image": image, "og:image:type": "image/jpeg",
    "og:image:width": width, "og:image:height": height, "og:image:alt": alt,
    "twitter:card": "summary_large_image", "twitter:title": title,
    "twitter:description": summary, "twitter:image": image
  };
  const indent = head.match(/^([ \t]*)<meta/im)?.[1] ?? "  ";
  const lines = Object.entries(tags).map(([key, value]) => {
    const attr = key.startsWith("og:") ? "property" : "name";
    return `<meta ${attr}="${key}" content="${escapeAttribute(String(value))}">`;
  });
  const block = [begin, ...lines, end].join("\n" + indent);
  const next = start >= 0
    ? head.slice(0, start) + block + head.slice(stop + end.length)
    : head.replace(/\s*<\/head>$/i, (closing) => "\n" + indent + block + "\n" + indent.slice(2) + closing.trimStart());
  if (head === next) return `Unchanged ${path}`;
  await writeFile(file, html.replace(head, () => next));
  return `Updated ${path}`;
}

export async function updateProject(base, slug) {
  const folder = join("projects", slug);
  const metadata = JSON.parse(await readFile(join(base, folder, "project.json"), "utf8"));
  const record = projectRecord(slug, metadata);
  return updatePage(base, join(folder, record.entry), {
    ...record, alt: `Screenshot of ${record.title}`
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const readme = await readFile(join(root, "README.md"), "utf8");
  const summary = readme.match(/^\*\*(.+?\.)\*\*$/m)?.[1];
  if (!summary) throw new Error("README.md needs a bold opening sentence.");
  console.log(await updatePage(root, "index.html", {
    title: "Kidzone", summary, href: "./", screenshot: "projects/gingerbread-workshop/preview.jpg",
    alt: "A gingerbread castle with candy-colored turrets and a purple roof among snowy evergreens."
  }));
  for (const dir of await readdir(join(root, "projects"), { withFileTypes: true })) {
    if (dir.isDirectory() && (await readdir(join(root, "projects", dir.name))).includes("project.json")) {
      console.log(await updateProject(root, dir.name));
    }
  }
}
