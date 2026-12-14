# Gingerbread Workshop house format

**Design is the reusable unit** in the [Workshop](../projects/gingerbread-workshop/README.md). The browser library and the portable house file have separate version fields.

## Types

Notation below describes JSON. Brackets after a type mean an ordered array. A question mark marks a field older records may omit. Every panel key from the selected kit is required, including empty arrays.

| Type | Shape | Meaning |
| --- | --- | --- |
| Library | { version: 1, creations: Creation[] } | Up to 20 copies under `kidzone.gingerbread-workshop.creations.v1` |
| Creation | { id: string, name: string, kit?: KitId, design: Design, room?: Room, scenery?: SceneryId, night?: boolean, snow?: boolean } | The editor creates a UUID and prepends the copy. The reader accepts any string ID and limits names to 60 UTF-16 code units. |
| Design | Record<PanelId, Decoration[]> | Each panel owns its decorations in drawing order |
| Decoration | { tool: ToolId, color: HexColor, points: Point[], size?: number, layer?: integer, rotation?: integer } | A stroke or a stamp, discriminated by tool. At least one point. |
| Point | [x, y] | Two finite numbers in the owning panel's local units |
| HexColor | # followed by six hexadecimal digits | Case insensitive. Required even for fixed artwork. |

PanelId and ToolId are the literal keys listed below. Display names, icons and category labels are presentation details. There is no stored category, decoration ID or parent pointer.

## Kit identity and extensions

Portable files carry a stable `kit` ID alongside the panel artwork. The
[model catalog](../projects/gingerbread-workshop/model.js) defines the kits
independently of their display names. Give a new shape its own ID so existing
files keep their silhouette and decoration positions.

Kits can declare their own panel list. Each panel has a stable ID, label,
local drawing width and height, and a wall, roof, or floor role. An authored
rectangular panel supplies an origin, an across vector, and a down vector
in house coordinates. The edge vectors define size and orientation and
must be perpendicular to each other. Panels can face different directions
or slope. No engine or arbitrary mesh format is required.

The editor builds its piece tiles and history from that list. The two views
use the same physical dimensions and render each panel's saved artwork in its
own coordinates. The file reader validates the selected kit's keys and
decoration bounds, and the reveal sizes its effects to the number of panels.
An optional mirror partner is appropriate for panels with matching drawing
bounds. The original three kits keep their existing seven panels and gable
projection.

A test-only L-shaped kit has six exterior walls and two panels each for its
roof and floor. Its inner corner, panel lookups, artwork, history and file and
browser-library round trips exercise the variable panel count. This fixture
does not appear in the chooser. A published fourth kit still needs authored
artwork, a chooser preview, and a review of camera framing, entry, furniture
and collision. Custom polygon outlines or a change to how decoration points
are encoded would need a separate format decision.

The portable v1 file accepts an optional `environment` object with `scenery`
(`woods`, `beach`, `meadow`, or `dutch`), `night` and `snow` booleans. The browser library
stores the same preferences alongside each house. Older files can omit them
and open in Snowy Woods, during the day, with snow enabled. The environment
can change independently of the kit. Greetings and photo framing stay in the
postcard workflow.

## Original seven-panel coordinates

| Family | IDs | Width × height | Shape |
| --- | --- | --- | --- |
| Gable wall | `front`, `back` | 400 × 380 | Rectangle below a triangular peak |
| Side wall | `left`, `right` | 400 × 260 | Rectangle |
| Roof | `roof-left`, `roof-right` | 440 × 257 | Rectangle |
| Floor | `floor` | 400 × 400 | Rectangle |

Origin is the upper left of the panel's bounding box. Right increases x and down increases y. Include edges. Gables additionally require `y ≥ 120 × abs(x − 200) / 200`. The peak is [200, 0]. A point at [0, 0] fails on a gable and passes on a roof. Bounds apply to anchors and stroke samples. A stamp may extend past an edge.

These are saved drawing coordinates, independent of the kit's physical
dimensions. `panelLayout` maps legacy y coordinates to physical panel units and
back. The gable mapping joins the triangle and lower wall at the eave. The
SVG outline, 3D wall mesh and texture, door, and fixed side window use the same
physical layout. Stamp sizes and built-in feature proportions are defined in
physical units. The A-frame door can extend above the low eave, and a fixed
side window shrinks uniformly to fit a shallow wall. Neither fixture is part
of a saved design.

## ToolId

| Kind | Family | IDs | Color use |
| --- | --- | --- | --- |
| Stroke | Icing | `icing` | Stroke or dot |
| Stamp | Candy | `gumdrop`, `mint` | Sugar or peppermint tint |
| Stamp | Candy | `lollipop`, `candy-corn`, `candy-cane`, `candy-cane-flipped`, `snowflake` | Fixed |
| Stamp | Chocolate | `chocolate`, `chocolate-bar` | Fixed. The first is a Kiss. |
| Stamp | Character | `gingerbread-person` | Cookie color |
| Stamp | Novelty | `poop`, `star` | Fixed |
| Stamp | Window | `frosting-window`, `arched-window` | Frame color |

Directional stamps can carry an optional clockwise integer `rotation` in degrees from 0
through 359. The editor uses 15-degree increments. Older stamps open upright. Mirroring reverses the angle and also flips the hook for candy canes.

Icing uses every point in order. A single point makes a dot. A stamp uses its first point as its anchor. The editor writes one point per stamp. The reader permits additional in-bounds points. Keep the two cane orientations as distinct IDs.

The editor offers Vanilla `#fff3d5`, Berry `#ce5262`, Mint `#65a596`, Honey `#edbd59` and Cocoa `#684333`. The reader accepts other hex colors. The `mint` tool is a peppermint, independent of the Mint swatch.

## Size and layering

- Size scales stamp geometry or icing thickness. The editor writes 0.5 through 2 in steps of 0.25. The reader accepts any finite value in that interval. Missing size renders at 1.
- Layer is a positive safe integer when present. The editor assigns one above the largest explicit layer across the house, starting at 1. Missing layers count as zero for allocation.
- SVG paints in panel array order. Undo removes the last decoration on that panel. Three.js uses the explicit layer or the one-based panel array position. The reader allows duplicate layers. Preserve both array order and explicit layers. Sorting or filling gaps can change a legacy house.

## Example Design

A vanilla icing stroke above the door and a fixed-color star on one roof. The star retains the selected Berry swatch even though its artwork stays pale blue.

Open [Star Cottage](../projects/gingerbread-workshop/examples/star-cottage.json) to see the complete JSON. Follow the three icing points in `front` and the single star anchor in `roof-left`. The workshop tests load this same file, so the example has to stay readable as the format evolves.

## Portable house files

The [file reader](../projects/gingerbread-workshop/house-file.js) accepts one JSON object with format `kidzone-gingerbread`, version 1, a registered `kit` such as `cottage-7`, and a complete `design` for that kit. The file excludes save names, library IDs, history and camera state.

A file can contain up to 1 MiB, 500 decorations and 30,000 points in total. Stamps have exactly one point. Layers stop at 10,000,000. Unknown fields and invalid coordinates fail before preview. Opening a file requires confirmation and leaves the browser library untouched.

The kit can also be `aframe-7`, `lodge-7` or `windmill-7`. They share panel coordinates with `cottage-7`. Library entries without a kit open as Cottage. Mirroring is an editor setting. Files contain both actual decorations.
