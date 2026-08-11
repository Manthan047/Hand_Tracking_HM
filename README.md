# Hand Tracking HM

Hand Tracking HM is a lightweight browser-based hand interaction prototype built with Vite, Three.js, and MediaPipe Tasks Vision. It lets you use your webcam and hand landmarks to move, scale, rotate, and color a 3D cube in real time.

## Features

- Webcam-based hand tracking
- Wrist-driven cube movement
- Pinch-based cube scaling
- Hand roll-based cube rotation
- Depth-based motion and color response
- A simple UI overlay with status messaging

## Technology Stack

- JavaScript
- Three.js for the 3D scene
- MediaPipe Tasks Vision for hand landmark detection
- Vite for local development

## Architecture

The app is organized around a simple pipeline:

Webcam → MediaPipe hand tracking → Gesture detection → Interaction manager → Three.js scene

## Project Structure

- src/core/handTracking.js: webcam setup and MediaPipe initialization
- src/gestures/gestureDetector.js: landmark-to-gesture interpretation
- src/interaction/interactionManager.js: gesture-to-scene actions
- src/scene/scene.js: Three.js scene, camera, renderer, and cube setup
- src/ui/uiManager.js: camera preview and status UI
- src/main.js: application coordinator

## Installation

```bash
npm install
npm run dev
```

## Usage

1. Start the app with npm run dev.
2. Allow camera access in your browser.
3. Place one hand in front of the camera.
4. Move your wrist to move the cube, pinch to scale it, and roll your hand to rotate it.

## Browser Requirements

- A modern browser with webcam permissions is required.
- The app depends on browser support for getUserMedia and WebGL.

## Future Roadmap

- Multi-hand tracking
- Additional gestures such as open palm, fist, swipe, and grab/release
- Reusable gesture APIs for SDK-style expansion
- Multiple interactive objects and scene controls
