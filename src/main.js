import "./style.css";
import { createScene } from "./scene/scene.js";
import { createUIManager } from "./ui/uiManager.js";
import { createObjectManager } from "./scene/objectManager.js";
import { createImageTrackingController } from "./tracking/imageTracking.js";
import { compileTargetImage } from "./tracking/targetCompiler.js";

const uiManager = createUIManager({
  onNext: async ({ file, objectKey }) => {
    if (!file) {
      uiManager.setError("Please select a target image.");
      return;
    }

    if (!objectKey) {
      uiManager.setError("Please select an AR object.");
      return;
    }

    uiManager.setState("PREPARING");
    uiManager.setStatus("Preparing target image...");

    try {
      const compiledTarget = await compileTargetImage(file, (progress) => {
        uiManager.setStatus(`Preparing target image... ${progress}%`);
      });

      uiManager.setStatus("Initializing AR tracker...");
      await imageTrackingController.initialize(compiledTarget.targetUrl);

      objectManager.createSelectedObject(objectKey);
      imageTrackingController.attachObject(arObjectRoot);
      objectManager.setVisibility(false);
      uiManager.setStatus("Show target image");
      uiManager.setState("AR_RUNNING");
      setRendererVisible(false);
      const tick = () => {
        imageTrackingController.update();
        window.requestAnimationFrame(tick);
      };
      tick();
    } catch (error) {
      console.error(error);
      uiManager.setState("SETUP");
      uiManager.setError(error.message || "Unable to prepare the AR target.");
    }
  }
});

const { scene, arObjectRoot, setRendererVisible } = createScene();
const objectManager = createObjectManager();
const imageTrackingController = createImageTrackingController({
  scene,
  onTrackingStateChange: (message) => {
    uiManager.setStatus(message);
    if (message === "Target detected") {
      arObjectRoot.visible = true;
      objectManager.setVisibility(true);
    } else if (message === "Target lost") {
      arObjectRoot.visible = false;
      objectManager.setVisibility(false);
    }
  },
  onError: (message, error) => {
    console.error(error);
    uiManager.setState("SETUP");
    uiManager.setError(message);
  }
});

objectManager.attachToRoot(arObjectRoot);
arObjectRoot.visible = false;
uiManager.setState("SETUP");
uiManager.setStatus("Select a target image to begin");
setRendererVisible(false);
