// Props and architecture: signs, arches, parasols, palms, water planes, villa wings, terraces.

import {
  BufferGeometry,
  CanvasTexture,
  ExtrudeGeometry,
  Float32BufferAttribute,
  LatheGeometry,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  Shape,
  Vector2,
} from "three";
import {
  CORAL,
  CREAM,
  GOLD,
  INK,
  NAVY,
  PI,
  PINE,
  RED,
  SAND,
  TEAL,
  bake,
  box,
  cylinder,
  ellipsoid,
  group,
  mesh,
  rod,
  seededRandom,
} from "./primitives.js";
import { waterMaterial } from "./materials.js";

export function signBoard(e, t, n, r, i, a, o, s = CREAM, c = NAVY) {
  let l = document.createElement(`canvas`);
  ((l.width = 768), (l.height = 256));
  let u = l.getContext(`2d`);
  ((u.fillStyle = s),
    u.fillRect(0, 0, 768, 256),
    (u.strokeStyle = c),
    (u.lineWidth = 5),
    u.strokeRect(13, 13, 742, 230),
    (u.fillStyle = c),
    (u.font = `bold 82px Georgia`),
    (u.textAlign = `center`),
    (u.textBaseline = `middle`));
  let d = t.split(`|`);
  d.forEach((e, t) =>
    u.fillText(e, 384, 128 + (t - (d.length - 1) / 2) * 95, 679),
  );
  let f = new CanvasTexture(l);
  ((f.colorSpace = SRGBColorSpace),
    mesh(
      e,
      new PlaneGeometry(a, o),
      new MeshBasicMaterial({ map: f }),
      n,
      r,
      i,
    ));
}

export function archedWall(e, t, n, r, i, a, o, s = SAND) {
  let c = group(e, t, n, r),
    l = i * 0.395,
    u = a - l - 0.46,
    d = new Shape();
  (d.moveTo(-i / 2, 0),
    d.lineTo(-l, 0),
    d.lineTo(-l, u),
    d.absarc(0, u, l, PI, 0, true),
    d.lineTo(l, 0),
    d.lineTo(i / 2, 0),
    d.lineTo(i / 2, a),
    d.lineTo(-i / 2, a),
    d.closePath(),
    mesh(
      c,
      new ExtrudeGeometry(d, {
        depth: o,
        bevelEnabled: false,
        curveSegments: 18,
      }),
      s,
      0,
      0,
      -o,
    ));
  for (let e of [-1, 1]) {
    let t = e * (i * 0.5 + l) * 0.5;
    (box(c, CREAM, t, u, -o / 2, i * 0.135, 0.15, o + 0.2),
      box(c, CREAM, t, 0.19, -o / 2, i * 0.137, 0.38, o + 0.16),
      box(c, CREAM, t, a - 0.04, -o / 2, i * 0.14, 0.16, o + 0.23));
  }
  return (
    box(c, CREAM, 0, a, -o / 2, i, 0.16, o + 0.26),
    box(c, CORAL, 0, a - 0.19, -o / 2, i, 0.15, o + 0.095),
    c
  );
}

export function balustrade(e, t, n, r, i, a = CREAM) {
  (box(e, a, t, n + 0.94, r, i, 0.14, 0.21),
    box(e, CREAM, t, n + 0.06, r, i, 0.12, 0.23));
  let o = Math.floor(i / 0.35);
  for (let s = 0; s <= o; s++) {
    let c = t - i / 2 + (i * s) / o;
    (cylinder(e, s % 6 == 0 ? a : CREAM, c, n + 0.5, r, 0.059, 0.92, 0.085),
      cylinder(e, CREAM, c, n + 0.27, r, 0.104, 0.19, 0.08));
  }
}

