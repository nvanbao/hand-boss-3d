import * as THREE from 'three';

let loader;
const availabilityCache = new Map();
const assetCache = new Map();

const STATE_PATTERNS = {
  idle: /idle|hover|breathe|fly|stand/i,
  telegraph: /roar|charge|windup|ready|taunt/i,
  attack: /attack|bite|slash|slam|strike|breath|fire/i,
  enrage: /enrage|transform|phase|scream|awaken/i,
  hit: /hit|hurt|damage|stagger|flinch/i,
  defeat: /death|die|defeat|fall/i
};

/**
 * Checks whether a local .glb file exists before invoking GLTFLoader,
 * preventing noisy console 404 errors when using procedural fallbacks.
 */
async function exists(url) {
  if (typeof fetch !== 'function') return false;
  if (availabilityCache.has(url)) return availabilityCache.get(url);
  try {
    const res = await fetch(url, { method: 'HEAD' });
    const ok = res.ok && !(res.headers.get('content-type') || '').includes('text/html');
    availabilityCache.set(url, ok);
    return ok;
  } catch {
    availabilityCache.set(url, false);
    return false;
  }
}

function findClip(clips, state) {
  if (!clips?.length) return null;
  const rx = STATE_PATTERNS[state];
  if (rx) {
    const match = clips.find((c) => rx.test(c.name));
    if (match) return match;
  }
  return state === 'idle' ? clips[0] : null;
}

/**
 * Loads a rigged .glb model from public/models/<name>.glb, auto-scales & grounds it
 * to match targetHeight, and returns a smooth AnimationMixer crossfade controller.
 */
export async function loadGLBModel(url, { parent, name = 'glb-actor', targetHeight = 2.4 } = {}) {
  if (!(await exists(url))) return null;
  let gltf = assetCache.get(url);
  if (!gltf) {
    try {
      if (!loader) {
        const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
        loader ??= new GLTFLoader();
      }
      gltf = await loader.loadAsync(url);
      assetCache.set(url, gltf);
    } catch {
      availabilityCache.set(url, false);
      return null;
    }
  }

  const root = new THREE.Group();
  root.name = name;
  const scene = gltf.scene.clone(true);

  const box = new THREE.Box3().setFromObject(scene);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const height = Math.max(0.01, size.y);
  const scale = targetHeight / height;
  scene.scale.setScalar(scale);
  scene.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
  root.add(scene);
  if (parent) parent.add(root);

  const mixer = new THREE.AnimationMixer(scene);
  const clips = gltf.animations || [];
  let currentAction = null;
  let currentState = '';

  function play(state = 'idle', { loop = true, fade = 0.18 } = {}) {
    if (state === currentState && currentAction) return;
    const clip = findClip(clips, state);
    if (!clip) return;
    const next = mixer.clipAction(clip);
    next.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1);
    next.clampWhenFinished = !loop;
    next.reset();
    if (currentAction && currentAction !== next) {
      currentAction.fadeOut(fade);
      next.fadeIn(fade);
    }
    next.play();
    currentAction = next;
    currentState = state;
  }

  play('idle');

  return {
    root,
    clips,
    play,
    update(dt) {
      mixer.update(Math.max(0, dt));
    },
    dispose() {
      mixer.stopAllAction();
      root.removeFromParent();
    }
  };
}
