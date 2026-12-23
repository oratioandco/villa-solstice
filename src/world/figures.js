// Character building blocks (heads, hats, hands) and the Contessa figure.

import { BufferGeometry, Float32BufferAttribute, TorusGeometry } from "three";
import {
  CREAM,
  GOLD,
  INK,
  PI,
  RED,
  cylinder,
  ellipsoid,
  group,
  mesh,
  rod,
} from "./primitives.js";

export function revolve(e, t, n, r = 0) {
  let i = [],
    a = [],
    o = r ? 80 : 36;
  for (let e = 0; e < n.length; e++) {
    let [t, s, c = s, l = 0] = n[e];
    for (let u = 0; u < o; u++) {
      let d = (u * 2 * PI) / o,
        f = 1 + Math.cos(16 * d) * r * (1 - e / n.length);
      i.push(s * Math.sin(d) * f, t, l + c * Math.cos(d) * f);
      let p = e * o + u,
        m = e * o + ((u + 1) % o);
      e && a.push(p - o, m - o, p, m - o, m, p);
    }
  }
  let s = new BufferGeometry();
  return (
    s.setIndex(a),
    s.setAttribute(`position`, new Float32BufferAttribute(i, 3)),
    s.computeVertexNormals(),
    mesh(e, s, t)
  );
}

export function figureHead(e, t, n) {
  let r = group(e, 0, t, 0),
    i = n ? `#b56947` : `#b96b44`,
    a = `#2e1923`;
  (revolve(r, i, [
    [-0.213, 0.016, 0.018, 0.097],
    [-0.195, 0.078, 0.073, 0.086],
    [-0.159, 0.119, 0.122, 0.057],
    [-0.112, 0.143, 0.152, 0.036],
    [-0.057, 0.162, 0.172, 0.021],
    [0.003, 0.17, 0.177, 0.009],
    [0.055, 0.173, 0.184],
    [0.114, 0.159, 0.162],
    [0.166, 0.122, 0.14],
    [0.213, 0.016, 0.016],
  ]),
    revolve(r, i, [
      [-0.083, 0.009, 0.014, 0.186],
      [-0.069, 0.034, 0.042, 0.192],
      [-0.054, 0.031, 0.048, 0.191],
      [0.032, 0.015, 0.022, 0.169],
    ]));
  for (let e of [-1, 1]) {
    (ellipsoid(r, i, 0.162 * e, -0.029, 0, 0.03, 0.052, 0.026),
      n &&
        (ellipsoid(r, GOLD, e * 0.182, -0.056, 0.012, 0.024),
        ellipsoid(r, CREAM, e * 0.184, -0.118, 0.015, 0.031, 0.049, 0.03)));
    let t = group(r, e * 0.091, 0.004, 0.161);
    ((t.rotation.y = e * 0.45), (t.rotation.z = e * (n ? 0.19 : 0.035)));
    let a = n ? 0.094 : 0.079;
    (ellipsoid(t, `#111426`, 0, 0, 0, a, 0.067, 0.031),
      (mesh(t, new TorusGeometry(a, 0.006, 6, 36), GOLD).scale.y = 0.86),
      (ellipsoid(
        t,
        `#475069`,
        -0.017,
        0.025,
        0.028,
        0.026,
        0.004,
        0.004,
      ).rotation.z = 0.26),
      rod(r, GOLD, 0.006, [e * 0.17, 0.01, 0.131], [e * 0.173, 0.019, -0.02]));
  }
  if (
    (rod(r, GOLD, 0.006, [-0.035, 0.007, 0.2], [0.035, 0.007, 0.2]),
    ellipsoid(
      r,
      n ? `#a72326` : `#73392a`,
      0,
      -0.119,
      0.185,
      0.049,
      0.01,
      0.008,
    ),
    n)
  ) {
    for (let e of [-1, 1])
      ellipsoid(
        r,
        RED,
        e * 0.021,
        -0.11,
        0.186,
        0.032,
        0.011,
        0.014,
      ).rotation.z = -e * 0.19;
    ellipsoid(r, `#cb3c2b`, 0, -0.126, 0.187, 0.036, 0.009, 0.011);
  }
  ellipsoid(r, a, 0, 0.066, -0.055, 0.187, 0.207, 0.185);
  for (let e = -4; e <= 4; e++) {
    let t = e * 0.397;
    ellipsoid(
      r,
      a,
      0.15 * Math.sin(t),
      0.024 + 0.075 * Math.cos(t),
      -0.147 * Math.cos(t),
      0.061,
      n ? 0.177 : 0.128,
      0.065,
    ).rotation.z = 0.29;
  }
  return (
    n &&
      (ellipsoid(r, a, 0, 0.045, -0.231, 0.154, 0.155, 0.13),
      (ellipsoid(r, a, 0.059, 0.137, 0.107, 0.144, 0.069, 0.081).rotation.z =
        -0.42)),
    r
  );
}

