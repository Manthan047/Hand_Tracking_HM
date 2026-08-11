import * as THREE from "three";

export function createObjectManager() {
  let rootGroup = null;
  let currentObject = null;
  let selectedObjectKey = "cube";

  function createCube() {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.3, 0.3),
      new THREE.MeshStandardMaterial({ color: 0x00aaff })
    );
    mesh.name = "cube";
    mesh.position.set(0, 0, 0);
    return mesh;
  }

  function createSphere() {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 24, 24),
      new THREE.MeshStandardMaterial({ color: 0x8b5cf6 })
    );
    mesh.name = "sphere";
    return mesh;
  }

  function createCylinder() {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.2, 0.4, 24),
      new THREE.MeshStandardMaterial({ color: 0x10b981 })
    );
    mesh.name = "cylinder";
    return mesh;
  }

  function createTorus() {
    const mesh = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.08, 16, 64),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b })
    );
    mesh.name = "torus";
    return mesh;
  }

  function createObject(type = selectedObjectKey) {
    if (currentObject) {
      currentObject.removeFromParent();
    }

    let nextObject = null;

    switch (type) {
      case "sphere":
        nextObject = createSphere();
        break;
      case "cylinder":
        nextObject = createCylinder();
        break;
      case "torus":
        nextObject = createTorus();
        break;
      case "cube":
      default:
        nextObject = createCube();
        break;
    }

    nextObject.visible = false;

    if (rootGroup) {
      rootGroup.add(nextObject);
    }

    currentObject = nextObject;
    return nextObject;
  }

  function attachToRoot(group) {
    rootGroup = group;

    if (currentObject && group) {
      currentObject.removeFromParent();
      group.add(currentObject);
    }
  }

  function createSelectedObject(type = selectedObjectKey) {
    selectedObjectKey = type;
    return createObject(type);
  }

  function setVisibility(visible) {
    if (currentObject) {
      currentObject.visible = visible;
    }
  }

  function getCurrentObject() {
    return currentObject;
  }

  function getAvailableObjects() {
    return [
      { value: "cube", label: "Cube" },
      { value: "sphere", label: "Sphere" },
      { value: "cylinder", label: "Cylinder" },
      { value: "torus", label: "Torus" }
    ];
  }

  return {
    createObject,
    createSelectedObject,
    attachToRoot,
    setVisibility,
    getCurrentObject,
    getAvailableObjects
  };
}
