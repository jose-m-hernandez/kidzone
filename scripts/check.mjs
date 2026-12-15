import { execFileSync } from "node:child_process";
import { access, readdir, readFile } from "node:fs/promises";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkProjectIndex } from "./update-project-index.mjs";

const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const projectsRoot = join(repoRoot, "projects");
const skippedDirectories = new Set([".git", "node_modules"]);
const codeExtensions = new Set([".css", ".html", ".js", ".mjs"]);
const localHosts = new Set(["127.0.0.1", "localhost", "kidzone.local"]);
const ignoredExternalHosts = new Set(["www.w3.org"]);

async function javascriptFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const entryPath = join(directory, entry.name);

    if (entry.isDirectory() && !skippedDirectories.has(entry.name)) {
      files.push(...await javascriptFiles(entryPath));
    } else if (entry.isFile() && [".js", ".mjs"].includes(extname(entry.name))) {
      files.push(entryPath);
    }
  }

  return files;
}

async function projectDirectories() {
  const entries = await readdir(projectsRoot, { withFileTypes: true });

  return entries.filter((entry) => entry.isDirectory() && !entry.name.startsWith("_"));
}

async function codeFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const entryPath = join(directory, entry.name);

    if (entry.isDirectory() && !skippedDirectories.has(entry.name)) {
      files.push(...await codeFiles(entryPath));
    } else if (entry.isFile() && codeExtensions.has(extname(entry.name))) {
      files.push(entryPath);
    }
  }

  return files;
}

export function externalUrls(text) {
  const absolute = [...text.matchAll(/https?:\/\/[^\s"'<>)]*/g)].map((match) => match[0]);
  // Protocol-relative addresses such as "//cdn.example.com/x.js" load over the
  // network too. Only count them right after a quote or url(, so a // comment
  // is not mistaken for one.
  const protocolRelative = [...text.matchAll(/(?<=["'`(])\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)+[^\s"'`<>)]*/gi)]
    .map((match) => `https:${match[0]}`);

  return [...absolute, ...protocolRelative]
    .map((url) => url.replace(/[.,;]+$/, ""))
    .filter((url) => {
      let parsed;

      try {
        parsed = new URL(url);
      } catch {
        return false;
      }

      return !localHosts.has(parsed.hostname) && !ignoredExternalHosts.has(parsed.hostname);
    });
}

export function assertDeclaredExternalUrls(slug, metadata, file, text) {
  const declaredUrls = new Set(
    metadata.runtime.externalDependencies.map((dependency) => dependency.url)
  );

  // Static link previews describe the published page. Only omit exact
  // metadata tags pointing to this project's own Pages directory.
  if (extname(file) === ".html") {
    const page = `https://jose-m-hernandez.github.io/kidzone/projects/${slug}/`;
    text = text.replace(`<link rel="canonical" href="${page}">`, "")
      .replace(`<meta property="og:url" content="${page}">`, "")
      .replace(`<meta property="og:image" content="${page}preview.jpg">`, "")
      .replace(`<meta name="twitter:image" content="${page}preview.jpg">`, "");
  }
  for (const url of externalUrls(text)) {
    if (!declaredUrls.has(url)) {
      throw new Error(
        `${slug} references undeclared external URL ${url} in ${file}. Add it to runtime.externalDependencies.`
      );
    }
  }
}

const fileUploadPattern = new RegExp([
  /type\s*[=:]\s*["']file["']/.source,
  /setAttribute\(\s*["']type["']\s*,\s*["']file["']/.source,
  /showOpenFilePicker/.source
].join("|"));

export function assertSensitiveApis(slug, metadata, file, text) {
  if (
    /navigator\.mediaDevices|getUserMedia/.test(text) &&
    !metadata.interaction.includes("camera")
  ) {
    throw new Error(`${slug} uses camera APIs in ${file} but interaction does not include camera.`);
  }

  if (
    /getUserMedia\s*\(\s*\{[^}]*\baudio\s*:(?!\s*false\b)/.test(text) &&
    !metadata.interaction.includes("microphone")
  ) {
    throw new Error(`${slug} asks for the microphone in ${file} but interaction does not include microphone.`);
  }

  if (fileUploadPattern.test(text) && !metadata.interaction.includes("file-upload")) {
    throw new Error(`${slug} uses file upload in ${file} but interaction does not include file-upload.`);
  }

  if (
    /localStorage|sessionStorage|indexedDB|document\.cookie/.test(text) &&
    !metadata.runtime.storesData
  ) {
    throw new Error(`${slug} uses browser storage in ${file} but runtime.storesData is false.`);
  }
}

async function checkProjectRiskDeclarations() {
  for (const directory of await projectDirectories()) {
    const slug = directory.name;
    const projectRoot = join(projectsRoot, slug);
    const metadata = JSON.parse(await readFile(join(projectRoot, "project.json"), "utf8"));

    for (const file of await codeFiles(projectRoot)) {
      const text = await readFile(file, "utf8");

      assertDeclaredExternalUrls(slug, metadata, file, text);
      assertSensitiveApis(slug, metadata, file, text);
    }
  }
}

async function checkProjectScreenshots() {
  for (const directory of await projectDirectories()) {
    const slug = directory.name;
    const metadata = JSON.parse(await readFile(join(projectsRoot, slug, "project.json"), "utf8"));

    if (typeof metadata.screenshot !== "string" || !metadata.screenshot.trim()) {
      throw new Error(
        `${slug} needs a screenshot field in project.json. Capture one with node ./scripts/capture-screenshots.mjs ${slug}.`
      );
    }

    try {
      await access(join(projectsRoot, slug, metadata.screenshot));
    } catch {
      throw new Error(`${slug} screenshot ${metadata.screenshot} is missing from projects/${slug}/.`);
    }
  }
}

export async function runChecks() {
  for (const file of await javascriptFiles(repoRoot)) {
    execFileSync(process.execPath, ["--check", file], {
      stdio: "inherit"
    });
  }

  await checkProjectIndex();
  await checkProjectRiskDeclarations();
  await checkProjectScreenshots();
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await runChecks();
  console.log("Kidzone checks passed.");
}
