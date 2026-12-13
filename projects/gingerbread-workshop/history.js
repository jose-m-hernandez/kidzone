import {addDecoration, nextLayer, panels} from './model.js';

// The editor owns one history per open house. Each piece has its own timeline,
// but all pieces share layer numbers so a redo cannot collide with a new stamp.
export function createHistory(design) {
  const timelines = new Map(panels.map(({id}) => [id, {past: [], future: []}]));
  let layer = nextLayer(design);

  function record(id, edit) {
    const {past, future} = timelines.get(id);
    past.push(edit);
    future.length = 0;
  }

  // A single stamp or stroke only needs one saved item. For a whole-piece
  // change, keep the displaced list so Undo can put it back in one step.
  function add(id, item) {
    if (!addDecoration(design, id, item, layer)) return false;
    const placed = design[id].at(-1);
    layer++;
    record(id, {kind: 'add', item: placed});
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

  function undo(id) {
    const {past, future} = timelines.get(id);
    const edit = past.pop();
    if (!edit) return;
    if (edit.kind === 'add') design[id].pop();
    else design[id] = edit.before;
    future.push(edit);
  }

  function redo(id) {
    const {past, future} = timelines.get(id);
    const edit = future.pop();
    if (!edit) return;
    if (edit.kind === 'add') design[id].push(edit.item);
    else design[id] = edit.after;
    past.push(edit);
  }

  return {
    add, replace, undo, redo,
    canUndo: id => timelines.get(id).past.length > 0,
    canRedo: id => timelines.get(id).future.length > 0,
    nextLayer: () => layer
  };
}
