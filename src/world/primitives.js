// Palette, seeded random, and the mesh helpers every world builder uses (box, cylinder, rod, baking a group into one mesh).

import {
  BoxGeometry,
  BufferGeometry,
  CylinderGeometry,
  Float32BufferAttribute,
  Group,
  Matrix3,
  Mesh,
  MeshLambertMaterial,
  SphereGeometry,
  Vector3,
} from "three";

export const CREAM = `#fff1cd`;

export const SAND = `#f9b887`;

export const CORAL = `#e58a6a`;

export const RED = `#d63821`;

export const GOLD = `#e69d37`;

export const NAVY = `#132d42`;

export const PINE = `#155143`;

export const INK = `#122733`;

export const TEAL = `#267771`;

export const PI = Math.PI;

export function group(e, t = 0, n = 0, r = 0) {
  let i = new Group();
  return (e.add(i), i.position.set(t, n, r), i);
}

export function seededRandom(e = 130) {
  return () => (e = (1664525 * e + 0x3c6ef35f) >>> 0) / 4294967296;
}

const materialCache = new Map();

const boxGeometry = new BoxGeometry();

const sphereGeometry = new SphereGeometry(1, 12, 8);

const cylinderGeometry = new CylinderGeometry(1, 1, 1, 10);

export function mesh(e, t, n, r = 0, i = 0, a = 0) {
  typeof n == `string` &&
    (materialCache.has(n) ||
      materialCache.set(n, new MeshLambertMaterial({ color: n, side: 2 })),
    (n = materialCache.get(n)));
  let o = new Mesh(t, n);
  return (
    o.position.set(r, i, a),
    (o.castShadow = true),
    (o.receiveShadow = true),
    e.add(o),
    o
  );
}

export function box(e, t, n, r, i, a, o, s) {
  let c = mesh(e, boxGeometry, t, n, r, i);
  return (c.scale.set(a, o, s), c);
}

export function ellipsoid(e, t, n, r, i, a, o = a, s = a) {
  let c = mesh(e, sphereGeometry, t, n, r, i);
  return (c.scale.set(a, o, s), c);
}

export function cylinder(e, t, n, r, i, a, o, s = a) {
  let c = mesh(
    e,
    s === a ? cylinderGeometry : new CylinderGeometry(1, s / a, 1, 24),
    t,
    n,
    r,
    i,
  );
  return (c.scale.set(a, o, a), c);
}

export function rod(e, t, n, r, i) {
  let a = new Vector3(...r),
    o = new Vector3(...i),
    s = o.clone().sub(a),
    c = a.lerp(o, 0.5),
    l = cylinder(e, t, c.x, c.y, c.z, n, s.length());
  return (
    l.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), s.normalize()),
    l
  );
}

const mergedMaterial = new MeshLambertMaterial({ vertexColors: true, side: 2 });

export function bakeByColumn(e) {
  let t = new Map();
  for (let n of [...e.children]) {
    let r = Math.floor(n.position.x / 10);
    (t.has(r) || t.set(r, group(e)), t.get(r).add(n));
  }
  for (let e of t.values()) bake(e);
}

export function bake(e, t = true) {
  e.updateWorldMatrix(true, true);
  let n = e.matrixWorld.clone().invert(),
    r = [],
    i = [],
    a = [],
    o = [],
    s = new Vector3();
  e.traverse((e) => {
    if (!(e instanceof Mesh)) return;
    let t = e.geometry,
      c = r.length / 3,
      l = n.clone().multiply(e.matrixWorld),
      u = new Matrix3().getNormalMatrix(l),
      d = t.attributes;
    for (let t = 0; t < d.position.count; t++) {
      if (
        (s.fromBufferAttribute(d.position, t).applyMatrix4(l),
        r.push(s.x, s.y, s.z),
        s.fromBufferAttribute(d.normal, t).applyNormalMatrix(u),
        i.push(s.x, s.y, s.z),
        d.color)
      )
        s.fromBufferAttribute(d.color, t);
      else {
        let t = e.material.color;
        s.set(t.r, t.g, t.b);
      }
      a.push(s.x, s.y, s.z);
    }
    if (t.index)
      for (let e = 0; e < t.index.count; e++) o.push(c + t.index.getX(e));
    else for (let e = 0; e < d.position.count; e++) o.push(c + e);
  });
  let c = new BufferGeometry();
  for (let [e, t] of Object.entries({ position: r, normal: i, color: a }))
    c.setAttribute(e, new Float32BufferAttribute(t, 3));
  (c.setIndex(o), e.clear());
  let l = mesh(e, c, mergedMaterial);
  return ((l.castShadow = t), e);
}

export const smoothstep = (e) => {
  let t = Math.max(0, Math.min(1, e));
  return t * t * (3 - 2 * t);
};
