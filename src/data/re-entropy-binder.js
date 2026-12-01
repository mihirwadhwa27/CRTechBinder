// Structured technical binder content for FRC Team 1002 (Wheeler CircuitRunners) — Re-Entropy (Off-Season).
// Pairs directly with SUBSYSTEMS and kinematic/trajectory configs in src/robots/re-entropy.js, mechanism.js & fuel.js.

export const BINDER_META = {
  team: 'FRC Team 1002',
  teamName: 'Wheeler CircuitRunners',
  season: 'Off-Season Competition Robot',
  title: 'Built for 33 BPS Throughput.',
  summary:
    'Re-Entropy is Team 1002’s off-season platform engineered around high-volume fuel cycling: an over-bumper polycarbonate-buffered intake, a 55-ball extending hopper with elastic-pivot locks, a 15° stub-roller floor feeding a compliant kicker, and a 6,500 rpm flywheel drum shooter.',
  designPillars: [
    {
      label: '12-Bolt Modular Intake Wrists',
      detail:
        'Aluminum wrist plates bolt directly to the pivot sprocket so the entire collision-buffered intake comes off with 12 bolts for rapid pit swaps.',
    },
    {
      label: 'Speed-Matched Fuel Path',
      detail:
        'The 2.25 in compliant kicker wheels match the tangential speed of the 15° silicone-tube floor, while hood exit rollers match the 4 in drum surface speed.',
    },
    {
      label: 'Elastic-Lock 55-Ball Hopper',
      detail:
        'A 12 in extending polycarbonate hopper uses chamfered edges so the intake pulls up while shooting, locking into place with elastic-pivot bolts.',
    },
  ],
};

export const HERO_KPI_STRIP = [
  { value: '33.9 × 33.9 in', label: 'Two-piece bumper & polycarb armor footprint' },
  { value: '33 BPS Peak', label: 'Sustained competition burst simulation rate' },
  { value: '55 + 8 Balls', label: 'Hopper capacity plus CANrange indexer queue' },
  { value: '6,500 RPM', label: '4:1 geared flywheel (7 lb·in² inertia)' },
];

export const BINDER_FILTERS = [
  { id: 'all', label: 'All Subsystems', ids: null },
  { id: 'fuel', label: 'Fuel Path', ids: ['intake', 'hopper', 'indexer', 'shooter', 'hood'] },
  { id: 'chassis', label: 'Drivetrain & Frame', ids: ['drive', 'bumpers'] },
  { id: 'control', label: 'Vision & Power', ids: ['vision', 'power'] },
];

export const SUBSYSTEM_EXTRAS = {
  intake: {
    group: 'Fuel Path',
    specs: [
      ['Stow travel', '130° fold-over onto rollers'],
      ['Collision buffer', 'Front crash bar + twin 1/4 in polycarb plates'],
    ],
  },
  hopper: {
    group: 'Fuel Path',
    specs: [
      ['Sensing', 'Top CANrange triggers intake actuation'],
      ['Geometry', 'Chamfered front edge clears raised intake'],
    ],
  },
  indexer: {
    group: 'Fuel Path',
    specs: [
      ['Floor angle', '15° belted stub-roller system'],
      ['Queue sensor', 'CANrange under drum (8 extra balls)'],
    ],
  },
  shooter: {
    group: 'Fuel Path',
    specs: [
      ['Drum', '4 in grip-taped aluminum tube'],
      ['Flywheel inertia', '7 lb·in² at ~4:1 step-up'],
    ],
  },
  hood: {
    group: 'Fuel Path',
    specs: [
      ['Travel range', '34° articulated sweep'],
      ['Exit rollers', 'Grip-taped aluminum tubes matched to drum speed'],
    ],
  },
  drive: {
    group: 'Drivetrain & Frame',
    specs: [['Chassis frame', '2 × 1 tube perimeter with corner gussets']],
  },
  vision: {
    group: 'Vision & Power',
    specs: [['Packaging', 'Rear-mounted ThriftyCam + Orange Pi 5']],
  },
  power: {
    group: 'Vision & Power',
    specs: [['Packaging', 'Low bellypan layout around frame center']],
  },
  bumpers: {
    group: 'Drivetrain & Frame',
    specs: [['Side shielding', 'Polycarb panels protect belts, gears & pulleys']],
  },
};

