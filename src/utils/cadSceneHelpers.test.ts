import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  classifyMeshNameChain,
  getCameraPreset,
  inferSubsystemFromNormalizedBounds,
  normalizeAndGroundObject,
} from './cadSceneHelpers';

test('classifyMeshNameChain matches Onshape assembly & part naming conventions', () => {
  assert.equal(classifyMeshNameChain(['Main_Assembly', 'MK4i_Swerve_FL']), 'drivebase');
  assert.equal(classifyMeshNameChain(['Drum_Shooter_Asm', 'Flywheel_Rim']), 'shooter');
  assert.equal(classifyMeshNameChain(['Roller_Floor_Bed', 'Silicone_Tube_1']), 'indexer');
  assert.equal(classifyMeshNameChain(['Extending_Hopper', 'Hex_Poly_Wall']), 'hopper');
  assert.equal(classifyMeshNameChain(['Over_Bumper_Intake', 'Compliant_4in']), 'intake');
  assert.equal(classifyMeshNameChain(['Climber_In_A_Box', 'Hook_Spool']), 'climber');
  assert.equal(classifyMeshNameChain(['Main_Assembly', 'Part_42']), null);
});

test('inferSubsystemFromNormalizedBounds maps anonymous meshes into spatial robot zones', () => {
  assert.equal(inferSubsystemFromNormalizedBounds({ x: 0.2, y: 0.1, z: 0.2 }), 'drivebase');
  assert.equal(inferSubsystemFromNormalizedBounds({ x: 0, y: 0.75, z: -0.3 }), 'shooter');
  assert.equal(inferSubsystemFromNormalizedBounds({ x: 0, y: 0.35, z: 0.78 }), 'intake');
  assert.equal(inferSubsystemFromNormalizedBounds({ x: 0.65, y: 0.45, z: 0.1 }), 'hopper');
  assert.equal(inferSubsystemFromNormalizedBounds({ x: 0, y: 0.35, z: 0.05 }), 'indexer');
});

test('normalizeAndGroundObject centers X/Z and places bottom flush at y=0', () => {
  const group = new THREE.Group();
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(10, 4, 8),
    new THREE.MeshStandardMaterial({ color: 0xffffff }),
  );
  box.position.set(12, 6, -4);
  group.add(box);

  normalizeAndGroundObject(group, 2.0);
  const resultBox = new THREE.Box3().setFromObject(group);
  const center = new THREE.Vector3();
  const size = new THREE.Vector3();
  resultBox.getCenter(center);
  resultBox.getSize(size);

  assert.ok(Math.abs(center.x) < 1e-4);
  assert.ok(Math.abs(center.z) < 1e-4);
  assert.ok(Math.abs(resultBox.min.y) < 1e-4);
  assert.ok(Math.abs(Math.max(size.x, size.y, size.z) - 2.0) < 1e-4);
});

test('getCameraPreset falls back safely to overview preset on unknown id', () => {
  const overview = getCameraPreset('overview');
  const unknown = getCameraPreset('nonexistent');
  assert.deepEqual(unknown, overview);
});
