import assert from "node:assert/strict";
import { request } from "node:http";
import { after, before, test } from "node:test";

import { createKidzoneServer } from "../server.mjs";

let server;
let origin;

before(async () => {
  server = createKidzoneServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
});

after(() => new Promise((resolve) => server.close(resolve)));

// fetch() would follow redirects and normalise the path, so send it raw.
function get(path) {
  return new Promise((resolve, reject) => {
    request(`${origin}${path}`, (response) => {
      response.resume();
      response.on("end", () => resolve(response));
    }).on("error", reject).end();
  });
}

test("a project folder without a trailing slash redirects, like GitHub Pages", async () => {
  const response = await get("/projects/make-a-game?level=2");
  assert.equal(response.statusCode, 301);
  assert.equal(response.headers.location, "/projects/make-a-game/?level=2");
});

test("a project folder with a trailing slash serves its index.html", async () => {
  const response = await get("/projects/make-a-game/");
  assert.equal(response.statusCode, 200);
  assert.match(response.headers["content-type"], /text\/html/);
});

test("files Pages never publishes are not served", async () => {
  for (const path of ["/.git/config", "/.github/workflows/checks.yml", "/node_modules/three/package.json"]) {
    assert.equal((await get(path)).statusCode, 404, path);
  }
});

test("a malformed or null-byte path is a bad request, not a server error", async () => {
  assert.equal((await get("/a%00b")).statusCode, 400);
  assert.equal((await get("/%E0%A4%A")).statusCode, 400);
});

test("paths outside the site are refused", async () => {
  assert.equal((await get("/..%2f..%2fetc%2fpasswd")).statusCode, 403);
});
