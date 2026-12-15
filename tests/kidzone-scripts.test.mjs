import assert from "node:assert/strict";
import { test } from "node:test";

import { assertDeclaredExternalUrls, assertSensitiveApis, externalUrls } from "../scripts/check.mjs";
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
