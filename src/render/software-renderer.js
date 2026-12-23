// Software canvas renderer used with ?compat or when WebGL is software-only (headless Chrome, no GPU).

import {
  Color,
  DirectionalLight,
  Frustum,
  Matrix3,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  Vector3,
} from "three";

export const SoftwareRenderer = class {
  canvas;
  shadowMap = {
    enabled: false,
    type: 0,
    needsUpdate: false,
    autoUpdate: false,
  };
  ctx;
  frame;
  pixels;
  depth;
  x = new Float32Array();
  y = new Float32Array();
  z = new Float32Array();
  shades = new WeakMap();
  textures = new WeakMap();
  constructor(e) {
    ((this.canvas = e), (this.ctx = e.getContext(`2d`)));
  }
  setPixelRatio(e) {}
  setSize(e, t, n) {
    let r = Math.min(1, Math.sqrt(53e4 / (e * t))),
      i = (this.canvas.width = Math.round(e * r)),
      a = (this.canvas.height = Math.round(t * r));
    ((this.frame = this.ctx.createImageData(i, a)),
      (this.depth = new Float32Array(i * a)),
      (this.pixels = new Uint32Array(this.frame.data.buffer)));
  }
  render(e, t) {
    let { width: n, height: r } = this.frame,
      { depth: i, pixels: a } = this;
    (i.fill(0), a.fill(0), e.updateMatrixWorld(), t.updateMatrixWorld());
    let o = new Matrix4().multiplyMatrices(
        t.projectionMatrix,
        t.matrixWorldInverse,
      ),
      s = new Frustum().setFromProjectionMatrix(o),
      c = e.fog?.color.clone().convertLinearToSRGB() ?? new Color(`white`),
      l = e.children.find((e) => e instanceof DirectionalLight),
      u = new Matrix4(),
      d = new Matrix3(),
      f = new Vector3(),
      p = new Color(),
      m = [];
    (e.traverseVisible((e) => {
      e instanceof Mesh &&
        (!e.frustumCulled || s.intersectsObject(e)) &&
        m.push(e);
    }),
      m.sort(
        (e, t) =>
          Number(e.material.transparent) - Number(t.material.transparent),
      ));
    for (let e of m) {
      let t = e.geometry,
        s = e.material;
      if (s.opacity < 0.2) continue;
      let m = t.attributes.position,
        h = m.array,
        g = m.count;
      if (!g) continue;
      this.x.length < g &&
        ((this.x = new Float32Array(g)),
        (this.y = new Float32Array(g)),
        (this.z = new Float32Array(g)));
      let { x: _, y: v, z: y } = this,
        b = u.multiplyMatrices(o, e.matrixWorld).elements;
      for (let e = 0, t = 0; e < g; e++, t += 3) {
        let i = h[t],
          a = h[t + 1],
          o = h[t + 2],
          s = 1 / (b[3] * i + b[7] * a + b[11] * o + b[15]);
        ((y[e] = s),
          (_[e] = n * 0.5 * (1 + s * (b[0] * i + b[4] * a + b[8] * o + b[12]))),
          (v[e] =
            r * 0.5 * (1 - s * (b[1] * i + b[5] * a + b[9] * o + b[13]))));
      }
      (d.getNormalMatrix(e.matrixWorld).transpose(),
        f.set(-0.54, 0.73, 0.41).applyMatrix3(d).normalize());
      let x = t.index?.array,
        S = t.attributes,
        C = S.color?.array,
        w = S.normal?.array,
        T = Math.min(x?.length ?? g, t.drawRange.count),
        E = s.map?.image,
        D;
      E &&
        ((D = this.textures.get(E)) ||
          ((D = new Uint32Array(
            E.getContext(`2d`).getImageData(0, 0, E.width, E.height).data
              .buffer,
          )),
          this.textures.set(E, D)));
      let O = s instanceof MeshBasicMaterial,
        k;
      if (C && g > 500) {
        let t = [f.x, f.y, f.z, l.color.getHex(), c.getHex()].join(),
          n = this.shades.get(e);
        n?.key === t
          ? (k = n.values)
          : ((k = new Uint32Array(T / 3)),
            this.shades.set(e, { key: t, values: k }));
      }
      for (let e = 0; e < T; e += 3) {
        let t = x ? x[e] : e,
          o = x ? x[e + 1] : e + 1,
          u = x ? x[e + 2] : e + 2,
          d = y[t],
          m = y[o],
          h = y[u];
        if (d <= 0 || m <= 0 || h <= 0) continue;
        let g = _[t],
          b = v[t],
          T = _[o],
          A = v[o],
          ee = _[u],
          j = v[u],
          M = Math.max(0, Math.ceil(Math.min(g, T, ee))),
          N = Math.min(n - 1, Math.floor(Math.max(g, T, ee)));
        if (N < M) continue;
        let te = Math.max(0, Math.ceil(Math.min(b, A, j))),
          P = Math.min(r - 1, Math.floor(Math.max(b, A, j)));
        if (P < te) continue;
        let ne = T - g,
          F = A - b,
          re = ee - g,
          ie = j - b,
          ae = ne * ie - F * re;
        if (Math.abs(ae) < 0.05) continue;
        let I = ie / ae,
          oe = -F / ae,
          L = -re / ae,
          se = ne / ae,
          ce = k?.[e / 3] ?? 0;
        if (!ce) {
          let n = t * 3,
            r =
              O || !w
                ? 1
                : 0.56 +
                  0.8 *
                    Math.max(0, w[n] * f.x + w[n + 1] * f.y + w[n + 2] * f.z),
            i = s.fog
              ? Math.min(0.88, Math.max(0, (3 / (d + m + h) - 24) / 104))
              : 0;
          (C ? p.fromArray(C, n) : p.copy(s.color),
            O || p.multiply(l.color),
            p.multiplyScalar(r).convertLinearToSRGB().lerp(c, i),
            (ce =
              0xff000000 |
              (Math.min(255, p.b * 255) << 16) |
              (Math.min(255, p.g * 255) << 8) |
              Math.min(255, p.r * 255)),
            k && (k[e / 3] = ce));
        }
        if (!D && N - M > 10) {
          let e = ne / F,
            t = re / ie,
            r = (ee - T) / (j - A),
            o = I * (m - d) + oe * (h - d),
            s = L * (m - d) + se * (h - d);
          for (let c = te; c <= P; c++) {
            let l = 1 / 0,
              u = -1 / 0;
            if (
              (F && (c - b) * (c - A) <= 0 && (l = u = g + (c - b) * e),
              ie && (c - b) * (c - j) <= 0)
            ) {
              let e = g + (c - b) * t;
              ((l = Math.min(l, e)), (u = Math.max(u, e)));
            }
            if (j !== A && (c - A) * (c - j) <= 0) {
              let e = T + (c - A) * r;
              ((l = Math.min(l, e)), (u = Math.max(u, e)));
            }
            let f = Math.max(M, Math.ceil(l - 1e-4)),
              p = Math.min(N, Math.floor(u + 1e-4)),
              m = d + (f - g) * o + (c - b) * s;
            for (let e = c * n + f, t = c * n + p; e <= t; e++, m += o)
              m >= i[e] && ((i[e] = m), (a[e] = ce));
          }
        } else
          for (let e = te; e <= P; e++) {
            let r = (M - g) * I + (e - b) * L,
              s = (M - g) * oe + (e - b) * se;
            for (let c = M, l = e * n + c; c <= N; c++, l++, r += I, s += oe) {
              if (r < -1e-5 || s < -1e-5 || r + s > 1.00001) continue;
              let e = d + (m - d) * r + (h - d) * s;
              if (!(e < i[l])) {
                if (D && E) {
                  let n = S.uv.array,
                    i = (1 - r - s) * d,
                    c = r * m,
                    f = s * h,
                    p = Math.min(
                      E.width - 1,
                      Math.max(
                        0,
                        ((E.width *
                          (i * n[t * 2] + c * n[o * 2] + f * n[u * 2])) /
                          e) |
                          0,
                      ),
                    ),
                    g = Math.min(
                      E.height - 1,
                      Math.max(
                        0,
                        (E.height *
                          (1 -
                            (i * n[t * 2 + 1] +
                              c * n[o * 2 + 1] +
                              f * n[u * 2 + 1]) /
                              e)) |
                          0,
                      ),
                    ),
                    _ = D[g * E.width + p],
                    v = _ >>> 24;
                  if (v < 255) {
                    let e = a[l],
                      t = 255 - v;
                    a[l] =
                      0xff000000 |
                      (((_ & 255) * v + (e & 255) * t) >> 8) |
                      (((((_ >> 8) & 255) * v + ((e >> 8) & 255) * t) >> 8) <<
                        8) |
                      (((((_ >> 16) & 255) * v + ((e >> 16) & 255) * t) >> 8) <<
                        16);
                    continue;
                  }
                  a[l] = _;
                } else a[l] = ce;
                i[l] = e;
              }
            }
          }
      }
    }
    this.ctx.putImageData(this.frame, 0, 0);
  }
};
