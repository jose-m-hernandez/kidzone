import {addDecoration, nextLayer, panels, partner, reflect} from './model.js';
import {maxDecorations, maxSamples, sampleCount} from './house-file.js';

// The editor owns one history per open house. Each piece has its own timeline,
// but all pieces share layer numbers so a redo cannot collide with a new stamp.
export function createHistory(design, panelList = panels) {
  const timelines = new Map(panelList.map(({id}) => [id, {past: [], future: []}]));
  let layer = nextLayer(design);

  function record(id, edit) {
    const {past, future} = timelines.get(id);
    past.push(edit);
    // Branching on either piece invalidates a shared redo on both.
    for (const old of future) {
      if (old.pair) timelines.get(partner(id, panelList)).future.length = 0;
    }
    future.length = 0;
  }

  // A single stamp or stroke only needs one saved item. For a whole-piece
  // change, keep the displaced list so Undo can put it back in one step.
  function add(id, item, mirror = false) {
    if (!addDecoration(design, id, item, layer, panelList)) return false;
    const placed = design[id].at(-1);
    layer++;
    const other = mirror && partner(id, panelList);
    if (other) {
      const copy = reflect(panelList.find(p => p.id === id), placed);
      copy.layer = layer++;
      design[other].push(copy);
      const edit = {kind: 'add', pair: {[id]: placed, [other]: copy}};
      record(id, edit);
      record(other, edit);
    } else record(id, {kind: 'add', item: placed});
    return true;
  }

  function replace(id, items) {
    if (!items.length && !design[id].length) return;
    const before = design[id];
    const after = structuredClone(items);
    for (const item of after) item.layer = layer++;
    design[id] = after;
    record(id, {kind: 'replace', before, after});
  }

  function remove(id, index) {
    const before = design[id];
    if (!Number.isInteger(index) || index < 0 || index >= before.length) return false;
    const after = before.filter((_, position) => position !== index);
    design[id] = after;
    record(id, {kind: 'replace', before, after});
    return true;
  }

  // A mirrored stroke is one edit shared by two timelines. Never pop a
  // newer, independent decoration off the opposite wall by mistake.
  function available(id, from) {
    const edit = timelines.get(id)[from].at(-1);
    return !!edit && (!edit.pair || timelines.get(partner(id, panelList))[from].at(-1) === edit);
  }

  // Removing something and filling the space elsewhere leaves an undo or redo
  // that no longer fits. Only growth past a limit is refused: a house that is
  // already over must still be able to step back under. Returns the limit in
  // the way, if any, so the editor can say which one is full.
  function overfilled(keys, edit, undoing) {
    const now = Object.values(design);
    const next = Object.entries(design).map(([key, list]) => {
      if (!keys.includes(key)) return list;
      if (edit.kind === 'replace') return undoing ? edit.before : edit.after;
      return undoing ? list.slice(0, -1) : [...list, edit.pair?.[key] ?? edit.item];
    });
    const items = lists => lists.reduce((n, list) => n + list.length, 0);
    const grows = (count, limit) => count(next) > limit && count(next) > count(now);
    if (grows(items, maxDecorations)) return 'decorations';
    if (grows(sampleCount, maxSamples)) return 'icing';
  }

  let refusedBy;
  // False means a limit refused the move; the house and both stacks are untouched.
  function move(id, from, to) {
    if (!available(id, from)) return true;
    const edit = timelines.get(id)[from].at(-1);
    const keys = edit.pair ? Object.keys(edit.pair) : [id];
    const undoing = from === 'past';
    refusedBy = overfilled(keys, edit, undoing);
    if (refusedBy) return false;
    for (const key of keys) {
      const timeline = timelines.get(key);
      timeline[to].push(timeline[from].pop());
      if (edit.kind === 'replace') design[key] = undoing ? edit.before : edit.after;
      else if (undoing) design[key].pop();
      else design[key].push(edit.pair?.[key] ?? edit.item);
    }
    return true;
  }

  return {
    add, replace, remove,
    undo: id => move(id, 'past', 'future'),
    redo: id => move(id, 'future', 'past'),
    refusedBy: () => refusedBy,
    canUndo: id => available(id, 'past'),
    canRedo: id => available(id, 'future'),
    nextLayer: () => layer
  };
}
