# Architecture

The application follows a clear setup-first architecture so the AR experience stays separated from configuration and remains focused on the camera view.

## Flow

1. The UI layer presents the setup form, image preview, object selection, and preparation/loading state.
2. The target compiler prepares the user-selected image for MindAR image tracking.
3. The image-tracking layer initializes the camera, starts MindAR, and reports target found/lost state.
4. The object manager creates the selected AR object and attaches it to the tracked anchor root.
5. The scene layer renders the 3D object and keeps the AR experience visually clean.

## Separation of Responsibilities

- UI: setup screen, image picker, object dropdown, loading feedback, and minimal AR status
- Target Compiler: image loading and MindAR target compilation
- Image Tracking: camera startup, target detection, confidence state, and tracking updates
- Object Manager: object creation, visibility, and attachment to the AR anchor root
- Scene: Three.js rendering, camera setup, and AR root placement
