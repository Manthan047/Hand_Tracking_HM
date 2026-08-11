export function createUIManager() {
  const videoElement = document.createElement("video");
  videoElement.autoplay = true;
  videoElement.playsInline = true;
  videoElement.className = "camera-preview";
  document.body.appendChild(videoElement);

  const statusElement = document.createElement("div");
  statusElement.id = "status";
  statusElement.textContent = "Initializing camera...";
  document.body.appendChild(statusElement);

  const overlayElement = document.createElement("div");
  overlayElement.className = "ui-overlay";
  overlayElement.innerHTML = `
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
  document.body.appendChild(overlayElement);

  function setStatus(message) {
    statusElement.textContent = message;
  }

  return {
    videoElement,
    statusElement,
    overlayElement,
    setStatus
  };
}
