// Pure kiosk, pit scouting formatting, and idle watchdog math helpers (Node-testable).

export function buildScoutUrl(origin = '', pathname = '/', robotId = 'entropy') {
  const base = origin ? `${origin.replace(/\/$/, '')}${pathname}` : pathname;
  return `${base}?robot=${encodeURIComponent(robotId)}&view=scout`;
}

export function buildFullShowcaseUrl(origin = '', pathname = '/', robotId = 'entropy') {
  const base = origin ? `${origin.replace(/\/$/, '')}${pathname}` : pathname;
  return `${base}?robot=${encodeURIComponent(robotId)}`;
}

export function photoSrc(file) {
  const safe = String(file || '').replace(/[^a-zA-Z0-9._-]/g, '');
  return `./photos/${safe}`;
}

export function buildYouTubeClipSrc(youtubeId, start = 0, end = null, { autoplay = false } = {}) {
  const safeId = String(youtubeId || '').replace(/[^a-zA-Z0-9_-]/g, '');
  const params = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
  });
  if (Number.isFinite(start) && start > 0) params.set('start', String(Math.floor(start)));
  if (Number.isFinite(end) && end > 0) params.set('end', String(Math.floor(end)));
  if (autoplay) params.set('autoplay', '1');
  return `https://www.youtube-nocookie.com/embed/${safeId}?${params.toString()}`;
}

export function buildCadSnapshotSpecs(robot, binderData) {
  if (!robot || !binderData) return [];
  const specs = [];
  const seen = new Set();
  const push = (spec) => {
    if (!spec?.key || seen.has(spec.key)) return;
    seen.add(spec.key);
    specs.push(spec);
  };

  for (const clip of binderData.BARRACUDA_HERO?.video?.clips || []) {
    if (clip.kind === 'cad' && clip.file && clip.cad) {
      push({ key: clip.file, aspect: 16 / 9, width: 960, ...clip.cad });
    }
  }

  for (const q of binderData.QUALITY_PILLARS || []) {
    if (q.photo?.file && q.photo?.cad) {
      push({ key: q.photo.file, aspect: 4 / 3, width: 760, ...q.photo.cad });
    }
  }

  const subPhotos = binderData.SUBSYSTEM_PHOTOS || {};
  for (const s of robot.subsystems || []) {
    const slots = subPhotos[s.id] || [];
    const baseDir = s.dir || [38, 22];
    const baseZoom = s.zoom || 1.08;
    if (slots[0]?.file) {
      push({
        key: slots[0].file,
        subId: s.id,
        dir: baseDir,
        zoom: baseZoom,
        mech: [1, 1, 1],
        cone: s.id === 'vision',
        aspect: 4 / 3,
        width: 720,
      });
    }
    if (slots[1]?.file) {
      const altAz = baseDir[0] >= 0 ? baseDir[0] - 72 : baseDir[0] + 72;
      const altEl = Math.min(44, Math.max(16, baseDir[1] + 10));
      push({
        key: slots[1].file,
        subId: s.id,
        dir: [altAz, altEl],
        zoom: Math.max(1.0, baseZoom - 0.04),
        mech: s.id === 'intake' ? [0.2, 1, 1] : s.id === 'hood' ? [1, 0.25, 1] : [1, 1, 1],
        explode: s.id === 'shooter' || s.id === 'drive' || s.id === 'bumpers' ? 0.55 : 0,
        cone: s.id === 'vision',
        aspect: 4 / 3,
        width: 720,
      });
    }
  }

  return specs;
}

export function formatScoutSummary(data) {
  const lines = [
    `${data.team} — ${data.robot}`,
    `Event: ${data.event}`,
    '',
    ...data.metrics.map(([k, v]) => `${k}: ${v}`),
  ];
  if (data.quickNotes?.length) {
    lines.push('', 'Notes:', ...data.quickNotes.map((n) => `- ${n}`));
  }
  return lines.join('\n');
}

/**
 * Evaluates kiosk inactivity warning/reset state from elapsed ms since last input.
 * Returns { phase: 'clean' | 'active' | 'warn' | 'reset', remainingSec: number }.
 */
export function evaluateIdleState({ elapsedMs, timeoutMs = 60000, warnMs = 50000, dirty = false }) {
  if (!dirty) return { phase: 'clean', remainingSec: Math.ceil(timeoutMs / 1000) };
  if (elapsedMs >= timeoutMs) return { phase: 'reset', remainingSec: 0 };
  if (elapsedMs >= warnMs) {
    return {
      phase: 'warn',
      remainingSec: Math.max(1, Math.ceil((timeoutMs - elapsedMs) / 1000)),
    };
  }
  return { phase: 'active', remainingSec: Math.ceil((timeoutMs - elapsedMs) / 1000) };
}
