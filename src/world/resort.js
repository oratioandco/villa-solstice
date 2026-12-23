// The walkable resort strip: conservatory, cafe, pool deck, funicular landing.

import { CatmullRomCurve3, TorusGeometry, TubeGeometry, Vector3 } from "three";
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
  bakeByColumn,
  box,
  cylinder,
  ellipsoid,
  group,
  mesh,
  rod,
} from "./primitives.js";
import {
  archedWall,
  balustrade,
  lounger,
  palmTree,
  parasol,
  shrub,
  signBoard,
  tiledTerrace,
  villaWing,
  waterPlane,
} from "./props.js";
import { blobShadow } from "./materials.js";
import { buildContessa } from "./figures.js";

export function conservatory(e, t, n, r, i = false) {
  let a = group(e, t, n, r);
  (box(a, RED, 0, 0.49, 0, 3.54, 0.92, 1.76),
    box(a, NAVY, 0, 0.04, 0, 3.28, 0.19, 1.5),
    box(a, CREAM, 0, 0.85, 0, 3.56, 0.127, 1.78),
    box(a, `#0e5c72`, 0, 1.51, -0.81, 3.45, 1.25, 0.085));
  for (let e = -2; e <= 2; e++)
    box(a, RED, e * 0.84, 1.55, 0, 0.082, 1.4, 1.77);
  for (let e = -2; e < 2; e++)
    (i && e === 0) ||
      (box(a, `#589ca4`, 0.42 + e * 0.84, 1.61, 0.86, 0.744, 0.94, 0.04),
      box(a, CREAM, 0.42 + e * 0.84, 1.88, 0.89, 0.76, 0.04, 0.05));
  (box(a, CREAM, 0, 2.2, 0, 3.76, 0.18, 2),
    box(a, RED, 0, 2.33, 0, 3.6, 0.12, 1.86));
  for (let e of [-1, 1])
    (rod(a, NAVY, 0.063, [e * 1.14, 2.4, 0], [0, 3.27, 0]),
      ellipsoid(a, `#fff3b1`, e * 1.35, 0.49, 0.886, 0.13));
  return (
    (cylinder(a, NAVY, 0, 3.24, 0, 0.165, 0.33).rotation.x = PI / 2),
    bake(a),
    signBoard(a, `B E L L I N I`, 0, 0.46, 0.892, 1.9, 0.486, RED, CREAM),
    a
  );
}

function awning(e, t, n, r, i) {
  let a = group(e, t, n, r);
  for (let e = 0; e < 16; e++) {
    let t = ((e - 7.5) * i) / 16,
      n = e % 2 ? RED : CREAM;
    ((box(a, n, t, -0.1, -0.97, i / 16, 0.1, 2.43).rotation.x = 0.17),
      box(a, n, t, -0.37, 0.213, i / 16, 0.21, 0.08),
      ellipsoid(a, n, t, -0.45, 0.213, i / 32, 0.122, 0.047));
  }
  for (let e of [-1, 1])
    rod(a, GOLD, 0.036, [e * i * 0.48, -1.34, -2], [e * i * 0.48, -0.29, 0.17]);
}

export function cafeTable(e, t, n, r) {
  (cylinder(e, GOLD, t, n + 0.44, r, 0.045, 0.88),
    cylinder(e, GOLD, t, n + 0.044, r, 0.33, 0.088),
    cylinder(e, CREAM, t, n + 0.89, r, 0.474, 0.083),
    cylinder(e, GOLD, t, n + 1, r, 0.02, 0.17),
    cylinder(e, RED, t, n + 1.15, r, 0.163, 0.16, 0.02));
}

