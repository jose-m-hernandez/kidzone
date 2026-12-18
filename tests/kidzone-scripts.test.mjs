import assert from "node:assert/strict";
import { readFile, unlink, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

import { updatePage } from "../scripts/update-social-meta.mjs";
import { assertSocialMeta, assertDeclaredExternalUrls, assertSensitiveApis, externalUrls } from "../scripts/check.mjs";
import { projectRecord } from "../scripts/update-project-index.mjs";

function metadata(overrides = {}) {
  return {
    title: "Sky Catcher",
    summary: "Catch falling stars.",
    date: "2026-05-23",
    ageRange: "6-10",
    interaction: ["pointer"],
    safety: {
      privacy: "Local-only play.",
      adultHelp: "None required.",
      notes: "No timers."
    },
    runtime: {
      type: "static",
      requiresServer: false,
      networkAccess: "none",
      storesData: false,
      externalDependencies: []
    },
    ...overrides
  };
}

test("a valid project becomes a shelf record", () => {
  const record = projectRecord("sky-catcher", metadata());
  assert.equal(record.href, "./projects/sky-catcher/");
  assert.equal(record.shelf, true);
});

test("a date the shelf can't format is refused before it blanks the shelf", () => {
  assert.throws(() => projectRecord("sky-catcher", metadata({ date: "12/09/2026" })), /calendar date/);
  assert.throws(() => projectRecord("sky-catcher", metadata({ date: "2026-13-40" })), /calendar date/);
});

test("TBD safety notes keep a project off the shelf", () => {
  const unfinished = metadata({
    ageRange: "TBD",
    safety: { privacy: "Local-only play.", adultHelp: "TBD before publishing.", notes: "TBD before publishing." }
  });

  assert.throws(() => projectRecord("sky-catcher", unfinished), /TBD/);
  assert.equal(projectRecord("sky-catcher", { ...unfinished, shelf: false }).shelf, false);
});

test("declaring outside network use needs at least one dependency", () => {
  const runtime = { ...metadata().runtime, networkAccess: "declared-external-dependency" };
  assert.throws(() => projectRecord("sky-catcher", metadata({ runtime })), /lists no externalDependencies/);
});

test("protocol-relative script addresses count as outside URLs", () => {
  assert.deepEqual(externalUrls(`s.src = "//cdn.example.com/x.js";`), ["https://cdn.example.com/x.js"]);
  assert.deepEqual(externalUrls("// a comment about example.com\nconst a = 1;"), []);
  assert.throws(
    () => assertDeclaredExternalUrls("sky-catcher", metadata(), "game.js", `<script src="//cdn.example.com/x.js"></script>`),
    /undeclared external URL https:\/\/cdn\.example\.com\/x\.js/
  );
});

test("file pickers made in JavaScript need file-upload declared", () => {
  for (const code of [
    `picker.type = "file";`,
    `input.setAttribute("type", "file");`,
    `const input = Object.assign(document.createElement("input"), { type: "file" });`,
    `await window.showOpenFilePicker();`
  ]) {
    assert.throws(() => assertSensitiveApis("sky-catcher", metadata(), "game.js", code), /file-upload/, code);
  }

  assert.doesNotThrow(() =>
    assertSensitiveApis("sky-catcher", metadata({ interaction: ["pointer", "file-upload"] }), "game.js", `picker.type = "file";`)
  );
});

test("asking for the microphone needs microphone declared", () => {
  const code = `navigator.mediaDevices.getUserMedia({ video: true, audio: true });`;
  const camera = metadata({ interaction: ["camera"] });

  assert.throws(() => assertSensitiveApis("sky-catcher", camera, "game.js", code), /microphone/);
  assert.doesNotThrow(() =>
    assertSensitiveApis("sky-catcher", camera, "game.js", `navigator.mediaDevices.getUserMedia({ video: true, audio: false });`)
  );
});

test("a microphone request after a nested video constraint still needs microphone declared", () => {
  const code = `navigator.mediaDevices.getUserMedia({ video: { width: 640 }, audio: true });`;
  const camera = metadata({ interaction: ["camera"] });

  assert.throws(() => assertSensitiveApis("sky-catcher", camera, "game.js", code), /microphone/);
});

test("an audio-only microphone request needs microphone declared and not camera", () => {
  const code = `navigator.mediaDevices.getUserMedia({ audio: true });`;
  const microphone = metadata({ interaction: ["microphone"] });

  assert.doesNotThrow(() => assertSensitiveApis("sky-catcher", microphone, "game.js", code));
});

test("a video request needs camera declared, even when the microphone is declared", () => {
  const code = `navigator.mediaDevices.getUserMedia({ video: { width: 640 }, audio: false });`;
  const microphone = metadata({ interaction: ["microphone"] });

  assert.throws(() => assertSensitiveApis("sky-catcher", microphone, "game.js", code), /camera/);
});

test("media devices used outside an audio-only request still need camera declared", () => {
  const microphone = metadata({ interaction: ["microphone"] });

  assert.throws(
    () => assertSensitiveApis("sky-catcher", microphone, "game.js", `const list = await navigator.mediaDevices.enumerateDevices();`),
    /camera/
  );
});

test("a getUserMedia reference that is not called still needs microphone declared", () => {
  const code = `const ask = navigator.mediaDevices.getUserMedia;\nawait ask({ audio: true });`;
  const camera = metadata({ interaction: ["camera"] });

  assert.throws(() => assertSensitiveApis("sky-catcher", camera, "game.js", code), /microphone/);
});

test("brackets inside a string do not hide a microphone request that follows them", () => {
  const nothingDeclared = metadata({ interaction: [] });

  assert.throws(
    () => assertSensitiveApis("sky-catcher", nothingDeclared, "game.js", `navigator.mediaDevices.getUserMedia({ label: "))", audio: true });`),
    /microphone/
  );
  assert.throws(
    () => assertSensitiveApis("sky-catcher", nothingDeclared, "game.js", `navigator.mediaDevices.getUserMedia({ "audio": true });`),
    /microphone/
  );
});

test("a video element later in the file does not make an audio-only request a camera request", () => {
  const code = `navigator.mediaDevices.getUserMedia({ audio: true });\nconst video = document.querySelector("video");`;
  const microphone = metadata({ interaction: ["microphone"] });

  assert.doesNotThrow(() => assertSensitiveApis("sky-catcher", microphone, "game.js", code));
});

test("a getUserMedia call whose constraints cannot be read needs both camera and microphone", () => {
  const code = `navigator.mediaDevices.getUserMedia(constraints);`;
  const microphone = metadata({ interaction: ["microphone"] });

  assert.throws(() => assertSensitiveApis("sky-catcher", microphone, "game.js", code), /camera/);
});

test("a date that is not on the calendar is refused", () => {
  assert.throws(() => projectRecord("sky-catcher", metadata({ date: "2026-02-30" })), /calendar date/);
  assert.throws(() => projectRecord("sky-catcher", metadata({ date: "2025-02-29" })), /calendar date/);
  assert.equal(projectRecord("sky-catcher", metadata({ date: "2028-02-29" })).date, "2028-02-29");
});

test("a computed key or an expression that is not a literal false still requests the device", () => {
  const microphone = metadata({ interaction: ["microphone"] });
  const camera = metadata({ interaction: ["camera"] });

  assert.throws(
    () => assertSensitiveApis("sky-catcher", microphone, "game.js", `navigator.mediaDevices.getUserMedia({ audio: true, [track]: true });`),
    /camera/
  );
  assert.throws(
    () => assertSensitiveApis("sky-catcher", microphone, "game.js", `navigator.mediaDevices.getUserMedia({ audio: true, video: false || useCamera });`),
    /camera/
  );
  assert.throws(
    () => assertSensitiveApis("sky-catcher", camera, "game.js", `navigator.mediaDevices.getUserMedia({ video: true, [track]: true });`),
    /microphone/
  );
  assert.throws(
    () => assertSensitiveApis("sky-catcher", camera, "game.js", `navigator.mediaDevices.getUserMedia({ video: true, audio: false && useMic });`),
    /microphone/
  );
});

test("a quoted video or audio key set to false does not request the device", () => {
  const nothingDeclared = metadata({ interaction: [] });

  assert.doesNotThrow(() =>
    assertSensitiveApis("sky-catcher", nothingDeclared, "game.js", `navigator.mediaDevices.getUserMedia({ "video": false, "audio": false });`)
  );
  assert.doesNotThrow(() =>
    assertSensitiveApis("sky-catcher", nothingDeclared, "game.js", `navigator.mediaDevices.getUserMedia({ 'video': false, 'audio': false });`)
  );
});

test("an updatedAt on a day the calendar does not have is refused like the date", () => {
  assert.throws(() => projectRecord("sky-catcher", metadata({ updatedAt: "2026-02-30T00:00:00Z" })), /updatedAt/);
  assert.equal(
    projectRecord("sky-catcher", metadata({ updatedAt: "2028-02-29T00:00:00Z" })).updatedAt,
    "2028-02-29T00:00:00Z"
  );
});

test("project previews escape titles, stay stable and are required", async (t) => {
  const base = fileURLToPath(new URL("../", import.meta.url));
  const slug = "dads-dodge-dance";
  const folder = new URL(`../projects/${slug}/`, import.meta.url);
  const data = JSON.parse(await readFile(new URL("project.json", folder), "utf8"));
  const record = projectRecord(slug, data);
  const page = { ...record, alt: "Screenshot of Dad's Dodge Dance" };
  const path = `social-${randomUUID()}-index.html`;
  const file = new URL("../" + path, import.meta.url);
  const original = await readFile(new URL(record.entry, folder), "utf8");
  const bare = original.replace(/<!-- social-meta:begin -->[\s\S]*?<!-- social-meta:end -->/, "");
  await writeFile(file, bare, { flag: "wx" });
  t.after(() => unlink(file));
  assert.throws(() => assertSocialMeta(file, bare), /index\.html needs og:title/);
  await updatePage(base, path, page);
  const first = await readFile(file, "utf8");
  assert.match(first, /og:title" content="Dad&#39;s Dodge Dance"/);
  assertSocialMeta(file, first, "Dad's Dodge Dance");
  assert.throws(() => assertSocialMeta(file, first, "Other"), /index\.html og:title/);
  await updatePage(base, path, page);
  assert.equal(await readFile(file, "utf8"), first);
});
