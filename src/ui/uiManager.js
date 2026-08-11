export function createUIManager({ onNext } = {}) {
  const appElement = document.getElementById("app") || document.body;
  appElement.innerHTML = "";

  const shell = document.createElement("div");
  shell.className = "app-shell";
  appElement.appendChild(shell);

  const setupScreen = document.createElement("section");
  setupScreen.className = "setup-screen";
  setupScreen.innerHTML = `
    <div class="setup-card">
      <h1>WebAR</h1>
      <p class="setup-subtitle">Set up your image target before entering the camera experience.</p>

      <div class="form-group">
        <label for="image-picker">Target Image</label>
        <input id="image-picker" type="file" accept=".png,.jpg,.jpeg,.svg,image/png,image/jpeg,image/svg+xml" />
        <div class="preview-area" id="preview-area">
          <span class="preview-placeholder">No image selected yet</span>
        </div>
        <div class="selected-file" id="selected-file"></div>
      </div>

      <div class="form-group">
        <label for="object-select">AR Object</label>
        <select id="object-select">
          <option value="cube">Cube</option>
          <option value="sphere">Sphere</option>
          <option value="cylinder">Cylinder</option>
          <option value="torus">Torus</option>
        </select>
      </div>

      <button id="next-button" type="button" disabled>Next</button>
      <div id="setup-message" class="setup-message"></div>
    </div>
  `;
  shell.appendChild(setupScreen);

  const loadingScreen = document.createElement("div");
  loadingScreen.className = "loading-screen";
  loadingScreen.innerHTML = `
    <div class="loading-card">
      <h2>Preparing AR...</h2>
      <p id="loading-message">Preparing target image...</p>
    </div>
  `;
  shell.appendChild(loadingScreen);

  const statusBadge = document.createElement("div");
  statusBadge.className = "status-badge";
  statusBadge.textContent = "Select a target image to begin";
  shell.appendChild(statusBadge);

  const imagePicker = setupScreen.querySelector("#image-picker");
  const previewArea = setupScreen.querySelector("#preview-area");
  const selectedFileLabel = setupScreen.querySelector("#selected-file");
  const objectSelect = setupScreen.querySelector("#object-select");
  const nextButton = setupScreen.querySelector("#next-button");
  const setupMessage = setupScreen.querySelector("#setup-message");
  const loadingMessage = loadingScreen.querySelector("#loading-message");

  let selectedImageFile = null;
  let selectedObject = "cube";
  let previewObjectUrl = null;
  let currentState = "SETUP";

  function updateButtonState() {
    nextButton.disabled = !selectedImageFile || !selectedObject;
  }

  function clearError() {
    setupMessage.textContent = "";
    setupMessage.className = "setup-message";
  }

  function setState(state) {
    currentState = state;

    setupScreen.classList.toggle("active", state === "SETUP");
    loadingScreen.classList.toggle("active", state === "PREPARING");
    statusBadge.classList.toggle("active", state === "AR_RUNNING" || state === "PREPARING");
  }

  function setStatus(message) {
    statusBadge.textContent = message;
  }

  function setLoadingText(message) {
    loadingMessage.textContent = message;
  }

  function setError(message) {
    setupMessage.textContent = message;
    setupMessage.className = "setup-message error";
  }

  function handleImageSelection(event) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    clearError();

    if (previewObjectUrl) {
      URL.revokeObjectURL(previewObjectUrl);
      previewObjectUrl = null;
    }

    const objectUrl = URL.createObjectURL(file);
    const previewImage = new Image();
    previewImage.onload = () => {
      previewArea.innerHTML = `<img src="${objectUrl}" alt="Selected target" />`;
      selectedFileLabel.textContent = file.name;
      selectedImageFile = file;
      previewObjectUrl = objectUrl;
      updateButtonState();
    };
    previewImage.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      setError("The selected image could not be loaded.");
      selectedImageFile = null;
      previewArea.innerHTML = '<span class="preview-placeholder">No image selected yet</span>';
      selectedFileLabel.textContent = "";
      updateButtonState();
    };
    previewImage.src = objectUrl;
  }

  imagePicker.addEventListener("change", handleImageSelection);
  objectSelect.addEventListener("change", () => {
    selectedObject = objectSelect.value;
    clearError();
    updateButtonState();
  });

  nextButton.addEventListener("click", () => {
    if (!selectedImageFile) {
      setError("Please select a target image.");
      return;
    }

    if (!selectedObject) {
      setError("Please select an AR object.");
      return;
    }

    clearError();
    onNext?.({ file: selectedImageFile, objectKey: selectedObject });
  });

  updateButtonState();

  return {
    setState,
    setStatus,
    setLoadingText,
    setError,
    clearError,
    getSelections: () => ({ file: selectedImageFile, objectKey: selectedObject })
  };
}
