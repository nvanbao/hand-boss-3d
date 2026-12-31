import * as THREE from 'three';

// Two points along one shaft drive both wrists. Solve in torso space so
// leaning, turning and striding cannot separate either palm from the grip.
export function createHalberdStance(arms,weapon){
  const rear=new THREE.Vector3(), front=new THREE.Vector3(), axis=new THREE.Vector3();
  const down=new THREE.Vector3(0,-1,0);
  const wrist=new THREE.Vector3(), line=new THREE.Vector3(), bend=new THREE.Vector3();
  const upper=new THREE.Vector3(), lower=new THREE.Vector3(), sideAxis=new THREE.Vector3();
  const basis=new THREE.Matrix4();
  const world=new THREE.Quaternion(), local=new THREE.Quaternion();
  weapon.position.set(0,-.09,0);
  weapon.quaternion.setFromAxisAngle(new THREE.Vector3(1,0,0),Math.PI/2);

  function grip({side,shoulder,elbow,hand},point){
    const a=elbow.position.length(), b=hand.position.length();
    // The shaft runs across the knuckles. Keep the thumb above the handle.
    lower.set(side*.15,-.64,.76);
    lower.addScaledVector(axis,-lower.dot(axis)).normalize();
    sideAxis.crossVectors(axis,lower).normalize();
    basis.makeBasis(sideAxis,lower.negate(),axis);
    world.setFromRotationMatrix(basis);
    wrist.copy(point).addScaledVector(lower,.09);
    line.subVectors(wrist,shoulder.position);
    const span=line.length();
    line.normalize();
    const along=(a*a-b*b+span*span)/(2*span);
    bend.set(side*.83,-1,-.46);
    bend.addScaledVector(line,-bend.dot(line)).normalize();
    upper.copy(line).multiplyScalar(along).addScaledVector(bend,Math.sqrt(Math.max(0,a*a-along*along)));
    lower.subVectors(wrist,shoulder.position).sub(upper).normalize();
    shoulder.quaternion.setFromUnitVectors(down,upper.normalize());
    local.copy(shoulder.quaternion).invert();
    elbow.quaternion.setFromUnitVectors(down,lower.applyQuaternion(local));
    hand.quaternion.copy(elbow.quaternion).invert().multiply(local).multiply(world);
  }

  return (t,style,guard,casting,pitch,breath)=>{
    const smooth=THREE.MathUtils.smoothstep;
    const load=smooth(t,0,.21)-smooth(t,.21,.45);
    const drive=smooth(t,.19,.45)-smooth(t,.45,.72);
    const follow=smooth(t,.45,.7)-smooth(t,.7,1);
    const brace=guard || casting;
    rear.set(-.36,brace ? .39 : .19+.015*breath,brace ? .55 : .43);
    front.set(.29,brace ? .61 : .57+.015*breath,brace ? .61 : .54);
    if(t>0){
      // Thrust, returning sweep, then a high diagonal chop. Impact is at 45%.
      const thrust=style===0, chop=style===2;
      rear.x+=-.09*load+.24*drive+(thrust ? .14 : chop ? .05 : .37)*follow;
      rear.y+=(chop ? .29 : .12)*load+.18*drive+(chop ? .16 : .09)*follow;
      rear.z-=.23*load+.21*drive+.12*follow;
      front.x+=(chop ? -.24 : .11)*load-.13*drive+(thrust ? -.11 : chop ? -.26 : -.42)*follow;
      front.y+=(chop ? .49 : -.18)*load+(.42*pitch-.11)*drive+(chop ? -.34 : .03)*follow;
      front.z+=(chop ? -.14 : -.18)*load+.16*drive+.065*follow;
    }
    axis.subVectors(front,rear).normalize();
    grip(arms[0],rear);
    grip(arms[1],front);
  };
}
