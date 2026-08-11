import { APP_CONFIG } from "../config.js";

export function detectGesture(handTrackingResult) {
  if (!handTrackingResult?.landmarks || handTrackingResult.landmarks.length === 0) {
    return null;
  }

  const landmarks = handTrackingResult.landmarks[0];
  if (!landmarks || landmarks.length < 9) {
    return null;
  }

  const wrist = landmarks[0];
  const thumbTip = landmarks[4];
  const indexTip = landmarks[8];
  const indexMcp = landmarks[5];
  const pinkyMcp = landmarks[17];

  const pinchDistance = Math.hypot(
    (thumbTip.x ?? 0) - (indexTip.x ?? 0),
    (thumbTip.y ?? 0) - (indexTip.y ?? 0)
  );

  const rollVectorX = (indexMcp.x ?? 0) - (pinkyMcp.x ?? 0);
  const rollVectorY = (indexMcp.y ?? 0) - (pinkyMcp.y ?? 0);
  const rollAngle = Math.atan2(rollVectorY, rollVectorX);

  const averageDepth =
    landmarks.reduce((sum, landmark) => sum + (landmark.z ?? 0), 0) / landmarks.length || 0;

  return {
    handPresent: true,
    handPosition: {
      x: (wrist.x ?? 0) - 0.5,
      y: (wrist.y ?? 0) - 0.5
    },
    pinchDistance,
    pinchDetected: pinchDistance < APP_CONFIG.interaction.pinchThreshold,
    rollAngle,
    depth: averageDepth,
    wristDepth: wrist.z ?? 0
  };
}
