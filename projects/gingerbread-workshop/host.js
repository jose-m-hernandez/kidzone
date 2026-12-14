// The only file that knows about Claude. Everything that differs between the
// website and a Claude artifact is here. An artifact page is sandboxed: it cannot start a download, cannot open
// window.confirm and has no parent folders to link to.
const claude = globalThis.window?.claude;
const inArtifact = Boolean(claude);

// Resolves to null where the viewer may not save files, such as a visitor who
// is not signed in. It can take a long time to answer, so never wait on load.
const downloads = Promise.resolve(claude?.use?.('downloads')).catch(() => null);

// Null on the website, where the page saves files itself.
export const hostSave = inArtifact ? async (blob, filename) => {
  const saver = await downloads;
  if (!saver) throw new Error('Saving files is not available here.');
  await saver.save({filename, data: blob});
} : null;

// What to show for a finished postcard canvas. A visitor who cannot download
// can still press and hold an image, which a canvas does not allow.
export function postcardDisplay(card) {
  if (!inArtifact) {
    return {element: card, redraw() {}, saveHint: 'You can attach the downloaded PNG in Messages or email.'};
  }
  const image = new Image();
  image.alt = 'Your gingerbread postcard';
  const draw = () => { image.src = card.toDataURL('image/png'); };
  let timer;
  return {
    element: image,
    // Draw the first picture at once, then wait for typing to pause.
    redraw() {
      clearTimeout(timer);
      if (image.src) timer = setTimeout(draw, 200);
      else draw();
    },
    saveHint: 'Press and hold the picture, or right-click it, to save it.'
  };
}

// Asking Claude uses the viewer's own account, so it is missing for visitors
// without one, and always on the website.
const sample = Promise.resolve(claude?.use?.('sample')).catch(() => null);
export const canAsk = sample.then(Boolean);

// onText gets the whole reply so far, once Claude starts writing it.
export async function askClaude(prompt, signal, onText) {
  const ask = await sample;
  if (!ask) throw new Error('Claude is not available here.');
  // Designing a house takes invention, so ask for the most capable model.
  return ask.json(prompt, {signal, cache: false, modelTier: 'complex', onText: ({text}) => onText(text)});
}

export function adaptPage(page) {
  if (!inArtifact) return;
  // The relative gallery link leads nowhere inside an artifact.
  page.querySelector('footer a').href =
    new URL('../../', page.querySelector('link[rel=canonical]').href).href;
  const buttons = ['download-file', 'recover-file', 'zip', 'download-picture', 'file-backup-hint']
    .map(id => page.getElementById(id));
  for (const button of buttons) button.hidden = true;
  downloads.then(saver => {
    for (const button of buttons) button.hidden = !saver;
  });
}