export const ITERATIONS = [
  {
    index: '01',
    area: 'Intake Collision & Swap',
    subsystemId: 'intake',
    beforeTitle: 'Standard Rigid Pivot Arms',
    beforeDetail:
      'Fixed rigid intake arms transmit frontal impacts directly into the pivot gearbox and require major disassembly after contact damage.',
    afterTitle: '1/4 in Polycarb Buffers & 12-Bolt Wrists',
    afterDetail:
      'Added a heavy front crash bar backed by twin 1/4 in polycarbonate plates to absorb hits, plus aluminum wrist plates at the pivot sprocket so the full intake swaps with 12 bolts.',
  },
  {
    index: '02',
    area: 'Hopper Retention & Clearances',
    subsystemId: 'hopper',
    beforeTitle: 'Fixed Hopper Walls',
    beforeDetail:
      'Static side walls limit capacity inside the 33.9 in frame perimeter and force the intake to stay down during firing cycles.',
    afterTitle: '12 in Extending Elastic-Lock Hopper',
    afterDetail:
      'Built bent-aluminum-bracketed polycarbonate panels that extend 12 in, lock automatically via elastic-pivot bolts, and feature a chamfered front edge so the intake pulls up while shooting.',
  },
  {
    index: '03',
    area: 'Indexer Service & Grip',
    subsystemId: 'indexer',
    beforeTitle: 'Solid-Shaft Floor Rollers',
    beforeDetail:
      'Single-piece floor shafts require tearing down side plates whenever a roller wears out and can slip against jammed balls.',
    afterTitle: '15° Stub-Roller Floor & Compliant Kicker',
    afterDetail:
      'Belted silicone-over-polycarb tubes on stub shafts allow single-roller swaps, paired with 10× 2.25 in compliant kicker wheels matched to floor tangential speed and an 8-ball CANrange buffer.',
  },
  {
    index: '04',
    area: 'Flywheel Energy & Hood Tracking',
    subsystemId: 'shooter',
    beforeTitle: 'Ungeared Drum Inertia',
    beforeDetail:
      'Direct-drive shooter rollers lose RPM rapidly during dense 33 BPS bursts, causing shot drop-off mid-volley.',
    afterTitle: '6,500 RPM 4:1 Flywheel & Speed-Matched Hood',
    afterDetail:
      'Geared a 7 lb·in² flywheel up 61T to 15T from the 4 in grip-taped drum (4× Kraken X60) and geared the twin-plate 34° hood rollers to match drum surface velocity.',
  },
];

export const SOFTWARE_PILLARS = [
  {
    title: 'CANrange Hopper & Drum Sequencing',
    detail:
      'Dual CANrange sensors automate fuel flow: a top-of-hopper sensor signals when to actuate the intake, while a sensor beneath the main drum stages up to 8 extra balls inside the indexer.',
    metrics: [
      ['Hopper Trigger', 'Top CANrange intake auto-stow'],
      ['Drum Buffer', '8-ball pre-shooter queue'],
    ],
  },
  {
    title: 'Wide-Angle Coprocessor Vision',
    detail:
      'An 80° lens ThriftyCam feeds an actively cooled Orange Pi 5 coprocessor (40 mm fan) mounted cleanly in the rear superstructure for continuous field localization.',
    metrics: [
      ['Camera', 'ThriftyCam, 80° wide FOV'],
      ['Compute', 'Orange Pi 5 + 40 mm cooling fan'],
    ],
  },
  {
    title: 'Variable-Angle Hood Control',
    detail:
      'A Kraken X44 drives twin hood plates through a 12T-to-36T 143T belt stage and 10T pinions across a 34° arc, tuning shot trajectory without large drum RPM swings.',
    metrics: [
      ['Hood Sweep', '34° articulated range'],
      ['Pinion Stage', '10T twin-plate drive'],
    ],
  },
];

