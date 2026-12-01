import { createPhotoFrame, createVideoBanner } from './scout.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function buildSectionHead(kicker, title, subtitle) {
  const head = el('div', 'b-sec-head');
  head.append(
    el('p', 'b-kicker', kicker),
    el('h2', 'b-h2', title),
  );
  if (subtitle) head.append(el('p', 'b-sub', subtitle));
  return head;
}

const reduceMotionMq = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initRobotBinder({
  robot,
  binderData,
  robots = [],
  onLaunchView,
  onInspectSubsystem,
  onActuateSubsystem,
  onRunSubsystem,
  onSetCompMode,
  onExplodeAll,
  onSwitchRobot,
  onOpenScout,
  onOpenLightbox,
  otherRobot,
}) {
  const nav = document.getElementById('binder-nav');
  const topShowcase = document.getElementById('entropy-top');
  const root = document.getElementById('entropy-binder');
  const jump = document.getElementById('binder-jump');
  const heroScout = document.getElementById('hero-scout-btn');
  const heroShell = document.getElementById('hero-shell');
  if (!nav || !topShowcase || !root || !heroShell || !robot || !binderData) return;

  const {
    BARRACUDA_HERO,
    BINDER_FILTERS,
    BINDER_META,
    ELECTRICAL_PILLARS,
    HERO_KPI_STRIP,
    ITERATIONS,
    QUALITY_PILLARS,
    SOFTWARE_PILLARS,
    SUBSYSTEM_CLIPS = {},
    SUBSYSTEM_EXTRAS,
    SUBSYSTEM_PHOTOS,
    VARIANT_CARDS,
  } = binderData;
  const clipPlaylist = BARRACUDA_HERO.video?.clips || [];

  nav.hidden = false;
  topShowcase.hidden = false;
  root.hidden = false;
  if (jump) jump.hidden = false;
  if (heroScout) {
    heroScout.hidden = false;
    heroScout.onclick = () => onOpenScout?.(heroScout);
  }

  // ---- 3-Zone Sticky Top Bar Contract --------------------------------------------------------
  const navInner = el('div', 'b-nav-inner');
  const brand = el('a', 'b-nav-brand', `FRC 1002 · ${robot.name}`);
  brand.href = '#anduril-masthead';
  brand.onclick = (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const linksWrap = el('nav', 'b-nav-links');
  linksWrap.setAttribute('aria-label', 'Pit display sections');
  const navItems = [
    ['#anduril-masthead', 'Overview'],
    ['#hero-shell', '3D View'],
    ['#qualities', 'Qualities'],
    ['#subsystems', 'Subsystems'],
  ];
  for (const [href, label] of navItems) {
    const a = el('a', 'b-nav-link', label);
    a.href = href;
    linksWrap.append(a);
  }
  if (otherRobot) {
    const switchLink = el('button', 'b-nav-link b-nav-switch', otherRobot.name);
    switchLink.type = 'button';
    switchLink.ariaLabel = `Switch to ${otherRobot.name}`;
    switchLink.onclick = () => onSwitchRobot?.(otherRobot);
    linksWrap.append(switchLink);
  }

  const navCta = el('button', 'b-nav-cta', 'Pit Scout Specs');
  navCta.type = 'button';
  navCta.onclick = () => onOpenScout?.(navCta);

  navInner.append(brand, linksWrap, navCta);
  nav.replaceChildren(navInner);

  // ---- Upper Contrast Band (#entropy-top) ----------------------------------------------------
  const masthead = el('section', 'a-masthead');
  masthead.id = 'anduril-masthead';

  const mastMeta = el('div', 'a-meta-bar');
  mastMeta.append(el('span', 'a-meta-item', BARRACUDA_HERO.eyebrow));

  if (robots.length > 1) {
    const switcher = el('div', 'a-robot-switch');
    switcher.setAttribute('role', 'group');
    switcher.setAttribute('aria-label', 'Select Team 1002 robot');
    for (const r of robots) {
      const btn = el('button', 'a-robot-pill', r.id === 'entropy' ? 'Entropy · 2026' : 'Re-Entropy · Off-Season');
      btn.type = 'button';
      const active = r.id === robot.id;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.disabled = !r.ready;
      btn.onclick = () => {
        if (!active && r.ready) onSwitchRobot?.(r);
      };
      switcher.append(btn);
    }
    mastMeta.append(switcher);
  }

  mastMeta.append(el('span', 'a-meta-item a-meta-right', BARRACUDA_HERO.eventTag));

  const mastTitle = el('h1', 'a-display-title', BARRACUDA_HERO.title);

  const leadGrid = el('div', 'a-lead-grid');
  const leadLeft = el('p', 'a-lead-copy', BARRACUDA_HERO.leadLeft);

  const leadRightCol = el('div', 'a-lead-right');
  const leadRight = el('p', 'a-lead-copy', BARRACUDA_HERO.leadRight);
  const mastActions = el('div', 'a-mast-actions');

  const btnMastScout = el('button', 'a-btn a-btn-dark', 'Pit Scout Specs');
  btnMastScout.type = 'button';
  btnMastScout.onclick = () => onOpenScout?.(btnMastScout);

  const btnMast3d = el('button', 'a-btn a-btn-outline', 'Launch 3D View');
  btnMast3d.type = 'button';
  btnMast3d.onclick = () => onLaunchView();

  const btnMastBinder = el('a', 'a-link-inline', 'Explore Tech Binder ↓');
  btnMastBinder.href = '#qualities';

  mastActions.append(btnMastScout, btnMast3d, btnMastBinder);
  leadRightCol.append(leadRight, mastActions);
  leadGrid.append(leadLeft, leadRightCol);

  masthead.append(mastMeta, mastTitle, leadGrid);

  // Large Horizontal Video Banner near top
  const videoSec = el('section', 'a-video-band');
  videoSec.setAttribute('aria-label', `${robot.name} competition highlight video`);
  videoSec.append(
    createVideoBanner(BARRACUDA_HERO.video, {
      onOpenClipLightbox: (clips, idx, trigger) => onOpenLightbox?.(clips, idx, trigger),
    }),
  );

  // 3-Column Subsystem Spec Matrix below video
  const variantsSec = el('section', 'a-variants-band');
  const variantsHead = el('div', 'a-variants-head');
  variantsHead.append(
    el('p', 'a-kicker-dark', 'CORE ASSEMBLIES · DIRECT CAD INSPECTION'),
    (() => {
      const b = el('button', 'a-link-inline', 'Open Interactive 3D Stage ↓');
      b.type = 'button';
      b.onclick = () => heroShell.scrollIntoView({ behavior: 'smooth' });
      return b;
    })(),
  );

  const variantGrid = el('div', 'a-variant-grid');
  for (const card of VARIANT_CARDS) {
    const box = el('article', 'a-variant-card');
    box.append(
      el('p', 'a-card-kicker', card.kicker),
      el('h2', 'a-card-title', card.title),
      el('p', 'a-card-copy', card.summary),
    );
    const dl = el('dl', 'a-card-dl');
    for (const [k, v] of card.specs) {
      const row = el('div', 'a-card-row');
      row.append(el('dt', null, k), el('dd', null, v));
      dl.append(row);
    }
    const cardActions = el('div', 'a-variant-actions');
    const inspect = el('button', 'a-btn a-btn-card', 'Inspect in 3D');
    inspect.type = 'button';
    inspect.onclick = () => onInspectSubsystem(card.id);
    cardActions.append(inspect);
    const clipIdx = card.clipId ? clipPlaylist.findIndex((c) => c.id === card.clipId) : -1;
    if (clipIdx >= 0) {
      const clipBtn = el('button', 'a-btn a-btn-card-clip', `Clip (${clipPlaylist[clipIdx].timeLabel})`);
      clipBtn.type = 'button';
      clipBtn.onclick = () => onOpenLightbox?.(clipPlaylist, clipIdx, clipBtn);
      cardActions.append(clipBtn);
    }
    box.append(dl, cardActions);
    variantGrid.append(box);
  }
  variantsSec.append(variantsHead, variantGrid);

  topShowcase.replaceChildren(masthead, videoSec, variantsSec);

  // ---- Section 0: 01 / 04 Numbered Engineering Qualities Tab Split ----------------------------
  const qualitiesSec = el('section', 'b-section b-qualities');
  qualitiesSec.id = 'qualities';

  qualitiesSec.append(
    buildSectionHead(
      'Design Qualities · 01 / 04',
      robot.id === 'entropy'
        ? 'Built for Competition Throughput & Pit Reset Speed'
        : 'Engineered for 33 BPS Cycling & Fast Wrist Swaps',
      'Select any engineering quality below to review architectural rationale and pit hardware layout.',
    ),
  );

  const qTabBar = el('div', 'b-q-tabs');
  qTabBar.setAttribute('role', 'tablist');
  qTabBar.setAttribute('aria-label', 'Engineering qualities');

  const qCard = el('div', 'b-q-split');
  qCard.setAttribute('role', 'tabpanel');

  const renderQuality = (idx, animate = false) => {
    const q = QUALITY_PILLARS[idx];
    for (const btn of qTabBar.children) {
      const on = Number(btn.dataset.qIdx) === idx;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    }

    const leftCol = el('div', 'b-q-copy');
    const counter = el('div', 'b-q-counter');
    counter.append(
      el('span', 'b-q-big', q.index),
      el('span', 'b-q-total', `/ ${String(QUALITY_PILLARS.length).padStart(2, '0')}`),
    );
    const dl = el('dl', 'b-dl b-q-stats');
    for (const [k, v] of q.stats) {
      const r = el('div', 'b-dl-row');
      r.append(el('dt', null, k), el('dd', null, v));
      dl.append(r);
    }
    leftCol.append(
      counter,
      el('h3', 'b-q-title', q.title),
      el('p', 'b-q-desc', q.detail),
      dl,
    );
    const qClipIdx = q.clipId ? clipPlaylist.findIndex((c) => c.id === q.clipId) : -1;
    if (qClipIdx >= 0) {
      const qActions = el('div', 'b-q-actions');
      const qClipBtn = el('button', 'b-btn b-btn-comp', `Watch Behind the Bumpers Clip (${clipPlaylist[qClipIdx].timeLabel})`);
      qClipBtn.type = 'button';
      qClipBtn.onclick = () => onOpenLightbox?.(clipPlaylist, qClipIdx, qClipBtn);
      qActions.append(qClipBtn);
      leftCol.append(qActions);
    }

    const rightCol = el('div', 'b-q-media');
    const allQualityPhotos = QUALITY_PILLARS.map((item) => item.photo);
    const photoTile = createPhotoFrame(q.photo, {
      aspect: '4 / 3',
      interactive: true,
      onOpen: (trigger) => onOpenLightbox?.(allQualityPhotos, idx, trigger),
    });
    rightCol.append(photoTile, el('p', 'b-q-caption', q.photo.caption));

    if (animate && !reduceMotionMq()) {
      leftCol.classList.add('is-tab-entering');
      rightCol.classList.add('is-media-entering');
    }

    qCard.replaceChildren(leftCol, rightCol);
  };

  QUALITY_PILLARS.forEach((q, idx) => {
    const tab = el('button', 'b-q-tab');
    tab.type = 'button';
    tab.role = 'tab';
    tab.dataset.qIdx = String(idx);
    tab.append(
      el('span', 'b-q-tab-num', q.index),
      el('span', 'b-q-tab-label', q.tab),
    );
    tab.onclick = () => renderQuality(idx, true);
    qTabBar.append(tab);
  });
  renderQuality(0, false);
  qualitiesSec.append(qTabBar, qCard);

  // ---- Section 1: Overview & KPI Strip -------------------------------------------------------
  const overview = el('section', 'b-section b-overview');
  overview.id = 'overview';

  const split = el('div', 'b-overview-grid');
  const thesisCol = el('div', 'b-overview-copy');
  thesisCol.append(
    el('p', 'b-kicker', `${BINDER_META.team} · ${BINDER_META.teamName} · ${BINDER_META.season}`),
    el('h2', 'b-display', BINDER_META.title),
    el('p', 'b-lead', BINDER_META.summary),
  );

  const thesisActions = el('div', 'b-actions');
  const btnExplore3d = el('button', 'b-btn b-btn-primary', 'Inspect Full Robot in 3D');
  btnExplore3d.type = 'button';
  btnExplore3d.onclick = () => onLaunchView();

  const btnExplode3d = el('button', 'b-btn b-btn-ghost', 'Explode CAD Assembly');
  btnExplode3d.type = 'button';
  btnExplode3d.onclick = () => onExplodeAll();

  const btnOverviewScout = el('button', 'b-btn b-btn-ghost', 'Pit Scout Specs');
  btnOverviewScout.type = 'button';
  btnOverviewScout.onclick = () => onOpenScout?.(btnOverviewScout);

  thesisActions.append(btnExplore3d, btnExplode3d, btnOverviewScout);
  thesisCol.append(thesisActions);

  const pillarsCol = el('div', 'b-pillars');
  pillarsCol.append(el('p', 'b-kicker', 'Architecture Principles'));
  const pillarList = el('ol', 'b-pillar-list');
  BINDER_META.designPillars.forEach((p, idx) => {
    const li = el('li', 'b-pillar-item');
    li.append(
      el('span', 'b-num', String(idx + 1).padStart(2, '0')),
      (() => {
        const box = el('div');
        box.append(el('h3', 'b-pillar-title', p.label), el('p', 'b-body-sm', p.detail));
        return box;
      })(),
    );
    pillarList.append(li);
  });
  pillarsCol.append(pillarList);
  split.append(thesisCol, pillarsCol);

  const kpiStrip = el('div', 'b-kpi-strip');
  for (const item of HERO_KPI_STRIP) {
    const cell = el('div', 'b-kpi-cell');
    cell.append(el('strong', 'b-kpi-val', item.value), el('span', 'b-kpi-label', item.label));
    kpiStrip.append(cell);
  }

  overview.append(split, kpiStrip);

  // ---- Section 2: Complete Subsystem Engineering ---------------------------------------------
  const subsystemsSec = el('section', 'b-section');
  subsystemsSec.id = 'subsystems';

  const subTop = el('div', 'b-sub-top');
  subTop.append(
    buildSectionHead(
      `Subsystem Architecture · 01–${String(robot.subsystems.length).padStart(2, '0')}`,
      'Mechanical & Control Systems',
      `Every assembly on ${robot.name} links directly to the live CAD model for isolated 3D inspection, actuation, CAD views, and ball trajectory simulation.`,
    ),
  );

  const filterBar = el('div', 'b-filters');
  filterBar.setAttribute('role', 'tablist');
  filterBar.setAttribute('aria-label', 'Filter subsystems by discipline');

  const subList = el('div', 'b-subsystem-list');
  let activeFilter = 'all';

  const renderSubsystemCards = (filterId, animate = false) => {
    activeFilter = filterId;
    const rule = BINDER_FILTERS.find((f) => f.id === filterId);
    for (const btn of filterBar.querySelectorAll('button')) {
      const active = btn.dataset.filter === filterId;
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
      btn.classList.toggle('is-active', active);
    }
    let visibleIdx = 0;
    for (const card of subList.children) {
      const show = !rule?.ids || rule.ids.includes(card.dataset.subId);
      card.hidden = !show;
      if (show && animate && !reduceMotionMq()) {
        card.classList.remove('is-card-entering');
        card.style.setProperty('--enter-i', String(Math.min(visibleIdx, 6)));
        void card.offsetWidth;
        card.classList.add('is-card-entering');
        visibleIdx += 1;
      } else {
        card.classList.remove('is-card-entering');
      }
    }
  };

  for (const f of BINDER_FILTERS) {
    const count = f.ids ? f.ids.length : robot.subsystems.length;
    const btn = el('button', 'b-filter-btn', `${f.label} (${count})`);
    btn.type = 'button';
    btn.role = 'tab';
    btn.dataset.filter = f.id;
    btn.setAttribute('aria-selected', f.id === activeFilter ? 'true' : 'false');
    if (f.id === activeFilter) btn.classList.add('is-active');
    btn.onclick = () => renderSubsystemCards(f.id, true);
    filterBar.append(btn);
  }
  const controlsRow = el('div', 'b-sub-controls');
  controlsRow.append(filterBar);

  const compBps = robot.compBps || 15;
  const modeWrap = el('div', 'b-filters b-comp-switch');
  modeWrap.setAttribute('role', 'group');
  modeWrap.setAttribute('aria-label', 'Fuel demo throughput mode');
  const btnStd = el('button', 'b-filter-btn is-active', 'Standard Demo');
  btnStd.type = 'button';
  btnStd.setAttribute('aria-pressed', 'true');
  const btnComp = el('button', 'b-filter-btn', `Comp Mode · ${compBps} BPS`);
  btnComp.type = 'button';
  btnComp.setAttribute('aria-pressed', 'false');

  let binderComp = false;
  const syncBinderMode = (on) => {
    binderComp = !!on;
    btnStd.classList.toggle('is-active', !binderComp);
    btnStd.setAttribute('aria-pressed', binderComp ? 'false' : 'true');
    btnComp.classList.toggle('is-active', binderComp);
    btnComp.setAttribute('aria-pressed', binderComp ? 'true' : 'false');
    for (const simBtn of subList.querySelectorAll('[data-sim-btn]')) {
      simBtn.textContent = binderComp ? `Simulate ${compBps} BPS` : 'Simulate Fuel';
    }
  };
  window.__compSync = syncBinderMode;
  btnStd.onclick = () => { syncBinderMode(false); onSetCompMode?.(false); };
  btnComp.onclick = () => { syncBinderMode(true); onSetCompMode?.(true); };
  modeWrap.append(btnStd, btnComp);
  controlsRow.append(modeWrap);
  subTop.append(controlsRow);

  robot.subsystems.forEach((s, idx) => {
    const extra = SUBSYSTEM_EXTRAS[s.id];
    const article = el('article', 'b-sub-card');
    article.id = `binder-${s.id}`;
    article.dataset.subId = s.id;

    const mainCol = el('div', 'b-sub-main');
    const titleRow = el('div', 'b-sub-title-row');
    titleRow.append(
      el('span', 'b-num', String(idx + 1).padStart(2, '0')),
      el('h3', 'b-sub-title', s.title),
    );
    if (extra?.group) {
      titleRow.append(el('span', 'b-sub-group', `· ${extra.group}`));
    }

    mainCol.append(titleRow, el('p', 'b-sub-copy', s.text));

    const actions = el('div', 'b-sub-actions');
    const inspectBtn = el('button', 'b-btn b-btn-primary', 'Focus in 3D');
    inspectBtn.type = 'button';
    inspectBtn.onclick = () => onInspectSubsystem(s.id);
    actions.append(inspectBtn);

    if (robot.animated.includes(s.id)) {
      const actBtn = el('button', 'b-btn b-btn-outline', 'Actuate in 3D');
      actBtn.type = 'button';
      actBtn.onclick = () => onActuateSubsystem(s.id);
      actions.append(actBtn);
    }

    if (['intake', 'indexer', 'shooter', 'hood'].includes(s.id)) {
      const simBtn = el('button', 'b-btn b-btn-outline', 'Simulate Fuel');
      simBtn.type = 'button';
      simBtn.dataset.simBtn = '1';
      simBtn.onclick = () => onRunSubsystem(s.id, binderComp);
      actions.append(simBtn);

      const compBtn = el('button', 'b-btn b-btn-comp', `Comp ${compBps} BPS`);
      compBtn.type = 'button';
      compBtn.onclick = () => onRunSubsystem(s.id, true);
      actions.append(compBtn);
    }

    const subClip = SUBSYSTEM_CLIPS[s.id];
    if (subClip) {
      const subClipIdx = clipPlaylist.findIndex((c) => c.id === subClip.id);
      const clipBtn = el('button', 'b-btn b-btn-outline', `Watch Clip · ${subClip.timeLabel}`);
      clipBtn.type = 'button';
      clipBtn.onclick = () =>
        onOpenLightbox?.(subClipIdx >= 0 ? clipPlaylist : [subClip], Math.max(0, subClipIdx), clipBtn);
      actions.append(clipBtn);
    }

    const photos = SUBSYSTEM_PHOTOS[s.id];
    if (photos?.length) {
      const photoStrip = el('div', 'b-photo-strip b-photo-strip-binder');
      photos.forEach((slot, pIdx) => {
        photoStrip.append(
          createPhotoFrame(slot, {
            aspect: '4 / 3',
            interactive: true,
            onOpen: (trigger) => onOpenLightbox?.(photos, pIdx, trigger),
          }),
        );
      });
      mainCol.append(actions, photoStrip);
    } else {
      mainCol.append(actions);
    }

    const specsCol = el('div', 'b-sub-specs');
    specsCol.append(el('p', 'b-specs-cap', 'Specifications'));
    const dl = el('dl', 'b-dl');
    const combinedSpecs = [...s.specs, ...(extra?.specs || [])];
    for (const [k, v] of combinedSpecs) {
      const row = el('div', 'b-dl-row');
      row.append(el('dt', null, k), el('dd', null, v));
      dl.append(row);
    }
    specsCol.append(dl);

    article.append(mainCol, specsCol);
    subList.append(article);
  });

  subsystemsSec.append(subTop, subList);

  // ---- Section 3: Evolution / Engineering Trade-offs -----------------------------------------
  const iterSec = el('section', 'b-section');
  iterSec.id = 'iterations';
  iterSec.append(
    buildSectionHead(
      robot.id === 'entropy' ? 'Field Evolution · Iteration Log' : 'Mechanism Trade-Offs · Architecture Log',
      robot.id === 'entropy'
        ? 'Built, Tested, and Refined Under Match Load'
        : 'Why Re-Entropy Is Packaged the Way It Is',
      robot.id === 'entropy'
        ? 'Key mechanical revisions documented across pre-season prototyping, Dalton, Albany, and PCH DCMP.'
        : 'Key mechanical trade-offs resolved across intake collision buffers, hopper clearance, stub-roller service, and flywheel inertia.',
    ),
  );

  const iterList = el('div', 'b-iter-list');
  for (const item of ITERATIONS) {
    const row = el('article', 'b-iter-row');

    const headCol = el('div', 'b-iter-meta');
    headCol.append(el('span', 'b-num', item.index), el('h3', 'b-iter-area', item.area));
    const jump3d = el('button', 'b-link-btn', 'Inspect subsystem in 3D');
    jump3d.type = 'button';
    jump3d.onclick = () => onInspectSubsystem(item.subsystemId);
    headCol.append(jump3d);

    const beforeCol = el('div', 'b-iter-col');
    beforeCol.append(
      el('p', 'b-col-label', robot.id === 'entropy' ? 'Initial Approach' : 'Design Constraint'),
      el('h4', 'b-col-title', item.beforeTitle),
      el('p', 'b-body-sm', item.beforeDetail),
    );

    const afterCol = el('div', 'b-iter-col');
    afterCol.append(
      el('p', 'b-col-label b-col-accent', robot.id === 'entropy' ? 'Competition Revision' : 'Re-Entropy Solution'),
      el('h4', 'b-col-title', item.afterTitle),
      el('p', 'b-body-sm', item.afterDetail),
    );

    row.append(headCol, beforeCol, afterCol);
    iterList.append(row);
  }
  iterSec.append(iterList);

  // ---- Section 4: Autonomy, Vision & Controls ------------------------------------------------
  const swSec = el('section', 'b-section');
  swSec.id = 'software';

  const swHeadWrap = el('div', 'b-section-bar');
  swHeadWrap.append(
    buildSectionHead(
      'Autonomy · Vision · Controls',
      robot.id === 'entropy'
        ? 'Field Localization & Ballistic Lookup Control'
        : 'CANrange Fuel Sequencing & Coprocessor Vision',
      robot.id === 'entropy'
        ? 'Dual-camera PhotonVision tracking and interpolated shooter ballistics turn driver input into one-button hub scoring or alliance passing.'
        : 'Dual CANrange sensors automate hopper intake and pre-drum staging while an 80° ThriftyCam and Orange Pi 5 anchor field localization.',
    ),
  );
  const visionBtn = el('button', 'b-btn b-btn-outline', 'Inspect Vision Cones in 3D');
  visionBtn.type = 'button';
  visionBtn.onclick = () => onInspectSubsystem('vision');
  swHeadWrap.append(visionBtn);

  const swGrid = el('div', 'b-pillar-grid');
  for (const card of SOFTWARE_PILLARS) {
    const box = el('article', 'b-arch-card');
    box.append(el('h3', 'b-arch-title', card.title), el('p', 'b-body-sm', card.detail));
    const dl = el('dl', 'b-dl b-dl-compact');
    for (const [k, v] of card.metrics) {
      const r = el('div', 'b-dl-row');
      r.append(el('dt', null, k), el('dd', null, v));
      dl.append(r);
    }
    box.append(dl);
    swGrid.append(box);
  }
  swSec.append(swHeadWrap, swGrid);

  // ---- Section 5: Electrical & Packaging -----------------------------------------------------
  const elecSec = el('section', 'b-section');
  elecSec.id = 'electrical';

  const elecHeadWrap = el('div', 'b-section-bar');
  elecHeadWrap.append(
    buildSectionHead(
      'Power · Packaging · Armor',
      robot.id === 'entropy'
        ? 'Underbelly Brain Pan & Fault-Isolated Wiring'
        : 'Low Bellypan Power & Polycarbonate Belt Armor',
      robot.id === 'entropy'
        ? 'Recessed electronics shielding, integrated Kraken motor controllers, and matched internal-resistance batteries built for rapid pit resets.'
        : 'Bellypan-mounted REV PDH, 120 A breaker, VH-109 radio, and bolted polycarbonate side armor protecting every shooter and indexer belt.',
    ),
  );
  const powerBtn = el('button', 'b-btn b-btn-outline', 'Inspect Power Layout in 3D');
  powerBtn.type = 'button';
  powerBtn.onclick = () => onInspectSubsystem('power');
  elecHeadWrap.append(powerBtn);

  const elecGrid = el('div', 'b-pillar-grid');
  for (const card of ELECTRICAL_PILLARS) {
    const box = el('article', 'b-arch-card');
    box.append(el('h3', 'b-arch-title', card.title), el('p', 'b-body-sm', card.detail));
    const dl = el('dl', 'b-dl b-dl-compact');
    for (const [k, v] of card.metrics) {
      const r = el('div', 'b-dl-row');
      r.append(el('dt', null, k), el('dd', null, v));
      dl.append(r);
    }
    box.append(dl);
    elecGrid.append(box);
  }
  elecSec.append(elecHeadWrap, elecGrid);

  // ---- Quiet Footer --------------------------------------------------------------------------
  const footer = el('footer', 'b-footer');
  const footLeft = el('div', 'b-foot-brand');
  footLeft.append(
    el('strong', null, `${BINDER_META.team} · ${BINDER_META.teamName}`),
    el('span', null, `${robot.name} · Team 1002 Interactive CAD & Technical Binder`),
  );

  const footActions = el('div', 'b-foot-actions');
  if (otherRobot) {
    const switchBtn = el('button', 'b-link-btn', `View ${otherRobot.name} Showcase`);
    switchBtn.type = 'button';
    switchBtn.onclick = () => onSwitchRobot(otherRobot);
    footActions.append(switchBtn);
  }
  const footScoutBtn = el('button', 'b-link-btn', 'Pit Scout Quick-Spec');
  footScoutBtn.type = 'button';
  footScoutBtn.onclick = () => onOpenScout?.(footScoutBtn);

  const topBtn = el('button', 'b-link-btn', 'Back to Top');
  topBtn.type = 'button';
  topBtn.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const stageBtn = el('button', 'b-btn b-btn-primary', 'Launch 3D View');
  stageBtn.type = 'button';
  stageBtn.onclick = () => onLaunchView();
  footActions.append(footScoutBtn, topBtn, stageBtn);

  footer.append(footLeft, footActions);

  root.replaceChildren(qualitiesSec, overview, subsystemsSec, iterSec, swSec, elecSec, footer);

  // ---- Sticky top bar visibility once scrolled past opening masthead -------------------------
  const io = new IntersectionObserver(
    (entries) => {
      const topVisible = entries[0]?.isIntersecting ?? true;
      nav.classList.toggle('is-visible', !topVisible);
    },
    { threshold: 0.08 },
  );
  io.observe(masthead);
}

export const initEntropyBinder = initRobotBinder;
