// IDs travel with saved houses. Labels and icons can change without breaking a save.
// A stroke uses all its points. A stamp uses the first point as its anchor.
// Fixed artwork keeps the selected color in the record even when it ignores it.
export const tools = /** @type {const} */ ([
  { id: 'icing', label: 'Icing', icon: '〰', kind: 'stroke', colorMode: 'palette' },
  { id: 'gumdrop', label: 'Gumdrop', icon: '●', kind: 'stamp', colorMode: 'palette' },
  { id: 'mint', label: 'Peppermint', icon: '◎', kind: 'stamp', colorMode: 'palette' },
  { id: 'lollipop', label: 'Lollipop', icon: '🍭', kind: 'stamp', colorMode: 'fixed' },
  { id: 'candy-corn', label: 'Candy corn', icon: '▲', kind: 'stamp', colorMode: 'fixed' },
  { id: 'candy-cane', label: 'Candy cane', icon: '⌁', kind: 'stamp', colorMode: 'fixed' },
  { id: 'snowflake', label: 'Sugar snowflake', icon: '❄', kind: 'stamp', colorMode: 'fixed' },
  { id: 'candy-cane-flipped', label: 'Flipped candy cane', icon: '↔', kind: 'stamp', colorMode: 'fixed' },
  { id: 'poop', label: 'Poop emoji', icon: '💩', kind: 'stamp', colorMode: 'fixed' },
  { id: 'gingerbread-person', label: 'Gingerbread man', icon: '♟', kind: 'stamp', colorMode: 'palette' },
  { id: 'chocolate', label: 'Chocolate Kiss', icon: '♦', kind: 'stamp', colorMode: 'fixed' },
  { id: 'chocolate-bar', label: 'Chocolate bar', icon: '▦', kind: 'stamp', colorMode: 'fixed' },
  { id: 'star', label: 'Sugar star', icon: '★', kind: 'stamp', colorMode: 'fixed' },
  { id: 'frosting-window', label: 'Frosting window', icon: '⊞', kind: 'stamp', colorMode: 'palette' },
  { id: 'arched-window', label: 'Arched frosting window', icon: '⌒', kind: 'stamp', colorMode: 'palette' },
]);

/** @typedef {typeof tools[number]['id']} ToolId */