export const ELECTRICAL_PILLARS = [
  {
    title: 'Bellypan Power & Radio Layout',
    detail:
      'The battery, 120 A main breaker, REV PDH, and VH-109 radio sit packaged low around the bellypan to keep the center of gravity planted under high-speed MK5n cornering.',
    metrics: [
      ['Distribution', 'REV PDH + 120 A main breaker'],
      ['Telemetry', 'VH-109 robot radio'],
    ],
  },
  {
    title: 'High-Power Kraken Architecture',
    detail:
      'Twelve Kraken X60s drive the intake, indexer, shooter, and swerve translation while five Kraken X44s handle swerve steering and hood articulation—zero external controllers.',
    metrics: [
      ['Kraken X60 Fleet', '12× (intake, indexer, drum, drive)'],
      ['Kraken X44 Fleet', '5× (4× steer + 1× hood)'],
    ],
  },
  {
    title: 'Two-Piece Bumper & Belt Armor',
    detail:
      'Foam-on-wood two-piece bumpers wrap the 33.9 × 33.9 in perimeter while bolted polycarbonate side panels shield every shooter and indexer belt, gear, and pulley.',
    metrics: [
      ['Footprint', '33.9 × 33.9 in wrapped perimeter'],
      ['Armor', 'Bolted polycarb belt/pulley shields'],
    ],
  },
];

export const BARRACUDA_HERO = {
  eyebrow: 'FRC TEAM 1002 · WHEELER CIRCUITRUNNERS',
  eventTag: 'OFF-SEASON COMPETITION ROBOT · 33 BPS PLATFORM',
  title: 'RE-ENTROPY',
  leadLeft:
    'Team 1002’s off-season high-throughput fuel platform: a crash-buffered over-bumper intake, 55-ball elastic-lock extending hopper, and 15° stub-roller indexer.',
  leadRight:
    'Engineered for sustained 33 BPS bursts with 12-bolt modular intake wrists, a 6,500 rpm 4:1 step-up flywheel drum, and speed-matched adjustable hood rollers.',
  video: {
    title: 'Re-Entropy CAD Architecture & Mechanism Views',
    subtitle: 'TEAM 1002 OFF-SEASON CAD · INTERACTIVE ANGLES',
    clips: [
      {
        id: 're-cad-overview',
        kind: 'cad',
        file: 're-hero-overview.jpg',
        label: '01 · Full Platform',
        timeLabel: 'ISO CAD',
        tag: '01 · FULL ASSEMBLY',
        title: 'Re-Entropy Off-Season Competition CAD',
        caption: '33.9 × 33.9 in perimeter packaging over-bumper intake, 55-ball hopper, 15° indexer, and 6,500 rpm drum.',
        cad: { subId: null, dir: [-139, 24], zoom: 1.14, mech: [1, 1, 1] },
      },
      {
        id: 're-cad-intake',
        kind: 'cad',
        file: 're-hero-intake.jpg',
        label: '02 · Buffered Intake',
        timeLabel: '12-BOLT WRIST',
        tag: '02 · COLLECTION',
        title: 'Crash-Buffered Over-Bumper Intake',
        caption: 'Heavy front crash bar, twin 1/4 in polycarbonate shields, and 12-bolt aluminum wrist plates.',
        cad: { subId: 'intake', dir: [42, 20], zoom: 1.08, mech: [1, 1, 1] },
      },
      {
        id: 're-cad-indexer',
        kind: 'cad',
        file: 're-hero-indexer.jpg',
        label: '03 · 15° Indexer',
        timeLabel: 'STUB ROLLERS',
        tag: '03 · FUEL FEED',
        title: '15° Stub-Roller Floor & Compliant Kicker',
        caption: 'Belted silicone floor tubes aligned with 10× 2.25 in compliant kicker wheels under the drum.',
        cad: { subId: 'indexer', dir: [32, 36], zoom: 1.12, mech: [1, 1, 1] },
      },
      {
        id: 're-cad-shooter',
        kind: 'cad',
        file: 're-hero-shooter.jpg',
        label: '04 · 6,500 RPM Drum',
        timeLabel: '4:1 FLYWHEEL',
        tag: '04 · LAUNCHER',
        title: '4 in Grip-Taped Drum & 34° Articulated Hood',
        caption: '7 lb·in² 61T:15T step-up flywheel paired with twin-plate pinion hood and speed-matched exit rollers.',
        cad: { subId: 'shooter', dir: [-148, 22], zoom: 1.14, mech: [1, 1, 1] },
      },
      {
        id: 're-cad-exploded',
        kind: 'cad',
        file: 're-hero-exploded.jpg',
        label: '05 · Exploded CAD',
        timeLabel: 'SUBSYSTEMS',
        tag: '05 · EXPLODED',
        title: 'Exploded Off-Season Platform Architecture',
        caption: 'All ten subsystems separated along service axes showing belt armor, bellypan layout, and modular mounts.',
        cad: { subId: null, dir: [-132, 25], zoom: 1.04, explode: 0.78 },
      },
    ],
  },
};

