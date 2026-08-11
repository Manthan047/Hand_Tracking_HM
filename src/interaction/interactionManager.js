import * as THREE from "three";
import { APP_CONFIG } from "../config.js";

export function createInteractionManager({ object }) {
  const targetPosition = new THREE.Vector3();
  const targetScale = new THREE.Vector3(1, 1, 1);
  let lastGesture = null;

  function update(gestureData) {
    if (!gestureData) {
      object.rotation.x += 0.002;
      object.rotation.y += 0.003;
      return;
    }

    const movementRange = APP_CONFIG.interaction.movementRange;
    const positionX = THREE.MathUtils.clamp(
      gestureData.handPosition.x * movementRange * 2,
      -movementRange,
      movementRange
    );
    const positionY = THREE.MathUtils.clamp(
      -gestureData.handPosition.y * movementRange * 2,
      -movementRange,
      movementRange
    );

    targetPosition.set(positionX, positionY, 0);
    object.position.lerp(targetPosition, APP_CONFIG.interaction.smoothing.position);

    const rawScale = THREE.MathUtils.mapLinear(
      gestureData.pinchDistance,
      APP_CONFIG.interaction.pinchRange.min,
      APP_CONFIG.interaction.pinchRange.max,
      APP_CONFIG.interaction.scaleRange.max,
      APP_CONFIG.interaction.scaleRange.min
    );
    const scale = THREE.MathUtils.clamp(
      rawScale,
      APP_CONFIG.interaction.scaleRange.min,
      APP_CONFIG.interaction.scaleRange.max
    );

    targetScale.setScalar(scale);
    object.scale.lerp(targetScale, APP_CONFIG.interaction.smoothing.scale);

    object.rotation.z = THREE.MathUtils.lerp(
      object.rotation.z,
      gestureData.rollAngle ?? 0,
      APP_CONFIG.interaction.smoothing.rotation
    );

    const depthBias = (gestureData.depth + 0.5) * 0.6;
    object.rotation.x = THREE.MathUtils.lerp(
      object.rotation.x,
      depthBias * 0.6,
      APP_CONFIG.interaction.smoothing.depth
    );
    object.rotation.y = THREE.MathUtils.lerp(
      object.rotation.y,
      depthBias * 0.8,
      APP_CONFIG.interaction.smoothing.depth
    );

    object.material.color.setHSL(((gestureData.wristDepth ?? 0) + 0.6) % 1, 0.75, 0.55);
    lastGesture = gestureData;
  }

  return {
    update,
    getLastGesture: () => lastGesture
  };
}
