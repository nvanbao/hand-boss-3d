import { bloodMoonMaterial } from './bloodMoon.js';
import * as THREE from 'three';

/**
 * 6th Arena Realm: Huyết Ngục (Abyssal Blood-Eclipse Crater).
 * Jagged black-obsidian volcanic fang spires placed safely outside the combat camera corridor,
 * glowing lava rift fissures, orbiting shattered obsidian monoliths, and a colossal Blood Eclipse Moon.
 */
export function createAbyssCrater(scene) {
  const group = new THREE.Group();
  group.name = 'abyss-crater';
  group.visible = false;
  scene.add(group);

  const obsidianMat = new THREE.MeshStandardMaterial({
    color: 0x110a16,
    roughness: 0.72,
    metalness: 0.28,
    emissive: 0x26050d,
    emissiveIntensity: 0.4
  });
  const magmaMat = new THREE.MeshBasicMaterial({
    color: 0xff2846,
    transparent: true,
    opacity: 0.9
  });
  const eclipseCoreMat = bloodMoonMaterial();
  const eclipseRimMat = new THREE.MeshBasicMaterial({
    color: 0xff2846,
    transparent: true,
    opacity: 0.92,
    side: THREE.DoubleSide
  });

  // Ring of towering curved jagged volcanic fang spires around perimeter (keeping foreground camera open!)
  const spireGeo = new THREE.ConeGeometry(1.4, 14, 5);
  const veinGeo = new THREE.BoxGeometry(0.18, 9.5, 0.18);
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    const zCheck = Math.sin(a);
    // Keep foreground camera cone (z > 0.35 && |x| < 0.55) 100% unobstructed!
    if (zCheck > 0.38 && Math.abs(Math.cos(a)) < 0.62) continue;
    const r = 13.5 + (i % 3) * 3.4;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r - 2.2;
    const hScale = 0.75 + (i % 4) * 0.35;

    const spire = new THREE.Mesh(spireGeo, obsidianMat);
    spire.position.set(x, 5.2 * hScale, z);
    spire.scale.set(0.85 + (i % 3) * 0.25, hScale, 0.85 + (i % 2) * 0.2);
    spire.rotation.set((Math.sin(a) * -0.18), i * 0.9, Math.cos(a) * 0.22);
    group.add(spire);

    if (i % 2 === 0) {
      const vein = new THREE.Mesh(veinGeo, magmaMat);
      vein.position.set(x * 0.96, 3.6 * hScale, z * 0.96);
      vein.rotation.copy(spire.rotation);
      group.add(vein);
    }
  }

  // Giant hovering Blood-Red Eclipse Moon behind Huyết Đế
  const moonGroup = new THREE.Group();
  moonGroup.position.set(0.4, 13.5, -28);
  const darkDisc = new THREE.Mesh(new THREE.CircleGeometry(6.8, 48), eclipseCoreMat);
  const bloodCorona = new THREE.Mesh(new THREE.RingGeometry(6.71, 6.95, 96), eclipseRimMat);
  const outerHalo = new THREE.Mesh(
    new THREE.RingGeometry(7.38, 7.43, 96),
    new THREE.MeshBasicMaterial({ color: 0xff7b29, transparent: true, opacity: 0.62, side: THREE.DoubleSide })
  );
  moonGroup.add(bloodCorona, outerHalo, darkDisc);
  darkDisc.position.z = 0.08;
  group.add(moonGroup);

  // Orbiting shattered obsidian monolith rocks floating in zero-gravity around the high rim
  const rockGeo = new THREE.OctahedronGeometry(0.95, 0);
  const floaters = [];
  for (let i = 0; i < 10; i += 1) {
    const m = new THREE.Mesh(rockGeo, obsidianMat);
    const angle = (i / 10) * Math.PI * 2;
    const radius = 11.5 + (i % 3) * 2.2;
    const baseY = 5.4 + (i % 4) * 1.65;
    m.scale.set(0.7 + (i % 3) * 0.35, 1.3 + (i % 2) * 0.6, 0.7 + (i % 2) * 0.3);
    group.add(m);
    floaters.push({ m, angle, radius, baseY, speed: 0.14 + (i % 3) * 0.05 });
  }

  return {
    group,
    update(time,phase=0) {
      eclipseCoreMat.uniforms.phase.value=phase;
      moonGroup.rotation.z = time * 0.012;
      const pulse = 1 + 0.013 * Math.sin(time * 2.6);
      bloodCorona.scale.setScalar(pulse);
      outerHalo.rotation.z = -time * 0.22;
      for (const f of floaters) {
        const a = f.angle + time * f.speed;
        f.m.position.set(
          Math.cos(a) * f.radius,
          f.baseY + Math.sin(time * 1.4 + f.angle) * 0.55,
          Math.sin(a) * f.radius - 3.5
        );
        f.m.rotation.y = time * 0.6 + f.angle;
        f.m.rotation.x = time * 0.35;
      }
    }
  };
}
