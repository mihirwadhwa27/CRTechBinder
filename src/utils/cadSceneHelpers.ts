import * as THREE from 'three';

export type CadSubsystemId =
  | 'overview'
  | 'drivebase'
  | 'shooter'
  | 'indexer'
  | 'hopper'
  | 'intake'
  | 'climber';

export type AssignedSubsystemId = Exclude<CadSubsystemId, 'overview'>;

export interface CameraPreset {
  position: [number, number, number];
  target: [number, number, number];
}

export const CAD_CAMERA_PRESETS: Record<CadSubsystemId, CameraPreset> = {
  overview: { position: [3.45, 2.35, 3.65], target: [0, 0.95, 0] },
  drivebase: { position: [2.75, 1.2, 2.75], target: [0, 0.35, 0] },
  shooter: { position: [2.7, 2.35, 2.15], target: [0, 1.42, -0.55] },
  indexer: { position: [2.1, 2.45, 2.2], target: [0, 0.55, 0.08] },
  hopper: { position: [-2.85, 1.85, 2.25], target: [0, 0.92, 0.08] },
  intake: { position: [2.25, 1.35, 2.95], target: [0, 0.52, 0.95] },
  climber: { position: [-2.5, 1.85, -2.05], target: [-0.65, 1.15, -0.65] },
};

const SUBSYSTEM_RULES: ReadonlyArray<{ id: AssignedSubsystemId; pattern: RegExp }> = [
  {
    id: 'shooter',
    pattern: /shoot|drum|flywheel|hood|kicker|sushi|backspin|herringbone|sector/i,
  },
  {
    id: 'intake',
    pattern: /intake|pivot|compliant|deadaxle|cam_arm|ground_pickup/i,
  },
  {
    id: 'indexer',
    pattern: /index|floor|belly|spindexer|transfer|roller_bed/i,
  },
  {
    id: 'hopper',
    pattern: /hopper|poly_wall|extend|chute|funnel|bin/i,
  },
  {
    id: 'climber',
    pattern: /climb|spool|hook|winch|telescop|hang/i,
  },
  {
    id: 'drivebase',
    pattern: /drive|swerve|mk4|chassis|bumper|brain|battery|bellypan|frame|wheel|pod/i,
  },
];

export function classifyMeshNameChain(nameChain: string[]): AssignedSubsystemId | null {
  const joined = nameChain.filter(Boolean).join(' ');
  if (!joined) return null;

  for (const rule of SUBSYSTEM_RULES) {
    if (rule.pattern.test(joined)) {
      return rule.id;
    }
  }
  return null;
}

/**
 * Spatial heuristic used ONLY when an external CAD export has anonymous mesh names
 * (e.g., Part_1 / Mesh_0) so subsystem isolation still responds visually.
 */
export function inferSubsystemFromNormalizedBounds(center: {
  x: number;
  y: number;
  z: number;
}): AssignedSubsystemId {
  if (center.y < 0.24) return 'drivebase';
  if (center.y > 0.62 && center.z <= 0.1) return 'shooter';
  if (center.z > 0.55) return 'intake';
  if (center.x < -0.55 && center.z < -0.15 && center.y > 0.35) return 'climber';
  if (Math.abs(center.x) > 0.45 && center.y >= 0.24 && center.y <= 0.68) return 'hopper';
  return 'indexer';
}

export function getCameraPreset(subsystemId: string): CameraPreset {
  if (subsystemId in CAD_CAMERA_PRESETS) {
    return CAD_CAMERA_PRESETS[subsystemId as CadSubsystemId];
  }
  return CAD_CAMERA_PRESETS.overview;
}

/**
 * Centers a loaded or procedural robot model on X/Z, rests its bottom flush on y = 0,
 * and scales its largest dimension cleanly to `targetMaxDimension`.
 */
export function normalizeAndGroundObject(root: THREE.Object3D, targetMaxDimension = 2.4): void {
  root.position.set(0, 0, 0);
  root.scale.set(1, 1, 1);
  root.updateMatrixWorld(true);

  const rawBox = new THREE.Box3().setFromObject(root);
  if (rawBox.isEmpty()) return;

  const rawSize = new THREE.Vector3();
  rawBox.getSize(rawSize);
  const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z);
  const scaleFactor = maxDim > 0 ? targetMaxDimension / maxDim : 1;

  root.scale.setScalar(scaleFactor);
  root.updateMatrixWorld(true);

  const scaledBox = new THREE.Box3().setFromObject(root);
  const scaledCenter = new THREE.Vector3();
  scaledBox.getCenter(scaledCenter);

  root.position.set(-scaledCenter.x, -scaledBox.min.y, -scaledCenter.z);
  root.updateMatrixWorld(true);
}

export function disposeObject3DTree(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh | THREE.LineSegments;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if ('material' in mesh && mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of mats) {
        mat.dispose();
      }
    }
  });
}
