// This is the entire HTML document in the ZIP. No live editor DOM is copied.
export const viewerPage = (data, script, licenses) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Gingerbread house</title>
<style>
* { box-sizing: border-box }
body { margin: 0; padding: clamp(12px,3vw,32px); background: #faf3e7; color: #432c23;
  font: 16px system-ui, sans-serif; text-align: center; border-top: 6px solid #a43742 }
main { max-width: 1100px; margin: auto }
h1 { margin: 0 0 16px; font: 500 clamp(26px,5vw,42px) Georgia, serif }
#scene { width: 100%; height: min(64vh,78vw); min-height: 220px; border-radius: 22px;
  overflow: hidden; background: #e8ede6; touch-action: none; cursor: grab }
#scene:active { cursor: grabbing }
canvas { display: block; width: 100%; height: 100% }
nav:not([hidden]) { display: flex; justify-content: center; flex-wrap: wrap; gap: 7px }
button { min-height: 44px; border-radius: 12px; border: 1px solid #cfb9a3; background: #fffaf2;
  color: inherit; padding: 6px 12px; cursor: pointer; font: 600 14px system-ui }
button:hover { background: #fbe9dd }
#inside { background: #236352; color: white }
button:disabled { opacity: .5 }
:focus-visible { outline: 3px solid #a43742; outline-offset: 2px }
small { display: block; margin-top: 16px }
</style>
</head>
<body>
<main>
<h1 id="title">Gingerbread house</h1>
<div id="scene" tabindex="0" role="application" aria-label="3D house. Drag or use arrow keys to explore."></div>
<p id="status" role="status">Opening the house…</p>
<nav id="controls" hidden aria-label="House view">
<button id="inside">Step inside</button>
<button id="windmill-blades" data-action hidden>Pause blades</button><button id="roof" data-action>Lift roof</button>
<button id="turn-left" data-action aria-label="Turn left">↶</button>
<button id="turn-right" data-action aria-label="Turn right">↷</button>
<button id="forward" data-action>Look down</button>
<button id="backward" data-action>Look up</button>
<button id="zoom-in" data-action aria-label="Zoom in">+</button>
<button id="zoom-out" data-action aria-label="Zoom out">−</button>
<button id="home">Reset view</button>
</nav>
<small>Drag to turn the view or use the arrow keys.</small>
</main>
<!--
${licenses.join('\n\n')}
-->
<script type="application/json" id="viewer-data">${data}</script>
<script>${script}</script>
</body>
</html>`;
