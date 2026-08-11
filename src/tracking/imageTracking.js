import { APP_CONFIG } from "../config.js";

export function createImageTrackingController({ scene, onTrackingStateChange, onError }) {
  let mindArThree = null;
  let anchorGroup = null;
  let initialized = false;
  let targetFound = false;

  async function initialize(targetSrc = APP_CONFIG.imageTracking.targetAssetPath) {
    if (initialized) {
      return;
    }

    try {
      if (!window.isSecureContext && window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1") {
        throw new Error("Camera access requires a secure context. Please open this app via localhost or https.");
      }

      const { MindARThree } = await import("../../node_modules/mind-ar/dist/mindar-image-three.prod.js");
      mindArThree = new MindARThree({
        container: document.body,
        imageTargetSrc: targetSrc,
        uiScanning: false,
        uiError: false
      });

      const { renderer, cssRenderer } = mindArThree;

      renderer.domElement.style.position = "fixed";
      renderer.domElement.style.inset = "0";
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.zIndex = "2";
      renderer.domElement.style.pointerEvents = "none";

      cssRenderer.domElement.style.position = "fixed";
      cssRenderer.domElement.style.inset = "0";
      cssRenderer.domElement.style.width = "100%";
      cssRenderer.domElement.style.height = "100%";
      cssRenderer.domElement.style.zIndex = "2";
      cssRenderer.domElement.style.pointerEvents = "none";

      document.body.appendChild(renderer.domElement);
      document.body.appendChild(cssRenderer.domElement);

      const anchor = mindArThree.addAnchor(0);
      anchorGroup = anchor.group;
      anchorGroup.position.set(0, 0, 0);
      anchorGroup.scale.set(1, 1, 1);
      mindArThree.scene.add(anchorGroup);

      anchor.onTargetFound = () => {
        targetFound = true;
        onTrackingStateChange?.("Target detected");
      };

      anchor.onTargetLost = () => {
        targetFound = false;
        onTrackingStateChange?.("Target lost");
      };

      await mindArThree.start();

      if (mindArThree.video) {
        mindArThree.video.style.position = "fixed";
        mindArThree.video.style.inset = "0";
        mindArThree.video.style.width = "100%";
        mindArThree.video.style.height = "100%";
        mindArThree.video.style.objectFit = "cover";
        mindArThree.video.style.zIndex = "0";
        mindArThree.video.style.display = "block";
        mindArThree.video.style.opacity = "1";
      }

      initialized = true;
      targetFound = false;
      onTrackingStateChange?.("Show target image");
    } catch (error) {
      onError?.("Image tracking could not be initialized. This requires a camera-enabled browser context.", error);
      throw error;
    }
  }

  function attachObject(object) {
    if (!anchorGroup || !object) {
      return;
    }

    anchorGroup.clear();
    anchorGroup.add(object);
  }

  function update() {
    if (!mindArThree || !anchorGroup) {
      return;
    }

    mindArThree.renderer.render(mindArThree.scene, mindArThree.camera);
  }

  function getAnchorGroup() {
    return anchorGroup;
  }

  function getTrackingState() {
    return {
      found: targetFound,
      position: anchorGroup?.position ? anchorGroup.position.clone() : null,
      rotation: anchorGroup?.quaternion ? anchorGroup.quaternion.clone() : null,
      scale: anchorGroup?.scale ? anchorGroup.scale.clone() : null
    };
  }

  return {
    initialize,
    attachObject,
    update,
    getAnchorGroup,
    getTrackingState
  };
}
