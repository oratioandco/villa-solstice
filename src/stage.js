// Renderer, camera, lights, title scene, sky gradients, and renderFrame(): draws one frame for the current game mode.

import {
  BufferGeometry,
  CircleGeometry,
  DirectionalLight,
  DodecahedronGeometry,
  Float32BufferAttribute,
  Fog,
  HemisphereLight,
  IcosahedronGeometry,
  MeshBasicMaterial,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Scene,
  Shape,
  ShapeGeometry,
  TorusGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import { SoftwareRenderer } from "./render/software-renderer.js";
import {
  CORAL,
  CREAM,
  GOLD,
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
} from "./world/primitives.js";
import {
  balustrade,
  lounger,
  palmTree,
  parasol,
  shrub,
  tiledTerrace,
  villaWing,
  waterPlane,
} from "./world/props.js";
import { blobShadow, secondsUniform } from "./world/materials.js";
import { SKIN, figureHat, figureHead, revolve } from "./world/figures.js";
import { buildResort } from "./world/resort.js";
import { buildBeatWorld } from "./world/beats.js";
import { HOTSPOTS } from "./story.js";

const canvas = document.querySelector(`canvas`);

const renderer = (function () {
  let e = document.createElement(`canvas`),
    t = new URLSearchParams(location.search).has(`compat`)
      ? null
      : e.getContext(`webgl2`);
  if (t) {
    let e = t.getExtension(`WEBGL_debug_renderer_info`),
      n =
        e &&
        /swiftshader|llvmpipe|software/i.test(
          t.getParameter(e.UNMASKED_RENDERER_WEBGL),
        );
    if ((t.getExtension(`WEBGL_lose_context`)?.loseContext(), !n))
      try {
        return new WebGLRenderer({
          canvas: canvas,
          antialias: true,
          alpha: true,
          powerPreference: `high-performance`,
        });
      } catch {}
  }
  return new SoftwareRenderer(canvas);
})();

const isSoftwareRenderer = renderer instanceof SoftwareRenderer;

((renderer.shadowMap.enabled = true), (renderer.shadowMap.type = 1));

const scene = new Scene();

const camera = new PerspectiveCamera(42, 1, 0.12, 230);

scene.fog = new Fog(`#fbe0b8`, 33, 148);

const sun = new DirectionalLight(`#fff1cf`, 2.52);

(sun.position.set(-15, 20, 10),
  (sun.castShadow = true),
  Object.assign(sun.shadow.camera, {
    left: -25,
    right: 25,
    bottom: -25,
    top: 25,
    near: 0.1,
    far: 90,
  }),
  sun.shadow.mapSize.setScalar(2048),
  (sun.shadow.normalBias = 0.018),
  (sun.shadow.bias = -2e-4),
  (sun.shadow.radius = 2));

const skyLight = new HemisphereLight(`#cfebff`, `#ffbf9d`, 1.72);

scene.add(sun, sun.target, skyLight);

const backdrop = (function (e) {
  let t = group(e),
    n = group(t),
    r = seededRandom(),
    i = waterPlane(t, 0, -2, -67, 220, 88, `#248ca5`);
  for (let e = 0; e < 2; e++)
    for (let t of [-1, 1])
      for (let i = 0; i < 12; i++) {
        let a = 3 + r() * 12 + i * 0.49;
        mesh(
          n,
          new IcosahedronGeometry(1, 1),
          e ? `#80afad` : `#588d83`,
          t * (29 + i * 7 - e * 10),
          -8,
          -57 - e * 20 + r() * 7,
        ).scale.set(18, a, 10);
      }
  for (let e of [-1, 1])
    for (let t = 0; t < 23; t++) {
      let i = (11 + r() * 33) * e,
        a = 1 + r() * 6 + (Math.abs(i) - 11) * 0.36;
      (mesh(
        n,
        new DodecahedronGeometry(1, 0),
        t % 2 ? `#bb7556` : `#ce8764`,
        i,
        -3,
        -43 - r() * 6,
      ).scale.set(4, a, 5),
        ellipsoid(n, PINE, i, a - 4.27, -43.1, 1.85, 1.6, 2.47));
      for (let o = 0; o < 3; o++) {
        let s = i + o * 1.41 * e,
          c = a - 3 + r() * 1.9,
          l = -44 - r() * 3;
        (box(n, [CORAL, CREAM, SAND, `#f3c45f`][t % 4], s, c, l, 2.1, 3.8, 2.7),
          box(n, `#bc4a28`, s, c + 1.93, l, 2.36, 0.28, 2.89));
        for (let e of [-0.54, 0.54])
          for (let t of [0, 1])
            box(n, TEAL, s + e, c + 0.2 + t * 0.97, l + 1.36, 0.42, 0.69, 0.07);
      }
    }
  for (let [e, t, r] of [
    [-8, -36, 1],
    [9, -55, 0.65],
    [-1, -65, 0.53],
  ]) {
    let i = group(n, e, -1.8, t);
    (i.scale.setScalar(r),
      ellipsoid(i, CREAM, 0, 0, 0, 2, 0.38, 0.5),
      cylinder(i, GOLD, 0, 2.3, 0, 0.03, 4.6));
    for (let e of [-1, 1]) {
      let t = new Shape();
      (t.moveTo(0.13 * e, 0.55),
        t.lineTo(0.13 * e, e < 0 ? 4.7 : 3.75),
        t.lineTo(1.63 * e, 0.55),
        t.closePath(),
        mesh(i, new ShapeGeometry(t), e < 0 ? CREAM : `#ffbc6c`));
    }
  }
  return (bake(n, false), { g: t, ocean: i });
})(scene);

const titleScene = group(scene);

const titleVilla = (function (e) {
  let t = group(e),
    n = [],
    r = [];
  tiledTerrace(t, 48, 3, 7);
  for (let i of [-1, 1]) {
    (tiledTerrace(t, 17, -13, 25, i * 13.5),
      box(t, CREAM, 5.12 * i, 0.025, -13, 0.34, 0.15, 25),
      box(t, CREAM, 0, 0.025, -0.53, 10.5, 0.15, 0.32),
      balustrade(t, i * 11.7, 0, -25, 13));
    let a = group(e, 14 * i, 0, -11);
    (villaWing(a, 7, 0, 0, (-i * PI) / 2, `#ee9875`),
      villaWing(a, 1, i * 2.2, 4.4, 0, `#ee9875`),
      bake(a),
      n.push(a));
    for (let n = 0; n < 3; n++) {
      let r = -3.7 - n * 7;
      for (let t of [-1, 1])
        blobShadow(e, 8.74 * i + t * 1.24, 0, r + 1.66, 2.4, 3.8);
      (blobShadow(e, 12, 0, r, 2.6),
        parasol(t, 8.74 * i, 0, r, 1.24, n === 1 ? `#e79233` : RED));
      for (let e of [-1, 1])
        lounger(t, 8.74 * i + e * 1.24, r + 1.66, -i * 0.13);
      shrub(t, i * 12, 0, r, 0.92);
    }
    for (let [t, n, a, o] of [
      [13.2, -4, 12.8, 1.55],
      [11.3, -17, 8, 1.04],
      [8, -23, 6, 0.76],
    ]) {
      let s = palmTree(e, i * t, 0, n, a, o);
      (bake(s), r.push(s));
    }
    (blobShadow(e, 9.25 * i, 0, 3.62, 4.7),
      blobShadow(e, 6.95 * i, 0, 4.21, 2.6),
      shrub(t, 9.25 * i, 0, 3.62, 1.64),
      shrub(t, 6.95 * i, 0, 4.21, 0.94));
    for (let e of [-0.47, 0.47]) {
      let n = i * 4.09 + e;
      (rod(t, GOLD, 0.039, [n, -0.12, -1.13], [n, 0.56, -1.13]),
        rod(t, GOLD, 0.039, [n, 0, -0.08], [n, 0.56, -0.08]));
      let r = mesh(
        t,
        new TorusGeometry(0.525, 0.039, 6, 24, Math.PI),
        GOLD,
        n,
        0.56,
        -0.605,
      );
      r.rotation.y = PI / 2;
    }
    for (let e of [0.15, 0.37])
      rod(
        t,
        GOLD,
        0.035,
        [i * 4.09 - 0.47, e, -1.13],
        [i * 4.09 + 0.47, e, -1.13],
      );
  }
  return (
    bake(t),
    { wings: n, trees: r, pool: waterPlane(e, 0, -0.08, -13, 10, 25) }
  );
})(titleScene);

const titleFronds = [-1, 1].map((e) => {
  let t = palmTree(titleScene, e * 3.7, 0, 4.81, 10.48, 0.82),
    n = shrub(titleScene, 2.52 * e, 0, 5.83, 0.77);
  return (bake(t), bake(n), { frond: t, greens: n, d: e });
});

const journalist = (function (e) {
  let t = group(e),
    n = group(t, 0, 1.02, 0),
    r = group(n);
  for (let e = 0; e < 10; e++) {
    let t = 0.155 + 0.0065 * e;
    cylinder(
      r,
      e % 2 ? CREAM : NAVY,
      0,
      0.03 + e * 0.056,
      0,
      t,
      0.0565,
      t - 0.006,
    ).scale.z *= 0.72;
  }
  (ellipsoid(r, NAVY, 0, 0.025, 0, 0.188, 0.12, 0.15),
    cylinder(r, SKIN, 0, 0.59, 0, 0.092, 0.22),
    cylinder(r, RED, 0, 0.577, 0, 0.15, 0.077));
  let i = group(n, 0, 0.818, 0);
  (figureHead(i, 0, false),
    figureHat(i, 0.123, false),
    bake(i),
    (cylinder(r, `#653527`, 0, 0.024, 0, 0.189, 0.042).scale.z *= 0.83),
    ellipsoid(r, GOLD, 0, 0.025, 0.159, 0.042, 0.027, 0.009),
    bake(r));
  let a = group(n, 0, 0.565, -0.135);
  (rod(a, RED, 0.043, [0, 0, 0], [0.12, -0.082, -0.265]),
    (ellipsoid(a, RED, 0.139, -0.04, -0.354, 0.074, 0.028, 0.204).rotation.x =
      0.35));
  let o = [],
    s = [],
    c = [],
    l = [];
  for (let e of [-1, 1]) {
    let r = group(t, 0.103 * e, 1.04, 0),
      i = group(r, 0, -0.48, 0);
    (revolve(r, NAVY, [
      [-0.529, 0.067],
      [-0.457, 0.085, 0.098],
      [-0.39, 0.082, 0.102],
      [-0.18, 0.098, 0.118],
      [0, 0.099, 0.141],
    ]),
      revolve(i, NAVY, [
        [-0.439, 0.096, 0.117],
        [-0.413, 0.099, 0.119],
        [-0.36, 0.091, 0.114],
        [-0.137, 0.085, 0.106],
        [0, 0.077, 0.093],
      ]),
      cylinder(i, CREAM, 0, -0.455, 0, 0.066, 0.094));
    let a = group(i, 0, -0.493, 0);
    (ellipsoid(a, `#442d26`, 0, 0, 0.044, 0.094, 0.058, 0.17), o.push(a));
    let u = group(n, 0.224 * e, 0.475, 0);
    (ellipsoid(u, CREAM, 0, -0.052, 0, 0.084, 0.144, 0.105),
      rod(u, SKIN, 0.051, [0, -0.06, 0], [e * 0.039, -0.299, 0]),
      rod(u, SKIN, 0.042, [e * 0.039, -0.299, 0], [e * 0.044, -0.554, 0.073]),
      ellipsoid(u, SKIN, 0.044 * e, -0.599, 0.078, 0.039, 0.079, 0.047),
      e < 0 && cylinder(u, GOLD, -0.043, -0.489, 0.054, 0.053, 0.03),
      s.push(r),
      c.push(u),
      l.push(i));
  }
  return {
    rig: t,
    pose: function (e, r, u) {
      let d = u ? 0 : e.weight,
        f = e.stride * PI,
        p = Math.sin(f) * d;
      ((t.rotation.y = u ? PI : e.yaw),
        (n.rotation.y = 0.095 * d * Math.cos(f)),
        (n.rotation.z = 0.026 * p),
        (n.rotation.x = 0.06 * d + 0.012 * Math.sin(2 * r)),
        (i.rotation.y =
          -n.rotation.y * 0.64 + 0.09 * Math.sin(0.82 * r) * (1 - d)),
        (i.rotation.x = 0.028 * Math.cos(f * 2) * d + 0.024 * Math.sin(r)),
        (a.rotation.x = 0.092 * Math.sin(r * 4) - 0.21),
        (a.rotation.y = u ? -1.35 : 0.25 * Math.sin(r * 3)));
      let m = 1.018 - 0.092 * d * (0.5 + 0.5 * Math.cos(2 * f));
      n.position.y = m - 0.018 + 0.005 * Math.sin(r * 1.9);
      for (let t = 0; t < 2; t++) {
        let n = t ? 1 : -1,
          i = (e.stride + t) % 2,
          a = Math.max(0, i - 1),
          u =
            (i <= 1
              ? 0.43 - 0.86 * i
              : -0.43 + 0.86 * (2 * a * a * (3 - 2 * a) - a)) * d,
          p = 0.153 * Math.sin(PI * a) ** 2 * d + 0.035 * Math.sin(PI * a) * d,
          h = m - 0.058 - p,
          g = Math.acos(
            Math.max(
              -1,
              Math.min(1, (h * h + u * u - 0.48 ** 2 - 0.493 ** 2) / 0.47328),
            ),
          ),
          _ =
            -Math.atan2(u, h) -
            Math.atan2(0.493 * Math.sin(g), 0.48 + 0.493 * Math.cos(g));
        ((s[t].position.y = m),
          (s[t].rotation.x = _),
          (l[t].rotation.x = g),
          (o[t].rotation.x = -_ - g + 0.29 * d * Math.sin(PI * a * 2)),
          (c[t].rotation.x = -n * 0.35 * Math.cos(f - 0.12) * d - 0.05),
          (c[t].rotation.z = n * (0.067 + 0.012 * Math.sin(1.34 * r))));
      }
    },
  };
})(scene);

const sunDisc = mesh(
  scene,
  new CircleGeometry(1, 96),
  new MeshBasicMaterial({ color: `#f59a28`, fog: false }),
);

((sunDisc.castShadow = false), (sunDisc.receiveShadow = false));

const TITLE_SKY = `linear-gradient(#77c7cf 0%,#fce5bd 45%,#ffc885 65%)`;

canvas.style.background = TITLE_SKY;

const updateAtmosphere = (function (e) {
  let t = new BufferGeometry(),
    n = [],
    r = seededRandom();
  for (let e = 0; e < 148; e++) n.push((r() - 0.5) * 38, r() * 8, r() * 12 - 4);
  t.setAttribute(`position`, new Float32BufferAttribute(n, 3));
  let i = new Points(
    t,
    new PointsMaterial({
      color: `#fff4c2`,
      size: 0.034,
      transparent: true,
      opacity: 0.64,
      blending: 2,
      depthWrite: false,
    }),
  );
  e.add(i);
  let a = group(e),
    o = [],
    s = new Shape();
  (s.moveTo(0, 0),
    s.quadraticCurveTo(0.44, 0.55, 1, 0.34),
    s.quadraticCurveTo(0.44, 0.42, 0, -0.077));
  let c = new ShapeGeometry(s),
    l = new MeshBasicMaterial({ color: `#23403c`, side: 2, fog: false });
  for (let e = 0; e < 5; e++) {
    let t = group(a, -e * 1.98, Math.sin(e * 1.6) * 0.97, e * 1.2);
    t.scale.setScalar(0.52 + r() * 0.41);
    for (let e of [-1, 1]) {
      let n = mesh(t, c, l);
      ((n.scale.x = e), (n.castShadow = false), o.push(n));
    }
  }
  return (e, t, n) => {
    ((secondsUniform.value = e),
      i.position.set(t + Math.sin(e * 0.42), 0.55 * Math.cos(e * 0.32), 0),
      a.position.set(t * 0.68 - 9 + Math.sin(e * 0.08) * 3, n ? 10.83 : 5, -29),
      (a.rotation.z = 0.116),
      o.forEach(
        (t, n) =>
          (t.rotation.z =
            (n % 2 ? 1 : -1) * 0.27 * Math.sin(e * 2.4 + Math.floor(n * 0.5))),
      ));
  };
})(scene);

const journalistShadow = blobShadow(scene, 0, 0, 0, 1.3, 0.74);

let resort;

const beatWorlds = [];

const curtains = document.createElement(`div`);

((curtains.className = `curtains`), document.body.appendChild(curtains));

const SKY_GRADIENTS = [
  TITLE_SKY,
  `linear-gradient(#f7be8e,#ffe5ba 57%,#ee7856)`,
  `linear-gradient(#93ccce,#f3ead5 60%,#4fa0b0)`,
  `linear-gradient(#111933,#43508a 48%,#ed6e59)`,
];

let lastWidth = 0;

let lastHeight = 0;

let lastScene = -10;

const fillLight = new DirectionalLight(`#fff0c1`, 0.54);

(fillLight.position.set(1, 3, -5), scene.add(fillLight));

export function renderFrame(e, t, n, r, i, a) {
  let o = n / r,
    s = t === `title`,
    c = e.beat >= 0,
    l = e.hide >= 0,
    u = e.beat,
    d = s ? -2 : l ? 3 : u;
  ((n !== lastWidth || r !== lastHeight) &&
    ((renderer.shadowMap.needsUpdate = true),
    (lastWidth = n),
    (lastHeight = r),
    renderer.setPixelRatio(
      Math.min(
        isSoftwareRenderer ? 1 : 2,
        devicePixelRatio,
        Math.max(1, Math.sqrt(295e4 / (n * r))),
      ),
    ),
    renderer.setSize(n, r, false),
    (camera.aspect = o),
    camera.updateProjectionMatrix()),
    d !== lastScene &&
      ((renderer.shadowMap.autoUpdate = !s),
      (renderer.shadowMap.needsUpdate = true),
      s || c || resort || (resort = buildResort(scene)),
      c && !beatWorlds[u] && (beatWorlds[u] = buildBeatWorld(scene, u)),
      (titleScene.visible = s),
      resort && (resort.resort.visible = !s && !c),
      beatWorlds.forEach(({ world: e }, t) => (e.visible = t === u)),
      (canvas.style.background = l
        ? `linear-gradient(#875698,#ffd49e 60%,#f86145)`
        : SKY_GRADIENTS[u + 1]),
      (scene.fog = new Fog(
        u === 2 ? `#383a6b` : l ? `#f69265` : `#fbe0b8`,
        26,
        165,
      )),
      sun.color.set(u === 2 ? `#f28588` : l ? `#ffa77c` : `#fff1cf`),
      skyLight.color.set(u === 2 ? `#799aff` : `#cfebff`),
      skyLight.groundColor.set(u === 2 ? `#615188` : `#ffbf9d`),
      (skyLight.intensity = u === 2 ? 1.38 : 1.55),
      sunDisc.material instanceof MeshBasicMaterial &&
        sunDisc.material.color.set(
          u === 2 ? `#fa5b40` : c ? `#ffac34` : `#f7982c`,
        ),
      (lastScene = d)));
  let f = e.p.sample(a);
  (journalist.pose(f, i, s),
    (journalist.rig.visible = s || (!c && e.shot < 0)));
  let p = 0;
  if (s) {
    let e = Math.max(0, 1.32 - o);
    camera.position.set(
      Math.sin(i * 0.16) * 0.36,
      5.08,
      18.3 + Math.cos(i * 0.17) * 0.6,
    );
    for (let t = 0; t < 2; t++)
      titleVilla.wings[t].position.x = (t === 0 ? -1 : 1) * (14 + e * 2);
    (camera.lookAt(0, 5.15, -7),
      sunDisc.position.set(14.1 * o, o < 0.85 ? 4.12 : 8.75, -88),
      sunDisc.scale.setScalar(Math.min(10.55, o * 8.6)));
    for (let [e, t] of titleVilla.trees.entries())
      ((t.rotation.z = 0.014 * Math.sin(i * 0.73 + e)),
        e % 3 == 0 &&
          (t.position.x = (e < 3 ? -1 : 1) * Math.max(9, o * 8.64)));
    for (let { frond: e, greens: t, d: n } of titleFronds)
      ((e.visible = t.visible = o < 1.09),
        (e.position.x = n * (o * 5.96 + 0.48)),
        (e.rotation.z = 0.021 * Math.sin(i * 0.6 + n)),
        (t.position.x = n * (o * 4.74 + 0.28)));
    ((titleVilla.pool.position.x = Math.sin(i * 0.7) * 0.09),
      journalist.rig.position.set(0, 0, 1.06));
  } else if (c) {
    let t = 1 - Math.exp(-e.elapsed * 0.42);
    if (u === 0) {
      let n =
        -4.5 * Math.exp(-e.elapsed * 0.4) + Math.sin(e.elapsed * 0.42) * 0.24;
      (camera.position.set(n * 0.79, 2.4, Math.max(6.7 / o, 10.6 - t * 4.4)),
        camera.lookAt(n, 1.56 - 0.25 * n, 0));
    } else
      u === 1
        ? (camera.position.set(
            -0.6 + t * 0.6,
            2.41,
            Math.max(6.42 / o, 10 - t * 3),
          ),
          camera.lookAt(0, 1.08, 0))
        : (camera.position.set(-1.25, 1.78, Math.max(2.4 / o, 4.7 - t * 1.72)),
          camera.lookAt(0.19, 1.46, 0));
    (beatWorlds[u].update(e, i),
      sunDisc.position.set(17, 7, -82),
      sunDisc.scale.setScalar(14));
  } else if (resort) {
    if (
      ((p = f.camera / 50 + Math.min(0.54, o * 0.48)),
      camera.position.set(p, 2.42, Math.max(5.42 / o, 9.24)),
      camera.lookAt(p, 1.57, 0),
      l || e.shot === 3)
    ) {
      let t = l ? e.hide * e.hide * (3 - 2 * e.hide) : 0.42;
      ((p = 26.4),
        camera.position.set(
          26.38 - t * 0.36,
          1.8 + t * 0.14,
          Math.max((2.3 + t * 1.35) / o, 2.38 + t * 2.7),
        ),
        camera.lookAt(26.98 - t * 0.68, 1.52, -0.54));
    } else if (e.shot >= 0) {
      let { eye: t, look: n } = e.detail
        ? { eye: [16.28, 5.32, 2.38], look: [16.28, 3.8, -0.52] }
        : HOTSPOTS[e.shot];
      ((p = t[0]), camera.position.fromArray(t));
      let r = new Vector3().fromArray(n);
      (camera.position
        .sub(r)
        .multiplyScalar(
          Math.max(
            e.shot === 2
              ? 1.46 / o
              : e.shot === 0 && !e.detail
                ? 1.39 / o
                : 0.95 / o,
            1.06 - 0.1 * (1 - Math.exp(-e.elapsed * 0.46)),
          ),
        )
        .add(r),
        camera.lookAt(r));
    }
    (journalist.rig.position.set(l ? 25.23 : f.x / 50, 0, 0),
      sunDisc.position.set(21 + p * 0.36, 5, -85),
      sunDisc.scale.setScalar(12));
    let { diva: t, buoy: n, ripples: r, flooded: a } = resort;
    (t.update(i, e.hide),
      (n.position.y = -0.54 + 0.074 * Math.sin(i * 2)),
      (n.rotation.z = 0.1 * Math.sin(i * 2)),
      (r.position.z = 0.095 * Math.sin(i)),
      (a.position.z = 0.085 * Math.cos(i * 2)));
  }
  (sun.position.set(p - 16, 22, 12),
    (sun.target.position.x = p),
    (backdrop.g.position.x = p * 0.64),
    (backdrop.g.position.z = c ? -8 : 0),
    (backdrop.ocean.position.z = Math.sin(i * 0.7) * 0.38),
    updateAtmosphere(i, p, s),
    journalistShadow.position.set(
      journalist.rig.position.x,
      journalist.rig.position.y + 0.02,
      journalist.rig.position.z,
    ),
    (journalistShadow.visible = journalist.rig.visible),
    curtains.style.setProperty(`--width`, e.wipe * 51 + `%`),
    renderer.render(scene, camera));
}
