import { Compiler } from "mind-ar/dist/mindar-image.prod.js";

function isSupportedImageFile(file) {
  const extension = (file.name || "").split(".").pop()?.toLowerCase() || "";
  const allowedExtensions = ["png", "jpg", "jpeg", "svg"];
  const allowedMimeTypes = ["image/png", "image/jpeg", "image/jpg", "image/svg+xml"];

  return allowedExtensions.includes(extension) || allowedMimeTypes.includes(file.type);
}

function loadImageFromFile(file) {
  if (!file) {
    throw new Error("No file selected.");
  }

  if (!isSupportedImageFile(file)) {
    throw new Error("Please choose a valid PNG, JPG, JPEG, or SVG image.");
  }

  const objectUrl = URL.createObjectURL(file);

  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve({ image, objectUrl });
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("The selected image could not be loaded."));
    };
    image.src = objectUrl;
  });
}

export async function compileTargetImage(file, onProgress = () => {}) {
  const { image, objectUrl } = await loadImageFromFile(file);

  try {
    const compiler = new Compiler();
    await compiler.compileImageTargets([image], (percent) => {
      onProgress(Math.round(percent));
    });

    const buffer = compiler.exportData();
    const blob = new Blob([buffer], { type: "application/octet-stream" });
    const targetUrl = URL.createObjectURL(blob);

    return {
      targetUrl,
      metadata: {
        name: file.name,
        width: image.width,
        height: image.height
      }
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