export function parasol(e, t, n, r, i = 1, a = RED) {
  let o = group(e, t, n, r);
  (o.scale.setScalar(i),
    cylinder(o, GOLD, 0, 1.42, 0, 0.033, 2.84),
    cylinder(o, CREAM, 0, 0.06, 0, 0.36, 0.12),
    ellipsoid(o, GOLD, 0, 2.91, 0, 0.075, 0.11, 0.075));
  for (let e = 0; e < 18; e++) {
    let t = (e * PI) / 9,
      n = e % 2 ? CREAM : a;
    mesh(
      o,
      new LatheGeometry(
        [
          [0.01, 2.88],
          [0.69, 2.73],
          [1.28, 2.53],
          [1.73, 2.32],
          [1.73, 2.17],
        ].map(([e, t]) => new Vector2(e, t)),
        3,
        t,
        PI / 9 + 0.001,
      ),
      n,
    );
    let r = t + PI / 18;
    ((ellipsoid(
      o,
      n,
      Math.sin(r) * 1.715,
      2.17,
      Math.cos(r) * 1.715,
      0.302,
      0.13,
      0.025,
    ).rotation.y = r),
      rod(
        o,
        CREAM,
        0.012,
        [0, 2.6, 0],
        [1.72 * Math.sin(t), 2.3, 1.72 * Math.cos(t)],
      ));
  }
  return o;
}

export function lounger(e, t, n, r, i = RED) {
  let a = group(e, t, 0, n);
  a.rotation.y = r;
  for (let e = 0; e < 9; e++) {
    let t = e % 2 ? i : CREAM,
      n = (e - 4) * 0.117;
    (box(a, t, n, 0.38, 0.43, 0.117, 0.11, 1.45),
      (box(a, t, n, 0.83, -0.63, 0.117, 0.11, 1.24).rotation.x = 0.94));
  }
  for (let e of [-0.54, 0.54])
    (rod(a, `#ae6437`, 0.038, [e, 0.04, -1], [e, 0.43, 1.18]),
      rod(a, `#ae6437`, 0.038, [e, 0.04, 1], [e, 0.42, -0.33]),
      rod(a, `#ae6437`, 0.038, [e, 0.4, -0.23], [e, 1.36, -0.97]));
}

function leaf(e, t, n, r, i) {
  let a = [],
    o = [],
    s = n < 1 ? 4 : 12;
  for (let e = 0; e <= s; e++) {
    let t = e / s,
      c = r * Math.sin(PI * t) ** 0.73 * (0.65 + t * 0.58);
    for (let e = -1; e <= 1; e++)
      a.push(c * e, n * t, -i * t * t + Math.abs(e) * c * 0.34);
    if (e) {
      let t = e * 3;
      o.push(
        t - 3,
        t - 2,
        t,
        t - 2,
        t + 1,
        t,
        t - 2,
        t - 1,
        t + 1,
        t - 1,
        t + 2,
        t + 1,
      );
    }
  }
  let c = new BufferGeometry();
  return (
    c.setAttribute(`position`, new Float32BufferAttribute(a, 3)),
    c.setIndex(o),
    c.computeVertexNormals(),
    mesh(e, c, t)
  );
}

export function shrub(e, t, n, r, i, a = true) {
  let o = group(e, t, n, r);
  (o.scale.setScalar(i),
    a &&
      (cylinder(o, `#c75331`, 0, 0.54, 0, 0.65, 1.08, 0.45),
      cylinder(o, CORAL, 0, 1.05, 0, 0.695, 0.18),
      cylinder(o, INK, 0, 1.15, 0, 0.59, 0.02)));
  let s = seededRandom(72);
  for (let e = 0; e < 21; e++) {
    let t = group(o, 0, a ? 1.12 : 0, 0);
    ((t.rotation.y = e * 2.39),
      (leaf(
        t,
        [PINE, `#417555`, `#113f39`, `#6a9047`][e % 4],
        1.2 + s() * 1.36,
        0.18 + s() * 0.28,
        0.83,
      ).rotation.x = -s() * 0.9));
  }
  return o;
}

