import * as THREE from "three";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";

export const scene = new THREE.Scene();
scene.background = new THREE.Color(0x202020);

export const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);

camera.position.z = 5;
camera.lookAt(0, 0, 0);

export const renderer = new THREE.WebGLRenderer({
  antialias: true
});
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
// Prefer app container if present so layout is predictable
const appEl = document.getElementById("app");
renderer.domElement.style.position = "fixed";
renderer.domElement.style.top = "0";
renderer.domElement.style.left = "0";
renderer.domElement.style.zIndex = "0";
(appEl || document.body).appendChild(renderer.domElement);

const light = new THREE.DirectionalLight(0xffffff, 3);
light.position.set(2, 3, 4);
scene.add(light);

// add ambient light so objects are visible from all angles
const ambient = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambient);

// visible helpers for debugging the scene
const axes = new THREE.AxesHelper(1.6);
scene.add(axes);

const grid = new THREE.GridHelper(10, 10, 0x444444, 0x222222);
grid.position.y = -1.2;
scene.add(grid);

// subtle atmospheric fog and a sky-sphere with a vertical gradient
scene.fog = new THREE.FogExp2(0x0f1724, 0.02);

const skyCanvas = document.createElement('canvas');
skyCanvas.width = 16;
skyCanvas.height = 256;
const skyCtx = skyCanvas.getContext('2d');
const skyGrad = skyCtx.createLinearGradient(0, 0, 0, skyCanvas.height);
skyGrad.addColorStop(0, '#071226');
skyGrad.addColorStop(0.5, '#0f3050');
skyGrad.addColorStop(1, '#0b1724');
skyCtx.fillStyle = skyGrad;
skyCtx.fillRect(0, 0, skyCanvas.width, skyCanvas.height);
const skyTexture = new THREE.CanvasTexture(skyCanvas);
skyTexture.magFilter = THREE.LinearFilter;
const skyGeo = new THREE.SphereGeometry(50, 32, 15);
const skyMat = new THREE.MeshBasicMaterial({ map: skyTexture, side: THREE.BackSide });
const skySphere = new THREE.Mesh(skyGeo, skyMat);
scene.add(skySphere);

// create a small star sprite texture for points
const starCanvas = document.createElement('canvas');
starCanvas.width = 64;
starCanvas.height = 64;
const sc = starCanvas.getContext('2d');
const grad = sc.createRadialGradient(32, 32, 0, 32, 32, 32);
grad.addColorStop(0, 'rgba(255,255,255,1)');
grad.addColorStop(0.2, 'rgba(255,255,200,0.9)');
grad.addColorStop(0.4, 'rgba(200,200,255,0.6)');
grad.addColorStop(1, 'rgba(0,0,0,0)');
sc.fillStyle = grad;
sc.fillRect(0, 0, 64, 64);
const starTexture = new THREE.CanvasTexture(starCanvas);

// starfield points
const starCount = 2500;
const starsGeo = new THREE.BufferGeometry();
const positions = new Float32Array(starCount * 3);
const sizes = new Float32Array(starCount);
for (let i = 0; i < starCount; i++) {
  // distribute on a sphere shell with some radius jitter
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  const r = 40 + Math.random() * 8;
  const x = r * Math.sin(phi) * Math.cos(theta);
  const y = r * Math.sin(phi) * Math.sin(theta);
  const z = r * Math.cos(phi);
  positions[i * 3] = x;
  positions[i * 3 + 1] = y;
  positions[i * 3 + 2] = z;
  sizes[i] = 0.4 + Math.random() * 1.5;
}
starsGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
starsGeo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

const starsMat = new THREE.PointsMaterial({
  map: starTexture,
  size: 1.2,
  sizeAttenuation: true,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  color: 0xffffff
});

const starField = new THREE.Points(starsGeo, starsMat);
scene.add(starField);

// Try loading a local HDRI at /env.hdr for best quality; fall back to an equirectangular JPG
const tryLocalHDR = '/env.hdr';

function loadEquirectangularFallback() {
  const envUrl = 'https://threejs.org/examples/textures/2294472375_24a3b8ef46_o.jpg';
  const texLoader = new THREE.TextureLoader();
  texLoader.setCrossOrigin('anonymous');
  texLoader.load(envUrl, (tex) => {
    tex.mapping = THREE.EquirectangularReflectionMapping;
    scene.background = tex;
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envMap = pmrem.fromEquirectangular(tex).texture;
    scene.environment = envMap;
    pmrem.dispose();
  });
}

try {
  const rgbe = new RGBELoader();
  rgbe.setDataType(THREE.UnsignedByteType);
  rgbe.load(tryLocalHDR, (hdrTex) => {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envMap = pmrem.fromEquirectangular(hdrTex).texture;
    scene.environment = envMap;
    scene.background = hdrTex;
    pmrem.dispose();
  }, undefined, (err) => {
    // local file not found or failed — fall back
    loadEquirectangularFallback();
  });
} catch (e) {
  loadEquirectangularFallback();
}

export const object = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.MeshStandardMaterial({ color: 0x00aaff })
);

scene.add(object);

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

export function animate() {
  requestAnimationFrame(animate);
  // subtle rotation for sky and stars to create a sense of moving space
  if (typeof skySphere !== 'undefined') skySphere.rotation.y += 0.0006;
  if (typeof starField !== 'undefined') starField.rotation.y += 0.00045;
  renderer.render(scene, camera);
}
