import * as THREE from 'three';

// Two cloth tails follow the collar. Each point is placed one fixed segment
// from its predecessor so even the tips retain their length through a dodge.
export function createScarf(torso, material) {
  const segments = 16;
  const geometry = new THREE.BufferGeometry();
  const positions = new THREE.BufferAttribute(new Float32Array((segments+1)*12), 3);
  positions.setUsage(THREE.DynamicDrawUsage);
  const paint = [], indices = [];
  for (let tail=0; tail<2; tail++) {
    for (let i=0; i<=segments; i++) {
      const j = (tail*(segments+1)+i)*2;
      const stripe = i===segments-2;
      paint.push(1,stripe ? .46 : .038,.018, .72,stripe ? .31 : .012,.032);
      if (i) indices.push(j-2,j-1,j, j-1,j+1,j);
    }
  }
  geometry.setIndex(indices);
  geometry.setAttribute('position', positions);
  geometry.setAttribute('paint',new THREE.Float32BufferAttribute(paint,3));
  geometry.setAttribute('energy',new THREE.BufferAttribute(new Float32Array(positions.count),1));
  const mesh = new THREE.Mesh(geometry,material);
  mesh.frustumCulled = false;
  torso.add(mesh);
  const point = new THREE.Vector3();
  const direction = new THREE.Vector3();
  function flutter(time, turn, surge) {
    for (let tail=0; tail<2; tail++) {
      point.set(.085,.767,-.182);
      for (let i=0; i<=segments; i++) {
        const u = i/segments;
        const wave = time*4.9 - u*6 + tail*1.2;
        direction.set(.86+turn*u*1.5, .42*Math.sin(wave)-tail*.51+.38*surge, -.53-.29*Math.cos(wave)-tail*.28);
        if (i) point.addScaledVector(direction.normalize(), tail ? .074 : .103);
        const half = .09*(1-u*.43)*(tail ? .72 : 1);
        const fold = Math.sin(wave*.9)*half;
        const j = (tail*(segments+1)+i)*2;
        positions.setXYZ(j,point.x,point.y+half,point.z+fold);
        positions.setXYZ(j+1,point.x-(i===segments ? .125 : 0),point.y-half,point.z-fold);
      }
    }
    positions.needsUpdate = true;
    geometry.computeVertexNormals();
  }
  flutter(0,0,0);
  return flutter;
}
