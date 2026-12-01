import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Box, RotateCcw, Upload, X } from 'lucide-react';
import {
  classifyMeshNameChain,
  disposeObject3DTree,
  getCameraPreset,
  inferSubsystemFromNormalizedBounds,
  normalizeAndGroundObject,
  type AssignedSubsystemId,
} from '../utils/cadSceneHelpers';
import { buildProceduralEntropyRobot } from '../utils/proceduralEntropyModel';

// Zero-404 auto-discovery: if entropy.glb is placed in src/assets/models/, Vite bundles it automatically.
const BUNDLED_GLB_MODULES = import.meta.glob('../assets/models/*.{glb,gltf}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const BUNDLED_MODEL_ENTRIES = Object.entries(BUNDLED_GLB_MODULES);

interface MaterialSnapshot {
  colorHex: number;
  emissiveHex: number;
  emissiveIntensity: number;
  opacity: number;
  transparent: boolean;
  metalness: number;
  roughness: number;
  depthWrite: boolean;
}

interface IndexedCadMesh {
  mesh: THREE.Mesh;
  subsystem: AssignedSubsystemId;
  materials: THREE.Material[];
  snapshots: MaterialSnapshot[];
  edges: THREE.LineSegments;
  edgeMaterial: THREE.LineBasicMaterial;
}

interface CadViewer3DProps {
  activeSubsystemId: string;
  showGhostFrame: boolean;
  showEdges: boolean;
  onToggleEdges: () => void;
  onWebglError?: () => void;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 126);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.28)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function snapshotMaterial(mat: THREE.Material): MaterialSnapshot {
  const std = mat as THREE.MeshStandardMaterial;
  return {
    colorHex: std.color ? std.color.getHex() : 0x9ca6a0,
    emissiveHex: std.emissive ? std.emissive.getHex() : 0x000000,
    emissiveIntensity: typeof std.emissiveIntensity === 'number' ? std.emissiveIntensity : 0,
    opacity: typeof mat.opacity === 'number' ? mat.opacity : 1,
    transparent: Boolean(mat.transparent),
    metalness: typeof std.metalness === 'number' ? std.metalness : 0.4,
    roughness: typeof std.roughness === 'number' ? std.roughness : 0.45,
    depthWrite: mat.depthWrite !== false,
  };
}

function prepareCadModel(root: THREE.Object3D): IndexedCadMesh[] {
  normalizeAndGroundObject(root, 2.4);

  const meshes: THREE.Mesh[] = [];
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh && obj.name !== '__onshape_edges__') {
      meshes.push(obj as THREE.Mesh);
    }
  });

  // Pass 1: Check explicit assembly/part name matches
  let anyNameMatch = false;
  const rawNames = new Map<THREE.Mesh, AssignedSubsystemId | null>();
  for (const mesh of meshes) {
    if (mesh.userData.subsystem) {
      rawNames.set(mesh, mesh.userData.subsystem as AssignedSubsystemId);
      anyNameMatch = true;
      continue;
    }
    const chain: string[] = [];
    let cur: THREE.Object3D | null = mesh;
    while (cur && cur !== root.parent) {
      if (cur.name) chain.push(cur.name);
      cur = cur.parent;
    }
    const matched = classifyMeshNameChain(chain);
    if (matched) anyNameMatch = true;
    rawNames.set(mesh, matched);
  }

  // Pass 2: Build independent cloned materials + Onshape EdgesGeometry overlays
  const rootBox = new THREE.Box3().setFromObject(root);
  const rootSize = new THREE.Vector3();
  rootBox.getSize(rootSize);
  const meshBox = new THREE.Box3();
  const meshCenter = new THREE.Vector3();

  const indexed: IndexedCadMesh[] = [];

  for (const mesh of meshes) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    let subsystem = rawNames.get(mesh) ?? null;
    if (!subsystem) {
      if (!anyNameMatch && rootSize.y > 0) {
        meshBox.setFromObject(mesh);
        meshBox.getCenter(meshCenter);
        subsystem = inferSubsystemFromNormalizedBounds({
          x: (meshCenter.x - rootBox.min.x) / Math.max(rootSize.x, 1e-4) * 2 - 1,
          y: (meshCenter.y - rootBox.min.y) / Math.max(rootSize.y, 1e-4),
          z: (meshCenter.z - rootBox.min.z) / Math.max(rootSize.z, 1e-4) * 2 - 1,
        });
      } else {
        subsystem = 'drivebase';
      }
    }

    const origMats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const clonedMats = origMats.map((m) =>
      m ? m.clone() : new THREE.MeshStandardMaterial({ color: 0x8b948e, roughness: 0.45 }),
    );
    mesh.material = Array.isArray(mesh.material) ? clonedMats : clonedMats[0];
    const snapshots = clonedMats.map(snapshotMaterial);

    // Onshape "Shaded with Edges" crease overlay (24 deg threshold)
    const edgeGeo = new THREE.EdgesGeometry(mesh.geometry, 24);
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0x070907,
      transparent: true,
      opacity: 0.85,
      depthTest: true,
    });
    const edges = new THREE.LineSegments(edgeGeo, edgeMat);
    edges.name = '__onshape_edges__';
    edges.raycast = () => undefined;
    edges.renderOrder = 2;
    mesh.add(edges);

    indexed.push({
      mesh,
      subsystem,
      materials: clonedMats,
      snapshots,
      edges,
      edgeMaterial: edgeMat,
    });
  }

  return indexed;
}

