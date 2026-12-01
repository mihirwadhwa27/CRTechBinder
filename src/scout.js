import { renderQrSvg } from './qr.js';
import { PIT_SCOUT_DATA as ENTROPY_SCOUT_DATA } from './data/entropy-binder.js';
import {
  buildFullShowcaseUrl,
  buildScoutUrl,
  buildYouTubeClipSrc,
  evaluateIdleState,
  formatScoutSummary,
} from './kiosk-logic.js';

const reduceMotionMq = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const cadSnapshots = new Map();
const snapshotListeners = new Set();

export function setCadSnapshots(map = {}) {
  cadSnapshots.clear();
  for (const [k, v] of Object.entries(map)) {
    if (v) cadSnapshots.set(k, v);
  }
  for (const fn of snapshotListeners) fn();
}

export function getCadSnapshot(key) {
  return cadSnapshots.get(key) || null;
}

function subscribeCadSnapshots(fn) {
  snapshotListeners.add(fn);
  return () => snapshotListeners.delete(fn);
}

function animateModalOpen(modal) {
  modal.classList.remove('is-closing');
  modal.hidden = false;
  modal.classList.remove('is-open');
  void modal.offsetWidth;
  modal.classList.add('is-open');
}

function animateModalClose(modal, onDone) {
  if (modal.hidden) return;
  modal.classList.remove('is-open');
  if (reduceMotionMq()) {
    modal.classList.remove('is-closing');
    modal.hidden = true;
    onDone?.();
    return;
  }
  modal.classList.add('is-closing');
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    modal.classList.remove('is-closing');
    modal.hidden = true;
    onDone?.();
  };
  const card = modal.querySelector('.kiosk-card');
  const timer = setTimeout(finish, 260);
  card?.addEventListener(
    'animationend',
    () => {
      clearTimeout(timer);
      finish();
    },
    { once: true },
  );
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function makeWireframeSvg(slot, aspect = '4 / 3') {
  const ns = 'http://www.w3.org/2000/svg';
  const isWide = aspect === '16 / 9';
  const w = isWide ? 640 : 400;
  const h = isWide ? 360 : 300;
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('b-wireframe-svg');

  const g = document.createElementNS(ns, 'g');
  g.setAttribute('fill', 'none');
  g.setAttribute('stroke', 'currentColor');

  const add = (name, attrs) => {
    const n = document.createElementNS(ns, name);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
    g.append(n);
    return n;
  };

  // 1002 CircuitRunners PCB-inspired border traces & crosshair
  add('rect', { x: 14, y: 14, width: w - 28, height: h - 28, 'stroke-opacity': '0.28', 'stroke-width': '1' });
  add('polyline', { points: `14,${isWide ? 54 : 44} 38,${isWide ? 54 : 44} 52,${isWide ? 68 : 56}`, 'stroke-opacity': '0.32', 'stroke-width': '1' });
  add('circle', { cx: 54, cy: isWide ? 70 : 58, r: 2.5, 'stroke-opacity': '0.55', 'stroke-width': '1.2' });
  add('polyline', { points: `${w - 14},${h - (isWide ? 54 : 44)} ${w - 38},${h - (isWide ? 54 : 44)} ${w - 52},${h - (isWide ? 68 : 56)}`, 'stroke-opacity': '0.32', 'stroke-width': '1' });
  add('circle', { cx: w - 54, cy: h - (isWide ? 70 : 58), r: 2.5, 'stroke-opacity': '0.55', 'stroke-width': '1.2' });
  add('line', { x1: 14, y1: h / 2, x2: w - 14, y2: h / 2, 'stroke-opacity': '0.12', 'stroke-dasharray': '4 6' });
  add('line', { x1: w / 2, y1: 14, x2: w / 2, y2: h - 14, 'stroke-opacity': '0.12', 'stroke-dasharray': '4 6' });

  // Schematic mechanism reticle in center
  const cx = w / 2, cy = h / 2 - 6;
  add('circle', { cx, cy, r: isWide ? 64 : 46, 'stroke-opacity': '0.45', 'stroke-width': '1.25' });
  add('circle', { cx, cy, r: isWide ? 24 : 18, 'stroke-opacity': '0.35', 'stroke-dasharray': '3 4', 'stroke-width': '1' });
  add('rect', {
    x: cx - (isWide ? 104 : 74),
    y: cy - (isWide ? 42 : 30),
    width: isWide ? 208 : 148,
    height: isWide ? 84 : 60,
    'stroke-opacity': '0.25',
    'stroke-width': '1',
  });
  add('line', { x1: cx - 18, y1: cy, x2: cx + 18, y2: cy, 'stroke-opacity': '0.7', 'stroke-width': '1.2' });
  add('line', { x1: cx, y1: cy - 18, x2: cx, y2: cy + 18, 'stroke-opacity': '0.7', 'stroke-width': '1.2' });

  svg.append(g);
  return svg;
}

