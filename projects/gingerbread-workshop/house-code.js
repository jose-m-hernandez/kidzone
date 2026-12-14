// A house code is the editable house file as text that can be copied into a
// note or a message. It is compressed where the browser can, and the plain
// file contents are accepted too.
const prefix = 'GH1.';
const maxBytes = 1024 * 1024;

async function pipe(bytes, transform) {
  const reader = new Blob([bytes]).stream().pipeThrough(transform).getReader();
  const chunks = [];
  let size = 0;
  for (;;) {
    const {done, value} = await reader.read();
    if (done) break;
    size += value.length;
    // A short code must not be able to expand without limit.
    if (size > maxBytes) {
      await reader.cancel();
      throw new Error('House code too large.');
    }
    chunks.push(value);
  }
  return new Uint8Array(await new Blob(chunks).arrayBuffer());
}

export async function encodeCode(json) {
  if (typeof CompressionStream !== 'function') return json;
  const packed = await pipe(new TextEncoder().encode(json), new CompressionStream('deflate-raw'));
  let binary = '';
  for (const byte of packed) binary += String.fromCharCode(byte);
  return prefix + btoa(binary);
}

// Returns the house file text. The caller still validates it as a house file.
export async function decodeCode(text) {
  const code = text.trim();
  if (code.length > 2 * maxBytes) throw new Error('House code too large.');
  if (code.startsWith('{')) return code;
  // Notes and messages may wrap a long code onto several lines.
  const joined = code.replace(/\s+/g, '');
  if (!joined.startsWith(prefix)) throw new Error('Not a house code.');
  const packed = Uint8Array.from(atob(joined.slice(prefix.length)), char => char.charCodeAt(0));
  return new TextDecoder().decode(await pipe(packed, new DecompressionStream('deflate-raw')));
}
