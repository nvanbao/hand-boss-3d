import * as THREE from 'three';

const tmpColor = new THREE.Color();
const upY = new THREE.Vector3(0, 1, 0);
const upX = new THREE.Vector3(1, 0, 0);

function toVec3(p) {
  return p instanceof THREE.Vector3 ? p.clone() : new THREE.Vector3(p[0], p[1], p[2]);
}

function sampleRadius(radii, t) {
  if (typeof radii === 'number') return [radii, radii];
  const max = radii.length - 1;
  const f = Math.max(0, Math.min(1, t)) * max;
  const i = Math.min(max - 1, Math.floor(f));
  const u = f - i;
  const a = Array.isArray(radii[i]) ? radii[i] : [radii[i], radii[i]];
  const b = Array.isArray(radii[i + 1]) ? radii[i + 1] : [radii[i + 1], radii[i + 1]];
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
}

function lerpColor(out, c0, c1, t) {
  const a = tmpColor.set(c0);
  const b = new THREE.Color(c1);
  out.setRGB(
    a.r + (b.r - a.r) * t,
    a.g + (b.g - a.g) * t,
    a.b + (b.b - a.b) * t
  );
  return out;
}

/**
 * Shared-vertex indexed geometry builder that guarantees smooth averaged normals
 * across every organic curve, tail, limb, wing, and feather.
 */