/**
 * Renders a sponsor-ready CAD & engineering visual frame:
 * - Shows a clean schematic preview while the WebGL CAD model finishes loading
 * - Auto-populates with crisp studio CAD renders captured directly from the live 3D Stage
 */
export function createPhotoFrame(slot, { aspect = '4 / 3', interactive = false, onOpen } = {}) {
  const tagName = interactive ? 'button' : 'figure';
  const frame = el(tagName, interactive ? 'b-photo-tile' : 'b-photo-frame');
  if (interactive) {
    frame.type = 'button';
    frame.setAttribute('aria-label', `Enlarge CAD view: ${slot.title}`);
    frame.onclick = () => onOpen?.(frame);
  }
  frame.style.aspectRatio = aspect;

  const wire = el('div', 'b-wireframe');
  wire.append(makeWireframeSvg(slot, aspect));

  const meta = el('div', 'b-wire-meta');
  meta.append(
    el('span', 'b-wire-tag', slot.tag || 'CAD ASSEMBLY'),
    el('strong', 'b-wire-title', slot.title),
  );
  wire.append(meta);

  const img = document.createElement('img');
  img.alt = `${slot.title} — ${slot.caption}`;
  img.loading = 'lazy';
  img.decoding = 'async';
  img.className = 'b-photo-img is-cad-render';
  img.hidden = true;

  const applySnapshot = () => {
    const snap = getCadSnapshot(slot.file);
    if (!snap) return;
    img.src = snap;
    img.hidden = false;
    wire.hidden = true;
    frame.classList.add('has-photo');
  };

  applySnapshot();
  if (!getCadSnapshot(slot.file)) {
    const unsub = subscribeCadSnapshots(() => {
      if (!frame.isConnected && !document.body.contains(frame)) return;
      if (getCadSnapshot(slot.file)) {
        applySnapshot();
        unsub();
      }
    });
  }

  frame.append(wire, img);
  return frame;
}

export function createClipEmbedFrame(clip, { aspect = '16 / 9', autoplay = false } = {}) {
  const frame = el('div', 'a-clip-frame');
  frame.style.aspectRatio = aspect;

  if (clip?.kind === 'cad') {
    frame.append(createPhotoFrame(clip, { aspect, interactive: false }));
    return frame;
  }

  if (clip?.kind === 'youtube' || clip?.youtubeId) {
    const iframe = document.createElement('iframe');
    iframe.className = 'a-video-iframe';
    iframe.src = buildYouTubeClipSrc(clip.youtubeId, clip.start, clip.end, { autoplay });
    iframe.title = clip.title || 'Entropy Video Clip';
    iframe.loading = autoplay ? 'eager' : 'lazy';
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.allow =
      'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    iframe.allowFullscreen = true;
    frame.append(iframe);
    return frame;
  }

  const video = document.createElement('video');
  video.className = 'a-video-el';
  video.src = clip?.src || '';
  video.controls = true;
  video.loop = true;
  video.muted = true;
  video.playsInline = true;
  video.preload = 'metadata';
  video.setAttribute('aria-label', clip?.title || 'Robot highlight clip');
  if (autoplay && !reduceMotionMq()) video.autoplay = true;
  frame.append(video);
  return frame;
}

/**
 * Horizontal widescreen showcase band (Barracuda style) supporting curated YouTube chapter clips,
 * interactive CAD angle reels, and local MP4 highlight clips.
 */
