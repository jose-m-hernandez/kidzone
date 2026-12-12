# Gingerbread Workshop house format

Snapshot of the [workshop](../projects/gingerbread-workshop/README.md) at `2e0e45f`. **Design is the reusable unit.** Only the browser library has a version today. There is no standalone file reader yet.

## Types

Notation below describes JSON. Brackets after a type mean an ordered array. A question mark marks a field older records may omit. All seven panel keys are required, including empty arrays.

| Type | Shape | Meaning |
| --- | --- | --- |
| Library | { version: 1, creations: Creation[] } | Up to 20 copies under `kidzone.gingerbread-workshop.creations.v1` |
| Creation | { id: string, name: string, design: Design } | The editor creates a UUID and prepends the copy. The reader accepts any string ID and limits names to 60 UTF-16 code units. |
| Design | Record<PanelId, Decoration[]> | Each panel owns its decorations in drawing order |
| Decoration | { tool: ToolId, color: HexColor, points: Point[], size?: number, layer?: integer } | A stroke or a stamp, discriminated by tool. At least one point. |
| Point | [x, y] | Two finite numbers in the owning panel's local units |
| HexColor | # followed by six hexadecimal digits | Case insensitive. Required even for fixed artwork. |

PanelId and ToolId are the literal keys listed below. Display names, icons and category labels are presentation details. There is no stored category, decoration ID, rotation or parent pointer.

## PanelId

| Family | IDs | Width × height | Shape |
| --- | --- | --- | --- |
| Gable wall | `front`, `back` | 400 × 380 | Rectangle below a triangular peak |
| Side wall | `left`, `right` | 400 × 260 | Rectangle |
| Roof | `roof-left`, `roof-right` | 440 × 257 | Rectangle |
| Floor | `floor` | 400 × 400 | Rectangle |

Origin is the upper left of the panel's bounding box. Right increases x and down increases y. Include edges. Gables additionally require `y ≥ 120 × abs(x − 200) / 200`. The peak is [200, 0]. A point at [0, 0] fails on a gable and passes on a roof. Bounds apply to anchors and stroke samples. A stamp may extend past an edge.

## ToolId

| Kind | Family | IDs | Color use |
| --- | --- | --- | --- |
| Stroke | Icing | `icing` | Stroke or dot |
| Stamp | Candy | `gumdrop`, `mint` | Sugar or peppermint tint |
| Stamp | Candy | `lollipop`, `candy-corn`, `candy-cane`, `candy-cane-flipped` | Fixed |
| Stamp | Chocolate | `chocolate`, `chocolate-bar` | Fixed. The first is a Kiss. |
| Stamp | Character | `gingerbread-person` | Cookie color |
| Stamp | Novelty | `poop`, `star` | Fixed |
| Stamp | Window | `frosting-window`, `arched-window` | Frame color |

Icing uses every point in order. A single point makes a dot. A stamp uses its first point as its anchor. The editor writes one point per stamp. The reader permits additional in-bounds points. Keep the two cane orientations as distinct IDs.

The editor offers Vanilla `#fff3d5`, Berry `#ce5262`, Mint `#65a596`, Honey `#edbd59` and Cocoa `#684333`. The reader accepts other hex colors. The `mint` tool is a peppermint, independent of the Mint swatch.

## Size and layering

- Size scales stamp geometry or icing thickness. The editor writes 0.5 through 2 in steps of 0.25. The reader accepts any finite value in that interval. Missing size renders at 1.
- Layer is a positive safe integer when present. The editor assigns one above the largest explicit layer across the house, starting at 1. Missing layers count as zero for allocation.
- SVG paints in panel array order. Undo removes the last decoration on that panel. Three.js uses the explicit layer or the one-based panel array position. The reader allows duplicate layers. Preserve both array order and explicit layers. Sorting or filling gaps can change a legacy house.

## Example Design

A vanilla icing stroke above the door and a fixed-color star on one roof. The star retains the selected Berry swatch even though its artwork stays pale blue.

```json
{
  "front": [
    {"tool":"icing","color":"#fff3d5","points":[[160,190],[200,165],[240,190]],"size":1,"layer":1}
  ],
  "back": [],
  "left": [],
  "right": [],
  "roof-left": [
    {"tool":"star","color":"#ce5262","points":[[100,80]],"size":1.25,"layer":2}
  ],
  "roof-right": [],
  "floor": []
}
```

## Proposed portable boundary

Wrap one Design with a format identifier, a format version and a kit identifier for this seven-panel geometry. Version this envelope independently of Library. Exclude browser IDs, names, other copies, editor selection, unfinished strokes, undo history and camera state. Fixed doors, painted base windows, furniture and lighting belong to the current scene. Added frosting windows belong to Design.

Before enabling import, define file and geometry limits, reject unknown keys and types, and validate every point before replacing the working copy. The [library reader](../projects/gingerbread-workshop/saves.js) tolerates extra properties and lacks resource limits on drawings. It is insufficient as a public file validator.

Sources for changes to this contract are [geometry and edits](../projects/gingerbread-workshop/model.js), [artwork](../projects/gingerbread-workshop/candy.js), [editor](../projects/gingerbread-workshop/app.js) and [3D rendering](../projects/gingerbread-workshop/view.js).
