// Structured technical binder content for FRC Team 1002 (Wheeler CircuitRunners) — Entropy (2026).
// Pairs directly with SUBSYSTEMS and kinematic/trajectory configs in src/robots/entropy.js & entropy-mech.js.

export const BINDER_META = {
  team: 'FRC Team 1002',
  teamName: 'Wheeler CircuitRunners',
  season: '2026 Competition Robot',
  title: 'From Potential to Kinetic.',
  summary:
    'Entropy is engineered around a unified same-side intake-to-shooter flow: absorb full-speed collisions over the bumpers, store and compress fuel in an extending polycarbonate hopper, and sustain rapid volleys through a modular drum shooter with pit-swappable geometry.',
  designPillars: [
    {
      label: 'Same-Side Cycle Geometry',
      detail:
        'Intaking and shooting over the front keeps robot orientation consistent in the trench and against defense, cutting turn latency between pickup and firing.',
    },
    {
      label: 'Serviceability Under Clock',
      detail:
        'Two-bolt spare intake replacement, bolt-on shooter module, pit-swappable 3D-printed ramps, and a segmented finger-hole bellypan cover minimize turnaround.',
    },
    {
      label: 'All-Kraken Powertrain',
      detail:
        'Every mechanism and swerve corner runs Kraken X60 or X44 brushless motors with integrated TalonFX controllers, eliminating external motor controller wiring.',
    },
  ],
};

export const HERO_KPI_STRIP = [
  { value: '33.5 × 33.5 in', label: 'Rivnut-mounted bumpered footprint' },
  { value: '100% Kraken', label: 'X60 & X44 integrated TalonFX fleet' },
  { value: '20° – 45°', label: 'Herringbone sector hood elevation' },
  { value: '2-Bolt Swap', label: 'Detachable modular intake & shooter' },
];

export const BINDER_FILTERS = [
  { id: 'all', label: 'All Subsystems', ids: null },
  { id: 'fuel', label: 'Fuel Path', ids: ['intake', 'hopper', 'indexer', 'shooter', 'hood'] },
  { id: 'chassis', label: 'Drivetrain & Frame', ids: ['drive', 'bumpers'] },
  { id: 'control', label: 'Vision & Power', ids: ['vision', 'power'] },
];

// Supplemental CAD & kinematic parameters verified in entropy-mech.js and parts-entropy.tsv
export const SUBSYSTEM_EXTRAS = {
  intake: {
    group: 'Fuel Path',
    specs: [
      ['Stow travel', '120° fold-over onto shooter face'],
      ['Final reduction', '#25 chain, 12T to 36T'],
    ],
  },
  hopper: {
    group: 'Fuel Path',
    specs: [['Linear stroke', '12 in (0.305 m) cam-driven slide']],
  },
  indexer: {
    group: 'Fuel Path',
    specs: [['Belting', 'Single belted Kraken X44 floor + twin X44 kickers']],
  },
  shooter: {
    group: 'Fuel Path',
    specs: [
      ['Exit speed', '5.6 m/s launch calibration'],
      ['Pit service', 'Swappable 3D-printed ramps'],
    ],
  },
  hood: {
    group: 'Fuel Path',
    specs: [['Rack ratio', '223 / 18 pitch sector gear']],
  },
  drive: {
    group: 'Drivetrain & Frame',
    specs: [['Structure', '2 × 1 tube perimeter with gusseted brain pan']],
  },
  vision: {
    group: 'Vision & Power',
    specs: [
      ['Front camera', 'ThriftyCam (top center)'],
      ['Rear camera', 'ELP USB (20° upward pitch, 70° × 55° FOV)'],
    ],
  },
  power: {
    group: 'Vision & Power',
    specs: [
      ['Enclosure', 'Underbelly brain pan, 1/8 in segmented polycarb'],
      ['Harnessing', 'Color-coded by subsystem, labeled at Mini Power Module'],
    ],
  },
  bumpers: {
    group: 'Drivetrain & Frame',
    specs: [['Tower slot', 'Retained cutout from early climber packaging']],
  },
};