export function createVideoBanner({ src, youtubeId, title, subtitle, clips }, { onOpenClipLightbox } = {}) {
  const wrap = el('div', 'a-video-wrap');

  if (Array.isArray(clips) && clips.length > 0) {
    const shell = el('div', 'a-video-shell is-clip-mode');
    const stage = el('div', 'a-video-stage');
    const host = el('div', 'a-clip-host');
    const captionEl = el('p', 'a-clip-summary');
    const timeEl = el('span', 'a-clip-time');
    const tabRow = el('div', 'a-clip-tabs');
    tabRow.setAttribute('role', 'tablist');
    tabRow.setAttribute('aria-label', `${title || 'Robot'} showcase clips`);

    let activeIdx = 0;

    const controls = el('div', 'a-video-controls');
    const expandBtn = el('button', 'a-vid-btn', 'Theater View');
    expandBtn.type = 'button';
    expandBtn.onclick = () => onOpenClipLightbox?.(clips, activeIdx, expandBtn);
    controls.append(expandBtn);

    const selectClip = (idx, animate = false) => {
      activeIdx = Math.max(0, Math.min(idx, clips.length - 1));
      const clip = clips[activeIdx];
      const nextFrame = createClipEmbedFrame(clip, { aspect: '16 / 9', autoplay: animate });
      if (animate && !reduceMotionMq()) {
        nextFrame.classList.add('is-media-entering');
      }
      host.replaceChildren(nextFrame);
      captionEl.textContent = clip.caption || clip.title || title;
      timeEl.textContent = clip.timeLabel || '';
      for (const btn of tabRow.children) {
        const on = Number(btn.dataset.clipIdx) === activeIdx;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-selected', on ? 'true' : 'false');
      }
    };

    clips.forEach((clip, idx) => {
      const btn = el('button', 'a-clip-tab');
      btn.type = 'button';
      btn.role = 'tab';
      btn.dataset.clipIdx = String(idx);
      btn.append(
        el('span', 'a-clip-tab-label', clip.label || clip.title),
        el('span', 'a-clip-tab-time', clip.timeLabel || ''),
      );
      btn.onclick = () => selectClip(idx, true);
      tabRow.append(btn);
    });

    selectClip(0, false);
    stage.append(host, controls);
    shell.append(stage);

    const clipBar = el('div', 'a-clip-bar');
    const clipHead = el('div', 'a-clip-head');
    clipHead.append(
      el('span', 'a-video-kicker', subtitle || 'HIGHLIGHT & CAD CLIPS'),
      timeEl,
    );
    clipBar.append(clipHead, captionEl, tabRow);
    wrap.append(shell, clipBar);
    return wrap;
  }

  const shell = el('div', 'a-video-shell');
  const stage = el('div', 'a-video-stage');

  const schematic = el('div', 'a-video-fallback');
  schematic.append(makeWireframeSvg({ title }, '16 / 9'));
  const badge = el('div', 'a-video-fallback-copy');
  badge.append(
    el('span', 'a-video-kicker', subtitle || 'CAD & TELEMETRY OVERVIEW'),
    el('strong', 'a-video-title', title),
  );
  schematic.append(badge);

  const video = document.createElement('video');
  video.className = 'a-video-el';
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = 'metadata';
  video.setAttribute('aria-label', title);
  const reduceMotion = reduceMotionMq();
  if (!reduceMotion) video.autoplay = true;
  video.hidden = true;

  let hasVideo = false;
  let playing = !reduceMotion;

  const controls = el('div', 'a-video-controls');
  const playBtn = el('button', 'a-vid-btn', playing ? 'Pause Reel' : 'Play Reel');
  playBtn.type = 'button';
  playBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');

  const muteBtn = el('button', 'a-vid-btn', 'Audio: Muted');
  muteBtn.type = 'button';
  muteBtn.setAttribute('aria-pressed', 'true');
  muteBtn.hidden = true;

  const syncState = () => {
    shell.classList.toggle('is-paused', !playing);
    playBtn.textContent = playing ? 'Pause Reel' : 'Play Reel';
    playBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
  };

  playBtn.onclick = () => {
    playing = !playing;
    if (hasVideo) {
      if (playing) video.play().catch(() => {});
      else video.pause();
    }
    syncState();
  };

  muteBtn.onclick = () => {
    video.muted = !video.muted;
    muteBtn.textContent = video.muted ? 'Audio: Muted' : 'Audio: On';
    muteBtn.setAttribute('aria-pressed', video.muted ? 'true' : 'false');
  };

  video.onloadeddata = () => {
    hasVideo = true;
    video.hidden = false;
    schematic.hidden = true;
    muteBtn.hidden = false;
    if (playing) video.play().catch(() => {});
  };
  video.onerror = () => {
    hasVideo = false;
    video.hidden = true;
    schematic.hidden = false;
    muteBtn.hidden = true;
  };
  if (youtubeId && !src) {
    stage.append(createClipEmbedFrame({ kind: 'youtube', youtubeId, title }));
  } else if (src) {
    video.src = src;
    controls.append(playBtn, muteBtn);
    stage.append(schematic, video, controls);
  } else {
    stage.append(schematic);
  }

  shell.append(stage);
  wrap.append(shell);
  syncState();
  return wrap;
}

