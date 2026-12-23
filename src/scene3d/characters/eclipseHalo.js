import * as THREE from 'three';

export function createEclipseHalo(root, material) {
  const halo = new THREE.Group();
  halo.position.set(0,1.722,-.616);
  root.add(halo);
  const rings = [1.079,.932].map((radius,i) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(radius, i ? .008 : .022, 5, 64, Math.PI*(i ? 1.48 : 1.83)),
      new THREE.MeshBasicMaterial({color:0xff2748})
    );
    halo.add(ring);
    return ring;
  });
  const spikes = new THREE.InstancedMesh(
    new THREE.OctahedronGeometry(1,0),rings[0].material,36
  );
  const transform = new THREE.Object3D();
  for (let i=0; i<36; i++) {
    const a = i*Math.PI/18;
    transform.rotation.z = a;
    transform.position.set(-Math.sin(a)*1.16,Math.cos(a)*1.16,0);
    transform.scale.set(.024,i%3===0 ? .105 : .044,.018);
    transform.updateMatrix();
    spikes.setMatrixAt(i,transform.matrix);
  }
  rings[0].add(spikes);

  return (dt,rage,windup) => {
    const speed = 1+rage*1.1+windup*2;
    rings[0].rotation.z += dt*.37*speed;
    rings[1].rotation.z -= dt*.625*speed;
    for (const ring of rings) ring.material.color.copy(material.uniforms.accent.value);
    halo.scale.setScalar(.853+.22*rage+.06*windup);
  };
}
