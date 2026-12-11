#!/usr/bin/env node
// Captures projects/<slug>/screenshot.jpg for every entry in projects/index.json.
// Usage: node ./scripts/capture-screenshots.mjs [slug ...]
// With slugs, only those projects are recaptured. The script serves the repo
// with server.mjs on a free port (never 4173), and stops that server when done.

import { spawn } from "node:child_process";
import { readFile, stat } from "node:fs/promises";
import { createServer } from "node:net";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, expect } from "@playwright/test";

const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const outputWidth = 960;
const outputHeight = 600;
const jpegQuality = 80;
// brush-max's collage photo is larger at 80; 75 keeps it under the 150,000-byte limit.
const qualityOverrides = { "brush-max": 75 };
const maxBytes = 150_000;
const reservedPort = 4173;

// Every picture is 960x600 pixels. Most games fit a 960x600 CSS viewport at scale 1.
// The wide ones have a fixed-size stage (world-of-poo is 1200x800; photo-by-numbers and
// old-rules need more than 600px), so they render at a 1280x800 CSS viewport and are
// scaled down by deviceScaleFactor 0.75 to the same 960x600 pixels.
const defaultFrame = { width: outputWidth, height: outputHeight, scale: 1 };
const wideFrame = { width: 1280, height: 800, scale: 0.75 };
const frames = {
  "old-rules": wideFrame,
  "photo-by-numbers": wideFrame,
  "world-of-poo": wideFrame
};

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Per-slug setup: each step leaves the game in the state a player sees mid-game,
// past any start screen. Anything not listed gets the default (wait for the page).
const setups = {
  "astro-bot-screensaver": async (page) => {
    await wait(2500);
  },
  "brush-max": async (page) => {
    await page.locator("#startButton").click();
    await wait(1500);
  },
  "cat-city-mayhem": async (page) => {
    await wait(1500);
  },
  "cheeseworld": async (page) => {
    await wait(1500);
  },
  "color-mixer-lab": async (page) => {
    await wait(1000);
  },
  "dads-dodge-dance": async (page) => {
    await page.getByRole("button", { name: "Toss balloon" }).click();
    await wait(800);
  },
  "gingerbread-workshop": async (page) => {
    const editor = page.locator("#editor");
    await editor.scrollIntoViewIfNeeded();
    await page.getByRole("button", { name: "● Gumdrop", exact: true }).click();
    let box = await editor.boundingBox();
    await page.mouse.click(box.x + box.width * 0.4, box.y + box.height * 0.6);
    await page.getByRole("button", { name: "〰 Icing", exact: true }).click();
    box = await editor.boundingBox();
    await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.65);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.65, box.y + box.height * 0.7, { steps: 12 });
    await page.mouse.up();
    await wait(400);
  },
  "haunted-maze": async (page) => {
    await wait(1500);
  },
  "janice-puppet-workshop": async (page) => {
    await wait(1500);
  },
  "make-a-game": async (page) => {
    await wait(1500);
  },
  "math-knitting": async (page) => {
    await wait(1200);
  },
  "old-rules": async (page) => {
    await page.getByRole("button", { name: "START GAME" }).click();
    await wait(1500);
  },
  "photo-by-numbers": async (page) => {
    await page.getByRole("button", { name: "Try Sample" }).click();
    await page.getByRole("button", { name: "Proceed to Coloring" }).click();
    await page.getByRole("button", { name: "Orange" }).click();
    await wait(600);
  },
  // The game reports its phase on <main data-phase>; the drop is only live once it is "ready",
  // and the picture is taken after the fruit has settled (the same wait the spec uses).
  "splat-lab": async (page) => {
    await expect(page.locator("main")).toHaveAttribute("data-phase", "ready", { timeout: 15000 });
    await wait(1000);
    await page.getByRole("button", { name: "Drop" }).click();
    await expect(page.locator("main")).toHaveAttribute("data-phase", "settled", { timeout: 20000 });
    await wait(300);
  },
  // Level 1 is nearly empty at this frame; level 3 shows a poo structure and the toilet.
  "world-of-poo": async (page) => {
    await page.locator('.level-btn[data-level="2"]').click();
    await wait(1500);
  },
  // cat-city-rampage is a meta-refresh stub; its picture is taken after it lands
  // on cat-city-mayhem (see captureOne), so this setup is the same game's start.
  "cat-city-rampage": async (page) => {
    await wait(1500);
  }
};

async function freePort() {
  for (;;) {
    const port = await new Promise((resolve, reject) => {
      const probe = createServer();

      probe.on("error", reject);
      probe.listen(0, "127.0.0.1", () => {
        const { port: picked } = probe.address();

        probe.close(() => resolve(picked));
      });
    });

    if (port !== reservedPort) {
      return port;
    }
  }
}

