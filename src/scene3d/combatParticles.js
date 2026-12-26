import * as THREE from 'three';

// Reserve a fixed number of GPU instances. The newest samples overwrite
// the oldest ones if several hits land before the previous burst fades.
function createBatch(scene, name, geometry, capacity, falling) {
  const material = new THREE.MeshBasicMaterial({
    transparent: true, opacity: falling ? .9 : .68,
    depthWrite: false, blending: THREE.AdditiveBlending
  });
  const mesh = new THREE.InstancedMesh(geometry, material, capacity);
  mesh.name = name;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.visible = false;
  mesh.count = 0;
  scene.add(mesh);

  const slots = Array.from({length:capacity}, () => ({
    position: new THREE.Vector3(), velocity: new THREE.Vector3(),
    color: new THREE.Color(), remaining: 0, life: 0
  }));
  const transform = new THREE.Matrix4();
  const rotation = new THREE.Quaternion();
  const axis = new THREE.Vector3(0,1,0);
  const direction = new THREE.Vector3();
  const size = new THREE.Vector3();
  const tint = new THREE.Color();
  let cursor = 0;
  let limit = capacity;

  function emit(origin, color, count = 1, debris = false) {
    if (limit < capacity) count = Math.ceil(count*.5);
    for (let i=0; i<count; i++) {
      const slot = slots[cursor];
      cursor = (cursor+1) % limit;
      slot.position.copy(origin);
      slot.color.setHex(color);
      slot.debris = debris;
      slot.life = debris ? .85+Math.random()*.45 : falling ? .3 + Math.random()*.2 : .22;
      slot.remaining = slot.life;
      if (debris) {
        slot.velocity.set((Math.random()-.5)*17, Math.random()*10+1, (Math.random()-.5)*17);
      } else if (falling) {
        slot.velocity.set((Math.random()-.5)*9, Math.random()*6+1, (Math.random()-.5)*9);
      }
    }
    mesh.visible = true;
  }

  function update(dt) {
    if (!mesh.visible) return;
    let live = 0;
    for (const slot of slots) {
      if (slot.remaining <= 0) continue;
      slot.remaining -= dt;
      if (slot.remaining <= 0) continue;
      if (falling) {
        slot.position.addScaledVector(slot.velocity, dt);
        slot.velocity.y -= 13*dt;
      }
      const fade = slot.remaining / slot.life;
      if (falling) {
        // A shard follows its ballistic tangent. Narrow the tail as it cools.
        direction.copy(slot.velocity).normalize();
        rotation.setFromUnitVectors(axis,direction);
        const width=(slot.debris ? .19 : .041)*(.3+.7*fade);
        size.set(width,width*(slot.debris ? 2.35 : 2+slot.velocity.length()*.46),width);
        transform.compose(slot.position,rotation,size);
      } else {
        const scale=.3+.7*fade;
        transform.makeScale(scale,scale,scale).setPosition(slot.position);
      }
      mesh.setMatrixAt(live, transform);
      mesh.setColorAt(live, tint.copy(slot.color).multiplyScalar(fade));
      live++;
    }
    mesh.visible = live > 0;
    mesh.count = live;
    if (live) {
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor.needsUpdate = true;
    }
  }

  return { emit, update, setReduced(on){limit=on ? capacity/2 : capacity; cursor%=limit;} };
}

export function createCombatParticles(scene) {
  const sparks = createBatch(scene, 'sparks', new THREE.OctahedronGeometry(1), 72, true);
  const trails = createBatch(scene, 'bolt-trails', new THREE.SphereGeometry(.11,6,6), 48, false);
  return {
    spawnSparks: sparks.emit,
    spawnTrailParticle: trails.emit,
    explode(origin) {
      for(const color of [0xffca64,0xff454b,0xc474ff]) sparks.emit(origin,color,14,true);
    },
    setReduced(on){
      sparks.setReduced(on);
      trails.setReduced(on);
    },
    update(dt) {
      sparks.update(dt);
      trails.update(dt);
    }
  };
}
