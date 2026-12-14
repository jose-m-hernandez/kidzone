import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync, readFileSync} from 'node:fs';

const folder = new URL('../', import.meta.url);

test('only host.js reaches for Claude', () => {
  const sources = readdirSync(folder).filter(name => name.endsWith('.js'));
  assert.ok(sources.includes('host.js'));
  const reaching = sources.filter(name =>
    /window\??\.claude|claude\??\.use|inArtifact/.test(readFileSync(new URL(name, folder), 'utf8')));
  assert.deepEqual(reaching, ['host.js']);
});
