import * as THREE from "three";

/**
 * Surface effects drawn by the car's own paint shader, all driven by scroll:
 * dust, foam, rinse, wet paint, water drops (stage 3),
 * polishing swirls, ceramic water beads and paint protection film (stage 4).
 *
 * The same uniform objects are shared by every material that uses the effects,
 * so one update per frame drives the whole car.
 */
export const fxUniforms = {
  uTime: { value: 0 },
  uDust: { value: 0 },
  uFoamOn: { value: 0 },
  uFoamFront: { value: 3 },
  uRinseLine: { value: -3 },
  uWet: { value: 0 },
  uDrops: { value: 0 },
  uSwirl: { value: 0 },
  uSwirlClear: { value: 0 },
  uBeads: { value: 0 },
  uBeadRun: { value: 0 },
  uFilm: { value: 0 },
  uFilmLine: { value: 3 },
  // Service picker highlights (0..1 each)
  uHiBody: { value: 0 },
  uHiFront: { value: 0 },
  uHiEdges: { value: 0 },
  uHiUnder: { value: 0 },
  uHiEngine: { value: 0 },
  // Regions of the current car model (set from src/config/car.ts)
  uFrontZ: { value: 0.75 },
  uDoorFrontZ: { value: 1.1 },
  uDoorRearZ: { value: -0.55 },
  uDoorMinX: { value: 0.85 },
  uHandleZ: { value: -0.48 },
  uUnderY: { value: 0.3 },
  uBonnetZ: { value: 1.1 },
};

export type FxUniforms = typeof fxUniforms;

const noise = /* glsl */ `
  // 3D simplex noise, Ashima Arts / Stefan Gustavson (MIT).
  vec3 fx_mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
  vec4 fx_mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
  vec4 fx_perm(vec4 x){return fx_mod289(((x*34.0)+10.0)*x);}
  vec4 fx_tis(vec4 r){return 1.79284291400159-0.85373472095314*r;}
  float fx_snoise(vec3 v){
    const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
    vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
    vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
    vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
    i=fx_mod289(i);
    vec4 p=fx_perm(fx_perm(fx_perm(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
    float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
    vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
    vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
    vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
    vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
    vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
    vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
    vec4 norm=fx_tis(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
    p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
    vec4 m=max(0.5-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
    return 105.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
  }
  float fx_fbm(vec3 p){ float a=0.5, s=0.0; for(int i=0;i<4;i++){ s+=a*fx_snoise(p); p*=2.03; a*=0.5; } return s; }
  vec2 fx_hash2(vec2 p){ p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))); return fract(sin(p)*43758.5453); }
  float fx_hash1(float n){ return fract(sin(n*91.345)*47453.5453); }
  // Nearest cell point: x = distance, y = random value of that cell, zw = offset to it
  vec4 fx_cells(vec2 p){
    vec2 i=floor(p), f=fract(p); float d=8.0; float r=0.0; vec2 off=vec2(0.0);
    for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){
      vec2 g=vec2(float(x),float(y)); vec2 o=fx_hash2(i+g); vec2 v=g+o-f; float dd=dot(v,v);
      if(dd<d){ d=dd; r=fx_hash1(dot(i+g,vec2(7.0,113.0))); off=v; }
    }
    return vec4(sqrt(d), r, off);
  }
  // Pick a flat projection by the dominant normal axis (cheap triplanar)
  vec2 fx_uv(vec3 p, vec3 n){ vec3 a=abs(n); if(a.y>a.x && a.y>a.z) return p.xz; if(a.x>a.z) return p.zy; return p.xy; }
  // Bump a normal by a height field, using screen-space derivatives
  vec3 fx_bump(vec3 n, float h, float k){
    vec3 dpdx=dFdx(-vViewPosition), dpdy=dFdy(-vViewPosition);
    float hx=dFdx(h), hy=dFdy(h);
    vec3 r1=cross(dpdy,n), r2=cross(n,dpdx);
    float det=dot(dpdx,r1);
    vec3 g=sign(det)*(hx*r1+hy*r2);
    return normalize(abs(det)*n - k*g);
  }
`;

const uniformsGlsl = Object.keys(fxUniforms)
  .map((k) => `uniform float ${k};`)
  .join("\n");