export const ITERATIONS = [
  {
    index: '01',
    area: 'Shooter Architecture',
    subsystemId: 'shooter',
    beforeTitle: 'Initial Dual Shooter',
    beforeDetail:
      'Early dual-shooter packaging consumed internal volume and limited sustained volley cadence under defensive pressure.',
    afterTitle: 'Modular Drum Shooter',
    afterDetail:
      'Rebuilt as a bolt-on solid-urethane drum powered by twin Kraken X60s shooting over the hopper, paired with two-part custom flywheels (in-house 1/4 in 6061 hub + SendCutSend 1/2 in mild steel rim) and swappable 3D-printed ramps.',
  },
  {
    index: '02',
    area: 'Intake Compression',
    subsystemId: 'intake',
    beforeTitle: 'Rigid Star Wheels',
    beforeDetail:
      'Star wheels deflected balls away on off-angle pickups and sheared hubs during high-speed robot-to-robot contact.',
    afterTitle: 'Compliant Dual-Shaft Rollers',
    afterDetail:
      'Switched to 4 in compliant primary wheels, a hex-stock kicker bar for repeatable compression, and a 2 in compliant secondary shaft mounted in 1/4 in flex polycarbonate plates resting on the bumpers.',
  },
  {
    index: '03',
    area: 'Indexer & Kicker Feed',
    subsystemId: 'indexer',
    beforeTitle: 'Single Kicker Drive',
    beforeDetail:
      'One kicker motor struggled to clear bridged fuel piles when feeding rapidly into the drum under full hopper capacity.',
    afterTitle: 'Dual Kraken X44 External Kicker',
    afterDetail:
      'Added a second Kraken X44 driving an external kicker wheel behind the five FRC 254-inspired belted polycarbonate/silicone floor tubes, raising throughput and eliminating feed jams.',
  },
  {
    index: '04',
    area: 'Endgame & Mass Budget',
    subsystemId: 'bumpers',
    beforeTitle: 'Integrated Tower Climber',
    beforeDetail:
      'Bumpers included a recessed upright slot for gripping the Tower structure, adding packaging complexity around rear subsystems.',
    afterTitle: 'Dedicated Fuel Throughput',
    afterDetail:
      'Removed the climber hardware ahead of competition to focus weight, bellypan clearance, and cycle time entirely on rapid scoring and passing while keeping 1/4-20 rivnut bumper rigidity.',
  },
];

export const SOFTWARE_PILLARS = [
  {
    title: 'Dual-Camera Field Localization',
    detail:
      'Front ThriftyCam and 20°-angled rear ELP USB camera stream into PhotonVision on an Orange Pi 5 coprocessor, fusing continuous multi-tag pose estimates across both sides of the field.',
    metrics: [
      ['Coprocessor', 'Orange Pi 5'],
      ['Pipeline', 'PhotonVision multi-camera pose'],
    ],
  },
  {
    title: 'One-Button Hub & Passing Logic',
    detail:
      'Field coordinates dynamically switch scoring intent between direct Hub targeting and alliance-zone passing. Shooter RPM and hood elevation (20°–45°) pull from interpolated empirical lookup tables.',
    metrics: [
      ['Elevation Map', '20° to 45° interpolated LUT'],
      ['Targeting', 'Auto Hub / Pass zone switch'],
    ],
  },
  {
    title: 'Shoot-on-the-Move & Choreo Autos',
    detail:
      'Real-time time-of-flight velocity compensation offsets aim vectors while driving at speed. Autonomous routines execute Choreo paths tuned for the 8-Kraken SDS MK4i L2 swerve with spiked TTB tread.',
    metrics: [
      ['Dynamic Aim', 'Time-of-flight velocity lead'],
      ['Autonomous', 'Choreo trajectory following'],
    ],
  },
];

export const ELECTRICAL_PILLARS = [
  {
    title: 'Underbelly Brain Pan Architecture',
    detail:
      'Control hardware sits recessed beneath the base plate in isolated pockets behind a segmented 1/8 in polycarbonate cover with finger holes—letting pit crew pull any section cleanly on the cart.',
    metrics: [
      ['Shielding', 'Segmented 1/8 in polycarbonate'],
      ['Access', 'Finger-hole panel cutouts'],
    ],
  },
  {
    title: 'Zero External Motor Controllers',
    detail:
      'Using Kraken X60 and X44 actuators across all mechanisms and swerve corners keeps every controller integrated inside the motor housing, freeing bellypan volume and cutting CAN/power failure points.',
    metrics: [
      ['Actuators', '100% Kraken X60 / X44'],
      ['Protection', '120 A main breaker + REV PDH'],
    ],
  },
  {
    title: 'Color-Coded Harness & Battery QA',
    detail:
      'Every wire run is color-coded by subsystem and heat-shrink labeled at the Mini Power Module. Batteries sit in a 3D-printed tray with a polycarbonate retention/leak failsafe and are screened by internal resistance.',
    metrics: [
      ['Battery Tray', '3D printed + polycarb failsafe'],
      ['Match Prep', 'Internal resistance analyzer tracking'],
    ],
  },
];

