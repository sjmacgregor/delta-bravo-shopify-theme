/* ==========================================================================
   DELTA BRAVO — 3D BELT & PLATE CARRIER RIG BUILDER (ULAW™)
   Zero-dependency real-time 3D perspective engine with 3D drag-and-drop
   holsters, live MOLLE slot snapping, collision checks, BOGO pricing,
   and Cart integration.
   ========================================================================== */

window.ULAW_RIG_BUILDER = (function () {
  'use strict';

  // --------------------------------------------------------------------------
  // CONSTANTS & PALETTES
  // --------------------------------------------------------------------------
  const RIG_COLORS = {
    black: { label: 'Black', hex: '#23262B', web: '#1A1D22', trim: '#2E3238', inside: '#16181C', buckle: '#1C1F24', swatch: '#202328', condorFile: 'condor-lcs-vector-black.png', koreFile: 'kore-micro-molle-black.png', mopcFile: 'condor-mopc-gen2-black.png' },
    coyote: { label: 'Coyote Brown', hex: '#8F7A5B', web: '#7D6A4E', trim: '#9C8767', inside: '#202225', buckle: '#7A6345', swatch: '#8F7A5B', condorFile: 'condor-lcs-vector-coyote.png', koreFile: 'kore-micro-molle-coyote.png', mopcFile: 'condor-mopc-gen2-coyote.png' },
    ranger: { label: 'Olive Drab', hex: '#566142', web: '#495237', trim: '#65714E', inside: '#1E211D', buckle: '#1C1F24', swatch: '#566142', condorFile: 'condor-lcs-vector-olive.png', koreFile: 'kore-micro-molle-ranger.png', mopcFile: 'condor-mopc-gen2-olive.png' }
  };
  const MOPC_BACK_FILE = 'condor-mopc-gen2-black-back.png';

  function getRigColorLabel(colorKey, platformId, beltStyle) {
    const pid = platformId || state.platform;
    const bs = beltStyle || state.beltStyle;
    if (colorKey === 'ranger' && pid === 'belt' && bs === 'kore') return 'Ranger Green';
    return (RIG_COLORS[colorKey] || RIG_COLORS.black).label;
  }

  const HOLSTER_COLORS = {
    black: { label: 'Matte Black', hex: '#20242C', inner: '#0F1216', accent: '#404856' },
    coyote: { label: 'Coyote Tan', hex: '#9E8560', inner: '#4A3C29', accent: '#BAA17B' },
    ranger: { label: 'Ranger Green', hex: '#58624D', inner: '#282E22', accent: '#738065' },
    orange: { label: 'Safety Orange', hex: '#D95D24', inner: '#5E2208', accent: '#F07A43' }
  };

  const BASE_PLATFORMS = {
    belt: {
      id: 'belt',
      name: 'Condor LCS Vector Belt',
      shortName: 'Condor LCS Vector Belt',
      price: 47,
      cols: 20,
      zones: [
        { id: 'right', name: 'Right Hip', startCol: 0, count: 6, thetaStart: 0.54, thetaEnd: 2.00 },
        { id: 'back', name: 'Back', startCol: 6, count: 8, thetaStart: 2.12, thetaEnd: 4.16 },
        { id: 'left', name: 'Left Hip', startCol: 14, count: 6, thetaStart: 4.28, thetaEnd: 5.74 }
      ]
    },
    carrier: {
      id: 'carrier',
      name: 'Condor MOPC Gen 2 Plate Carrier',
      shortName: 'Condor MOPC Gen 2',
      price: 99,
      cols: 20,
      zones: [
        { id: 'front', name: 'Front Chest', startCol: 0, count: 6 },
        { id: 'right', name: 'Right Side', startCol: 6, count: 4 },
        { id: 'back', name: 'Back Panel', startCol: 10, count: 6 },
        { id: 'left', name: 'Left Side', startCol: 16, count: 4 }
      ]
    }
  };

  const DROP_LEG_ZONES = {
    right: { id: 'drop-right', name: 'Right Drop Leg', startCol: 20, count: 4, side: 1 },
    left: { id: 'drop-left', name: 'Left Drop Leg', startCol: 24, count: 4, side: -1 }
  };
  const DROP_LEG_UNIT_PRICE = 34;

  const CAMERA_PRESETS = {
    iso: { yaw: 0.42, pitch: 0.28, dist: 6.15 },
    front: { yaw: 0.0, pitch: 0.18, dist: 6.30 },
    right: { yaw: Math.PI / 2, pitch: 0.20, dist: 6.05 },
    back: { yaw: Math.PI, pitch: 0.22, dist: 6.30 },
    left: { yaw: -Math.PI / 2, pitch: 0.20, dist: 6.05 }
  };

  function rigAsset(file) {
    return (window.ULAW_ASSET_URLS && window.ULAW_ASSET_URLS[file]) ? window.ULAW_ASSET_URLS[file] : ('assets/' + file);
  }

  const MOUNT_STYLES = ['Mag Pouch Insert', 'Laser Cut MOLLE', 'Micro MOLLE', 'MOLLE', 'Belt Clip'];

  const FALLBACK_BELT_MODELS = [
    { id: 'belt-condor-lcs-vector', name: 'Condor LCS Vector Belt', price: 47, recommendedMount: 'Laser Cut MOLLE', image: rigAsset('condor-lcs-vector-black.png') },
    { id: 'belt-kore-micro-molle', name: 'KORE Essentials Micro MOLLE Battle Belt', price: 140, recommendedMount: 'Micro MOLLE', image: rigAsset('kore-micro-molle-black.png'), sizes: ['Standard (Cut-to-Size 24–48" Waist)', 'XL (Cut-to-Size 48–60" Waist)'] },
    { id: 'belt-operator-molle', name: 'Operator 2-Piece MOLLE Tool Belt', price: 68, recommendedMount: 'Laser Cut MOLLE', image: rigAsset('ulaw-belt-hero-studio-white.jpg') },
    { id: 'belt-edc-work', name: 'Compact 1.5" EDC Trades Belt', price: 42, recommendedMount: 'Belt Clip', image: rigAsset('ulaw-belt-hero-edc-side.jpg') },
    { id: 'belt-inner-loop', name: 'Low-Profile Inner Loop Belt', price: 24, recommendedMount: 'Belt Clip', image: rigAsset('ulaw-belt-hero-studio-dark.jpg') }
  ];

  const CARRIER_MODELS = [
    { id: 'carrier-condor-mopc-gen2', name: 'Condor MOPC Gen 2 Plate Carrier', price: 99, recommendedMount: 'MOLLE', image: rigAsset('condor-mopc-gen2-black.png') },
    { id: 'carrier-low-profile-slick', name: 'Low-Profile Slick Plate Carrier', price: 98, recommendedMount: 'Mag Pouch Insert', image: rigAsset('ulaw-vest-hero-trio.jpg') },
    { id: 'carrier-trades-chest-rig', name: 'Heavy-Duty Trades Chest Rig', price: 89, recommendedMount: 'MOLLE', image: rigAsset('ulaw-vest-hero-woman-workshop.jpg') }
  ];

  const BASE_SIZES = {
    belt: ['XS/S (26–28" Waist)', 'S/M (30–32" Waist)', 'M/L (34–36" Waist)', 'L/XL (38–40" Waist)', 'XL/XXL (42–44" Waist)'],
    carrier: ['Small / Medium (SAPI M)', 'Large (SAPI L)', 'XL (SAPI XL)']
  };

  function inferRecommendedMountForBelt(p) {
    const key = `${(p && p.id) || ''} ${(p && p.name) || ''}`.toLowerCase();
    if (key.includes('micro') || key.includes('kore')) return 'Micro MOLLE';
    if (key.includes('edc') || key.includes('inner')) return 'Belt Clip';
    return 'Laser Cut MOLLE';
  }

  function getBaseModels(platformId) {
    if (platformId === 'belt') {
      const rc = RIG_COLORS[state.rigColor] || RIG_COLORS.black;
      const condorImg = rigAsset(rc.condorFile);
      const koreImg = rigAsset(rc.koreFile);
      const cat = window.ULAW_CATALOG;
      if (cat && Array.isArray(cat.CATALOG_PRODUCTS)) {
        const belts = cat.CATALOG_PRODUCTS
          .filter(p => p && p.category === 'belts')
          .map(p => ({
            id: p.id,
            name: p.name,
            price: Number(p.price) || 0,
            recommendedMount: p.recommendedMount || inferRecommendedMountForBelt(p),
            sizes: Array.isArray(p.options) && p.options.length ? p.options : BASE_SIZES.belt,
            image: p.id === 'belt-kore-micro-molle'
              ? koreImg
              : (p.id === 'belt-condor-lcs-vector' ? condorImg : (p.image || rigAsset('ulaw-belt-hero-studio-white.jpg')))
          }));
        if (belts.length) return belts;
      }
      return FALLBACK_BELT_MODELS.map(m => {
        if (m.id === 'belt-kore-micro-molle') return { ...m, image: koreImg };
        if (m.id === 'belt-condor-lcs-vector') return { ...m, image: condorImg };
        return m;
      });
    }
    const mopcImg = rigAsset((RIG_COLORS[state.rigColor] || RIG_COLORS.black).mopcFile);
    return CARRIER_MODELS.map(m => m.id === 'carrier-condor-mopc-gen2' ? { ...m, image: mopcImg } : m);
  }

  function getBaseSizes(platformId, selectedModel) {
    if (selectedModel && Array.isArray(selectedModel.sizes) && selectedModel.sizes.length) {
      return selectedModel.sizes;
    }
    return BASE_SIZES[platformId] || BASE_SIZES.belt;
  }

  function getSelectedBaseModel(platformId) {
    const pid = platformId || state.platform;
    const id = state.baseModelId[pid];
    if (!id) return null;
    return getBaseModels(pid).find(m => m.id === id) || null;
  }

  function getRecommendedMountForPlatform(platformId) {
    const pid = platformId || state.platform;
    const selBase = getSelectedBaseModel(pid);
    if (selBase && selBase.recommendedMount) return selBase.recommendedMount;
    if (pid === 'carrier') return 'MOLLE';
    return state.beltStyle === 'kore' ? 'Micro MOLLE' : 'Laser Cut MOLLE';
  }

  function getDefaultMountForPlatform(platformId) {
    return getRecommendedMountForPlatform(platformId);
  }

  function getActivePlatformShortName(platformId) {
    const pid = platformId || state.platform;
    const selBase = getSelectedBaseModel(pid);
    if (selBase && selBase.name) return selBase.name;
    if (pid === 'belt' && state.beltStyle === 'kore') return 'KORE Micro MOLLE Battle Belt';
    return BASE_PLATFORMS[pid].shortName;
  }

  function applyRecommendedMountToMounted(platformId, prevRec, nextRec) {
    if (!nextRec) return;
    (state.mounted[platformId] || []).forEach(m => {
      if (!m.mountManual || !m.mount || m.mount === prevRec) {
        m.mount = nextRec;
        m.mountManual = false;
      }
    });
  }

  // --------------------------------------------------------------------------
  // STATE
  // --------------------------------------------------------------------------
  const state = {
    platform: 'belt',
    beltStyle: 'condor',
    rigColor: 'black',
    dropLeg: 'none',
    includeDropLeg: false,
    includeBase: false,
    baseModelId: {
      belt: '',
      carrier: ''
    },
    baseQuery: {
      belt: '',
      carrier: ''
    },
    baseDropdownOpen: false,
    baseSize: {
      belt: 'M/L (34–36" Waist)',
      carrier: 'Small / Medium (SAPI M)'
    },
    paletteQuery: '',
    customOpen: false,
    customName: '',
    customWidthMm: 30,
    nextCustomId: 1,
    nextUid: 1,
    selectedUid: null,
    mounted: {
      belt: [],
      carrier: []
    },
    cam: {
      yaw: CAMERA_PRESETS.iso.yaw,
      pitch: CAMERA_PRESETS.iso.pitch,
      dist: CAMERA_PRESETS.iso.dist,
      targetYaw: CAMERA_PRESETS.iso.yaw,
      targetPitch: CAMERA_PRESETS.iso.pitch,
      targetDist: CAMERA_PRESETS.iso.dist
    },
    drag: null, // { source:'palette'|'mounted', item, mountedUid, clientX, clientY, snapSlot, valid, reason }
    orbitDrag: null,
    hoverSlot: null,
    activePreset: 'iso',
    dirty: true
  };

  let api = {
    addBatchToCart: () => {},
    computeCartBogo: () => ({ totalQty: 0, ulawQty: 0, subtotal: 0, discount: 0, total: 0, freeCount: 0, paidCount: 0 }),
    formatPrice: v => {
      const n = Number(v || 0);
      return n % 1 === 0 ? '$' + n.toFixed(0) : '$' + n.toFixed(2);
    },
    getChannelStockStatus: () => ({ status: 'untracked', inStock: true, rawStock: Infinity, inCart: 0, available: Infinity, stockKey: '', message: '' }),
    isLiveStockActive: () => false,
    normalizeMountGroupForStock: (mount) => {
      const s = String(mount || '').trim().toLowerCase();
      if (!s) return '';
      if (s.includes('mag pouch')) return 'MAG_POUCH';
      if (s.includes('belt clip')) return 'BELT_CLIP';
      if (s.includes('molle')) return 'MOLLE';
      return '';
    }
  };

  function getClampOnlyPrice(fullPrice) {
    const cat = window.ULAW_CATALOG;
    if (cat && typeof cat.getClampOnlyPrice === 'function') return cat.getClampOnlyPrice(fullPrice);
    return Math.round((Number(fullPrice) || 0) * 0.5 * 2) / 2;
  }

  function getMountedItemPrice(m) {
    if (!m) return 0;
    const base = Number(m.price) || 0;
    return m.clampOnly ? getClampOnlyPrice(base) : base;
  }

  function getRigItemStockKey(m, mountOverride) {
    if (!m) return '';
    if (m.clampOnly) return 'PRINT_ON_DEMAND_CLAMP';
    if (m.isCustom || m.isCustomChannel || isRigItemCustomChannel(m)) return 'PRINT_ON_DEMAND_CUSTOM';
    const w = parseInt(m.widthMm, 10) || 30;
    const h = parseInt(m.heightMm, 10) || 125;
    const stdW = w >= 60 ? 60 : (w >= 45 ? 45 : 30);
    const stdH = h <= 100 ? 100 : (h >= 150 ? 150 : 125);
    const defaultMount = getDefaultMountForPlatform(state.platform);
    const mountVal = mountOverride || m.mount || defaultMount;
    const mg = typeof api.normalizeMountGroupForStock === 'function'
      ? api.normalizeMountGroupForStock(mountVal)
      : '';
    if (!mg) return '';
    return `${stdH}X${stdW}|${mg}`;
  }

  let PALETTE_ITEMS = [];
  let canvas = null;
  let ctx = null;
  let rafId = null;
  let resizeObs = null;
  let initialized = false;
  let hitPolys = []; // [{ uid, pts: [[x,y],...], z }]
  let slotScreenPts = []; // [{ col, zoneId, x, y, z, frame }]

  // --------------------------------------------------------------------------
  // CATALOG / PALETTE BUILDER (ALL HOLSTERS)
  // --------------------------------------------------------------------------
  function inferToolShape(text, fallbackShape) {
    const t = String(text || '').toLowerCase();
    if (/hammer|mallet|hatchet|crowbar|pry\s?bar/.test(t)) return 'hammer';
    if (/pipe\s*cutter|tubing\s*cutter|pvc\s*cutter|pex\s*cutter/.test(t)) return 'pipecutter';
    if (/plier|cobra|twingrip|stripper|wrench|linesman|diagonal|cutter|adjustable/.test(t)) return 'pliers';
    if (/scissor|shear/.test(t)) return 'scissors';
    if (/fastback|knife|razor|blade|99e/.test(t)) return 'knife';
    if (/marker|pencil|pica|sharpie|inkzall|visor/.test(t)) return 'marker';
    if (/multi-?tool|leatherman|wave|arc|skeletool|victorinox|swisstool/.test(t)) return 'multitool';
    if (/tape/.test(t)) return 'tape';
    if (/level|torpedo/.test(t)) return 'level';
    if (/chisel/.test(t)) return 'chisel';
    if (/screwdriver|driver|phillips|stubby|wera|witte/.test(t)) return 'screwdriver';
    return fallbackShape || 'screwdriver';
  }

  function inferFilterGroup(category, name) {
    const s = `${category || ''} ${name || ''}`.toLowerCase();
    if (/pipe\s*cutter|plier|wrench|stripper|linesman|diagonal|cobra|twingrip/.test(s)) return 'Pliers';
    if (/screwdriver|driver|phillips|stubby|precision/.test(s)) return 'Drivers';
    if (/knife|razor|fastback|99e|blade/.test(s)) return 'Knives';
    if (/marker|pencil|pica|sharpie|inkzall|visor/.test(s)) return 'Markers';
    if (/multi-?tool|leatherman|victorinox/.test(s)) return 'Multi-Tool';
    if (/tape/.test(s)) return 'Tapes';
    return 'Specialty';
  }

  function buildPalette() {
    const coreFamilies = [
      { id: 'fam-screwdriver', name: 'Screwdriver', fullTitle: 'ULAW Screwdriver Holster', sub: '30 mm · Standard Driver', filter: 'Drivers', shape: 'screwdriver', widthMm: 30, heightMm: 125, isCustomChannel: false, cols: 1, price: 9, toolColor: '#E1B227', family: true },
      { id: 'fam-pliers', name: 'Pliers & Wrench', fullTitle: 'ULAW Pliers & Wrench Holster', sub: '60 mm · Cobra / Linesman / Strippers', filter: 'Pliers', shape: 'pliers', widthMm: 60, heightMm: 125, isCustomChannel: false, cols: 2, price: 11, toolColor: '#D6362F', family: true },
      { id: 'fam-hammer', name: 'Hammer', fullTitle: 'ULAW Hammer Holster', sub: '65 mm · 16 oz Head-Only / Drop-Leg', filter: 'Specialty', shape: 'hammer', widthMm: 45, heightMm: 65, isCustomChannel: true, cols: 2, price: 15, toolColor: '#C58B4B', family: true },
      { id: 'fam-pipecutter', name: 'Pipe Cutter', fullTitle: 'ULAW Pipe Cutter Holster', sub: '60 mm · 1" Ratcheting Pipe Cutters', filter: 'Pliers', shape: 'pipecutter', widthMm: 60, heightMm: 125, isCustomChannel: true, cols: 2, price: 15, toolColor: '#D1302A', family: true },
      { id: 'fam-knife', name: 'Utility Knife', fullTitle: 'ULAW Utility Knife Holster', sub: '30 mm · Fastback / Razor Knife', filter: 'Knives', shape: 'knife', widthMm: 30, heightMm: 125, isCustomChannel: false, cols: 1, price: 9, toolColor: '#C9302C', family: true },
      { id: 'fam-marker', name: 'Marker & Pencil', fullTitle: 'ULAW Marker & Pencil Holster', sub: '30 mm · Pica-Dry / Inkzall / Sharpie PRO', filter: 'Markers', shape: 'marker', widthMm: 30, heightMm: 125, isCustomChannel: false, cols: 1, price: 9, toolColor: '#259656', family: true },
      { id: 'fam-multitool', name: 'Multi-Tool', fullTitle: 'ULAW Multi-Tool Holster', sub: '45 mm · Wave+ / ARC / Spirit X', filter: 'Multi-Tool', shape: 'multitool', widthMm: 45, heightMm: 100, isCustomChannel: false, cols: 2, price: 10, toolColor: '#9AA3AE', family: true },
      { id: 'fam-tape', name: 'Tape Measure', fullTitle: 'ULAW Tape Measure Holster', sub: '60 mm · 16 ft & 25 ft Tapes', filter: 'Tapes', shape: 'tape', widthMm: 60, heightMm: 65, isCustomChannel: true, cols: 2, price: 15, toolColor: '#EAB308', family: true },
      { id: 'fam-scissors', name: 'Utility Scissors', fullTitle: 'ULAW Utility Scissors Holster', sub: '30 mm · Shop Shears / Snips', filter: 'Specialty', shape: 'scissors', widthMm: 30, heightMm: 125, isCustomChannel: false, cols: 1, price: 9, toolColor: '#DC4A30', family: true },
      { id: 'fam-level', name: 'Torpedo Level', fullTitle: 'ULAW Torpedo Level Holster', sub: '45 mm / 60 mm · Magnetic Billet Levels', filter: 'Specialty', shape: 'level', widthMm: 60, heightMm: 125, isCustomChannel: false, cols: 2, price: 11, toolColor: '#84CC16', family: true },
      { id: 'fam-chisel', name: 'Wood Chisel', fullTitle: 'ULAW Wood Chisel Holster', sub: '30 mm · Bevel-Edge Chisels', filter: 'Specialty', shape: 'chisel', widthMm: 30, heightMm: 125, isCustomChannel: false, cols: 1, price: 9, toolColor: '#B57B43', family: true },
      { id: 'fam-precision', name: 'Precision Driver', fullTitle: 'ULAW Precision Driver Holster', sub: '30 mm · Fine Electronics Drivers', filter: 'Drivers', shape: 'screwdriver', widthMm: 30, heightMm: 125, isCustomChannel: false, cols: 1, price: 9, toolColor: '#2E7D32', family: true }
    ];

    const cat = window.ULAW_CATALOG;
    const toolItems = [];
    if (cat && Array.isArray(cat.TOOLS)) {
      cat.TOOLS.forEach(tool => {
        const w = tool.defaultChannelWidth || 30;
        const h = tool.defaultChannelHeight || 125;
        const isWide = w >= 45;
        const fallbackPrice = isWide ? (h >= 125 ? 11 : 10) : (h >= 125 ? 9 : 8);
        const shape = inferToolShape(`${tool.category} ${tool.model} ${tool.presetName || ''}`);
        const cfg = (typeof cat.computeUlawConfiguration === 'function')
          ? cat.computeUlawConfiguration(tool)
          : null;
        const price = cfg ? cfg.unitPrice : ((shape === 'tape' || shape === 'hammer' || shape === 'pipecutter') ? 15 : fallbackPrice);
        const effW = cfg ? cfg.channelWidth : w;
        const effH = cfg ? cfg.channelHeight : h;
        const isCustomChannel = (typeof cat.isCustomChannelTool === 'function')
          ? cat.isCustomChannelTool(tool)
          : Boolean(tool.category === 'Hammers' || tool.isHammer || tool.defaultClampDepth > 24 || tool.defaultChannelWidth > 60);
        const colorMap = {
          'Milwaukee': '#D1302A',
          'Knipex': '#CC2929',
          'Klein Tools': '#2B6CB0',
          'Wera': '#2F9E44',
          'Wera / Wiha': '#D97706',
          'Pica': '#259656',
          'Sharpie': '#1E293B',
          'Stanley': '#EAB308',
          'Stanley / DeWalt': '#EAB308',
          'Stabila': '#EAB308',
          'Stabila / Empire': '#EAB308',
          'Leatherman': '#94A3B8',
          'Victorinox': '#A3ACB8',
          'SK': '#1E7A4C',
          'Crescent': '#DC2626',
          'Channellock': '#2563EB',
          'Swanson / Dixon': '#D97706',
          'Buck Bros. / Narex': '#B57B43',
          'Universal / Standard': '#64748B'
        };
        const shortModel = tool.model.length > 34 ? tool.model.slice(0, 32) + '…' : tool.model;
        toolItems.push({
          id: `tool-${tool.id}`,
          toolId: tool.id,
          name: `${tool.brand} ${shortModel}`,
          fullTitle: `${tool.brand} ${tool.model}`,
          sub: `${w} mm${tool.mpn ? ' · ' + tool.mpn : ''}`,
          filter: inferFilterGroup(tool.category, tool.model),
          shape,
          widthMm: effW,
          heightMm: effH,
          isCustomChannel,
          cols: w >= 45 ? 2 : 1,
          price,
          toolColor: colorMap[tool.brand] || '#D97706',
          family: false,
          brand: tool.brand,
          mpn: tool.mpn || ''
        });
      });
    }

    PALETTE_ITEMS = [...coreFamilies, ...toolItems];
  }

  // --------------------------------------------------------------------------
  // 3D VECTOR & SHADING HELPERS
  // --------------------------------------------------------------------------
  function v3(x, y, z) { return [x, y, z]; }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function mul(a, s) { return [a[0] * s, a[1] * s, a[2] * s]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
  }
  function norm(a) {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  }

  const LIGHT_KEY = norm([0.46, 0.72, 0.56]);
  const LIGHT_FILL = norm([-0.68, 0.28, 0.34]);
  const LIGHT_RIM = norm([0.05, 0.38, -0.92]);

  function hexToRgb(hex) {
    const clean = String(hex || '#22262E').replace('#', '');
    const n = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function shadeColor(hex, n, camPos, center, opts) {
    const [r, g, b] = hexToRgb(hex);
    let nn = n;
    const view = norm(sub(camPos, center));
    if (dot(nn, view) < 0) nn = mul(nn, -1);

    const diffKey = Math.max(0, dot(nn, LIGHT_KEY));
    const diffFill = Math.max(0, dot(nn, LIGHT_FILL));
    const diffRim = Math.max(0, dot(nn, LIGHT_RIM));

    const ambient = opts && opts.ambient != null ? opts.ambient : 0.38;
    const intensity = ambient + diffKey * 0.62 + diffFill * 0.24 + diffRim * 0.22;

    const halfVec = norm(add(LIGHT_KEY, view));
    const specPow = (opts && opts.metal) ? 28 : 16;
    const specStr = (opts && opts.metal) ? 0.55 : (opts && opts.gloss ? 0.24 : 0.08);
    const spec = Math.pow(Math.max(0, dot(nn, halfVec)), specPow) * specStr;

    const cr = Math.min(255, Math.max(0, Math.round(r * intensity + spec * 255)));
    const cg = Math.min(255, Math.max(0, Math.round(g * intensity + spec * 255)));
    const cb = Math.min(255, Math.max(0, Math.round(b * intensity + spec * 255)));
    return `rgb(${cr},${cg},${cb})`;
  }

  function localToWorld(frame, lx, ly, lz) {
    // lx = along tangent (right), ly = along up (+Y), lz = along outward normal
    return [
      frame.o[0] + frame.t[0] * lx + frame.u[0] * ly + frame.n[0] * lz,
      frame.o[1] + frame.t[1] * lx + frame.u[1] * ly + frame.n[1] * lz,
      frame.o[2] + frame.t[2] * lx + frame.u[2] * ly + frame.n[2] * lz
    ];
  }

  function pushBox(faces, frame, cx, cy, cz, w, h, d, color, meta) {
    const hw = w * 0.5;
    const hh = h * 0.5;
    const hd = d * 0.5;
    const p = [
      localToWorld(frame, cx - hw, cy - hh, cz + hd), // 0 flb
      localToWorld(frame, cx + hw, cy - hh, cz + hd), // 1 frb
      localToWorld(frame, cx + hw, cy + hh, cz + hd), // 2 frt
      localToWorld(frame, cx - hw, cy + hh, cz + hd), // 3 flt
      localToWorld(frame, cx - hw, cy - hh, cz - hd), // 4 blb
      localToWorld(frame, cx + hw, cy - hh, cz - hd), // 5 brb
      localToWorld(frame, cx + hw, cy + hh, cz - hd), // 6 brt
      localToWorld(frame, cx - hw, cy + hh, cz - hd)  // 7 blt
    ];
    const quads = [
      [0, 1, 2, 3], // front (+lz)
      [5, 4, 7, 6], // back (-lz)
      [1, 5, 6, 2], // right (+lx)
      [4, 0, 3, 7], // left (-lx)
      [3, 2, 6, 7], // top (+ly)
      [4, 5, 1, 0]  // bottom (-ly)
    ];
    for (let i = 0; i < quads.length; i++) {
      if (i === 0 && meta && meta.skipFront) continue;
      const q = quads[i];
      const verts = [p[q[0]], p[q[1]], p[q[2]], p[q[3]]];
      const col = (i === 4 && meta && meta.topColor) ? meta.topColor : color;
      faces.push({
        verts,
        color: col,
        alpha: meta && meta.alpha != null ? meta.alpha : 1,
        stroke: meta && meta.stroke ? meta.stroke : null,
        strokeWidth: meta && meta.strokeWidth ? meta.strokeWidth : 0.7,
        metal: !!(meta && meta.metal),
        gloss: !!(meta && meta.gloss),
        ambient: meta && meta.ambient,
        doubleSided: !!(meta && meta.doubleSided),
        mountedUid: meta && meta.mountedUid != null ? meta.mountedUid : null
      });
    }
  }

  // --------------------------------------------------------------------------
  // PLATFORM SLOT FRAMES & COLLISION MATH
  // --------------------------------------------------------------------------
  function hasDropLegSide(side) {
    return state.platform === 'belt' && (state.dropLeg === side || state.dropLeg === 'both');
  }

  function isDropLegActive() {
    return state.platform === 'belt' && state.dropLeg !== 'none';
  }

  function getActiveZones(platformId) {
    const plat = BASE_PLATFORMS[platformId];
    if (platformId !== 'belt') return plat.zones;
    const zones = plat.zones.slice();
    if (hasDropLegSide('right')) zones.push(DROP_LEG_ZONES.right);
    if (hasDropLegSide('left')) zones.push(DROP_LEG_ZONES.left);
    return zones;
  }

  function formatSlotLabel(zone, startCol, cols) {
    if (zone && (zone.id === 'drop-right' || zone.id === 'drop-left')) {
      const localStart = startCol - zone.startCol + 1;
      return `Slot ${localStart}${cols > 1 ? '–' + (localStart + cols - 1) : ''}`;
    }
    return `Slot ${startCol + 1}${cols > 1 ? '–' + (startCol + cols) : ''}`;
  }

  function getZoneForCol(platformId, col) {
    const zones = getActiveZones(platformId);
    for (let i = 0; i < zones.length; i++) {
      const z = zones[i];
      if (col >= z.startCol && col < z.startCol + z.count) return z;
    }
    return null;
  }

  function getBeltPointAndFrame(theta) {
    const rx = 1.66;
    const rz = 1.12;
    const x = rx * Math.sin(theta);
    const z = rz * Math.cos(theta);
    const t = norm([rx * Math.cos(theta), 0, -rz * Math.sin(theta)]);
    const u = [0, 1, 0];
    const n = norm([Math.sin(theta) / rx, 0, Math.cos(theta) / rz]);
    return { o: [x, 0, z], t, u, n };
  }

  function getSlotFrame(platformId, startCol, spanCols) {
    const midCol = startCol + (spanCols - 1) * 0.5;
    const zone = getZoneForCol(platformId, startCol);
    if (!zone) return null;
    const localIdx = midCol - zone.startCol;
    const frac = zone.count > 1 ? (localIdx / (zone.count - 1)) : 0.5;

    if (platformId === 'belt') {
      if (zone.id === 'drop-right' || zone.id === 'drop-left') {
        const side = zone.side;
        const z = side > 0 ? (0.42 - frac * 0.84) : (-0.42 + frac * 0.84);
        return { o: [side * 1.71, -1.22, z], t: [0, 0, -side], u: [0, 1, 0], n: [side, 0, 0], zone };
      }
      const pad = 0.08;
      const tVal = pad + frac * (1 - pad * 2);
      const theta = zone.thetaStart + tVal * (zone.thetaEnd - zone.thetaStart);
      const f = getBeltPointAndFrame(theta);
      return {
        o: add(f.o, mul(f.n, 0.043)),
        t: f.t,
        u: f.u,
        n: f.n,
        zone,
        theta
      };
    }

    // Plate carrier
    const ySlot = -0.24;
    if (zone.id === 'front') {
      const x = -0.64 + frac * 1.28;
      const bow = 0.05 * (1 - Math.pow(x / 0.85, 2));
      return { o: [x, ySlot, 0.90 + bow], t: [1, 0, 0], u: [0, 1, 0], n: [0, 0, 1], zone };
    }
    if (zone.id === 'back') {
      const x = 0.64 - frac * 1.28;
      const bow = 0.05 * (1 - Math.pow(x / 0.85, 2));
      return { o: [x, ySlot, -0.90 - bow], t: [-1, 0, 0], u: [0, 1, 0], n: [0, 0, -1], zone };
    }
    if (zone.id === 'right') {
      const z = 0.44 - frac * 0.88;
      const bow = 0.05 * (1 - Math.pow(z / 0.68, 2));
      return { o: [0.89 + bow, ySlot, z], t: [0, 0, -1], u: [0, 1, 0], n: [1, 0, 0], zone };
    }
    // left
    const z = -0.44 + frac * 0.88;
    const bow = 0.05 * (1 - Math.pow(z / 0.68, 2));
    return { o: [-0.89 - bow, ySlot, z], t: [0, 0, 1], u: [0, 1, 0], n: [-1, 0, 0], zone };
  }

  function validatePlacement(platformId, startCol, cols, ignoreUid) {
    const startZone = getZoneForCol(platformId, startCol);
    if (!startZone) return { valid: false, reason: 'Outside MOLLE slot range' };
    if (startCol + cols > startZone.startCol + startZone.count) {
      return { valid: false, reason: `Needs ${cols} cols inside ${startZone.name}` };
    }
    const list = state.mounted[platformId];
    for (let i = 0; i < list.length; i++) {
      const m = list[i];
      if (ignoreUid != null && m.uid === ignoreUid) continue;
      const overlaps = startCol < m.startCol + m.cols && startCol + cols > m.startCol;
      if (overlaps) {
        return { valid: false, reason: `Slot overlaps ${m.name}` };
      }
    }
    return { valid: true, reason: `${startZone.name} · ${formatSlotLabel(startZone, startCol, cols)}` };
  }

  function findFirstOpenSlot(platformId, cols) {
    const zones = getActiveZones(platformId);
    for (let z = 0; z < zones.length; z++) {
      const zone = zones[z];
      for (let c = zone.startCol; c <= zone.startCol + zone.count - cols; c++) {
        if (validatePlacement(platformId, c, cols, null).valid) {
          return { startCol: c, zone };
        }
      }
    }
    return null;
  }

  function aimCameraAtZone(platformId, zoneId) {
    if (platformId === 'belt') {
      if (zoneId === 'drop-right') { state.cam.targetYaw = 1.28; state.activePreset = 'right'; }
      else if (zoneId === 'drop-left') { state.cam.targetYaw = -1.28; state.activePreset = 'left'; }
      else if (zoneId === 'right') { state.cam.targetYaw = 1.15; state.activePreset = 'right'; }
      else if (zoneId === 'back') { state.cam.targetYaw = Math.PI; state.activePreset = 'back'; }
      else if (zoneId === 'left') { state.cam.targetYaw = -1.15; state.activePreset = 'left'; }
      else { state.cam.targetYaw = 0.56; state.activePreset = 'iso'; }
    } else {
      if (zoneId === 'front') { state.cam.targetYaw = 0.25; state.activePreset = 'front'; }
      else if (zoneId === 'right') { state.cam.targetYaw = Math.PI / 2; state.activePreset = 'right'; }
      else if (zoneId === 'back') { state.cam.targetYaw = Math.PI; state.activePreset = 'back'; }
      else if (zoneId === 'left') { state.cam.targetYaw = -Math.PI / 2; state.activePreset = 'left'; }
    }
    syncCameraPresetButtons();
    state.dirty = true;
  }

  // --------------------------------------------------------------------------
  // 3D GEOMETRY: BELT, PLATE CARRIER, HOLSTERS & TOOLS
  // --------------------------------------------------------------------------
  // --------------------------------------------------------------------------
  // CONDOR LCS VECTOR BELT TEXTURE EXTRACTION & AFFINE QUAD RENDERER
  // --------------------------------------------------------------------------
  const __condorSrcImgs = {};
  const __condorTexPacks = {};

  function extractShearedStrip(img, x0, x1, yTop0, yTop1, yBot0, yBot1, outW, outH, opts) {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    const tile2 = !!(opts && opts.tile2);
    const flipX = !!(opts && opts.flipX);
    const tileW = Math.max(1, outW);
    const c = document.createElement('canvas');
    c.width = tile2 ? tileW * 2 : tileW;
    c.height = Math.max(1, outH);
    const octx = c.getContext('2d');
    if (!octx) return c;
    octx.imageSmoothingEnabled = true;

    for (let ox = 0; ox < tileW; ox++) {
      const u = tileW > 1 ? ox / (tileW - 1) : 0;
      const su = flipX ? (1 - u) : u;
      const sx = Math.min(iw - 1, Math.max(0, (x0 + su * (x1 - x0)) * iw));
      const yt = (yTop0 + su * (yTop1 - yTop0)) * ih;
      const yb = (yBot0 + su * (yBot1 - yBot0)) * ih;
      const sh = Math.max(1, yb - yt);
      octx.drawImage(img, sx, yt, 1, sh, ox, 0, 1, c.height);
    }
    if (tile2) {
      octx.drawImage(c, 0, 0, tileW, c.height, tileW, 0, tileW, c.height);
    }
    return c;
  }

  function buildCondorTexPack(img) {
    try {
      return {
        lcs: extractShearedStrip(img, 0.676, 0.778, 0.597, 0.576, 0.720, 0.699, 140, 150, { tile2: true }),
        lcsEnd: extractShearedStrip(img, 0.604, 0.678, 0.606, 0.597, 0.727, 0.720, 110, 150),
        lcsEndFlip: extractShearedStrip(img, 0.604, 0.678, 0.606, 0.597, 0.727, 0.720, 110, 150, { flipX: true }),
        web: extractShearedStrip(img, 0.448, 0.592, 0.604, 0.608, 0.733, 0.732, 120, 150, { tile2: true }),
        pad: extractShearedStrip(img, 0.360, 0.620, 0.329, 0.334, 0.460, 0.463, 160, 150, { tile2: true }),
        buckle: extractShearedStrip(img, 0.205, 0.438, 0.560, 0.583, 0.760, 0.783, 220, 180)
      };
    } catch (e) {
      return null;
    }
  }

  function getCondorBeltTextures(colorKey) {
    if (!window.ULAW_SHOW_IMAGES) return null;
    const rc = RIG_COLORS[colorKey] || RIG_COLORS.black;
    if (!rc.condorFile) return null;
    const key = rc.condorFile;
    if (__condorTexPacks[key]) {
      return __condorTexPacks[key].failed ? null : __condorTexPacks[key];
    }
    const src = rigAsset(key);
    let entry = __condorSrcImgs[src];
    if (!entry) {
      const img = new Image();
      try {
        if (new URL(src, window.location.href).origin !== window.location.origin) {
          img.crossOrigin = 'anonymous';
        }
      } catch (_) {}
      entry = { img, loaded: false, failed: false, retries: 0 };
      __condorSrcImgs[src] = entry;
      img.onload = () => {
        entry.loaded = true;
        const pack = buildCondorTexPack(img);
        __condorTexPacks[key] = pack || { failed: true };
        requestRender();
      };
      img.onerror = () => {
        if (entry.retries < 2) {
          entry.retries += 1;
          const sep = src.includes('?') ? '&' : '?';
          setTimeout(() => {
            img.src = `${src}${sep}retry=${entry.retries}`;
          }, 350);
          return;
        }
        entry.failed = true;
        __condorTexPacks[key] = { failed: true };
      };
      img.src = src;
    }
    if (entry.failed) {
      __condorTexPacks[key] = { failed: true };
      return null;
    }
    if (!entry.loaded) return null;
    const pack = buildCondorTexPack(entry.img);
    __condorTexPacks[key] = pack || { failed: true };
    return pack;
  }

  // --------------------------------------------------------------------------
  // KORE ESSENTIALS 1.75" MICRO MOLLE PROCEDURAL TEXTURES
  // --------------------------------------------------------------------------
  const __koreTexPacks = {};

  function shiftHex(hex, delta) {
    const clean = String(hex || '#23262B').replace('#', '');
    const n = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
    const r = Math.max(0, Math.min(255, ((n >> 16) & 255) + delta));
    const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + delta));
    const b = Math.max(0, Math.min(255, (n & 255) + delta));
    return `rgb(${r},${g},${b})`;
  }

  function buildKoreTexPack(colorKey) {
    if (typeof document === 'undefined' || !document.createElement) return null;
    try {
      const rc = RIG_COLORS[colorKey] || RIG_COLORS.black;
      const baseHex = rc.hex;
      const railColor = shiftHex(baseHex, 10);
      const railHi = shiftHex(baseHex, 26);
      const railLo = shiftHex(baseHex, -18);
      const grooveColor = shiftHex(baseHex, -26);
      const stitchColor = colorKey === 'black' ? 'rgba(130, 138, 150, 0.32)' : 'rgba(20, 18, 14, 0.34)';
      const bartackColor = colorKey === 'black' ? 'rgba(15, 18, 22, 0.92)' : 'rgba(24, 21, 16, 0.56)';

      // 1) Twin-row Micro MOLLE exterior strip (280x150 tile = 4 micro-MOLLE columns, tiled 2x for safe wrapping)
      const mw = 280;
      const mh = 150;
      const mCanvas = document.createElement('canvas');
      mCanvas.width = mw * 2;
      mCanvas.height = mh;
      const mCtx = mCanvas.getContext('2d');
      if (!mCtx) return null;

      mCtx.fillStyle = grooveColor;
      mCtx.fillRect(0, 0, mw, mh);

      // Subtle cordura weave across backing
      mCtx.fillStyle = 'rgba(255,255,255,0.035)';
      for (let y = 0; y < mh; y += 3) mCtx.fillRect(0, y, mw, 1);
      mCtx.fillStyle = 'rgba(0,0,0,0.08)';
      for (let x = 0; x < mw; x += 4) mCtx.fillRect(x, 0, 1, mh);

      // Heavy stitched top & bottom binding borders
      mCtx.fillStyle = baseHex;
      mCtx.fillRect(0, 0, mw, 16);
      mCtx.fillRect(0, mh - 16, mw, 16);
      mCtx.fillStyle = railHi;
      mCtx.fillRect(0, 0, mw, 2);
      mCtx.fillStyle = railLo;
      mCtx.fillRect(0, mh - 2, mw, 2);
      mCtx.strokeStyle = stitchColor;
      mCtx.lineWidth = 1.4;
      mCtx.setLineDash([4, 3]);
      mCtx.beginPath();
      mCtx.moveTo(0, 11);
      mCtx.lineTo(mw, 11);
      mCtx.moveTo(0, mh - 11);
      mCtx.lineTo(mw, mh - 11);
      mCtx.stroke();
      mCtx.setLineDash([]);

      // Twin slim horizontal Micro MOLLE webbing rails (0.5" micro cadence)
      const rails = [[24, 42], [84, 42]];
      rails.forEach(([ry, rh]) => {
        mCtx.fillStyle = 'rgba(0,0,0,0.42)';
        mCtx.fillRect(0, ry + rh, mw, 5);
        mCtx.fillStyle = railColor;
        mCtx.fillRect(0, ry, mw, rh);
        // Fine horizontal nylon ribbing inside each rail
        mCtx.fillStyle = 'rgba(255,255,255,0.05)';
        for (let yy = ry + 3; yy < ry + rh; yy += 4) mCtx.fillRect(0, yy, mw, 1);
        mCtx.fillStyle = 'rgba(0,0,0,0.12)';
        for (let yy = ry + 5; yy < ry + rh; yy += 4) mCtx.fillRect(0, yy, mw, 1);
        // Top highlight & bottom shadow bevel
        mCtx.fillStyle = railHi;
        mCtx.fillRect(0, ry, mw, 2);
        mCtx.fillStyle = railLo;
        mCtx.fillRect(0, ry + rh - 2, mw, 2);
      });

      // Dense vertical bar-tack stitches creating 4 crisp Micro MOLLE loops per tile
      const colsPerTile = 4;
      const colW = mw / colsPerTile;
      for (let c = 0; c <= colsPerTile; c++) {
        const bx = Math.round(c * colW);
        rails.forEach(([ry, rh]) => {
          mCtx.fillStyle = bartackColor;
          mCtx.fillRect(bx - 3, ry - 1, 6, rh + 2);
          mCtx.strokeStyle = stitchColor;
          mCtx.lineWidth = 1.2;
          mCtx.beginPath();
          for (let sy = ry + 3; sy < ry + rh - 2; sy += 4) {
            mCtx.moveTo(bx - 2.5, sy);
            mCtx.lineTo(bx + 2.5, sy);
          }
          mCtx.stroke();
        });
      }
      // Tile x2 for seam-free horizontal wrap
      mCtx.drawImage(mCanvas, 0, 0, mw, mh, mw, 0, mw, mh);

      // 2) Smooth reinforced front tongue / Trackline webbing strip
      const ww = 140;
      const wCanvas = document.createElement('canvas');
      wCanvas.width = ww * 2;
      wCanvas.height = mh;
      const wCtx = wCanvas.getContext('2d');
      if (wCtx) {
        wCtx.fillStyle = baseHex;
        wCtx.fillRect(0, 0, ww, mh);
        wCtx.fillStyle = 'rgba(255,255,255,0.04)';
        for (let y = 0; y < mh; y += 3) wCtx.fillRect(0, y, ww, 1);
        wCtx.fillStyle = 'rgba(0,0,0,0.09)';
        for (let x = 0; x < ww; x += 4) wCtx.fillRect(x, 0, 1, mh);
        wCtx.fillStyle = railHi;
        wCtx.fillRect(0, 0, ww, 3);
        wCtx.fillStyle = railLo;
        wCtx.fillRect(0, mh - 3, ww, 3);
        wCtx.strokeStyle = stitchColor;
        wCtx.lineWidth = 1.4;
        wCtx.setLineDash([4, 3]);
        wCtx.beginPath();
        wCtx.moveTo(0, 12);
        wCtx.lineTo(ww, 12);
        wCtx.moveTo(0, mh - 12);
        wCtx.lineTo(ww, mh - 12);
        wCtx.stroke();
        wCtx.setLineDash([]);
        wCtx.drawImage(wCanvas, 0, 0, ww, mh, ww, 0, ww, mh);
      }

      // 3) 1.5" matte charcoal hook-and-loop inner liner belt
      const iw = 160;
      const iCanvas = document.createElement('canvas');
      iCanvas.width = iw * 2;
      iCanvas.height = mh;
      const iCtx = iCanvas.getContext('2d');
      if (iCtx) {
        iCtx.fillStyle = '#14161A';
        iCtx.fillRect(0, 0, iw, mh);
        for (let y = 2; y < mh; y += 3) {
          for (let x = (y % 6 === 2 ? 0 : 2); x < iw; x += 4) {
            iCtx.fillStyle = (x + y) % 8 === 0 ? 'rgba(255,255,255,0.055)' : 'rgba(0,0,0,0.18)';
            iCtx.fillRect(x, y, 2, 2);
          }
        }
        iCtx.strokeStyle = 'rgba(130, 138, 150, 0.22)';
        iCtx.lineWidth = 1.3;
        iCtx.setLineDash([4, 3]);
        iCtx.beginPath();
        iCtx.moveTo(0, 12);
        iCtx.lineTo(iw, 12);
        iCtx.moveTo(0, mh - 12);
        iCtx.lineTo(iw, mh - 12);
        iCtx.stroke();
        iCtx.setLineDash([]);
        iCtx.drawImage(iCanvas, 0, 0, iw, mh, iw, 0, iw, mh);
      }

      return { molle: mCanvas, lcs: mCanvas, web: wCanvas, inner: iCanvas };
    } catch (e) {
      return null;
    }
  }

  function getKoreBeltTextures(colorKey) {
    const ck = RIG_COLORS[colorKey] ? colorKey : 'black';
    if (__koreTexPacks[ck]) return __koreTexPacks[ck].failed ? null : __koreTexPacks[ck];
    const pack = buildKoreTexPack(ck);
    __koreTexPacks[ck] = pack || { failed: true };
    return pack;
  }

  // --------------------------------------------------------------------------
  // CONDOR MOPC GEN 2 PLATE CARRIER TEXTURE EXTRACTION & CACHING
  // --------------------------------------------------------------------------
  const MOPC_FRONT_UVS = {
    black: {
      lower: [0.165, 0.548, 0.545, 0.556, 0.855, 0.908],
      upper: [0.215, 0.535, 0.220, 0.215, 0.542, 0.552],
      cummerbund: [0.565, 0.800, 0.558, 0.548, 0.896, 0.870],
      mesh: [0.655, 0.775, 0.245, 0.245, 0.485, 0.485],
      fabric: [0.340, 0.465, 0.230, 0.230, 0.285, 0.285]
    },
    ranger: {
      lower: [0.212, 0.542, 0.538, 0.548, 0.805, 0.850],
      upper: [0.258, 0.528, 0.256, 0.254, 0.535, 0.545],
      cummerbund: [0.560, 0.768, 0.550, 0.540, 0.840, 0.818],
      mesh: [0.638, 0.742, 0.275, 0.275, 0.485, 0.485],
      fabric: [0.340, 0.465, 0.265, 0.265, 0.312, 0.312]
    },
    coyote: {
      lower: [0.242, 0.542, 0.534, 0.544, 0.778, 0.818],
      upper: [0.285, 0.528, 0.282, 0.278, 0.530, 0.540],
      cummerbund: [0.558, 0.744, 0.546, 0.538, 0.810, 0.790],
      mesh: [0.630, 0.725, 0.300, 0.300, 0.485, 0.485],
      fabric: [0.355, 0.470, 0.292, 0.292, 0.335, 0.335]
    }
  };
  const MOPC_BACK_UVS = {
    lower: [0.214, 0.468, 0.562, 0.574, 0.832, 0.870],
    upper: [0.248, 0.490, 0.258, 0.262, 0.555, 0.565]
  };
  const __mopcSrcImgs = {};
  const __mopcTexPacks = {};

  function tintBackCanvasToFront(backCanvas, fabricCanvas) {
    try {
      const fCtx = fabricCanvas.getContext('2d');
      const bCtx = backCanvas.getContext('2d');
      if (!fCtx || !bCtx) return backCanvas;

      const fData = fCtx.getImageData(0, 0, fabricCanvas.width, fabricCanvas.height).data;
      let tr = 0, tg = 0, tb = 0, fc = 0;
      for (let i = 0; i < fData.length; i += 4) {
        tr += fData[i];
        tg += fData[i + 1];
        tb += fData[i + 2];
        fc += 1;
      }
      if (!fc) return backCanvas;
      tr /= fc;
      tg /= fc;
      tb /= fc;

      const out = document.createElement('canvas');
      out.width = backCanvas.width;
      out.height = backCanvas.height;
      const oCtx = out.getContext('2d');
      if (!oCtx) return backCanvas;

      const imgData = bCtx.getImageData(0, 0, backCanvas.width, backCanvas.height);
      const d = imgData.data;
      let lumSum = 0;
      const pxCount = d.length / 4;
      for (let i = 0; i < d.length; i += 4) {
        lumSum += d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
      }
      const meanLum = Math.max(12, lumSum / Math.max(1, pxCount));

      for (let i = 0; i < d.length; i += 4) {
        const lum = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
        const ratio = Math.min(1.65, Math.max(0.28, lum / meanLum));
        d[i] = Math.min(255, Math.max(0, Math.round(tr * ratio)));
        d[i + 1] = Math.min(255, Math.max(0, Math.round(tg * ratio)));
        d[i + 2] = Math.min(255, Math.max(0, Math.round(tb * ratio)));
      }
      oCtx.putImageData(imgData, 0, 0);
      return out;
    } catch (_) {
      return backCanvas;
    }
  }

  function buildMopcTexPack(colorKey, frontImg, backImg) {
    try {
      const uv = MOPC_FRONT_UVS[colorKey] || MOPC_FRONT_UVS.black;
      const frontLower = extractShearedStrip(frontImg, uv.lower[0], uv.lower[1], uv.lower[2], uv.lower[3], uv.lower[4], uv.lower[5], 256, 224);
      const frontUpper = extractShearedStrip(frontImg, uv.upper[0], uv.upper[1], uv.upper[2], uv.upper[3], uv.upper[4], uv.upper[5], 256, 240);
      const cummerbund = extractShearedStrip(frontImg, uv.cummerbund[0], uv.cummerbund[1], uv.cummerbund[2], uv.cummerbund[3], uv.cummerbund[4], uv.cummerbund[5], 224, 192);
      const mesh = extractShearedStrip(frontImg, uv.mesh[0], uv.mesh[1], uv.mesh[2], uv.mesh[3], uv.mesh[4], uv.mesh[5], 128, 128, { tile2: true });
      const fabric = extractShearedStrip(frontImg, uv.fabric[0], uv.fabric[1], uv.fabric[2], uv.fabric[3], uv.fabric[4], uv.fabric[5], 128, 128, { tile2: true });

      let backLower = frontLower;
      let backUpper = frontUpper;
      let hasBack = false;
      if (backImg) {
        const rawBackLower = extractShearedStrip(backImg, MOPC_BACK_UVS.lower[0], MOPC_BACK_UVS.lower[1], MOPC_BACK_UVS.lower[2], MOPC_BACK_UVS.lower[3], MOPC_BACK_UVS.lower[4], MOPC_BACK_UVS.lower[5], 256, 224);
        const rawBackUpper = extractShearedStrip(backImg, MOPC_BACK_UVS.upper[0], MOPC_BACK_UVS.upper[1], MOPC_BACK_UVS.upper[2], MOPC_BACK_UVS.upper[3], MOPC_BACK_UVS.upper[4], MOPC_BACK_UVS.upper[5], 256, 240);
        if (colorKey === 'black') {
          backLower = rawBackLower;
          backUpper = rawBackUpper;
        } else {
          backLower = tintBackCanvasToFront(rawBackLower, fabric);
          backUpper = tintBackCanvasToFront(rawBackUpper, fabric);
        }
        hasBack = true;
      }

      return { frontLower, frontUpper, backLower, backUpper, cummerbund, mesh, fabric, hasBack };
    } catch (_) {
      return null;
    }
  }

  function loadMopcSourceImg(file) {
    const src = rigAsset(file);
    let entry = __mopcSrcImgs[src];
    if (!entry) {
      const img = new Image();
      try {
        if (new URL(src, window.location.href).origin !== window.location.origin) {
          img.crossOrigin = 'anonymous';
        }
      } catch (_) {}
      entry = { img, loaded: false, failed: false, retries: 0 };
      __mopcSrcImgs[src] = entry;
      img.onload = () => {
        entry.loaded = true;
        // Clear cached packs referencing this file so front/back upgrades immediately
        Object.keys(__mopcTexPacks).forEach(ck => {
          const rc = RIG_COLORS[ck];
          if (file === MOPC_BACK_FILE || (rc && rc.mopcFile === file)) {
            delete __mopcTexPacks[ck];
          }
        });
        requestRender();
      };
      img.onerror = () => {
        if (entry.retries < 2) {
          entry.retries += 1;
          const sep = src.includes('?') ? '&' : '?';
          setTimeout(() => {
            img.src = `${src}${sep}retry=${entry.retries}`;
          }, 350);
          return;
        }
        entry.failed = true;
        if (file !== MOPC_BACK_FILE) {
          Object.keys(__mopcTexPacks).forEach(ck => {
            const rc = RIG_COLORS[ck];
            if (rc && rc.mopcFile === file) {
              __mopcTexPacks[ck] = { failed: true };
            }
          });
        }
      };
      img.src = src;
    }
    return entry;
  }

  function getCondorCarrierTextures(colorKey) {
    if (!window.ULAW_SHOW_IMAGES) return null;
    const ck = RIG_COLORS[colorKey] ? colorKey : 'black';
    const rc = RIG_COLORS[ck];
    if (!rc || !rc.mopcFile) return null;

    const frontEntry = loadMopcSourceImg(rc.mopcFile);
    const backEntry = loadMopcSourceImg(MOPC_BACK_FILE);

    const cached = __mopcTexPacks[ck];
    if (cached) {
      if (cached.failed) return null;
      if (cached.hasBack || !backEntry.loaded) return cached;
    }
    if (frontEntry.failed) {
      __mopcTexPacks[ck] = { failed: true };
      return null;
    }
    if (!frontEntry.loaded) return null;
    const pack = buildMopcTexPack(ck, frontEntry.img, backEntry.loaded ? backEntry.img : null);
    __mopcTexPacks[ck] = pack || { failed: true };
    return pack;
  }

  function drawTexturedTri(targetCtx, img, x0, y0, x1, y1, x2, y2, u0, v0, u1, v1, u2, v2, expandPx) {
    const det = (u1 - u0) * (v2 - v0) - (u2 - u0) * (v1 - v0);
    if (Math.abs(det) < 1e-6) return;
    const cxT = (x0 + x1 + x2) / 3;
    const cyT = (y0 + y1 + y2) / 3;
    const exp = expandPx || 0;

    function pushVert(x, y) {
      const dx = x - cxT;
      const dy = y - cyT;
      const len = Math.hypot(dx, dy) || 1;
      return [x + (dx / len) * exp, y + (dy / len) * exp];
    }

    const c0 = exp > 0 ? pushVert(x0, y0) : [x0, y0];
    const c1 = exp > 0 ? pushVert(x1, y1) : [x1, y1];
    const c2 = exp > 0 ? pushVert(x2, y2) : [x2, y2];

    const a = ((x1 - x0) * (v2 - v0) - (x2 - x0) * (v1 - v0)) / det;
    const b = ((y1 - y0) * (v2 - v0) - (y2 - y0) * (v1 - v0)) / det;
    const c = ((u1 - u0) * (x2 - x0) - (u2 - u0) * (x1 - x0)) / det;
    const d = ((u1 - u0) * (y2 - y0) - (u2 - u0) * (y1 - y0)) / det;
    const e = x0 - a * u0 - c * v0;
    const f = y0 - b * u0 - d * v0;

    targetCtx.save();
    targetCtx.beginPath();
    targetCtx.moveTo(c0[0], c0[1]);
    targetCtx.lineTo(c1[0], c1[1]);
    targetCtx.lineTo(c2[0], c2[1]);
    targetCtx.closePath();
    targetCtx.clip();
    targetCtx.transform(a, b, c, d, e, f);
    targetCtx.drawImage(img, 0, 0);
    targetCtx.restore();
  }

  function drawTexturedQuad(targetCtx, img, sx, sy, sw, sh, pTL, pTR, pBR, pBL, expandPx) {
    drawTexturedTri(
      targetCtx, img,
      pTL[0], pTL[1], pTR[0], pTR[1], pBR[0], pBR[1],
      sx, sy, sx + sw, sy, sx + sw, sy + sh,
      expandPx
    );
    drawTexturedTri(
      targetCtx, img,
      pTL[0], pTL[1], pBR[0], pBR[1], pBL[0], pBL[1],
      sx, sy, sx + sw, sy + sh, sx, sy + sh,
      expandPx
    );
  }

  function buildBeltGeometry(faces, rigColorObj, condorTex) {
    const outerH = 0.44;
    const padH = 0.51;
    const thick = 0.085;
    const yOut = outerH * 0.5;
    const yPadFull = padH * 0.5;
    const twoPi = Math.PI * 2;
    const kWebEnd = 0.42;
    const kLcsStart = 0.52;

    function padProfile(a) {
      const distFromFront = Math.min(a, twoPi - a);
      if (distFromFront <= 0.40) return 0;
      if (distFromFront >= kLcsStart) return 1;
      const t = (distFromFront - 0.40) / (kLcsStart - 0.40);
      return t * t * (3 - 2 * t);
    }

    const bands = [
      { a0: 0, a1: kWebEnd, count: 8, kind: 'web' },
      { a0: kWebEnd, a1: kLcsStart, count: 2, kind: 'lcsEnd' },
      { a0: kLcsStart, a1: twoPi - kLcsStart, count: 48, kind: 'lcs' },
      { a0: twoPi - kLcsStart, a1: twoPi - kWebEnd, count: 2, kind: 'lcsEndFlip' },
      { a0: twoPi - kWebEnd, a1: twoPi, count: 8, kind: 'web' }
    ];

    for (let bi = 0; bi < bands.length; bi++) {
      const band = bands[bi];
      for (let i = 0; i < band.count; i++) {
        const a0 = band.a0 + ((band.a1 - band.a0) * i) / band.count;
        const a1 = band.a0 + ((band.a1 - band.a0) * (i + 1)) / band.count;
        const midA = (a0 + a1) * 0.5;
        const f0 = getBeltPointAndFrame(a0);
        const f1 = getBeltPointAndFrame(a1);

        const o0 = add(f0.o, mul(f0.n, thick * 0.5));
        const o1 = add(f1.o, mul(f1.n, thick * 0.5));
        const b0 = add(f0.o, mul(f0.n, -thick * 0.5));
        const b1 = add(f1.o, mul(f1.n, -thick * 0.5));

        const p0 = padProfile(a0);
        const p1 = padProfile(a1);
        const yPad0 = yOut + (yPadFull - yOut) * p0;
        const yPad1 = yOut + (yPadFull - yOut) * p1;
        const pMid = (p0 + p1) * 0.5;

        // Outer strap face ([BL, BR, TR, TL] -> normal outward +n)
        let outerTex = null;
        if (condorTex) {
          if (band.kind === 'lcs') {
            const span = twoPi - kLcsStart * 2;
            const s0 = ((a0 - kLcsStart) / span) * 20;
            const u0 = ((s0 % 1) + 1) % 1;
            const du = ((a1 - a0) / span) * 20;
            outerTex = { img: condorTex.lcs, sx: u0 * 140, sy: 0, sw: du * 140, sh: 150, hasAlpha: false };
          } else if (band.kind === 'lcsEnd') {
            const u0 = (a0 - kWebEnd) / (kLcsStart - kWebEnd);
            const du = (a1 - a0) / (kLcsStart - kWebEnd);
            outerTex = { img: condorTex.lcsEnd, sx: u0 * 110, sy: 0, sw: du * 110, sh: 150, hasAlpha: false };
          } else if (band.kind === 'lcsEndFlip') {
            const u0 = (a0 - (twoPi - kLcsStart)) / (kLcsStart - kWebEnd);
            const du = (a1 - a0) / (kLcsStart - kWebEnd);
            outerTex = { img: condorTex.lcsEndFlip, sx: u0 * 110, sy: 0, sw: du * 110, sh: 150, hasAlpha: false };
          } else {
            const u0 = ((a0 * 6) % 1 + 1) % 1;
            const du = (a1 - a0) * 6;
            outerTex = { img: condorTex.web, sx: u0 * 120, sy: 0, sw: du * 120, sh: 150, hasAlpha: false };
          }
        }
        faces.push({
          verts: [[o0[0], -yOut, o0[2]], [o1[0], -yOut, o1[2]], [o1[0], yOut, o1[2]], [o0[0], yOut, o0[2]]],
          color: rigColorObj.hex,
          stroke: null,
          alpha: 1,
          tex: outerTex,
          expandPx: 0.85
        });

        // Inner anti-slip pad / front bare webbing face ([BL, BR, TR, TL] -> normal inward)
        let innerTex = null;
        if (condorTex) {
          if (pMid > 0.1) {
            const padSpan = twoPi - 0.80;
            const u0 = ((((a0 - 0.40) / padSpan) * 8) % 1 + 1) % 1;
            const du = ((a1 - a0) / padSpan) * 8;
            innerTex = { img: condorTex.pad, sx: u0 * 160, sy: 0, sw: du * 160, sh: 150, hasAlpha: false, isInner: true };
          } else {
            const u0 = ((a0 * 6) % 1 + 1) % 1;
            const du = (a1 - a0) * 6;
            innerTex = { img: condorTex.web, sx: u0 * 120, sy: 0, sw: du * 120, sh: 150, hasAlpha: false, isInner: true };
          }
        }
        faces.push({
          verts: [[b1[0], -yPad1, b1[2]], [b0[0], -yPad0, b0[2]], [b0[0], yPad0, b0[2]], [b1[0], yPad1, b1[2]]],
          color: rigColorObj.inside,
          stroke: null,
          alpha: 1,
          tex: innerTex,
          expandPx: 0.85
        });

        // Top & bottom edges (matte rim, no wireframe grid)
        faces.push({
          verts: [[o0[0], yOut, o0[2]], [o1[0], yOut, o1[2]], [b1[0], yPad1, b1[2]], [b0[0], yPad0, b0[2]]],
          color: rigColorObj.trim,
          stroke: null,
          alpha: 1
        });
        faces.push({
          verts: [[b0[0], -yPad0, b0[2]], [b1[0], -yPad1, b1[2]], [o1[0], -yOut, o1[2]], [o0[0], -yOut, o0[2]]],
          color: rigColorObj.inside,
          stroke: null,
          alpha: 1
        });
      }
    }

    // Front 2" Condor self-aligning magnetic Vector buckle
    const bf = getBeltPointAndFrame(0);
    const buckleFrame = { o: add(bf.o, mul(bf.n, 0.048)), t: bf.t, u: bf.u, n: bf.n };
    const hasBuckleTex = !!(condorTex && condorTex.buckle);
    pushBox(faces, buckleFrame, 0, 0, 0, hasBuckleTex ? 0.60 : 0.72, hasBuckleTex ? 0.44 : 0.54, 0.088, rigColorObj.buckle || '#1C1F24', {
      metal: false,
      gloss: false,
      stroke: null,
      skipFront: hasBuckleTex
    });
    if (hasBuckleTex) {
      const bw = 0.78 * 0.5;
      const bh = 0.60 * 0.5;
      const bz = 0.052;
      faces.push({
        verts: [
          localToWorld(buckleFrame, -bw, -bh, bz),
          localToWorld(buckleFrame, bw, -bh, bz),
          localToWorld(buckleFrame, bw, bh, bz),
          localToWorld(buckleFrame, -bw, bh, bz)
        ],
        color: rigColorObj.buckle || '#1C1F24',
        alpha: 1,
        stroke: null,
        tex: { img: condorTex.buckle, sx: 0, sy: 0, sw: 220, sh: 180, hasAlpha: true },
        expandPx: 0.2
      });
    } else {
      pushBox(faces, buckleFrame, 0, 0, 0.05, 0.36, 0.38, 0.04, rigColorObj.web, { metal: false, gloss: false, stroke: null });
    }
  }

  function buildKoreBeltGeometry(faces, rigColorObj, koreTex) {
    const outerH = 0.39;
    const innerH = 0.35;
    const thick = 0.085;
    const yOut = outerH * 0.5;
    const yIn = innerH * 0.5;
    const twoPi = Math.PI * 2;
    const kMolleStart = 0.38;

    const bands = [
      { a0: 0, a1: kMolleStart, count: 6, kind: 'web' },
      { a0: kMolleStart, a1: twoPi - kMolleStart, count: 56, kind: 'molle' },
      { a0: twoPi - kMolleStart, a1: twoPi, count: 6, kind: 'web' }
    ];

    for (let bi = 0; bi < bands.length; bi++) {
      const band = bands[bi];
      for (let i = 0; i < band.count; i++) {
        const a0 = band.a0 + ((band.a1 - band.a0) * i) / band.count;
        const a1 = band.a0 + ((band.a1 - band.a0) * (i + 1)) / band.count;
        const f0 = getBeltPointAndFrame(a0);
        const f1 = getBeltPointAndFrame(a1);

        const o0 = add(f0.o, mul(f0.n, thick * 0.5));
        const o1 = add(f1.o, mul(f1.n, thick * 0.5));
        const b0 = add(f0.o, mul(f0.n, -thick * 0.5));
        const b1 = add(f1.o, mul(f1.n, -thick * 0.5));

        let outerTex = null;
        if (koreTex) {
          if (band.kind === 'molle') {
            const span = twoPi - kMolleStart * 2;
            const s0 = ((a0 - kMolleStart) / span) * 5;
            const u0 = ((s0 % 1) + 1) % 1;
            const du = ((a1 - a0) / span) * 5;
            outerTex = { img: koreTex.molle, sx: u0 * 280, sy: 0, sw: du * 280, sh: 150, hasAlpha: false };
          } else {
            const u0 = (((a0 * 5) % 1) + 1) % 1;
            const du = (a1 - a0) * 5;
            outerTex = { img: koreTex.web, sx: u0 * 140, sy: 0, sw: du * 140, sh: 150, hasAlpha: false };
          }
        }
        faces.push({
          verts: [[o0[0], -yOut, o0[2]], [o1[0], -yOut, o1[2]], [o1[0], yOut, o1[2]], [o0[0], yOut, o0[2]]],
          color: rigColorObj.hex,
          stroke: null,
          alpha: 1,
          tex: outerTex,
          expandPx: 0.85
        });

        let innerTex = null;
        if (koreTex && koreTex.inner) {
          const u0 = ((((a0 / twoPi) * 10) % 1) + 1) % 1;
          const du = ((a1 - a0) / twoPi) * 10;
          innerTex = { img: koreTex.inner, sx: u0 * 160, sy: 0, sw: du * 160, sh: 150, hasAlpha: false, isInner: true };
        }
        faces.push({
          verts: [[b1[0], -yIn, b1[2]], [b0[0], -yIn, b0[2]], [b0[0], yIn, b0[2]], [b1[0], yIn, b1[2]]],
          color: '#14161A',
          stroke: null,
          alpha: 1,
          tex: innerTex,
          expandPx: 0.85
        });

        // Top & bottom edges
        faces.push({
          verts: [[o0[0], yOut, o0[2]], [o1[0], yOut, o1[2]], [b1[0], yIn, b1[2]], [b0[0], yIn, b0[2]]],
          color: rigColorObj.trim,
          stroke: null,
          alpha: 1
        });
        faces.push({
          verts: [[b0[0], -yIn, b0[2]], [b1[0], -yIn, b1[2]], [o1[0], -yOut, o1[2]], [o0[0], -yOut, o0[2]]],
          color: '#14161A',
          stroke: null,
          alpha: 1
        });
      }
    }

    // KORE B1 powder-coated aluminum ratcheting battle buckle (closed rectangular silhouette)
    const bf = getBeltPointAndFrame(0);
    const buckleFrame = { o: add(bf.o, mul(bf.n, 0.050)), t: bf.t, u: bf.u, n: bf.n };
    pushBox(faces, buckleFrame, 0, 0, 0, 0.58, 0.48, 0.092, '#1A1D22', { metal: true, gloss: false, stroke: null });
    // Dual side quick-release pinch tabs
    pushBox(faces, buckleFrame, -0.305, 0, 0.002, 0.07, 0.24, 0.068, '#262A32', { metal: true, gloss: false, stroke: null });
    pushBox(faces, buckleFrame, 0.305, 0, 0.002, 0.07, 0.24, 0.068, '#262A32', { metal: true, gloss: false, stroke: null });
    // Stepped beveled front faceplate & recessed detail strip
    pushBox(faces, buckleFrame, 0, 0, 0.050, 0.42, 0.36, 0.024, '#22262E', { metal: true, gloss: false, stroke: null });
    pushBox(faces, buckleFrame, 0, 0, 0.064, 0.32, 0.055, 0.012, '#14171B', { metal: false, gloss: false, stroke: null });
    // Bottom Trackline ratcheting release lever
    pushBox(faces, buckleFrame, 0.06, -0.255, 0.010, 0.16, 0.055, 0.055, '#14171B', { metal: true, gloss: false, stroke: null });

    // 1.75" nylon belt tip keeper loop beside the buckle
    const kf = getBeltPointAndFrame(0.34);
    pushBox(faces, kf, 0, 0, 0.014, 0.125, 0.425, 0.118, rigColorObj.web, { stroke: null });
  }

  function buildDropLegGeometry(faces, side, rigColorObj, condorTex) {
    // Vertical hanger strap & belt loop from Condor belt (rx = 1.66) down to drop-leg yoke
    const strapFrame = { o: [side * 1.66, -0.49, 0], t: [0, 0, -side], u: [0, 1, 0], n: [side, 0, 0] };
    pushBox(faces, strapFrame, 0, 0, 0, 0.26, 0.66, 0.045, rigColorObj.web, { stroke: null });
    pushBox(faces, strapFrame, 0, 0.49, 0.052, 0.28, 0.36, 0.048, rigColorObj.web, { stroke: null });

    // Matte polymer quick-release swivel drop buckle
    const dropBuckleFrame = { o: [side * 1.685, -0.52, 0], t: [0, 0, -side], u: [0, 1, 0], n: [side, 0, 0] };
    pushBox(faces, dropBuckleFrame, 0, 0, 0, 0.32, 0.20, 0.072, rigColorObj.buckle || '#1C1F24', { metal: false, gloss: false, stroke: null });
    pushBox(faces, dropBuckleFrame, 0, 0, 0.040, 0.16, 0.07, 0.022, rigColorObj.trim, { metal: false, gloss: false, stroke: null });

    // Rigid Condor LCS MOLLE thigh backing panel (4 laser-cut columns aligned with DROP_LEG_ZONES)
    const panelFrame = { o: [side * 1.67, -1.22, 0], t: [0, 0, -side], u: [0, 1, 0], n: [side, 0, 0] };
    const hasLcsTex = !!(condorTex && condorTex.lcs);
    pushBox(faces, panelFrame, 0, 0, 0, 1.18, 0.84, 0.07, rigColorObj.hex, { stroke: null, skipFront: hasLcsTex });
    pushBox(faces, panelFrame, 0, 0.44, 0, 0.56, 0.12, 0.06, rigColorObj.trim, { stroke: null });
    if (hasLcsTex) {
      const pz = 0.036;
      const ph = 0.42;
      // Left 2 LCS columns & right 2 LCS columns
      faces.push({
        verts: [
          localToWorld(panelFrame, -0.59, -ph, pz),
          localToWorld(panelFrame, 0, -ph, pz),
          localToWorld(panelFrame, 0, ph, pz),
          localToWorld(panelFrame, -0.59, ph, pz)
        ],
        color: rigColorObj.hex,
        alpha: 1,
        stroke: null,
        tex: { img: condorTex.lcs, sx: 0, sy: 0, sw: 280, sh: 150, hasAlpha: false },
        expandPx: 0.65
      });
      faces.push({
        verts: [
          localToWorld(panelFrame, 0, -ph, pz),
          localToWorld(panelFrame, 0.59, -ph, pz),
          localToWorld(panelFrame, 0.59, ph, pz),
          localToWorld(panelFrame, 0, ph, pz)
        ],
        color: rigColorObj.hex,
        alpha: 1,
        stroke: null,
        tex: { img: condorTex.lcs, sx: 0, sy: 0, sw: 280, sh: 150, hasAlpha: false },
        expandPx: 0.65
      });
    } else {
      [0.24, 0, -0.24].forEach(wy => {
        pushBox(faces, panelFrame, 0, wy, 0.045, 1.10, 0.12, 0.03, rigColorObj.web, { stroke: null });
      });
    }

    // Twin thigh retention straps wrapping around thigh cylinder centered at [side * 1.06, yStrap, 0]
    const cx = side * 1.06;
    const outerR = 0.56;
    const innerR = 0.522;
    const segs = 18;
    const halfH = 0.07;

    [-0.96, -1.48].forEach(yStrap => {
      const yTop = yStrap + halfH;
      const yBot = yStrap - halfH;
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        const c0 = Math.cos(a0), s0 = Math.sin(a0);
        const c1 = Math.cos(a1), s1 = Math.sin(a1);

        const ox0 = cx + outerR * s0, oz0 = outerR * c0;
        const ox1 = cx + outerR * s1, oz1 = outerR * c1;
        const ix0 = cx + innerR * s0, iz0 = innerR * c0;
        const ix1 = cx + innerR * s1, iz1 = innerR * c1;

        const strapTex = (condorTex && condorTex.web)
          ? { img: condorTex.web, sx: (((a0 * 4) % 1 + 1) % 1) * 120, sy: 0, sw: ((a1 - a0) * 4) * 120, sh: 150, hasAlpha: false }
          : null;

        faces.push({
          verts: [[ox0, yBot, oz0], [ox1, yBot, oz1], [ox1, yTop, oz1], [ox0, yTop, oz0]],
          color: rigColorObj.web,
          stroke: null,
          alpha: 1,
          tex: strapTex,
          expandPx: 0.7
        });
        faces.push({
          verts: [[ix1, yBot, iz1], [ix0, yBot, iz0], [ix0, yTop, iz0], [ix1, yTop, iz1]],
          color: rigColorObj.inside,
          stroke: null,
          alpha: 1
        });
        faces.push({
          verts: [[ox0, yTop, oz0], [ox1, yTop, oz1], [ix1, yTop, iz1], [ix0, yTop, iz0]],
          color: rigColorObj.trim,
          stroke: null,
          alpha: 1
        });
        faces.push({
          verts: [[ix0, yBot, iz0], [ix1, yBot, iz1], [ox1, yBot, oz1], [ox0, yBot, oz0]],
          color: rigColorObj.inside,
          stroke: null,
          alpha: 1
        });
      }

      // Front side-release matte polymer buckle on each thigh strap
      const buckleF = { o: [cx, yStrap, 0.57], t: [1, 0, 0], u: [0, 1, 0], n: [0, 0, 1] };
      pushBox(faces, buckleF, 0, 0, 0, 0.24, 0.16, 0.06, rigColorObj.buckle || '#1C1F24', { metal: false, gloss: false, stroke: null });
      pushBox(faces, buckleF, 0, 0, 0.032, 0.08, 0.12, 0.02, rigColorObj.trim, { metal: false, gloss: false, stroke: null });
    });
  }

  function buildSapiBag(faces, zDir, rigColorObj, carrierTex) {
    const rows = [
      { y: -0.82, hw: 0.80, bow: 0.02 },
      { y: -0.24, hw: 0.82, bow: 0.055 },
      { y: 0.34, hw: 0.80, bow: 0.05 },
      { y: 0.82, hw: 0.72, bow: 0.035 },
      { y: 1.24, hw: 0.46, bow: 0.015 }
    ];
    const zOuterBase = 0.89 * zDir;
    const zInnerBase = 0.65 * zDir;
    const cols = 4;

    for (let r = 0; r < rows.length - 1; r++) {
      const r0 = rows[r];
      const r1 = rows[r + 1];
      for (let c = 0; c < cols; c++) {
        const u0 = -1 + (c / cols) * 2;
        const u1 = -1 + ((c + 1) / cols) * 2;
        const b00 = r0.bow * (1 - u0 * u0);
        const b01 = r0.bow * (1 - u1 * u1);
        const b10 = r1.bow * (1 - u0 * u0);
        const b11 = r1.bow * (1 - u1 * u1);

        const p00 = [u0 * r0.hw, r0.y, zOuterBase + b00 * zDir];
        const p01 = [u1 * r0.hw, r0.y, zOuterBase + b01 * zDir];
        const p11 = [u1 * r1.hw, r1.y, zOuterBase + b11 * zDir];
        const p10 = [u0 * r1.hw, r1.y, zOuterBase + b10 * zDir];

        let outerTex = null;
        if (carrierTex) {
          const isLower = r <= 1;
          const texImg = zDir > 0
            ? (isLower ? carrierTex.frontLower : carrierTex.frontUpper)
            : (isLower ? carrierTex.backLower : carrierTex.backUpper);
          const colIdx = zDir > 0 ? c : (cols - 1 - c);
          const sx = (colIdx / cols) * texImg.width;
          const sw = texImg.width / cols;
          let sy, sh;
          if (isLower) {
            sy = (r === 1 ? 0 : texImg.height * 0.5);
            sh = texImg.height * 0.5;
          } else {
            sy = (r === 3 ? 0 : texImg.height * 0.467);
            sh = texImg.height * (r === 3 ? 0.467 : 0.533);
          }
          outerTex = { img: texImg, sx, sy, sw, sh };
        }

        faces.push({
          verts: zDir > 0 ? [p00, p01, p11, p10] : [p01, p00, p10, p11],
          color: rigColorObj.hex,
          stroke: carrierTex ? null : 'rgba(0,0,0,0.08)',
          strokeWidth: 0.35,
          alpha: 1,
          tex: outerTex,
          expandPx: outerTex ? 0.9 : 0
        });

        // Inner plate bag face (textured breathable 3D mesh when loaded)
        const i00 = [u0 * r0.hw, r0.y, zInnerBase];
        const i01 = [u1 * r0.hw, r0.y, zInnerBase];
        const i11 = [u1 * r1.hw, r1.y, zInnerBase];
        const i10 = [u0 * r1.hw, r1.y, zInnerBase];
        const innerTex = carrierTex ? {
          img: carrierTex.mesh,
          sx: (c / cols) * carrierTex.mesh.width * 0.5,
          sy: ((rows.length - 2 - r) / (rows.length - 1)) * carrierTex.mesh.height,
          sw: carrierTex.mesh.width * 0.5 / cols,
          sh: carrierTex.mesh.height / (rows.length - 1),
          isInner: true
        } : null;
        faces.push({
          verts: zDir > 0 ? [i01, i00, i10, i11] : [i00, i01, i11, i10],
          color: rigColorObj.inside,
          stroke: null,
          alpha: 1,
          tex: innerTex,
          expandPx: innerTex ? 0.8 : 0
        });
      }

      // Left and right side walls
      const sideCol = carrierTex ? rigColorObj.web : rigColorObj.trim;
      const ol0 = [-r0.hw, r0.y, zOuterBase];
      const ol1 = [-r1.hw, r1.y, zOuterBase];
      const il0 = [-r0.hw, r0.y, zInnerBase];
      const il1 = [-r1.hw, r1.y, zInnerBase];
      faces.push({
        verts: zDir > 0 ? [il0, ol0, ol1, il1] : [ol0, il0, il1, ol1],
        color: sideCol,
        alpha: 1
      });
      const or0 = [r0.hw, r0.y, zOuterBase];
      const or1 = [r1.hw, r1.y, zOuterBase];
      const ir0 = [r0.hw, r0.y, zInnerBase];
      const ir1 = [r1.hw, r1.y, zInnerBase];
      faces.push({
        verts: zDir > 0 ? [or0, ir0, ir1, or1] : [ir0, or0, or1, ir1],
        color: sideCol,
        alpha: 1
      });
    }

    // Top & bottom caps
    const top = rows[rows.length - 1];
    faces.push({
      verts: [[-top.hw, top.y, zOuterBase], [top.hw, top.y, zOuterBase], [top.hw, top.y, zInnerBase], [-top.hw, top.y, zInnerBase]],
      color: carrierTex ? rigColorObj.web : rigColorObj.trim,
      alpha: 1
    });
    const bot = rows[0];
    faces.push({
      verts: [[-bot.hw, bot.y, zInnerBase], [bot.hw, bot.y, zInnerBase], [bot.hw, bot.y, zOuterBase], [-bot.hw, bot.y, zOuterBase]],
      color: rigColorObj.inside,
      alpha: 1
    });

    const panelFrame = {
      o: [0, 0, (0.915) * zDir],
      t: [zDir, 0, 0],
      u: [0, 1, 0],
      n: [0, 0, zDir]
    };

    if (!carrierTex) {
      // Procedural PALS webbing strips & admin panel (fallback before textures load)
      const webYs = [-0.60, -0.36, -0.12, 0.12];
      webYs.forEach(wy => {
        pushBox(faces, panelFrame, 0, wy, 0.03, 1.50, 0.12, 0.03, rigColorObj.web, { stroke: 'rgba(255,255,255,0.06)' });
      });
      pushBox(faces, panelFrame, 0, 0.58, 0.025, 1.12, 0.44, 0.025, rigColorObj.inside, { stroke: 'rgba(255,255,255,0.08)' });
      if (zDir <= 0) {
        pushBox(faces, panelFrame, 0, 1.04, 0.04, 0.56, 0.11, 0.05, rigColorObj.web, { stroke: 'rgba(0,0,0,0.22)' });
      }
    }
  }

  function buildPlateCarrierGeometry(faces, rigColorObj, carrierTex) {
    buildSapiBag(faces, 1, rigColorObj, carrierTex);
    buildSapiBag(faces, -1, rigColorObj, carrierTex);

    // Shoulder straps & comfort pads
    [-0.50, 0.50].forEach(sx => {
      const f = { o: [sx, 1.32, 0], t: [1, 0, 0], u: [0, 1, 0], n: [0, 0, 1] };
      pushBox(faces, f, 0, -0.02, 0, 0.28, 0.12, 1.48, rigColorObj.hex, { stroke: 'rgba(0,0,0,0.12)' });
      pushBox(faces, f, 0, 0.055, 0.10, 0.32, 0.06, 0.72, rigColorObj.web);
      if (carrierTex) {
        // Textured Cordura top pad face & breathable mesh underside
        faces.push({
          verts: [
            localToWorld(f, -0.16, 0.087, 0.46),
            localToWorld(f, 0.16, 0.087, 0.46),
            localToWorld(f, 0.16, 0.087, -0.26),
            localToWorld(f, -0.16, 0.087, -0.26)
          ],
          color: rigColorObj.hex,
          stroke: null,
          alpha: 1,
          tex: { img: carrierTex.fabric, sx: 0, sy: 0, sw: carrierTex.fabric.width * 0.5, sh: carrierTex.fabric.height },
          expandPx: 0.7
        });
        faces.push({
          verts: [
            localToWorld(f, -0.14, -0.082, -0.74),
            localToWorld(f, 0.14, -0.082, -0.74),
            localToWorld(f, 0.14, -0.082, 0.74),
            localToWorld(f, -0.14, -0.082, 0.74)
          ],
          color: rigColorObj.inside,
          stroke: null,
          alpha: 1,
          tex: { img: carrierTex.mesh, sx: 0, sy: 0, sw: carrierTex.mesh.width * 0.5, sh: carrierTex.mesh.height, isInner: true },
          expandPx: 0.7
        });
      }
      // Shoulder strap quick buckle on front side
      pushBox(faces, f, 0, -0.08, 0.72, 0.30, 0.18, 0.09, '#1A1F26', { metal: true });
      // Vertical connecting tabs down to top corners
      pushBox(faces, f, 0, -0.18, 0.74, 0.26, 0.24, 0.08, rigColorObj.web);
      pushBox(faces, f, 0, -0.18, -0.74, 0.26, 0.24, 0.08, rigColorObj.web);
    });

    // Left & right 3-row MOLLE cummerbunds
    const cSegs = 4;
    [-1, 1].forEach(xDir => {
      const cFrame = { o: [xDir * 0.86, -0.24, 0], t: [0, 0, -xDir], u: [0, 1, 0], n: [xDir, 0, 0] };
      if (!carrierTex) {
        pushBox(faces, cFrame, 0, 0, 0, 1.38, 0.80, 0.09, rigColorObj.hex, { stroke: 'rgba(0,0,0,0.10)' });
        [-0.26, 0, 0.26].forEach(wy => {
          pushBox(faces, cFrame, 0, wy, 0.055, 1.32, 0.13, 0.025, rigColorObj.web);
        });
      } else {
        const hw = 0.78;
        const hh = 0.40;
        const hz = 0.045;
        for (let s = 0; s < cSegs; s++) {
          const t0 = -hw + (s / cSegs) * (hw * 2);
          const t1 = -hw + ((s + 1) / cSegs) * (hw * 2);
          const cTex = {
            img: carrierTex.cummerbund,
            sx: (s / cSegs) * carrierTex.cummerbund.width,
            sy: 0,
            sw: carrierTex.cummerbund.width / cSegs,
            sh: carrierTex.cummerbund.height
          };
          faces.push({
            verts: [
              localToWorld(cFrame, t0, -hh, hz),
              localToWorld(cFrame, t1, -hh, hz),
              localToWorld(cFrame, t1, hh, hz),
              localToWorld(cFrame, t0, hh, hz)
            ],
            color: rigColorObj.hex,
            stroke: null,
            alpha: 1,
            tex: cTex,
            expandPx: 0.9
          });
          const mTex = {
            img: carrierTex.mesh,
            sx: (s / cSegs) * carrierTex.mesh.width * 0.5,
            sy: 0,
            sw: carrierTex.mesh.width * 0.5 / cSegs,
            sh: carrierTex.mesh.height,
            isInner: true
          };
          faces.push({
            verts: [
              localToWorld(cFrame, t1, -hh, -hz),
              localToWorld(cFrame, t0, -hh, -hz),
              localToWorld(cFrame, t0, hh, -hz),
              localToWorld(cFrame, t1, hh, -hz)
            ],
            color: rigColorObj.inside,
            stroke: null,
            alpha: 1,
            tex: mTex,
            expandPx: 0.8
          });
        }
        // Top, bottom, front, and back cummerbund edge caps
        faces.push({ verts: [localToWorld(cFrame, -hw, hh, hz), localToWorld(cFrame, hw, hh, hz), localToWorld(cFrame, hw, hh, -hz), localToWorld(cFrame, -hw, hh, -hz)], color: rigColorObj.web, alpha: 1 });
        faces.push({ verts: [localToWorld(cFrame, -hw, -hh, -hz), localToWorld(cFrame, hw, -hh, -hz), localToWorld(cFrame, hw, -hh, hz), localToWorld(cFrame, -hw, -hh, hz)], color: rigColorObj.inside, alpha: 1 });
        faces.push({ verts: [localToWorld(cFrame, -hw, -hh, -hz), localToWorld(cFrame, -hw, -hh, hz), localToWorld(cFrame, -hw, hh, hz), localToWorld(cFrame, -hw, hh, -hz)], color: rigColorObj.web, alpha: 1 });
        faces.push({ verts: [localToWorld(cFrame, hw, -hh, hz), localToWorld(cFrame, hw, -hh, -hz), localToWorld(cFrame, hw, hh, -hz), localToWorld(cFrame, hw, hh, hz)], color: rigColorObj.web, alpha: 1 });
      }
    });
  }

  function pushLoft3D(faces, f, rings, color, meta) {
    if (!rings || rings.length < 2) return;
    const base = {
      alpha: (meta && meta.alpha != null) ? meta.alpha : 1,
      stroke: (meta && meta.stroke) ? meta.stroke : null,
      strokeWidth: (meta && meta.strokeWidth) ? meta.strokeWidth : 0.45,
      metal: !!(meta && meta.metal),
      gloss: !!(meta && meta.gloss),
      ambient: meta && meta.ambient,
      doubleSided: !!(meta && meta.doubleSided),
      zBias: (meta && meta.zBias) || 0,
      mountedUid: (meta && meta.mountedUid != null) ? meta.mountedUid : null
    };
    const n = rings[0].length;
    for (let s = 0; s < rings.length - 1; s++) {
      const r0 = rings[s];
      const r1 = rings[s + 1];
      for (let i = 0; i < n; i++) {
        const ni = (i + 1) % n;
        faces.push({
          ...base,
          verts: [r0[i], r0[ni], r1[ni], r1[i]],
          color
        });
      }
    }
    if (n === 8) {
      if (meta && meta.capTop) {
        const rt = rings[rings.length - 1];
        const tc = meta.topColor || color;
        faces.push({ ...base, verts: [rt[0], rt[1], rt[2], rt[7]], color: tc });
        faces.push({ ...base, verts: [rt[2], rt[3], rt[6], rt[7]], color: tc });
        faces.push({ ...base, verts: [rt[3], rt[4], rt[5], rt[6]], color: tc });
      }
      if (meta && meta.capBottom) {
        const rb = rings[0];
        const bc = meta.bottomColor || color;
        faces.push({ ...base, verts: [rb[7], rb[2], rb[1], rb[0]], color: bc });
        faces.push({ ...base, verts: [rb[7], rb[6], rb[3], rb[2]], color: bc });
        faces.push({ ...base, verts: [rb[6], rb[5], rb[4], rb[3]], color: bc });
      }
    }
  }

  function makeOvalRing8(f, cx, cz, y, rx, rz) {
    const pts = [];
    for (let i = 0; i < 8; i++) {
      // Ordered CCW from above starting front-left so outward normal = cross(v1-v0, v2-v0)
      const a = Math.PI * 0.625 - (i * Math.PI * 0.25);
      pts.push(localToWorld(f, cx + rx * Math.cos(a), y, cz + rz * Math.sin(a)));
    }
    return pts;
  }

  function pushCyl3D(faces, f, cx0, cz0, y0, rx0, rz0, cx1, cz1, y1, rx1, rz1, color, meta) {
    const r0 = makeOvalRing8(f, cx0, cz0, y0, rx0, rz0);
    const r1 = makeOvalRing8(f, cx1, cz1, y1, rx1, rz1);
    pushLoft3D(faces, f, [r0, r1], color, meta);
  }

  function pushMultiCyl3D(faces, f, stations, color, meta) {
    const rings = stations.map(st => makeOvalRing8(f, st.cx, st.cz, st.y, st.rx, st.rz));
    pushLoft3D(faces, f, rings, color, meta);
  }

  function buildDetailedTool3D(faces, f, item, toolDims, opts) {
    const isGhost = !!(opts && opts.ghost);
    const ghostCol = (opts && opts.valid) ? '#16A34A' : '#DC2626';
    const alpha = isGhost ? 0.58 : 1;
    const mountedUid = isGhost ? null : (opts && opts.mountedUid != null ? opts.mountedUid : null);

    const shape = (item && item.shape) || 'screwdriver';
    const yFloor = toolDims.yFloor;
    const yRim = toolDims.yRim;
    const yMidIn = (yFloor + yRim) * 0.5;
    const cz = toolDims.zCenter;
    const maxW = Math.max(0.10, (toolDims.inW || 0.22) - 0.02);
    const maxD = Math.max(0.08, (toolDims.inD || 0.18) - 0.02);
    const clampRx = (v, lim) => Math.max(0.01, Math.min(v, lim * 0.5));

    const inMeta = { alpha, stroke: null, zBias: 0.006, mountedUid };
    const topMeta = { alpha, stroke: null, zBias: 0, mountedUid };
    const C = (hex) => isGhost ? ghostCol : hex;

    if (shape === 'screwdriver') {
      const lx = -0.048, lz = cz + 0.008;
      const rx = 0.052, rz = cz - 0.008;
      const accent = (item && item.family === false && item.toolColor) ? item.toolColor : '#D4322B';

      // Left Wera insulated driver (full-length inside channel: yFloor -> yRim)
      pushCyl3D(faces, f, lx, lz, yFloor, 0.016, 0.016, lx, lz, yFloor + 0.10, 0.018, 0.018, C('#B5BEC9'), { ...inMeta, metal: true, capBottom: true });
      pushCyl3D(faces, f, lx, lz, yFloor + 0.10, 0.022, 0.022, lx, lz, yMidIn, 0.022, 0.022, C('#C9302C'), { ...inMeta, gloss: true });
      pushCyl3D(faces, f, lx, lz, yMidIn, 0.022, 0.022, lx, lz, yRim, 0.024, 0.024, C('#C9302C'), { ...inMeta, gloss: true });
      // Collar transition + sculpted Kraftform handle
      pushCyl3D(faces, f, lx, lz, yRim, 0.024, 0.024, lx, lz, yRim + 0.06, 0.032, 0.032, C('#C9302C'), { ...topMeta, gloss: true });
      pushMultiCyl3D(faces, f, [
        { cx: lx, cz: lz, y: yRim + 0.06, rx: 0.052, rz: 0.050 },
        { cx: lx, cz: lz, y: yRim + 0.11, rx: 0.058, rz: 0.056 },
        { cx: lx, cz: lz, y: yRim + 0.19, rx: 0.044, rz: 0.042 },
        { cx: lx, cz: lz, y: yRim + 0.29, rx: 0.060, rz: 0.058 },
        { cx: lx, cz: lz, y: yRim + 0.37, rx: 0.054, rz: 0.052 },
        { cx: lx, cz: lz, y: yRim + 0.42, rx: 0.038, rz: 0.036 },
        { cx: lx, cz: lz, y: yRim + 0.44, rx: 0.020, rz: 0.020 }
      ], C(accent), { ...topMeta, gloss: true, capTop: true });
      // 4 raised yellow Wera grip flutes
      [[0.042, 0.024], [-0.042, 0.024], [0.042, -0.024], [-0.042, -0.024]].forEach(([ox, oz]) => {
        pushBox(faces, f, lx + ox, yRim + 0.29, lz + oz, 0.024, 0.125, 0.024, C('#FACC15'), { ...topMeta, gloss: true });
      });

      // Right Witte driver (full-length inside channel: yFloor -> yRim)
      pushCyl3D(faces, f, rx, rz, yFloor, 0.015, 0.015, rx, rz, yMidIn, 0.019, 0.019, C('#9AA4B2'), { ...inMeta, metal: true, capBottom: true });
      pushCyl3D(faces, f, rx, rz, yMidIn, 0.019, 0.019, rx, rz, yRim, 0.022, 0.022, C('#2A3038'), { ...inMeta, metal: true });
      pushCyl3D(faces, f, rx, rz, yRim, 0.044, 0.044, rx, rz, yRim + 0.055, 0.048, 0.048, C('#FACC15'), { ...topMeta, gloss: true });
      pushMultiCyl3D(faces, f, [
        { cx: rx, cz: rz, y: yRim + 0.055, rx: 0.044, rz: 0.042 },
        { cx: rx, cz: rz, y: yRim + 0.16, rx: 0.050, rz: 0.048 },
        { cx: rx, cz: rz, y: yRim + 0.30, rx: 0.052, rz: 0.050 },
        { cx: rx, cz: rz, y: yRim + 0.38, rx: 0.040, rz: 0.038 },
        { cx: rx, cz: rz, y: yRim + 0.40, rx: 0.022, rz: 0.022 }
      ], C(accent), { ...topMeta, gloss: true, capTop: true });
      // Yellow side grip stripes on right handle
      pushBox(faces, f, rx + 0.046, yRim + 0.23, rz, 0.014, 0.17, 0.026, C('#FACC15'), { ...topMeta, gloss: true });
      pushBox(faces, f, rx - 0.046, yRim + 0.23, rz, 0.014, 0.17, 0.026, C('#FACC15'), { ...topMeta, gloss: true });
      return;
    }

    if (shape === 'pliers') {
      const jawW = clampRx(0.068, maxW * 0.45);
      const jawD = clampRx(0.060, maxD * 0.72);
      const handleCol = C((item && item.family === false && item.toolColor) ? item.toolColor : '#D4322B');
      // In-channel forged steel jaws extending all the way down to yFloor
      pushCyl3D(faces, f, -0.046, cz, yFloor, jawW * 0.72, jawD * 0.78, -0.042, cz, yMidIn, jawW, jawD, C('#6C7582'), { ...inMeta, metal: true, capBottom: true });
      pushCyl3D(faces, f, 0.046, cz, yFloor, jawW * 0.72, jawD * 0.78, 0.042, cz, yMidIn, jawW, jawD, C('#6C7582'), { ...inMeta, metal: true, capBottom: true });
      pushCyl3D(faces, f, -0.042, cz, yMidIn, jawW, jawD, -0.048, cz, yRim, jawW, jawD, C('#7B8594'), { ...inMeta, metal: true });
      pushCyl3D(faces, f, 0.042, cz, yMidIn, jawW, jawD, 0.048, cz, yRim, jawW, jawD, C('#7B8594'), { ...inMeta, metal: true });
      // Box-joint pivot block & push-button pin inside hollow throat
      pushBox(faces, f, 0, yRim - 0.08, cz, Math.min(maxW - 0.02, 0.16), 0.11, Math.min(maxD - 0.02, 0.09), C('#525B68'), { ...inMeta, metal: true });
      pushBox(faces, f, 0, yRim - 0.075, cz + Math.min(maxD - 0.02, 0.09) * 0.5 + 0.008, 0.036, 0.036, 0.022, C('#A7B0BC'), { ...inMeta, metal: true });

      // Above-rim forged shanks spreading cleanly into twin curved red dipped handles
      pushCyl3D(faces, f, -0.055, cz, yRim, 0.032, 0.028, -0.105, cz, yRim + 0.08, 0.036, 0.032, C('#7E8896'), { ...topMeta, metal: true });
      pushCyl3D(faces, f, 0.055, cz, yRim, 0.032, 0.028, 0.105, cz, yRim + 0.08, 0.036, 0.032, C('#7E8896'), { ...topMeta, metal: true });
      [-1, 1].forEach(side => {
        pushMultiCyl3D(faces, f, [
          { cx: side * 0.105, cz, y: yRim + 0.08, rx: 0.042, rz: 0.038 },
          { cx: side * 0.132, cz, y: yRim + 0.21, rx: 0.046, rz: 0.040 },
          { cx: side * 0.130, cz, y: yRim + 0.34, rx: 0.044, rz: 0.038 },
          { cx: side * 0.112, cz, y: yRim + 0.43, rx: 0.034, rz: 0.030 },
          { cx: side * 0.104, cz, y: yRim + 0.455, rx: 0.018, rz: 0.018 }
        ], handleCol, { ...topMeta, gloss: true, capTop: true });
      });
      return;
    }

    if (shape === 'tape') {
      const bodyW = Math.max(0.24, maxW - 0.03);
      const bodyD = Math.max(0.14, maxD - 0.03);
      const tapeYellow = C((item && item.family === false && item.toolColor) ? item.toolColor : '#EAB308');

      // In-channel rubberized lower half seated all the way down to yFloor
      pushBox(faces, f, 0, (yFloor + yMidIn) * 0.5, cz, bodyW, yMidIn - yFloor, bodyD, C('#2B3038'), inMeta);
      pushBox(faces, f, 0, (yMidIn + yRim) * 0.5, cz, bodyW, yRim - yMidIn, bodyD, C('#2E333B'), inMeta);
      pushBox(faces, f, bodyW * 0.49, yRim - 0.11, cz, 0.022, 0.14, 0.075, C('#B6BFC9'), { ...inMeta, metal: true });

      // Above-rim sculpted 3D arched Stabila BM 300 drum
      const drumW = Math.min(0.46, maxW + 0.01);
      const drumD = 0.21;
      // Arched dark charcoal rubber bumper segments across the crown
      const archSegs = [
        { x: -0.175, y: yRim + 0.06, w: 0.10, h: 0.13 },
        { x: -0.105, y: yRim + 0.145, w: 0.11, h: 0.11 },
        { x: 0.0, y: yRim + 0.185, w: 0.17, h: 0.09 },
        { x: 0.105, y: yRim + 0.145, w: 0.11, h: 0.11 },
        { x: 0.175, y: yRim + 0.06, w: 0.10, h: 0.13 }
      ];
      // Solid inner yellow/black core filling the arch
      pushBox(faces, f, 0, yRim + 0.075, cz, drumW * 0.84, 0.16, drumD * 0.90, C('#2B3038'), topMeta);
      archSegs.forEach(seg => {
        pushBox(faces, f, seg.x, seg.y, cz, seg.w, seg.h, drumD, C('#2E333B'), topMeta);
      });
      // Raised grip ribs across the top crown
      [-0.08, -0.028, 0.028, 0.08].forEach(rx => {
        pushBox(faces, f, rx, yRim + 0.232, cz, 0.024, 0.018, drumD * 0.84, C('#1F2329'), topMeta);
      });
      // Bright yellow bezel plates + dark central hub on BOTH front and back faces
      [-1, 1].forEach(zSign => {
        const faceZ = cz + zSign * (drumD * 0.5 + 0.008);
        pushBox(faces, f, 0, yRim + 0.078, faceZ, 0.24, 0.155, 0.022, tapeYellow, { ...topMeta, gloss: true });
        pushBox(faces, f, 0, yRim + 0.078, faceZ + zSign * 0.012, 0.135, 0.115, 0.016, C('#23272E'), topMeta);
        pushBox(faces, f, 0, yRim + 0.078, faceZ + zSign * 0.019, 0.055, 0.032, 0.010, tapeYellow, { ...topMeta, gloss: true });
      });
      // Chunky yellow thumb-lock slider on upper-left curve
      pushBox(faces, f, -0.175, yRim + 0.125, cz, 0.082, 0.078, 0.135, C('#FACC15'), { ...topMeta, gloss: true });
      return;
    }

    if (shape === 'knife') {
      const kCol = C((item && item.family === false && item.toolColor) ? item.toolColor : '#C9302C');
      const kW = Math.min(maxW - 0.02, 0.15);
      const kD = Math.min(maxD - 0.02, 0.085);
      // In-channel red aluminum body & steel blade carrier extending down to yFloor
      pushBox(faces, f, 0, (yFloor + yMidIn) * 0.5, cz, kW * 0.84, yMidIn - yFloor, kD * 0.88, C('#23272E'), inMeta);
      pushBox(faces, f, 0, (yMidIn + yRim) * 0.5, cz, kW * 0.94, yRim - yMidIn, kD, kCol, { ...inMeta, gloss: true });
      pushBox(faces, f, kW * 0.44, yRim - 0.10, cz, 0.024, 0.14, kD * 0.70, C('#9AA4B2'), { ...inMeta, metal: true });

      // Above-rim chamfered 3D folding utility knife handle
      pushBox(faces, f, 0, yRim + 0.06, cz, kW, 0.12, kD, kCol, { ...topMeta, gloss: true });
      pushBox(faces, f, 0, yRim + 0.17, cz, kW * 0.92, 0.12, kD * 0.95, kCol, { ...topMeta, gloss: true });
      pushBox(faces, f, 0, yRim + 0.255, cz, kW * 0.74, 0.07, kD * 0.88, kCol, { ...topMeta, gloss: true });
      // Dark inner blade slot spine
      pushBox(faces, f, -kW * 0.49, yRim + 0.14, cz, 0.018, 0.24, kD * 0.52, C('#1A1E24'), topMeta);
      // Silver pivot button
      pushBox(faces, f, 0, yRim + 0.22, cz + kD * 0.5, 0.036, 0.036, 0.016, C('#C6CED8'), { ...topMeta, metal: true });
      // 3D bent dark-steel wire pocket clip on front face
      const clipZ = cz + kD * 0.5 + 0.018;
      pushBox(faces, f, -0.028, yRim + 0.115, clipZ, 0.016, 0.17, 0.012, C('#58616E'), { ...topMeta, metal: true });
      pushBox(faces, f, 0.028, yRim + 0.115, clipZ, 0.016, 0.17, 0.012, C('#58616E'), { ...topMeta, metal: true });
      pushBox(faces, f, 0, yRim + 0.03, clipZ, 0.068, 0.018, 0.012, C('#58616E'), { ...topMeta, metal: true });
      return;
    }

    if (shape === 'marker') {
      // Twin splayed Pica-Dry deep-hole markers extending down to yFloor
      const markers = [
        { side: -1, cap: '#57C838' },
        { side: 1, cap: '#166B44' }
      ];
      markers.forEach(({ side, cap }) => {
        const bx = side * 0.044;
        const rx = side * 0.048;
        const tx = side * 0.068;
        // In-channel nib cone + black barrel
        pushCyl3D(faces, f, bx, cz, yFloor, 0.012, 0.012, bx, cz, yFloor + 0.08, 0.026, 0.026, C('#C8A24A'), { ...inMeta, metal: true, capBottom: true });
        pushCyl3D(faces, f, bx, cz, yFloor + 0.08, 0.030, 0.030, bx, cz, yMidIn, 0.032, 0.032, C('#242830'), inMeta);
        pushCyl3D(faces, f, bx, cz, yMidIn, 0.032, 0.032, rx, cz, yRim, 0.034, 0.034, C('#242830'), inMeta);
        // Above-rim ribbed barrel + flange collar + colored cap
        pushCyl3D(faces, f, rx, cz, yRim, 0.034, 0.034, rx + side * 0.010, cz, yRim + 0.14, 0.034, 0.034, C('#242830'), topMeta);
        pushCyl3D(faces, f, rx + side * 0.007, cz, yRim + 0.095, 0.048, 0.048, rx + side * 0.009, cz, yRim + 0.115, 0.048, 0.048, C('#1A1E24'), { ...topMeta, capTop: true, capBottom: true });
        pushCyl3D(faces, f, rx + side * 0.010, cz, yRim + 0.14, 0.036, 0.036, tx, cz, yRim + 0.25, 0.034, 0.034, C('#2A2F38'), topMeta);
        pushCyl3D(faces, f, tx, cz, yRim + 0.25, 0.038, 0.038, tx + side * 0.008, cz, yRim + 0.36, 0.036, 0.036, C(cap), { ...topMeta, gloss: true, capTop: true });
      });
      return;
    }

    if (shape === 'level') {
      const lvCol = C('#EAB308');
      const lvWeb = C('#C49206');
      const lvD = Math.min(maxD - 0.03, 0.095);
      // In-channel billet yellow body + dark magnetic edge strip extending down to yFloor
      pushBox(faces, f, 0, (yFloor + yMidIn) * 0.5, cz, 0.18, yMidIn - yFloor, lvD, lvCol, { ...inMeta, gloss: true });
      pushBox(faces, f, 0, (yMidIn + yRim) * 0.5, cz, 0.195, yRim - yMidIn, lvD, lvCol, { ...inMeta, gloss: true });
      pushBox(faces, f, -0.098, (yFloor + yRim) * 0.5, cz, 0.022, yRim - yFloor, lvD * 0.85, C('#2B3038'), inMeta);

      // Above-rim tapered Stabila torpedo level body
      pushBox(faces, f, 0, yRim + 0.09, cz, 0.20, 0.18, lvD, lvCol, { ...topMeta, gloss: true });
      pushBox(faces, f, -0.008, yRim + 0.24, cz, 0.175, 0.14, lvD * 0.96, lvCol, { ...topMeta, gloss: true });
      pushBox(faces, f, -0.014, yRim + 0.365, cz, 0.145, 0.125, lvD * 0.92, lvCol, { ...topMeta, gloss: true });
      // Magnetic side rail continuation
      pushBox(faces, f, -0.098, yRim + 0.09, cz, 0.022, 0.18, lvD * 0.86, C('#2B3038'), topMeta);
      // Recessed darker-yellow central web & fluorescent green spirit vial on BOTH front & back
      [-1, 1].forEach(zSign => {
        const vz = cz + zSign * (lvD * 0.5 + 0.006);
        pushBox(faces, f, 0.004, yRim + 0.18, vz - zSign * 0.003, 0.11, 0.22, 0.012, lvWeb, topMeta);
        // Vial frame
        pushBox(faces, f, 0.008, yRim + 0.17, vz, 0.088, 0.13, 0.014, C('#27302B'), topMeta);
        pushBox(faces, f, 0.008, yRim + 0.17, vz + zSign * 0.006, 0.064, 0.105, 0.014, C('#A3E635'), { ...topMeta, gloss: true });
        // Top hang-hole accent
        pushBox(faces, f, -0.014, yRim + 0.365, vz - zSign * 0.003, 0.052, 0.052, 0.016, C('#1E232A'), topMeta);
      });
      return;
    }

    if (shape === 'scissors') {
      const sCol = C((item && item.family === false && item.toolColor) ? item.toolColor : '#D4322B');
      // In-channel tapered stainless blades extending all the way down to yFloor
      pushBox(faces, f, -0.020, (yFloor + yMidIn) * 0.5, cz + 0.012, 0.042, yMidIn - yFloor, 0.018, C('#B0B8C4'), { ...inMeta, metal: true });
      pushBox(faces, f, 0.020, (yFloor + yMidIn) * 0.5, cz - 0.012, 0.042, yMidIn - yFloor, 0.018, C('#94A0AE'), { ...inMeta, metal: true });
      pushBox(faces, f, -0.026, (yMidIn + yRim) * 0.5, cz + 0.010, 0.054, yRim - yMidIn, 0.022, C('#B8C0CC'), { ...inMeta, metal: true });
      pushBox(faces, f, 0.026, (yMidIn + yRim) * 0.5, cz - 0.010, 0.054, yRim - yMidIn, 0.022, C('#9AA4B2'), { ...inMeta, metal: true });
      pushBox(faces, f, 0, yRim - 0.03, cz, 0.042, 0.042, 0.056, C('#58616E'), { ...inMeta, metal: true });

      // Above-rim red throat
      pushBox(faces, f, -0.046, yRim + 0.05, cz, 0.052, 0.10, 0.048, sCol, { ...topMeta, gloss: true });
      pushBox(faces, f, 0.052, yRim + 0.05, cz, 0.052, 0.10, 0.048, sCol, { ...topMeta, gloss: true });
      // Open-frame hollow 3D left oval finger loop
      pushBox(faces, f, -0.108, yRim + 0.225, cz, 0.036, 0.25, 0.044, sCol, { ...topMeta, gloss: true });
      pushBox(faces, f, -0.020, yRim + 0.225, cz, 0.034, 0.25, 0.044, sCol, { ...topMeta, gloss: true });
      pushBox(faces, f, -0.064, yRim + 0.35, cz, 0.118, 0.042, 0.044, sCol, { ...topMeta, gloss: true });
      pushBox(faces, f, -0.064, yRim + 0.10, cz, 0.118, 0.040, 0.044, sCol, { ...topMeta, gloss: true });
      // Open-frame hollow 3D right thumb loop
      pushBox(faces, f, 0.022, yRim + 0.195, cz, 0.034, 0.19, 0.044, sCol, { ...topMeta, gloss: true });
      pushBox(faces, f, 0.110, yRim + 0.195, cz, 0.036, 0.19, 0.044, sCol, { ...topMeta, gloss: true });
      pushBox(faces, f, 0.066, yRim + 0.29, cz, 0.118, 0.042, 0.044, sCol, { ...topMeta, gloss: true });
      pushBox(faces, f, 0.066, yRim + 0.10, cz, 0.118, 0.040, 0.044, sCol, { ...topMeta, gloss: true });
      return;
    }

    if (shape === 'multitool') {
      const mW = Math.min(maxW - 0.04, 0.22);
      const mD = Math.min(maxD - 0.03, 0.11);
      // In-channel twin stainless steel folding handles extending down to yFloor
      pushBox(faces, f, -mW * 0.28, (yFloor + yMidIn) * 0.5, cz, mW * 0.42, yMidIn - yFloor, mD, C('#9EA7B3'), { ...inMeta, metal: true });
      pushBox(faces, f, mW * 0.28, (yFloor + yMidIn) * 0.5, cz, mW * 0.42, yMidIn - yFloor, mD, C('#8C96A4'), { ...inMeta, metal: true });
      pushBox(faces, f, -mW * 0.28, (yMidIn + yRim) * 0.5, cz, mW * 0.44, yRim - yMidIn, mD, C('#A7B0BC'), { ...inMeta, metal: true });
      pushBox(faces, f, mW * 0.28, (yMidIn + yRim) * 0.5, cz, mW * 0.44, yRim - yMidIn, mD, C('#949EAD'), { ...inMeta, metal: true });
      // Dark internal tool spine
      pushBox(faces, f, 0, (yFloor + yRim) * 0.5, cz, mW * 0.18, yRim - yFloor, mD * 0.78, C('#303742'), inMeta);

      // Above-rim chamfered stainless scales + dark spine + pivot bolts
      pushBox(faces, f, -mW * 0.28, yRim + 0.135, cz, mW * 0.44, 0.27, mD, C('#B8C0CC'), { ...topMeta, metal: true });
      pushBox(faces, f, mW * 0.28, yRim + 0.135, cz, mW * 0.44, 0.27, mD, C('#9AA4B2'), { ...topMeta, metal: true });
      pushBox(faces, f, 0, yRim + 0.125, cz, mW * 0.18, 0.24, mD * 0.78, C('#303742'), topMeta);
      [-1, 1].forEach(side => {
        pushBox(faces, f, side * mW * 0.28, yRim + 0.215, cz + mD * 0.5 + 0.004, 0.036, 0.036, 0.014, C('#D1D7E0'), { ...topMeta, metal: true });
        pushBox(faces, f, side * mW * 0.28, yRim + 0.11, cz + mD * 0.5 + 0.004, 0.022, 0.085, 0.010, C('#4B5563'), topMeta);
      });
      return;
    }

    if (shape === 'custom') {
      const cW = Math.min(maxW - 0.03, 0.14);
      const cD = Math.min(maxD - 0.03, 0.095);
      // In-channel brushed-steel lower core extending all the way down to yFloor
      pushBox(faces, f, 0, (yFloor + yMidIn) * 0.5, cz, cW * 0.86, yMidIn - yFloor, cD * 0.86, C('#8C96A4'), { ...inMeta, metal: true });
      pushBox(faces, f, 0, (yMidIn + yRim) * 0.5, cz, cW * 0.94, yRim - yMidIn, cD * 0.94, C('#9EA7B3'), { ...inMeta, metal: true });
      // Above-rim sleek dark-slate ergonomic handle with steel side plates, amber accent band & rounded cap
      pushBox(faces, f, 0, yRim + 0.06, cz, cW, 0.12, cD, C('#2C333D'), { ...topMeta, gloss: true });
      pushBox(faces, f, 0, yRim + 0.175, cz, cW * 1.06, 0.13, cD * 1.02, C('#2C333D'), { ...topMeta, gloss: true });
      pushBox(faces, f, 0, yRim + 0.225, cz, cW * 1.09, 0.042, cD * 1.06, C('#D99B26'), { ...topMeta, gloss: true });
      pushBox(faces, f, -cW * 0.50, yRim + 0.13, cz, 0.018, 0.22, cD * 0.72, C('#B4BCC8'), { ...topMeta, metal: true });
      pushBox(faces, f, cW * 0.50, yRim + 0.13, cz, 0.018, 0.22, cD * 0.72, C('#B4BCC8'), { ...topMeta, metal: true });
      pushBox(faces, f, 0, yRim + 0.275, cz, cW * 0.88, 0.055, cD * 0.88, C('#1C2128'), topMeta);
      return;
    }

    if (shape === 'hammer') {
      const nameLower = String((item && (item.fullTitle || item.name)) || '').toLowerCase();
      const isMetal = /metal|steel|forged/.test(nameLower);
      const shaftCol = C(isMetal ? '#64748B' : '#B57B43');
      const gripCol = C(isMetal ? '#1E293B' : '#9C6635');
      // Oval handle shaft extending through the open-bottom 65 mm pass-through sleeve down below yFloor
      pushCyl3D(faces, f, 0, cz, yFloor - 0.16, 0.048, 0.068, 0, cz, yFloor, 0.050, 0.072, gripCol, { ...inMeta, gloss: true, capBottom: true });
      pushCyl3D(faces, f, 0, cz, yFloor, 0.050, 0.072, 0, cz, yRim, 0.048, 0.068, shaftCol, { ...inMeta, gloss: true });
      pushCyl3D(faces, f, 0, cz, yRim, 0.048, 0.068, 0, cz, yRim + 0.08, 0.046, 0.066, shaftCol, { ...topMeta, gloss: true });
      // Forged steel hammer head eye collar
      pushBox(faces, f, 0, yRim + 0.135, cz, 0.17, 0.125, 0.115, C('#3F4754'), { ...topMeta, metal: true });
      // Over-strike steel collar sleeve right beneath the eye
      pushBox(faces, f, 0, yRim + 0.055, cz, 0.105, 0.045, 0.095, C('#525B68'), { ...topMeta, metal: true });
      // Cylindrical bell neck + polished striking face on +X
      pushBox(faces, f, 0.135, yRim + 0.135, cz, 0.12, 0.078, 0.078, C('#556070'), { ...topMeta, metal: true });
      pushBox(faces, f, 0.225, yRim + 0.135, cz, 0.075, 0.112, 0.112, C('#9AA4B2'), { ...topMeta, metal: true });
      // Split curved rip claws tapering back on -X
      [-0.032, 0.032].forEach(zOff => {
        pushBox(faces, f, -0.145, yRim + 0.138, cz + zOff, 0.13, 0.068, 0.038, C('#4B5563'), { ...topMeta, metal: true });
        pushBox(faces, f, -0.245, yRim + 0.112, cz + zOff * 0.92, 0.11, 0.048, 0.030, C('#64748B'), { ...topMeta, metal: true });
        pushBox(faces, f, -0.320, yRim + 0.072, cz + zOff * 0.85, 0.075, 0.030, 0.022, C('#8590A0'), { ...topMeta, metal: true });
      });
      return;
    }

    if (shape === 'pipecutter') {
      const pcCol = C((item && item.family === false && item.toolColor) ? item.toolColor : '#D1302A');
      const jawW = Math.min(maxW - 0.02, 0.24);
      const jawD = Math.min(maxD - 0.02, 0.12);
      // In-channel cast-metal V-jaw cradle + crescent stainless blade extending down to yFloor
      pushBox(faces, f, 0, (yFloor + yMidIn) * 0.5, cz, jawW * 0.88, yMidIn - yFloor, jawD * 0.82, C('#2C333D'), inMeta);
      pushBox(faces, f, 0, (yMidIn + yRim) * 0.5, cz, jawW, yRim - yMidIn, jawD, pcCol, { ...inMeta, gloss: true });
      // Stainless crescent blade edge inside the jaw throat
      pushBox(faces, f, 0.02, yFloor + 0.09, cz, jawW * 0.62, 0.15, jawD * 0.24, C('#C6CED8'), { ...inMeta, metal: true });
      pushBox(faces, f, -0.02, yRim - 0.05, cz, 0.052, 0.052, jawD + 0.022, C('#9AA4B2'), { ...inMeta, metal: true });
      // Twin curved red ratcheting handles fanning above yRim
      [-1, 1].forEach(side => {
        pushCyl3D(faces, f, side * 0.06, cz, yRim, 0.034, 0.032, side * 0.115, cz, yRim + 0.10, 0.038, 0.034, pcCol, { ...topMeta, gloss: true });
        pushMultiCyl3D(faces, f, [
          { cx: side * 0.115, cz, y: yRim + 0.10, rx: 0.042, rz: 0.038 },
          { cx: side * 0.145, cz, y: yRim + 0.23, rx: 0.046, rz: 0.040 },
          { cx: side * 0.140, cz, y: yRim + 0.36, rx: 0.042, rz: 0.038 },
          { cx: side * 0.116, cz, y: yRim + 0.44, rx: 0.030, rz: 0.028 }
        ], side === 1 ? pcCol : C('#242830'), { ...topMeta, gloss: true, capTop: true });
      });
      return;
    }

    // chisel: full-length forged blade + brass ferrule inside throat + octagonal hardwood handle
    pushBox(faces, f, 0, (yFloor + yMidIn) * 0.5, cz, 0.088, yMidIn - yFloor, 0.022, C('#BDC5D0'), { ...inMeta, metal: true });
    pushBox(faces, f, 0, (yMidIn + yRim) * 0.5, cz, 0.094, yRim - yMidIn, 0.026, C('#C6CED8'), { ...inMeta, metal: true });
    pushCyl3D(faces, f, 0, cz, yRim - 0.04, 0.036, 0.036, 0, cz, yRim + 0.03, 0.040, 0.040, C('#C8A24A'), { ...topMeta, metal: true, capBottom: true });
    pushMultiCyl3D(faces, f, [
      { cx: 0, cz, y: yRim + 0.03, rx: 0.044, rz: 0.044 },
      { cx: 0, cz, y: yRim + 0.13, rx: 0.058, rz: 0.058 },
      { cx: 0, cz, y: yRim + 0.27, rx: 0.056, rz: 0.056 },
      { cx: 0, cz, y: yRim + 0.31, rx: 0.052, rz: 0.052 }
    ], C('#B57B43'), { ...topMeta, gloss: true });
    pushCyl3D(faces, f, 0, cz, yRim + 0.31, 0.054, 0.054, 0, cz, yRim + 0.35, 0.046, 0.046, C('#9AA3AE'), { ...topMeta, metal: true, capTop: true });
  }

  const __rigSrcImgs = {};
  const __rigCutouts = {};

  function getCutoutCropForItem(item, src) {
    const s = String(src || '');
    if (s.includes('ulaw-hero-lineup.jpg')) {
      if (item && item.shape === 'scissors') {
        return { key: 'scissors', x0: 0.535, x1: 0.745, y0: 0.04, y1: 0.96, frontX0: 0.07, frontX1: 0.81, frontY0: 0.08, frontY1: 0.85 };
      }
      return { key: 'single', x0: 0.745, x1: 0.935, y0: 0.42, y1: 0.96, frontX0: 0.07, frontX1: 0.81, frontY0: 0.08, frontY1: 0.85 };
    }
    if (s.includes('ulaw-screwdrivers-100x30.jpg')) {
      return { key: 'full', x0: 0, x1: 1, y0: 0, y1: 1, frontX0: 0.24, frontX1: 0.95, frontY0: 0.08, frontY1: 0.85 };
    }
    if (s.includes('ulaw-tapemeasure-65x100x48.jpg')) {
      return { key: 'full', x0: 0, x1: 1, y0: 0, y1: 1, frontX0: 0.25, frontX1: 0.94, frontY0: 0.04, frontY1: 0.82 };
    }
    if (s.includes('ulaw-pliers-100x60.jpg') || s.includes('ulaw-knife-100x30.jpg') || s.includes('ulaw-marker-125x30.jpg')) {
      return { key: 'full', x0: 0, x1: 1, y0: 0, y1: 1, frontX0: 0.05, frontX1: 0.77, frontY0: 0.08, frontY1: 0.85 };
    }
    if (s.includes('ulaw-level-125x60.jpg')) {
      return { key: 'full', x0: 0, x1: 1, y0: 0, y1: 1, frontX0: 0.05, frontX1: 0.81, frontY0: 0.08, frontY1: 0.85 };
    }
    if (s.includes('ulaw-belt-hero-')) {
      return null;
    }
    return { key: 'full', x0: 0, x1: 1, y0: 0, y1: 1, frontX0: 0.08, frontX1: 0.92, frontY0: 0.08, frontY1: 0.85 };
  }

  function buildCutoutFromImage(img, crop, colorKey) {
    try {
      const iw = img.naturalWidth || img.width;
      const ih = img.naturalHeight || img.height;
      if (!iw || !ih) return { failed: true };

      const sx0 = Math.floor(iw * crop.x0);
      const sy0 = Math.floor(ih * crop.y0);
      const sw0 = Math.max(1, Math.floor(iw * (crop.x1 - crop.x0)));
      const sh0 = Math.max(1, Math.floor(ih * (crop.y1 - crop.y0)));
      const maxDim = 256;
      const scale = Math.min(1, maxDim / Math.max(sw0, sh0));
      const cw = Math.max(1, Math.round(sw0 * scale));
      const ch = Math.max(1, Math.round(sh0 * scale));

      const off = document.createElement('canvas');
      off.width = cw;
      off.height = ch;
      const octx = off.getContext('2d', { willReadFrequently: true });
      if (!octx) return { failed: true };
      octx.drawImage(img, sx0, sy0, sw0, sh0, 0, 0, cw, ch);

      const imgData = octx.getImageData(0, 0, cw, ch);
      const d = imgData.data;
      const total = cw * ch;
      const cleared = new Uint8Array(total);
      const queue = new Int32Array(total);
      let head = 0, tail = 0;

      function isBg(x, y, idx) {
        const p = idx * 4;
        const r = d[p], g = d[p + 1], b = d[p + 2];
        const mx = Math.max(r, g, b);
        const mn = Math.min(r, g, b);
        if (r >= 216 && g >= 216 && b >= 216 && (mx - mn) <= 22) return true;
        if (y >= ch * 0.86 && r >= 188 && g >= 188 && b >= 188 && (mx - mn) <= 18) return true;
        return false;
      }

      function enqueue(x, y) {
        if (x < 0 || x >= cw || y < 0 || y >= ch) return;
        const idx = y * cw + x;
        if (cleared[idx] || !isBg(x, y, idx)) return;
        cleared[idx] = 1;
        queue[tail++] = idx;
      }

      for (let x = 0; x < cw; x++) {
        enqueue(x, 0);
        enqueue(x, ch - 1);
      }
      for (let y = 0; y < ch; y++) {
        enqueue(0, y);
        enqueue(cw - 1, y);
      }

      while (head < tail) {
        const idx = queue[head++];
        const x = idx % cw;
        const y = (idx - x) / cw;
        d[idx * 4 + 3] = 0;
        enqueue(x - 1, y);
        enqueue(x + 1, y);
        enqueue(x, y - 1);
        enqueue(x, y + 1);
      }

      // 1-pass soft edge feather on boundary pixels next to cleared background
      for (let y = 0; y < ch; y++) {
        for (let x = 0; x < cw; x++) {
          const idx = y * cw + x;
          if (cleared[idx]) continue;
          if (
            (x > 0 && cleared[idx - 1]) ||
            (x < cw - 1 && cleared[idx + 1]) ||
            (y > 0 && cleared[idx - cw]) ||
            (y < ch - 1 && cleared[idx + cw])
          ) {
            d[idx * 4 + 3] = Math.round(d[idx * 4 + 3] * 0.5);
          }
        }
      }

      // Always locate mint-green top collar band using pastel-mint filter + strongest contiguous band
      let rimTopY = -1;
      let rimBotY = -1;
      let bestScore = 0;
      let curTop = -1;
      let curBot = -1;
      let curScore = 0;
      const maxRimSpan = Math.max(10, Math.round(ch * 0.16));
      for (let y = 0; y < ch; y++) {
        let mintHits = 0;
        for (let x = 0; x < cw; x++) {
          const idx = y * cw + x;
          if (cleared[idx]) continue;
          const p = idx * 4;
          const r = d[p], g = d[p + 1], b = d[p + 2];
          if (g >= 165 && r >= 115 && b >= 115 && (g - r) >= 18 && (g - b) >= 12) {
            mintHits++;
          }
        }
        if (mintHits >= 4) {
          if (curTop < 0) {
            curTop = y;
            curBot = y;
            curScore = mintHits;
          } else if (y - curBot <= 2 && (y - curTop) <= maxRimSpan) {
            curBot = y;
            curScore += mintHits;
          } else {
            if (curScore > bestScore) {
              rimTopY = curTop;
              rimBotY = curBot;
              bestScore = curScore;
            }
            curTop = y;
            curBot = y;
            curScore = mintHits;
          }
        } else if (curTop >= 0 && y - curBot > 2) {
          if (curScore > bestScore) {
            rimTopY = curTop;
            rimBotY = curBot;
            bestScore = curScore;
          }
          curTop = -1;
          curBot = -1;
          curScore = 0;
        }
      }
      if (curTop >= 0 && curScore > bestScore) {
        rimTopY = curTop;
        rimBotY = curBot;
      }

      // Optionally recolor dark neutral holster shell below the mint collar
      if (colorKey && colorKey !== 'black' && HOLSTER_COLORS[colorKey] && rimBotY >= 0) {
        const [tr, tg, tb] = hexToRgb(HOLSTER_COLORS[colorKey].hex);
        for (let y = Math.max(0, rimBotY - 1); y < ch; y++) {
          for (let x = 0; x < cw; x++) {
            const idx = y * cw + x;
            if (cleared[idx]) continue;
            const p = idx * 4;
            const r = d[p], g = d[p + 1], b = d[p + 2];
            const mx = Math.max(r, g, b);
            const mn = Math.min(r, g, b);
            if (r < 105 && g < 105 && b < 105 && (mx - mn) <= 22) {
              const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 68;
              const factor = Math.max(0.45, Math.min(1.55, lum));
              d[p] = Math.min(255, Math.round(tr * factor));
              d[p + 1] = Math.min(255, Math.round(tg * factor));
              d[p + 2] = Math.min(255, Math.round(tb * factor));
            }
          }
        }
      }

      octx.putImageData(imgData, 0, 0);

      let minX = cw, minY = ch, maxX = -1, maxY = -1;
      for (let y = 0; y < ch; y++) {
        for (let x = 0; x < cw; x++) {
          if (d[(y * cw + x) * 4 + 3] > 24) {
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (maxX < minX || maxY < minY) return { failed: true };

      if (rimTopY < 0) {
        rimTopY = Math.round(minY + (maxY - minY) * 0.42);
        rimBotY = Math.min(maxY, rimTopY + 8);
      }
      const bStart = Math.min(maxY, rimBotY + 2);
      const bEnd = Math.min(maxY, rimBotY + Math.max(6, Math.round((maxY - rimBotY) * 0.78)));
      let bodyMinX = cw, bodyMaxX = -1;
      for (let y = bStart; y <= bEnd; y++) {
        for (let x = 0; x < cw; x++) {
          if (d[(y * cw + x) * 4 + 3] > 120) {
            if (x < bodyMinX) bodyMinX = x;
            if (x > bodyMaxX) bodyMaxX = x;
          }
        }
      }
      if (bodyMaxX < bodyMinX) {
        bodyMinX = minX;
        bodyMaxX = maxX;
      }

      const bodyW = Math.max(1, bodyMaxX - bodyMinX + 1);
      const bodyH = Math.max(1, maxY - rimBotY + 1);
      const fx0 = crop.frontX0 != null ? crop.frontX0 : 0.08;
      const fx1 = crop.frontX1 != null ? crop.frontX1 : 0.92;
      const fy0 = crop.frontY0 != null ? crop.frontY0 : 0.08;
      const fy1 = crop.frontY1 != null ? crop.frontY1 : 0.85;
      const frontSx = bodyMinX + Math.round(bodyW * fx0);
      const frontSy = rimBotY + Math.round(bodyH * fy0);
      const frontSw = Math.max(1, Math.round(bodyW * (fx1 - fx0)));
      const frontSh = Math.max(1, Math.round(bodyH * (fy1 - fy0)));

      return {
        canvas: off,
        sx: minX,
        sy: minY,
        sw: maxX - minX + 1,
        sh: maxY - minY + 1,
        rimTopY,
        rimBotY,
        bodyMinX,
        bodyMaxX,
        bodyCenterX: (bodyMinX + bodyMaxX) * 0.5,
        bodyW,
        bodyH,
        frontSx,
        frontSy,
        frontSw,
        frontSh,
        toolH: Math.max(0, rimTopY - minY)
      };
    } catch (e) {
      return { failed: true };
    }
  }

  function getHolsterCutout(item) {
    if (!item || !window.ULAW_SHOW_IMAGES) return null;
    const src = resolveRigHolsterImage(item);
    if (!src) return null;
    const crop = getCutoutCropForItem(item, src);
    if (!crop) return null;
    const colorKey = item.color || 'black';
    const cacheKey = `${src}|${crop.key}|${colorKey}`;
    if (__rigCutouts[cacheKey]) {
      return __rigCutouts[cacheKey].failed ? null : __rigCutouts[cacheKey];
    }

    let entry = __rigSrcImgs[src];
    if (!entry) {
      const img = new Image();
      try {
        if (new URL(src, window.location.href).origin !== window.location.origin) {
          img.crossOrigin = 'anonymous';
        }
      } catch (_) {}
      entry = { img, loaded: false, failed: false, retries: 0, pendingKeys: [] };
      __rigSrcImgs[src] = entry;
      img.onload = () => {
        entry.loaded = true;
        entry.pendingKeys.forEach(pk => {
          __rigCutouts[pk.cacheKey] = buildCutoutFromImage(img, pk.crop, pk.colorKey);
        });
        entry.pendingKeys = [];
        requestRender();
      };
      img.onerror = () => {
        if (entry.retries < 2) {
          entry.retries += 1;
          const sep = src.includes('?') ? '&' : '?';
          setTimeout(() => {
            img.src = `${src}${sep}retry=${entry.retries}`;
          }, 350);
          return;
        }
        entry.failed = true;
        entry.pendingKeys.forEach(pk => {
          __rigCutouts[pk.cacheKey] = { failed: true };
        });
        entry.pendingKeys = [];
      };
      img.src = src;
    }

    if (entry.failed) {
      __rigCutouts[cacheKey] = { failed: true };
      return null;
    }
    if (!entry.loaded) {
      if (!entry.pendingKeys.some(pk => pk.cacheKey === cacheKey)) {
        entry.pendingKeys.push({ cacheKey, crop, colorKey });
      }
      return null;
    }
    const built = buildCutoutFromImage(entry.img, crop, colorKey);
    __rigCutouts[cacheKey] = built;
    return built.failed ? null : built;
  }

  function buildSculptedHolster3D(faces, f, dims, colorObj, opts) {
    const isGhost = !!(opts && opts.ghost);
    const isSelected = !!(opts && opts.selected);
    const ghostValid = !!(opts && opts.valid);
    const ghostCol = ghostValid ? '#16A34A' : '#DC2626';
    const housingCol = isGhost ? ghostCol : colorObj.hex;
    const rimCol = isGhost ? ghostCol : '#8FE2A6';
    const innerCol = isGhost ? (ghostValid ? '#15803D' : '#991B1B') : colorObj.inner;
    const alpha = isGhost ? 0.58 : 1;
    const mountedUid = isGhost ? null : (opts && opts.mountedUid != null ? opts.mountedUid : null);

    const w = dims.w;
    const d = dims.d;
    const yBot = dims.yBot;
    const yRim = dims.yRim;
    const ch = dims.ch;
    const wall = dims.wall || 0.036;
    const zBack = 0.004;

    function makeChamferRing(rw, rd, rch, y, zb) {
      const hx = rw * 0.5;
      const zf = zb + rd;
      const c = Math.max(0.005, Math.min(rch, hx * 0.45, rd * 0.45));
      return [
        localToWorld(f, -hx + c, y, zf), // 0 front-left
        localToWorld(f, hx - c, y, zf),  // 1 front-right
        localToWorld(f, hx, y, zf - c),  // 2 right-front
        localToWorld(f, hx, y, zb + c),  // 3 right-back
        localToWorld(f, hx - c, y, zb),  // 4 back-right
        localToWorld(f, -hx + c, y, zb), // 5 back-left
        localToWorld(f, -hx, y, zb + c), // 6 left-back
        localToWorld(f, -hx, y, zf - c)  // 7 left-front
      ];
    }

    function pushOuterBand(rBot, rTop, col, bandOpts) {
      for (let i = 0; i < 8; i++) {
        const ni = (i + 1) % 8;
        const isChamfer = (i % 2) === 1;
        faces.push({
          verts: [rBot[i], rBot[ni], rTop[ni], rTop[i]],
          color: col,
          alpha,
          gloss: (bandOpts && bandOpts.gloss != null) ? bandOpts.gloss : isChamfer,
          ambient: bandOpts && bandOpts.ambient,
          stroke: (bandOpts && bandOpts.stroke !== undefined)
            ? bandOpts.stroke
            : (isGhost ? null : 'rgba(255,255,255,0.035)'),
          strokeWidth: (bandOpts && bandOpts.strokeWidth) || 0.5,
          mountedUid
        });
      }
    }

    // 6 vertical profile stations (back wall stays flush against belt at zBack = 0.004)
    const y0 = yBot;
    const y1 = yBot + 0.055;
    const y2 = yRim - 0.132;
    const y15 = (y1 + y2) * 0.5;
    const y3 = yRim - 0.060;
    const y4 = yRim;

    const s0 = makeChamferRing(w * 0.86, d * 0.84, ch * 0.75, y0, zBack + 0.014);
    const s1 = makeChamferRing(w, d, ch, y1, zBack);
    const s15 = makeChamferRing(w, d, ch, y15, zBack);
    const s2 = makeChamferRing(w, d, ch, y2, zBack);
    const s3 = makeChamferRing(w + 0.026, d + 0.022, ch * 1.06, y3, zBack);
    const s4 = makeChamferRing(w + 0.028, d + 0.024, ch * 1.06, y4, zBack);

    const collarStroke = isSelected ? '#F59E0B' : (isGhost ? (ghostValid ? '#4ADE80' : '#FCA5A5') : 'rgba(0,0,0,0.12)');
    const collarStrokeW = isSelected ? 1.8 : 0.45;

    // Exterior shell bands: tapered foot, subdivided main body, flared shoulder, mint collar
    pushOuterBand(s0, s1, housingCol, { ambient: 0.30 });
    pushOuterBand(s1, s15, housingCol);
    pushOuterBand(s15, s2, housingCol);
    pushOuterBand(s2, s3, housingCol);
    pushOuterBand(s3, s4, rimCol, { gloss: true, stroke: collarStroke, strokeWidth: collarStrokeW });

    // Hollow 3D top rim & full-depth recessed interior cavity down to yBot + 0.08
    const inW = Math.max(0.08, (w + 0.028) - wall * 2);
    const inD = Math.max(0.06, (d + 0.024) - wall * 2);
    const inCh = Math.max(0.015, ch * 0.65);
    const inZb = zBack + wall;
    const yFloor = yBot + 0.08;
    const rInTop = makeChamferRing(inW, inD, inCh, yRim, inZb);
    const rInMid = makeChamferRing(inW, inD, inCh, yRim - 0.068, inZb);
    const rInLow = makeChamferRing(inW, inD, inCh, Math.max(yFloor + 0.05, y15), inZb);
    const rInDeep = makeChamferRing(inW, inD, inCh, yFloor, inZb);

    for (let i = 0; i < 8; i++) {
      const ni = (i + 1) % 8;
      // Top lip ring (normal +Y upward)
      faces.push({
        verts: [s4[i], s4[ni], rInTop[ni], rInTop[i]],
        color: rimCol,
        alpha,
        gloss: true,
        zBias: 0,
        stroke: isSelected ? '#F59E0B' : null,
        strokeWidth: isSelected ? 1.5 : 0.4,
        mountedUid
      });
      // Inner mint throat walls (inward normal, behind outer shell & in-channel tool)
      faces.push({
        verts: [rInTop[ni], rInTop[i], rInMid[i], rInMid[ni]],
        color: rimCol,
        alpha,
        ambient: 0.28,
        zBias: 0.014,
        stroke: null,
        mountedUid
      });
      // Inner dark cavity upper walls (inward normal)
      faces.push({
        verts: [rInMid[ni], rInMid[i], rInLow[i], rInLow[ni]],
        color: innerCol,
        alpha,
        ambient: 0.22,
        zBias: 0.018,
        stroke: null,
        mountedUid
      });
      // Inner dark cavity lower walls down to channel floor (inward normal)
      faces.push({
        verts: [rInLow[ni], rInLow[i], rInDeep[i], rInDeep[ni]],
        color: innerCol,
        alpha,
        ambient: 0.18,
        zBias: 0.018,
        stroke: null,
        mountedUid
      });
    }

    // Recessed pocket floor cap (3-quad exact 8-gon tiling, upward normal +Y)
    faces.push({ verts: [rInDeep[0], rInDeep[1], rInDeep[2], rInDeep[7]], color: innerCol, alpha, ambient: 0.14, zBias: 0.026, stroke: null, mountedUid });
    faces.push({ verts: [rInDeep[2], rInDeep[3], rInDeep[6], rInDeep[7]], color: innerCol, alpha, ambient: 0.14, zBias: 0.026, stroke: null, mountedUid });
    faces.push({ verts: [rInDeep[3], rInDeep[4], rInDeep[5], rInDeep[6]], color: innerCol, alpha, ambient: 0.14, zBias: 0.026, stroke: null, mountedUid });
    // Watertight bottom cap (3-quad exact 8-gon tiling, downward normal -Y)
    faces.push({ verts: [s0[7], s0[2], s0[1], s0[0]], color: innerCol, alpha, ambient: 0.18, zBias: 0, stroke: null, mountedUid });
    faces.push({ verts: [s0[7], s0[6], s0[3], s0[2]], color: innerCol, alpha, ambient: 0.18, zBias: 0, stroke: null, mountedUid });
    faces.push({ verts: [s0[6], s0[5], s0[4], s0[3]], color: innerCol, alpha, ambient: 0.18, zBias: 0, stroke: null, mountedUid });

    // Clamped belt contact shadow (never extends into mid-air above/below belt)
    if (!isGhost) {
      const shHw = w * 0.56;
      const shBot = dims.isBelt ? Math.max(-0.215, yBot) : (yBot - 0.025);
      const shTop = dims.isBelt ? Math.min(0.215, yRim) : (yRim + 0.015);
      if (shTop > shBot + 0.01) {
        faces.push({
          verts: [
            localToWorld(f, -shHw, shBot, 0.0025),
            localToWorld(f, shHw, shBot, 0.0025),
            localToWorld(f, shHw, shTop, 0.0025),
            localToWorld(f, -shHw, shTop, 0.0025)
          ],
          color: '#000000',
          alpha: 0.24,
          stroke: null
        });
      }
    }

    // Rear MOLLE spine + twin vertical retention straps + upper/lower belt hook tabs
    const hwCol = isGhost ? ghostCol : '#14171D';
    const strapW = Math.max(0.052, w * 0.19);
    const strapH = Math.max(0.18, (yRim - yBot) - 0.07);
    const strapY = (yBot + yRim) * 0.5;
    pushBox(faces, f, 0, strapY, 0.0055, w * 0.62, strapH * 0.90, 0.008, hwCol, { alpha, stroke: null, mountedUid });
    pushBox(faces, f, -w * 0.25, strapY, 0.007, strapW, strapH, 0.012, hwCol, { alpha, stroke: null, mountedUid });
    pushBox(faces, f, w * 0.25, strapY, 0.007, strapW, strapH, 0.012, hwCol, { alpha, stroke: null, mountedUid });
    if (dims.isBelt) {
      pushBox(faces, f, 0, 0.12, 0.006, w * 0.72, 0.042, 0.016, hwCol, { alpha, stroke: null, mountedUid });
      pushBox(faces, f, 0, -0.12, 0.006, w * 0.72, 0.042, 0.016, hwCol, { alpha, stroke: null, mountedUid });
    }

    return {
      frontFace: {
        y1,
        y2,
        hwFlat: Math.max(0.04, w * 0.5 - ch),
        fz: zBack + d + 0.004
      },
      zCenter: zBack + d * 0.50,
      yFloor: yBot + 0.09,
      inW,
      inD
    };
  }

  function buildHolsterMesh(faces, mounted, frame, opts) {
    const colorObj = HOLSTER_COLORS[mounted.color] || HOLSTER_COLORS.black;
    const isGhost = !!(opts && opts.ghost);
    const isSelected = !!(opts && opts.selected);
    const ghostValid = opts && opts.valid;
    const bodyCol = isGhost ? (ghostValid ? '#16A34A' : '#DC2626') : colorObj.hex;
    const innerCol = isGhost ? (ghostValid ? '#15803D' : '#991B1B') : colorObj.inner;
    const rimCol = isGhost ? bodyCol : '#8FE2A6';
    const strokeCol = isSelected ? '#F59E0B' : (isGhost ? (ghostValid ? '#4ADE80' : '#FCA5A5') : 'rgba(255,255,255,0.08)');
    const strokeW = isSelected ? 1.8 : 0.6;
    const alpha = isGhost ? 0.56 : 1;

    const w = mounted.cols >= 2 ? (mounted.shape === 'tape' ? 0.60 : (mounted.shape === 'hammer' ? 0.48 : 0.56)) : (mounted.widthMm === 45 ? 0.46 : 0.31);
    const h = mounted.clampOnly ? 0.44 : (mounted.shape === 'tape' ? 0.45 : (mounted.shape === 'hammer' ? 0.42 : 0.58));
    const d = mounted.clampOnly ? 0.24 : (mounted.shape === 'tape' ? 0.36 : (mounted.shape === 'hammer' ? 0.30 : 0.27));
    const yOff = mounted.clampOnly ? 0 : -0.02;

    const meta = {
      alpha,
      stroke: strokeCol,
      strokeWidth: strokeW,
      mountedUid: isGhost ? null : mounted.uid
    };

    // Clamped belt contact shadow behind clamp/fallback holster
    if (!isGhost) {
      const shHw = w * 0.56;
      const shBot = state.platform === 'belt' ? Math.max(-0.215, yOff - h * 0.5) : (yOff - h * 0.5 - 0.02);
      const shTop = state.platform === 'belt' ? Math.min(0.215, yOff + h * 0.5) : (yOff + h * 0.5 + 0.02);
      if (shTop > shBot + 0.01) {
        faces.push({
          verts: [
            localToWorld(frame, -shHw, shBot, 0.0025),
            localToWorld(frame, shHw, shBot, 0.0025),
            localToWorld(frame, shHw, shTop, 0.0025),
            localToWorld(frame, -shHw, shTop, 0.0025)
          ],
          color: '#000000',
          alpha: 0.24,
          stroke: null
        });
      }
    }

    // Outer channel or wave-spring clamp body flush at zBack = 0.004
    pushBox(faces, frame, 0, yOff, 0.004 + d * 0.5, w, h, d, bodyCol, {
      ...meta,
      topColor: isGhost ? bodyCol : innerCol
    });

    if (mounted.clampOnly) {
      [-0.12, 0, 0.12].forEach(ry => {
        pushBox(faces, frame, 0, yOff + ry, 0.004 + d + 0.012, w * 0.92, 0.045, 0.030, isGhost ? bodyCol : rimCol, meta);
      });
    } else {
      pushBox(faces, frame, 0, yOff + h * 0.5 - 0.02, 0.004 + d * 0.5, w + 0.028, 0.055, d + 0.024, rimCol, {
        ...meta,
        topColor: innerCol
      });
      pushBox(faces, frame, 0, yOff - h * 0.26, 0.004 + d + 0.010, w * 0.78, 0.055, 0.020, isGhost ? bodyCol : colorObj.accent, meta);
    }

    // Back MOLLE snap clip plate
    pushBox(faces, frame, 0, yOff + 0.01, 0.009, w * 0.68, h * 0.85, 0.016, isGhost ? bodyCol : '#14171D', meta);

    // Full-length 3D tool seated all the way down inside clamp / fallback body
    buildDetailedTool3D(
      faces,
      frame,
      mounted,
      {
        yFloor: yOff - h * 0.5 + 0.04,
        yRim: yOff + h * 0.5,
        zCenter: 0.004 + d * 0.5,
        inW: w - 0.05,
        inD: d - 0.05
      },
      { ghost: isGhost, valid: ghostValid, mountedUid: meta.mountedUid }
    );
  }

  // --------------------------------------------------------------------------
  // RENDER LOOP
  // --------------------------------------------------------------------------
  function renderFrame() {
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    const cw = Math.max(100, Math.round(rect.width));
    const ch = Math.max(100, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
    }

    // Smooth camera damping
    const dyaw = state.cam.targetYaw - state.cam.yaw;
    const dpitch = state.cam.targetPitch - state.cam.pitch;
    const ddist = state.cam.targetDist - state.cam.dist;
    const moving = Math.abs(dyaw) > 0.001 || Math.abs(dpitch) > 0.001 || Math.abs(ddist) > 0.001;
    state.cam.yaw += dyaw * 0.16;
    state.cam.pitch += dpitch * 0.16;
    state.cam.dist += ddist * 0.16;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Studio background gradient
    const bg = ctx.createRadialGradient(cw * 0.5, ch * 0.44, 24, cw * 0.5, ch * 0.5, Math.max(cw, ch) * 0.72);
    bg.addColorStop(0, '#FFFFFF');
    bg.addColorStop(0.55, '#F2F0EC');
    bg.addColorStop(1, '#E3E0DA');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, cw, ch);

    const dropActive = isDropLegActive();
    const cx = cw * 0.5;
    const cy = ch * (state.platform === 'carrier' ? 0.54 : (dropActive ? 0.50 : 0.55));
    const focal = Math.min(cw, ch) * (state.platform === 'carrier' ? 1.04 : (dropActive ? 0.98 : 1.24));
    const targetY = state.platform === 'carrier' ? 0.14 : (dropActive ? -0.50 : 0.08);

    const camPos = [
      state.cam.dist * Math.cos(state.cam.pitch) * Math.sin(state.cam.yaw),
      targetY + state.cam.dist * Math.sin(state.cam.pitch),
      state.cam.dist * Math.cos(state.cam.pitch) * Math.cos(state.cam.yaw)
    ];
    const fwd = norm(sub([0, targetY, 0], camPos));
    const right = norm(cross(fwd, [0, 1, 0]));
    const up = cross(right, fwd);

    function project(p) {
      const d = sub(p, camPos);
      const vx = dot(d, right);
      const vy = dot(d, up);
      const vz = dot(d, fwd);
      if (vz <= 0.15) return null;
      const s = focal / vz;
      return [cx + vx * s, cy - vy * s, vz];
    }

    // Soft studio floor ring & elliptical contact shadow
    const shadowY = state.platform === 'carrier' ? -1.04 : (dropActive ? -1.84 : -0.64);
    const shadowCenter = project([0, shadowY, 0]);
    if (shadowCenter) {
      const sScale = focal / shadowCenter[2];
      ctx.save();
      const sRadX = (state.platform === 'carrier' ? 1.3 : 1.92) * sScale;
      const sRadY = sRadX * Math.max(0.18, Math.abs(Math.sin(state.cam.pitch)) * 0.92 + 0.14);
      const sg = ctx.createRadialGradient(shadowCenter[0], shadowCenter[1], sRadX * 0.12, shadowCenter[0], shadowCenter[1], sRadX);
      sg.addColorStop(0, 'rgba(20, 24, 30, 0.22)');
      sg.addColorStop(0.65, 'rgba(20, 24, 30, 0.07)');
      sg.addColorStop(1, 'rgba(20, 24, 30, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.ellipse(shadowCenter[0], shadowCenter[1], sRadX, sRadY, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(30, 43, 64, 0.11)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(shadowCenter[0], shadowCenter[1], sRadX * 1.12, sRadY * 1.12, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const faces = [];
    const rigColorObj = RIG_COLORS[state.rigColor] || RIG_COLORS.black;

    if (state.platform === 'belt') {
      if (state.beltStyle === 'kore') {
        const koreTex = getKoreBeltTextures(state.rigColor);
        buildKoreBeltGeometry(faces, rigColorObj, koreTex);
        if (hasDropLegSide('right')) buildDropLegGeometry(faces, 1, rigColorObj, koreTex);
        if (hasDropLegSide('left')) buildDropLegGeometry(faces, -1, rigColorObj, koreTex);
      } else {
        const condorTex = getCondorBeltTextures(state.rigColor);
        buildBeltGeometry(faces, rigColorObj, condorTex);
        if (hasDropLegSide('right')) buildDropLegGeometry(faces, 1, rigColorObj, condorTex);
        if (hasDropLegSide('left')) buildDropLegGeometry(faces, -1, rigColorObj, condorTex);
      }
    } else {
      const carrierTex = getCondorCarrierTextures(state.rigColor);
      buildPlateCarrierGeometry(faces, rigColorObj, carrierTex);
    }

    // Collect projected MOLLE slot anchors (used for snapping + slot indicator dots)
    const plat = BASE_PLATFORMS[state.platform];
    const activeZones = getActiveZones(state.platform);
    slotScreenPts = [];
    for (let z = 0; z < activeZones.length; z++) {
      const zone = activeZones[z];
      for (let c = zone.startCol; c < zone.startCol + zone.count; c++) {
        const f = getSlotFrame(state.platform, c, 1);
        if (!f) continue;
        const viewDir = norm(sub(camPos, f.o));
        const facing = dot(f.n, viewDir);
        const sp = project(add(f.o, mul(f.n, 0.025)));
        if (sp) {
          slotScreenPts.push({ col: c, zoneId: f.zone.id, x: sp[0], y: sp[1], z: sp[2], facing, frame: f });
        }
      }
    }

    // Subtle slot guide ticks while dragging or when platform is empty
    const showGuides = !!state.drag || state.mounted[state.platform].length === 0;
    if (showGuides) {
      slotScreenPts.forEach(pt => {
        if (pt.facing < 0.08) return;
        const isSnapTarget = state.drag && state.drag.snapSlot &&
          pt.col >= state.drag.snapSlot.startCol &&
          pt.col < state.drag.snapSlot.startCol + state.drag.item.cols;
        ctx.save();
        ctx.fillStyle = isSnapTarget
          ? (state.drag.valid ? 'rgba(22, 163, 74, 0.92)' : 'rgba(220, 38, 38, 0.92)')
          : 'rgba(30, 43, 64, 0.36)';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, isSnapTarget ? 4.8 : 3.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    }

    // Mounted holsters (Belt-Locked 3D Composite Holsters)
    const mountedList = state.mounted[state.platform];
    const spriteEntries = [];
    function queueHolsterRender(item, f, opts) {
      if (!item.clampOnly) {
        const cutout = getHolsterCutout(item);
        const colorObj = HOLSTER_COLORS[item.color] || HOLSTER_COLORS.black;
        const isGhost = !!(opts && opts.ghost);
        const isSelected = !!(opts && opts.selected);
        const ghostValid = !!(opts && opts.valid);
        const mountedUid = isGhost ? null : item.uid;

        const w = item.shape === 'tape' ? 0.60 : (item.shape === 'hammer' ? 0.48 : (item.widthMm === 45 ? 0.46 : (item.cols >= 2 ? 0.56 : 0.31)));
        const d = item.shape === 'tape' ? 0.36 : (item.shape === 'hammer' ? 0.30 : (item.cols >= 2 ? 0.28 : 0.27));
        const yRim = item.shape === 'tape' ? 0.24 : (item.shape === 'hammer' ? 0.23 : 0.27);
        const isTall = item.shape === 'marker' || item.shape === 'level' || item.shape === 'scissors';
        const bodyWorldH = item.shape === 'tape' ? 0.45 : (item.shape === 'hammer' ? 0.42 : (isTall ? 0.66 : 0.58));
        const yBot = yRim - bodyWorldH;
        const ch = Math.max(0.032, Math.min(0.052, Math.min(w, d) * 0.16));

        const built = buildSculptedHolster3D(
          faces,
          f,
          { w, d, yBot, yRim, ch, wall: 0.036, isBelt: state.platform === 'belt' },
          colorObj,
          { ghost: isGhost, selected: isSelected, valid: ghostValid, mountedUid }
        );

        const viewDir = norm(sub(camPos, f.o));
        const facing = dot(f.n, viewDir);

        // Optional embossed ULAW logo panel mapped strictly onto the flat front chamfered face
        if (cutout && facing > 0.12 && !isGhost) {
          const ff = built.frontFace;
          const hwPhoto = Math.max(0.03, ff.hwFlat - 0.004);
          const pTL = project(localToWorld(f, -hwPhoto, ff.y2 - 0.006, ff.fz));
          const pTR = project(localToWorld(f, hwPhoto, ff.y2 - 0.006, ff.fz));
          const pBR = project(localToWorld(f, hwPhoto, ff.y1 + 0.006, ff.fz));
          const pBL = project(localToWorld(f, -hwPhoto, ff.y1 + 0.006, ff.fz));
          if (pTL && pTR && pBR && pBL) {
            const diffKey = Math.max(0, dot(f.n, LIGHT_KEY));
            const diffFill = Math.max(0, dot(f.n, LIGHT_FILL));
            const shadeAlpha = Math.max(0, Math.min(0.28, 0.94 - (0.62 + diffKey * 0.30 + diffFill * 0.14)));
            spriteEntries.push({
              kind: 'holsterPhoto',
              z: (pTL[2] + pTR[2] + pBR[2] + pBL[2]) * 0.25 - 0.005,
              canvas: cutout.canvas,
              sx: cutout.frontSx,
              sy: cutout.frontSy,
              sw: cutout.frontSw,
              sh: cutout.frontSh,
              pts: [pTL, pTR, pBR, pBL],
              shadeAlpha,
              expandPx: 0.15,
              alpha: 1,
              selected: false,
              ghost: false,
              valid: false,
              mountedUid,
              isBody: true
            });
          }
        }

        // Full-length sculpted 3D tool extending all the way down inside the hollow channel
        buildDetailedTool3D(
          faces,
          f,
          item,
          { yFloor: built.yFloor, yRim, zCenter: built.zCenter, inW: built.inW, inD: built.inD },
          { ghost: isGhost, valid: ghostValid, mountedUid }
        );
        return;
      }
      buildHolsterMesh(faces, item, f, opts);
    }

    mountedList.forEach(m => {
      if (state.drag && state.drag.source === 'mounted' && state.drag.mountedUid === m.uid) {
        return; // Render dragged holster as ghost at snap target instead
      }
      const f = getSlotFrame(state.platform, m.startCol, m.cols);
      if (!f) return;
      queueHolsterRender(m, f, { selected: state.selectedUid === m.uid });
    });

    // Live 3D snap ghost while dragging
    if (state.drag && state.drag.snapSlot) {
      const gf = getSlotFrame(state.platform, state.drag.snapSlot.startCol, state.drag.item.cols);
      if (gf) {
        queueHolsterRender(state.drag.item, gf, { ghost: true, valid: state.drag.valid });
      }
    }

    // Project faces & sort back-to-front (painter's algorithm)
    const drawList = spriteEntries.slice();
    hitPolys = [];
    for (let i = 0; i < faces.length; i++) {
      const face = faces[i];
      const v0 = face.verts[0];
      const v1 = face.verts[1];
      const v2 = face.verts[2];
      const v3p = face.verts[3];
      const center = [
        (v0[0] + v1[0] + v2[0] + v3p[0]) * 0.25,
        (v0[1] + v1[1] + v2[1] + v3p[1]) * 0.25,
        (v0[2] + v1[2] + v2[2] + v3p[2]) * 0.25
      ];
      const normal = norm(cross(sub(v1, v0), sub(v2, v0)));
      const viewVec = sub(camPos, center);
      if (!face.doubleSided && dot(normal, viewVec) <= 0) continue;

      const pts = [];
      let zSum = 0;
      let ok = true;
      for (let k = 0; k < face.verts.length; k++) {
        const pr = project(face.verts[k]);
        if (!pr) { ok = false; break; }
        pts.push([pr[0], pr[1]]);
        zSum += pr[2];
      }
      if (!ok) continue;

      const zAvg = (zSum / pts.length) + (face.zBias || 0);
      if (face.tex) {
        const nView = dot(normal, norm(viewVec)) < 0 ? mul(normal, -1) : normal;
        const diffKey = Math.max(0, dot(nView, LIGHT_KEY));
        const diffFill = Math.max(0, dot(nView, LIGHT_FILL));
        const lightVal = 0.56 + diffKey * 0.36 + diffFill * 0.16;
        let shadeAlpha = 0;
        if (!face.tex.hasAlpha) {
          shadeAlpha = Math.max(0, Math.min(0.42, 1 - lightVal));
          if (face.tex.isInner) shadeAlpha = Math.min(0.48, shadeAlpha + 0.10);
        }
        drawList.push({
          kind: 'texface',
          pts,
          z: zAvg,
          tex: face.tex,
          baseColor: face.color,
          expandPx: face.expandPx || 1.0,
          shadeAlpha,
          alpha: face.alpha,
          mountedUid: face.mountedUid
        });
      } else {
        drawList.push({
          kind: 'face',
          pts,
          z: zAvg,
          fill: shadeColor(face.color, normal, camPos, center, face),
          alpha: face.alpha,
          stroke: face.stroke,
          strokeWidth: face.strokeWidth,
          mountedUid: face.mountedUid
        });
      }
    }

    drawList.sort((a, b) => b.z - a.z);

    for (let i = 0; i < drawList.length; i++) {
      const df = drawList[i];
      if (df.kind === 'texface') {
        ctx.save();
        if (df.alpha < 1) ctx.globalAlpha = df.alpha;
        if (!df.tex.hasAlpha && df.baseColor) {
          ctx.beginPath();
          ctx.moveTo(df.pts[0][0], df.pts[0][1]);
          ctx.lineTo(df.pts[1][0], df.pts[1][1]);
          ctx.lineTo(df.pts[2][0], df.pts[2][1]);
          ctx.lineTo(df.pts[3][0], df.pts[3][1]);
          ctx.closePath();
          ctx.fillStyle = df.baseColor;
          ctx.fill();
          ctx.strokeStyle = df.baseColor;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
        // verts are [BL, BR, TR, TL] -> drawTexturedQuad wants (TL, TR, BR, BL)
        drawTexturedQuad(
          ctx, df.tex.img,
          df.tex.sx, df.tex.sy, df.tex.sw, df.tex.sh,
          df.pts[3], df.pts[2], df.pts[1], df.pts[0],
          df.expandPx
        );
        if (!df.tex.hasAlpha && df.shadeAlpha > 0.01) {
          ctx.beginPath();
          ctx.moveTo(df.pts[0][0], df.pts[0][1]);
          ctx.lineTo(df.pts[1][0], df.pts[1][1]);
          ctx.lineTo(df.pts[2][0], df.pts[2][1]);
          ctx.lineTo(df.pts[3][0], df.pts[3][1]);
          ctx.closePath();
          ctx.fillStyle = `rgba(0,0,0,${df.shadeAlpha.toFixed(3)})`;
          ctx.fill();
        }
        ctx.restore();
        if (df.mountedUid != null) {
          hitPolys.push({ uid: df.mountedUid, pts: df.pts, z: df.z });
        }
        continue;
      }

      if (df.kind === 'holsterPhoto') {
        const [pTL, pTR, pBR, pBL] = df.pts;
        ctx.save();
        if (df.alpha < 1) ctx.globalAlpha = df.alpha;
        drawTexturedQuad(ctx, df.canvas, df.sx, df.sy, df.sw, df.sh, pTL, pTR, pBR, pBL, df.expandPx);
        if (df.isBody && (df.shadeAlpha > 0.01 || df.ghost || df.selected)) {
          ctx.beginPath();
          ctx.moveTo(pTL[0], pTL[1]);
          ctx.lineTo(pTR[0], pTR[1]);
          ctx.lineTo(pBR[0], pBR[1]);
          ctx.lineTo(pBL[0], pBL[1]);
          ctx.closePath();
          if (df.ghost) {
            ctx.fillStyle = df.valid ? 'rgba(22, 163, 74, 0.28)' : 'rgba(220, 38, 38, 0.28)';
            ctx.fill();
            ctx.strokeStyle = df.valid ? '#16A34A' : '#DC2626';
            ctx.lineWidth = 2;
            ctx.stroke();
          } else {
            if (df.shadeAlpha > 0.01) {
              ctx.fillStyle = `rgba(0,0,0,${df.shadeAlpha.toFixed(3)})`;
              ctx.fill();
            }
            if (df.selected) {
              ctx.strokeStyle = '#F59E0B';
              ctx.lineWidth = 2;
              ctx.stroke();
            }
          }
        }
        ctx.restore();
        if (df.mountedUid != null) {
          hitPolys.push({
            uid: df.mountedUid,
            pts: [[pTL[0], pTL[1]], [pTR[0], pTR[1]], [pBR[0], pBR[1]], [pBL[0], pBL[1]]],
            z: df.z
          });
        }
        continue;
      }

      ctx.save();
      if (df.alpha < 1) ctx.globalAlpha = df.alpha;
      ctx.beginPath();
      ctx.moveTo(df.pts[0][0], df.pts[0][1]);
      for (let k = 1; k < df.pts.length; k++) {
        ctx.lineTo(df.pts[k][0], df.pts[k][1]);
      }
      ctx.closePath();
      ctx.fillStyle = df.fill;
      ctx.fill();
      if (df.stroke) {
        ctx.strokeStyle = df.stroke;
        ctx.lineWidth = df.strokeWidth || 0.7;
        ctx.stroke();
      }
      ctx.restore();

      if (df.mountedUid != null) {
        hitPolys.push({ uid: df.mountedUid, pts: df.pts, z: df.z });
      }
    }

    // Subtle platform caption top-left on canvas (compact on mobile so it never clips)
    const isCompactCaption = cw < 440;
    const dropLabel = dropActive
      ? (isCompactCaption
        ? (state.dropLeg === 'both' ? ' + LEGS' : ' + LEG')
        : (state.dropLeg === 'both' ? ' + DUAL DROP LEGS' : (state.dropLeg === 'right' ? ' + RIGHT DROP LEG' : ' + LEFT DROP LEG')))
      : '';
    const platCaption = state.platform === 'belt'
      ? (state.beltStyle === 'kore'
        ? (isCompactCaption ? 'KORE MICRO MOLLE' : 'KORE MICRO MOLLE BATTLE BELT')
        : (isCompactCaption ? 'CONDOR VECTOR BELT' : plat.shortName.toUpperCase()))
      : plat.shortName.toUpperCase();
    ctx.save();
    ctx.fillStyle = 'rgba(30, 43, 64, 0.62)';
    ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(
      `${platCaption}${dropLabel} · ${mountedList.length}${isCompactCaption ? '' : ' MOUNTED'} · ${Math.round(state.cam.yaw * 180 / Math.PI)}°`,
      16,
      24
    );
    ctx.restore();

    state.dirty = moving;
    if (moving) {
      rafId = requestAnimationFrame(renderFrame);
    } else {
      rafId = null;
    }
  }

  function requestRender() {
    state.dirty = true;
    if (!rafId && document.getElementById('view-rig-builder')?.classList.contains('is-visible')) {
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  // --------------------------------------------------------------------------
  // HIT TESTING & SNAPPING
  // --------------------------------------------------------------------------
  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      const intersect = ((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-6) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function hitTestHolster(localX, localY) {
    // hitPolys was pushed back-to-front, so iterate backwards for frontmost face first
    for (let i = hitPolys.length - 1; i >= 0; i--) {
      if (pointInPoly(localX, localY, hitPolys[i].pts)) {
        return hitPolys[i].uid;
      }
    }
    return null;
  }

  function findNearestSnapSlot(localX, localY, cols, ignoreUid) {
    let bestValid = null;
    let bestValidDist = 220; // px snap radius
    let bestAny = null;
    let bestAnyDist = 220;
    for (let i = 0; i < slotScreenPts.length; i++) {
      const pt = slotScreenPts[i];
      if (pt.facing < -0.15) continue;
      const dist = Math.hypot(localX - pt.x, localY - pt.y);
      if (dist >= bestAnyDist && dist >= bestValidDist) continue;
      const zone = getZoneForCol(state.platform, pt.col);
      let startCol = pt.col;
      if (zone && startCol + cols > zone.startCol + zone.count) {
        startCol = Math.max(zone.startCol, zone.startCol + zone.count - cols);
      }
      const check = validatePlacement(state.platform, startCol, cols, ignoreUid);
      const candidate = { startCol, zone, valid: check.valid, reason: check.reason, dist };
      if (dist < bestAnyDist) {
        bestAnyDist = dist;
        bestAny = candidate;
      }
      if (check.valid && dist < bestValidDist) {
        bestValidDist = dist;
        bestValid = candidate;
      }
    }
    return bestValid || bestAny;
  }

  // --------------------------------------------------------------------------
  // UI RENDERING
  // --------------------------------------------------------------------------
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function syncCameraPresetButtons() {
    document.querySelectorAll('[data-rig-cam]').forEach(btn => {
      btn.classList.toggle('is-active', btn.getAttribute('data-rig-cam') === state.activePreset);
    });
  }

  function renderPlatformControls() {
    document.querySelectorAll('[data-rig-platform]').forEach(btn => {
      const p = btn.getAttribute('data-rig-platform');
      const active = p === state.platform;
      const count = (state.mounted[p] || []).length;
      const baseLabel = p === 'carrier' ? 'Plate Carrier' : 'MOLLE Belt';
      btn.textContent = count > 0 ? `${baseLabel} (${count})` : baseLabel;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    document.querySelectorAll('[data-rig-color]').forEach(btn => {
      const c = btn.getAttribute('data-rig-color');
      const active = c === state.rigColor;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    const showDropLeg = state.platform === 'belt';
    const dropGroup = document.getElementById('db-rig-dropleg-group');
    if (dropGroup) {
      dropGroup.classList.toggle('is-hidden', !showDropLeg);
      dropGroup.setAttribute('aria-hidden', showDropLeg ? 'false' : 'true');
    }
    document.querySelectorAll('[data-rig-dropleg]').forEach(btn => {
      const d = btn.getAttribute('data-rig-dropleg');
      const active = d === state.dropLeg;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.disabled = !showDropLeg;
    });
  }

  function renderCustomToolBox() {
    const box = document.getElementById('db-rig-custom-box');
    const toggle = document.getElementById('db-rig-custom-toggle');
    const nameEl = document.getElementById('db-rig-custom-name');
    const addBtn = document.getElementById('db-rig-custom-add-btn');
    if (box) box.style.display = state.customOpen ? 'flex' : 'none';
    if (toggle) {
      toggle.classList.toggle('is-active', !!state.customOpen);
      toggle.setAttribute('aria-expanded', state.customOpen ? 'true' : 'false');
    }
    if (nameEl && document.activeElement !== nameEl) {
      nameEl.value = state.customName || '';
    }
    document.querySelectorAll('[data-rig-custom-width]').forEach(btn => {
      const w = parseInt(btn.getAttribute('data-rig-custom-width'), 10);
      const active = w === state.customWidthMm;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if (addBtn) {
      addBtn.disabled = !(state.customName || '').trim();
    }
  }

  function openCustomToolBox(prefillName) {
    state.customOpen = true;
    if (prefillName != null && String(prefillName).trim()) {
      state.customName = String(prefillName).trim();
    }
    renderCustomToolBox();
    const nameEl = document.getElementById('db-rig-custom-name');
    if (nameEl) {
      nameEl.value = state.customName;
      nameEl.focus();
      nameEl.setSelectionRange(nameEl.value.length, nameEl.value.length);
    }
  }

  function addCustomToolToRig() {
    const cleanName = String(state.customName || '').trim();
    if (!cleanName) return;
    const widthMm = [30, 45, 60].includes(state.customWidthMm) ? state.customWidthMm : 30;
    const cols = widthMm >= 45 ? 2 : 1;
    const shape = inferToolShape(cleanName, 'custom');
    const customItem = {
      id: `custom-${state.nextCustomId++}`,
      toolId: null,
      name: cleanName,
      fullTitle: cleanName,
      sub: `${widthMm} mm · Added Tool`,
      filter: 'Custom',
      shape,
      widthMm,
      cols,
      price: 15,
      toolColor: '#D99B26',
      family: false,
      brand: 'Tool:',
      mpn: '',
      isCustom: true
    };
    PALETTE_ITEMS.unshift(customItem);
    state.customName = '';
    state.customWidthMm = 30;
    state.customOpen = false;
    if (state.paletteQuery) {
      const q = state.paletteQuery.trim().toLowerCase();
      if (!`${customItem.name} ${customItem.sub} ${customItem.filter}`.toLowerCase().includes(q)) {
        state.paletteQuery = '';
        const searchEl = document.getElementById('db-rig-palette-search');
        if (searchEl) searchEl.value = '';
      }
    }
    renderCustomToolBox();
    renderPaletteList();
    quickAddHolster(customItem);
  }

  function renderPaletteList() {
    const el = document.getElementById('db-rig-palette-list');
    if (!el) return;
    const q = (state.paletteQuery || '').trim().toLowerCase();
    const filtered = PALETTE_ITEMS.filter(item => {
      if (!q) return true;
      return `${item.name} ${item.sub} ${item.filter}`.toLowerCase().includes(q);
    });

    if (!filtered.length) {
      const trimmed = (state.paletteQuery || '').trim();
      el.innerHTML = `
        <div class="db-rig-empty-note">
          <div>No holsters matched "${escapeHtml(trimmed)}".</div>
          <button type="button" class="db-rig-empty-custom-btn" id="db-rig-empty-custom-btn">+ Add "${escapeHtml(trimmed)}"</button>
        </div>
      `;
      el.querySelector('#db-rig-empty-custom-btn')?.addEventListener('click', () => {
        openCustomToolBox(trimmed);
      });
      return;
    }

    el.innerHTML = filtered.map(item => `
      <div class="db-rig-holster-card" data-rig-palette-id="${escapeHtml(item.id)}" draggable="false">
        <span class="db-rig-holster-card__grip" title="Drag onto 3D ${state.platform === 'belt' ? 'belt' : 'plate carrier'}" aria-hidden="true">⋮⋮</span>
        <img class="db-rig-holster-card__thumb" src="${escapeHtml(resolveRigHolsterImage(item))}" alt="" loading="lazy" />
        <span class="db-rig-holster-card__title" title="${escapeHtml(item.fullTitle || item.name)}">${escapeHtml(item.name)}</span>
        <button type="button" class="db-rig-holster-card__add" data-rig-quick-add="${escapeHtml(item.id)}" aria-label="Add ${escapeHtml(item.name)}">+</button>
      </div>
    `).join('');

    el.querySelectorAll('[data-rig-quick-add]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-rig-quick-add');
        const item = PALETTE_ITEMS.find(p => p.id === id);
        if (!item) return;
        quickAddHolster(item);
      });
    });

    el.querySelectorAll('[data-rig-palette-id]').forEach(card => {
      card.addEventListener('pointerdown', (e) => {
        if (e.target.closest('[data-rig-quick-add]')) return;
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        if (e.pointerType === 'touch' && !e.target.closest('.db-rig-holster-card__grip')) return;

        const id = card.getAttribute('data-rig-palette-id');
        const item = PALETTE_ITEMS.find(p => p.id === id);
        if (!item) return;

        e.preventDefault();
        startDrag('palette', { ...item, color: 'black', clampOnly: false }, null, e.clientX, e.clientY);
      });
    });
  }

  function isRigItemCustomChannel(item) {
    if (!item) return false;
    if (item.isCustom) return true;
    if (item.shape === 'tape' || item.shape === 'hammer' || item.shape === 'pipecutter') return true;
    const cat = window.ULAW_CATALOG;
    if (item.toolId && cat && Array.isArray(cat.TOOLS)) {
      const tool = cat.TOOLS.find(t => t.id === item.toolId);
      if (tool) {
        if (typeof cat.isCustomChannelTool === 'function') return cat.isCustomChannelTool(tool);
        return Boolean(tool.category === 'Hammers' || tool.isHammer || tool.defaultClampDepth > 24 || tool.defaultChannelWidth > 60);
      }
    }
    return false;
  }

  function resolveRigHolsterImage(mountedItem) {
    const cat = window.ULAW_CATALOG;
    const isCustom = isRigItemCustomChannel(mountedItem);
    if (mountedItem && mountedItem.toolId && cat && Array.isArray(cat.TOOLS)) {
      const tool = cat.TOOLS.find(t => t.id === mountedItem.toolId);
      if (tool) {
        if (tool.images) {
          const effMount = mountedItem.clampOnly ? '' : (mountedItem.mount || '');
          if (effMount === 'Mag Pouch Insert' && !isCustom && tool.images.withPouch) {
            return tool.images.withPouch;
          }
          if (effMount === 'Belt Clip' && tool.images.beltClip) {
            return tool.images.beltClip;
          }
          if (tool.images.noPouch) return tool.images.noPouch;
        }
        if (tool.image) return tool.image;
      }
    }
    const shapeMap = {
      pliers: 'ulaw-pliers-100x60.jpg',
      pipecutter: 'ulaw-tool-milwaukee-1in-pipe-cutters-no-pouch.jpg',
      hammer: 'ulaw-tool-milwaukee-16oz-wood-hammer-head-only-no-pouch.jpg',
      screwdriver: 'ulaw-screwdrivers-100x30.jpg',
      knife: 'ulaw-knife-100x30.jpg',
      marker: 'ulaw-marker-125x30.jpg',
      tape: 'ulaw-tapemeasure-65x100x48.jpg',
      level: 'ulaw-level-125x60.jpg',
      multitool: 'ulaw-tool-leatherman-wave-plus-no-pouch.jpg',
      scissors: 'ulaw-tool-milwaukee-9in-jobsite-scissors-no-pouch.jpg',
      chisel: 'ulaw-tool-buck-bros-wood-chisel-3-4-no-pouch.jpg',
      custom: 'ulaw-hero-lineup.jpg'
    };
    const file = (mountedItem && shapeMap[mountedItem.shape]) || 'ulaw-hero-lineup.jpg';
    return rigAsset(file);
  }

  function buildCartItemsForSummary() {
    const platShortName = getActivePlatformShortName(state.platform);
    const defaultMount = getDefaultMountForPlatform(state.platform);
    const items = state.mounted[state.platform].map(m => {
      const zone = getZoneForCol(state.platform, m.startCol);
      const colLabel = formatSlotLabel(zone, m.startCol, m.cols);
      const colColor = (HOLSTER_COLORS[m.color] || HOLSTER_COLORS.black).label;
      const rawMount = m.mount || defaultMount;
      const safeMount = (isRigItemCustomChannel(m) && rawMount === 'Mag Pouch Insert') ? defaultMount : rawMount;
      const mountVal = m.clampOnly ? 'Clamp Only' : safeMount;
      const placementLabel = `${platShortName} · ${zone ? zone.name : ''} (${colLabel})`;
      const configLabel = m.clampOnly ? 'Clamp Only' : 'Full Holster';
      const stockKey = getRigItemStockKey(m, safeMount);
      if (m.isCustom) {
        return {
          key: `rig-${state.platform}-${m.id}-${m.color}-${m.clampOnly ? 'c' : mountVal.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${m.startCol}`,
          toolId: null,
          title: m.clampOnly ? 'Custom ULAW Clamp Only' : 'Custom ULAW Holster',
          brand: 'Tool:',
          model: `${m.name} · ${m.widthMm} mm · ${mountVal} · ${colColor}`,
          mpn: '',
          pouch: placementLabel,
          stamp: `Custom (${m.name}) · ${platShortName} · ${zone ? zone.name : ''} · ${colLabel} · ${mountVal} · ${colColor}`,
          price: getMountedItemPrice(m),
          qty: 1,
          isUlawHolster: true,
          isCustomTool: true,
          customToolInput: m.name,
          customConfig: configLabel,
          customMount: mountVal,
          customChannelWidth: `${m.widthMm} mm`,
          customColor: colColor,
          customRigPlacement: placementLabel,
          customBuildSource: "Rig Builder — Can't Find Your Tool",
          channelStockKey: stockKey,
          shopifyProperties: {
            'Custom Tool Request': 'Yes',
            'Build Source': "Rig Builder — Can't Find Your Tool",
            'Configuration': configLabel,
            'Mount Style': mountVal,
            'Channel Width': `${m.widthMm} mm`,
            'Holster Color': colColor,
            'Rig Placement': placementLabel,
            'Tool (Brand / Model / Part #)': m.name,
            '_Channel Stock Key': stockKey
          },
          image: resolveRigHolsterImage(m)
        };
      }
      return {
        key: `rig-${state.platform}-${m.id}-${m.color}-${m.clampOnly ? 'c' : mountVal.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${m.startCol}`,
        toolId: m.toolId || null,
        title: m.fullTitle || m.name,
        brand: m.brand || 'ULAW',
        model: `${m.widthMm} mm · ${mountVal} · ${colColor}`,
        mpn: m.mpn || '',
        pouch: placementLabel,
        stamp: `${platShortName} · ${zone ? zone.name : ''} · ${colLabel} · ${mountVal} · ${colColor}`,
        price: getMountedItemPrice(m),
        qty: 1,
        isUlawHolster: true,
        channelStockKey: stockKey,
        shopifyProperties: {
          'Product': m.fullTitle || m.name,
          'Configuration': configLabel,
          'Mount Style': mountVal,
          'Channel Width': `${m.widthMm} mm`,
          'Channel': m.clampOnly ? 'None (Clamp Only)' : `${m.heightMm || 125}×${m.widthMm} mm`,
          'Holster Color': colColor,
          'Rig Placement': placementLabel,
          ...(m.brand ? { 'Tool Brand': m.brand } : {}),
          ...(m.mpn ? { 'Part Number': m.mpn } : {}),
          '_Channel Stock Key': stockKey
        },
        image: resolveRigHolsterImage(m)
      };
    });

    if (state.includeBase) {
      const baseModel = getSelectedBaseModel(state.platform);
      if (baseModel) {
        const rc = getRigColorLabel(state.rigColor, state.platform, baseModel.id === 'belt-kore-micro-molle' ? 'kore' : state.beltStyle);
        const sizes = getBaseSizes(state.platform, baseModel);
        const sizeVal = sizes.includes(state.baseSize[state.platform]) ? state.baseSize[state.platform] : sizes[0];
        items.push({
          key: `rig-base-${state.platform}-${baseModel.id}-${state.rigColor}-${sizeVal.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
          toolId: null,
          title: baseModel.name,
          brand: state.platform === 'belt' ? 'Belts' : 'Carriers',
          model: `· ${rc} · ${sizeVal}`,
          mpn: '',
          pouch: `${rc} · ${sizeVal}`,
          stamp: `${baseModel.name} (${rc}, ${sizeVal})`,
          price: baseModel.price,
          qty: 1,
          isUlawHolster: false,
          channelStockKey: 'NON_HOLSTER',
          shopifyProperties: {
            'Product': baseModel.name,
            'Configuration': `${rc} · ${sizeVal}`,
            '_Channel Stock Key': 'NON_HOLSTER'
          },
          image: baseModel.image || rigAsset('ulaw-belt-hero-studio-white.jpg')
        });
      }
    }

    if (isDropLegActive() && state.includeDropLeg) {
      const isBoth = state.dropLeg === 'both';
      const rc = getRigColorLabel(state.rigColor, state.platform, state.beltStyle);
      const sideLabel = isBoth ? 'Left & Right' : (state.dropLeg === 'right' ? 'Right Thigh' : 'Left Thigh');
      const title = isBoth ? 'Drop-Leg MOLLE Panels (Pair)' : 'Drop-Leg MOLLE Panel';
      items.push({
        key: `rig-dropleg-${state.dropLeg}-${state.rigColor}`,
        toolId: null,
        title,
        brand: 'Accessories',
        model: `· ${sideLabel} · ${rc}`,
        mpn: '',
        pouch: `${sideLabel} · ${rc}`,
        stamp: `${sideLabel} Drop-Leg MOLLE Panel (${rc})`,
        price: isBoth ? DROP_LEG_UNIT_PRICE * 2 : DROP_LEG_UNIT_PRICE,
        qty: 1,
        isUlawHolster: false,
        channelStockKey: 'NON_HOLSTER',
        shopifyProperties: {
          'Product': title,
          'Configuration': `${sideLabel} · ${rc}`,
          '_Channel Stock Key': 'NON_HOLSTER'
        },
        image: rigAsset('ulaw-belt-hero-studio-dark.jpg')
      });
    }
    return items;
  }

  function renderInspector() {
    const el = document.getElementById('db-rig-inspector');
    if (!el) return;
    const list = state.mounted[state.platform];
    const sel = list.find(m => m.uid === state.selectedUid);
    if (!sel) {
      el.style.display = 'none';
      el.innerHTML = '';
      return;
    }
    const zone = getZoneForCol(state.platform, sel.startCol);
    const canLeft = validatePlacement(state.platform, sel.startCol - 1, sel.cols, sel.uid).valid;
    const canRight = validatePlacement(state.platform, sel.startCol + 1, sel.cols, sel.uid).valid;
    const recMount = getRecommendedMountForPlatform(state.platform);
    const selIsCustomChannel = isRigItemCustomChannel(sel);
    if (selIsCustomChannel && sel.mount === 'Mag Pouch Insert') {
      sel.mount = recMount;
    }
    const selMount = sel.mount || recMount;
    const selStockKey = getRigItemStockKey(sel, selMount);
    const selStock = api.getChannelStockStatus ? api.getChannelStockStatus(selStockKey) : { status: 'untracked', inStock: true, message: '' };
    const selStockCls = selStock.status === 'out'
      ? 'is-out'
      : (selStock.status === 'low' ? 'is-low' : 'is-in');
    const showSelStock = Boolean(selStock.message && (selStock.status === 'in' || selStock.status === 'low' || selStock.status === 'out'));

    el.style.display = 'block';
    el.innerHTML = `
      <div class="db-rig-inspector__head">
        <div class="db-rig-inspector__head-left">
          <img class="db-rig-inspector__thumb" src="${escapeHtml(resolveRigHolsterImage(sel))}" alt="${escapeHtml(sel.name)}" />
          <div>
            <div class="db-rig-inspector__kicker">${sel.isCustom ? 'ADDED TOOL' : 'SELECTED HOLSTER'}</div>
            <div class="db-rig-inspector__title">${escapeHtml(sel.name)}</div>
            <div class="db-rig-inspector__sub">${escapeHtml(zone ? zone.name : '')} · ${formatSlotLabel(zone, sel.startCol, sel.cols)} (${sel.widthMm} mm)</div>
          </div>
        </div>
        <button type="button" class="db-rig-inspector__remove" id="db-rig-remove-sel" aria-label="Remove selected holster">Remove</button>
      </div>
      ${showSelStock ? `<div class="db-stock-badge db-rig-stock-badge ${selStockCls}">${escapeHtml(selStock.message)}</div>` : ''}
      ${sel.isCustom ? `
        <div class="db-rig-inspector__row">
          <label class="db-rig-inspector__label" for="db-rig-sel-custom-name">Tool</label>
          <input type="text" id="db-rig-sel-custom-name" class="db-input db-rig-inspector__input" value="${escapeHtml(sel.name)}" placeholder="Brand + Model or Part #" aria-label="Edit tool name" />
        </div>
      ` : ''}
      <div class="db-rig-inspector__row">
        <span class="db-rig-inspector__label">Shift</span>
        <div class="db-rig-inspector__btns">
          <button type="button" class="db-rig-mini-btn" id="db-rig-nudge-left" ${canLeft ? '' : 'disabled'}>&larr; Slot</button>
          <button type="button" class="db-rig-mini-btn" id="db-rig-nudge-right" ${canRight ? '' : 'disabled'}>Slot &rarr;</button>
        </div>
      </div>
      <div class="db-rig-inspector__row">
        <span class="db-rig-inspector__label">Color</span>
        <div class="db-rig-swatches">
          ${Object.keys(HOLSTER_COLORS).map(ck => `
            <button type="button" class="db-rig-swatch ${sel.color === ck ? 'is-active' : ''}" data-rig-holster-color="${ck}" style="--sw:${HOLSTER_COLORS[ck].hex};" title="${HOLSTER_COLORS[ck].label}" aria-label="${HOLSTER_COLORS[ck].label}"></button>
          `).join('')}
        </div>
      </div>
      ${sel.clampOnly ? '' : `
        <div class="db-rig-inspector__row">
          <label class="db-rig-inspector__label" for="db-rig-sel-mount">Mount</label>
          <select id="db-rig-sel-mount" class="db-rig-inspector__select" aria-label="Mount Style">
            ${MOUNT_STYLES.filter(ms => !(selIsCustomChannel && ms === 'Mag Pouch Insert')).map(ms => {
              let optText = `${ms}${ms === recMount ? ' (Recommended)' : ''}`;
              if (api.isLiveStockActive && api.isLiveStockActive()) {
                const mk = getRigItemStockKey(sel, ms);
                const msInfo = api.getChannelStockStatus ? api.getChannelStockStatus(mk) : null;
                if (msInfo && msInfo.status === 'out') optText += ' — Out of Stock';
              }
              return `<option value="${escapeHtml(ms)}" ${selMount === ms ? 'selected' : ''}>${escapeHtml(optText)}</option>`;
            }).join('')}
          </select>
        </div>
        ${selMount !== recMount ? `<div class="db-rig-inspector__hint">Recommended for your rig: ${escapeHtml(recMount)}</div>` : ''}
      `}
      <label class="db-rig-inspector__toggle">
        <input type="checkbox" id="db-rig-sel-clamp" ${sel.clampOnly ? 'checked' : ''} />
        <span>Clamp Only (${api.formatPrice(getClampOnlyPrice(sel.price))} — 50% off, no outer channel)</span>
      </label>
    `;

    el.querySelector('#db-rig-remove-sel')?.addEventListener('click', () => {
      removeMounted(sel.uid);
    });
    el.querySelector('#db-rig-sel-custom-name')?.addEventListener('input', (e) => {
      const val = e.target.value;
      const trimmed = val.trim();
      sel.name = trimmed || 'Tool';
      sel.fullTitle = sel.name;
      sel.shape = inferToolShape(sel.name, 'custom');
      const titleEl = el.querySelector('.db-rig-inspector__title');
      if (titleEl) titleEl.textContent = sel.name;
      renderSummary();
      requestRender();
    });
    el.querySelector('#db-rig-nudge-left')?.addEventListener('click', () => {
      if (canLeft) {
        sel.startCol -= 1;
        updateAll();
      }
    });
    el.querySelector('#db-rig-nudge-right')?.addEventListener('click', () => {
      if (canRight) {
        sel.startCol += 1;
        updateAll();
      }
    });
    el.querySelectorAll('[data-rig-holster-color]').forEach(btn => {
      btn.addEventListener('click', () => {
        sel.color = btn.getAttribute('data-rig-holster-color') || 'black';
        updateAll();
      });
    });
    el.querySelector('#db-rig-sel-mount')?.addEventListener('change', (e) => {
      sel.mount = e.target.value;
      sel.mountManual = (e.target.value !== getRecommendedMountForPlatform(state.platform));
      updateAll();
    });
    el.querySelector('#db-rig-sel-clamp')?.addEventListener('change', (e) => {
      sel.clampOnly = !!e.target.checked;
      updateAll();
    });
  }

  function getFilteredBaseModels() {
    const isBelt = state.platform === 'belt';
    const models = getBaseModels(state.platform);
    const selectedBase = getSelectedBaseModel(state.platform);
    const rawQ = (state.baseQuery[state.platform] || '').trim().toLowerCase();
    const showAll = !rawQ || (selectedBase && rawQ === selectedBase.name.toLowerCase());
    if (showAll) return models;
    return models.filter(m => {
      const hay = `${m.name} $${m.price} ${m.recommendedMount || ''} ${isBelt ? 'belt' : 'plate carrier'}`.toLowerCase();
      return rawQ.split(/\s+/).every(tok => hay.includes(tok));
    });
  }

  function selectBaseModel(model) {
    if (!model) return;
    const prevRec = getRecommendedMountForPlatform(state.platform);
    state.baseModelId[state.platform] = model.id;
    state.baseQuery[state.platform] = model.name;
    state.baseDropdownOpen = false;
    const searchEl = document.getElementById('db-rig-base-search');
    if (searchEl) searchEl.value = model.name;
    if (state.platform === 'belt') {
      state.beltStyle = (model.id === 'belt-kore-micro-molle') ? 'kore' : 'condor';
    }
    const nextRec = getRecommendedMountForPlatform(state.platform);
    applyRecommendedMountToMounted(state.platform, prevRec, nextRec);
    updateAll();
  }

  function renderBaseResults() {
    const resultsEl = document.getElementById('db-rig-base-results');
    if (!resultsEl) return;
    const isBelt = state.platform === 'belt';
    const isOpen = !!(state.baseDropdownOpen && state.includeBase);
    resultsEl.classList.toggle('is-open', isOpen);
    resultsEl.setAttribute('aria-label', isBelt ? 'Matching belts' : 'Matching plate carriers');
    if (!isOpen) {
      resultsEl.innerHTML = '';
      return;
    }

    const selectedBase = getSelectedBaseModel(state.platform);
    const matches = getFilteredBaseModels();
    if (!matches.length) {
      resultsEl.innerHTML = `<div class="db-rig-base-no-match">No ${isBelt ? 'belts' : 'plate carriers'} matched "${escapeHtml(state.baseQuery[state.platform] || '')}".</div>`;
      return;
    }

    resultsEl.innerHTML = matches.map(m => {
      const thumbSrc = m.image || rigAsset('condor-lcs-vector-black.png');
      const isContain = String(thumbSrc).includes('studio-white') || String(thumbSrc).includes('condor-lcs-vector') || String(thumbSrc).includes('kore-micro-molle');
      return `
      <button type="button" class="db-rig-base-option ${selectedBase && selectedBase.id === m.id ? 'is-selected' : ''}" role="option" aria-selected="${selectedBase && selectedBase.id === m.id ? 'true' : 'false'}" data-rig-base-pick="${escapeHtml(m.id)}">
        <img class="db-rig-base-option__thumb${isContain ? ' is-contain' : ''}" src="${escapeHtml(thumbSrc)}" alt="" />
        <span class="db-rig-base-option__info">
          <span class="db-rig-base-option__name">${escapeHtml(m.name)}</span>
          ${m.recommendedMount ? `<span class="db-rig-base-option__mount">Recommended: ${escapeHtml(m.recommendedMount)}</span>` : ''}
        </span>
        <span class="db-rig-base-option__price">${api.formatPrice(m.price)}</span>
      </button>
    `;
    }).join('');

    resultsEl.querySelectorAll('[data-rig-base-pick]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-rig-base-pick');
        const picked = getBaseModels(state.platform).find(m => m.id === id);
        if (picked) selectBaseModel(picked);
      });
    });
  }

  function renderSummary() {
    const plat = BASE_PLATFORMS[state.platform];
    const mounted = state.mounted[state.platform];
    const listEl = document.getElementById('db-rig-mounted-list');
    const pricingEl = document.getElementById('db-rig-pricing');
    const addBtn = document.getElementById('db-rig-add-cart-btn');
    const baseLabel = document.getElementById('db-rig-base-label');
    const baseSub = document.getElementById('db-rig-base-sub');
    const baseCheck = document.getElementById('db-rig-include-base');
    const baseOpts = document.getElementById('db-rig-base-options');
    const baseModelLabel = document.getElementById('db-rig-base-model-label');
    const baseSearchEl = document.getElementById('db-rig-base-search');
    const baseSizeSelect = document.getElementById('db-rig-base-size');

    const isBelt = state.platform === 'belt';
    const baseTypeLabel = isBelt ? 'Belt' : 'Plate Carrier';
    const selectedBase = getSelectedBaseModel(state.platform);
    const sizes = getBaseSizes(state.platform, selectedBase);
    if (!sizes.includes(state.baseSize[state.platform])) {
      state.baseSize[state.platform] = sizes[0];
    }

    if (baseLabel) {
      baseLabel.textContent = selectedBase
        ? `Include ${baseTypeLabel} (+${api.formatPrice(selectedBase.price)})`
        : `Include ${baseTypeLabel}`;
    }
    if (baseSub) {
      baseSub.textContent = selectedBase
        ? selectedBase.name
        : `Choose a ${isBelt ? 'belt' : 'plate carrier'} & size to add to your build`;
    }
    if (baseCheck) baseCheck.checked = state.includeBase;
    if (baseOpts) baseOpts.style.display = state.includeBase ? 'flex' : 'none';
    if (baseModelLabel) baseModelLabel.textContent = baseTypeLabel;

    if (baseSearchEl) {
      const placeholder = isBelt ? 'Search for a belt...' : 'Search for a plate carrier...';
      baseSearchEl.placeholder = placeholder;
      baseSearchEl.setAttribute('aria-label', placeholder);
      if (document.activeElement !== baseSearchEl) {
        baseSearchEl.value = selectedBase ? selectedBase.name : (state.baseQuery[state.platform] || '');
      }
    }
    renderBaseResults();

    if (baseSizeSelect) {
      baseSizeSelect.innerHTML = sizes.map(sz => `
        <option value="${escapeHtml(sz)}" ${sz === state.baseSize[state.platform] ? 'selected' : ''}>
          ${escapeHtml(sz)}
        </option>
      `).join('');
    }

    const recMountEl = document.getElementById('db-rig-rec-mount');
    if (recMountEl) {
      if (state.includeBase && selectedBase && selectedBase.recommendedMount) {
        recMountEl.style.display = 'flex';
        recMountEl.innerHTML = `
          <span class="db-rig-rec-mount__label">Recommended Mount</span>
          <strong class="db-rig-rec-mount__val">${escapeHtml(selectedBase.recommendedMount)}</strong>
        `;
      } else {
        recMountEl.style.display = 'none';
        recMountEl.innerHTML = '';
      }
    }

    const dropCard = document.getElementById('db-rig-dropleg-addon-card');
    const dropCheck = document.getElementById('db-rig-include-dropleg');
    const dropAddonLabel = document.getElementById('db-rig-dropleg-addon-label');
    const dropAddonSub = document.getElementById('db-rig-dropleg-addon-sub');
    if (dropCard) {
      const showDrop = isDropLegActive();
      dropCard.style.display = showDrop ? 'flex' : 'none';
      if (showDrop) {
        const isBoth = state.dropLeg === 'both';
        const rc = getRigColorLabel(state.rigColor, state.platform, state.beltStyle);
        if (dropAddonLabel) {
          dropAddonLabel.textContent = isBoth
            ? `Include Drop-Leg Panels (+${api.formatPrice(DROP_LEG_UNIT_PRICE * 2)})`
            : `Include Drop-Leg Panel (+${api.formatPrice(DROP_LEG_UNIT_PRICE)})`;
        }
        if (dropAddonSub) {
          dropAddonSub.textContent = isBoth
            ? `Left & Right Thigh MOLLE Panels (2×) · ${rc}`
            : `${state.dropLeg === 'right' ? 'Right' : 'Left'} Thigh MOLLE Panel · ${rc}`;
        }
        if (dropCheck) dropCheck.checked = state.includeDropLeg;
      }
    }

    const stockUsage = {};
    const mountedStockFlags = {};
    let hasOutOfStockMount = false;
    mounted.forEach(m => {
      const mKey = getRigItemStockKey(m);
      const usedBefore = stockUsage[mKey] || 0;
      const info = api.getChannelStockStatus ? api.getChannelStockStatus(mKey, usedBefore) : { inStock: true, status: 'untracked' };
      const isOos = info.status === 'out';
      mountedStockFlags[m.uid] = isOos;
      if (isOos) hasOutOfStockMount = true;
      if (mKey && mKey.includes('|')) {
        stockUsage[mKey] = usedBefore + 1;
      }
    });

    if (listEl) {
      if (!mounted.length) {
        listEl.innerHTML = `
          <div class="db-rig-empty">
            <p>Drag any holster onto the 3D ${state.platform === 'belt' ? 'belt' : 'plate carrier'}, or tap <strong>+</strong> to add.</p>
          </div>
        `;
      } else {
        listEl.innerHTML = mounted.map(m => {
          const zone = getZoneForCol(state.platform, m.startCol);
          const col = HOLSTER_COLORS[m.color] || HOLSTER_COLORS.black;
          const oosBadge = mountedStockFlags[m.uid] ? `<span class="db-rig-mounted-item__oos">Out of Stock</span>` : '';
          return `
            <div class="db-rig-mounted-item ${m.uid === state.selectedUid ? 'is-selected' : ''}" data-rig-select="${m.uid}">
              <img class="db-rig-mounted-item__thumb" src="${escapeHtml(resolveRigHolsterImage(m))}" alt="${escapeHtml(m.name)}" />
              <div class="db-rig-mounted-item__meta">
                <div class="db-rig-mounted-item__title">${escapeHtml(m.name)}${oosBadge}</div>
                <div class="db-rig-mounted-item__sub">${escapeHtml(zone ? zone.name : '')} · ${formatSlotLabel(zone, m.startCol, m.cols)}${m.clampOnly ? ' · Clamp Only' : ''}</div>
              </div>
              <span class="db-rig-mounted-item__price">${api.formatPrice(getMountedItemPrice(m))}</span>
              <button type="button" class="db-rig-mounted-item__del" data-rig-del="${m.uid}" aria-label="Remove ${escapeHtml(m.name)}">&times;</button>
            </div>
          `;
        }).join('');

        listEl.querySelectorAll('[data-rig-select]').forEach(row => {
          row.addEventListener('click', (e) => {
            if (e.target.closest('[data-rig-del]')) return;
            const uid = parseInt(row.getAttribute('data-rig-select'), 10);
            state.selectedUid = uid;
            const m = mounted.find(x => x.uid === uid);
            if (m) {
              const z = getZoneForCol(state.platform, m.startCol);
              if (z) aimCameraAtZone(state.platform, z.id);
            }
            updateAll();
          });
        });

        listEl.querySelectorAll('[data-rig-del]').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            removeMounted(parseInt(btn.getAttribute('data-rig-del'), 10));
          });
        });
      }
    }

    const cartItems = buildCartItemsForSummary();
    const existingCart = (typeof api.getCart === 'function' ? api.getCart() : []) || [];
    const existingPromo = api.computeCartBogo(existingCart);
    const combinedPromo = api.computeCartBogo([...existingCart, ...cartItems]);
    const buildSubtotal = cartItems.reduce((s, i) => s + (Number(i.price) || 0) * Math.max(1, i.qty || 1), 0);
    const marginalDiscount = Math.max(0, combinedPromo.discount - existingPromo.discount);
    const buildNetTotal = Math.max(0, buildSubtotal - marginalDiscount);
    const buildHasHolster = cartItems.some(i => i.isUlawHolster !== false);
    if (pricingEl) {
      pricingEl.innerHTML = `
        <div class="db-rig-price-line">
          <span>Items (${cartItems.length})</span>
          <span>${api.formatPrice(buildSubtotal)}</span>
        </div>
        ${marginalDiscount > 0 ? `
          <div class="db-rig-price-line db-rig-price-line--deal">
            <span>Huge Deal · BOGO (1 Free ULAW)</span>
            <span>-${api.formatPrice(marginalDiscount)}</span>
          </div>
        ` : (existingPromo.freeCount >= 1 && buildHasHolster ? `
          <div class="db-rig-price-hint">BOGO free holster already applied in your cart (limit 1 free per order).</div>
        ` : (combinedPromo.ulawQty === 1 ? `
          <div class="db-rig-price-hint">Add 1 more ULAW holster to get 1 free (lowest-priced free).</div>
        ` : ''))}
        ${hasOutOfStockMount ? `
          <div class="db-rig-price-hint db-rig-price-hint--oos">Switch mount style or check Clamp Only on out-of-stock holsters.</div>
        ` : ''}
        <div class="db-rig-price-total">
          <span>Build Total</span>
          <span>${api.formatPrice(buildNetTotal)}</span>
        </div>
      `;
    }

    if (addBtn) {
      const needsBaseSelection = state.includeBase && !selectedBase;
      addBtn.disabled = needsBaseSelection || hasOutOfStockMount || cartItems.length === 0;
      if (needsBaseSelection) {
        addBtn.textContent = `Select a ${baseTypeLabel}`;
      } else if (hasOutOfStockMount) {
        addBtn.textContent = 'Out-of-Stock Channel in Build';
      } else {
        addBtn.textContent = cartItems.length ? `Add Build to Cart · ${api.formatPrice(buildNetTotal)}` : 'Add Build to Cart';
      }
    }
  }

  function updateAll() {
    renderPlatformControls();
    renderInspector();
    renderSummary();
    requestRender();
  }

  // --------------------------------------------------------------------------
  // MUTATIONS & PRESETS
  // --------------------------------------------------------------------------
  function placeHolster(item, startCol, existingUid) {
    const list = state.mounted[state.platform];
    const check = validatePlacement(state.platform, startCol, item.cols, existingUid);
    if (!check.valid) return false;

    if (existingUid != null) {
      const m = list.find(x => x.uid === existingUid);
      if (m) {
        m.startCol = startCol;
        state.selectedUid = m.uid;
      }
    } else {
      const uid = state.nextUid++;
      list.push({
        uid,
        id: item.id,
        toolId: item.toolId || null,
        name: item.name,
        fullTitle: item.fullTitle || item.name,
        brand: item.brand || 'ULAW',
        mpn: item.mpn || '',
        shape: item.shape,
        widthMm: item.widthMm,
        heightMm: item.heightMm || 125,
        isCustomChannel: !!item.isCustomChannel,
        cols: item.cols,
        price: item.price,
        toolColor: item.toolColor,
        color: item.color || 'black',
        mount: item.mount || getDefaultMountForPlatform(state.platform),
        mountManual: false,
        clampOnly: !!item.clampOnly,
        isCustom: !!item.isCustom,
        startCol
      });
      state.selectedUid = uid;
    }
    const zone = getZoneForCol(state.platform, startCol);
    if (zone) aimCameraAtZone(state.platform, zone.id);
    updateAll();
    return true;
  }

  function quickAddHolster(item) {
    const slot = findFirstOpenSlot(state.platform, item.cols);
    if (!slot) {
      setDropStatus('All slots full on this platform — remove a holster or switch to Plate Carrier.', 'invalid');
      return;
    }
    placeHolster({ ...item, color: 'black', clampOnly: false }, slot.startCol, null);
    setDropStatus(`Added ${item.name} → ${slot.zone.name} ${formatSlotLabel(slot.zone, slot.startCol, item.cols)}`, 'valid');
  }

  function removeMounted(uid) {
    state.mounted[state.platform] = state.mounted[state.platform].filter(m => m.uid !== uid);
    if (state.selectedUid === uid) state.selectedUid = null;
    updateAll();
  }

  // --------------------------------------------------------------------------
  // DRAG & DROP (GLOBAL POINTER HANDLERS)
  // --------------------------------------------------------------------------
  let statusTimer = null;
  function setDropStatus(msg, tone) {
    const el = document.getElementById('db-rig-drop-status');
    if (!el) return;
    if (statusTimer) clearTimeout(statusTimer);
    if (!msg) {
      el.classList.remove('is-visible', 'is-valid', 'is-invalid');
      return;
    }
    el.textContent = msg;
    el.classList.add('is-visible');
    el.classList.toggle('is-valid', tone === 'valid');
    el.classList.toggle('is-invalid', tone === 'invalid');
    if (!state.drag) {
      statusTimer = setTimeout(() => {
        if (!state.drag) el.classList.remove('is-visible', 'is-valid', 'is-invalid');
      }, 2200);
    }
  }

  function updateDragGhost(clientX, clientY) {
    const ghost = document.getElementById('db-rig-drag-ghost');
    if (!ghost) return;
    if (!state.drag) {
      ghost.classList.remove('is-visible');
      return;
    }
    ghost.textContent = state.drag.item.name;
    ghost.style.left = `${clientX + 14}px`;
    ghost.style.top = `${clientY - 18}px`;
    ghost.classList.add('is-visible');
    ghost.classList.toggle('is-valid', !!state.drag.valid);
    ghost.classList.toggle('is-invalid', !!state.drag.snapSlot && !state.drag.valid);
  }

  function startDrag(source, item, mountedUid, clientX, clientY) {
    state.drag = { source, item, mountedUid, clientX, clientY, snapSlot: null, valid: false, insideCanvas: false, reason: '' };
    document.body.classList.add('db-rig-dragging');
    handleDragMove(clientX, clientY);
  }

  function handleDragMove(clientX, clientY) {
    if (!state.drag || !canvas) return;
    state.drag.clientX = clientX;
    state.drag.clientY = clientY;
    const rect = canvas.getBoundingClientRect();
    const inside = clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom;
    state.drag.insideCanvas = inside;
    if (inside) {
      const lx = clientX - rect.left;
      const ly = clientY - rect.top;
      const snap = findNearestSnapSlot(lx, ly, state.drag.item.cols, state.drag.mountedUid);
      state.drag.snapSlot = snap;
      state.drag.valid = !!(snap && snap.valid);
      state.drag.reason = snap ? snap.reason : 'Drop to mount in first open MOLLE slot';
      setDropStatus(state.drag.reason, snap ? (snap.valid ? 'valid' : 'invalid') : '');
    } else {
      state.drag.snapSlot = null;
      state.drag.valid = false;
      setDropStatus(state.drag.source === 'mounted' ? 'Release outside rig to remove holster' : 'Drag onto the 3D rig to mount', '');
    }
    updateDragGhost(clientX, clientY);
    requestRender();
  }

  function finishDrag() {
    if (!state.drag) return;
    const d = state.drag;
    state.drag = null;
    document.body.classList.remove('db-rig-dragging');
    updateDragGhost(0, 0);

    if (d.snapSlot && d.valid) {
      placeHolster(d.item, d.snapSlot.startCol, d.mountedUid);
      setDropStatus(`Mounted ${d.item.name} → ${d.snapSlot.zone.name} ${formatSlotLabel(d.snapSlot.zone, d.snapSlot.startCol, d.item.cols)}`, 'valid');
    } else if (d.source === 'palette' && d.insideCanvas) {
      const fallback = findFirstOpenSlot(state.platform, d.item.cols);
      if (fallback) {
        placeHolster(d.item, fallback.startCol, null);
        setDropStatus(`Mounted ${d.item.name} → ${fallback.zone.name} ${formatSlotLabel(fallback.zone, fallback.startCol, d.item.cols)}`, 'valid');
      } else {
        setDropStatus('All slots full on this platform — remove a holster or switch to Plate Carrier.', 'invalid');
        requestRender();
      }
    } else if (d.source === 'mounted' && !d.snapSlot) {
      removeMounted(d.mountedUid);
      setDropStatus(`Removed ${d.item.name}`, 'valid');
    } else {
      setDropStatus(d.snapSlot ? d.reason : '', d.snapSlot ? 'invalid' : '');
      requestRender();
    }
  }

  // --------------------------------------------------------------------------
  // INIT & CANVAS EVENTS
  // --------------------------------------------------------------------------
  function bindCanvasEvents() {
    if (!canvas) return;

    canvas.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const rect = canvas.getBoundingClientRect();
      const lx = e.clientX - rect.left;
      const ly = e.clientY - rect.top;
      const hitUid = hitTestHolster(lx, ly);

      state.orbitDrag = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        hitUid,
        moved: false,
        promotedToHolsterDrag: false
      };
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    });

    canvas.addEventListener('pointermove', (e) => {
      if (state.drag) return;
      if (!state.orbitDrag || e.pointerId !== state.orbitDrag.pointerId) return;

      const od = state.orbitDrag;
      const distMoved = Math.hypot(e.clientX - od.startX, e.clientY - od.startY);
      if (distMoved > 6) od.moved = true;

      if (od.moved && od.hitUid != null && !od.promotedToHolsterDrag) {
        const m = state.mounted[state.platform].find(x => x.uid === od.hitUid);
        if (m) {
          od.promotedToHolsterDrag = true;
          try { canvas.releasePointerCapture(od.pointerId); } catch (_) {}
          state.orbitDrag = null;
          startDrag('mounted', m, m.uid, e.clientX, e.clientY);
          return;
        }
      }

      if (od.moved) {
        const dx = e.clientX - od.lastX;
        const dy = e.clientY - od.lastY;
        od.lastX = e.clientX;
        od.lastY = e.clientY;
        state.cam.targetYaw -= dx * 0.0085;
        state.cam.targetPitch = Math.max(-0.42, Math.min(0.95, state.cam.targetPitch + dy * 0.0068));
        state.activePreset = '';
        syncCameraPresetButtons();
        requestRender();
      }
    });

    const endOrbit = (e) => {
      if (!state.orbitDrag || e.pointerId !== state.orbitDrag.pointerId) return;
      const od = state.orbitDrag;
      state.orbitDrag = null;
      if (!od.moved) {
        state.selectedUid = od.hitUid != null ? (state.selectedUid === od.hitUid ? null : od.hitUid) : null;
        updateAll();
      }
    };
    canvas.addEventListener('pointerup', endOrbit);
    canvas.addEventListener('pointercancel', endOrbit);

    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      state.cam.targetDist = Math.max(3.5, Math.min(8.2, state.cam.targetDist + Math.sign(e.deltaY) * 0.35));
      requestRender();
    }, { passive: false });
  }

  function init(hostApi) {
    if (hostApi) api = hostApi;
    if (initialized) return;
    canvas = document.getElementById('db-rig-canvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    initialized = true;

    buildPalette();
    renderPaletteList();
    bindCanvasEvents();

    // Global drag listeners
    window.addEventListener('pointermove', (e) => {
      if (state.drag) handleDragMove(e.clientX, e.clientY);
    });
    window.addEventListener('pointerup', () => {
      if (state.drag) finishDrag();
    });
    window.addEventListener('pointercancel', () => {
      if (state.drag) finishDrag();
    });

    // Platform switcher
    document.querySelectorAll('[data-rig-platform]').forEach(btn => {
      btn.addEventListener('click', () => {
        const next = btn.getAttribute('data-rig-platform');
        if (!BASE_PLATFORMS[next] || next === state.platform) return;
        state.platform = next;
        state.selectedUid = null;
        state.baseDropdownOpen = false;
        state.cam.targetYaw = CAMERA_PRESETS.iso.yaw;
        state.cam.targetPitch = next === 'carrier' ? 0.20 : CAMERA_PRESETS.iso.pitch;
        state.cam.targetDist = next === 'carrier' ? 5.6 : CAMERA_PRESETS.iso.dist;
        state.activePreset = 'iso';
        syncCameraPresetButtons();
        renderPaletteList();
        updateAll();
      });
    });

    // Rig color swatches
    document.querySelectorAll('[data-rig-color]').forEach(btn => {
      btn.addEventListener('click', () => {
        const col = btn.getAttribute('data-rig-color');
        if (!RIG_COLORS[col]) return;
        state.rigColor = col;
        updateAll();
      });
    });

    // Drop leg panel selector (MOLLE Belt only)
    document.querySelectorAll('[data-rig-dropleg]').forEach(btn => {
      btn.addEventListener('click', () => {
        const next = btn.getAttribute('data-rig-dropleg') || 'none';
        if (!['none', 'right', 'left', 'both'].includes(next) || next === state.dropLeg) return;
        state.dropLeg = next;
        const validZones = getActiveZones('belt');
        state.mounted.belt = state.mounted.belt.filter(m => validZones.some(z => m.startCol >= z.startCol && m.startCol < z.startCol + z.count));
        if (state.selectedUid != null && !state.mounted.belt.some(m => m.uid === state.selectedUid)) {
          state.selectedUid = null;
        }
        if (next === 'right') {
          aimCameraAtZone('belt', 'drop-right');
        } else if (next === 'left') {
          aimCameraAtZone('belt', 'drop-left');
        } else {
          state.cam.targetYaw = CAMERA_PRESETS.iso.yaw;
          state.activePreset = 'iso';
          syncCameraPresetButtons();
        }
        updateAll();
      });
    });

    // Camera presets
    document.querySelectorAll('[data-rig-cam]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-rig-cam');
        const p = CAMERA_PRESETS[key];
        if (!p) return;
        state.cam.targetYaw = p.yaw;
        state.cam.targetPitch = p.pitch;
        state.cam.targetDist = state.platform === 'carrier' ? p.dist + 0.15 : p.dist;
        state.activePreset = key;
        syncCameraPresetButtons();
        requestRender();
      });
    });

    document.getElementById('db-rig-zoom-in')?.addEventListener('click', () => {
      state.cam.targetDist = Math.max(3.5, state.cam.targetDist - 0.5);
      requestRender();
    });
    document.getElementById('db-rig-zoom-out')?.addEventListener('click', () => {
      state.cam.targetDist = Math.min(8.2, state.cam.targetDist + 0.5);
      requestRender();
    });
    document.getElementById('db-rig-cam-reset')?.addEventListener('click', () => {
      const p = CAMERA_PRESETS.iso;
      state.cam.targetYaw = p.yaw;
      state.cam.targetPitch = state.platform === 'carrier' ? 0.20 : p.pitch;
      state.cam.targetDist = state.platform === 'carrier' ? 5.6 : p.dist;
      state.activePreset = 'iso';
      syncCameraPresetButtons();
      requestRender();
    });

    // Palette search
    document.getElementById('db-rig-palette-search')?.addEventListener('input', (e) => {
      state.paletteQuery = e.target.value;
      renderPaletteList();
    });
    document.getElementById('db-rig-palette-search')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const trimmed = (e.target.value || '').trim();
        if (!trimmed) return;
        const q = trimmed.toLowerCase();
        const hasMatch = PALETTE_ITEMS.some(item => `${item.name} ${item.sub} ${item.filter}`.toLowerCase().includes(q));
        if (!hasMatch) {
          e.preventDefault();
          openCustomToolBox(trimmed);
        }
      }
    });

    // Inline custom tool creator
    document.getElementById('db-rig-custom-toggle')?.addEventListener('click', () => {
      if (state.customOpen) {
        state.customOpen = false;
        renderCustomToolBox();
      } else {
        openCustomToolBox(state.paletteQuery);
      }
    });
    document.getElementById('db-rig-custom-close')?.addEventListener('click', () => {
      state.customOpen = false;
      renderCustomToolBox();
    });
    document.getElementById('db-rig-custom-name')?.addEventListener('input', (e) => {
      state.customName = e.target.value;
      renderCustomToolBox();
    });
    document.getElementById('db-rig-custom-name')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && (state.customName || '').trim()) {
        e.preventDefault();
        addCustomToolToRig();
      } else if (e.key === 'Escape') {
        state.customOpen = false;
        renderCustomToolBox();
      }
    });
    document.querySelectorAll('[data-rig-custom-width]').forEach(btn => {
      btn.addEventListener('click', () => {
        const w = parseInt(btn.getAttribute('data-rig-custom-width'), 10);
        if (![30, 45, 60].includes(w)) return;
        state.customWidthMm = w;
        renderCustomToolBox();
      });
    });
    document.getElementById('db-rig-custom-add-btn')?.addEventListener('click', () => {
      addCustomToolToRig();
    });

    // Base platform add-on checkbox, search & size
    const baseIncludeLabel = document.querySelector('label[for="db-rig-include-base"]');
    document.getElementById('db-rig-include-base')?.addEventListener('change', (e) => {
      state.includeBase = !!e.target.checked;
      if (state.includeBase && !getSelectedBaseModel(state.platform)) {
        state.baseModelId[state.platform] = '';
        state.baseDropdownOpen = true;
      } else if (!state.includeBase) {
        state.baseDropdownOpen = false;
      }
      renderSummary();
      if (state.includeBase && !getSelectedBaseModel(state.platform)) {
        document.getElementById('db-rig-base-search')?.focus();
      }
    });
    document.getElementById('db-rig-include-dropleg')?.addEventListener('change', (e) => {
      state.includeDropLeg = !!e.target.checked;
      renderSummary();
    });
    const baseSearchInput = document.getElementById('db-rig-base-search');
    const baseSearchWrap = document.getElementById('db-rig-base-search-wrap');
    if (baseSearchInput) {
      baseSearchInput.addEventListener('focus', () => {
        state.baseDropdownOpen = true;
        renderBaseResults();
      });
      baseSearchInput.addEventListener('click', () => {
        state.baseDropdownOpen = true;
        renderBaseResults();
      });
      baseSearchInput.addEventListener('input', (e) => {
        const val = e.target.value;
        state.baseQuery[state.platform] = val;
        const cur = getSelectedBaseModel(state.platform);
        if (cur && cur.name.toLowerCase() !== val.trim().toLowerCase()) {
          state.baseModelId[state.platform] = '';
        }
        state.baseDropdownOpen = true;
        renderSummary();
      });
      baseSearchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          state.baseDropdownOpen = false;
          renderBaseResults();
        } else if (e.key === 'Enter') {
          const matches = getFilteredBaseModels();
          if (matches.length) {
            e.preventDefault();
            selectBaseModel(matches[0]);
            baseSearchInput.blur();
          }
        }
      });
    }
    document.addEventListener('click', (e) => {
      const inWrap = baseSearchWrap && baseSearchWrap.contains(e.target);
      const inToggle = baseIncludeLabel && baseIncludeLabel.contains(e.target);
      if (state.baseDropdownOpen && !inWrap && !inToggle) {
        state.baseDropdownOpen = false;
        renderBaseResults();
      }
    });
    document.getElementById('db-rig-base-size')?.addEventListener('change', (e) => {
      state.baseSize[state.platform] = e.target.value;
    });

    // Clear Rig
    document.getElementById('db-rig-clear-btn')?.addEventListener('click', () => {
      state.mounted[state.platform] = [];
      state.selectedUid = null;
      setDropStatus('Cleared rig', '');
      updateAll();
    });

    // Add Build to Cart
    document.getElementById('db-rig-add-cart-btn')?.addEventListener('click', () => {
      const items = buildCartItemsForSummary();
      if (!items.length) return;
      api.addBatchToCart(items);
    });

    if (typeof ResizeObserver !== 'undefined') {
      resizeObs = new ResizeObserver(() => requestRender());
      resizeObs.observe(canvas);
    }
    window.addEventListener('resize', () => requestRender());

    // Eagerly preload all 3 Condor LCS Vector Belt & MOPC Gen 2 textures for instant color switching
    getCondorBeltTextures('black');
    getCondorBeltTextures('coyote');
    getCondorBeltTextures('ranger');
    getCondorCarrierTextures('black');
    getCondorCarrierTextures('coyote');
    getCondorCarrierTextures('ranger');

    updateAll();
  }

  function onShow() {
    if (!initialized) init(api);
    syncCameraPresetButtons();
    updateAll();
    requestAnimationFrame(() => requestRender());
  }

  return { init, onShow, refreshPricing: renderSummary, refreshStock: updateAll };
})();
