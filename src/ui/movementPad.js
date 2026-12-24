export function createMovementPad(pad, enabled) {
  let pointer = null;
  let bounds;
  const move = {x:0,z:0};

  function reset() {
    if (pointer === null) return;
    pointer = null;
    move.x = move.z = 0;
    pad.firstElementChild.style.transform = '';
  }

  function drag(event) {
    if (pointer !== event.pointerId) return;
    const x = (event.clientX-bounds.left)/bounds.width - .5;
    const z = (event.clientY-bounds.top)/bounds.height - .5;
    const distance = Math.hypot(x,z);
    const scale = distance < .06 ? 0 : 1/Math.max(.3,distance);
    move.x = x*scale;
    move.z = z*scale;
    pad.firstElementChild.style.transform = 'translate('+move.x*75+'%,'+move.z*75+'%)';
  }

  pad?.addEventListener('pointerdown', event => {
    if (pointer !== null || !enabled() || event.button !== 0) return;
    pointer = event.pointerId;
    bounds = pad.getBoundingClientRect();
    pad.setPointerCapture(pointer);
    drag(event);
  });
  pad?.addEventListener('pointermove',drag);
  for (const type of ['pointerup','pointercancel','lostpointercapture']) {
    pad?.addEventListener(type,event => {
      if (event.pointerId === pointer) reset();
    });
  }
  return { read: () => pointer === null ? null : move, reset };
}
