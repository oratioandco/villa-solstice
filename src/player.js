// Walker: the journalist's walking physics along the resort strip (x in game units, 60 to 3150).

export const Walker = class {
  x = 146;
  vx = 0;
  yaw = 1.48;
  face = 1;
  stride = 0;
  weight = 0;
  camera = this.x;
  tracking = 0;
  rate = 0;
  turnRate = 0;
  before = {
    x: this.x,
    camera: this.camera,
    yaw: this.yaw,
    stride: 0,
    weight: 0,
  };
  sample(e) {
    let t = (t) => this.before[t] + (this[t] - this.before[t]) * e;
    return {
      x: t(`x`),
      camera: t(`camera`),
      yaw: t(`yaw`),
      stride: t(`stride`),
      weight: t(`weight`),
    };
  }
  update(e, t, n) {
    let { x: r, camera: i, yaw: a, stride: o, weight: s } = this;
    ((this.before = { x: r, camera: i, yaw: a, stride: o, weight: s }),
      t && (this.face = Math.sign(t)),
      (this.turnRate +=
        ((this.face * 1.48 - this.yaw) * 16 * 16 - 32 * this.turnRate) * e),
      (this.yaw += this.turnRate * e));
    let c = Math.max(0, Math.sin(this.yaw) * this.face),
      l = t * 103 * c,
      u = t ? 15 : 19;
    ((this.rate += ((l - this.vx) * u * u - 2 * u * this.rate) * e),
      (this.vx += this.rate * e),
      !t && Math.abs(this.vx) < 0.04 && (this.rate = this.vx = 0));
    let d = this.x;
    ((this.x = Math.max(60, Math.min(3150, this.x + this.vx * e))),
      this.x === d && (this.vx = this.rate = 0));
    let f = this.stride;
    ((this.stride += Math.abs(this.x - d) / 43),
      (this.weight +=
        (Math.min(1, Math.abs(this.vx) / 103) - this.weight) *
        (1 - Math.exp(-e * 13))),
      Math.floor(this.stride) > Math.floor(f) && this.weight > 0.42 && n());
    let p = this.x + this.vx * 0.16;
    ((this.tracking += ((p - this.camera) * 49 - 14 * this.tracking) * e),
      (this.camera += this.tracking * e));
  }
};
