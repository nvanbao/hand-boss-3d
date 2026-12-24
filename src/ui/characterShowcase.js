import '../styles/showcase.css';

// The intro displays the actual combat rigs. Preview controls never call
// combat, request camera access, spend currency or touch the save file.
export function createCharacterShowcase(el, { playerRig, bossRig, cameraFX }) {
  const shell = el.closest('.app-shell');
  const stage = el.querySelector('.model-stage');
  const controls = el.querySelector('.model-controls');
  const name = el.querySelector('[data-character]');
  const number = el.querySelector('[data-number]');
  const action = el.querySelector('[data-preview]');
  const cast = [playerRig,bossRig];
  const headings = cast.map(rig => rig.group.rotation.y);
  let selected = 0;
  let active = false;
  let transformed = false;
  let drag = null;

  function select(index) {
    selected = index;
    transformed = false;
    bossRig.setEnraged(false);
    const rig = cast[index];
    cast.forEach((actor,i) => {
      actor.group.visible = i === index;
      actor.group.rotation.y = i === index ? -.32 : headings[i];
      actor.setState('idle');
    });
    cameraFX.focusModel(rig.group);
    name.textContent = rig.group.name;
    el.querySelector('[data-lore]').textContent = index
      ? 'Dạ Xoa trỗi dậy từ thành cổ, gọi mưa lửa xuống thung lũng.'
      : 'Giữa biển cát, Bạch Hồ giữ cửa ải cuối cùng trước đội quân Dạ Xoa.';
    number.textContent = index ? '02 / 02' : '01 / 02';
    action.textContent = index ? 'Biến hình' : 'Vung kiếm';
    el.classList.toggle('show-boss',Boolean(index));
  }

  controls.querySelectorAll('[data-cycle]').forEach(button => {
    button.addEventListener('click', () => select(1-selected));
  });
  action.addEventListener('click', () => {
    if (selected) {
      transformed = !transformed;
      bossRig.setEnraged(transformed);
      action.textContent = transformed ? 'Hoàn nguyên' : 'Biến hình';
    } else {
      playerRig.setState('slash',.77);
    }
  });

  stage.addEventListener('pointerdown',event => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = { id:event.pointerId, x:event.clientX, angle:cast[selected].group.rotation.y };
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointermove',event => {
    if (drag?.id !== event.pointerId) return;
    cast[selected].group.rotation.y = drag.angle+(event.clientX-drag.x)*6/stage.clientWidth;
  });
  stage.addEventListener('lostpointercapture', () => { drag = null; });
  stage.addEventListener('keydown',event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    cast[selected].group.rotation.y += event.key==='ArrowRight' ? .26 : -.26;
  });

  return {
    show() {
      if (active) return;
      active = true;
      shell.classList.add('showcase-active');
      select(selected);
    },
    hide() {
      if (!active) return;
      active = false;
      drag = null;
      shell.classList.remove('showcase-active');
      cameraFX.focusModel(null);
      cast.forEach((rig,i) => {
        rig.group.visible = true;
        rig.group.rotation.y = headings[i];
        rig.setState('idle');
      });
      bossRig.setEnraged(false);
    }
  };
}