/**
 * Full-screen accessible Photo & Clip Lightbox Modal supporting Prev/Next, ArrowLeft/ArrowRight, Esc, and focus return.
 */
export function createLightbox() {
  const modal = document.getElementById('photo-lightbox');
  if (!modal) return { open() {}, close() {}, isOpen: () => false };

  let slots = [];
  let idx = 0;
  let returnFocusEl = null;

  const frameHost = modal.querySelector('#lb-frame');
  const titleEl = modal.querySelector('#lb-title');
  const capEl = modal.querySelector('#lb-caption');
  const countEl = modal.querySelector('#lb-count');
  const closeBtn = modal.querySelector('#lb-close');
  const prevBtn = modal.querySelector('#lb-prev');
  const nextBtn = modal.querySelector('#lb-next');

  const isClipSlot = (slot) =>
    Boolean(slot && (slot.kind === 'youtube' || slot.kind === 'video' || slot.youtubeId));

  const render = (animateStep = false) => {
    const slot = slots[idx];
    if (!slot) return;
    if (isClipSlot(slot)) {
      frameHost.replaceChildren(createClipEmbedFrame(slot, { aspect: '16 / 9', autoplay: true }));
    } else {
      frameHost.replaceChildren(createPhotoFrame(slot, { aspect: '16 / 9', interactive: false }));
    }
    if (animateStep && !reduceMotionMq()) {
      frameHost.classList.remove('lb-stage-enter');
      void frameHost.offsetWidth;
      frameHost.classList.add('lb-stage-enter');
    }
    titleEl.textContent = slot.timeLabel ? `${slot.title} (${slot.timeLabel})` : slot.title;
    capEl.textContent = slot.caption || '';
    countEl.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(slots.length).padStart(2, '0')}`;
    const single = slots.length <= 1;
    prevBtn.disabled = single;
    nextBtn.disabled = single;
  };

  const step = (d) => {
    if (slots.length <= 1) return;
    idx = (idx + d + slots.length) % slots.length;
    render(true);
  };

  const close = () => {
    if (modal.hidden) return;
    const focusTarget = returnFocusEl;
    returnFocusEl = null;
    animateModalClose(modal, () => {
      frameHost.replaceChildren();
      document.body.classList.remove('has-modal');
      if (focusTarget && typeof focusTarget.focus === 'function') {
        focusTarget.focus();
      }
    });
  };

  const open = (list, startIndex = 0, triggerEl = null) => {
    if (!list?.length) return;
    slots = list;
    idx = Math.max(0, Math.min(startIndex, list.length - 1));
    returnFocusEl = triggerEl || document.activeElement;
    render(false);
    document.body.classList.add('has-modal');
    animateModalOpen(modal);
    closeBtn?.focus();
  };

  closeBtn.onclick = close;
  prevBtn.onclick = () => step(-1);
  nextBtn.onclick = () => step(1);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
  addEventListener('keydown', (e) => {
    if (modal.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      close();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      step(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      step(1);
    }
  });

  return { open, close, isOpen: () => !modal.hidden };
}

/**
 * Pit Scout Quick-Spec Modal with offline SVG QR + Copy Summary button.
 */
export function createScoutModal({
  onOpenMobileSheet,
  scoutData = ENTROPY_SCOUT_DATA,
  robotId = 'entropy',
} = {}) {
  const modal = document.getElementById('scout-modal');
  if (!modal) return { open() {}, close() {}, isOpen: () => false };

  let returnFocusEl = null;
  const kickerEl = modal.querySelector('.kiosk-head .b-kicker');
  const titleEl = modal.querySelector('#scout-modal-title');
  const closeBtn = modal.querySelector('#scout-close');
  const copyBtn = modal.querySelector('#scout-copy');
  const qrHost = modal.querySelector('#scout-qr');
  const qrCaptionEl = modal.querySelector('.scout-qr-caption');
  const urlText = modal.querySelector('#scout-url');
  const gridHost = modal.querySelector('#scout-grid');
  const notesHost = modal.querySelector('#scout-notes');
  const openSheetLink = modal.querySelector('#scout-sheet-link');

  if (kickerEl) kickerEl.textContent = `${scoutData.team.toUpperCase()} · ${scoutData.event.toUpperCase()}`;
  if (titleEl) titleEl.textContent = `${scoutData.robot.split(' (')[0]} Pit Scout Quick-Spec`;
  if (qrCaptionEl && scoutData.qrCaption) qrCaptionEl.textContent = scoutData.qrCaption;

  const scoutUrl = buildScoutUrl(location.origin, location.pathname, robotId);
  urlText.textContent = scoutUrl;
  if (openSheetLink) openSheetLink.href = scoutUrl;

  qrHost.replaceChildren(
    renderQrSvg(scoutUrl, { label: `QR code to ${scoutData.robot} pit scout specs`, margin: 3 }),
  );

  const dl = el('dl', 'scout-dl');
  for (const [k, v] of scoutData.metrics) {
    const row = el('div', 'scout-row');
    row.append(el('dt', null, k), el('dd', null, v));
    dl.append(row);
  }
  gridHost.replaceChildren(dl);

  const ul = el('ul', 'scout-notes-list');
  for (const note of scoutData.quickNotes) {
    ul.append(el('li', null, note));
  }
  notesHost.replaceChildren(ul);

  let copyReset = null;
  copyBtn.onclick = async () => {
    const text = formatScoutSummary(scoutData);
    try {
      await navigator.clipboard.writeText(text);
      copyBtn.textContent = 'Copied Spec Summary';
    } catch {
      copyBtn.textContent = 'Summary Ready';
    }
    clearTimeout(copyReset);
    copyReset = setTimeout(() => {
      copyBtn.textContent = 'Copy Spec Summary';
    }, 2200);
  };

  if (openSheetLink && onOpenMobileSheet) {
    openSheetLink.onclick = () => onOpenMobileSheet();
  }

  const close = () => {
    if (modal.hidden) return;
    const focusTarget = returnFocusEl;
    returnFocusEl = null;
    animateModalClose(modal, () => {
      document.body.classList.remove('has-modal');
      if (focusTarget && typeof focusTarget.focus === 'function') {
        focusTarget.focus();
      }
    });
  };

  const open = (triggerEl = null) => {
    returnFocusEl = triggerEl || document.activeElement;
    document.body.classList.add('has-modal');
    animateModalOpen(modal);
    closeBtn?.focus();
  };

  closeBtn.onclick = close;
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
  addEventListener('keydown', (e) => {
    if (modal.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      close();
    }
  });

  return { open, close, isOpen: () => !modal.hidden };
}

/**
 * Standalone lightweight zero-WebGL page for `?robot=<id>&view=scout` (QR mobile target).
 */
export function renderScoutSheetPage({ scoutData = ENTROPY_SCOUT_DATA, robotId = 'entropy' } = {}) {
  const root = document.getElementById('scout-page');
  const heroShell = document.getElementById('hero-shell');
  if (!root) return;

  if (heroShell) heroShell.hidden = true;
  root.hidden = false;
  document.body.dataset.view = 'scout';
  document.body.dataset.binder = '1';
  document.documentElement.dataset.binder = '1';
  document.documentElement.dataset.robot = robotId;
  document.body.dataset.robot = robotId;
  const shortName = scoutData.robot.split(' (')[0];
  document.title = `${shortName} | FRC 1002 Pit Scout Sheet`;

  const card = el('div', 'sp-wrap');
  const header = el('header', 'sp-head');
  header.append(
    el('p', 'b-kicker', `${scoutData.team} · ${scoutData.event}`),
    el('h1', 'sp-title', scoutData.robot),
    el('p', 'sp-sub', 'Official pit scouting reference — instant spec sheet loaded without 3D graphics.'),
  );

  const actions = el('div', 'sp-actions');
  const copyBtn = el('button', 'b-btn b-btn-primary', 'Copy All Specs');
  copyBtn.type = 'button';
  let timer = null;
  copyBtn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(formatScoutSummary(scoutData));
      copyBtn.textContent = 'Copied to Clipboard';
    } catch {
      copyBtn.textContent = 'Ready to Share';
    }
    clearTimeout(timer);
    timer = setTimeout(() => { copyBtn.textContent = 'Copy All Specs'; }, 2200);
  };

  const fullLink = el('a', 'b-btn b-btn-ghost', 'Open Full 3D Showcase');
  fullLink.href = buildFullShowcaseUrl(location.origin, location.pathname, robotId);
  actions.append(copyBtn, fullLink);

  const dl = el('dl', 'scout-dl sp-dl');
  for (const [k, v] of scoutData.metrics) {
    const row = el('div', 'scout-row');
    row.append(el('dt', null, k), el('dd', null, v));
    dl.append(row);
  }

  const notesWrap = el('section', 'sp-notes');
  notesWrap.append(el('h2', 'b-specs-cap', 'Pit Crew Quick Answers'));
  const ul = el('ul', 'scout-notes-list');
  for (const n of scoutData.quickNotes) ul.append(el('li', null, n));
  notesWrap.append(ul);

  card.append(header, actions, dl, notesWrap);
  root.replaceChildren(card);
}

/**
 * 60-second Pit Kiosk Inactivity Watchdog.
 * Shows a quiet bottom prompt during the final 10s before cleanly resetting to hero top view.
 */
export function createIdleWatchdog({
  timeoutMs = 60000,
  warnMs = 50000,
  isDirty,
  onReset,
}) {
  const toast = document.getElementById('idle-toast');
  const msgEl = toast?.querySelector('#idle-msg');
  const stayBtn = toast?.querySelector('#idle-stay');

  let lastInputAt = Date.now();
  let stopped = false;

  const hideToast = () => {
    if (toast && !toast.hidden) {
      toast.classList.remove('is-open');
      toast.hidden = true;
    }
  };

  const bump = () => {
    lastInputAt = Date.now();
    hideToast();
  };

  for (const ev of ['pointerdown', 'touchstart', 'keydown', 'wheel']) {
    addEventListener(ev, bump, { passive: true, capture: true });
  }
  addEventListener('scroll', bump, { passive: true });
  if (stayBtn) stayBtn.onclick = bump;

  const timer = setInterval(() => {
    if (stopped) return;
    const dirty = !!isDirty();
    if (!dirty) {
      lastInputAt = Date.now();
      hideToast();
      return;
    }
    const elapsedMs = Date.now() - lastInputAt;
    const state = evaluateIdleState({ elapsedMs, timeoutMs, warnMs, dirty });
    if (state.phase === 'warn') {
      if (toast && msgEl) {
        msgEl.textContent = `Resetting to home view in ${state.remainingSec}s — Touch anywhere to stay`;
        if (toast.hidden) {
          toast.hidden = false;
          toast.classList.remove('is-open');
          void toast.offsetWidth;
          toast.classList.add('is-open');
        }
      }
    } else if (state.phase === 'reset') {
      hideToast();
      lastInputAt = Date.now();
      onReset();
    } else {
      hideToast();
    }
  }, 500);

  return {
    bump,
    stop: () => {
      stopped = true;
      clearInterval(timer);
      hideToast();
    },
  };
}