export function palmTree(e, t, n, r, i, a = 1) {
  let o = group(e, t, n, r);
  cylinder(o, `#855438`, 0, i / 2, 0, 0.14 * a, i, 0.245 * a);
  for (let e = 0; e < 12; e++) {
    let t = group(o, 0, i, 0);
    (t.scale.setScalar(a),
      (t.rotation.y = e * 2.4),
      (t.rotation.z = (e % 4) * 0.23));
    let n = [PINE, `#1c5f47`, `#154237`, `#356947`][e % 4],
      r = (e) => [e * 3, 1.8 * e - 3.1 * e * e, 0];
    for (let e = 0; e < 16; e++) {
      let i = e / 16;
      rod(t, n, 0.027 * (1 - i * 0.77), r(i), r(i + 0.063));
      for (let e of [-1, 1]) {
        let r = leaf(
          t,
          n,
          0.73 * (1 - i * 0.62),
          0.095 * (1 - i * 0.75),
          0.57 * (1 - i * 0.6),
        );
        (r.position.set(i * 3, 1.8 * i - 3.1 * i * i, 0),
          r.rotation.set(e * (1.85 + i * 0.57), -e * 0.35, -0.65));
      }
    }
  }
  return o;
}

export function waterPlane(e, t, n, r, i, a, o = `#39b9c9`) {
  let s = group(e, t, n, r),
    c = mesh(s, new PlaneGeometry(i, a, 1, 8), waterMaterial(o, i, a));
  ((c.rotation.x = -PI / 2), (c.castShadow = false));
  let l = seededRandom(),
    u = group(s);
  for (let e = 0; e < Math.min(220, i * a * 0.19); e++) {
    let t = l();
    box(
      u,
      e % 5 ? `#87e2df` : `#fff9cf`,
      (l() - 0.5) * i,
      0.012,
      (l() - 0.5) * a,
      0.08 + t * 0.46,
      0.003,
      0.025 + t * 0.038,
    ).rotation.y = l() * 0.45 - 0.23;
  }
  return (bake(u, false), u);
}

export function villaWing(e, t, n, r, i, a = SAND) {
  let o = group(e, n, 0, r);
  o.rotation.y = i;
  for (let e = 0; e < t; e++) {
    let n = (e - (t - 1) / 2) * 4.4;
    (archedWall(o, n, 0, 0, 4.4, 5.75, 0.83, a),
      box(o, a, n, 5, -3.18, 4.4, 10, 1),
      box(o, CREAM, n, 5.84, -1.34, 4.4, 0.28, 3.72),
      box(o, a, n, 8.07, -1.7, 4.4, 4.18, 3.32),
      box(o, CREAM, n, 10.22, -1.7, 4.4, 0.29, 3.9),
      box(o, RED, n, 10.47, -1.7, 4.4, 0.22, 4));
    for (let e of [0, 1]) {
      let t = e ? 7.53 : 1.75,
        r = e ? 0.06 : -2.61;
      (box(o, CREAM, n, t, r, 1.98, 3.18, 0.16),
        box(o, INK, n, t, r + 0.1, 1.65, 2.98, 0.14));
      for (let e of [-1, 1]) {
        box(o, TEAL, n + e * 1.39, t, r + 0.07, 0.72, 3, 0.18);
        for (let i = 0; i < 12; i++)
          box(
            o,
            PINE,
            n + e * 1.39,
            t - 1.24 + i * 0.22,
            r + 0.18,
            0.64,
            0.06,
            0.05,
          );
      }
      (box(o, CREAM, n, t, r + 0.2, 0.06, 3, 0.1),
        box(o, CREAM, n, t + 0.6, r + 0.21, 1.72, 0.05, 0.1));
    }
    (box(o, CREAM, n, 6.12, 0.42, 3.5, 0.18, 0.94),
      balustrade(o, n, 6.18, 0.86, 3.48));
    for (let e = 0; e < 12; e++)
      box(
        o,
        e % 2 ? RED : CREAM,
        n - 1.375 + e * 0.25,
        9.08,
        0.56,
        0.25,
        0.1,
        1.17,
      ).rotation.x = 0.34;
  }
  return o;
}

const floorTile = new PlaneGeometry(0.987, 0.987);

export function tiledTerrace(e, t, n, r, i = 0) {
  box(e, `#f1bc86`, i, -0.27, n, t, 0.53, r);
  for (let a = 0; a < Math.floor(t); a++)
    for (let o = 0; o < Math.floor(r); o++)
      mesh(
        e,
        floorTile,
        (a + o) % 2 ? `#fbd296` : `#f8c393`,
        i - t / 2 + a + 0.5,
        0.002,
        n - r / 2 + o + 0.5,
      ).rotation.x = -PI / 2;
}