export function figureHat(e, t, n) {
  let r = group(e, 0, t, 0);
  r.rotation.z = n ? -0.125 : 0.047;
  let i = n ? 0.555 : 0.35,
    a = n ? `#cd3224` : `#e7a145`,
    o = n ? `#ff6342` : `#ffce81`;
  if (
    (revolve(r, a, [
      [0, 0.01],
      [0.004, i],
      [0.024, i],
      [0.03, 0.22],
      [0.052, 0.216],
      [0.143, 0.197],
      [0.167, 0.178],
      [0.171, 0.017],
    ]),
    revolve(r, n ? `#741f2e` : INK, [
      [0.036, 0.222],
      [0.093, 0.212],
    ]),
    (mesh(r, new TorusGeometry(i, 0.008, 8, 48), o, 0, 0.019, 0).rotation.x =
      PI / 2),
    !n)
  )
    for (let e = 1; e < 5; e++)
      mesh(
        r,
        new TorusGeometry(0.23 + e * 0.024, 0.002, 5, 44),
        o,
        0,
        0.029,
        0,
      ).rotation.x = PI / 2;
  if (n)
    for (let e of [-1, 1])
      ellipsoid(
        r,
        `#912534`,
        e * 0.069,
        0.071,
        -0.201,
        0.088,
        0.046,
        0.026,
      ).rotation.z = e * 0.34;
}

function figureHand(e) {
  let t = group(e, 0, 0.138, 0.3);
  ((t.rotation.x = -0.44),
    ellipsoid(t, CREAM, 0, 0, 0.065, 0.044, 0.078, 0.122));
  for (let e = 0; e < 4; e++) {
    let n = (e - 1.5) * 0.032;
    (rod(
      t,
      CREAM,
      0.017,
      [0, n, 0.121],
      [0.007, n * 1.09, 0.204 + 0.018 * Math.sin(e)],
    ),
      ellipsoid(t, CREAM, 0.008, n * 1.09, 0.204 + 0.018 * Math.sin(e), 0.017));
  }
  ellipsoid(t, CREAM, 0.036, 0.061, 0.08, 0.019, 0.022, 0.063).rotation.x =
    -0.43;
  let n = group(t, 0.043, 0.005, 0.089);
  return (
    (ellipsoid(n, `#dd3916`, 0, 0, 0, 0.014, 0.046, 0.067).rotation.x = 0.64),
    ellipsoid(n, RED, 0.005, -0.048, -0.033, 0.013, 0.012, 0.019),
    ellipsoid(n, RED, 0.009, 0.036, 0.06, 0.015, 0.011, 0.011),
    n
  );
}

export const SKIN = `#b96b44`;

const LINEN = `#fcf5db`;

export function buildContessa(e) {
  let t = group(e);
  (revolve(
    t,
    `#2e2339`,
    [
      [0.04, 0.459, 0.418],
      [0.065, 0.466, 0.419],
      [0.17, 0.423, 0.389],
      [0.44, 0.318, 0.305],
      [0.88, 0.261, 0.219],
      [1.1, 0.207, 0.172],
      [1.29, 0.156, 0.141],
      [1.48, 0.225, 0.203],
    ],
    0.04,
  ),
    revolve(t, RED, [
      [1.21, 0.185, 0.147],
      [1.29, 0.174, 0.164],
      [1.39, 0.222, 0.193],
      [1.47, 0.263, 0.224],
      [1.58, 0.256, 0.215],
      [1.64, 0.261, 0.175],
      [1.685, 0.102, 0.107],
    ]),
    (cylinder(t, GOLD, 0, 1.226, 0, 0.198, 0.041).scale.z *= 0.835),
    cylinder(t, `#ad6242`, 0, 1.786, 0, 0.085, 0.31));
  let n = figureHead(t, 1.984, true);
  figureHat(n, 0.134, true);
  for (let e = -6; e <= 6; e++) {
    let n = e * 0.239;
    ellipsoid(
      t,
      CREAM,
      0.239 * Math.sin(n),
      1.53 + 0.142 * (1 - Math.cos(n)),
      0.232 * Math.cos(n),
      0.021,
    );
  }
  for (let e of [-1, 1]) {
    let n = group(t, e * 0.243, 1.574, 0);
    (revolve(n, RED, [
      [-0.385, 0.066],
      [-0.28, 0.074],
      [-0.134, 0.083],
      [-0.02, 0.087],
      [0.041, 0.039],
    ]),
      (n.rotation.z = e * 0.29));
  }
  let r = group(t, 0, 1.613, -0.127);
  for (let e = -5; e <= 5; e++) {
    let t = e / 5,
      n = ellipsoid(
        r,
        e % 2 ? `#de372a` : `#d82e26`,
        t * 0.198,
        -0.484,
        -0.01 + 0.045 * Math.cos(e * 2),
        0.089,
        0.594 + 0.068 * Math.cos(e),
        0.082,
      );
    n.rotation.z = t * 0.172;
  }
  let i = group(t, -0.343, 1.223, 0.012);
  (rod(i, LINEN, 0.056, [0, 0, 0], [0, 0.15, 0.317]),
    ellipsoid(i, LINEN, 0, 0, 0, 0.06, 0.06, 0.06),
    rod(i, GOLD, 0.061, [0, 0.111, 0.24], [0, 0.122, 0.261]));
  let a = figureHand(i);
  return (
    rod(t, LINEN, 0.056, [0.335, 1.22, 0], [0.315, 0.895, 0.093]),
    ellipsoid(t, CREAM, 0.315, 0.857, 0.101, 0.049, 0.094, 0.056),
    (t.rotation.y = -1),
    {
      rig: t,
      update(e, t) {
        ((n.rotation.y = 0.108 * Math.sin(e * 0.95)),
          (n.rotation.z = 0.052 * Math.sin(e * 1.6)),
          (r.rotation.x = 0.72 + 0.13 * Math.sin(e * 2)),
          (i.rotation.y = -0.12 - 2.65 * Math.max(0, t)),
          (i.rotation.x = -0.31 + 0.105 * Math.sin(e * 2)),
          (a.visible = t >= 0));
      },
    }
  );
}
