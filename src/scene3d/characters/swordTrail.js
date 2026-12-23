import * as THREE from 'three';

// Record the actual edge of the articulated sword. Each pair of vertices
// joins the previous frame's edge to form a short, tapered ribbon.
export function createSwordTrail(root, sword) {
  const count = 10;
  const geometry = new THREE.BufferGeometry();
  const positions = new THREE.BufferAttribute(new Float32Array(count*6),3);
  positions.setUsage(THREE.DynamicDrawUsage);
  const colors = [], indices = [];
  for (let i=0; i<count; i++) {
    const a = (1-i/(count-1))**2;
    colors.push(0,.09*a,.24*a, .46*a,1.75*a,2.6*a);
    const j = i*2;
    if (i) indices.push(j-2,j-1,j,j-1,j+1,j);
  }
  geometry.setIndex(indices);
  geometry.setAttribute('position',positions);
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  const mesh = new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({
    vertexColors:true, side:THREE.DoubleSide, transparent:true,
    blending:THREE.AdditiveBlending, depthWrite:false
  }));
  mesh.name = 'sword-trail';
  mesh.frustumCulled = false;
  mesh.visible = false;
  root.add(mesh);
  let samples = 0;
  const transform = new THREE.Matrix4();
  const point = new THREE.Vector3();

  return (active,dt) => {
    if (!active) {
      samples = 0;
      mesh.material.opacity = Math.max(0,mesh.material.opacity-dt*9);
      if (!mesh.material.opacity) mesh.visible = false;
      return;
    }
    sword.updateWorldMatrix(true,false);
    transform.copy(root.matrixWorld).invert().multiply(sword.matrixWorld);
    positions.array.copyWithin(6,0);
    for (let i=0; i<2; i++) {
      point.set(0,i ? 1.54 : .31,0).applyMatrix4(transform);
      positions.setXYZ(i,point.x,point.y,point.z);
    }
    samples = Math.min(count,samples+1);
    positions.needsUpdate = true;
    geometry.setDrawRange(0,(samples-1)*6);
    mesh.visible = samples > 1;
    mesh.material.opacity = .86;
  };
}
