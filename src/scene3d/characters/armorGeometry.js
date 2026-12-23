import * as THREE from 'three';

// Build all plates on a joint into one buffer. Mirroring happens before normals
// are calculated, so both sides share the same material and draw call.
export const ENERGY = -1;

export function joint(parent, name, x = 0, y = 0, z = 0) {
  const group = new THREE.Group();
  group.name = name;
  group.position.set(x, y, z);
  parent.add(group);
  return group;
}

export function armor(parent, material, sculpt) {
  const vertices = [];
  const colors = [];
  const lights = [];
  const color = new THREE.Color();
  let mirror = 1;

  function triangle(a, b, c, paint) {
    const lit = paint === ENERGY;
    color.setHex(lit ? 0xffffff : paint);
    for (const point of [a,b,c]) {
      vertices.push(point[0] * mirror, point[1], point[2]);
      colors.push(color.r, color.g, color.b);
      lights.push(lit ? 1 : 0);
    }
  }

  function fan(edge, center, paint) {
    for (let i = 0; i < edge.length; i++) {
      triangle(edge[i], edge[(i + 1) % edge.length], center, paint);
    }
  }

  function bridge(a, b, paint) {
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length;
      triangle(a[i], b[i], b[j], paint);
      triangle(a[i], b[j], a[j], paint);
    }
  }

  // Horizontal cross sections [height, half width, half depth, forward, sideways].
  // Moving the centers produces curved horns, swept hair and articulated armor.
  function loft(paint, sections, count = 8) {
    let previous;
    for (const [index, [y, w, d, z = 0, x = 0]] of sections.entries()) {
      const edge = Array.from({ length: count }, (_, i) => {
        const angle = i * Math.PI * 2 / count;
        return [x + Math.sin(angle) * w, y, z + Math.cos(angle) * d];
      });
      if (previous) bridge(previous, edge, paint);
      if (!index || index === sections.length - 1) fan(edge, [x,y,z], paint);
      previous = edge;
    }
  }

  // A beveled panel with an explicit crest, useful for sharp facial features.
  function plate(paint, edge, crest, thickness = 0) {
    fan(edge, crest, paint);
    if (!thickness) return;
    const back = edge.map(([x,y,z]) => [x,y,z - thickness]);
    bridge(edge, back, paint);
    fan(back, [crest[0],crest[1],crest[2] - thickness], paint);
  }

  function gem(paint, x, y, z, w, h, depth = 0.02) {
    plate(paint, [[x-w,y,z],[x,y+h,z],[x+w,y,z],[x,y-h,z]], [x,y,z+depth]);
  }

  function disc(paint, x, y, z, radius, tip, count = 12) {
    const edge = Array.from({length: count}, (_, i) => {
      const a = i * Math.PI * 2 / count;
      return [x + radius * Math.cos(a), y + radius * Math.sin(a), z];
    });
    fan(edge, [x,y,z+tip], paint);
  }

  function pair(draw) {
    draw();
    mirror = -1;
    draw();
    mirror = 1;
  }

  sculpt({ loft, plate, gem, disc, pair });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('paint', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setAttribute('energy', new THREE.Float32BufferAttribute(lights, 1));
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, material);
  parent.add(mesh);
  return mesh;
}
