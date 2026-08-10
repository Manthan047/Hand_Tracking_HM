import * as THREE from "three";
import "./style.css";
import { scene, camera, renderer, object, animate } from "./scene.js";
import { handLandmarker } from "./handTracking.js";

const video = document.createElement("video");
const status = document.createElement("div");

video.autoplay = true;
video.playsInline = true;
video.style.position = "fixed";
video.style.right = "20px";
video.style.bottom = "20px";
video.style.width = "220px";
video.style.border = "2px solid rgba(255,255,255,0.65)";
video.style.borderRadius = "14px";
video.style.zIndex = "10";

document.body.appendChild(video);

status.id = "status";
status.textContent = "Initializing camera...";
status.style.position = "fixed";
status.style.left = "20px";
status.style.bottom = "20px";
status.style.padding = "12px 16px";
status.style.background = "rgba(0,0,0,0.65)";
status.style.color = "#fff";
status.style.borderRadius = "12px";
status.style.fontFamily = "system-ui, sans-serif";
status.style.zIndex = "11";

document.body.appendChild(status);

// create a polished UI overlay with brief instructions
const ui = document.createElement('div');
ui.className = 'ui-overlay';
ui.innerHTML = `
  <div class="panel">
    <h1>Gesture 3D</h1>
    <p>Use your hand to control the cube:</p>
    <ul>
      <li><strong>Move</strong>: move your wrist</li>
      <li><strong>Scale</strong>: pinch thumb + index</li>
      <li><strong>Rotate</strong>: roll your hand</li>
    </ul>
    <div class="credits">Camera preview bottom-right · Allow camera access</div>
  </div>
`;
document.body.appendChild(ui);

const stream = await navigator.mediaDevices.getUserMedia({
  video: {
    width: 640,
    height: 480,
    facingMode: "user"
  },
  audio: false
});

video.srcObject = stream;
await video.play();

function updateSceneWithHand(result) {
  if (!result || !result.landmarks) {
    status.textContent = "Tracking unavailable";
    object.rotation.x += 0.002;
    object.rotation.y += 0.003;
    return;
  }

  const hands = result.landmarks;
  if (hands.length === 0) {
    status.textContent = "No hand detected";
    object.rotation.x += 0.002;
    object.rotation.y += 0.003;
    return;
  }

  status.textContent = "Hand detected";
  const lm = hands[0]; // MediaPipe gives an array of 21 landmarks for the first hand
  if (!lm || lm.length < 9) return;

  // smoothing targets
  if (typeof updateSceneWithHand._targetPos === "undefined") {
    updateSceneWithHand._targetPos = new THREE.Vector3();
    updateSceneWithHand._tmpV2 = new THREE.Vector2();
  }

  const targetPos = updateSceneWithHand._targetPos;

  // use wrist (0) to move the object across the screen
  const wrist = lm[0];
  const x = (wrist.x ?? 0) - 0.5;
  const y = (wrist.y ?? 0) - 0.5;
  targetPos.x = THREE.MathUtils.clamp(x * 4, -2, 2);
  targetPos.y = THREE.MathUtils.clamp(-y * 4, -2, 2);
  object.position.lerp(targetPos, 0.18);

  // pinch (thumb tip 4, index tip 8) -> scale
  const a = lm[4];
  const b = lm[8];
  const dx = (a.x ?? 0) - (b.x ?? 0);
  const dy = (a.y ?? 0) - (b.y ?? 0);
  const pinch = Math.hypot(dx, dy);

  // map pinch distance to scale (small distance -> pinched -> larger scale)
  const rawScale = THREE.MathUtils.mapLinear(pinch, 0.02, 0.16, 2.2, 0.6);
  const scale = THREE.MathUtils.clamp(rawScale, 0.4, 3);
  object.scale.lerp(new THREE.Vector3(scale, scale, scale), 0.12);

  // roll: use vector between index MCP (5) and pinky MCP (17) to infer hand roll
  const p1 = lm[5];
  const p2 = lm[17];
  const vx = (p1.x ?? 0) - (p2.x ?? 0);
  const vy = (p1.y ?? 0) - (p2.y ?? 0);
  const roll = Math.atan2(vy, vx);
  object.rotation.z = THREE.MathUtils.lerp(object.rotation.z, roll, 0.08);

  // subtle auto-rotation on X/Y based on average depth (z) to keep things lively
  const avgZ = (lm.reduce((s, v) => s + (v.z ?? 0), 0) / lm.length) || 0;
  object.rotation.x = THREE.MathUtils.lerp(object.rotation.x, (avgZ + 0.5) * 0.6, 0.04);
  object.rotation.y = THREE.MathUtils.lerp(object.rotation.y, (avgZ + 0.5) * 0.8, 0.04);

  // update color slightly based on wrist z
  object.material.color.setHSL(((wrist.z ?? 0) + 0.6) % 1, 0.75, 0.55);

  // show basic gesture state
  if (pinch < 0.045) {
    status.textContent = "Pinch: scaling";
  } else {
    status.textContent = "Open: move/rotate";
  }
}

function detectFrame(timestamp) {
  if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
    try {
      const result = handLandmarker.detectForVideo(video, timestamp);
      updateSceneWithHand(result);
    } catch (error) {
      status.textContent = "Hand tracking error";
      console.error(error);
    }
  }
  requestAnimationFrame(detectFrame);
}

animate();
requestAnimationFrame(detectFrame);
