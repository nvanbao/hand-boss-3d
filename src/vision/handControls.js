import { classifySingleHand, createGestureClassifier } from './gestureClassifier.js';
import { createSlashDetector } from './slashDetector.js';
import { createSpatialTracker } from './spatialTracker.js';

// The video is mirrored by CSS. Never use the detector's array order as identity.
// The middle strip is deliberately neutral so a hand cannot fire across the divider.
export function splitHands(landmarks, swapped) {
  const left = landmarks.find(hand => hand[9]?.x > .53);
  const right = landmarks.find(hand => hand[9]?.x < .47);
  if (!left || !right) return {};
  return swapped ? { move:right, attack:left } : { move:left, attack:right };
}

export function createHandControls() {
  const gestures = createGestureClassifier();
  const slashes = createSlashDetector();
  const tracker = createSpatialTracker();
  let pending = null;
  let last = 0;
  let reversed = false;
  let sample;

  function update(landmarks, now, swapped = false) {
    if (swapped !== reversed) {
      reversed = swapped;
      tracker.reset();
      gestures.reset();
      slashes.reset();
      pending = null;
    }
    const {move,attack} = splitHands(landmarks,swapped);
    const attackState = attack && classifySingleHand(attack);
    const moveState = move && classifySingleHand(move);
    const slash = slashes.update(attackState === 'VICTORY' ? [attack] : [],now);
    const vision = gestures.update(attackState,now);
    vision.attackIndex = attack ? landmarks.indexOf(attack) : -1;
    vision.handsDetected = attack ? 2 : 0;
    vision.moveState = moveState;
    const spatial = tracker.update(attack ? landmarks : [],move,moveState,now,Math.min(.1,(now-last)/1000));
    if (!attack) pending = null;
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
    if (now-last > 220 && sample.vision.handsDetected) update([],now);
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