export function createSmoothBuilder() {
  const positions = [];
  const colors = [];
  const energies = [];
  const uvs = [];
  const indices = [];

  function pushVertex(x, y, z, col, energy, u, v) {
    const idx = positions.length / 3;
    positions.push(x, y, z);
    tmpColor.set(col);
    colors.push(tmpColor.r, tmpColor.g, tmpColor.b);
    energies.push(energy);
    uvs.push(u, v);
    return idx;
  }

  function pushRingGrid(rings, radialCount, wrap = true) {
    const cols = wrap ? radialCount : radialCount + 1;
    for (let r = 0; r < rings.length - 1; r++) {
      const a0 = rings[r];
      const b0 = rings[r + 1];
      for (let i = 0; i < radialCount; i++) {
        const next = wrap ? (i + 1) % radialCount : i + 1;
        if (next >= cols) continue;
        const a = a0 + i;
        const b = a0 + next;
        const c = b0 + i;
        const d = b0 + next;
        indices.push(a, c, b, b, c, d);
      }
    }
  }

  function tube(points, radii, {
    radialSegs = 14,
    tubularSegs = 28,
    colorFn = () => 0xeef6ff,
    energyFn = () => 0,
    capStart = true,
    capEnd = true,
    ridgeAmp = 0,
    ridgeCount = 0
  } = {}) {
    const curve = new THREE.CatmullRomCurve3(points.map(toVec3), false, 'centripetal', 0.5);
    const frames = [];
    const pts = [];
    const tangents = [];

    for (let s = 0; s <= tubularSegs; s++) {
      const t = s / tubularSegs;
      pts.push(curve.getPointAt(t));
      tangents.push(curve.getTangentAt(t).normalize());
    }

    // Parallel transport frame to prevent twisting kinks along arched tails & necks.
    let normal = new THREE.Vector3();
    const ref = Math.abs(tangents[0].dot(upY)) < 0.9 ? upY : upX;
    normal.crossVectors(tangents[0], ref).normalize();
    let binormal = new THREE.Vector3().crossVectors(tangents[0], normal).normalize();
    frames.push({ n: normal.clone(), b: binormal.clone() });

    const q = new THREE.Quaternion();
    for (let s = 1; s <= tubularSegs; s++) {
      q.setFromUnitVectors(tangents[s - 1], tangents[s]);
      normal = normal.clone().applyQuaternion(q).normalize();
      normal.addScaledVector(tangents[s], -normal.dot(tangents[s])).normalize();
      binormal = new THREE.Vector3().crossVectors(tangents[s], normal).normalize();
      frames.push({ n: normal.clone(), b: binormal.clone() });
    }

    const ringStarts = [];
    const p = new THREE.Vector3();
    for (let s = 0; s <= tubularSegs; s++) {
      const t = s / tubularSegs;
      const [rx, ry] = sampleRadius(radii, t);
      const safeRx = Math.max(0.002, rx);
      const safeRy = Math.max(0.002, ry);
      const col = colorFn(t);
      const en = energyFn(t);
      const { n, b } = frames[s];
      ringStarts.push(positions.length / 3);

      for (let i = 0; i < radialSegs; i++) {
        const u = i / radialSegs;
        const a = u * Math.PI * 2;
        const ridge = ridgeAmp ? 1 + ridgeAmp * Math.cos(a * ridgeCount) * Math.sin(t * Math.PI) : 1;
        const cx = Math.cos(a) * safeRx * ridge;
        const cy = Math.sin(a) * safeRy * ridge;
        p.copy(pts[s]).addScaledVector(n, cx).addScaledVector(b, cy);
        pushVertex(p.x, p.y, p.z, col, en, u, t);
      }
    }

    pushRingGrid(ringStarts, radialSegs, true);

    if (capStart) {
      const [rx0, ry0] = sampleRadius(radii, 0);
      const tip = pts[0].clone().addScaledVector(tangents[0], -Math.min(rx0, ry0) * 0.55);
      const cIdx = pushVertex(tip.x, tip.y, tip.z, colorFn(0), energyFn(0), 0.5, 0);
      const r0 = ringStarts[0];
      for (let i = 0; i < radialSegs; i++) {
        const next = (i + 1) % radialSegs;
        indices.push(cIdx, r0 + i, r0 + next);
      }
    }

    if (capEnd) {
      const [rx1, ry1] = sampleRadius(radii, 1);
      const tip = pts[tubularSegs].clone().addScaledVector(tangents[tubularSegs], Math.min(rx1, ry1) * 0.65);
      const cIdx = pushVertex(tip.x, tip.y, tip.z, colorFn(1), energyFn(1), 0.5, 1);
      const rL = ringStarts[tubularSegs];
      for (let i = 0; i < radialSegs; i++) {
        const next = (i + 1) % radialSegs;
        indices.push(cIdx, rL + next, rL + i);
      }
    }
  }

  function orb(cx, cy, cz, rx, ry, rz, color, energy = 0, segW = 14, segH = 10) {
    const ringStarts = [];
    for (let h = 0; h <= segH; h++) {
      const v = h / segH;
      const phi = v * Math.PI;
      const sinP = Math.sin(phi);
      const cosP = Math.cos(phi);
      ringStarts.push(positions.length / 3);
      for (let w = 0; w < segW; w++) {
        const u = w / segW;
        const theta = u * Math.PI * 2;
        pushVertex(
          cx + Math.cos(theta) * sinP * rx,
          cy + cosP * ry,
          cz + Math.sin(theta) * sinP * rz,
          color,
          energy,
          u,
          v
        );
      }
    }
    pushRingGrid(ringStarts, segW, true);
  }

  function feather({
    origin = [0, 0, 0],
    dir = [1, 0, 0],
    normal = [0, 0, 1],
    length = 2.0,
    width = 0.42,
    arch = 0.25,
    sweep = 0.35,
    camber = 0.06,
    colorBase = 0x261d5c,
    colorTip = 0x62f2ff,
    energyBase = 0.08,
    energyTip = 0.95,
    segL = 12,
    segW = 4
  } = {}) {
    const o = toVec3(origin);
    const d = toVec3(dir).normalize();
    const n = toVec3(normal).normalize();
    const side = new THREE.Vector3().crossVectors(d, n).normalize();
    const up = new THREE.Vector3().crossVectors(side, d).normalize();
    const c = new THREE.Color();
    const rows = [];

    for (let i = 0; i <= segL; i++) {
      const t = i / segL;
      // Smooth quill silhouette: swells cleanly past the base, tapers gracefully to a point.
      const profile = Math.sin(Math.pow(t, 0.62) * Math.PI) * (1 - 0.12 * t);
      const wHalf = Math.max(0.004, width * 0.5 * profile);
      const along = t * length;
      const lift = Math.sin(t * Math.PI) * arch;
      const bend = t * t * sweep;
      lerpColor(c, colorBase, colorTip, Math.pow(t, 1.35));
      const en = energyBase + (energyTip - energyBase) * Math.pow(t, 1.9);

      const center = o.clone()
        .addScaledVector(d, along)
        .addScaledVector(up, lift)
        .addScaledVector(side, bend);

      rows.push(positions.length / 3);
      for (let j = 0; j <= segW; j++) {
        const s = (j / segW) * 2 - 1;
        const archCross = (1 - s * s) * camber * profile;
        const pt = center.clone()
          .addScaledVector(side, s * wHalf)
          .addScaledVector(up, archCross);
        // Slightly emphasize bright outer edges near the tip.
        const edgeBoost = Math.abs(s) * 0.22 * t;
        pushVertex(pt.x, pt.y, pt.z, c, Math.min(1, en + edgeBoost), j / segW, t);
      }
    }
    pushRingGrid(rows, segW, false);
  }

  function ribbon(points, widths, {
    segL = 22,
    segW = 3,
    colorBase = 0xc92c50,
    colorTip = 0xffd06a,
    energyBase = 0.2,
    energyTip = 0.72,
    normalHint = [0, 1, 0]
  } = {}) {
    const curve = new THREE.CatmullRomCurve3(points.map(toVec3), false, 'centripetal', 0.5);
    const hint = toVec3(normalHint).normalize();
    const c = new THREE.Color();
    const rows = [];

    for (let i = 0; i <= segL; i++) {
      const t = i / segL;
      const pt = curve.getPointAt(t);
      const tan = curve.getTangentAt(t).normalize();
      const side = new THREE.Vector3().crossVectors(tan, hint);
      if (side.lengthSq() < 0.001) side.set(1, 0, 0);
      side.normalize();
      const [w] = sampleRadius(widths, t);
      const half = Math.max(0.004, w * 0.5);
      lerpColor(c, colorBase, colorTip, t);
      const en = energyBase + (energyTip - energyBase) * t;
      rows.push(positions.length / 3);
      for (let j = 0; j <= segW; j++) {
        const s = (j / segW) * 2 - 1;
        const cup = (1 - s * s) * half * 0.14;
        const v = pt.clone().addScaledVector(side, s * half).addScaledVector(hint, cup);
        pushVertex(v.x, v.y, v.z, c, en, j / segW, t);
      }
    }
    pushRingGrid(rows, segW, false);
  }

  function sail(rays, {
    segU = 8,
    segV = 12,
    scallop = 0.19,
    camber = 0.12,
    colorBase = 0x160712,
    colorEdge = 0x8f0d24,
    energyValue = -1
  } = {}) {
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const p = new THREE.Vector3();
    const c = new THREE.Color();
    for (let panel = 0; panel < rays.length - 1; panel++) {
      const rows = [];
      for (let i = 0; i <= segV; i++) {
        const v = i / segV;
        rows.push(positions.length / 3);
        for (let j = 0; j <= segU; j++) {
          const u = j / segU;
          const arch = Math.sin(u * Math.PI);
          const r = 0.015 + 0.985 * v - scallop * arch * (v ** 4);
          rays[panel].getPoint(r, a);
          rays[panel + 1].getPoint(r, b);
          p.lerpVectors(a, b, u);
          p.z -= camber * arch * Math.sin(r * Math.PI);
          lerpColor(c, colorBase, colorEdge, Math.min(1, 0.04 + 0.72 * (v ** 2.6) + 0.12 * arch));
          pushVertex(p.x, p.y, p.z, c, energyValue, u, v);
        }
      }
      pushRingGrid(rows, segU, false);
    }
  }

  // Open parametric patch. Independent edge vertices preserve folds and UV seams.
  function patch(cols, rows, sample, paint, energy = 0) {
    const starts = [];
    for (let j = 0; j <= rows; j++) {
      starts.push(positions.length / 3);
      for (let i = 0; i <= cols; i++) {
        const u = i / cols, v = j / rows;
        const [x, y, z] = sample(u, v);
        pushVertex(x, y, z, typeof paint === 'function' ? paint(u, v) : paint, energy, u, v);
      }
    }
    pushRingGrid(starts, cols, false);
  }

  function build() {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('paint', new THREE.Float32BufferAttribute(colors, 3));
    geometry.setAttribute('energy', new THREE.Float32BufferAttribute(energies, 1));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    return geometry;
  }

  return { tube, orb, feather, ribbon, sail, patch, build };
}

export function smoothMesh(parent, material, sculpt, name = 'smooth-part') {
  const b = createSmoothBuilder();
  sculpt(b);
  const mesh = new THREE.Mesh(b.build(), material);
  mesh.name = name;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  parent.add(mesh);
  return mesh;
}
