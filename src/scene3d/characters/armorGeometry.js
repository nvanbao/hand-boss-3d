import * as THREE from 'three';

// Build all sculpted armor on a joint into one buffer with explicit smooth normals.
// Mirroring happens before normals are accumulated, so both sides share one draw call.
export const ENERGY = -1;

export function joint(parent, name, x = 0, y = 0, z = 0) {
  const group = new THREE.Group();
  group.name = name;
  group.position.set(x, y, z);
  parent.add(group);
  return group;
}

function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * (
    (2 * p1) +
    (-p0 + p2) * t +
    (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
    (-p0 + 3 * p1 - 3 * p2 + p3) * t3
  );
}

function resampleSections(sections) {
  const n = sections.length;
  if (n < 3) return sections.map(([y, w, d, z = 0, x = 0]) => [y, w, d, z, x]);
  const full = sections.map(([y, w, d, z = 0, x = 0]) => [y, w, d, z, x]);
  const sub = n <= 4 ? 3 : 2;
  const out = [];
  for (let i = 0; i < n - 1; i += 1) {
    const p0 = full[Math.max(0, i - 1)];
    const p1 = full[i];
    const p2 = full[i + 1];
    const p3 = full[Math.min(n - 1, i + 2)];
    for (let s = 0; s < sub; s += 1) {
      const t = s / sub;
      const w = Math.max(0.002, catmullRom(p0[1], p1[1], p2[1], p3[1], t));
      const d = Math.max(0.002, catmullRom(p0[2], p1[2], p2[2], p3[2], t));
      out.push([
        catmullRom(p0[0], p1[0], p2[0], p3[0], t),
        w,
        d,
        catmullRom(p0[3], p1[3], p2[3], p3[3], t),
        catmullRom(p0[4], p1[4], p2[4], p3[4], t)
      ]);
    }
  }
  out.push(full[n - 1]);
  return out;
}

function triNormal(a, b, c) {
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
  const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
  return [
    uy * vz - uz * vy,
    uz * vx - ux * vz,
    ux * vy - uy * vx
  ];
}

function normalizeVec(v, fallback = [0, 1, 0]) {
  const len = Math.hypot(v[0], v[1], v[2]);
  if (len < 1e-8) return fallback;
  return [v[0] / len, v[1] / len, v[2] / len];
}

