// Shared materials: animated water, soft blob shadows.

import {
  CanvasTexture,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  Vector2,
} from "three";
import { PI, mesh } from "./primitives.js";

export const secondsUniform = { value: 0 };

export function waterMaterial(e, t, n) {
  let r = new MeshLambertMaterial({ color: e });
  return (
    (r.onBeforeCompile = (e) => {
      ((e.uniforms.seconds = secondsUniform),
        (e.uniforms.span = { value: new Vector2(t, n) }),
        (e.vertexShader =
          `varying vec2 tile;
` +
          e.vertexShader.replace(
            `#include <begin_vertex>`,
            `#include <begin_vertex>
 tile=uv;`,
          )),
        (e.fragmentShader =
          `varying vec2 tile; uniform float seconds; uniform vec2 span;
` + e.fragmentShader),
        (e.fragmentShader = e.fragmentShader.replace(
          `#include <color_fragment>`,
          `
 #include <color_fragment>
 vec2 v=tile*span;
 float t=seconds*.65;
 float q=sin(4.0*v.x+t)+sin(2.5*v.y-t*.7);
 float wave=sin(v.y*14.0+q+sin(v.x*6.0-t))+sin(v.x*5.0-v.y*8.0+q*2.0+t);
 float lace=pow(1.0-abs(sin(v.y*4.0+q+wave*.48+t)),5.0);
 float streak=smoothstep(1.45,2.,wave);
 float side=min(tile.x,1.0-tile.x);
 float edge=1.0-smoothstep(0.,.26,side+.02*wave);
 float deep=span.x>100.?1.:0.;
 vec3 lit=mix(diffuseColor.rgb,vec3(.2,.8,.8),.25+.17*q);
 lit*=1.0-.33*edge;
 lit+=vec3(.52,.86,.84)*(.18*lace+.38*streak);
 lit+=vec3(.35,.29,.12)*edge*smoothstep(-.6,.6,sin(v.x*2.8+wave*.6));
 diffuseColor.rgb=mix(lit,diffuseColor.rgb*(.96+.06*q)+vec3(.65,.59,.42)*streak,deep);
 `,
        )));
    }),
    r
  );
}

const blobShadowCanvas = document.createElement(`canvas`);

blobShadowCanvas.width = blobShadowCanvas.height = 96;

const blobShadowContext = blobShadowCanvas.getContext(`2d`);

const blobShadowGradient = blobShadowContext.createRadialGradient(
  48,
  48,
  1,
  48,
  48,
  48,
);

(blobShadowGradient.addColorStop(0, `rgba(63,31,43,.63)`),
  blobShadowGradient.addColorStop(0.45, `rgba(66,33,49,.31)`),
  blobShadowGradient.addColorStop(1, `rgba(61,50,59,0)`),
  (blobShadowContext.fillStyle = blobShadowGradient),
  blobShadowContext.fillRect(0, 0, 96, 96));

const blobShadowTexture = new CanvasTexture(blobShadowCanvas);

blobShadowTexture.colorSpace = SRGBColorSpace;

const unitPlane = new PlaneGeometry(1, 1);

const blobShadowMaterial = new MeshBasicMaterial({
  map: blobShadowTexture,
  transparent: true,
  depthWrite: false,
});

export function blobShadow(e, t, n, r, i, a = i) {
  let o = mesh(e, unitPlane, blobShadowMaterial, t, n + 0.015, r);
  return (
    (o.rotation.x = -PI / 2),
    o.scale.set(i, a, 1),
    (o.castShadow = false),
    o
  );
}