export function CadViewer3D({
  activeSubsystemId,
  showGhostFrame,
  showEdges,
  onToggleEdges,
  onWebglError,
}: CadViewer3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [customModelName, setCustomModelName] = useState<string | null>(() =>
    BUNDLED_MODEL_ENTRIES.length > 0 ? BUNDLED_MODEL_ENTRIES[0][0].split('/').pop() ?? null : null,
  );
  const [isLoadingModel, setIsLoadingModel] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  // Refs shared with Three.js imperative lifecycle (prevents tearing down WebGL on React updates)
  const propsRef = useRef({ activeSubsystemId, showGhostFrame, showEdges });
  propsRef.current = { activeSubsystemId, showGhostFrame, showEdges };

  const engineRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    modelGroup: THREE.Group | null;
    indexedMeshes: IndexedCadMesh[];
    applyAppearance: () => void;
    focusCameraOn: (id: string) => void;
    loadGlbUrl: (url: string, label: string, revokeAfter: boolean) => void;
    restoreProceduralModel: () => void;
  } | null>(null);

  useEffect(() => {
    const mount = containerRef.current;
    if (!mount) return;

    // Probe software WebGL status once and free the probe context
    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      onWebglError?.();
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const initWidth = Math.max(mount.clientWidth, 300);
    const initHeight = Math.max(mount.clientHeight, 240);
    renderer.setSize(initWidth, initHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(36, initWidth / initHeight, 0.08, 60);
    const initialPreset = getCameraPreset(propsRef.current.activeSubsystemId);
    camera.position.set(...initialPreset.position);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 1.1;
    controls.maxDistance = 6.2;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.target.set(...initialPreset.target);
    controls.update();

    // Warm/Cool 3-point Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xd9e8df, 0x101612, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e8, 1.8);
    keyLight.position.set(3.5, 5.2, 3.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.camera.left = -2.2;
    keyLight.shadow.camera.right = 2.2;
    keyLight.shadow.camera.top = 2.2;
    keyLight.shadow.camera.bottom = -2.2;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x39ff14, 0.45);
    rimLight.position.set(-3.2, 2.4, -3.5);
    scene.add(rimLight);

    // Subtle Studio Contact Shadow Plane (prevents floating appearance)
    const contactShadowTex = createContactShadowTexture();
    const shadowPlaneGeo = new THREE.PlaneGeometry(3.2, 3.2);
    shadowPlaneGeo.rotateX(-Math.PI / 2);
    const shadowPlaneMat = new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.position.y = 0.001;
    shadowPlane.renderOrder = -1;
    scene.add(shadowPlane);

    // Reusable math vectors outside render loop (Zero GC)
    const _targetCamPos = new THREE.Vector3(...initialPreset.position);
    const _targetLook = new THREE.Vector3(...initialPreset.target);
    let isTransitioningCamera = false;

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        renderDirty = false;
        const delta = Math.min((now - lastTime) / 1000, 0.1);
        lastTime = now;

        if (isTransitioningCamera) {
          if (isSoftwareGl) {
            camera.position.copy(_targetCamPos);
            controls.target.copy(_targetLook);
            isTransitioningCamera = false;
          } else {
            const lambda = 7.5;
            camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, lambda, delta);
            camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, lambda, delta);
            camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, lambda, delta);
            controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, lambda, delta);
            controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, lambda, delta);
            controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, lambda, delta);

            if (
              camera.position.distanceTo(_targetCamPos) < 0.015 &&
              controls.target.distanceTo(_targetLook) < 0.015
            ) {
              isTransitioningCamera = false;
            } else {
              renderDirty = true;
            }
          }
        }

        const controlsMoved = controls.update();
        if (controlsMoved && !isSoftwareGl && controls.enableDamping) {
          renderDirty = true;
        }

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty && !disposed) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    const onControlStart = () => {
      isTransitioningCamera = false;
    };
    const onControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    const applyAppearance = () => {
      const currentEngine = engineRef.current;
      if (!currentEngine) return;
      const { activeSubsystemId: subId, showGhostFrame: ghostOn, showEdges: edgesOn } =
        propsRef.current;
      const isOverview = subId === 'overview';

      for (const item of currentEngine.indexedMeshes) {
        const isActive = isOverview || item.subsystem === subId;

        if (isActive) {
          item.mesh.visible = true;
          item.mesh.renderOrder = 0;
          item.materials.forEach((mat, i) => {
            const snap = item.snapshots[i];
            const std = mat as THREE.MeshStandardMaterial;
            if (std.color) std.color.setHex(snap.colorHex);
            if (std.emissive) std.emissive.setHex(snap.emissiveHex);
            if (typeof std.emissiveIntensity === 'number') {
              std.emissiveIntensity = snap.emissiveIntensity;
            }
            mat.opacity = snap.opacity;
            mat.transparent = snap.transparent;
            mat.depthWrite = snap.depthWrite;
            mat.needsUpdate = true;
          });

          item.edges.visible = edgesOn;
          item.edgeMaterial.color.setHex(0x070907);
          item.edgeMaterial.opacity = 0.85;
          item.edgeMaterial.needsUpdate = true;
        } else {
          item.mesh.visible = ghostOn;
          item.mesh.renderOrder = -1;
          if (ghostOn) {
            item.materials.forEach((mat) => {
              const std = mat as THREE.MeshStandardMaterial;
              if (std.color) std.color.setHex(0x28322c);
              if (std.emissive) std.emissive.setHex(0x091a05);
              if (typeof std.emissiveIntensity === 'number') {
                std.emissiveIntensity = 0.2;
              }
              mat.transparent = true;
              mat.opacity = 0.14;
              mat.depthWrite = false;
              mat.needsUpdate = true;
            });

            item.edges.visible = true;
            item.edgeMaterial.color.setHex(0x39ff14);
            item.edgeMaterial.opacity = edgesOn ? 0.34 : 0.16;
            item.edgeMaterial.needsUpdate = true;
          }
        }
      }

      requestRender();
    };

    const setActiveModel = (newGroup: THREE.Group) => {
      const currentEngine = engineRef.current;
      if (!currentEngine) return;

      if (currentEngine.modelGroup) {
        scene.remove(currentEngine.modelGroup);
        disposeObject3DTree(currentEngine.modelGroup);
      }

      const indexed = prepareCadModel(newGroup);
      currentEngine.modelGroup = newGroup;
      currentEngine.indexedMeshes = indexed;
      scene.add(newGroup);

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }
      applyAppearance();
    };

    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);

    const loadGlbUrl = (url: string, label: string, revokeAfter: boolean) => {
      setIsLoadingModel(true);
      setLoadError(null);
      gltfLoader.load(
        url,
        (gltf) => {
          if (revokeAfter) URL.revokeObjectURL(url);
          if (disposed) {
            disposeObject3DTree(gltf.scene);
            return;
          }
          setActiveModel(gltf.scene);
          setCustomModelName(label);
          setIsLoadingModel(false);
        },
        undefined,
        () => {
          if (revokeAfter) URL.revokeObjectURL(url);
          if (disposed) return;
          setIsLoadingModel(false);
          setLoadError('Could not read that .glb/.gltf file. Check export format and retry.');
        },
      );
    };

    const restoreProceduralModel = () => {
      setLoadError(null);
      setCustomModelName(null);
      setActiveModel(buildProceduralEntropyRobot());
    };

    const focusCameraOn = (id: string) => {
      const preset = getCameraPreset(id);
      _targetCamPos.set(...preset.position);
      _targetLook.set(...preset.target);
      isTransitioningCamera = true;
      requestRender();
    };

    engineRef.current = {
      scene,
      camera,
      controls,
      modelGroup: null,
      indexedMeshes: [],
      applyAppearance,
      focusCameraOn,
      loadGlbUrl,
      restoreProceduralModel,
    };

    // Load bundled repo .glb if present, otherwise render composite procedural Entropy CAD
    if (BUNDLED_MODEL_ENTRIES.length > 0) {
      const [path, url] = BUNDLED_MODEL_ENTRIES[0];
      loadGlbUrl(url, path.split('/').pop() ?? 'entropy.glb', false);
    } else {
      setActiveModel(buildProceduralEntropyRobot());
    }

    const resizeObserver = new ResizeObserver(() => {
      if (disposed || !mount) return;
      const w = Math.max(mount.clientWidth, 1);
      const h = Math.max(mount.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObserver.observe(mount);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      dracoLoader.dispose();
      if (engineRef.current?.modelGroup) {
        scene.remove(engineRef.current.modelGroup);
        disposeObject3DTree(engineRef.current.modelGroup);
      }
      shadowPlaneGeo.dispose();
      shadowPlaneMat.dispose();
      contactShadowTex.dispose();
      envTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
      engineRef.current = null;
    };
  }, [onWebglError]);

  // Sync subsystem isolation, Ghost Frame, Edges, and smooth camera target without recreating WebGL
  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.applyAppearance();
    eng.focusCameraOn(activeSubsystemId);
  }, [activeSubsystemId]);

  useEffect(() => {
    engineRef.current?.applyAppearance();
  }, [showGhostFrame, showEdges]);

  const handleFilePicked = useCallback((file: File | undefined) => {
    if (!file) return;
    if (!/\.(glb|gltf)$/i.test(file.name)) {
      setLoadError('Please select a binary .glb or .gltf file exported from Onshape or Blender.');
      return;
    }
    const blobUrl = URL.createObjectURL(file);
    engineRef.current?.loadGlbUrl(blobUrl, file.name, true);
  }, []);

  return (
    <div
      className="relative h-full w-full select-none"
      onDragOver={(e) => {
        e.preventDefault();
        setIsDraggingFile(true);
      }}
      onDragLeave={() => setIsDraggingFile(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDraggingFile(false);
        handleFilePicked(e.dataTransfer.files?.[0]);
      }}
      data-testid="cad-viewer-3d"
    >
      {/* Isolated empty mount container for WebGL <canvas> */}
      <div ref={containerRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {/* Drag & Drop Target Highlight */}
      {isDraggingFile && (
        <div className="pointer-events-none absolute inset-4 z-30 flex flex-col items-center justify-center border-2 border-dashed border-[#39FF14] bg-[#050605]/85 text-center">
          <Upload className="mb-2 h-7 w-7 text-[#39FF14]" />
          <p className="font-mono text-xs font-medium text-[#39FF14]">
            Drop Onshape .GLB file to load with Shaded Edges
          </p>
        </div>
      )}

      {/* Top Compact 3D Status & Controls (no backdrop-filter over WebGL) */}
      <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex flex-wrap items-center justify-between gap-1.5 sm:inset-x-4 sm:top-4">
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
          <span className="hidden border border-white/15 bg-[#050605]/92 px-2.5 py-1.5 font-mono text-[11px] text-[#D4DAD5] sm:inline-block">
            {isLoadingModel
              ? 'Loading GLB...'
              : customModelName
                ? `CAD: ${customModelName}`
                : 'CAD: Entropy Preview'}
          </span>

          <button
            type="button"
            onClick={onToggleEdges}
            aria-pressed={showEdges}
            className={`touch-btn inline-flex min-h-[32px] items-center gap-1 border px-2 py-1 font-mono text-[11px] transition-colors sm:px-2.5 ${
              showEdges
                ? 'border-[#39FF14]/70 bg-[#0C0F0D] text-[#39FF14]'
                : 'border-white/15 bg-[#050605]/92 text-[#8B948E] hover:text-[#F3F5F3]'
            }`}
            title="Toggle Onshape Shaded with Edges outline"
          >
            <Box className="h-3 w-3" />
            <span>Edges {showEdges ? 'On' : 'Off'}</span>
          </button>

          <button
            type="button"
            onClick={() => engineRef.current?.focusCameraOn(activeSubsystemId)}
            className="touch-btn inline-flex min-h-[32px] items-center gap-1 border border-white/15 bg-[#050605]/92 px-2 py-1 font-mono text-[11px] text-[#D4DAD5] transition-colors hover:border-[#39FF14] hover:text-[#39FF14] sm:px-2.5"
            title="Re-center 3D orbit camera"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <input
            ref={fileInputRef}
            type="file"
            accept=".glb,.gltf"
            className="hidden"
            onChange={(e) => {
              handleFilePicked(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="touch-btn inline-flex min-h-[32px] items-center gap-1.5 border border-[#39FF14]/60 bg-[#0C0F0D] px-2.5 py-1 font-mono text-[11px] text-[#39FF14] transition-colors hover:bg-[#39FF14] hover:text-[#050605]"
            title="Load your exported Onshape or Blender .glb file directly from your computer"
          >
            <Upload className="h-3 w-3" />
            <span>Load .GLB</span>
          </button>

          {customModelName && (
            <button
              type="button"
              onClick={() => engineRef.current?.restoreProceduralModel()}
              aria-label="Revert to built-in 3D model"
              title="Revert to built-in 3D model"
              className="touch-btn inline-flex min-h-[32px] items-center justify-center border border-white/15 bg-[#050605]/92 px-2 py-1 text-[#8B948E] hover:border-white/40 hover:text-[#F3F5F3]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Compact Orbit Hint at Bottom-Right */}
      <div className="pointer-events-none absolute bottom-3 right-3 z-20 hidden border border-white/10 bg-[#050605]/90 px-2.5 py-1 font-mono text-[10px] text-[#8B948E] sm:block">
        Drag to orbit · Scroll to zoom · Drop .GLB here
      </div>

      {loadError && (
        <div className="absolute bottom-3 left-3 z-20 border border-amber-400/50 bg-[#050605]/95 px-3 py-1.5 font-mono text-[11px] text-amber-300">
          {loadError}
        </div>
      )}
    </div>
  );
}
