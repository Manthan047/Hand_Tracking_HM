# Architecture

The application follows a simple layered architecture so the hand-tracking pipeline can evolve without entangling the 3D scene.

## Flow

1. The UI layer creates the camera preview and status display.
2. The tracking layer initializes the webcam and MediaPipe hand landmarker.
3. The gesture layer interprets landmarks into motion, pinch, roll, and depth signals.
4. The interaction layer translates those signals into cube transformations.
5. The scene layer renders the cube and the surrounding environment.

## Separation of Responsibilities

- Core: webcam and MediaPipe initialization
- Gestures: landmark interpretation
- Interaction: application actions
- Scene: Three.js rendering and object setup
- UI: visible status and help text
