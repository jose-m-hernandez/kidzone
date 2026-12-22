import { execFileSync } from "node:child_process";
import { access, readdir, readFile } from "node:fs/promises";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkProjectIndex } from "./update-project-index.mjs";
import { escapeAttribute } from "./update-social-meta.mjs";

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

    if (directory === repoRoot && entry.name === ".codex") continue;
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
    const entry = metadata.entry ?? "index.html";
    const url = entry === "index.html" ? page : page + entry;
    text = text.replace(`<link rel="canonical" href="${page}">`, "")
      .replace(`<meta property="og:url" content="${url}">`, "")
      .replace(`<meta property="og:image" content="${page}preview.jpg">`, "")
      .replace(`<meta name="twitter:image" content="${page}preview.jpg">`, "");
    if (metadata.screenshot) {
      const image = new URL(metadata.screenshot, page).href;
      if (image.startsWith(page)) {
        text = text.replace(`<meta property="og:image" content="${image}">`, "")
          .replace(`<meta name="twitter:image" content="${image}">`, "");
      }
    }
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

// The argument text of each getUserMedia( call, up to its matching ")". Nested
// braces (such as video: { width: 640 }) are why one regex cannot read it.
function getUserMediaArguments(text) {
  // A bracket inside a string literal is not code, so blank it out before
  // counting. Words and quotes stay, so a quoted "audio" key still counts.
  const code = text.replace(
    /"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`/g,
    (literal) => literal.replace(/[()[\]{}]/g, " ")
  );
  const calls = [];

  for (const match of code.matchAll(/getUserMedia\s*\(/g)) {
    const open = match.index + match[0].length - 1;
    let depth = 0;
    let end = open;

    for (; end < code.length; end++) {
      if ("({[".includes(code[end])) {
        depth += 1;
      } else if (")}]".includes(code[end])) {
        depth -= 1;
        if (depth === 0) {
          break;
        }
      }
    }

    calls.push(code.slice(open + 1, end));
  }

  return calls;
}

// Index of the bracket that closes the one opened at `open`, or -1 when the
// text ends first. String literals are skipped so their brackets do not count.
function closingIndex(text, open) {
  let depth = 0;

  for (let index = open; index < text.length; index++) {
    const char = text[index];

    if (char === "\"" || char === "'" || char === "`") {
      index = endOfString(text, index);
    } else if ("({[".includes(char)) {
      depth += 1;
    } else if (")}]".includes(char)) {
      depth -= 1;
      if (depth === 0) {
        return index;
      }
    }
  }

  return -1;
}

// Index of the quote that closes the string opened at `start`, or the last
// index when it never closes.
function endOfString(text, start) {
  for (let index = start + 1; index < text.length; index++) {
    if (text[index] === "\\") {
      index += 1;
    } else if (text[index] === text[start]) {
      return index;
    }
  }

  return text.length - 1;
}

// Splits text at each separator that sits outside brackets and string literals.
function topLevelSplit(text, separator) {
  const parts = [];
  let start = 0;
  let depth = 0;

  for (let index = 0; index < text.length; index++) {
    const char = text[index];

    if (char === "\"" || char === "'" || char === "`") {
      index = endOfString(text, index);
    } else if ("({[".includes(char)) {
      depth += 1;
    } else if (")}]".includes(char)) {
      depth -= 1;
    } else if (char === separator && depth === 0) {
      parts.push(text.slice(start, index));
      start = index + 1;
    }
  }

  parts.push(text.slice(start));
  return parts;
}

// The name of a property key that is a plain identifier, a quoted name or a
// number. Anything else (computed, escaped, a method) returns null.
function plainKey(key) {
  if (/^[A-Za-z_$][\w$]*$/.test(key) || /^\d+$/.test(key)) {
    return key;
  }

  const quoted = /^(["'])([^"'\\]*)\1$/.exec(key);

  return quoted ? quoted[2] : null;
}

// A call asks for a kind of media unless its constraints are an object literal
// that leaves that kind out or sets it to the literal false. Anything else
// counts as asking for both kinds: a constraint that is not an object literal,
// a spread, a computed key, a shorthand or method, or a value that is any
// expression other than the literal false.
function requestsMedia(argument, kind) {
  const constraints = argument.trim();

  if (!constraints.startsWith("{") || closingIndex(constraints, 0) !== constraints.length - 1) {
    return true;
  }

  for (const property of topLevelSplit(constraints.slice(1, -1), ",")) {
    const text = property.trim();

    if (text === "") {
      continue;
    }

    if (text.startsWith("...")) {
      return true;
    }

    const [keyText, ...valueParts] = topLevelSplit(text, ":");
    const name = plainKey(keyText.trim());

    if (name === null) {
      return true;
    }

    if (name !== kind) {
      continue;
    }

    if (valueParts.length === 0 || valueParts.join(":").trim() !== "false") {
      return true;
    }
  }

  return false;
}

export function assertSensitiveApis(slug, metadata, file, text) {
  const mediaCalls = getUserMediaArguments(text);
  // getUserMedia used without a call (passed on or tested for) could ask for
  // either kind. navigator.mediaDevices used any other way (enumerateDevices,
  // getDisplayMedia) still counts as camera use, as it did before.
  const bareReference = /getUserMedia(?!\s*\()/.test(text);
  const otherMediaDevices = /navigator\.mediaDevices/.test(
    text.replace(/navigator\.mediaDevices\.getUserMedia\s*\(/g, "")
  );
  const asksForCamera =
    bareReference || otherMediaDevices || mediaCalls.some((argument) => requestsMedia(argument, "video"));
  const asksForMicrophone =
    bareReference || mediaCalls.some((argument) => requestsMedia(argument, "audio"));

  if (asksForCamera && !metadata.interaction.includes("camera")) {
    throw new Error(`${slug} uses camera APIs in ${file} but interaction does not include camera.`);
  }

  if (asksForMicrophone && !metadata.interaction.includes("microphone")) {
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

// summary is project.json's one-line description. When given, the og and
// twitter descriptions must repeat it, so a page cannot drift from its source.
// The plain name="description" tag is not checked: it is worded on purpose.
export function assertSocialMeta(file, html, title, summary) {
  const head = html.replace(/<!--[\s\S]*?-->/g, "").match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] ?? "";
  const tags = new Map();
  for (const [tag] of head.matchAll(/<meta\b[^>]*>/gi)) {
    const key = tag.match(/\s(?:property|name)=["']([^"']+)["']/i)?.[1];
    const content = tag.match(/\scontent=(["'])(.*?)\1/i)?.[2];
    if (key) tags.set(key, content);
  }
  for (const key of ["og:title", "og:description", "og:image", "twitter:card"]) {
    if (!tags.get(key)?.trim()) throw new Error(file + " needs " + key + ".");
  }
  if (title && tags.get("og:title") !== escapeAttribute(title)) {
    throw new Error(file + " og:title must match project.json.");
  }
  if (summary) {
    for (const key of ["og:description", "twitter:description"]) {
      if (tags.get(key) !== escapeAttribute(summary)) {
        throw new Error(file + " " + key + " must match project.json summary.");
      }
    }
  }
}

async function checkProjectRiskDeclarations() {
  for (const directory of await projectDirectories()) {
    const slug = directory.name;
    const projectRoot = join(projectsRoot, slug);
    const metadata = JSON.parse(await readFile(join(projectRoot, "project.json"), "utf8"));

    const entry = join(projectRoot, metadata.entry ?? "index.html");
    assertSocialMeta(entry, await readFile(entry, "utf8"), metadata.title, metadata.summary);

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
  assertSocialMeta("index.html", await readFile(join(repoRoot, "index.html"), "utf8"));
  await checkProjectRiskDeclarations();
  await checkProjectScreenshots();
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await runChecks();
  console.log("Kidzone checks passed.");
}
