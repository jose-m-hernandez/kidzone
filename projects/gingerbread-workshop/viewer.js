import {createView} from './view.js';
import {getKit, defaultRoom} from './model.js';

// The standalone page owns only a camera and its controls. It needs no
// workshop history, storage, file picker or editing tools.
export function mount({kit, design, room, style}, settings) {
  const $ = id => document.getElementById(id);
  const name = getKit(kit).name;
  document.title = $('title').textContent = name;
  const view = createView($('scene'), ({mode, lifted, text, windmill, bladesTurning}) => {
    $('status').textContent = text;
    $('windmill-blades').hidden = !windmill;
    $('windmill-blades').textContent = bladesTurning ? 'Pause blades' : 'Turn blades';
    $('windmill-blades').disabled = mode === 'inside' || matchMedia('(prefers-reduced-motion: reduce)').matches;
    $('roof').textContent = lifted ? 'Put roof back' : 'Lift roof';
    $('inside').textContent = mode === 'inside' ? 'Go outside' : 'Step inside';
    $('inside').onclick = () => view.action(mode === 'inside' ? 'outside' : 'inside');
    $('forward').textContent = mode === 'inside' ? 'Step forward' : 'Look down';
    $('backward').textContent = mode === 'inside' ? 'Step back' : 'Look up';
    $('inside').disabled = Boolean(getKit(kit).round);
    $('zoom-in').disabled = $('zoom-out').disabled = mode === 'inside';
  });
  view.setStyle(style);
  view.setModel(kit);
  view.setRoom(room ?? defaultRoom);
  view.setScenery(settings.scenery);
  view.setNight(settings.night);
  view.setSnow(settings.snow);
  view.update(design);
  view.home();
  for (const button of document.querySelectorAll('[data-action]')) {
    button.onclick = () => view.action(button.id);
  }
  $('home').onclick = view.home;
  $('controls').hidden = false;
}
