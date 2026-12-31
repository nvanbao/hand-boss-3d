import * as THREE from 'three';

// The hilt runs along hand Y, from little finger to index. The wrist
// enters the back of the palm on -Z. Keep both axes tied to the forearm.
export function createSwordGuard(hand) {
  const rest = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 0, 1), hand.position.clone().normalize()
  );
  const angles = new THREE.Euler(0, 0, 0, 'ZXY');
  return (roll, reach) => {
    angles.set(reach, 0, roll);
    hand.quaternion.setFromEuler(angles).premultiply(rest);
  };
}
