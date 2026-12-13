import * as THREE from './vendor/three.module.js';
import {decorationScale, panelLayout} from './model.js';

// A cutout in the cookie lets the actual room show through. The inverse
// mask puts a faint tint only on the panes, leaving the frame solid.
export function windowLayer(wall, panel, kit) {
  const paper = panelLayout(panel, kit);
  const makeMask = () => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;
    return new THREE.CanvasTexture(canvas);
  };
  const holes = makeMask();
  const cookie = makeMask();
  wall.material.alphaMap = cookie;
  wall.material.alphaTest = .5;
  const glass = new THREE.Mesh(wall.geometry, new THREE.MeshBasicMaterial({
    alphaMap: holes, transparent: true, opacity: .09, depthWrite: false,
    side: THREE.DoubleSide, color: '#a4e5ff', toneMapped: false
  }));
  glass.material.forceSinglePass = true;
  wall.add(glass);
  let previous;

  function update(items) {
    const windows = items.filter(item => ['arched-window', 'frosting-window'].includes(item.tool));
    const key = JSON.stringify(windows);
    if (key === previous) return;
    previous = key;
    const ctx = holes.image.getContext('2d');
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = 'white';
    if (!panel.gable) {
      // Preserve the vanilla crossbars painted into the two side walls.
      for (const x of [186, 262]) for (const y of [126, 211]) ctx.fillRect(x, y, 64, 73);
    }

    // A pane crossing the eaves spans two different texture scales.
    const bands = panel.gable ? [[0,120], [120,panel.h]] : [[0,panel.h]];
    for (const [top, bottom] of bands) {
      const y = top * 512 / panel.h;
      const h = (bottom - top) * 512 / panel.h;
      const scale = h / (paper.project(bottom) - paper.project(top));
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, y, 512, h);
      ctx.clip();
      ctx.setTransform(512 / panel.w, 0, 0, scale, 0, y - paper.project(top)*scale);
      for (const item of windows) {
        const [x, anchor] = item.points[0];
        const size = decorationScale(item);
        ctx.save();
        ctx.translate(x, paper.project(anchor));
        ctx.scale(size, size);
        ctx.beginPath();
        if (item.tool === 'arched-window') {
          ctx.arc(0, -4, 21, Math.PI, 2*Math.PI);
          ctx.lineTo(21, 25);
          ctx.lineTo(-21, 25);
        } else ctx.rect(-21, -25, 42, 50);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    const inverse = cookie.image.getContext('2d');
    inverse.fillStyle = 'white';
    inverse.fillRect(0, 0, 512, 512);
    inverse.globalCompositeOperation = 'difference';
    inverse.drawImage(holes.image, 0, 0);
    inverse.globalCompositeOperation = 'source-over';
    holes.needsUpdate = cookie.needsUpdate = true;
  }
  return {
    update,
    light(night) {
      glass.material.color.set(night ? '#ffb341' : '#a4e5ff');
      glass.material.opacity = night ? .14 : .09;
    },
    dispose() {
      holes.dispose();
      cookie.dispose();
      glass.material.dispose();
    }
  };
}