export function armor(parent, material, sculpt) {
  const vertices = [];
  const normals = [];
  const colors = [];
  const lights = [];
  const indices = [];
  const color = new THREE.Color();
  let mirror = 1;

  function pushVertex(pt, nrm, paint) {
    const lit = paint === ENERGY;
    color.setHex(lit ? 0xffffff : paint);
    const idx = vertices.length / 3;
    vertices.push(pt[0] * mirror, pt[1], pt[2]);
    normals.push(nrm[0] * mirror, nrm[1], nrm[2]);
    colors.push(color.r, color.g, color.b);
    lights.push(lit ? 1 : 0);
    return idx;
  }

  function pushTri(i0, i1, i2) {
    if (mirror === -1) indices.push(i0, i2, i1);
    else indices.push(i0, i1, i2);
  }

  // Smoothly subdivided, rounded indexed loft with Catmull-Rom vertical interpolation & averaged normals.
  function loft(paint, sections, count = 8) {
    if (!sections?.length) return;
    const ringsRaw = resampleSections(sections);
    const segs = Math.min(20, Math.max(12, count + 6));
    const ringCount = ringsRaw.length;

    const ringPts = ringsRaw.map(([y, w, d, z, x]) =>
      Array.from({ length: segs }, (_, i) => {
        const angle = (i * Math.PI * 2) / segs;
        return [x + Math.sin(angle) * w, y, z + Math.cos(angle) * d];
      })
    );

    // Accumulate area-weighted smooth normals across all side quads.
    const smoothN = ringPts.map(ring => ring.map(() => [0, 0, 0]));
    const addN = (r, i, n) => {
      const acc = smoothN[r][i];
      acc[0] += n[0]; acc[1] += n[1]; acc[2] += n[2];
    };

    for (let r = 0; r < ringCount - 1; r += 1) {
      const a = ringPts[r];
      const b = ringPts[r + 1];
      for (let i = 0; i < segs; i += 1) {
        const j = (i + 1) % segs;
        const n1 = triNormal(a[i], b[i], b[j]);
        const n2 = triNormal(a[i], b[j], a[j]);
        addN(r, i, n1); addN(r + 1, i, n1); addN(r + 1, j, n1);
        addN(r, i, n2); addN(r + 1, j, n2); addN(r, j, n2);
      }
    }

    // Slightly domed end caps so silhouettes never end in razor-hard flat cuts.
    const makeCapCenter = (idx) => {
      const [y, w, d, z, x] = ringsRaw[idx];
      const other = ringsRaw[idx === 0 ? Math.min(1, ringCount - 1) : Math.max(0, ringCount - 2)];
      const dir = normalizeVec([x - other[4], y - other[0], z - other[3]], [0, idx === 0 ? -1 : 1, 0]);
      const dome = Math.min(0.055, (w + d) * 0.14);
      return [x + dir[0] * dome, y + dir[1] * dome, z + dir[2] * dome];
    };

    const startCenter = makeCapCenter(0);
    const endCenter = makeCapCenter(ringCount - 1);
    const startCenterN = [0, 0, 0];
    const endCenterN = [0, 0, 0];

    for (let i = 0; i < segs; i += 1) {
      const j = (i + 1) % segs;
      const nStart = triNormal(ringPts[0][i], ringPts[0][j], startCenter);
      addN(0, i, nStart); addN(0, j, nStart);
      startCenterN[0] += nStart[0]; startCenterN[1] += nStart[1]; startCenterN[2] += nStart[2];

      if (ringCount > 1) {
        const last = ringCount - 1;
        const nEnd = triNormal(ringPts[last][i], ringPts[last][j], endCenter);
        addN(last, i, nEnd); addN(last, j, nEnd);
        endCenterN[0] += nEnd[0]; endCenterN[1] += nEnd[1]; endCenterN[2] += nEnd[2];
      }
    }

    // Emit each ring vertex ONCE (indexed sharing gives true smooth shading & 4x smaller buffers).
    const ringIdx = ringPts.map((ring, r) =>
      ring.map((pt, i) => pushVertex(pt, normalizeVec(smoothN[r][i]), paint))
    );
    const startIdx = pushVertex(startCenter, normalizeVec(startCenterN, [0, -1, 0]), paint);
    const endIdx = ringCount > 1 ? pushVertex(endCenter, normalizeVec(endCenterN, [0, 1, 0]), paint) : startIdx;

    for (let r = 0; r < ringCount - 1; r += 1) {
      const a = ringIdx[r], b = ringIdx[r + 1];
      for (let i = 0; i < segs; i += 1) {
        const j = (i + 1) % segs;
        pushTri(a[i], b[i], b[j]);
        pushTri(a[i], b[j], a[j]);
      }
    }

    for (let i = 0; i < segs; i += 1) {
      const j = (i + 1) % segs;
      pushTri(ringIdx[0][i], ringIdx[0][j], startIdx);
      if (ringCount > 1) {
        const last = ringCount - 1;
        pushTri(ringIdx[last][i], ringIdx[last][j], endIdx);
      }
    }
  }

  // Contoured armor panel: shared indexed vertices with blended crest normals.
  function smoothFan(edge, center, paint, blend = 0.62) {
    const faceNormals = edge.map((_, i) => triNormal(edge[i], edge[(i + 1) % edge.length], center));
    const avg = normalizeVec(faceNormals.reduce(
      (s, n) => [s[0] + n[0], s[1] + n[1], s[2] + n[2]],
      [0, 0, 0]
    ));
    const edgeIdx = edge.map((pt, i) => {
      const nPrev = normalizeVec(faceNormals[(i + edge.length - 1) % edge.length]);
      const nCurr = normalizeVec(faceNormals[i]);
      const local = normalizeVec([nPrev[0] + nCurr[0], nPrev[1] + nCurr[1], nPrev[2] + nCurr[2]]);
      const nrm = normalizeVec([
        local[0] * (1 - blend) + avg[0] * blend,
        local[1] * (1 - blend) + avg[1] * blend,
        local[2] * (1 - blend) + avg[2] * blend
      ]);
      return pushVertex(pt, nrm, paint);
    });
    const centerIdx = pushVertex(center, avg, paint);
    for (let i = 0; i < edgeIdx.length; i += 1) {
      pushTri(edgeIdx[i], edgeIdx[(i + 1) % edgeIdx.length], centerIdx);
    }
  }

  function plate(paint, edge, crest, thickness = 0) {
    smoothFan(edge, crest, paint, 0.6);
    if (!thickness) return;
    const back = edge.map(([x, y, z]) => [x, y, z - thickness]);
    const backCrest = [crest[0], crest[1], crest[2] - thickness];
    const sideN = edge.map((_, i) => {
      const j = (i + 1) % edge.length;
      const n1 = normalizeVec(triNormal(edge[i], back[i], back[j]));
      const n2 = normalizeVec(triNormal(edge[i], back[j], edge[j]));
      return normalizeVec([n1[0] + n2[0], n1[1] + n2[1], n1[2] + n2[2]]);
    });
    const fIdx = edge.map((pt, i) => pushVertex(pt, sideN[i], paint));
    const bIdx = back.map((pt, i) => pushVertex(pt, sideN[i], paint));
    for (let i = 0; i < edge.length; i += 1) {
      const j = (i + 1) % edge.length;
      pushTri(fIdx[i], bIdx[i], bIdx[j]);
      pushTri(fIdx[i], bIdx[j], fIdx[j]);
    }
    smoothFan(back, backCrest, paint, 0.6);
  }

  function gem(paint, x, y, z, w, h, depth = 0.02) {
    const edge = [[x - w, y, z], [x, y + h, z], [x + w, y, z], [x, y - h, z]];
    smoothFan(edge, [x, y, z + depth], paint, 0.14);
  }

  // Smoothly domed indexed circular disc (chest cores, cannons, armor studs).
  function disc(paint, x, y, z, radius, tip, count = 12) {
    const segs = Math.max(20, count + 10);
    const midR = radius * 0.58;
    const midZ = z + tip * 0.72;
    const sz = tip >= 0 ? 1 : -1;
    const outerIdx = Array.from({ length: segs }, (_, i) => {
      const a = (i * Math.PI * 2) / segs;
      return pushVertex(
        [x + radius * Math.cos(a), y + radius * Math.sin(a), z],
        normalizeVec([Math.cos(a) * 0.65, Math.sin(a) * 0.65, sz * 0.76]),
        paint
      );
    });
    const innerIdx = Array.from({ length: segs }, (_, i) => {
      const a = (i * Math.PI * 2) / segs;
      return pushVertex(
        [x + midR * Math.cos(a), y + midR * Math.sin(a), midZ],
        normalizeVec([Math.cos(a) * 0.34, Math.sin(a) * 0.34, sz * 0.94]),
        paint
      );
    });
    const apexIdx = pushVertex([x, y, z + tip], [0, 0, sz], paint);

    for (let i = 0; i < segs; i += 1) {
      const j = (i + 1) % segs;
      pushTri(outerIdx[i], outerIdx[j], innerIdx[j]);
      pushTri(outerIdx[i], innerIdx[j], innerIdx[i]);
      pushTri(innerIdx[i], innerIdx[j], apexIdx);
    }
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
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('paint', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setAttribute('energy', new THREE.Float32BufferAttribute(lights, 1));
  geometry.setIndex(indices);
  const mesh = new THREE.Mesh(geometry, material);
  parent.add(mesh);
  return mesh;
}
