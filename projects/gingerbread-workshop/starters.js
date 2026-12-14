import {addDecoration, createDesign, models, getKit, kitPanels} from './model.js';

// Starter art is ordinary editable candy. Every house gets fresh arrays.
export function starter(kit, decorated) {
  const design = createDesign(kitPanels(kit));
  if (decorated && kit === 'mushroom-7') {
    // White candy spots on the cap.
    const pieces = kitPanels(kit), {x, y, radius} = pieces[1].sector;
    for (const [turn, reach, size] of [[0, .62, 2], [1.3, .4, 1.5], [2.5, .7, 1.8], [3.7, .45, 2], [4.9, .68, 1.6], [0, 0, 1.8]]) {
      addDecoration(design, 'cap', {tool: 'mint', color: '#fff3d5', size,
        points: [[x + radius * reach * Math.sin(turn), y + radius * reach * Math.cos(turn)]]}, undefined, pieces);
    }
    return design;
  }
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
