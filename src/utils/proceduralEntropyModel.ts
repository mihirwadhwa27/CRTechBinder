import * as THREE from 'three';
import type { AssignedSubsystemId } from './cadSceneHelpers';

function tagSubtree(group: THREE.Object3D, subsystem: AssignedSubsystemId): void {
  group.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.userData.subsystem = subsystem;
    }
  });
}

function makeMat(
  color: number,
  options: {
    metalness?: number;
    roughness?: number;
    opacity?: number;
    transparent?: boolean;
  } = {},
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    metalness: options.metalness ?? 0.55,
    roughness: options.roughness ?? 0.4,
    opacity: options.opacity ?? 1,
    transparent: options.transparent ?? false,
  });
}

/**
 * Builds a composite multi-part 3D representation of FRC 1002 Entropy
 * organized into named subsystem groups so Onshape-style Shaded-with-Edges
 * isolation and Ghost Frame highlighting work immediately out of the box.
 */
export function buildProceduralEntropyRobot(): THREE.Group {
  const root = new THREE.Group();
  root.name = 'Entropy_2026_Assembly';

  // Shared mechanical dimensions (meters-ish studio units before normalization)
  const frameW = 0.72; // X width
  const frameL = 0.78; // Z depth (+Z is intake front, -Z is shooter rear)
  const tubeH = 0.05;

  // ------------------------------------------------------------------
  // 01. DRIVEBASE (Bumper perimeter, frame rails, 4x MK4i swerve, Brain Pan)
  // ------------------------------------------------------------------
  const drivebase = new THREE.Group();
  drivebase.name = '01_Drivebase_Assembly';

  const matteAlum = makeMat(0x2a302c, { metalness: 0.72, roughness: 0.35 });
  const brightAlum = makeMat(0x9ca6a0, { metalness: 0.85, roughness: 0.25 });
  const bumperMat = makeMat(0x161918, { metalness: 0.12, roughness: 0.78 });
  const accentGreen = makeMat(0x39ff14, { metalness: 0.25, roughness: 0.32 });
  const brainPanMat = makeMat(0x1d2420, { metalness: 0.1, roughness: 0.45 });

  // Outer perimeter bumpers (U-shaped + rear rail)
  const bumperSideGeo = new THREE.BoxGeometry(0.085, 0.12, frameL + 0.16);
  const leftBumper = new THREE.Mesh(bumperSideGeo, bumperMat);
  leftBumper.position.set(-frameW / 2 - 0.045, 0.085, 0);
  const rightBumper = new THREE.Mesh(bumperSideGeo, bumperMat);
  rightBumper.position.set(frameW / 2 + 0.045, 0.085, 0);
  const bumperFrontGeo = new THREE.BoxGeometry(frameW + 0.175, 0.12, 0.085);
  const frontBumper = new THREE.Mesh(bumperFrontGeo, bumperMat);
  frontBumper.position.set(0, 0.085, frameL / 2 + 0.045);
  const rearBumper = new THREE.Mesh(bumperFrontGeo, bumperMat);
  rearBumper.position.set(0, 0.085, -frameL / 2 - 0.045);
  drivebase.add(leftBumper, rightBumper, frontBumper, rearBumper);

  // Subtle neon team stripe on bumper outer edge
  const stripeGeo = new THREE.BoxGeometry(0.012, 0.018, frameL + 0.162);
  const leftStripe = new THREE.Mesh(stripeGeo, accentGreen);
  leftStripe.position.set(-frameW / 2 - 0.086, 0.115, 0);
  const rightStripe = new THREE.Mesh(stripeGeo, accentGreen);
  rightStripe.position.set(frameW / 2 + 0.086, 0.115, 0);
  drivebase.add(leftStripe, rightStripe);

  // Frame rails & Brain Pan bellypan
  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(frameW - 0.04, 0.016, frameL - 0.04), matteAlum);
  basePlate.position.set(0, 0.06, 0);
  const brainPan = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.036, 0.42), brainPanMat);
  brainPan.position.set(0, 0.038, -0.04);
  drivebase.add(basePlate, brainPan);

  // 4x SDS MK4i Swerve Modules + Kraken X60 stacks
  const cornerOffsets: [number, number][] = [
    [-frameW / 2 + 0.085, frameL / 2 - 0.085],
    [frameW / 2 - 0.085, frameL / 2 - 0.085],
    [-frameW / 2 + 0.085, -frameL / 2 + 0.085],
    [frameW / 2 - 0.085, -frameL / 2 + 0.085],
  ];
  const wheelGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.038, 24);
  wheelGeo.rotateZ(Math.PI / 2);
  const podPlateGeo = new THREE.BoxGeometry(0.13, 0.018, 0.13);
  const motorGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.072, 18);

  for (const [cx, cz] of cornerOffsets) {
    const wheel = new THREE.Mesh(wheelGeo, makeMat(0x111412, { metalness: 0.05, roughness: 0.85 }));
    wheel.position.set(cx, 0.05, cz);
    const podPlate = new THREE.Mesh(podPlateGeo, brightAlum);
    podPlate.position.set(cx, 0.095, cz);
    const driveMotor = new THREE.Mesh(motorGeo, matteAlum);
    driveMotor.position.set(cx, 0.145, cz);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.01, 16), accentGreen);
    cap.position.set(cx, 0.184, cz);
    drivebase.add(wheel, podPlate, driveMotor, cap);
  }

  // Side vertical frame uprights supporting upper shooter/hopper
  const railGeo = new THREE.BoxGeometry(tubeH, 0.46, tubeH);
  const leftUpright = new THREE.Mesh(railGeo, matteAlum);
  leftUpright.position.set(-frameW / 2 + 0.04, 0.3, -0.22);
  const rightUpright = new THREE.Mesh(railGeo, matteAlum);
  rightUpright.position.set(frameW / 2 - 0.04, 0.3, -0.22);
  drivebase.add(leftUpright, rightUpright);

  tagSubtree(drivebase, 'drivebase');
  root.add(drivebase);

  // ------------------------------------------------------------------
  // 03. INDEXER FLOOR (5 belted silicone roller tubes + gap-fill wheels)
  // ------------------------------------------------------------------
  const indexer = new THREE.Group();
  indexer.name = '03_Indexer_Floor_Assembly';

  const rollerMat = makeMat(0x52615a, { metalness: 0.1, roughness: 0.72 });
  const polyHubMat = makeMat(0x8fa399, { metalness: 0.35, roughness: 0.4 });
  const rollerTubeGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.56, 20);
  rollerTubeGeo.rotateZ(Math.PI / 2);

  for (let i = 0; i < 5; i++) {
    const z = 0.24 - i * 0.105;
    const y = 0.145 + i * 0.02;
    const roller = new THREE.Mesh(rollerTubeGeo, rollerMat);
    roller.position.set(0, y, z);
    const pulleyL = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.016, 18), polyHubMat);
    pulleyL.rotation.z = Math.PI / 2;
    pulleyL.position.set(-0.29, y, z);
    const pulleyR = pulleyL.clone();
    pulleyR.position.set(0.29, y, z);
    indexer.add(roller, pulleyL, pulleyR);
  }

  // Indexer X44 drive motor tucked beside rollers
  const idxMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.068, 16), matteAlum);
  idxMotor.rotation.z = Math.PI / 2;
  idxMotor.position.set(-0.31, 0.23, -0.15);
  indexer.add(idxMotor);

  tagSubtree(indexer, 'indexer');
  root.add(indexer);

  // ------------------------------------------------------------------
  // 04. EXTENDING HOPPER (Honeycomb 1/4 in polycarbonate walls & rails)
  // ------------------------------------------------------------------
  const hopper = new THREE.Group();
  hopper.name = '04_Extending_Hopper_Assembly';

  const polyPanelMat = makeMat(0x6c7a74, {
    metalness: 0.08,
    roughness: 0.22,
    opacity: 0.74,
    transparent: true,
  });
  const railAlumMat = makeMat(0x7c8780, { metalness: 0.8, roughness: 0.3 });

  const sideWallGeo = new THREE.BoxGeometry(0.014, 0.28, 0.52);
  const hopperL = new THREE.Mesh(sideWallGeo, polyPanelMat);
  hopperL.position.set(-0.31, 0.33, 0.04);
  hopperL.rotation.z = 0.12;
  const hopperR = new THREE.Mesh(sideWallGeo, polyPanelMat);
  hopperR.position.set(0.31, 0.33, 0.04);
  hopperR.rotation.z = -0.12;

  const frontLip = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.16, 0.014), polyPanelMat);
  frontLip.position.set(0, 0.31, 0.31);
  frontLip.rotation.x = -0.22;

  // Shoulder-bolt slide rails
  const slideRailGeo = new THREE.BoxGeometry(0.024, 0.024, 0.56);
  const railL = new THREE.Mesh(slideRailGeo, railAlumMat);
  railL.position.set(-0.325, 0.44, 0.04);
  const railR = new THREE.Mesh(slideRailGeo, railAlumMat);
  railR.position.set(0.325, 0.44, 0.04);

  hopper.add(hopperL, hopperR, frontLip, railL, railR);
  tagSubtree(hopper, 'hopper');
  root.add(hopper);

  // ------------------------------------------------------------------
  // 05. INTAKE & PIVOT (4 in compliant rollers + 2-bolt poly side plates)
  // ------------------------------------------------------------------
  const intake = new THREE.Group();
  intake.name = '05_Intake_Pivot_Assembly';

  const intakePlateMat = makeMat(0x3a443f, { metalness: 0.15, roughness: 0.48 });
  const compliantMat = makeMat(0x28c712, { metalness: 0.08, roughness: 0.68 });

  const intakeSideGeo = new THREE.BoxGeometry(0.018, 0.17, 0.34);
  const inPlateL = new THREE.Mesh(intakeSideGeo, intakePlateMat);
  inPlateL.position.set(-0.31, 0.21, 0.48);
  inPlateL.rotation.x = 0.22;
  const inPlateR = new THREE.Mesh(intakeSideGeo, intakePlateMat);
  inPlateR.position.set(0.31, 0.21, 0.48);
  inPlateR.rotation.x = 0.22;

  // Deadaxle shaft & compliant wheel stack
  const hexShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.64, 6),
    brightAlum,
  );
  hexShaft.rotation.z = Math.PI / 2;
  hexShaft.position.set(0, 0.19, 0.56);
  intake.add(inPlateL, inPlateR, hexShaft);

  const wheelRingGeo = new THREE.CylinderGeometry(0.051, 0.051, 0.036, 20);
  wheelRingGeo.rotateZ(Math.PI / 2);
  for (let i = 0; i < 8; i++) {
    const wx = -0.245 + i * 0.07;
    const compliantWheel = new THREE.Mesh(wheelRingGeo, compliantMat);
    compliantWheel.position.set(wx, 0.19, 0.56);
    intake.add(compliantWheel);
  }

  // Secondary 2 in redirect shaft + Hopper Cam blocks
  const redirectRoller = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 0.58, 18),
    rollerMat,
  );
  redirectRoller.rotation.z = Math.PI / 2;
  redirectRoller.position.set(0, 0.27, 0.41);
  const camBlockL = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.09, 0.055), brightAlum);
  camBlockL.position.set(-0.315, 0.31, 0.33);
  const camBlockR = camBlockL.clone();
  camBlockR.position.x = 0.315;
  intake.add(redirectRoller, camBlockL, camBlockR);

  tagSubtree(intake, 'intake');
  root.add(intake);

  // ------------------------------------------------------------------
  // 02. DRUM SHOOTER (2-part steel/Al flywheel, drum, hood & Sushi rollers)
  // ------------------------------------------------------------------
  const shooter = new THREE.Group();
  shooter.name = '02_Drum_Shooter_Assembly';

  const drumMat = makeMat(0x556873, { metalness: 0.78, roughness: 0.26 });
  const steelFlywheelMat = makeMat(0xd4c31b, { metalness: 0.72, roughness: 0.24 });
  const hoodMat = makeMat(0x212724, { metalness: 0.52, roughness: 0.38 });

  // Main shooter drum
  const mainDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(0.072, 0.072, 0.52, 28),
    drumMat,
  );
  mainDrum.rotation.z = Math.PI / 2;
  mainDrum.position.set(0, 0.54, -0.2);

  // Side high-inertia steel flywheel
  const flywheelRim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.095, 0.024, 28),
    steelFlywheelMat,
  );
  flywheelRim.rotation.z = Math.PI / 2;
  flywheelRim.position.set(0.31, 0.54, -0.2);

  // 2x Kraken X60 shooter drive motors
  const shootMotorGeo = new THREE.CylinderGeometry(0.034, 0.034, 0.078, 18);
  shootMotorGeo.rotateZ(Math.PI / 2);
  const sMotorL = new THREE.Mesh(shootMotorGeo, matteAlum);
  sMotorL.position.set(-0.31, 0.5, -0.18);
  const sMotorR = new THREE.Mesh(shootMotorGeo, matteAlum);
  sMotorR.position.set(-0.31, 0.44, -0.27);

  // Adjustable hood plates & upper backspin Sushi roller
  const hoodSideGeo = new THREE.BoxGeometry(0.016, 0.2, 0.26);
  const hoodL = new THREE.Mesh(hoodSideGeo, hoodMat);
  hoodL.position.set(-0.275, 0.66, -0.22);
  hoodL.rotation.x = 0.42;
  const hoodR = new THREE.Mesh(hoodSideGeo, hoodMat);
  hoodR.position.set(0.275, 0.66, -0.22);
  hoodR.rotation.x = 0.42;
  const hoodArch = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.018, 0.24), hoodMat);
  hoodArch.position.set(0, 0.72, -0.27);
  hoodArch.rotation.x = 0.48;

  const backspinRoller = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.026, 0.52, 20),
    compliantMat,
  );
  backspinRoller.rotation.z = Math.PI / 2;
  backspinRoller.position.set(0, 0.68, -0.14);

  // Kicker roller below shooter drum
  const kickerRoller = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.026, 0.5, 18),
    rollerMat,
  );
  kickerRoller.rotation.z = Math.PI / 2;
  kickerRoller.position.set(0, 0.41, -0.26);

  shooter.add(
    mainDrum,
    flywheelRim,
    sMotorL,
    sMotorR,
    hoodL,
    hoodR,
    hoodArch,
    backspinRoller,
    kickerRoller,
  );
  tagSubtree(shooter, 'shooter');
  root.add(shooter);

  // ------------------------------------------------------------------
  // 06. CLIMBER (4 x 2.5 in compact tower tube & hook tucked beside shooter)
  // ------------------------------------------------------------------
  const climber = new THREE.Group();
  climber.name = '06_Climber_Module';

  const climberMat = makeMat(0x525d57, { metalness: 0.78, roughness: 0.3 });
  const mast = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.46, 0.055), climberMat);
  mast.position.set(-0.34, 0.46, -0.31);
  const hook = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.065, 0.09), accentGreen);
  hook.position.set(-0.34, 0.7, -0.33);
  climber.add(mast, hook);

  tagSubtree(climber, 'climber');
  root.add(climber);

  return root;
}