export const VARIANT_CARDS = [
  {
    id: 'intake',
    kicker: 'ASSEMBLY 01 · COLLECTION',
    title: 'Over-Bumper Intake',
    summary: 'Crash-bar & 1/4 in polycarbonate buffered intake with 12-bolt aluminum wrist plates for fast pit swaps.',
    specs: [
      ['Roller / Pivot', '2× X60 rollers · X60 + 25:1 MAXPlanetary'],
      ['Final Stage', '#25 chain, 12T to 36T (130° stow)'],
      ['Serviceability', '12-bolt modular wrist detachment'],
    ],
  },
  {
    id: 'shooter',
    kicker: 'ASSEMBLY 04 · LAUNCHER',
    title: '6,500 RPM Flywheel Drum',
    summary: '4 in grip-taped aluminum drum powered by 4× Kraken X60s with a 4:1 geared 7 lb·in² flywheel.',
    specs: [
      ['Throughput', 'Up to 33 BPS simulated comp burst'],
      ['Flywheel Ratio', '61T to 15T step-up · 6,500 rpm'],
      ['Hood Sweep', '34° twin-plate pinion drive'],
    ],
  },
  {
    id: 'drive',
    kicker: 'ASSEMBLY 06 · CHASSIS',
    title: 'SDS MK5n Swerve & Armor',
    summary: '2 × 1 gusseted tube frame with MK5n corners, low bellypan PDH/VH-109, and polycarb belt armor.',
    specs: [
      ['Footprint', '33.9 × 33.9 in two-piece bumpers'],
      ['Drivetrain', '4× SDS MK5n · 4× X60 + 4× X44'],
      ['Vision', 'ThriftyCam 80° + Orange Pi 5'],
    ],
  },
];

export const QUALITY_PILLARS = [
  {
    index: '01',
    tab: '33 BPS Fuel Flow',
    title: 'Speed-Matched From Floor to Exit',
    detail:
      'Every transfer stage is geared to match surface velocity: 10× 2.25 in compliant kicker wheels match the 15° silicone floor tubes, and hood rollers match the 4 in main drum.',
    stats: [
      ['Peak Sim Rate', '33 BPS sustained flex burst'],
      ['Indexer Queue', '8 extra balls via under-drum CANrange'],
    ],
    photo: {
      file: 're-quality-flow.jpg',
      title: '15° Indexer & Kicker Transition',
      caption: 'Stub-roller floor tubes feeding compliant kicker wheels directly into the 4 in drum.',
      tag: 'CAD FUEL PATH · 33 BPS',
      cad: { subId: 'indexer', dir: [34, 34], zoom: 1.12 },
    },
  },
  {
    index: '02',
    tab: '12-Bolt Wrist Swap',
    title: 'Collision-Buffered & Pit-Modular',
    detail:
      'A heavy front crash bar and twin 1/4 in polycarbonate plates absorb impacts before force reaches the frame. Aluminum wrist plates at the pivot sprocket release in 12 bolts.',
    stats: [
      ['Impact Plates', 'Twin 1/4 in polycarbonate shields'],
      ['Pivot Gearbox', 'Kraken X60 + 5:1 × 5:1 MAXPlanetary'],
    ],
    photo: {
      file: 're-quality-intake.jpg',
      title: 'Modular Wrist & Crash Bar Assembly',
      caption: '12-bolt aluminum wrist plates joining the 130° folding intake to the #25 chain sprocket.',
      tag: 'CAD SERVICEABILITY · 12 BOLTS',
      cad: { subId: 'intake', dir: [48, 22], zoom: 1.1 },
    },
  },
  {
    index: '03',
    tab: 'Elastic-Lock Hopper',
    title: '55-Ball Capacity With Active Intake Pull-Up',
    detail:
      'The 12 in extending polycarbonate hopper uses bent aluminum brackets and a chamfered front edge so the intake can fold upward while shooting, locked by elastic-pivot bolts.',
    stats: [
      ['Hopper Volume', '55 balls (+8 in indexer)'],
      ['Retention Lock', 'Twin elastic-pivot side bolts'],
    ],
    photo: {
      file: 're-quality-hopper.jpg',
      title: 'Elastic-Pivot Hopper Lock Detail',
      caption: 'Side lock plate driven by top elastic post snapping into the extended rail notch.',
      tag: 'CAD HOPPER · 55 BALLS',
      cad: { subId: 'hopper', dir: [-52, 26], zoom: 1.1 },
    },
  },
  {
    index: '04',
    tab: '6,500 RPM Flywheel',
    title: 'High-Inertia Drum & 34° Articulated Hood',
    detail:
      'Four Kraken X60s drive the 4 in grip-taped drum through 20T–30T HTD 5 mm belts while stepping a 7 lb·in² flywheel up 61T:15T to 6,500 rpm—minimizing recovery drop between shots.',
    stats: [
      ['Flywheel Inertia', '7 lb·in² @ 6,500 rpm'],
      ['Hood Actuation', 'Kraken X44 · 12T:36T + 10T pinions'],
    ],
    photo: {
      file: 're-quality-shooter.jpg',
      title: '4:1 Step-Up Flywheel & Hood Sector',
      caption: 'Twin hood plates and 61T-to-15T flywheel drive mounted inside polycarb side armor.',
      tag: 'CAD SHOOTER · 6,500 RPM',
      cad: { subId: 'shooter', dir: [-146, 24], zoom: 1.14 },
    },
  },
];