function startServer(port) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [join(repoRoot, "server.mjs")], {
      env: { ...process.env, HOST: "127.0.0.1", PORT: String(port) },
      stdio: ["ignore", "pipe", "inherit"]
    });

    child.once("error", reject);
    child.once("exit", (code) => reject(new Error(`server exited ${code} before listening`)));
    child.stdout.on("data", (chunk) => {
      if (String(chunk).includes("listening")) {
        resolve(child);
      }
    });
  });
}

async function projectList() {
  const index = JSON.parse(await readFile(join(repoRoot, "projects", "index.json"), "utf8"));

  return index.projects;
}

// Reads width and height from the JPEG start-of-frame marker, without a dependency.
function jpegSize(buffer) {
  let offset = 2;

  while (offset + 9 < buffer.length) {
    if (buffer[offset] !== 0xff) {
      throw new Error("Not a JPEG marker stream.");
    }

    const marker = buffer[offset + 1];
    const length = buffer.readUInt16BE(offset + 2);

    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { height: buffer.readUInt16BE(offset + 5), width: buffer.readUInt16BE(offset + 7) };
    }

    offset += 2 + length;
  }

  throw new Error("No JPEG frame header found.");
}

async function captureOne(browser, baseUrl, project) {
  const frame = frames[project.slug] ?? defaultFrame;
  const context = await browser.newContext({
    viewport: { width: frame.width, height: frame.height },
    deviceScaleFactor: frame.scale,
    permissions: []
  });

  // No camera: getUserMedia rejects, as if the child had said no.
  await context.addInitScript(() => {
    if (navigator.mediaDevices) {
      navigator.mediaDevices.getUserMedia = () =>
        Promise.reject(new DOMException("Camera blocked for screenshots.", "NotAllowedError"));
    }
  });

  const page = await context.newPage();
  const errors = [];
  const blockedRequests = [];

  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") {
      errors.push(message.text());
    }
  });

  // Only the local server and the URLs the project declares in runtime.externalDependencies
  // may answer. Everything else is refused, so a picture cannot depend on an undeclared host.
  const declared = new Set(
    (project.runtime?.externalDependencies ?? []).map((dependency) => dependency.url)
  );

  await page.route("**/*", (route) => {
    const url = route.request().url();
    const host = new URL(url).hostname;

    if (host === "127.0.0.1" || host === "localhost" || declared.has(url)) {
      return route.continue();
    }

    blockedRequests.push(url);
    return route.abort();
  });

  await page.goto(new URL(project.href, baseUrl).href, { waitUntil: "load" });

  if (project.slug === "cat-city-rampage") {
    await page.waitForURL(/\/projects\/cat-city-mayhem\//);
  }

  await (setups[project.slug] ?? (() => wait(1000)))(page);

  // Clicks and focus scroll the page; the picture starts at the top of the game.
  await page.evaluate(() => window.scrollTo(0, 0));

  const output = join(repoRoot, "projects", project.slug, "screenshot.jpg");

  await page.screenshot({
    path: output,
    type: "jpeg",
    quality: qualityOverrides[project.slug] ?? jpegQuality,
    animations: "disabled"
  });
  await context.close();

  const buffer = await readFile(output);
  const { size: bytes } = await stat(output);
  const dims = jpegSize(buffer);

  if (dims.width !== outputWidth || dims.height !== outputHeight) {
    throw new Error(`${project.slug} picture is ${dims.width}x${dims.height}, not ${outputWidth}x${outputHeight}.`);
  }

  return { slug: project.slug, bytes, errors, blockedRequests };
}

const requested = process.argv.slice(2);
const projects = (await projectList()).filter(
  (project) => requested.length === 0 || requested.includes(project.slug)
);

if (requested.length && projects.length !== requested.length) {
  const known = new Set((await projectList()).map((project) => project.slug));
  const unknown = requested.filter((slug) => !known.has(slug));

  throw new Error(`Unknown project slug(s): ${unknown.join(", ")}`);
}

const port = await freePort();
const server = await startServer(port);
const baseUrl = `http://127.0.0.1:${port}/`;
let browser;

try {
  browser = await chromium.launch({ headless: true });

  for (const project of projects) {
    const result = await captureOne(browser, baseUrl, project);
    const flag = result.bytes > maxBytes ? "  OVER 150 KB" : "";

    console.log(
      `${result.slug}: ${result.bytes} bytes, ${result.errors.length} console error(s), ${result.blockedRequests.length} blocked request(s)${flag}`
    );

    for (const message of result.errors) {
      console.log(`  error: ${message}`);
    }

    for (const url of result.blockedRequests) {
      console.log(`  blocked: ${url}`);
    }
  }
} finally {
  await browser?.close();
  server.kill();
}
