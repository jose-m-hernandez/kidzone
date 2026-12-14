import {addDecoration, createDesign, models, getKit, kitPanels} from './model.js';

// Starter art is ordinary editable candy. Every house gets fresh arrays.
export function starter(kit, decorated) {
  const design = createDesign(kitPanels(kit));
  if (!decorated || getKit(kit).panels) return design;
  const accent = ['#ce5262', '#669ebc', '#35957e', '#ce5262'][models.findIndex(m => m.id === kit)];
  const stamp = (id, tool, x, y) =>
    addDecoration(design, id, {tool, color: accent, points: [[x, y]], size: 1.5});
  for (const id of ['front', 'back']) {
    if (kit !== 'windmill-7') addDecoration(design, id, {tool: 'icing', color: '#fff3d5',
      points: [[18,134], [200,24], [382,134]], size: 1.5});
    stamp(id, 'star', 200, 92);
    if (kit !== 'windmill-7') for (const x of [88,312]) stamp(id, 'arched-window', x, 220);
  }
  for (const id of ['roof-left', 'roof-right']) {
    for (let x = 40; x <= 400; x += 60) {
      stamp(id, kit === 'aframe-7' ? 'star' : 'mint', x, 196);
      stamp(id, 'gumdrop', x, 52);
    }
  }
  return design;
}
