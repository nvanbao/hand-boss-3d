import * as THREE from 'three';

const noopRaycast = () => {};
const dummy = new THREE.Object3D();

/**
 * 6 Distinct Boss Intro & Phase-2 Transformation Cinematic VFX (1 feature = 1 module).
 * Uses ONLY 3 pooled additive meshes (zero scene bloat, 60 FPS friendly, stays << 35 meshes on boss.group):
 * - sand:  8 erupting basalt monolith pillars + 3 expanding molten seismic shock rings + volcanic dust dome
 * - frost: 8 jagged crystal ice spires + 2 counter-spinning hex aurora rings + frost mist column
 * - oni:   6 coiling fiery flame tongues + 2 expanding inferno rings + twin hellfire core pillar
 * - storm: 6 sky-to-ground lightning bolt pillars + 2 crackling EMP shock rings + thunder flash column
 * - void:  3 tilted orbiting cosmic astrolabe rings + imploding dark-violet singularity sphere
 * - abyss: 8 rising blood-shard spikes + 3 cascading crimson eclipse slash-rings + descending Blood-Moon beam
 */
export function createBossTransformVFX(scene, anchor = null) {
  const root = new THREE.Group();
  root.name = 'boss-transform-vfx';

  const spireGeo = {
    sand: new THREE.CylinderGeometry(0.08, 0.25, 1.85, 5),
    frost: new THREE.CylinderGeometry(0.012, 0.2, 2.35, 4),
    oni: new THREE.ConeGeometry(0.18, 2.5, 5),
    storm: new THREE.CylinderGeometry(0.04, 0.09, 4.1, 4),
    void: new THREE.OctahedronGeometry(0.18, 0),
    abyss: new THREE.ConeGeometry(0.14, 2.2, 4)
  };
  const ringGeo = {
    round: new THREE.TorusGeometry(1.15, 0.052, 8, 48),
    hex: new THREE.TorusGeometry(1.55, 0.045, 6, 6)
  };
  const coreGeo = {
    column: new THREE.CylinderGeometry(0.85, 1.4, 5.2, 16, 1, true),
    orb: new THREE.SphereGeometry(0.92, 14, 10)
  };

  const makeMat = (color, opacity = 0.85) => new THREE.MeshBasicMaterial({
    color, transparent: true, opacity, depthWrite: false,
    blending: THREE.AdditiveBlending, side: THREE.FrontSide
  });

  const spiresMat = makeMat(0xff8c24, 0.85);
  const spires = new THREE.InstancedMesh(spireGeo.sand, spiresMat, 8);
  spires.raycast = noopRaycast;
  spires.frustumCulled = false;
  spires.visible = false;
  root.add(spires);

  const ringsMat = makeMat(0xffd166, 0.88);
  const rings = new THREE.InstancedMesh(ringGeo.round, ringsMat, 3);
  rings.raycast = noopRaycast;
  rings.frustumCulled = false;
  rings.visible = false;
  root.add(rings);

  const coreMat = makeMat(0xff1e42, 0.35);
  const core = new THREE.Mesh(coreGeo.column, coreMat);
  core.raycast = noopRaycast;
  core.frustumCulled = false;
  core.visible = false;
  root.add(core);

  const themes = {
    sand: { spire: 0xff8c24, ring: 0xffd166, core: 0xff7a18, sGeo: spireGeo.sand, rGeo: ringGeo.round, cGeo: coreGeo.orb },
    frost: { spire: 0x62f6ff, ring: 0xb072ff, core: 0x3ef2ff, sGeo: spireGeo.frost, rGeo: ringGeo.hex, cGeo: coreGeo.column },
    oni: { spire: 0xff3b24, ring: 0xff9b28, core: 0xff223c, sGeo: spireGeo.oni, rGeo: ringGeo.round, cGeo: coreGeo.column },
    storm: { spire: 0x66f6ff, ring: 0xa78bfa, core: 0x5ef2ff, sGeo: spireGeo.storm, rGeo: ringGeo.round, cGeo: coreGeo.column },
    void: { spire: 0xffd166, ring: 0xc084fc, core: 0x9b4dff, sGeo: spireGeo.void, rGeo: ringGeo.round, cGeo: coreGeo.orb },
    abyss: { spire: 0xe61c36, ring: 0xff9a2e, core: 0xff1e42, sGeo: spireGeo.abyss, rGeo: ringGeo.round, cGeo: coreGeo.column }
  };

  let stageId = 'oni';
  let timer = 0;
  let duration = 1.5;

  function applyTheme(id) {
    const t = themes[id] || themes.oni;
    spires.geometry = t.sGeo;
    spiresMat.color.setHex(t.spire);
    rings.geometry = t.rGeo;
    ringsMat.color.setHex(t.ring);
    core.geometry = t.cGeo;
    coreMat.color.setHex(t.core);
  }

  function hide() {
    if (root.parent) root.removeFromParent();
    spires.visible = false;
    rings.visible = false;
    core.visible = false;
  }

  return {
    setStage(id) {
      stageId = id;
      timer = 0;
      applyTheme(id);
      hide();
    },
    trigger(seconds = 1.55) {
      // Only attach the pool during the animation. Inherit visibility and
      // transforms even when the showcase stops ticking a hidden boss.
      if (!root.parent) (anchor || scene).add(root);
      duration = Math.max(0.4, seconds);
      timer = duration;
      applyTheme(stageId);
      spires.visible = true;
      rings.visible = true;
      core.visible = true;
    },
    update(dt, time, cancelled=false) {
      timer = cancelled ? 0 : Math.max(0, timer - dt);
      if (timer <= 0 || (anchor && !anchor.visible)) {
        hide();
        return 0;
      }
      const p = 1 - timer / duration;
      const fade = Math.sin(p * Math.PI);
      spires.visible = true;
      rings.visible = true;
      core.visible = true;

      if (stageId === 'sand') {
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const dist = 1.25 + (i % 2) * 0.4 + p * 0.55;
          const lift = Math.sin(Math.min(1, p * 1.25) * Math.PI);
          dummy.position.set(Math.cos(a) * dist, -0.35 + lift * 1.35, Math.sin(a) * dist);
          dummy.rotation.set(0.18 * Math.sin(i + p * 2), a, 0.2 * Math.cos(i));
          dummy.scale.set(1, 0.6 + lift * 0.9, 1);
          dummy.updateMatrix();
          spires.setMatrixAt(i, dummy.matrix);
        }
        for (let i = 0; i < 3; i++) {
          const lp = Math.max(0, Math.min(1, p * 1.45 - i * 0.22));
          dummy.position.set(0, 0.08 + (1 - lp) * 0.08, 0);
          dummy.rotation.set(Math.PI / 2, 0, 0);
          dummy.scale.setScalar(0.45 + lp * 2.15);
          dummy.updateMatrix();
          rings.setMatrixAt(i, dummy.matrix);
        }
        core.position.y = 0.65;
        core.scale.setScalar(0.4 + fade * 1.2);
        spiresMat.opacity = fade * 0.84;
        ringsMat.opacity = fade * 0.88;
        coreMat.opacity = fade * 0.22;
      } else if (stageId === 'frost') {
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const dist = 1.45 + (i % 2) * 0.35;
          const rise = Math.sin(Math.min(1, p * 1.2) * Math.PI);
          dummy.position.set(Math.cos(a) * dist, rise * 1.15, Math.sin(a) * dist);
          dummy.rotation.set(-Math.sin(a) * 0.28, a, Math.cos(a) * 0.28);
          dummy.scale.set(1, 0.4 + rise * 0.95, 1);
          dummy.updateMatrix();
          spires.setMatrixAt(i, dummy.matrix);
        }
        for (let i = 0; i < 3; i++) {
          dummy.position.set(0, 0.4 + p * (0.9 + i * 0.85), 0);
          dummy.rotation.set(Math.PI / 2, 0, time * (i % 2 ? -2.8 : 2.2));
          dummy.scale.setScalar(0.55 + fade * (0.85 + i * 0.2));
          dummy.updateMatrix();
          rings.setMatrixAt(i, dummy.matrix);
        }
        core.position.y = 2.1;
        core.scale.set(0.35 + fade * 0.6, 1.0, 0.35 + fade * 0.6);
        spiresMat.opacity = fade * 0.82;
        ringsMat.opacity = fade * 0.88;
        coreMat.opacity = fade * 0.18;
      } else if (stageId === 'oni') {
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + time * 4.5;
          const dist = 0.95 + p * 0.85;
          dummy.position.set(Math.cos(a) * dist, 0.8 + Math.sin(a * 2 + p * 4) * 0.55, Math.sin(a) * dist);
          dummy.rotation.set(0.28 * Math.cos(a), a, -0.35 * Math.sin(a));
          dummy.scale.set(0.85, 0.5 + fade * 1.1, 0.85);
          dummy.updateMatrix();
          spires.setMatrixAt(i, dummy.matrix);
        }
        for (let i = 0; i < 3; i++) {
          dummy.position.set(0, 0.2 + i * 0.85 * p, 0);
          dummy.rotation.set(Math.PI / 2, 0, time * (3 + i));
          dummy.scale.setScalar(0.5 + p * (1.8 + i * 0.35));
          dummy.updateMatrix();
          rings.setMatrixAt(i, dummy.matrix);
        }
        core.position.y = 1.65;
        core.scale.set(0.45 + fade * 0.75, 0.75, 0.45 + fade * 0.75);
        spiresMat.opacity = fade * 0.86;
        ringsMat.opacity = fade * 0.88;
        coreMat.opacity = fade * 0.26;
      } else if (stageId === 'storm') {
        const flicker = .78 + .22*Math.sin(time*12);
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + p * 0.35;
          const dist = 1.35 + (i % 2) * 0.25;
          dummy.position.set(Math.cos(a) * dist, 1.9, Math.sin(a) * dist);
          dummy.rotation.set(0.12 * Math.sin(time * 24 + i), a, 0.12 * Math.cos(time * 22 + i));
          dummy.scale.set(0.8 + (i % 2) * 0.4, 1.0, 0.8 + (i % 2) * 0.4);
          dummy.updateMatrix();
          spires.setMatrixAt(i, dummy.matrix);
        }
        for (let i = 0; i < 3; i++) {
          dummy.position.set(0, 0.14 + i * 0.18, 0);
          dummy.rotation.set(Math.PI / 2, 0, time * 4);
          dummy.scale.setScalar(0.4 + p * (1.9 + i * 0.45));
          dummy.updateMatrix();
          rings.setMatrixAt(i, dummy.matrix);
        }
        core.position.y = 2.4;
        core.scale.set(0.32 + fade * 0.55, 1.0, 0.32 + fade * 0.55);
        spiresMat.opacity = fade * 0.92 * flicker;
        ringsMat.opacity = fade * 0.9;
        coreMat.opacity = fade * 0.22 * flicker;
      } else if (stageId === 'void') {
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + time * 2.2;
          const dist = 1.55 + Math.sin(p * Math.PI) * 0.45;
          dummy.position.set(Math.cos(a) * dist, 1.6 + Math.sin(a * 3 + time * 2) * 0.65, Math.sin(a) * dist);
          dummy.rotation.set(time * 2, time * 1.5, i);
          dummy.scale.setScalar(0.75 + fade * 0.7);
          dummy.updateMatrix();
          spires.setMatrixAt(i, dummy.matrix);
        }
        for (let i = 0; i < 3; i++) {
          dummy.position.set(0, 1.65, 0);
          dummy.rotation.set(time * (1.8 + i * 0.6) + i * 0.9, time * (1.2 - i * 0.5), i * 1.04);
          dummy.scale.setScalar(0.5 + fade * (0.95 + i * 0.22));
          dummy.updateMatrix();
          rings.setMatrixAt(i, dummy.matrix);
        }
        core.position.y = 1.65;
        core.scale.setScalar(0.28 + fade * 1.35);
        spiresMat.opacity = fade * 0.85;
        ringsMat.opacity = fade * 0.9;
        coreMat.opacity = fade * 0.32;
      } else {
        // abyss (Huyết Đế): descending crimson Blood-Moon beam + cascading slash-rings + rising scarlet shards!
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 - time * 1.8;
          const dist = 1.25 + (i % 2) * 0.35;
          dummy.position.set(Math.cos(a) * dist, 0.4 + p * 2.1, Math.sin(a) * dist);
          dummy.rotation.set(0.15 * Math.cos(a), a, 0.15 * Math.sin(a));
          dummy.scale.set(0.9, 0.45 + fade * 0.95, 0.9);
          dummy.updateMatrix();
          spires.setMatrixAt(i, dummy.matrix);
        }
        for (let i = 0; i < 3; i++) {
          const lp = Math.max(0, Math.min(1, p * 1.48 - i * 0.22));
          dummy.position.set(0, 0.14 + (1 - lp) * 2.4, 0);
          dummy.rotation.set(Math.PI / 2, 0, time * 2.4 + i);
          dummy.scale.setScalar(0.45 + lp * 1.9);
          dummy.updateMatrix();
          rings.setMatrixAt(i, dummy.matrix);
        }
        core.position.y = 2.6;
        core.scale.set(0.35 + fade * 0.92, 1.0, 0.35 + fade * 0.92);
        spiresMat.opacity = fade * 0.86;
        ringsMat.opacity = fade * 0.9;
        coreMat.opacity = fade * 0.34;
      }

      // Preserve the face and weapon silhouettes through the brightest frame.
      coreMat.opacity *= .45;
      ringsMat.opacity *= .72;
      spiresMat.opacity *= .75;
      spires.instanceMatrix.needsUpdate = true;
      rings.instanceMatrix.needsUpdate = true;
      return fade;
    }
  };
}