export const SUBSYSTEM_PHOTOS = {
  intake: [
    {
      file: 're-intake-crashbar.jpg',
      title: 'Crash Bar & Polycarb Buffers',
      caption: 'Front collision bar paired with twin 1/4 in polycarbonate plates and dual X60 roller drives.',
      tag: '01A · IMPACT BUFFER',
    },
    {
      file: 're-intake-wrists.jpg',
      title: '12-Bolt Aluminum Wrist Plates',
      caption: 'Modular wrist plates bolted to the #25 chain 12T:36T pivot sprocket for rapid replacement.',
      tag: '01B · WRIST SWAP',
    },
  ],
  hopper: [
    {
      file: 're-hopper-extended.jpg',
      title: '12 in Extending Polycarb Shell',
      caption: 'Bent-aluminum-bracketed polycarbonate hopper with chamfered front edge for shooting clearance.',
      tag: '02A · 55-BALL SHELL',
    },
    {
      file: 're-hopper-lock.jpg',
      title: 'Elastic-Pivot Bolt Lock',
      caption: 'Side elastic-pivot mechanism snapping a retention bolt into the extended hopper slot.',
      tag: '02B · ELASTIC LOCK',
    },
  ],
  indexer: [
    {
      file: 're-indexer-floor.jpg',
      title: '15° Stub-Roller Floor',
      caption: 'Belted silicone-over-polycarb tubes on stub mounts for individual roller replacement.',
      tag: '03A · STUB ROLLERS',
    },
    {
      file: 're-indexer-kicker.jpg',
      title: '10× Compliant Wheel Kicker',
      caption: '2.25 in compliant wheels matched to floor tangential speed + under-drum CANrange.',
      tag: '03B · KICKER STAGE',
    },
  ],
  shooter: [
    {
      file: 're-shooter-drum.jpg',
      title: '4 in Grip-Taped Aluminum Drum',
      caption: '4× Kraken X60 drive with 20T:30T HTD 5 mm belts feeding up from the indexer.',
      tag: '04A · MAIN DRUM',
    },
    {
      file: 're-shooter-flywheel.jpg',
      title: '61T:15T Inertia Flywheel',
      caption: '7 lb·in² flywheel geared up ~4:1 to spin at 6,500 rpm for rapid volley recovery.',
      tag: '04B · 6,500 RPM',
    },
  ],
  hood: [
    {
      file: 're-hood-plates.jpg',
      title: 'Twin-Plate Pinion Hood',
      caption: 'Kraken X44 driving 12T:36T 143T belt into 10T pinions across a 34° elevation sweep.',
      tag: '05A · PINION SWEEP',
    },
    {
      file: 're-hood-rollers.jpg',
      title: 'Speed-Matched Hood Rollers',
      caption: 'Grip-taped aluminum exit rollers geared to match the surface speed of the main drum.',
      tag: '05B · EXIT ROLLERS',
    },
  ],
  drive: [
    {
      file: 're-drive-mk5n.jpg',
      title: 'SDS MK5n Swerve Corners',
      caption: '4× SDS MK5n modules driven by Kraken X60 drive and Kraken X44 steer motors.',
      tag: '06A · MK5N SWERVE',
    },
    {
      file: 're-drive-frame.jpg',
      title: '2 × 1 Gusseted Tube Frame',
      caption: 'Corner-gusseted chassis supporting the 15° indexer floor and low bellypan electronics.',
      tag: '06B · TUBE CHASSIS',
    },
  ],
  vision: [
    {
      file: 're-vision-camera.jpg',
      title: 'ThriftyCam 80° Field Mount',
      caption: 'Wide-angle camera mounted beside the rear superstructure for AprilTag localization.',
      tag: '07A · THRIFTYCAM',
    },
    {
      file: 're-vision-opi.jpg',
      title: 'Orange Pi 5 & 40 mm Cooling',
      caption: 'Actively cooled onboard coprocessor handling real-time vision pose pipelines.',
      tag: '07B · ORANGE PI 5',
    },
  ],
  power: [
    {
      file: 're-power-bellypan.jpg',
      title: 'Bellypan PDH & Breaker',
      caption: 'REV PDH, 120 A main breaker, and battery packaged low around the frame center.',
      tag: '08A · POWER CORE',
    },
    {
      file: 're-power-radio.jpg',
      title: 'VH-109 Radio Integration',
      caption: 'Clean low-profile radio and distribution layout shielded inside the frame perimeter.',
      tag: '08B · VH-109',
    },
  ],
  bumpers: [
    {
      file: 're-bumpers-wrap.jpg',
      title: 'Two-Piece Wrapped Bumpers',
      caption: '33.9 × 33.9 in foam-on-wood two-piece bumper geometry protecting all four corners.',
      tag: '09A · 33.9 IN WRAP',
    },
    {
      file: 're-bumpers-armor.jpg',
      title: 'Polycarb Side Belt Armor',
      caption: 'Bolted polycarbonate side panels shielding shooter and indexer belts, gears, and pulleys.',
      tag: '09B · SIDE ARMOR',
    },
  ],
};

