// A small, uncompressed ZIP. Each file has a header next to its bytes and
// a second entry in the directory at the end, pointing back to that header.
const encoder = new TextEncoder();
function crc32(bytes) {
  let crc = -1;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  return ~crc;
}

function zip(files) {
  const parts = [], directory = [];
  let offset = 0;
  for (const [path, text] of Object.entries(files)) {
    const name = encoder.encode(path);
    const data = encoder.encode(text);
    const header = new DataView(new ArrayBuffer(30));
    header.setUint32(0, 0x04034b50, true);
    header.setUint16(4, 20, true);
    header.setUint16(12, 33, true); // Earliest representable DOS date.
    header.setUint32(14, crc32(data), true);
    header.setUint32(18, data.length, true);
    header.setUint32(22, data.length, true);
    header.setUint16(26, name.length, true);
    parts.push(header, name, data);

    const entry = new DataView(new ArrayBuffer(46));
    entry.setUint32(0, 0x02014b50, true);
    entry.setUint16(4, 20, true);
    new Uint8Array(entry.buffer).set(new Uint8Array(header.buffer, 4), 6);
    entry.setUint32(42, offset, true);
    directory.push(entry, name);
    offset += header.byteLength + name.length + data.length;
  }
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, directory.length / 2, true);
  end.setUint16(10, directory.length / 2, true);
  end.setUint32(12, directory.reduce((n, part) => n + part.byteLength, 0), true);
  end.setUint32(16, offset, true);
  return new Blob([...parts, ...directory, end], {type: 'application/zip'});
}

// Dependencies come before their importers. Only these published assets
// travel with the house, never the live DOM, greeting or saved-house list.
export const paths = [
  'index.html', 'styles.css', 'KIDZONE-LICENSE.txt', 'vendor/THREE-LICENSE.txt',
  'tools.js', 'model.js', 'candy.js', 'design.js', 'history.js', 'saves.js',
  'starters.js', 'keepsakes.js', 'house-file.js', 'archive.js',
  'vendor/three.core.js', 'vendor/three.module.js', 'winter.js', 'weather.js', 'windows.js', 'assembly.js', 'view.js', 'app.js'
];

async function loadAssets() {
  const entries = await Promise.all(paths.map(async path => {
    const response = await fetch(new URL(path, import.meta.url), {mode: 'same-origin'});
    if (!response.ok) throw new Error('Missing workshop file');
    return [path, await response.text()];
  }));
  return Object.fromEntries(entries);
}

// A double-clicked file cannot reliably import neighboring ES modules.
// Give each bundled source a local blob URL and link its imports to the
// URLs already created. Keep original sources for another offline export.
function openOffline(assets, house) {
  globalThis.workshopAssets = assets;
  globalThis.workshopHouse = house;
  const urls = new Map();
  for (const [path, text] of Object.entries(assets)) {
    if (!path.endsWith('.js')) continue;
    const folder = path.slice(0, path.lastIndexOf('/') + 1);
    const linked = text.replace(/(from\s*|import\(\s*)(['"])\.\/([\w./-]+\.js)\2/g,
      (_, prefix, quote, relative) => {
        const target = urls.get(folder + relative);
        if (!target) throw new Error('Missing module ' + relative);
        return prefix + quote + target + quote;
      });
    urls.set(path, URL.createObjectURL(new Blob([linked], {type: 'text/javascript'})));
  }
  return import(urls.get('app.js'));
}

export async function archive(house, assets = globalThis.workshopAssets) {
  assets ??= await loadAssets();
  const script = '<script type="module" src="./app.js"></script>';
  if (!assets['index.html'].includes(script)) throw new Error('Missing workshop entry');
  return zip({
    'index.html': assets['index.html'].replace('<a href="../../">← Kidzone</a>', '')
      .replace(script, '<script src="./workshop.js"></script>'),
    'styles.css': assets['styles.css'],
    'workshop.js': `(${openOffline.toString()})(${JSON.stringify(assets)},${JSON.stringify(house)});`,
    'house.json': house,
    'KIDZONE-LICENSE.txt': assets['KIDZONE-LICENSE.txt'],
    'THREE-LICENSE.txt': assets['vendor/THREE-LICENSE.txt'],
    'README.txt': 'Extract all files together and open index.html in a browser. No internet required. Use Save house file to keep edits. Browser saves may be unavailable for local files.'
  });
}
