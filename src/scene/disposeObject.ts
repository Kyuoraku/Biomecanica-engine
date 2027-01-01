import type { Material, Object3D } from "three";

type Disposable = { dispose(): void };

function isDisposable(value: unknown): value is Disposable {
  return typeof value === "object" && value !== null && "dispose" in value;
}

export function disposeObject(object: Object3D): void {
  object.removeFromParent();
  object.traverse((child) => {
    const { geometry, material } = child as Object3D & {
      geometry?: unknown;
      material?: Material | Material[];
    };
    if (isDisposable(geometry)) {
      geometry.dispose();
    }
    for (const item of Array.isArray(material) ? material : [material]) {
      item?.dispose();
    }
  });
}
