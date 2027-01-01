import * as THREE from 'three';

// Two-link IK in torso coordinates. Both bones keep their original lengths.
// Project a preferred elbow direction onto the circle of possible elbows.
export function createArmReach(shoulder, elbow, hand) {
  const upper = elbow.position.clone().normalize();
  const lower = hand.position.clone().normalize();
  const a = elbow.position.length(), b = hand.position.length();
  const axis = new THREE.Vector3(), bend = new THREE.Vector3();
  const joint = new THREE.Vector3(), forearm = new THREE.Vector3();
  const inverse = new THREE.Quaternion();
  // The weapon determines the grip axis (local Y), not the wrist roll.
  // Rotate the fist around the haft so its heel faces the elbow.
  const local = new THREE.Vector3();
  return (target, pole, rotation, fist) => {
    axis.subVectors(target, shoulder.position);
    const d = THREE.MathUtils.clamp(axis.length(), Math.abs(a-b)+.001, a+b-.001);
    axis.normalize();
    const along = (d*d+a*a-b*b)/(2*d);
    bend.copy(pole).addScaledVector(axis,-axis.dot(pole)).normalize();
    joint.copy(axis).multiplyScalar(along).addScaledVector(bend, Math.sqrt(Math.max(0,a*a-along*along)));
    forearm.copy(axis).multiplyScalar(d).sub(joint).normalize();
    if(fist){
      local.copy(forearm).applyQuaternion(inverse.copy(rotation).invert());
      fist.rotation.y=Math.atan2(local.x,local.z);
    }
    shoulder.quaternion.setFromUnitVectors(upper,joint.normalize());
    inverse.copy(shoulder.quaternion).invert();
    elbow.quaternion.setFromUnitVectors(lower,forearm.applyQuaternion(inverse));
    hand.quaternion.copy(elbow.quaternion).invert().multiply(inverse).multiply(rotation);
  };
}