// ---- Anduril Barracuda Editorial Masthead, Video Reel & Matrix Cards ------------------------
export const BARRACUDA_HERO = {
  eyebrow: 'FRC TEAM 1002 · WHEELER CIRCUITRUNNERS',
  eventTag: 'PCH DISTRICT CHAMPIONSHIP · PIT DISPLAY',
  title: 'ENTROPY',
  leadLeft:
    'Built around unified same-side fuel flow: absorb full-speed defense collisions over the bumpers, expand an articulating polycarbonate hopper, and feed a modular dual-flywheel drum shooter.',
  leadRight:
    'Designed for rapid pit turnarounds at PCH DCMP—two-bolt intake swaps, removable shooter ramp cartridges, finger-hole bellypan access, and 100% integrated Kraken X60/X44 control.',
  video: {
    src: './media/entropy-pit-reel.mp4',
    youtubeId: 'isSICv9wC9A',
    title: '1002 CircuitRunners · Behind the Bumpers (Entropy)',
    subtitle: 'FUN ROBOTICS NETWORK · CURATED SUBSYSTEM CLIPS',
    clips: [
      {
        id: 'overview',
        kind: 'youtube',
        youtubeId: 'isSICv9wC9A',
        start: 0,
        end: 26,
        label: '01 · Intro & Overview',
        timeLabel: '0:00 – 0:26',
        title: 'Behind the Bumpers · Entropy Overview',
        caption: 'FUN Robotics Network introduction covering Team 1002 Entropy across Peachtree District play.',
      },
      {
        id: 'intake',
        kind: 'youtube',
        youtubeId: 'isSICv9wC9A',
        start: 27,
        end: 81,
        label: '02 · Intake System',
        timeLabel: '0:26 – 1:21',
        title: 'Behind the Bumpers · Intake System',
        caption: 'Over-bumper compliant rollers and two-bolt modular intake assembly walkthrough.',
      },
      {
        id: 'indexer',
        kind: 'youtube',
        youtubeId: 'isSICv9wC9A',
        start: 81,
        end: 145,
        label: '03 · Indexer & Hopper',
        timeLabel: '1:21 – 2:25',
        title: 'Behind the Bumpers · Indexer Design',
        caption: 'High-throughput belted floor tubes and dual kickers feeding the shooter drum.',
      },
      {
        id: 'modular',
        kind: 'youtube',
        youtubeId: 'isSICv9wC9A',
        start: 185,
        end: 247,
        label: '04 · Modular Shooter & Hood',
        timeLabel: '3:05 – 4:07',
        title: 'Behind the Bumpers · Modular Build & Herringbone Hood',
        caption: 'Four-bolt removable shooter module and zero-play herringbone gear adjustable hood.',
      },
      {
        id: 'software',
        kind: 'youtube',
        youtubeId: 'isSICv9wC9A',
        start: 247,
        end: 316,
        label: '05 · Software & Dashboard',
        timeLabel: '4:07 – 5:16',
        title: 'Behind the Bumpers · Software & Dashboard',
        caption: 'Distance-based automatic shooter RPM calculation and FMS hub-state dashboard sync.',
      },
      {
        id: 'auto',
        kind: 'youtube',
        youtubeId: 'isSICv9wC9A',
        start: 316,
        end: 346,
        label: '06 · Autonomous Strategy',
        timeLabel: '5:16 – 5:46',
        title: 'Behind the Bumpers · Autonomous Strategy',
        caption: 'Choreo auto trajectories and rapid match-start scoring strategy.',
      },
      {
        id: 'pit-local',
        kind: 'video',
        src: './media/entropy-pit-reel.mp4',
        label: '07 · Field Queue (Local 4K)',
        timeLabel: '0:00 – 0:16',
        title: 'Entropy Field Queue · Team 1002 Cart Staging',
        caption: 'On-cart staging onto the red alliance field line showing loaded yellow fuel and polycarbonate hopper.',
      },
    ],
  },
};

