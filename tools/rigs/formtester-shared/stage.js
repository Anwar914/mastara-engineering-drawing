// Studio for the form tester: pale paper set, soft key light with shadows, a room environment for the metals,
// GTAO for contact shadows. frame(state, cam) poses the rig and draws one frame.
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {buildRig} from './rig.js';

export const COL = {bg: '#eef0ee'};

export function createStage({canvas}) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  renderer.localClippingEnabled = true;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(COL.bg);
  scene.fog = new THREE.Fog(COL.bg, 3, 7);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(26, 16 / 9, 0.01, 30);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xd8d2c8, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(-0.9, 1.8, 1.1);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = key.shadow.camera.bottom = -0.6;
  key.shadow.camera.right = key.shadow.camera.top = 0.6;
  key.shadow.radius = 6;
  key.shadow.blurSamples = 12;
  key.shadow.bias = -0.0004;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xffffff, 0.6);
  fill.position.set(1.2, 0.8, -0.6);
  scene.add(fill);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({opacity: 0.16, polygonOffset: true, polygonOffsetFactor: -1}));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const rig = buildRig(env);
  scene.add(rig.root);

  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, {type: THREE.HalfFloatType, samples: 4}));
  composer.addPass(new RenderPass(scene, camera));
  const gtao = new GTAOPass(scene, camera, 4, 4);
  gtao.blendIntensity = 0.7;
  gtao.updateGtaoMaterial({radius: 0.03, distanceExponent: 1.4, thickness: 0.5, scale: 1, samples: 16, distanceFallOff: 1, screenSpaceRadius: false});
  gtao.normalMaterial.clippingPlanes = [rig.clipPlane];
  composer.addPass(gtao);
  composer.addPass(new OutputPass());

  const V = new THREE.Vector3();
  let W = 1600, H = 900;
  return {
    renderer, scene, camera, composer, rig, gtao,
    resize(w, h, pr) {
      W = w; H = h;
      renderer.setPixelRatio(pr);
      renderer.setSize(w, h, false);
      composer.setPixelRatio(pr);
      composer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    setQuality({ao = true, shadow = 2048} = {}) {
      gtao.enabled = ao;
      if (key.shadow.mapSize.x !== shadow) { key.shadow.mapSize.set(shadow, shadow); key.shadow.map?.dispose(); key.shadow.map = null; }
    },
    /** cam: {tx, ty, tz, az, el (rad), d (m), sx, sy (screen shift px)} */
    frame(st, cam) {
      rig.update(st);
      const {tx, ty, tz, az, el, d} = cam;
      camera.position.set(tx + d * Math.cos(el) * Math.sin(az), ty + d * Math.sin(el), tz + d * Math.cos(el) * Math.cos(az));
      camera.lookAt(tx, ty, tz);
      camera.setViewOffset(W, H, -(cam.sx ?? 0), -(cam.sy ?? 0), W, H);
      composer.render();
    },
    /** world point → console pixel (1600 x 900) */
    project(x, y, z) {
      V.set(x, y, z).project(camera);
      if (V.z > 1) return null;
      return [(V.x * 0.5 + 0.5) * W, (-V.y * 0.5 + 0.5) * H];
    },
  };
}
