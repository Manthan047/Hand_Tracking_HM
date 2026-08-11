import { FilesetResolver, HandLandmarker } from "@mediapipe/tasks-vision";
import { APP_CONFIG } from "../config.js";

export function createHandTrackingController({
  videoElement,
  onHandResult,
  onStatusChange,
  onError
}) {
  let handLandmarker = null;
  let isInitialized = false;
  let isRunning = false;
  let animationFrameId = null;
  let lastResult = null;

  async function initialize() {
    if (isInitialized) {
      return;
    }

    onStatusChange?.("Loading hand tracking...");

    try {
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm"
      );

      handLandmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: APP_CONFIG.handTracking.modelAssetPath
        },
        runningMode: "VIDEO",
        numHands: APP_CONFIG.handTracking.numHands,
        minHandDetectionConfidence: APP_CONFIG.handTracking.minHandDetectionConfidence,
        minHandPresenceConfidence: APP_CONFIG.handTracking.minHandPresenceConfidence,
        minTrackingConfidence: APP_CONFIG.handTracking.minTrackingConfidence
      });

      isInitialized = true;
      onStatusChange?.("Hand tracking ready");
    } catch (error) {
      onError?.("Hand tracking could not be initialized. Please refresh and try again.", error);
      throw error;
    }
  }

  async function initializeCamera() {
    if (!videoElement) {
      throw new Error("A video element is required for hand tracking.");
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error("Camera access is not supported in this browser.");
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: APP_CONFIG.camera.width,
          height: APP_CONFIG.camera.height,
          facingMode: APP_CONFIG.camera.facingMode
        },
        audio: false
      });

      videoElement.srcObject = stream;
      await videoElement.play();
      onStatusChange?.("Camera ready");
      return stream;
    } catch (error) {
      if (error.name === "NotAllowedError") {
        onError?.("Camera access was denied. Please allow camera permission and try again.", error);
      } else if (error.name === "NotFoundError" || error.name === "OverconstrainedError") {
        onError?.("No suitable camera was found. Please connect a camera and try again.", error);
      } else {
        onError?.("Unable to start the camera. Please try again.", error);
      }

      throw error;
    }
  }

  function startDetectionLoop() {
    if (!isInitialized) {
      throw new Error("Hand tracking must be initialized before detection starts.");
    }

    if (isRunning) {
      return;
    }

    isRunning = true;

    const detectFrame = (timestamp) => {
      if (videoElement?.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
        try {
          const result = handLandmarker.detectForVideo(videoElement, timestamp);
          lastResult = result;
          onHandResult?.(result);
        } catch (error) {
          onError?.("Tracking temporarily unavailable.", error);
        }
      }

      animationFrameId = window.requestAnimationFrame(detectFrame);
    };

    animationFrameId = window.requestAnimationFrame(detectFrame);
  }

  function stopDetectionLoop() {
    if (animationFrameId) {
      window.cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }

    isRunning = false;
  }

  function getLastResult() {
    return lastResult;
  }

  return {
    initialize,
    initializeCamera,
    startDetectionLoop,
    stopDetectionLoop,
    getLastResult
  };
}

