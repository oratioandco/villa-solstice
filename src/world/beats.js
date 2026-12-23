// The three testimony-beat close-up sets (funicular car, pier, pool).

import {
  CREAM,
  GOLD,
  NAVY,
  bake,
  box,
  cylinder,
  group,
  rod,
  smoothstep,
} from "./primitives.js";
import { buildContessa } from "./figures.js";
import {
  archedWall,
  balustrade,
  lounger,
  palmTree,
  parasol,
  shrub,
  waterPlane,
} from "./props.js";
import { cafeTable, conservatory } from "./resort.js";

export function buildBeatWorld(e, t) {
  let n = group(e),
    r = group(n),
    i = group(n),
    a = buildContessa(i),
    o = group(n),
    s = group(i);
  if (t === 0) {
    for (let e of [-1, 1]) {
      let t = group(r, 7 * e, 0, -4);
      (archedWall(t, 0, -4, 0, 4.7, 9, 1.2, `#ee9875`),
        palmTree(t, e * 0.35, 0, -1.94, 5.44, 1),
        cylinder(s, GOLD, e * 1.48, 10, 0, 0.033, 15.41));
    }
    (rod(r, GOLD, 0.05, [-24, 9.24, 0], [24, -2.76, 0]),
      conservatory(i, 0, 0, 0, true),
      a.rig.position.set(0.416, 0.1, 0.36),
      a.rig.scale.setScalar(0.81),
      (a.rig.rotation.y = -0.42));
  } else if (t === 1) {
    for (let e = 0; e < 16; e++)
      box(
        i,
        e % 2 ? `#e1a670` : `#d99b60`,
        0,
        -0.106,
        1.61 - e * 0.423,
        9,
        0.21,
        0.408,
      );
    for (let e of [-1, 1])
      for (let t = 0; t < 4; t++)
        cylinder(i, `#7e4928`, 4.2 * e, -1, 1.35 - t * 1.75, 0.15, 3.47);
    (parasol(i, -1.42, 0, -1.54, 1.28),
      lounger(i, -1.23, 0.02, 0.15),
      cafeTable(i, 0.05, 0, 0.15),
      a.rig.position.set(1.34, 0, 0.1));
    let e = group(i, 0.79, 1.53, 0.1);
    ((e.rotation.x = -0.44),
      (e.rotation.y = -0.52),
      box(e, NAVY, 0, 0, 0, 0.412, 0.53, 0.092),
      box(e, CREAM, 0, 0, 0.052, 0.326, 0.398, 0.02));
    for (let t = 0; t < 7; t++)
      box(e, NAVY, 0, -0.136 + t * 0.046, 0.064, 0.272, 0.009, 0.009);
    waterPlane(o, 0, 0, -19.5, 90, 50);
  } else {
    box(r, `#294269`, 0, -0.18, -2, 14, 0.36, 7);
    for (let e of [-1, 1])
      (archedWall(r, e * 4.52, 0, -3.17, 4.25, 6.32, 0.64, `#48557d`),
        shrub(r, e * 3.4, 0, -1, 1.12));
    (a.rig.position.set(0.49, 0, 0),
      (a.rig.rotation.y = -0.71),
      balustrade(i, 0, 0, 0.86, 13));
  }
  return (
    bake(r),
    {
      world: n,
      update(e, n) {
        let r = smoothstep(e.tear / 1.26),
          c = e.elapsed;
        if ((a.update(n, t === 2 && e.tear > 0.16 ? 0 : -1), t === 0)) {
          let t = -4.5 * Math.exp(-c * 0.4) + Math.sin(c * 0.42) * 0.24;
          ((s.visible = e.tear > 0),
            i.position.set(t, -0.25 * t + 15 * r * r, 0),
            (i.rotation.z = 0.013 * Math.sin(n * 2) + r * 0.11));
        } else
          t === 1
            ? ((i.rotation.x = -0.24 * r),
              (i.position.y = -1.52 * r),
              (o.position.y = -1.12 + 2.42 * r + 0.051 * Math.sin(n * 3)))
            : (i.rotation.y = 0.035 * Math.sin(n * 0.6));
      },
    }
  );
}
