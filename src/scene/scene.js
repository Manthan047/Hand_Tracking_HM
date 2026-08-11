import * as THREE from "three";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";

export function createScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x202020);

  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 5;
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight);

  const appElement = document.getElementById("app");
  renderer.domElement.style.position = "fixed";
  renderer.domElement.style.top = "0";
  renderer.domElement.style.left = "0";
  renderer.domElement.style.zIndex = "0";
  (appElement || document.body).appendChild(renderer.domElement);

  const light = new THREE.DirectionalLight(0xffffff, 3);
  light.position.set(2, 3, 4);
  scene.add(light);

  const ambient = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambient);

  const axes = new THREE.AxesHelper(1.6);
  scene.add(axes);

  const grid = new THREE.GridHelper(10, 10, 0x444444, 0x222222);
  grid.position.y = -1.2;
  scene.add(grid);

  scene.fog = new THREE.FogExp2(0x0f1724, 0.02);

  const skyCanvas = document.createElement("canvas");
  skyCanvas.width = 16;
  skyCanvas.height = 256;
  const skyContext = skyCanvas.getContext("2d");
  const skyGradient = skyContext.createLinearGradient(0, 0, 0, skyCanvas.height);
  skyGradient.addColorStop(0, "#071226");
  skyGradient.addColorStop(0.5, "#0f3050");
  skyGradient.addColorStop(1, "#0b1724");
  skyContext.fillStyle = skyGradient;
  skyContext.fillRect(0, 0, skyCanvas.width, skyCanvas.height);
  const skyTexture = new THREE.CanvasTexture(skyCanvas);
  skyTexture.magFilter = THREE.LinearFilter;
  const skyGeometry = new THREE.SphereGeometry(50, 32, 15);
  const skyMaterial = new THREE.MeshBasicMaterial({ map: skyTexture, side: THREE.BackSide });
  const skySphere = new THREE.Mesh(skyGeometry, skyMaterial);
  scene.add(skySphere);

  const starCanvas = document.createElement("canvas");
  starCanvas.width = 64;
  starCanvas.height = 64;
  const starContext = starCanvas.getContext("2d");
  const starGradient = starContext.createRadialGradient(32, 32, 0, 32, 32, 32);
  starGradient.addColorStop(0, "rgba(255,255,255,1)");
  starGradient.addColorStop(0.2, "rgba(255,255,200,0.9)");
  starGradient.addColorStop(0.4, "rgba(200,200,255,0.6)");
  starGradient.addColorStop(1, "rgba(0,0,0,0)");
  starContext.fillStyle = starGradient;
  starContext.fillRect(0, 0, 64, 64);
  const starTexture = new THREE.CanvasTexture(starCanvas);

  const starCount = 2500;
  const starGeometry = new THREE.BufferGeometry();
  const starPositions = new Float32Array(starCount * 3);
  const starSizes = new Float32Array(starCount);

  for (let index = 0; index < starCount; index += 1) {
    const u = Math.random();
    const v = Math.random();
    const theta = 2 * Math.PI * u;
    const phi = Math.acos(2 * v - 1);
    const radius = 40 + Math.random() * 8;
    starPositions[index * 3] = radius * Math.sin(phi) * Math.cos(theta);
    starPositions[index * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    starPositions[index * 3 + 2] = radius * Math.cos(phi);
    starSizes[index] = 0.4 + Math.random() * 1.5;
  }

  starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
  starGeometry.setAttribute("size", new THREE.BufferAttribute(starSizes, 1));

  const starsMaterial = new THREE.PointsMaterial({
    map: starTexture,
    size: 1.2,
    sizeAttenuation: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    color: 0xffffff
  });

  const starField = new THREE.Points(starGeometry, starsMaterial);
  scene.add(starField);

  const tryLocalHdr = "/env.hdr";

  function loadEquirectangularFallback() {
    const envUrl = "https://threejs.org/examples/textures/2294472375_24a3b8ef46_o.jpg";
    const textureLoader = new THREE.TextureLoader();
    textureLoader.setCrossOrigin("anonymous");
    textureLoader.load(envUrl, (texture) => {
      texture.mapping = THREE.EquirectangularReflectionMapping;
      scene.background = texture;
      const pmrem = new THREE.PMREMGenerator(renderer);
      pmrem.compileEquirectangularShader();
      const envMap = pmrem.fromEquirectangular(texture).texture;
      scene.environment = envMap;
      pmrem.dispose();
    });
  }

  try {
    const rgbeLoader = new RGBELoader();
    rgbeLoader.setDataType(THREE.UnsignedByteType);
    rgbeLoader.load(
      tryLocalHdr,
      (hdrTexture) => {
        const pmrem = new THREE.PMREMGenerator(renderer);
        const envMap = pmrem.fromEquirectangular(hdrTexture).texture;
        scene.environment = envMap;
        scene.background = hdrTexture;
        pmrem.dispose();
      },
      undefined,
      () => {
        loadEquirectangularFallback();
      }
    );
  } catch (error) {
    loadEquirectangularFallback();
  }

  const object = new THREE.Mesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshStandardMaterial({ color: 0x00aaff })
  );
  scene.add(object);

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  function animate() {
    window.requestAnimationFrame(animate);
    skySphere.rotation.y += 0.0006;
    starField.rotation.y += 0.00045;
    renderer.render(scene, camera);
  }

  return { scene, camera, renderer, object, animate };
}

const sceneController = createScene();

export const { scene, camera, renderer, object, animate } = sceneController;
