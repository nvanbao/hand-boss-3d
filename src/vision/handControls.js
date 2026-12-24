import { classifySingleHand, createGestureClassifier } from './gestureClassifier.js';
import { createSlashDetector } from './slashDetector.js';
import { palmCenter } from './palmCenter.js';
import { createSpatialTracker } from './spatialTracker.js';

// Preserve mirrored screen order across detector array changes and allow
// small excursions past the divider once the two roles are established.
export function splitHands(landmarks, swapped, tracking=false) {
  if (landmarks.length!==2) return {};
  const [a,b] = landmarks;
  const pa = palmCenter(a), pb = palmCenter(b);
  if (!pa || !pb) return {};
  const margin = tracking ? .065 : 0;
  if (Math.abs(pa.x-pb.x)<.085 ||
      Math.max(pa.x,pb.x)<.5-margin || Math.min(pa.x,pb.x)>.5+margin) return {};
  const [left,right] = pa.x>pb.x ? [a,b] : [b,a];
  return swapped ? { move:right, attack:left } : { move:left, attack:right };
}

export function createHandControls() {
  const gestures = createGestureClassifier();
  const slashes = createSlashDetector();
  const tracker = createSpatialTracker();
  let pending = null;
  let last = 0;
  let reversed = false;
  let tracking = false;
  let sample;

  function update(landmarks, now, swapped = false, world = []) {
    if (swapped !== reversed) {
      reversed = swapped;
      tracking = false;
      tracker.reset();
      gestures.reset();
      slashes.reset();
      pending = null;
    }
    const {move,attack} = splitHands(landmarks,swapped,tracking);
    tracking = !!attack;
    const attackIndex = attack ? landmarks.indexOf(attack) : -1;
    const attackState = attack && classifySingleHand(attack,world[attackIndex]);
    const moveState = move && classifySingleHand(move,world[1-attackIndex]);
    const slash = slashes.update(attackState === 'VICTORY' ? [attack] : [],now);
    const vision = gestures.update(attackState,now);
    vision.attackIndex = attackIndex;
    vision.handsDetected = attack ? 2 : 0;
    vision.moveState = moveState;
    const spatial = tracker.update(attack ? landmarks : [],move,moveState,now,Math.min(.1,(now-last)/1000));
    vision.centerReady = !!spatial.origin;
    if (!attack || !spatial.move) pending = null;
    if (spatial.dash) pending = { spatial,now };
    last = now;
    sample = { vision,slash,spatial };
    return sample;
  }

  function reset(keepCenter = false) {
    pending = null;
    gestures.reset();
    slashes.reset();
    tracker.reset(keepCenter);
    update([],0,reversed);
  }
  reset();

  function read(now) {
    if (now-last > 220 && sample.vision.handsDetected) update([],now,reversed);
    if (pending) {
      const edge = pending;
      pending = null;
      if (now-edge.now <= 200) return { ...sample, spatial:edge.spatial };
    }
    if (sample.spatial.dash) sample.spatial = { ...sample.spatial, dash:false };
    return sample;
  }
  return { update,read,reset };
}
