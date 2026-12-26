import { classifySingleHand, createGestureClassifier } from './gestureClassifier.js';
import { createSlashDetector } from './slashDetector.js';
import { createHandSealDetector } from './handSealDetector.js';
import { palmCenter } from './palmCenter.js';
import { createSpatialTracker } from './spatialTracker.js';

// Preserve mirrored screen order across detector array changes and allow
// small excursions past the divider once the two roles are established.
export function splitHands(landmarks, swapped, tracking=false) {
  if (tracking && landmarks.length===1) {
    const palm = palmCenter(landmarks[0]);
    if (!palm || Math.abs(palm.x-.5)<.045) return {};
    return (palm.x>.5)!==swapped ? {move:landmarks[0]} : {attack:landmarks[0]};
  }
  if (landmarks.length!==2) return {};
  const [a,b] = landmarks;
  const pa = palmCenter(a), pb = palmCenter(b);
  if (!pa || !pb) return {};
  const margin = tracking ? .065 : 0;
  const minGap = tracking ? .02 : .085;
  if (Math.abs(pa.x-pb.x)<minGap ||
      Math.max(pa.x,pb.x)<.5-margin || Math.min(pa.x,pb.x)>.5+margin) return {};
  const [left,right] = pa.x>pb.x ? [a,b] : [b,a];
  return swapped ? { move:right, attack:left } : { move:left, attack:right };
}

export function createHandControls() {
  const gestures = createGestureClassifier();
  const slashes = createSlashDetector();
  const seals = createHandSealDetector();
  const tracker = createSpatialTracker();
  let pending = null;
  let last = 0;
  let reversed = false;
  let paired = false;
  let soloRole = null, lastSoloX;
  let sample;

  function update(landmarks, now, swapped = false, world = []) {
    if (swapped !== reversed) {
      reversed = swapped;
      paired = false;
      soloRole = null;
      seals.reset();
      tracker.reset();
      gestures.reset();
      slashes.reset();
      pending = null;
    }
    let {move,attack} = splitHands(landmarks,swapped,paired);
    // A hand that strays across the divider must not acquire the other skill — AND must NOT drop
    // out when sweeping continuously across the center line (x ≈ 0.5) while soloRole is locked!
    if (landmarks.length===1) {
      const x = palmCenter(landmarks[0])?.x;
      // A discontinuous jump between opposite sides means the detector
      // alternated hands. A continuous sweep keeps its original role seamlessly!
      if (Math.abs(x-lastSoloX)>.3 && (x-.5)*(lastSoloX-.5)<0) soloRole = null;
      lastSoloX = x;
      if (!move && !attack && soloRole && x != null) {
        if (soloRole === 'move') move = landmarks[0];
        else attack = landmarks[0];
      }
      if (move || attack) soloRole ??= move ? 'move' : 'attack';
      if (soloRole==='move') attack = null;
      if (soloRole==='attack') move = null;
    } else {
      soloRole = null;
    }
    const attackIndex = attack ? landmarks.indexOf(attack) : -1;
    const attackState = attack && classifySingleHand(attack,world[attackIndex]);
    const moveState = move && classifySingleHand(move,world[landmarks.indexOf(move)]);
    const seal = seals.update(move,attack,now);
    // Mutual exclusion: when hands are intentionally pressed together weaving a Naruto seal,
    // suppress normal slash/attack/guard/ultimate/move so skills NEVER fire over each other!
    const weaving = Boolean(seal.active && seal.sign);
    const slash = weaving ? slashes.update([],now) : slashes.update(attackState === 'VICTORY' ? [attack] : [],now);
    const vision = weaving ? gestures.update(null,now) : gestures.update(attackState,now);
    vision.attackIndex = attackIndex;
    vision.handsDetected = Number(!!move)+Number(!!attack);
    vision.moveState = moveState;
    const spatial = weaving
      ? tracker.update([],[],null,now,Math.min(.1,(now-last)/1000))
      : tracker.update(move && attack ? landmarks : [],move,moveState,now,Math.min(.1,(now-last)/1000));
    vision.centerReady = !!spatial.origin;
    if (vision.centerReady && move && attack) paired = true;
    if (!spatial.move) pending = null;
    if (spatial.dash) pending = { spatial,now };
    last = now;
    sample = { vision,slash,spatial,seal };
    return sample;
  }

  function reset(keepCenter = false) {
    pending = null;
    gestures.reset();
    slashes.reset();
    seals.reset();
    if (!keepCenter) paired = false;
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
