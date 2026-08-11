import "./style.css";
import { createScene } from "./scene/scene.js";
import { createHandTrackingController } from "./core/handTracking.js";
import { detectGesture } from "./gestures/gestureDetector.js";
import { createInteractionManager } from "./interaction/interactionManager.js";
import { createUIManager } from "./ui/uiManager.js";

const uiManager = createUIManager();
const { object, animate } = createScene();
const interactionManager = createInteractionManager({ object });

const handTrackingController = createHandTrackingController({
  videoElement: uiManager.videoElement,
  onHandResult: (result) => {
    const gestureData = detectGesture(result);

    if (!gestureData) {
      uiManager.setStatus("No hand detected");
      interactionManager.update(null);
      return;
    }

    uiManager.setStatus(gestureData.pinchDetected ? "Pinch detected" : "Hand detected");
    interactionManager.update(gestureData);
  },
  onStatusChange: (message) => uiManager.setStatus(message),
  onError: (message, error) => {
    uiManager.setStatus(message);
    console.error(error);
  }
});

async function initializeApplication() {
  try {
    await handTrackingController.initialize();
    await handTrackingController.initializeCamera();
    handTrackingController.startDetectionLoop();
    animate();
    uiManager.setStatus("Tracking active");
  } catch (error) {
    console.error(error);
  }
}

initializeApplication();
