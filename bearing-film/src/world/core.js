import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";

export const W = 1920, H = 1080, FPS = 30;

const finishMat = new THREE.ShaderMaterial({
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uGrain: { value: 0.035 },
    uVignette: { value: 0.32 },
    uCA: { value: 0.0012 },
    uRes: { value: new THREE.Vector2(W, H) },
    uFade: { value: 0 },
    uFadeColor: { value: new THREE.Color(0, 0, 0) },
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uTime; uniform float uGrain; uniform float uVignette; uniform float uCA;
    uniform vec2 uRes; uniform float uFade; uniform vec3 uFadeColor; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uTime*7.13) * 43758.5453); }
    void main(){
      vec2 d = vUv - 0.5;
      float r2 = dot(d,d);
      vec2 off = d * uCA * (1.0 + r2*4.0);
      vec3 col;
      col.r = texture2D(tDiffuse, vUv + off).r;
      col.g = texture2D(tDiffuse, vUv).g;
      col.b = texture2D(tDiffuse, vUv - off).b;
      float v = smoothstep(0.85, 0.15, length(d*vec2(1.0,1.1)));
      col *= mix(1.0 - uVignette, 1.0, v);
      float g = (h(vUv*uRes) + h(vUv*uRes + 17.0)) * 0.5 - 0.5;
      float lum = dot(col, vec3(0.299,0.587,0.114));
      col += g * uGrain * (0.55 + 0.45*(1.0-lum));
      col = mix(col, uFadeColor, uFade);
      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }`,
  depthTest: false,
  depthWrite: false,
});

const accMat = new THREE.ShaderMaterial({
  uniforms: { tDiffuse: { value: null }, w: { value: 1 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float w; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(tDiffuse, vUv).rgb * w, 1.0); }`,
  depthTest: false,
  depthWrite: false,
  transparent: true,
});

export function createPipeline(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1.0;

  const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, rt);
  composer.renderToScreen = false;
  const dummyScene = new THREE.Scene();
  const dummyCam = new THREE.PerspectiveCamera();
  const renderPass = new RenderPass(dummyScene, dummyCam);
  const bokeh = new BokehPass(dummyScene, dummyCam, { focus: 10, aperture: 0.0005, maxblur: 0.01 });
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.3, 0.5, 0.92);
  const output = new OutputPass();
  composer.addPass(renderPass);
  composer.addPass(bokeh);
  composer.addPass(bloom);
  composer.addPass(output);

  const acc = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
  const accQuad = new FullScreenQuad(accMat);
  const finQuad = new FullScreenQuad(finishMat);

  function setup(scene, camera, post) {
    renderPass.scene = scene;
    renderPass.camera = camera;
    bokeh.scene = scene;
    bokeh.camera = camera;
    const dof = post.dof;
    bokeh.enabled = !!dof;
    if (dof) {
      bokeh.uniforms.focus.value = dof.focus;
      bokeh.uniforms.aperture.value = dof.aperture;
      bokeh.uniforms.maxblur.value = dof.maxblur ?? 0.012;
      bokeh.uniforms.nearClip.value = camera.near;
      bokeh.uniforms.farClip.value = camera.far;
      bokeh.uniforms.aspect.value = camera.aspect;
    }
    bloom.strength = post.bloom ?? 0.25;
    bloom.radius = post.bloomRadius ?? 0.5;
    bloom.threshold = post.bloomThreshold ?? 0.92;
    renderer.toneMappingExposure = post.exposure ?? 1.0;
    renderer.toneMapping = post.toneMapping === "neutral" ? THREE.NeutralToneMapping : THREE.AgXToneMapping;
  }

  // one sub-frame of a (possibly motion-blurred) frame; k of n
  function renderSub(scene, camera, post, k, n) {
    setup(scene, camera, post);
    composer.render();
    accMat.uniforms.tDiffuse.value = composer.readBuffer.texture;
    accMat.uniforms.w.value = 1 / n;
    if (k === 0) {
      accMat.blending = THREE.NoBlending;
    } else {
      accMat.blending = THREE.CustomBlending;
      accMat.blendSrc = THREE.OneFactor;
      accMat.blendDst = THREE.OneFactor;
      accMat.blendEquation = THREE.AddEquation;
    }
    accMat.needsUpdate = true;
    renderer.setRenderTarget(acc);
    // never clear between sub-frames: the first one overwrites (NoBlending), the rest add
    const ac = renderer.autoClear;
    renderer.autoClear = false;
    accQuad.render(renderer);
    renderer.autoClear = ac;
    renderer.setRenderTarget(null);
  }

  function finish(post, frame) {
    finishMat.uniforms.tDiffuse.value = acc.texture;
    finishMat.uniforms.uTime.value = (frame * 0.6180339) % 100;
    finishMat.uniforms.uGrain.value = post.grain ?? 0.035;
    finishMat.uniforms.uVignette.value = post.vignette ?? 0.32;
    finishMat.uniforms.uFade.value = post.fade ?? 0;
    finishMat.uniforms.uFadeColor.value.set(post.fadeColor ?? "#000000");
    const tm = renderer.toneMapping;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.setRenderTarget(null);
    finQuad.render(renderer);
    renderer.toneMapping = tm;
  }

  return { renderer, composer, renderSub, finish };
}