export const PIT_SCOUT_DATA = {
  team: 'FRC 1002 · Wheeler CircuitRunners',
  robot: 'Re-Entropy (Off-Season Competition Robot)',
  event: 'Team 1002 Off-Season Platform',
  qrCaption: 'Scan to open Re-Entropy mobile spec card on your phone',
  metrics: [
    ['Dimensions w/ Bumpers', '33.9 × 33.9 in (two-piece + polycarb side armor)'],
    ['Drivetrain', '4× SDS MK5n Swerve · 4× Kraken X60 drive + 4× X44 steer'],
    ['Frame Structure', '2 × 1 tube perimeter braced by corner gussets'],
    ['Intake', 'Over-bumper · 2× X60 rollers · X60 + 25:1 MAXPlanetary pivot · 12-bolt swap'],
    ['Hopper', '55 balls · 12 in extending polycarb · twin elastic-pivot locks + CANrange'],
    ['Indexer', '15° stub-roller silicone floor · 4× X60 · 10× 2.25 in compliant kicker + 8-ball queue'],
    ['Shooter', '4 in grip-taped aluminum drum · 4× X60 · 7 lb·in² flywheel @ 6,500 rpm (61T:15T)'],
    ['Hood', '34° sweep · Kraken X44 · 12T:36T (143T belt) + 10T pinions · speed-matched rollers'],
    ['Peak Sim Cadence', 'Up to 33 BPS sustained competition burst simulation'],
    ['Vision', 'ThriftyCam (80° lens) + Orange Pi 5 with 40 mm fan'],
    ['Power & Radio', 'REV PDH · 120 A main breaker · VH-109 radio in low bellypan'],
  ],
  quickNotes: [
    'Entire over-bumper intake detaches via 12 bolts at the aluminum wrist plates for fast spare swaps.',
    'Chamfered hopper front allows the intake to fold upward while shooting through the full 55-ball capacity.',
    'Stub-roller floor tubes replace individually without tearing down the 15° indexer frame.',
  ],
};
