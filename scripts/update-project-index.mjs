import { access, readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const kidzoneRoot = dirname(scriptDir);
const projectsRoot = join(kidzoneRoot, "projects");
const indexPath = join(projectsRoot, "index.json");
const runtimeTypes = new Set(["static"]);
const networkAccessModes = new Set(["none", "declared-external-dependency"]);

function assertString(value, label, slug) {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${slug}/project.json needs a non-empty ${label}.`);
  }
}

function assertBoolean(value, label, slug) {
  if (typeof value !== "boolean") {
    throw new Error(`${slug}/project.json needs a boolean ${label}.`);
  }
}

function assertObject(value, label, slug) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`${slug}/project.json needs a ${label} object.`);
  }
}

function assertStringArray(value, label, slug) {
  if (!Array.isArray(value) || !value.length) {
    throw new Error(`${slug}/project.json needs a non-empty ${label} array.`);
  }

  if (!value.every((item) => typeof item === "string" && item.trim())) {
    throw new Error(`${slug}/project.json ${label} must contain strings.`);
  }
}

function assertSafeEntry(entry, slug) {
  assertString(entry, "entry", slug);

  if (entry.startsWith("/") || entry.split("/").includes("..")) {
    throw new Error(`${slug}/project.json entry must stay inside the project folder.`);
  }
}

function assertScreenshot(value, slug) {
  if (value === undefined) {
    return;
  }

  assertString(value, "screenshot", slug);

  if (value.startsWith("/") || value.split("/").includes("..")) {
    throw new Error(`${slug}/project.json screenshot must stay inside the project folder.`);
  }
}

function assertSafety(metadata, slug) {
  assertString(metadata.ageRange, "ageRange", slug);
  assertStringArray(metadata.interaction, "interaction", slug);
  assertObject(metadata.safety, "safety", slug);
  assertString(metadata.safety.privacy, "safety.privacy", slug);
  assertString(metadata.safety.adultHelp, "safety.adultHelp", slug);
  assertString(metadata.safety.notes, "safety.notes", slug);
}

// new-project.mjs writes "TBD" into the fields a parent reads before a kid
// plays. A project can't go on the shelf until someone has filled them in.
function assertNoPlaceholders(metadata, slug) {
  const fields = {
    ageRange: metadata.ageRange,
    "safety.privacy": metadata.safety.privacy,
    "safety.adultHelp": metadata.safety.adultHelp,
    "safety.notes": metadata.safety.notes
  };

  for (const [label, value] of Object.entries(fields)) {
    if (/\bTBD\b/i.test(value)) {
      throw new Error(
        `${slug}/project.json ${label} still says TBD. Fill it in, or set "shelf": false until it is ready.`
      );
    }
  }
}

function assertRuntime(metadata, slug) {
  assertObject(metadata.runtime, "runtime", slug);
  assertString(metadata.runtime.type, "runtime.type", slug);

  if (!runtimeTypes.has(metadata.runtime.type)) {
    throw new Error(`${slug}/project.json runtime.type must be one of: ${[...runtimeTypes].join(", ")}.`);
  }

  assertBoolean(metadata.runtime.requiresServer, "runtime.requiresServer", slug);
  assertString(metadata.runtime.networkAccess, "runtime.networkAccess", slug);

  if (!networkAccessModes.has(metadata.runtime.networkAccess)) {
    throw new Error(
      `${slug}/project.json runtime.networkAccess must be one of: ${[...networkAccessModes].join(", ")}.`
    );
  }

  assertBoolean(metadata.runtime.storesData, "runtime.storesData", slug);

  if (!Array.isArray(metadata.runtime.externalDependencies)) {
    throw new Error(`${slug}/project.json runtime.externalDependencies must be an array.`);
  }

  for (const dependency of metadata.runtime.externalDependencies) {
    assertObject(dependency, "runtime.externalDependencies item", slug);
    assertString(dependency.name, "runtime.externalDependencies[].name", slug);
    assertString(dependency.url, "runtime.externalDependencies[].url", slug);
    assertString(dependency.reason, "runtime.externalDependencies[].reason", slug);
  }

  if (
    metadata.runtime.networkAccess === "none" &&
    metadata.runtime.externalDependencies.length
  ) {
    throw new Error(`${slug}/project.json cannot list external dependencies when networkAccess is none.`);
  }

  if (
    metadata.runtime.networkAccess === "declared-external-dependency" &&
    !metadata.runtime.externalDependencies.length
  ) {
    throw new Error(
      `${slug}/project.json networkAccess is declared-external-dependency but lists no externalDependencies.`
    );
  }
}

// Date.parse accepts 2026-02-30 and rolls it over to March, so read the parts
// back and check the date is the one that was written.
function isCalendarDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) {
    return false;
  }

  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(0);

  date.setUTCFullYear(year, month - 1, day);

  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

export function projectRecord(slug, metadata) {
  assertString(metadata.title, "title", slug);
  assertString(metadata.summary, "summary", slug);

  if (metadata.description !== undefined) {
    assertString(metadata.description, "description", slug);
  }

  if (metadata.date !== undefined) {
    assertString(metadata.date, "date", slug);

    // landing.js formats this date; an unparseable one would throw there
    // and blank every card on the shelf, not just this one.
    if (!isCalendarDate(metadata.date)) {
      throw new Error(`${slug}/project.json date must be a calendar date like 2026-05-23.`);
    }
  }

  if (metadata.updatedAt !== undefined &&
      (typeof metadata.updatedAt !== "string" ||
       !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/.test(metadata.updatedAt) ||
       !isCalendarDate(metadata.updatedAt.slice(0, 10)) ||
       !Number.isFinite(Date.parse(metadata.updatedAt)))) {
    throw new Error(`${slug}/project.json updatedAt must be an ISO timestamp with a timezone.`);
  }

  const entry = metadata.entry ?? "index.html";

  assertSafeEntry(entry, slug);

  if (metadata.cta !== undefined) {
    assertString(metadata.cta, "cta", slug);
  }

  if (
    metadata.tags !== undefined &&
    (!Array.isArray(metadata.tags) || !metadata.tags.every((tag) => typeof tag === "string"))
  ) {
    throw new Error(`${slug}/project.json tags must be strings.`);
  }

  if (metadata.order !== undefined && !Number.isFinite(metadata.order)) {
    throw new Error(`${slug}/project.json order must be a number.`);
  }

  if (metadata.shelf !== undefined && typeof metadata.shelf !== "boolean") {
    throw new Error(`${slug}/project.json shelf must be true or false.`);
  }

  assertScreenshot(metadata.screenshot, slug);
  assertSafety(metadata, slug);
  assertRuntime(metadata, slug);

  if (metadata.shelf !== false) {
    assertNoPlaceholders(metadata, slug);
  }

  return {
    slug,
    title: metadata.title,
    description: metadata.description ?? metadata.summary,
    date: metadata.date ?? null,
    dateSource: metadata.dateSource ?? "project metadata",
    updatedAt: metadata.updatedAt ?? null,
    updatedAtSource: metadata.updatedAtSource ?? "project metadata",
    summary: metadata.summary,
    href:
      entry === "index.html"
        ? `./projects/${slug}/`
        : `./projects/${slug}/${entry}`,
    screenshot: metadata.screenshot ? `./projects/${slug}/${metadata.screenshot}` : null,
    entry,
    cta: metadata.cta ?? "Open project",
    tags: metadata.tags ?? [],
    order: metadata.order ?? 999,
    shelf: metadata.shelf ?? true,
    ageRange: metadata.ageRange,
    interaction: metadata.interaction,
    safety: metadata.safety,
    runtime: metadata.runtime
  };
}

async function readProject(directory) {
  const metadataPath = join(projectsRoot, directory.name, "project.json");
  const metadata = JSON.parse(await readFile(metadataPath, "utf8"));
  const entry = metadata.entry ?? "index.html";

  await access(join(projectsRoot, directory.name, entry));

  return projectRecord(directory.name, metadata);
}

export async function projectIndex() {
  const entries = await readdir(projectsRoot, { withFileTypes: true });
  const projectDirectories = entries.filter(
    (entry) => entry.isDirectory() && !entry.name.startsWith("_")
  );
  const projects = [];

  for (const directory of projectDirectories) {
    projects.push(await readProject(directory));
  }

  // Most recently updated first; creation dates remain separate provenance.
  // Older metadata without updatedAt falls back to its original creation date.
  projects.sort(
    (first, second) =>
      (Date.parse(second.updatedAt ?? second.date) || 0) -
      (Date.parse(first.updatedAt ?? first.date) || 0) ||
      first.order - second.order ||
      first.title.localeCompare(second.title)
  );

  return `${JSON.stringify({ projects }, null, 2)}\n`;
}

export async function updateProjectIndex() {
  const index = await projectIndex();

  await writeFile(indexPath, index, "utf8");

  return JSON.parse(index).projects;
}

export async function checkProjectIndex() {
  const expectedIndex = await projectIndex();
  const currentIndex = await readFile(indexPath, "utf8");

  if (currentIndex !== expectedIndex) {
    throw new Error("projects/index.json is stale. Run the update-project-index script.");
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--check")) {
    await checkProjectIndex();
    console.log("projects/index.json is up to date.");
  } else {
    const projects = await updateProjectIndex();

    console.log(`Updated projects/index.json with ${projects.length} project(s).`);
  }
}