export const VARIANT_CARDS = [
  {
    id: 'intake',
    clipId: 'intake',
    kicker: 'ASSEMBLY 01 · COLLECTION',
    title: 'Over-Bumper Intake',
    summary: 'Dual-shaft compliant roller geometry resting directly on bumper rails to cushion full-field contact.',
    specs: [
      ['Actuation', '3× Kraken X60 (2 roller + 1 axle pivot)'],
      ['Swap Service', '2-bolt removable frame'],
      ['Stow Travel', '120° fold onto shooter face'],
    ],
  },
  {
    id: 'shooter',
    clipId: 'modular',
    kicker: 'ASSEMBLY 04 · LAUNCHER',
    title: 'Modular Drum Shooter',
    summary: 'Bolt-on urethane drum with machined 6061 hubs, steel inertia rims, and pit-swappable printed ramps.',
    specs: [
      ['Throughput', 'Up to 15 BPS comp cadence'],
      ['Hood Sweep', '20°–45° herringbone sector gear'],
      ['Compression', '2 in stealth wheels · 0.9 in squeeze'],
    ],
  },
  {
    id: 'drive',
    clipId: 'auto',
    kicker: 'ASSEMBLY 06 · CHASSIS',
    title: 'SDS MK4i L2 Swerve',
    summary: '8-Kraken chassis with TTB spiked tread and recessed underbelly brain pan behind segmented polycarbonate.',
    specs: [
      ['Footprint', '33.5 × 33.5 in (1/4-20 rivnut bumpers)'],
      ['Navigation', 'ThriftyCam + angled ELP PhotonVision'],
      ['Auto Control', 'Choreo paths · One-button Hub/Pass'],
    ],
  },
];

// ---- Numbered 01 / 04 Engineering Qualities (Barracuda Split Switcher) -----------------------
export const QUALITY_PILLARS = [
  {
    index: '01',
    clipId: 'overview',
    tab: 'Same-Side Geometry',
    title: 'Zero Re-Orientation Under Defense',
    detail:
      'Intaking and shooting across the same robot face preserves chassis heading through narrow field corridors and heavy defensive cycles, shaving dead-time off every scoring volley.',
    stats: [
      ['Intake → Drum Axis', 'Inline front-over-hopper flow'],
      ['Hood Elevation', '20°–45° continuous lookup sweep'],
    ],
    photo: {
      file: 'quality-geometry.jpg',
      title: 'Front Same-Side Flow Profile',
      caption: 'Over-bumper rollers aligned directly beneath the extended polycarbonate hopper and shooter drum.',
      tag: 'CAD PROFILE · GEOMETRY',
      cad: { subId: null, dir: [58, 20], zoom: 1.12, mech: [1, 1, 1] },
    },
  },
  {
    index: '02',
    clipId: 'modular',
    tab: 'Pit Serviceability',
    title: 'Built to Reset Between Matches',
    detail:
      'Two bolts drop the entire intake for an identical spare. The drum shooter unbolts as a standalone cartridge, printed ramps swap in seconds, and segmented bellypan covers open via finger cutouts.',
    stats: [
      ['Intake Swap', '2 structural mounting bolts'],
      ['Electronics Access', 'Segmented 1/8 in polycarb pan'],
    ],
    photo: {
      file: 'quality-service.jpg',
      title: 'Modular Exploded Sub-Assemblies',
      caption: 'Bolt-on shooter module, two-bolt intake mount, and underbelly brain pan separated in CAD.',
      tag: 'CAD EXPLODED · SERVICEABILITY',
      cad: { subId: null, dir: [42, 24], zoom: 1.06, explode: 0.72 },
    },
  },
  {
    index: '03',
    clipId: 'indexer',
    tab: 'Dual-Roller Feed',
    title: 'Anti-Jam Belted Hopper & Kicker',
    detail:
      'Five FRC 254-inspired belted silicone-tube floor rollers feed twin Kraken X44 kickers behind lightened 1/4 in extending hopper side plates—sustaining rapid volleys up to 15 balls per second.',
    stats: [
      ['Hopper Slide', '12 in stroke on 10-32 shoulder rails'],
      ['Peak Cadence', '15 BPS sustained competition rate'],
    ],
    photo: {
      file: 'quality-feed.jpg',
      title: 'Belted Floor & Twin Kicker Stack',
      caption: 'Five live-axle polycarbonate floor tubes feeding the integrated and external X44 kicker shafts.',
      tag: 'CAD FUEL PATH · 15 BPS',
      cad: { subId: 'indexer', dir: [30, 38], zoom: 1.12 },
    },
  },
  {
    index: '04',
    clipId: 'software',
    tab: 'All-Kraken Package',
    title: 'Zero External Motor Controllers',
    detail:
      'Standardizing every drivetrain corner and mechanism on TalonFX-integrated Kraken X60 and X44 actuators clears chassis bellypan volume, tightens CAN reliability, and speeds post-match wire inspection.',
    stats: [
      ['Motor Fleet', '100% Kraken X60 & X44 integrated'],
      ['Harnessing', 'Color-coded + Mini Power Module labels'],
    ],
    photo: {
      file: 'quality-kraken.jpg',
      title: 'Underbelly Brain Pan Packaging',
      caption: 'Recessed electronics compartments, PDH, and containment tray framed from the rear quarter.',
      tag: 'CAD POWER · BRAIN PAN',
      cad: { subId: 'power', dir: [152, 32], zoom: 1.1 },
    },
  },
];