export function buildResort(e) {
  let t = group(e),
    n = group(t);
  (tiledTerrace(n, 90, 0.36, 4, 32),
    box(n, SAND, 32, -4, 0.32, 90, 7.8, 4),
    box(n, CREAM, 32, -0.11, 2.34, 90, 0.24, 0.21));
  for (let e of [1, 11, 22, 32, 49, 65])
    (box(n, CORAL, e, -2.14, 3, 7, 3.15, 2.65),
      shrub(n, e - 2, -0.55, 3.4, 0.84, false));
  for (let [e, t] of [
    [3, 27],
    [28.5, 24],
    [61.5, 27],
  ])
    tiledTerrace(n, t, -7.12, 11, e);
  (balustrade(n, 44.25, 0, -1.47, 7.5),
    signBoard(t, `LOWER COVE`, 44.6, 0.64, -1.25, 2.52, 0.62, TEAL, CREAM),
    villaWing(n, 7, 3, -7, 0),
    villaWing(n, 6, 66, -8, -0.25, `#df7756`));
  for (let e = 0; e < 4; e++)
    archedWall(n, 22 + e * 4.4, 0, -10, 4.4, 6.1, 0.95, CREAM);
  for (let e of [-3, 4, 20, 30, 48, 53, 64]) blobShadow(t, e, 0, -2.16, 2.42);
  for (let e of [-3, 4, 20, 30, 48, 53, 64])
    shrub(n, e, 0, -2.16, e === 20 ? 1.38 : 0.85);
  for (let e of [1.5, 20, 34, 49, 66]) palmTree(n, e, 0, -5, 7.8, 1.03);
  for (let e of [2.4, 9.5, 21.5, 24.5, 35, 39]) lounger(n, e, -2, -0.44, TEAL);
  awning(n, 9.7, 3.35, -1.7, 4.6);
  for (let e of [7.6, 11.8]) cylinder(n, GOLD, e, 1.52, -1.6, 0.047, 3.04);
  (cafeTable(n, 8.35, 0, -1.95),
    cafeTable(n, 5.7, 0, -1.9),
    lounger(n, 4.62, -2, 0.56, TEAL),
    signBoard(t, `CAFFÈ  SOLSTICE`, 9.7, 2.32, -3.46, 3.16, 0.71, TEAL, CREAM));
  for (let e of [8.44, 10.96])
    rod(n, GOLD, 0.012, [e, 3.31, -3.48], [e, 2.65, -3.48]);
  let r = group(n, 15.1, 3.58, -0.59);
  (box(r, CORAL, 0, -0.24, -1.24, 6.33, 0.46, 3.83),
    box(r, CREAM, 0, -0.07, -1.24, 6.53, 0.174, 4));
  for (let e of [-1, 1])
    (cylinder(r, CREAM, 2.8 * e, -1.79, -0.56, 0.2, 3.58, 0.27),
      cylinder(r, SAND, 2.8 * e, -0.6, -0.56, 0.31, 0.31));
  for (let e = -3; e <= 3; e++)
    (box(r, `#79b9ba`, e * 0.874, 1.68, -2.54, 0.87, 3.44, 0.093),
      box(r, GOLD, e * 0.874 - 0.432, 1.68, -2.46, 0.06, 3.44, 0.099));
  for (let e of [0, 2.57, 3.42]) box(r, CREAM, 0, e, -2.42, 6.26, 0.105, 0.15);
  (balustrade(r, -1.97, 0, 0.35, 2.23, RED),
    balustrade(r, 2.68, 0, 0.35, 0.79, RED),
    cylinder(r, `#8e9286`, -0.72, 0.234, 0.22, 0.269, 0.468, 0.211),
    cylinder(r, RED, -0.72, 0.473, 0.22, 0.234, 0.018),
    ellipsoid(r, `#b02717`, 1.31, 0.055, -0.05, 0.866, 0.048, 0.55),
    (cylinder(r, CREAM, 1.95, 0.208, -0.02, 0.198, 0.39, 0.144).rotation.z =
      1.84),
    mesh(r, new TorusGeometry(0.117, 0.032, 6, 18), CREAM, 2.02, 0.415, 0),
    (mesh(
      r,
      new TorusGeometry(0.197, 0.041, 6, 25, 5.4),
      GOLD,
      0.285,
      0.114,
      0.13,
    ).rotation.x = -1.51),
    (cylinder(r, `#a4d5cc`, 0.282, 0.076, 0.124, 0.152, 0.014, 0.152).scale.z *=
      0.8));
  for (let e = 0; e < 8; e++) {
    let t = mesh(
      r,
      new TorusGeometry(0.026, 0.007, 4, 9),
      GOLD,
      0.23 - e * 0.045,
      0.087,
      0.324 - 0.042 * Math.sin(e * 0.78),
    );
    t.rotation.x = e % 2 ? 0.92 : 1.55;
  }
  for (let [e, t, n] of [
    [0.51, 0.22, 0.076],
    [0.39, 0.38, 0.04],
    [0.61, 0.12, 0.028],
  ])
    cylinder(r, `#84bbc3`, e, 0.075, t, n, 0.016).scale.z *= 0.58;
  signBoard(
    t,
    `FRESH PAINT|2:30 PM`,
    13.49,
    4.18,
    -0.086,
    1.32,
    0.52,
    CREAM,
    RED,
  );
  for (let e of [13, 13.98])
    rod(r, GOLD, 0.016, [e - 15.1, 0.98, 0.46], [e - 15.1, 0.79, 0.51]);
  for (let [e, t] of [
    [-1.11, 0.22],
    [-1.16, 0.12],
    [-2.63, 0.18],
  ])
    (cylinder(r, RED, e, 0.91 - t / 2, 0.476, 0.017, t),
      ellipsoid(r, RED, e, 0.91 - t, 0.476, 0.023, 0.034, 0.023));
  rod(r, `#944535`, 0.035, [-0.65, 0.42, 0.2], [-0.4, 0.85, 0.23]);
  let i = group(n, 25.9, 0, -2.08);
  (box(i, TEAL, 0, 1.73, -1.06, 5.64, 3.48, 0.27),
    box(i, CORAL, 0, 0.573, 0, 5.78, 1.13, 1.3),
    box(i, CREAM, 0, 1.17, 0, 5.96, 0.14, 1.51));
  for (let e = -10; e <= 10; e++) {
    let t = e * 0.257;
    box(i, SAND, t, 0.55, 0.69, 0.109, 1.1, 0.12);
    let n = [PINE, `#97391a`, `#b9621c`, NAVY][(e + 10) % 4],
      r = 0.067 * Math.cos(e * 3.13);
    (cylinder(i, n, t, 1.461 + r / 2, -0.48, 0.083, 0.433 + r),
      cylinder(i, n, t, 1.713 + r, -0.48, 0.038, 0.086, 0.084),
      cylinder(i, n, t, 1.824 + r, -0.48, 0.038, 0.154),
      cylinder(i, GOLD, t, 1.904 + r, -0.48, 0.041, 0.045),
      cylinder(i, CREAM, t, 1.436, -0.48, 0.085, 0.164),
      cylinder(i, RED, t, 1.394, -0.48, 0.086, 0.023));
  }
  for (let e of [-0.65, 0.53])
    (cylinder(i, CREAM, e, 1.268, 0.416, 0.177, 0.024),
      cylinder(i, CREAM, e, 1.347, 0.416, 0.102, 0.127, 0.067),
      cylinder(i, INK, e, 1.417, 0.416, 0.089, 0.009),
      mesh(
        i,
        new TorusGeometry(0.049, 0.013, 6, 16),
        CREAM,
        e + 0.105,
        1.343,
        0.416,
      ));
  (awning(n, 25.9, 3.86, -1.27, 6.13),
    signBoard(
      t,
      `E S P R E S S O`,
      25.9,
      2.58,
      -2.86,
      3.91,
      0.73,
      TEAL,
      CREAM,
    ));
  for (let e = 0; e < 3; e++)
    (cylinder(n, GOLD, 24.1 + e * 0.87, 0.4, -0.92, 0.045, 0.8),
      cylinder(n, RED, 24.1 + e * 0.87, 0.857, -0.92, 0.272, 0.128));
  (blobShadow(t, 27.4, 0, -0.62, 1.73), blobShadow(t, 25.9, 0, -1.45, 9, 2.43));
  let a = buildContessa(t);
  a.rig.position.set(27.4, 0, -0.62);
  let o = waterPlane(t, 36, 0.035, -7.46, 8, 7.65);
  for (let e of [33.8, 38.85]) parasol(n, e, 0, -2.87, 1.04);
  for (let e of [32, 40]) box(n, CREAM, e, 0.064, -7.46, 0.21, 0.15, 7.82);
  let s = waterPlane(t, 44.4, -0.54, -14, 8.32, 25);
  for (let e of [-1, 1])
    for (let t = 0; t < 5; t++) {
      let r = -2.62 - t * 1.52;
      (cylinder(n, `#825438`, 44.6 + e * 1.22, -0.74, r, 0.082, 1.42),
        cylinder(n, CREAM, 44.6 + e * 1.22, -0.082, r, 0.092, 0.13),
        t &&
          rod(
            n,
            GOLD,
            0.023,
            [44.6 + e * 1.22, -0.18, r],
            [44.6 + e * 1.22, -0.18, r + 1.52],
          ));
    }
  (signBoard(t, `HIGH WATER|3:15 PM`, 45.82, 0.297, -2.51, 1.18, 0.54),
    box(n, CREAM, 44.6, -0.19, -1.92, 2.62, 0.24, 0.68),
    box(n, CREAM, 44.6, -0.395, -2.49, 2.62, 0.21, 0.5));
  let c = group(t, 44.6, -0.54, -5.21);
  (cylinder(c, RED, 0, 0, 0, 0.54, 0.24, 0.46),
    cylinder(c, GOLD, 0, 0.4, 0, 0.24, 0.53, 0.42),
    ellipsoid(c, GOLD, 0, 0.69, 0, 0.24));
  for (let e = -1; e <= 1; e++)
    archedWall(n, 58.4 + e * 5.2, 0, -3.3, 5.2, 6.58, 1.13, `#dc704a`);
  (box(n, CREAM, 58.4, 6.81, -3.5, 16, 0.21, 2.11),
    signBoard(
      t,
      `F U N I C O L A R E`,
      58.4,
      5.99,
      -3.24,
      5.32,
      0.82,
      `#d75a31`,
      CREAM,
    ),
    conservatory(t, 55, 1.58, -1.44),
    rod(n, GOLD, 0.06, [46, 8.2, -1.45], [55, 4.85, -1.45]),
    mesh(
      n,
      new TubeGeometry(
        new CatmullRomCurve3(
          [
            [55, 4.85],
            [56.5, 4.2],
            [57, 2],
            [57, 0.17],
            [59, 0.14],
            [58, 0.2],
            [57.38, 0.26],
            [58.95, 0.18],
          ].map(([e, t], n) => new Vector3(e, t, -1.48 + n * 0.16)),
        ),
        68,
        0.061,
        7,
      ),
      GOLD,
    ),
    rod(n, GOLD, 0.059, [60.59, 0.59, -0.27], [69, 6.1, -2.47]));
  for (let e = -2; e <= 2; e++)
    (rod(
      n,
      GOLD,
      0.012,
      [58.95, 0.18, -0.36],
      [59.14, 0.21 + e * 0.055, -0.36 + 0.027 * e],
    ),
      rod(
        n,
        GOLD,
        0.012,
        [60.59, 0.59, -0.27],
        [60.4, 0.51 + e * 0.062, -0.27 - 0.03 * e],
      ));
  for (let e of [-1, 1])
    rod(n, `#9b5631`, 0.084, [60.2 + e * 1.14, 0, -0.8], [60.2, 3.84, -0.81]);
  signBoard(
    t,
    `OUT OF SERVICE|3:00 PM`,
    60.2,
    2.91,
    -0.68,
    3.67,
    1.46,
    CREAM,
    RED,
  );
  for (let e of [1, 11, 22, 32, 49, 65]) shrub(n, e, 0, 4, 0.83, false);
  return (
    bakeByColumn(n),
    { resort: t, diva: a, buoy: c, ripples: o, flooded: s }
  );
}
