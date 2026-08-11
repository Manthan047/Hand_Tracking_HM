export const APP_CONFIG = {
  handTracking: {
    modelAssetPath:
      "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
    numHands: 1,
    minHandDetectionConfidence: 0.7,
    minHandPresenceConfidence: 0.7,
    minTrackingConfidence: 0.7
  },
  camera: {
    width: 640,
    height: 480,
    facingMode: "user"
  },
  interaction: {
    movementRange: 2,
    pinchRange: {
      min: 0.02,
      max: 0.16
    },
    scaleRange: {
      min: 0.4,
      max: 3
    },
    smoothing: {
      position: 0.18,
      scale: 0.12,
      rotation: 0.08,
      depth: 0.04
    },
    pinchThreshold: 0.045
  },
  imageTracking: {
    targetAssetPath: "/targets/default-target.mind",
    targetName: "default-target"
  }
};