// ---- Curated Behind-the-Bumpers Clip Mapping by Subsystem -----------------------------------
export const SUBSYSTEM_CLIPS = {
  intake: BARRACUDA_HERO.video.clips[1],
  hopper: BARRACUDA_HERO.video.clips[2],
  indexer: BARRACUDA_HERO.video.clips[2],
  shooter: BARRACUDA_HERO.video.clips[3],
  hood: BARRACUDA_HERO.video.clips[3],
  drive: BARRACUDA_HERO.video.clips[5],
  vision: BARRACUDA_HERO.video.clips[4],
  power: BARRACUDA_HERO.video.clips[3],
};

// ---- Per-Subsystem Photos Inside Interactive 3D View (2 slots each) --------------------------
export const SUBSYSTEM_PHOTOS = {
  intake: [
    {
      file: 'intake-rollers.jpg',
      title: 'Compliant Roller Stack',
      caption: '4 in primary compliant wheels backed by 2 in secondary shaft and hex-stock kicker bar.',
      tag: '01A · ROLLERS',
    },
    {
      file: 'intake-mounts.jpg',
      title: '2-Bolt Bumper Interface',
      caption: '1/4 in flex polycarbonate side plates anchored to 1/4 in aluminum brackets resting on bumpers.',
      tag: '01B · PIVOT AXLE',
    },
  ],
  hopper: [
    {
      file: 'hopper-extended.jpg',
      title: 'Extended Hopper Geometry',
      caption: 'Cam-driven 12 in outward extension deployed automatically when the intake lowers.',
      tag: '02A · EXTENDED',
    },
    {
      file: 'hopper-rails.jpg',
      title: '10-32 Shoulder Bolt Rails',
      caption: 'Lightened 1/4 in polycarbonate panels captive behind internal fender washer stops.',
      tag: '02B · SLIDE RAILS',
    },
  ],
  indexer: [
    {
      file: 'indexer-floor.jpg',
      title: '5-Tube Silicone Floor',
      caption: 'FRC 254-inspired 3D-printed live-axle pulleys with belted polycarbonate and silicone tubes.',
      tag: '03A · FLOOR TUBES',
    },
    {
      file: 'indexer-kicker.jpg',
      title: 'Dual Kraken X44 Kickers',
      caption: 'Integrated + external rear kicker wheels clearing bridged fuel stacks cleanly.',
      tag: '03B · TWIN KICKER',
    },
  ],
  shooter: [
    {
      file: 'shooter-drum.jpg',
      title: 'Solid Urethane Full-Width Drum',
      caption: 'Twin Kraken X60 drive launching across the hopper in a bolt-on sub-frame.',
      tag: '04A · DRUM MODULE',
    },
    {
      file: 'shooter-flywheel.jpg',
      title: 'Two-Part Machined Flywheel',
      caption: 'In-house 1/4 in 6061 tapped hex hub paired with SendCutSend 1/2 in mild steel rim.',
      tag: '04B · INERTIA RIM',
    },
  ],
  hood: [
    {
      file: 'hood-sector.jpg',
      title: 'Herringbone Sector Gear',
      caption: '223/18 pitch 3D-printed herringbone arc running on low-profile bushings (20°–45°).',
      tag: '05A · ELEVATION',
    },
    {
      file: 'hood-stealth.jpg',
      title: 'Stealth Backspin Rollers',
      caption: '2 in stealth wheel gearbox applying 0.9 in ball squeeze on exit.',
      tag: '05B · BACKSPIN',
    },
  ],
  drive: [
    {
      file: 'drive-swerve.jpg',
      title: 'SDS MK4i L2 Corners',
      caption: '8× Kraken X60 swerve corners shod with spiked TTB molded plastic carpet tread.',
      tag: '06A · MK4I L2',
    },
    {
      file: 'drive-frame.jpg',
      title: '2 × 1 Tube Perimeter',
      caption: 'Pocketed drivebase rails machined to maximize internal hopper and bellypan volume.',
      tag: '06B · CHASSIS',
    },
  ],
  vision: [
    {
      file: 'vision-cameras.jpg',
      title: 'Dual Camera Mounts',
      caption: 'Front ThriftyCam and 20°-angled rear ELP USB module wired to Orange Pi 5.',
      tag: '07A · CAMERAS',
    },
    {
      file: 'vision-calib.jpg',
      title: 'PhotonVision Multi-Tag Lock',
      caption: 'Real-time time-of-flight velocity lead driving one-button Hub & Pass switching.',
      tag: '07B · LOCALIZATION',
    },
  ],
  power: [
    {
      file: 'power-brainpan.jpg',
      title: 'Segmented Polycarb Brain Pan',
      caption: 'Recessed electronics compartments under 1/8 in finger-hole service covers.',
      tag: '08A · BRAIN PAN',
    },
    {
      file: 'power-battery.jpg',
      title: 'Printed Battery Containment Tray',
      caption: 'Polycarbonate retention failsafe + internal resistance matched match packs.',
      tag: '08B · BATTERY QA',
    },
  ],
  bumpers: [
    {
      file: 'bumpers-rivnut.jpg',
      title: '1/4-20 Rivnut Mounting',
      caption: 'Rigid threaded rail anchors built to hold tight through heavy defense.',
      tag: '09A · RIVNUTS',
    },
    {
      file: 'bumpers-corner.jpg',
      title: '33.5 × 33.5 in Frame Perimeter',
      caption: 'Foam-on-wood construction retaining the clean post-Dalton climber cutout.',
      tag: '09B · PERIMETER',
    },
  ],
  climber: [
    {
      file: 'climber-dalton.jpg',
      title: 'Dalton 2-Stage Tower Climber',
      caption: 'Early season AndyMark Climber-in-a-Box driven by Kraken X44 + 25:1 MAXPlanetary (removed post-Dalton).',
      tag: 'DALTON ARCHIVE · CLIMBER',
    },
  ],
};

