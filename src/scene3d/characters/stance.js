import * as THREE from 'three';

export function approach(value, target, rate, dt) {
  return THREE.MathUtils.damp(value, target, rate, dt);
}

// Rotate the linked thigh and shin, then solve the pelvis height from their
// vertical projections. Counter-rotate the foot to keep the sole flat.
export function poseLegs(legs, sole, spread, bend, weight, dt, strideX = 0, strideZ = 0, lift = 0) {
  let height = 0;
  for (const leg of legs) {
    const {hip,knee,foot,side} = leg;
    const angle = approach(knee.rotation.x, bend + side * weight, 12, dt);
    const stance = approach(hip.rotation.z, side * (spread + strideX), 16, dt);
    const stride = -angle*.5 + side*(.153 + strideZ);
    hip.rotation.set(stride,0,stance,'ZXY');
    knee.rotation.x = angle;
    foot.quaternion.copy(hip.quaternion).multiply(knee.quaternion).invert();
    foot.rotateY(side*.18);
    hip.position.y = sole + Math.max(0,side*lift) - Math.cos(stance) * (
      knee.position.y*Math.cos(stride) + foot.position.y*Math.cos(stride+angle)
    );
    height += hip.position.y;
  }
  return height/2;
}

export function addFooting(root, radius, color) {
  const disc = new THREE.Mesh(
    new THREE.RingGeometry(radius*.97, radius, 48),
    new THREE.MeshBasicMaterial({color,transparent:true,opacity:.58,depthWrite:false})
  );
  disc.rotation.x = -Math.PI/2;
  disc.position.y = .009;
  root.add(disc);
  for (const side of [-1,1]) {
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(radius*.47,20),
      new THREE.MeshBasicMaterial({color:0x030516,transparent:true,opacity:.78,depthWrite:false})
    );
    shadow.position.set(side*radius*.44,.006,-side*.12);
    shadow.rotation.x = -Math.PI/2;
    shadow.scale.y = 1.24;
    root.add(shadow);
  }
  return disc;
}