const masks = /* glsl */ `
  vec3 fxP = vCarPos;
  vec3 fxN = normalize(vCarNormal);
  bool fxVertical = abs(fxN.y) < 0.55;
  vec2 fxUV = fx_uv(fxP, fxN);
  float fxNz = fx_fbm(fxP * 2.2);

  // Foam covers the car from the front (+Z) to the back
  float fxEdge = uFoamFront + fxNz * 0.25;
  float fxFoamCov = uFoamOn * smoothstep(fxEdge - 0.12, fxEdge + 0.12, fxP.z);
  // Rinse clears it from the back to the front, slanted from the top down
  float fxREdge = uRinseLine + fxNz * 0.18 - (fxP.y - 0.6) * 0.45;
  float fxRinsed = smoothstep(fxREdge + 0.09, fxREdge - 0.09, fxP.z);
  float fxFoam = fxFoamCov * (1.0 - fxRinsed);

  // Road dust: heavier low down and on top surfaces, broken up by noise
  // Fine, even film with gentle variation: heavier low down and on top surfaces
  float fxLow = 1.0 - smoothstep(0.1, 0.95, fxP.y);
  float fxDustBase = clamp(0.42 + fx_fbm(fxP * 1.1 + 3.0) * 0.18 + fx_snoise(fxP * 40.0) * 0.08
      + fxLow * 0.38 + (fxN.y > 0.6 ? 0.14 : 0.0), 0.0, 1.0);
  float fxDust = uDust * fxDustBase * (1.0 - fxFoamCov) * (1.0 - fxRinsed) * 0.85;
  float fxWet = uWet * fxRinsed;

  // Foam bubbles
  vec4 fxBub = fx_cells(fxUV * 38.0);
  float fxBubble = 1.0 - smoothstep(0.0, 0.55, fxBub.x);

  // Water drops: on vertical panels each column slides down at its own speed
  vec2 fxDuv = fxUV * 16.0;
  float fxCol = floor(fxDuv.x);
  if (fxVertical) fxDuv.y += uTime * (0.06 + 0.22 * fx_hash1(fxCol));
  vec4 fxDc = fx_cells(fxDuv);
  float fxDropSize = 0.12 + 0.2 * fxDc.y;
  float fxDrop = (fxDc.y > 0.62 ? 1.0 : 0.0) * (1.0 - smoothstep(fxDropSize * 0.6, fxDropSize, fxDc.x)) * (1.0 - fxDc.x / fxDropSize * 0.5);
  fxDrop *= uDrops;

  // Ceramic water beads: round, tighter, slowly running off vertical panels.
  // Shaded rather than bumped, so they stay round at any screen size:
  // the reflection is softer inside each bead, with a bright glint on top and a lighter rim below.
  vec2 fxBuv = fxUV * 14.0;
  if (fxVertical) fxBuv.y -= uBeadRun * (0.6 + 1.6 * fx_hash1(floor(fxBuv.x)));
  vec4 fxBc = fx_cells(fxBuv);
  float fxBeadSize = 0.14 + 0.16 * fxBc.y;
  float fxBead = (fxBc.y > 0.45 ? 1.0 : 0.0) * (1.0 - smoothstep(fxBeadSize * 0.8, fxBeadSize, fxBc.x)) * uBeads;
  float fxBeadGlint = fxBead * (1.0 - smoothstep(fxBeadSize * 0.12, fxBeadSize * 0.4, length(fxBc.zw - vec2(0.3, -0.3) * fxBeadSize)));
  float fxBeadRim = fxBead * smoothstep(fxBeadSize * 0.45, fxBeadSize * 0.85, fxBc.x) * smoothstep(0.0, fxBeadSize * 0.5, fxBc.w);

  // Polishing swirls: fine circular scratches around random centres
  vec4 fxSc = fx_cells(fxUV * 1.6);
  float fxRing = abs(fract(fxSc.x * 55.0 + fx_snoise(vec3(fxUV * 22.0, 1.0)) * 0.5) - 0.5);
  float fxSwirlMask = smoothstep(0.42, 0.5, fxRing) * smoothstep(0.1, 0.6, fx_snoise(vec3(fxUV * 6.0, 4.0)) * 0.5 + 0.5);
  // Polishing clears the swirls from front to back
  float fxSwirlLeft = smoothstep(uSwirlClear - 0.15, uSwirlClear + 0.15, -fxP.z * 0.25 + 0.5 + fxNz * 0.05);
  float fxSwirl = uSwirl * fxSwirlMask * fxSwirlLeft;

  // Paint protection film over the front: covered where z is ahead of the film line
  float fxFilmCov = uFilm * smoothstep(uFilmLine - 0.01, uFilmLine + 0.01, fxP.z);
  float fxFilmEdge = uFilm * (1.0 - smoothstep(0.0, 0.025, abs(fxP.z - uFilmLine))) * step(uFilmLine, 2.6);

  // Service picker highlight areas
  float fxSideX = smoothstep(uDoorMinX - 0.05, uDoorMinX + 0.05, abs(fxP.x));
  float fxDoorY = smoothstep(0.22, 0.3, fxP.y) * (1.0 - smoothstep(1.02, 1.1, fxP.y));
  float fxEdgeBand = max(1.0 - smoothstep(0.02, 0.07, abs(fxP.z - uDoorFrontZ)), 1.0 - smoothstep(0.02, 0.07, abs(fxP.z - uDoorRearZ)));
  float fxHandle = (1.0 - smoothstep(0.05, 0.12, abs(fxP.z - uHandleZ))) * smoothstep(0.88, 0.94, fxP.y) * (1.0 - smoothstep(1.1, 1.14, fxP.y));
  float fxHi = max(max(uHiBody,
                   uHiFront * smoothstep(uFrontZ - 0.08, uFrontZ + 0.08, fxP.z)),
               max(max(uHiEdges * fxSideX * max(fxDoorY * fxEdgeBand, fxHandle),
                       uHiUnder * (1.0 - smoothstep(uUnderY - 0.06, uUnderY + 0.06, fxP.y))),
                   uHiEngine * smoothstep(uBonnetZ - 0.08, uBonnetZ + 0.08, fxP.z) * smoothstep(0.62, 0.72, fxP.y)));
`;