// ---- Consolidated Verified Pit Scout Data (Modal + QR Target ?view=scout) --------------------
export const PIT_SCOUT_DATA = {
  team: 'FRC 1002 · Wheeler CircuitRunners',
  robot: 'Entropy (2026 Competition Robot)',
  event: 'PCH District Championship',
  qrCaption: 'Scan to open mobile spec card on your phone',
  metrics: [
    ['Dimensions w/ Bumpers', '33.5 × 33.5 in (1/4-20 rivnut mounts)'],
    ['Drivetrain', '4× SDS MK4i L2 Swerve · 8× Kraken X60'],
    ['Wheel Tread', 'TTB spiked molded plastic carpet tread'],
    ['Motor Fleet', '100% Kraken X60 & X44 (zero external controllers)'],
    ['Intake', 'Over-bumper 4 in + 2 in compliant rollers (2-bolt swap)'],
    ['Hopper', 'Extending 1/4 in polycarb side plates (12 in cam stroke)'],
    ['Indexer', '5 belted polycarb/silicone tubes (X44) + twin X44 kickers'],
    ['Shooter', 'Full-width solid urethane drum · twin X60 · 6061/steel flywheels'],
    ['Hood Range', '20°–45° herringbone sector gear · 2 in stealth backspin wheels'],
    ['Sustained Throughput', 'Up to 15 BPS competition firing cadence'],
    ['Vision & Localization', 'Front ThriftyCam + 20° ELP USB · PhotonVision on Orange Pi 5'],
    ['Autonomous & Aiming', 'Choreo paths · One-button Hub/Pass LUT · Shoot-on-the-move'],
    ['Climber Status', 'Removed post-Dalton to maximize fuel capacity & cycle rate'],
    ['Pit Serviceability', 'Underbelly brain pan (1/8 in segmented covers) + swappable printed ramps'],
  ],
  quickNotes: [
    'Intakes and shoots over the front same-side geometry (no 180° spin needed to score).',
    'Batteries are IR-screened and locked inside a 3D-printed containment tray with polycarb failsafe.',
    'Entire intake detaches with 2 bolts for an identical pit spare; shooter drum bolts on cleanly.',
  ],
};

