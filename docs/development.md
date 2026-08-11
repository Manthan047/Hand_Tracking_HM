# Development Guide

## Adding a New Gesture

1. Extend the gesture detector in src/gestures/gestureDetector.js.
2. Return a structured result that can be consumed by the interaction manager.
3. Update the interaction layer to react to the new gesture data.

## Adding a New Interaction

1. Add the desired behavior in src/interaction/interactionManager.js.
2. Keep the logic focused on transforming the Three.js object.
3. Preserve the existing smoothing and state handling.

## Adding a New 3D Object

1. Create or configure the object in src/scene/scene.js.
2. Expose it through the scene controller if it must be manipulated by the interaction layer.
3. Keep object creation inside the scene module.

## Tuning Tracking Thresholds

The main constants live in src/config.js. Adjust confidence values and interaction thresholds there before changing runtime logic.

## Debugging

- Use the browser console for MediaPipe and camera errors.
- Watch the status UI for tracking state changes.
- Verify that the video element receives camera frames before debugging gestures.