export type FxOptions = { glass?: boolean };

/** Adds the effects to a MeshPhysicalMaterial. */
export function addPaintFx(material: THREE.MeshPhysicalMaterial, opts: FxOptions = {}) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, fxUniforms);

    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 vCarPos;\nvarying vec3 vCarNormal;",
      )
      .replace(
        "#include <project_vertex>",
        `#include <project_vertex>
        vec4 fxWorld = modelMatrix * vec4(transformed, 1.0);
        vCarNormal = normalize(mat3(modelMatrix) * objectNormal);
        // The reflection under the floor is a mirrored copy: use the same pattern
        if (fxWorld.y < 0.0) vCarNormal.y = -vCarNormal.y;
        vCarPos = vec3(fxWorld.x, abs(fxWorld.y), fxWorld.z);`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vCarPos;\nvarying vec3 vCarNormal;\n${uniformsGlsl}\n${noise}`)
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        ${masks}
        vec3 fxDustCol = mix(vec3(0.15, 0.115, 0.075), vec3(0.24, 0.19, 0.13), fx_fbm(fxP * 6.0) * 0.5 + 0.5);
        vec3 fxFoamCol = vec3(0.62, 0.635, 0.625) * (0.78 + 0.22 * fxBubble) * (0.92 + 0.08 * fxNz);
        diffuseColor.rgb = mix(diffuseColor.rgb, fxDustCol, fxDust);
        diffuseColor.rgb = mix(diffuseColor.rgb, fxFoamCol, fxFoam);
        diffuseColor.rgb *= mix(1.0, 0.75, fxWet);
        ${opts.glass ? "diffuseColor.a = mix(diffuseColor.a, 1.0, max(fxFoam, fxDust * 0.7));" : ""}`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.95, fxDust);
        roughnessFactor = mix(roughnessFactor, 0.9, fxFoam);
        roughnessFactor = mix(roughnessFactor, 0.15, fxWet * (1.0 - fxFoam));`,
      )
      .replace(
        "#include <clearcoat_normal_fragment_maps>",
        `#include <clearcoat_normal_fragment_maps>
        float fxH = fxBubble * fxFoam * 0.6 + fxDrop * fxDrop;
        normal = fx_bump(normal, fxH, 0.0025);
        clearcoatNormal = fx_bump(clearcoatNormal, fxDrop * fxDrop + fxSwirl * 0.08, 0.0016);`,
      )
      .replace(
        "#include <lights_physical_fragment>",
        `#include <lights_physical_fragment>
        material.clearcoat *= (1.0 - max(fxFoam, fxDust)) * (1.0 - 0.35 * fxBead);
        material.clearcoatRoughness = mix(material.clearcoatRoughness, 0.3, fxSwirl);
        material.clearcoatRoughness = mix(material.clearcoatRoughness, 0.012, fxFilmCov);`,
      )
      .replace(
        "#include <opaque_fragment>",
        `outgoingLight += vec3(0.55, 0.58, 0.56) * fxFilmEdge;
        outgoingLight += vec3(1.0, 1.02, 1.01) * fxBeadGlint + vec3(0.12, 0.125, 0.122) * fxBeadRim;
        // Soft green: the brand green #1E9E5A in linear light
        // mostly along the edges of the shape, so the car stays black and readable
        float fxRim = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 2.5);
        outgoingLight += vec3(0.013, 0.34, 0.1) * (0.006 + 0.13 * fxRim) * fxHi;
        #include <opaque_fragment>`,
      );
  };
  // Same program for every material that uses the effects
  material.customProgramCacheKey = () => `paintfx-${opts.glass ? "glass" : "paint"}`;
  material.needsUpdate = true;
}
