# Gesture System

The gesture system converts raw hand landmarks into simple interaction signals.

## Supported Gestures

### Position
- Uses the wrist landmark to derive a 2D position.
- The position is mapped to cube movement in the scene.

### Pinch
- Measures the distance between thumb tip and index fingertip.
- A short distance is interpreted as a pinch gesture and used to scale the cube.

### Roll
- Uses the vector between the index metacarpal and pinky metacarpal landmarks.
- The angle is mapped to the cube’s z rotation.

### Depth
- Uses the average landmark depth value.
- The value influences subtle rotation and color response.

## Extension Point

New gestures can be added by expanding the gesture detector and keeping the interaction layer focused on translating gestures into actions.
