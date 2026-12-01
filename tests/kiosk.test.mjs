import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCadSnapshotSpecs,
  buildFullShowcaseUrl,
  buildScoutUrl,
  buildYouTubeClipSrc,
  evaluateIdleState,
  formatScoutSummary,
  photoSrc,
} from '../src/kiosk-logic.js';
import * as ENTROPY_BINDER from '../src/data/entropy-binder.js';
import * as RE_ENTROPY_BINDER from '../src/data/re-entropy-binder.js';
import { ROBOT as ENTROPY_ROBOT, SUBSYSTEMS } from '../src/robots/entropy.js';
import { ROBOT as RE_ROBOT, SUBSYSTEMS as RE_SUBSYSTEMS } from '../src/robots/re-entropy.js';

const { BARRACUDA_HERO, PIT_SCOUT_DATA, QUALITY_PILLARS, SUBSYSTEM_CLIPS, SUBSYSTEM_PHOTOS } = ENTROPY_BINDER;
const {
  PIT_SCOUT_DATA: RE_SCOUT_DATA,
  QUALITY_PILLARS: RE_QUALITY_PILLARS,
  SUBSYSTEM_PHOTOS: RE_SUBSYSTEM_PHOTOS,
} = RE_ENTROPY_BINDER;

test('scout URLs and photo path sanitization produce deterministic paths', () => {
  assert.equal(
    buildScoutUrl('https://example.run.app/', '/'),
    'https://example.run.app/?robot=entropy&view=scout',
  );
  assert.equal(
    buildScoutUrl('https://example.run.app/', '/', 're-entropy'),
    'https://example.run.app/?robot=re-entropy&view=scout',
  );
  assert.equal(
    buildFullShowcaseUrl('https://example.run.app', '/'),
    'https://example.run.app/?robot=entropy',
  );
  assert.equal(
    buildFullShowcaseUrl('https://example.run.app', '/', 're-entropy'),
    'https://example.run.app/?robot=re-entropy',
  );
  assert.equal(photoSrc('intake-rollers.jpg'), './photos/intake-rollers.jpg');
  assert.equal(photoSrc('../secret?.png'), './photos/..secret.png');
});

test('formatScoutSummary includes key competition metrics', () => {
  const txt = formatScoutSummary(PIT_SCOUT_DATA);
  assert.match(txt, /33\.5 × 33\.5 in/);
  assert.match(txt, /SDS MK4i L2/);
  assert.match(txt, /15 BPS/);
  assert.match(txt, /Removed post-Dalton/);

  const reTxt = formatScoutSummary(RE_SCOUT_DATA);
  assert.match(reTxt, /33\.9 × 33\.9 in/);
  assert.match(reTxt, /SDS MK5n/);
  assert.match(reTxt, /33 BPS/);
});

test('every Worlds and Re-Entropy subsystem has 2 photo slots and qualities has 4 numbered entries', () => {
  for (const s of SUBSYSTEMS) {
    assert.ok(Array.isArray(SUBSYSTEM_PHOTOS[s.id]), `missing photo array for ${s.id}`);
    assert.equal(SUBSYSTEM_PHOTOS[s.id].length, 2, `expected 2 photo slots for ${s.id}`);
  }
  for (const s of RE_SUBSYSTEMS) {
    assert.ok(Array.isArray(RE_SUBSYSTEM_PHOTOS[s.id]), `missing Re-Entropy photo array for ${s.id}`);
    assert.equal(RE_SUBSYSTEM_PHOTOS[s.id].length, 2, `expected 2 Re-Entropy photo slots for ${s.id}`);
  }
  assert.equal(QUALITY_PILLARS.length, 4);
  assert.deepEqual(QUALITY_PILLARS.map((q) => q.index), ['01', '02', '03', '04']);
  assert.equal(RE_QUALITY_PILLARS.length, 4);
  assert.deepEqual(RE_QUALITY_PILLARS.map((q) => q.index), ['01', '02', '03', '04']);
});

test('evaluateIdleState obeys clean / warn at 50s / reset at 60s transitions', () => {
  assert.deepEqual(evaluateIdleState({ elapsedMs: 55000, dirty: false }), {
    phase: 'clean',
    remainingSec: 60,
  });
  assert.equal(evaluateIdleState({ elapsedMs: 49999, dirty: true }).phase, 'active');
  assert.deepEqual(evaluateIdleState({ elapsedMs: 50000, dirty: true }), {
    phase: 'warn',
    remainingSec: 10,
  });
  assert.deepEqual(evaluateIdleState({ elapsedMs: 56200, dirty: true }), {
    phase: 'warn',
    remainingSec: 4,
  });
  assert.deepEqual(evaluateIdleState({ elapsedMs: 60000, dirty: true }), {
    phase: 'reset',
    remainingSec: 0,
  });
});

test('Entropy Behind the Bumpers clips produce valid nocookie embed URLs and subsystem links', () => {
  assert.equal(BARRACUDA_HERO.video.youtubeId, 'isSICv9wC9A');
  assert.ok(BARRACUDA_HERO.video.clips.length >= 6);
  const intakeUrl = buildYouTubeClipSrc(
    SUBSYSTEM_CLIPS.intake.youtubeId,
    SUBSYSTEM_CLIPS.intake.start,
    SUBSYSTEM_CLIPS.intake.end,
    { autoplay: true },
  );
  assert.equal(
    intakeUrl,
    'https://www.youtube-nocookie.com/embed/isSICv9wC9A?rel=0&modestbranding=1&playsinline=1&start=27&end=81&autoplay=1',
  );
  assert.equal(SUBSYSTEM_CLIPS.shooter.start, 185);
  assert.equal(SUBSYSTEM_CLIPS.vision.end, 316);
});

test('buildCadSnapshotSpecs covers all quality pillars, subsystem cards, and Re-Entropy CAD showcase', () => {
  const entropySpecs = buildCadSnapshotSpecs({ ...ENTROPY_ROBOT, subsystems: SUBSYSTEMS }, ENTROPY_BINDER);
  assert.equal(entropySpecs.length, QUALITY_PILLARS.length + SUBSYSTEMS.length * 2);
  assert.ok(entropySpecs.some((s) => s.key === 'quality-geometry.jpg'));
  assert.ok(entropySpecs.some((s) => s.key === 'intake-rollers.jpg' && s.subId === 'intake'));

  const reSpecs = buildCadSnapshotSpecs({ ...RE_ROBOT, subsystems: RE_SUBSYSTEMS }, RE_ENTROPY_BINDER);
  assert.equal(
    reSpecs.length,
    RE_ENTROPY_BINDER.BARRACUDA_HERO.video.clips.length + RE_QUALITY_PILLARS.length + RE_SUBSYSTEMS.length * 2,
  );
  assert.ok(reSpecs.some((s) => s.key === 're-hero-overview.jpg' && s.aspect > 1.7));
  assert.ok(reSpecs.some((s) => s.key === 're-quality-shooter.jpg' && s.subId === 'shooter'));
});

