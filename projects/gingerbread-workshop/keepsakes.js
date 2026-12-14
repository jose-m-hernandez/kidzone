import {hostSave} from './host.js';

// Browser downloads never need a server or a stored copy.
export async function download(blob, filename) {
  if (hostSave) return hostSave(blob, filename);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  try {
    document.body.append(link);
    link.click();
  } finally {
    link.remove();
    // Let the browser start reading the blob before releasing it.
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
}

// A download is named after its house, without characters that file systems
// refuse. An unnamed house keeps the plain name.
export function fileName(houseName, extension, fallback) {
  const base = houseName.replace(/[\u0000-\u001f\u007f\\/:*?"<>|.]+/g, ' ').trim().replace(/\s+/g, '-').slice(0, 60);
  return `${base || fallback}.${extension}`;
}

async function flatPicture(ctx, editor) {
  // Keep the gradient, crumb pattern and clipping path inside the SVG.
  const copy = editor.cloneNode(true);
  copy.querySelector('#marker').remove();
  copy.querySelector('#stamp-preview').remove();
  copy.setAttribute('width', 1460);
  copy.setAttribute('height', 950);
  const source = new XMLSerializer().serializeToString(copy);
  const url = URL.createObjectURL(new Blob([source], {type: 'image/svg+xml'}));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    ctx.drawImage(image, 70, 70);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function postcard(view, editor) {
  const card = document.createElement('canvas');
  card.width = 1600;
  card.height = 1200;
  const ctx = card.getContext('2d');
  ctx.fillStyle = '#fff8ea';
  ctx.fillRect(0, 0, card.width, card.height);
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#a43742';
  ctx.setLineDash([22, 14]);
  ctx.strokeRect(30, 30, 1540, 1140);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(70, 70, 1460, 950, 30);
  ctx.clip();
  let flat = true;
  if (view) {
    try {
      view.capture(ctx, 70, 70, 1460, 950);
      flat = false;
    } catch {
      // WebGL may have lost its context since the last frame.
    }
  }
  if (flat) await flatPicture(ctx, editor);
  ctx.restore();
  // Repaint only the caption strip while typing. The picture stays frozen.
  function caption(text) {
    ctx.fillStyle = '#fff8ea';
    ctx.fillRect(50, 1022, 1500, 140);
    ctx.fillStyle = '#236352';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'italic 62px Georgia, serif';
    ctx.fillText(text, 800, 1092, 1420);
  }
  return {card, flat, caption};
}
