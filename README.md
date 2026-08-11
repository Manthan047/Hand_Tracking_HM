# WebAR Image Tracking Prototype

This project is now a focused MindAR image-tracking experience built with Vite, Three.js, and the browser-based MindAR runtime. The flow is intentionally split into a setup phase and an AR phase so the user can configure the experience before the camera view takes over.

## Features

- Setup-first WebAR flow
- Image selection before camera activation
- Object selection for the AR experience
- MindAR target preparation and image tracking
- A clean camera-focused AR experience
- AR object visibility controlled by target detection

## Technology Stack

- JavaScript
- Three.js for the 3D scene
- MindAR for image target tracking
- Vite for local development

## Application Flow

1. Setup screen appears
2. User selects a target image
3. User selects an AR object
4. User clicks Next
5. The target image is prepared and compiled
6. The camera opens and the setup UI disappears
7. The selected object appears when the target is detected

## Project Structure

- src/ui/uiManager.js: setup UI, loading state, and minimal AR status
- src/tracking/targetCompiler.js: image preparation and MindAR target compilation
- src/tracking/imageTracking.js: MindAR initialization, camera startup, and anchor tracking
- src/scene/objectManager.js: AR object creation and visibility control
- src/scene/scene.js: Three.js scene, camera, renderer, and AR root
- src/main.js: application coordinator for setup and AR flow

## Installation

```bash
npm install
npm run dev
```

## Usage

1. Start the app with npm run dev.
2. Select a target image from your device.
3. Choose an AR object.
4. Click Next to prepare the target and enter the camera experience.
5. Show the selected image to the camera to trigger the AR object.

## Browser Requirements

- A modern browser with webcam permissions is required.
- The app depends on browser support for getUserMedia and WebGL.
