/* ==========================================================================
   ULAW™ AUTHORITATIVE TOOL & HOLSTER CATALOG + v2.22.67+ SIZING ENGINE
   Source of Truth: ULAW OpenSCAD Tool Database (tools/tool_database.json)
   ========================================================================== */

window.ULAW_CATALOG = (function () {
  function __dbAsset(file) {
    return (window.ULAW_ASSET_URLS && window.ULAW_ASSET_URLS[file]) ? window.ULAW_ASSET_URLS[file] : ('assets/images/' + file);
  }
  // ULAW Widths including 30 mm Pistol, 45 mm Mid-Size MOLLE, 60 mm Rifle, and 30/30 Divided Rifle Mag Pouch widths
  const ULAW_WIDTH_OPTIONS = [
    {
      id: 'single_30',
      widthMm: 30,
      name: '30 mm (1.18") — Pistol Mag Pouch Width'
    },
    {
      id: 'single_45',
      widthMm: 45,
      name: '45 mm (1.77") — Mid-Size MOLLE Channel Width'
    },
    {
      id: 'single_60',
      widthMm: 60,
      name: '60 mm (2.36") — Rifle Mag Pouch Width'
    },
    {
      id: 'div_60_30_30',
      widthMm: 60,
      name: '60 mm (2.36") — 30/30 mm Divided Rifle Mag Pouch Width'
    },
    {
      id: 'custom',
      widthMm: null,
      name: 'Custom Width (mm)'
    }
  ];

  // Combined Channel & Height Configurations (4 channel types × 3 heights = 12 options)
  const MAG_POUCH_OPTIONS = [
    {
      id: 'single_30_100',
      name: '30 mm Channel (No Divider) — 100 mm Tall',
      shortCode: '100×30',
      desc: 'Standard 30 mm single channel with no divider, 100 mm tall',
      priceDelta: 0,
      nominalWidth: 30,
      nominalHeight: 100,
      actualClampWidth: 30.0,
      outerChannelWidth: 34.0,
      slots: 1,
      dividerMm: 0,
      isMolle: false,
      isClampOnly: false
    },
    {
      id: 'single_30_125',
      name: '30 mm Channel (No Divider) — 125 mm Tall',
      shortCode: '125×30',
      desc: 'Standard 30 mm single channel with no divider, 125 mm tall',
      priceDelta: 0,
      nominalWidth: 30,
      nominalHeight: 125,
      actualClampWidth: 30.0,
      outerChannelWidth: 34.0,
      slots: 1,
      dividerMm: 0,
      isMolle: false,
      isClampOnly: false
    },
    {
      id: 'single_30_150',
      name: '30 mm Channel (No Divider) — 150 mm Tall',
      shortCode: '150×30',
      desc: 'Standard 30 mm single channel with no divider, 150 mm tall',
      priceDelta: 0,
      nominalWidth: 30,
      nominalHeight: 150,
      actualClampWidth: 30.0,
      outerChannelWidth: 34.0,
      slots: 1,
      dividerMm: 0,
      isMolle: false,
      isClampOnly: false
    },
    {
      id: 'single_45_100',
      name: '45 mm Channel (No Divider) — 100 mm Tall',
      shortCode: '100×45',
      desc: 'Mid-size 45 mm single channel with no divider, 100 mm tall',
      priceDelta: 0,
      nominalWidth: 45,
      nominalHeight: 100,
      actualClampWidth: 45.0,
      outerChannelWidth: 49.0,
      slots: 1,
      dividerMm: 0,
      isMolle: false,
      isClampOnly: false
    },
    {
      id: 'single_45_125',
      name: '45 mm Channel (No Divider) — 125 mm Tall',
      shortCode: '125×45',
      desc: 'Mid-size 45 mm single channel with no divider, 125 mm tall',
      priceDelta: 0,
      nominalWidth: 45,
      nominalHeight: 125,
      actualClampWidth: 45.0,
      outerChannelWidth: 49.0,
      slots: 1,
      dividerMm: 0,
      isMolle: false,
      isClampOnly: false
    },
    {
      id: 'single_45_150',
      name: '45 mm Channel (No Divider) — 150 mm Tall',
      shortCode: '150×45',
      desc: 'Mid-size 45 mm single channel with no divider, 150 mm tall',
      priceDelta: 0,
      nominalWidth: 45,
      nominalHeight: 150,
      actualClampWidth: 45.0,
      outerChannelWidth: 49.0,
      slots: 1,
      dividerMm: 0,
      isMolle: false,
      isClampOnly: false
    },
    {
      id: 'single_60_100',
      name: '60 mm Channel (No Divider) — 100 mm Tall',
      shortCode: '100×60',
      desc: 'Standard 60 mm channel with no divider, 100 mm tall',
      priceDelta: 0,
      nominalWidth: 60,
      nominalHeight: 100,
      actualClampWidth: 60.0,
      outerChannelWidth: 64.0,
      slots: 1,
      dividerMm: 0,
      isMolle: false,
      isClampOnly: false
    },
    {
      id: 'single_60_125',
      name: '60 mm Channel (No Divider) — 125 mm Tall',
      shortCode: '125×60',
      desc: 'Standard 60 mm channel with no divider, 125 mm tall',
      priceDelta: 0,
      nominalWidth: 60,
      nominalHeight: 125,
      actualClampWidth: 60.0,
      outerChannelWidth: 64.0,
      slots: 1,
      dividerMm: 0,
      isMolle: false,
      isClampOnly: false
    },
    {
      id: 'single_60_150',
      name: '60 mm Channel (No Divider) — 150 mm Tall',
      shortCode: '150×60',
      desc: 'Standard 60 mm channel with no divider, 150 mm tall',
      priceDelta: 0,
      nominalWidth: 60,
      nominalHeight: 150,
      actualClampWidth: 60.0,
      outerChannelWidth: 64.0,
      slots: 1,
      dividerMm: 0,
      isMolle: false,
      isClampOnly: false
    },
    {
      id: 'div_60_30_30_100',
      name: '60 mm Channel (30/30 mm Divider) — 100 mm Tall',
      shortCode: '100×60 (30/30)',
      desc: '60 mm channel with a 30/30 mm divider inside, 100 mm tall',
      priceDelta: 0,
      nominalWidth: 60,
      nominalHeight: 100,
      actualClampWidth: 30.0,
      outerChannelWidth: 66.2,
      slots: 2,
      slotLayout: [30.0, 30.0],
      dividerMm: 1.0,
      isMolle: false,
      isClampOnly: false
    },
    {
      id: 'div_60_30_30_125',
      name: '60 mm Channel (30/30 mm Divider) — 125 mm Tall',
      shortCode: '125×60 (30/30)',
      desc: '60 mm channel with a 30/30 mm divider inside, 125 mm tall',
      priceDelta: 0,
      nominalWidth: 60,
      nominalHeight: 125,
      actualClampWidth: 30.0,
      outerChannelWidth: 66.2,
      slots: 2,
      slotLayout: [30.0, 30.0],
      dividerMm: 1.0,
      isMolle: false,
      isClampOnly: false
    },
    {
      id: 'div_60_30_30_150',
      name: '60 mm Channel (30/30 mm Divider) — 150 mm Tall',
      shortCode: '150×60 (30/30)',
      desc: '60 mm channel with a 30/30 mm divider inside, 150 mm tall',
      priceDelta: 0,
      nominalWidth: 60,
      nominalHeight: 150,
      actualClampWidth: 30.0,
      outerChannelWidth: 66.2,
      slots: 2,
      slotLayout: [30.0, 30.0],
      dividerMm: 1.0,
      isMolle: false,
      isClampOnly: false
    }
  ];

  const DEFAULT_HOLSTER_IMAGE = __dbAsset('ulaw-hero-lineup.jpg');

  // Floating Studio Stream Items (6 Individual ULAW Holster Studio Photos)
  const STREAM_ITEMS = [
    {
      id: 'screwdrivers-100x30',
      toolId: 'wera-kraftform-ph2-125',
      name: 'Wera / Witte Screwdrivers in 100×30 ULAW Holster',
      src: __dbAsset('ulaw-screwdrivers-100x30.jpg'),
      alt: 'Screwdrivers in 100X30 ULAW Holster'
    },
    {
      id: 'pliers-100x60',
      toolId: 'knipex-cobra-180',
      name: 'Knipex Pliers in 100×60 ULAW Holster',
      src: __dbAsset('ulaw-pliers-100x60.jpg'),
      alt: 'Knipex Pliers in 100X60 ULAW Holster'
    },
    {
      id: 'knife-100x30',
      toolId: 'milwaukee-fastback-1505',
      name: 'Milwaukee FASTBACK Knife in 100×30 ULAW Holster',
      src: __dbAsset('ulaw-knife-100x30.jpg'),
      alt: 'Milwaukee FASTBACK Knife in 100X30 ULAW Holster'
    },
    {
      id: 'marker-125x30',
      toolId: 'pica-dry-3030',
      name: 'Pica-Dry Markers in 125×30 ULAW Holster',
      src: __dbAsset('ulaw-marker-125x30.jpg'),
      alt: 'Pica-Dry Markers in 125X30 ULAW Holster'
    },
    {
      id: 'tapemeasure-65x100x48',
      toolId: 'stabila-bm300-25ft',
      name: 'Stabila BM 300 Tape Measure in 65×100×48 ULAW Holster',
      src: __dbAsset('ulaw-tapemeasure-65x100x48.jpg'),
      alt: 'Stabila BM 300 Tape Measure in 65X100X48 ULAW Holster'
    },
    {
      id: 'level-125x60',
      toolId: 'stabila-torpedo-level-81sm',
      name: 'Stabila Torpedo Level in 125×60 ULAW Holster',
      src: __dbAsset('ulaw-level-125x60.jpg'),
      alt: 'Stabila Torpedo Level in 125X60 ULAW Holster'
    }
  ];

  // ULAW Product Photo Gallery (7 Studio Holster Photos)
  const PRODUCT_GALLERY = [
    {
      id: 'hero-lineup',
      src: __dbAsset('ulaw-hero-lineup.jpg'),
      alt: 'ULAW Modular Holster Lineup'
    },
    {
      id: 'pliers-100x60',
      src: __dbAsset('ulaw-pliers-100x60.jpg'),
      alt: 'Knipex Pliers in 100×60 ULAW Holster'
    },
    {
      id: 'screwdrivers-100x30',
      src: __dbAsset('ulaw-screwdrivers-100x30.jpg'),
      alt: 'Wera & Witte Screwdrivers in 100×30 ULAW Holster'
    },
    {
      id: 'knife-100x30',
      src: __dbAsset('ulaw-knife-100x30.jpg'),
      alt: 'Milwaukee FASTBACK Knife in 100×30 ULAW Holster'
    },
    {
      id: 'marker-125x30',
      src: __dbAsset('ulaw-marker-125x30.jpg'),
      alt: 'Pica-Dry Markers in 125×30 ULAW Holster'
    },
    {
      id: 'tapemeasure-65x100x48',
      src: __dbAsset('ulaw-tapemeasure-65x100x48.jpg'),
      alt: 'Stabila BM 300 Tape Measure in 65×100×48 ULAW Holster'
    },
    {
      id: 'level-125x60',
      src: __dbAsset('ulaw-level-125x60.jpg'),
      alt: 'Stabila Torpedo Level in 125×60 ULAW Holster'
    }
  ];

  // Authoritative ULAW OpenSCAD Tool Database (30 existing + 33 newly calibrated presets = 63 tools)
  const TOOLS = [
    // --- FEATURED TOOLS FROM PHOTOS ---
    {
      id: 'milwaukee-wire-stripper-3079',
      brand: 'Milwaukee',
      model: '7.75" 6-in-1 Combination Wire Strippers / Pliers',
      mpn: '48-22-3079',
      aliases: ['Wire Stripper', 'Milwaukee Pliers', '48-22-6109', 'Combination Pliers', 'Electrician Pliers'],
      category: 'Pliers & Wrenches',
      presetName: '8" Heavy-Duty Linesman Pliers',
      image: __dbAsset('ulaw-tool-milwaukee-wire-stripper-3079-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-milwaukee-wire-stripper-3079-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-milwaukee-wire-stripper-3079-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-milwaukee-wire-stripper-3079-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-milwaukee-wire-stripper-3079-tool-only.jpg')
      },
      basePrice: 36.00,
      toolWidth: 44.0,
      toolTopDepth: 15.15,
      toolBotDepth: 8.5,
      toolHeight: 200.0,
      toolGrab: 120.0,
      toolBladeLength: 0,
      defaultChannelWidth: 45,
      defaultChannelHeight: 100,
      defaultClampDepth: 24,
      defaultTopGap: 14,
      defaultBotGap: 6,
      useVChannel: true,
      vChannelAngle: 28.0,
      useNibSeal: false,
      useTopBackstop: true,
      useTipSocket: false,
      recommendedPouch: 'single_45',
      description: 'Precision wave-spring clamp inside a 100×45 mm mid-size MOLLE ULAW channel (DB #42/#49) built for Milwaukee 7.75" combination wire strippers and pliers.'
    },
    {
      id: 'jobsite-utility-scissors-shears',
      brand: 'Milwaukee',
      model: 'Jobsite Offset Utility Scissors / Shop Shears',
      mpn: '48-22-4040',
      aliases: ['Scissors', 'Shears', 'Shop Shears', 'Crescent Wiss', 'Klein Scissors', '125X30'],
      category: 'Utility & Folding Knives',
      presetName: 'Fixed Utility Knife (Stanley 99E)',
      image: __dbAsset('ulaw-tool-jobsite-utility-scissors-shears-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-jobsite-utility-scissors-shears-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-jobsite-utility-scissors-shears-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-jobsite-utility-scissors-shears-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-jobsite-utility-scissors-shears-tool-only.jpg')
      },
      basePrice: 34.00,
      toolWidth: 26.0,
      toolTopDepth: 13.0,
      toolBotDepth: 8.0,
      toolHeight: 210.0,
      toolGrab: 75.0,
      toolBladeLength: 95.0,
      defaultChannelWidth: 30,
      defaultChannelHeight: 125,
      defaultClampDepth: 24,
      defaultTopGap: 12,
      defaultBotGap: 6,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'single_30',
      description: '125×30 mm single pistol mag-pouch ULAW channel with tapered wave-spring retention for utility scissors and shop shears.'
    },

    // --- UTILITY & FOLDING KNIVES ---
    {
      id: 'milwaukee-fastback-1505',
      brand: 'Milwaukee',
      model: 'FASTBACK™ 6-in-1 Folding Utility Knife',
      mpn: '48-22-1505',
      aliases: ['Fastback', 'Razor Knife', 'Folding Utility Knife', 'Box Cutter'],
      category: 'Utility & Folding Knives',
      presetName: 'Folding Razor Knife (Milwaukee Fastback)',
      image: __dbAsset('ulaw-tool-milwaukee-fastback-1505-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-milwaukee-fastback-1505-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-milwaukee-fastback-1505-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-milwaukee-fastback-1505-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-milwaukee-fastback-1505-tool-only.jpg')
      },
      basePrice: 34.00,
      toolWidth: 26.0,
      toolTopDepth: 14.0,
      toolBotDepth: 14.0,
      toolHeight: 140.0,
      toolGrab: 30.0,
      toolBladeLength: 0,
      defaultChannelWidth: 30,
      defaultChannelHeight: 125,
      defaultClampDepth: 24,
      defaultTopGap: 12,
      defaultBotGap: 12,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'single_30',
      description: 'Precision-tuned 12/12 mm uniform wave-spring clamp with a 15° 7-point zero-jamming V-channel centering rib inside a 125×30 mm single pistol mag-pouch channel. Holds the Milwaukee Fastback securely while leaving 30+ mm of top handle grab and clearing the blade-release button.'
    },
    {
      id: 'milwaukee-fastback-compact-1500',
      brand: 'Milwaukee',
      model: 'FASTBACK™ Compact Folding Utility Knife',
      mpn: '48-22-1500',
      aliases: ['Compact Fastback', '48-22-1503', 'Folding Knife'],
      category: 'Utility & Folding Knives',
      presetName: 'Folding Razor Knife (Milwaukee Fastback)',
      image: __dbAsset('ulaw-tool-milwaukee-fastback-compact-1500-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-milwaukee-fastback-compact-1500-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-milwaukee-fastback-compact-1500-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-milwaukee-fastback-compact-1500-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-milwaukee-fastback-compact-1500-tool-only.jpg')
      },
      basePrice: 32.00,
      toolWidth: 24.5,
      toolTopDepth: 12.5,
      toolBotDepth: 12.5,
      toolHeight: 125.0,
      toolGrab: 32.0,
      toolBladeLength: 0,
      defaultChannelWidth: 30,
      defaultChannelHeight: 100,
      defaultClampDepth: 24,
      defaultTopGap: 10,
      defaultBotGap: 10,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'single_30',
      description: 'Compact H100 single mag-pouch holster with 10/10 mm wave gaps and raised U-base floor for effortless one-handed Fastback Compact draw.'
    },
    {
      id: 'stanley-99e-utility',
      brand: 'Stanley',
      model: '99E Classic Retractable Utility Knife',
      mpn: '10-099',
      aliases: ['Stanley 99E', 'FatMax Utility Knife', '10-778', 'Fixed Utility Knife'],
      category: 'Utility & Folding Knives',
      presetName: 'Fixed Utility Knife (Stanley 99E)',
      image: __dbAsset('ulaw-tool-stanley-99e-utility-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-stanley-99e-utility-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-stanley-99e-utility-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-stanley-99e-utility-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-stanley-99e-utility-tool-only.jpg')
      },
      basePrice: 36.00,
      toolWidth: 34.0,
      toolTopDepth: 17.0,
      toolBotDepth: 15.0,
      toolHeight: 155.0,
      toolGrab: 35.0,
      toolBladeLength: 0,
      defaultChannelWidth: 60,
      defaultChannelHeight: 125,
      defaultClampDepth: 24,
      defaultTopGap: 14,
      defaultBotGap: 14,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'single_60',
      description: 'Engineered for the iconic Stanley 99E cast-zinc body (14/14 H125 clamp in a 125×60 mm channel, or 45/15 divided channel alongside a marker or precision driver).'
    },

    // --- MULTI-TOOLS ---
    {
      id: 'leatherman-wave-plus',
      brand: 'Leatherman',
      model: 'Wave+ Multi-Tool (18-Tool Folding)',
      mpn: '832524',
      aliases: ['Leatherman Wave', 'Wave Plus', '832531', 'Charge+ TTi', 'Multi-Tool', 'Multitool'],
      category: 'Multi-Tools',
      presetName: 'Folding Multi-Tool (Leatherman Wave+)',
      image: __dbAsset('ulaw-tool-leatherman-wave-plus-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-leatherman-wave-plus-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-leatherman-wave-plus-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-leatherman-wave-plus-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-leatherman-wave-plus-tool-only.jpg')
      },
      basePrice: 36.00,
      toolWidth: 33.5,
      toolTopDepth: 17.2,
      toolBotDepth: 17.2,
      toolHeight: 102.0,
      toolGrab: 30.0,
      toolBladeLength: 0,
      defaultChannelWidth: 60,
      defaultChannelHeight: 100,
      defaultClampDepth: 24,
      defaultTopGap: 14,
      defaultBotGap: 14,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'single_60',
      description: 'Official ULAWPreset #11: 14/14 mm wave-spring retention (3.2 mm preload) with concentric 6.0 mm compact bottom fillets so rectangular multi-tool frames seat flush on the U-base floor with 30+ mm top finger purchase.'
    },
    {
      id: 'leatherman-arc-free-p4',
      brand: 'Leatherman',
      model: 'ARC® / FREE® P4 Magnetic Multi-Tool',
      mpn: '833074',
      aliases: ['Leatherman ARC', 'Free P4', 'Free P2', '832640', 'Surge'],
      category: 'Multi-Tools',
      presetName: 'Folding Multi-Tool (Leatherman Wave+)',
      image: __dbAsset('ulaw-tool-leatherman-arc-free-p4-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-leatherman-arc-free-p4-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-leatherman-arc-free-p4-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-leatherman-arc-free-p4-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-leatherman-arc-free-p4-tool-only.jpg')
      },
      basePrice: 36.00,
      toolWidth: 34.0,
      toolTopDepth: 17.2,
      toolBotDepth: 17.2,
      toolHeight: 108.0,
      toolGrab: 32.0,
      toolBladeLength: 0,
      defaultChannelWidth: 60,
      defaultChannelHeight: 100,
      defaultClampDepth: 24,
      defaultTopGap: 14,
      defaultBotGap: 14,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'div_60_45_15',
      description: 'Tailored for the Leatherman ARC and FREE P4. Fits a 100×60 standard channel or the 60 mm (45/15) Divided Channel so you can carry your ARC alongside a bit driver or Pica marker in one pouch.'
    },
    {
      id: 'leatherman-skeletool-cx',
      brand: 'Leatherman',
      model: 'Skeletool® CX Lightweight Multi-Tool',
      mpn: '830950',
      aliases: ['Skeletool', 'Rebar', 'Wingman', 'Sidekick'],
      category: 'Multi-Tools',
      presetName: 'Folding Multi-Tool (Leatherman Wave+)',
      image: __dbAsset('ulaw-tool-leatherman-skeletool-cx-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-leatherman-skeletool-cx-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-leatherman-skeletool-cx-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-leatherman-skeletool-cx-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-leatherman-skeletool-cx-tool-only.jpg')
      },
      basePrice: 34.00,
      toolWidth: 28.0,
      toolTopDepth: 13.5,
      toolBotDepth: 13.5,
      toolHeight: 100.0,
      toolGrab: 30.0,
      toolBladeLength: 0,
      defaultChannelWidth: 30,
      defaultChannelHeight: 100,
      defaultClampDepth: 24,
      defaultTopGap: 12,
      defaultBotGap: 12,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'single_30',
      description: 'Slim 28 mm Skeletool CX profile drops directly into a 100×30 mm single pistol mag-pouch channel with 12/12 mm wave-spring retention.'
    },
    {
      id: 'victorinox-swisstool-spirit',
      brand: 'Victorinox',
      model: 'SwissTool Spirit X Multi-Tool',
      mpn: '3.0224.L',
      aliases: ['SwissTool', 'Victorinox Spirit', 'Gerber MP600', 'Multi-Tool'],
      category: 'Multi-Tools',
      presetName: 'Folding Multi-Tool (Leatherman Wave+)',
      image: __dbAsset('ulaw-tool-victorinox-swisstool-spirit-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-victorinox-swisstool-spirit-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-victorinox-swisstool-spirit-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-victorinox-swisstool-spirit-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-victorinox-swisstool-spirit-tool-only.jpg')
      },
      basePrice: 36.00,
      toolWidth: 32.0,
      toolTopDepth: 16.5,
      toolBotDepth: 16.0,
      toolHeight: 105.0,
      toolGrab: 30.0,
      toolBladeLength: 0,
      defaultChannelWidth: 60,
      defaultChannelHeight: 100,
      defaultClampDepth: 24,
      defaultTopGap: 14,
      defaultBotGap: 14,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'single_60',
      description: 'Configured for the curved ergonomic handles of the Victorinox SwissTool Spirit X inside a 100×60 mm ULAW channel.'
    },

    // --- MARKERS & CARPENTER PENCILS ---
    {
      id: 'pica-dry-3030',
      brand: 'Pica',
      model: 'Pica-Dry® Longlife Automatic Pencil',
      mpn: '3030',
      aliases: ['Pica Dry', 'Deep Hole Marker', 'Construction Pencil', '3030/SB'],
      category: 'Markers & Pencils',
      presetName: 'Pica Dry Longlife Pencil (Tapered)',
      image: __dbAsset('ulaw-tool-pica-dry-3030-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-pica-dry-3030-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-pica-dry-3030-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-pica-dry-3030-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-pica-dry-3030-tool-only.jpg')
      },
      basePrice: 32.00,
      toolWidth: 13.0,
      toolTopDepth: 12.5,
      toolBotDepth: 5.5,
      toolHeight: 160.0,
      toolGrab: 35.0,
      toolBladeLength: 0,
      defaultChannelWidth: 30,
      defaultChannelHeight: 125,
      defaultClampDepth: 24,
      defaultTopGap: 10,
      defaultBotGap: 4,
      useVChannel: true,
      vChannelAngle: 28.0,
      useNibSeal: false,
      useTopBackstop: true,
      useTipSocket: false,
      recommendedPouch: 'div_30_15_15',
      description: 'Calibrated to ULAW DB #24: Tapered 10/4 mm wave spring with 28° V-channel and 8° fanned 2-lane MOLLE layout eliminates lower-peak tip jamming at off-vertical insertion. Packs singly or dual in a 30 mm channel.'
    },
    {
      id: 'pica-big-ink-170',
      brand: 'Pica',
      model: 'Pica BIG Ink® Smart-Use Marker XL (w/ Nib Seal)',
      mpn: '170/46',
      aliases: ['Pica Big Ink', '170/40', '170/52', 'Deep Hole Ink Marker', 'Capless Marker'],
      category: 'Markers & Pencils',
      presetName: 'Pica BIG Ink Smart-Use Marker XL (Nib Seal)',
      image: __dbAsset('ulaw-tool-pica-big-ink-170-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-pica-big-ink-170-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-pica-big-ink-170-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-pica-big-ink-170-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-pica-big-ink-170-tool-only.jpg')
      },
      basePrice: 36.00,
      toolWidth: 15.0,
      toolTopDepth: 18.5,
      toolBotDepth: 5.1,
      toolHeight: 165.0,
      toolGrab: 35.0,
      toolBladeLength: 0,
      defaultChannelWidth: 30,
      defaultChannelHeight: 125,
      defaultClampDepth: 24,
      defaultTopGap: 16,
      defaultBotGap: 4,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: true,
      nibSealDia: 5.1,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'single_30',
      description: 'Updated to v2 airtight cylindrical nib seal & H100 calibration (DB #33/#43): print-in-place Spring-Loaded Conical Nib Seal Cup keeps uncapped Pica BIG Ink markers fresh inside the holster (also available with Snap-In TPU 95A funnel bushing).'
    },
    {
      id: 'sharpie-pro-marker',
      brand: 'Sharpie',
      model: 'PRO™ Permanent Marker (Chisel / Bullet Tip)',
      mpn: '2018324',
      aliases: ['Sharpie Pro', 'Jobsite Marker'],
      category: 'Markers & Pencils',
      presetName: 'Sharpie Pro Permanent Marker (Tapered)',
      image: __dbAsset('ulaw-tool-sharpie-pro-marker-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-sharpie-pro-marker-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-sharpie-pro-marker-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-sharpie-pro-marker-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-sharpie-pro-marker-tool-only.jpg')
      },
      basePrice: 32.00,
      toolWidth: 14.0,
      toolTopDepth: 13.5,
      toolBotDepth: 9.0,
      toolHeight: 145.0,
      toolGrab: 30.0,
      toolBladeLength: 0,
      defaultChannelWidth: 30,
      defaultChannelHeight: 125,
      defaultClampDepth: 24,
      defaultTopGap: 12,
      defaultBotGap: 8,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'div_30_15_15',
      description: 'Official ULAW Preset #3 (12/8 H125): Tapered barrel retention for Sharpie PRO permanent jobsite markers. Supports single 30 mm, divided 30 mm (15/15), or 60 mm (4×15) quad-tool layouts.'
    },
    {
      id: 'carpenter-pencil-octagonal',
      brand: 'Swanson / Dixon',
      model: 'Flat Octagonal Carpenter Pencil',
      mpn: 'CP216',
      aliases: ['Carpenter Pencil', 'Flat Pencil', 'Home Depot Pencil', 'Dixon Reach'],
      category: 'Markers & Pencils',
      presetName: 'Carpenter Pencil (Flat Octagonal)',
      image: __dbAsset('ulaw-tool-carpenter-pencil-octagonal-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-carpenter-pencil-octagonal-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-carpenter-pencil-octagonal-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-carpenter-pencil-octagonal-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-carpenter-pencil-octagonal-tool-only.jpg')
      },
      basePrice: 30.00,
      toolWidth: 13.5,
      toolTopDepth: 7.0,
      toolBotDepth: 7.0,
      toolHeight: 175.0,
      toolGrab: 35.0,
      toolBladeLength: 0,
      defaultChannelWidth: 30,
      defaultChannelHeight: 150,
      defaultClampDepth: 24,
      defaultTopGap: 6,
      defaultBotGap: 6,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: true,
      useTipSocket: false,
      recommendedPouch: 'div_30_15_15',
      description: 'Official ULAW Preset #2 (6/6 H150): 6/6 mm narrow-gap wave spring with staged S2 rear left-wall backstop boss holds flat 7 mm octagonal carpenter pencils tightly without snapping lead tips.'
    },

    // --- SCREWDRIVERS (LONG-BLADE LATERAL STABILITY PACKAGE N1+S1+S2) ---
    {
      id: 'klein-phillips-2-603-4',
      brand: 'Klein Tools',
      model: '#2 Phillips Cushion-Grip Screwdriver (4" Shank)',
      mpn: '603-4',
      aliases: ['Phillips #2', '#2 Screwdriver', 'Klein 603-4', '32500', '11-in-1 Screwdriver'],
      category: 'Screwdrivers',
      presetName: '#2 Phillips Screwdriver (Collar -> Shank)',
      image: __dbAsset('ulaw-tool-klein-phillips-2-603-4-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-klein-phillips-2-603-4-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-klein-phillips-2-603-4-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-klein-phillips-2-603-4-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-klein-phillips-2-603-4-tool-only.jpg')
      },
      basePrice: 34.00,
      toolWidth: 9.0,
      toolTopDepth: 9.0,
      toolBotDepth: 5.8,
      toolHeight: 210.0,
      toolGrab: 85.0,
      toolBladeLength: 100.0,
      defaultChannelWidth: 30,
      defaultChannelHeight: 125,
      defaultClampDepth: 24,
      defaultTopGap: 4,
      defaultBotGap: 4,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: true,
      useTipSocket: true,
      recommendedPouch: 'div_60_3x20',
      description: 'Includes ULAW v2.22.52 Long-Blade Lateral Stability Package (N1+S1+S2): S1 blade-aware 4/4 mm shank sizing, S2 staged 1.40 mm rear left-wall backstop boss (6.5× stiffer upper grip), and N1 45° U-base tip-centering socket. Zero off-center insertion jamming!'
    },
    {
      id: 'wera-kraftform-ph2-125',
      brand: 'Wera',
      model: 'Kraftform Plus 350 PH #2 × 125 mm Lasertip',
      mpn: '05008720001',
      aliases: ['Wera Screwdriver', 'Kraftform', 'PH2x125', 'Chiseldriver', '#2x125'],
      category: 'Screwdrivers',
      presetName: '#2 Phillips Screwdriver (Collar -> Shank)',
      image: __dbAsset('ulaw-tool-wera-kraftform-ph2-125-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-wera-kraftform-ph2-125-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-wera-kraftform-ph2-125-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-wera-kraftform-ph2-125-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-wera-kraftform-ph2-125-tool-only.jpg')
      },
      basePrice: 35.00,
      toolWidth: 9.0,
      toolTopDepth: 9.0,
      toolBotDepth: 5.8,
      toolHeight: 230.0,
      toolGrab: 90.0,
      toolBladeLength: 125.0,
      defaultChannelWidth: 30,
      defaultChannelHeight: 150,
      defaultClampDepth: 24,
      defaultTopGap: 4,
      defaultBotGap: 4,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: true,
      useTipSocket: true,
      recommendedPouch: 'div_60_3x20',
      description: 'Calibrated directly from ULAW v2.22.50–v2.22.52 print trials on the #2×125 screwdriver: 4/4 H150 clamp with 17-point wall-following Top Backstop Boss, 45° U-base Tip Socket, and optional 42° Upper Rim Bolster V-Saddle.'
    },
    {
      id: 'klein-cushion-grip-handle-mode',
      brand: 'Klein Tools',
      model: 'Heavy-Duty Cushion-Grip Screwdriver (Handle-In Seat)',
      mpn: '600-4',
      aliases: ['Flathead Screwdriver', 'Cabinet Tip', 'Cushion Grip Handle'],
      category: 'Screwdrivers',
      presetName: '#2 Cushion-Grip Screwdriver (Handle)',
      image: __dbAsset('ulaw-tool-klein-cushion-grip-handle-mode-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-klein-cushion-grip-handle-mode-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-klein-cushion-grip-handle-mode-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-klein-cushion-grip-handle-mode-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-klein-cushion-grip-handle-mode-tool-only.jpg')
      },
      basePrice: 35.00,
      toolWidth: 28.0,
      toolTopDepth: 17.0,
      toolBotDepth: 13.0,
      toolHeight: 215.0,
      toolGrab: 40.0,
      toolBladeLength: 0,
      defaultChannelWidth: 30,
      defaultChannelHeight: 175,
      defaultClampDepth: 24,
      defaultTopGap: 14,
      defaultBotGap: 12,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'single_30',
      description: 'Official ULAW Preset #6 (14/12 H175): Deep 175×30 mm channel with 2.94 mm height-compensated PETG wave wall (+3 perimeters) designed for deep handle-engagement screwdriver carry.'
    },
    {
      id: 'wiha-precision-screwdriver-0-1',
      brand: 'Wera / Wiha',
      model: 'Precision Screwdriver #0 / #1 / Picofinish',
      mpn: '26190',
      aliases: ['Precision Driver', 'Jewelers Screwdriver', 'PH0', 'PH00', '118022', 'Klein 32581'],
      category: 'Screwdrivers',
      presetName: 'Precision Screwdriver #0/#1 (Tapered)',
      image: __dbAsset('ulaw-tool-wiha-precision-screwdriver-0-1-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-wiha-precision-screwdriver-0-1-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-wiha-precision-screwdriver-0-1-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-wiha-precision-screwdriver-0-1-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-wiha-precision-screwdriver-0-1-tool-only.jpg')
      },
      basePrice: 32.00,
      toolWidth: 13.0,
      toolTopDepth: 13.0,
      toolBotDepth: 4.0,
      toolHeight: 155.0,
      toolGrab: 35.0,
      toolBladeLength: 60.0,
      defaultChannelWidth: 30,
      defaultChannelHeight: 125,
      defaultClampDepth: 24,
      defaultTopGap: 12,
      defaultBotGap: 2,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: true,
      useTipSocket: true,
      recommendedPouch: 'div_60_4x15',
      description: 'Official ULAW Preset #4 (12/2 H125): Captures ultra-fine 3.0–4.0 mm precision shafts at the lower 2 mm peak while stabilizing the rotating cap handle. Ideal for 30 mm (15/15) or 60 mm (4×15) multi-driver sets.'
    },
    {
      id: 'milwaukee-stubby-ratcheting-driver',
      brand: 'Milwaukee',
      model: '8-in-1 Compact Ratcheting Multi-Bit Stubby Driver',
      mpn: '48-22-2913',
      aliases: ['Stubby Screwdriver', 'Klein 32593', 'Megapro Stubby', 'Wera Stubby'],
      category: 'Screwdrivers',
      presetName: 'Stubby Ratcheting Screwdriver',
      image: __dbAsset('ulaw-tool-milwaukee-stubby-ratcheting-driver-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-milwaukee-stubby-ratcheting-driver-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-milwaukee-stubby-ratcheting-driver-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-milwaukee-stubby-ratcheting-driver-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-milwaukee-stubby-ratcheting-driver-tool-only.jpg')
      },
      basePrice: 32.00,
      toolWidth: 28.0,
      toolTopDepth: 16.0,
      toolBotDepth: 12.0,
      toolHeight: 90.0,
      toolGrab: 30.0,
      toolBladeLength: 0,
      defaultChannelWidth: 30,
      defaultChannelHeight: 100,
      defaultClampDepth: 24,
      defaultTopGap: 14,
      defaultBotGap: 10,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'single_30',
      description: 'Official ULAW Preset #7 (14/10 H100): Automatically raises the internal U-base floor inside a standard 100×30 mm mag-pouch channel so short 90 mm stubby drivers sit with a full 30 mm handle grab above the rim.'
    },

    // --- PLIERS & WRENCHES ---
    {
      id: 'knipex-cobra-180',
      brand: 'Knipex',
      model: 'Cobra® 7-1/4" High-Tech Water Pump Pliers',
      mpn: '87 01 180',
      aliases: ['Knipex Cobra', '87 01 250', 'Alligator Pliers', 'Water Pump Pliers', '88 01 180'],
      category: 'Pliers & Wrenches',
      presetName: '10" Tongue & Groove Pliers (Channellock)',
      image: __dbAsset('ulaw-tool-knipex-cobra-180-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-knipex-cobra-180-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-knipex-cobra-180-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-knipex-cobra-180-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-knipex-cobra-180-tool-only.jpg')
      },
      basePrice: 38.00,
      toolWidth: 48.0,
      toolTopDepth: 15.0,
      toolBotDepth: 13.0,
      toolHeight: 180.0,
      toolGrab: 40.0,
      toolBladeLength: 0,
      defaultChannelWidth: 60,
      defaultChannelHeight: 150,
      defaultClampDepth: 24,
      defaultTopGap: 14,
      defaultBotGap: 12,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'single_60',
      description: 'Features ULAW v2.22.22+ regular symmetric sine upper wave cycle (-43% withdrawal slope) + gradual <=16° top V-channel ramp and v2.22.27 3rd-harmonic flattened lower exit ramp so push-button adjustment mechanisms never snag on draw!'
    },
    {
      id: 'knipex-twingrip-200',
      brand: 'Knipex',
      model: 'TwinGrip® 8" Slip-Joint Screw Extraction Pliers',
      mpn: '82 01 200',
      aliases: ['TwinGrip', 'Screw Extraction Pliers'],
      category: 'Pliers & Wrenches',
      presetName: '8" Heavy-Duty Linesman Pliers',
      image: __dbAsset('ulaw-tool-knipex-twingrip-200-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-knipex-twingrip-200-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-knipex-twingrip-200-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-knipex-twingrip-200-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-knipex-twingrip-200-tool-only.jpg')
      },
      basePrice: 38.00,
      toolWidth: 50.0,
      toolTopDepth: 15.0,
      toolBotDepth: 13.0,
      toolHeight: 200.0,
      toolGrab: 45.0,
      toolBladeLength: 0,
      defaultChannelWidth: 60,
      defaultChannelHeight: 175,
      defaultClampDepth: 24,
      defaultTopGap: 14,
      defaultBotGap: 12,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'single_60',
      description: 'Print-verified on the Knipex TwinGrip & Pliers Wrench (v2.22.27): unskewed 3rd-harmonic flattened cosine exit ramp cuts lower withdrawal angle from 64.6° down to 34.1° for silky-smooth one-handed retrieval.'
    },
    {
      id: 'klein-linesman-d213-9ne',
      brand: 'Klein Tools',
      model: '8" / 9" Journeyman Heavy-Duty Side-Cutting Linesman Pliers',
      mpn: 'D213-9NE',
      aliases: ['Linesman Pliers', 'Lineman Pliers', 'D2000-9NE', 'Knipex 09 02 240'],
      category: 'Pliers & Wrenches',
      presetName: '8" Heavy-Duty Linesman Pliers',
      image: __dbAsset('ulaw-tool-klein-linesman-d213-9ne-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-klein-linesman-d213-9ne-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-klein-linesman-d213-9ne-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-klein-linesman-d213-9ne-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-klein-linesman-d213-9ne-tool-only.jpg')
      },
      basePrice: 38.00,
      toolWidth: 54.0,
      toolTopDepth: 15.0,
      toolBotDepth: 13.0,
      toolHeight: 225.0,
      toolGrab: 50.0,
      toolBladeLength: 0,
      defaultChannelWidth: 60,
      defaultChannelHeight: 175,
      defaultClampDepth: 24,
      defaultTopGap: 14,
      defaultBotGap: 12,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'single_60',
      description: 'Official ULAW Preset #14 (14/12 H175): 175×60 mm double mag-pouch channel with 2.10 mm height-compensated PETG wave wall and 8.02 mm deep 15° V-channel rib.'
    },
    {
      id: 'klein-diagonal-cutters-d248-8',
      brand: 'Klein Tools',
      model: '7" / 8" High-Leverage Diagonal Cutting Pliers (Dykes)',
      mpn: 'D248-8',
      aliases: ['Diagonal Cutters', 'Dykes', 'Side Cutters', 'Knipex 74 01 180', 'D228-7'],
      category: 'Pliers & Wrenches',
      presetName: '7" Diagonal Cutting Pliers (Dykes)',
      image: __dbAsset('ulaw-tool-klein-diagonal-cutters-d248-8-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-klein-diagonal-cutters-d248-8-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-klein-diagonal-cutters-d248-8-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-klein-diagonal-cutters-d248-8-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-klein-diagonal-cutters-d248-8-tool-only.jpg')
      },
      basePrice: 36.00,
      toolWidth: 50.0,
      toolTopDepth: 14.0,
      toolBotDepth: 11.0,
      toolHeight: 190.0,
      toolGrab: 40.0,
      toolBladeLength: 0,
      defaultChannelWidth: 60,
      defaultChannelHeight: 150,
      defaultClampDepth: 24,
      defaultTopGap: 12,
      defaultBotGap: 10,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'single_60',
      description: 'Official ULAW Preset #13 (12/10 H150): Tapered 12/10 mm wave spring grips the angled head of 7" and 8" diagonal cutting pliers inside a 150×60 mm channel.'
    },
    {
      id: 'klein-needle-nose-d203-6',
      brand: 'Klein Tools',
      model: '6" / 8" Long Needle-Nose Pliers (Tapered Jaws)',
      mpn: 'D203-6',
      aliases: ['Needle Nose Pliers', 'Long Nose Pliers', 'D203-8', 'Knipex 26 11 200'],
      category: 'Pliers & Wrenches',
      presetName: '6" Needle-Nose Pliers (Tapered Jaws)',
      image: __dbAsset('ulaw-tool-klein-needle-nose-d203-6-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-klein-needle-nose-d203-6-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-klein-needle-nose-d203-6-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-klein-needle-nose-d203-6-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-klein-needle-nose-d203-6-tool-only.jpg')
      },
      basePrice: 36.00,
      toolWidth: 48.0,
      toolTopDepth: 13.0,
      toolBotDepth: 7.0,
      toolHeight: 175.0,
      toolGrab: 35.0,
      toolBladeLength: 0,
      defaultChannelWidth: 60,
      defaultChannelHeight: 150,
      defaultClampDepth: 24,
      defaultTopGap: 12,
      defaultBotGap: 6,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'single_60',
      description: 'Official ULAW Preset #12 (12/6 H150): 50/50 steep-taper split angles the left V-channel wall inward toward the bottom so slender 7 mm needle-nose tips are gripped dead-center at x = 12.0 mm.'
    },
    {
      id: 'channellock-420-pliers',
      brand: 'Channellock',
      model: '420® 9.5" / 10" Tongue & Groove Straight Jaw Pliers',
      mpn: '420',
      aliases: ['Channellock 430', '420X', 'Tongue and Groove Pliers', 'Slip Joint Pliers'],
      category: 'Pliers & Wrenches',
      presetName: '10" Tongue & Groove Pliers (Channellock)',
      image: __dbAsset('ulaw-tool-channellock-420-pliers-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-channellock-420-pliers-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-channellock-420-pliers-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-channellock-420-pliers-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-channellock-420-pliers-tool-only.jpg')
      },
      basePrice: 38.00,
      toolWidth: 55.0,
      toolTopDepth: 15.5,
      toolBotDepth: 13.5,
      toolHeight: 240.0,
      toolGrab: 55.0,
      toolBladeLength: 0,
      defaultChannelWidth: 60,
      defaultChannelHeight: 175,
      defaultClampDepth: 24,
      defaultTopGap: 14,
      defaultBotGap: 12,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'single_60',
      description: 'Official ULAW Preset #15 (14/12 H175): Full-depth 175×60 mm modular channel with 2.10 mm height-compensated PETG wave spring and universal y = -6.50 mm bilateral snap-rail lock.'
    },
    {
      id: 'crescent-ac28vs-wrench',
      brand: 'Crescent',
      model: '8" Adjustable Wrench (Chrome / Cushion Grip)',
      mpn: 'AC28VS',
      aliases: ['Adjustable Wrench', 'Crescent Wrench', 'Spanner', ' Bahco 9072', 'Milwaukee 48-22-7408'],
      category: 'Pliers & Wrenches',
      presetName: '8" Adjustable Wrench (Crescent)',
      image: __dbAsset('ulaw-tool-crescent-ac28vs-wrench-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-crescent-ac28vs-wrench-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-crescent-ac28vs-wrench-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-crescent-ac28vs-wrench-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-crescent-ac28vs-wrench-tool-only.jpg')
      },
      basePrice: 38.00,
      toolWidth: 56.0,
      toolTopDepth: 14.5,
      toolBotDepth: 11.0,
      toolHeight: 205.0,
      toolGrab: 40.0,
      toolBladeLength: 0,
      defaultChannelWidth: 60,
      defaultChannelHeight: 175,
      defaultClampDepth: 24,
      defaultTopGap: 12,
      defaultBotGap: 10,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'single_60',
      description: 'Official ULAW Preset #16 (12/10 H175): Holds 8" adjustable wrenches head-up or handle-up in a 175×60 mm channel without jaw rattle.'
    },

    // --- TAPE MEASURES, LEVELS & WOODWORKING ---
    {
      id: 'stabila-bm300-25ft',
      brand: 'Stabila',
      model: 'BM 300 25 ft / 8 m Imperial/Metric Tape Measure',
      mpn: '30326',
      aliases: ['Stabila BM 300', 'BM300', '25260', 'Stabila Tape Measure'],
      category: 'Tape Measures & Levels',
      presetName: 'Stabila BM 300 Tape Measure (44.2 mm depth)',
      image: __dbAsset('ulaw-tool-stabila-bm300-25ft-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-stabila-bm300-25ft-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-stabila-bm300-25ft-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-stabila-bm300-25ft-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-stabila-bm300-25ft-tool-only.jpg')
      },
      basePrice: 44.00,
      toolWidth: 96.0,
      toolTopDepth: 44.0,
      toolBotDepth: 44.0,
      toolHeight: 85.0,
      toolGrab: 30.0,
      toolBladeLength: 0,
      defaultChannelWidth: 100,
      defaultChannelHeight: 65,
      defaultClampDepth: 50,
      defaultTopGap: 42,
      defaultBotGap: 42,
      useVChannel: false,
      vChannelAngle: 0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'molle_direct',
      description: 'Updated to ULAW DB #25 (42/42 H65 · 65×100×50): Low-profile MOLLE channel with compact crown front shape, 3.0 mm front wall, and 1.26 mm symmetric dual-sided sine wave clamp for effortless 1-hand draw.'
    },
    {
      id: 'milwaukee-stud-25ft-tape',
      brand: 'Milwaukee',
      model: 'STUD™ / Wide Blade 25 ft Framing Tape Measure',
      mpn: '48-22-9925',
      aliases: ['25 ft Tape Measure', 'DeWalt ToughSeries 25ft', '48-22-0225'],
      category: 'Tape Measures & Levels',
      presetName: '25 ft Framing Tape Measure',
      image: __dbAsset('ulaw-tool-milwaukee-stud-25ft-tape-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-milwaukee-stud-25ft-tape-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-milwaukee-stud-25ft-tape-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-milwaukee-stud-25ft-tape-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-milwaukee-stud-25ft-tape-tool-only.jpg')
      },
      basePrice: 44.00,
      toolWidth: 82.0,
      toolTopDepth: 46.0,
      toolBotDepth: 46.0,
      toolHeight: 85.0,
      toolGrab: 30.0,
      toolBladeLength: 0,
      defaultChannelWidth: 85,
      defaultChannelHeight: 70,
      defaultClampDepth: 52,
      defaultTopGap: 44,
      defaultBotGap: 44,
      useVChannel: false,
      vChannelAngle: 0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'molle_direct',
      description: 'Official ULAW Preset #19 (44/44 H70 · 70X85X52): Symmetric dual-wave 1.26 mm PETG retention arch (1.52 mm amplitude per wall) inside a 2-column PALS/MOLLE channel.'
    },
    {
      id: 'stanley-powerlock-16ft-tape',
      brand: 'Stanley / DeWalt',
      model: '16 ft / 5 m Compact Tape Measure (FatMax / PowerLock)',
      mpn: '33-116',
      aliases: ['16 ft Tape Measure', 'Compact Tape Measure', '33-716', 'Milwaukee 16ft 48-22-6616', 'Tajima 16ft'],
      category: 'Tape Measures & Levels',
      presetName: '16 ft Compact Tape Measure',
      image: __dbAsset('ulaw-tool-stanley-powerlock-16ft-tape-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-stanley-powerlock-16ft-tape-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-stanley-powerlock-16ft-tape-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-stanley-powerlock-16ft-tape-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-stanley-powerlock-16ft-tape-tool-only.jpg')
      },
      basePrice: 42.00,
      toolWidth: 68.0,
      toolTopDepth: 36.0,
      toolBotDepth: 36.0,
      toolHeight: 75.0,
      toolGrab: 30.0,
      toolBladeLength: 0,
      defaultChannelWidth: 71,
      defaultChannelHeight: 60,
      defaultClampDepth: 42,
      defaultTopGap: 34,
      defaultBotGap: 34,
      useVChannel: false,
      vChannelAngle: 0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'molle_direct',
      description: 'Official ULAW Preset #18 (34/34 H60 · 60X71X42): Compact 60 mm tall external MOLLE / belt holster with symmetric dual-wave clamp and support-free 45° bottom chamfer-fillet.'
    },
    {
      id: 'stabila-torpedo-level-81sm',
      brand: 'Stabila / Empire',
      model: '8" / 9" Magnetic Torpedo Spirit Level (60 mm Channel)',
      mpn: '25100',
      aliases: ['Torpedo Level', 'Spirit Level', 'Empire em81.9', 'Klein 935RB'],
      category: 'Tape Measures & Levels',
      presetName: '8" Torpedo Spirit Level (Uniform)',
      image: __dbAsset('ulaw-tool-stabila-torpedo-level-81sm-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-stabila-torpedo-level-81sm-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-stabila-torpedo-level-81sm-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-stabila-torpedo-level-81sm-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-stabila-torpedo-level-81sm-tool-only.jpg')
      },
      basePrice: 38.00,
      toolWidth: 46.0,
      toolTopDepth: 17.0,
      toolBotDepth: 17.0,
      toolHeight: 205.0,
      toolGrab: 40.0,
      toolBladeLength: 0,
      defaultChannelWidth: 60,
      defaultChannelHeight: 175,
      defaultClampDepth: 24,
      defaultTopGap: 14,
      defaultBotGap: 14,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'single_60',
      description: 'Official ULAW Preset #17 (14/14 H175 · 175X60): Keeps your magnetic billet or die-cast torpedo level protected and rattle-free inside a standard 60 mm double mag pouch.'
    },
    {
      id: 'buck-bros-wood-chisel-3-4',
      brand: 'Buck Bros. / Narex',
      model: '3/4" (19 mm) Bevel-Edge Wood Chisel',
      mpn: '40603',
      aliases: ['Wood Chisel', 'Bevel Edge Chisel', 'Stanley Sweetheart 16-791', 'Marples Chisel', 'DeWalt DWHT16063'],
      category: 'Woodworking & Chisels',
      presetName: '3/4" Bevel-Edge Wood Chisel (Tapered)',
      image: __dbAsset('ulaw-tool-buck-bros-wood-chisel-3-4-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-buck-bros-wood-chisel-3-4-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-buck-bros-wood-chisel-3-4-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-buck-bros-wood-chisel-3-4-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-buck-bros-wood-chisel-3-4-tool-only.jpg')
      },
      basePrice: 35.00,
      toolWidth: 19.5,
      toolTopDepth: 13.0,
      toolBotDepth: 7.0,
      toolHeight: 220.0,
      toolGrab: 45.0,
      toolBladeLength: 115.0,
      defaultChannelWidth: 30,
      defaultChannelHeight: 175,
      defaultClampDepth: 24,
      defaultTopGap: 12,
      defaultBotGap: 6,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: true,
      useTipSocket: false,
      recommendedPouch: 'single_30',
      description: 'Official ULAW Preset #8 (12/6 H175 · 175X30): Protects honed bevel-edge chisel blades while gripping the tapered tang and bolster securely without dulling the cutting edge.'
    },

    // --- HAMMERS (ULAW_DropLeg_Hammer.json + DB #47/#48) ---
    {
      id: 'milwaukee-16oz-wood-hammer-head-only',
      brand: 'Milwaukee',
      model: '16 oz Wooden Handle Hammer — Head-Only 65 mm MOLLE',
      mpn: '48-22-9018',
      aliases: ['Hammer', 'Milwaukee Hammer', '16oz Hammer', 'Wooden Hammer', 'Claw Hammer', 'Head-Only Hammer'],
      category: 'Hammers',
      presetName: 'Milwaukee 16oz Wooden Hammer (Head-Only 65mm MOLLE)',
      isHammer: true,
      clampMarkOverride: 'HEAD-ONLY H65',
      image: __dbAsset('ulaw-tool-milwaukee-16oz-wood-hammer-head-only-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-milwaukee-16oz-wood-hammer-head-only-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-milwaukee-16oz-wood-hammer-head-only-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-milwaukee-16oz-wood-hammer-head-only-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-milwaukee-16oz-wood-hammer-head-only-tool-only.jpg')
      },
      basePrice: 15.00,
      toolWidth: 48.6,
      toolTopDepth: 32.08,
      toolBotDepth: 32.08,
      toolHeight: 335.0,
      toolGrab: 60.0,
      toolBladeLength: 0,
      defaultChannelWidth: 48,
      defaultChannelHeight: 65,
      defaultClampDepth: 36,
      defaultTopGap: 36,
      defaultBotGap: 36,
      useVChannel: false,
      vChannelAngle: 0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'custom',
      description: 'Compact 65 mm MOLLE head-only holster (ULAW_DropLeg_Hammer #01) with Ø36 mm bell pocket, funnel neck slot, and 2.52 mm/4.00 mm/0.60R over-center retention lock for Milwaukee 16 oz hickory-handle hammers.'
    },
    {
      id: 'milwaukee-16oz-wood-hammer-dropleg',
      brand: 'Milwaukee',
      model: '16 oz Wooden Handle Hammer — 3-Stage Drop-Leg MOLLE',
      mpn: '48-22-9018-DL',
      aliases: ['Drop-Leg Hammer', 'Drop Leg Hammer', 'Milwaukee Hammer', '48-22-9018', '3-Stage Hammer'],
      category: 'Hammers',
      presetName: 'Milwaukee 16oz Hammer 48-22-9018 (3-Stage Drop-Leg)',
      isHammer: true,
      clampMarkOverride: 'DROP-LEG H65',
      image: __dbAsset('ulaw-tool-milwaukee-16oz-wood-hammer-dropleg-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-milwaukee-16oz-wood-hammer-dropleg-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-milwaukee-16oz-wood-hammer-dropleg-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-milwaukee-16oz-wood-hammer-dropleg-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-milwaukee-16oz-wood-hammer-dropleg-tool-only.jpg')
      },
      basePrice: 15.00,
      toolWidth: 46.0,
      toolTopDepth: 36.0,
      toolBotDepth: 36.0,
      toolHeight: 335.0,
      toolGrab: 60.0,
      toolBladeLength: 0,
      defaultChannelWidth: 48,
      defaultChannelHeight: 65,
      defaultClampDepth: 38,
      defaultTopGap: 36,
      defaultBotGap: 36,
      useVChannel: false,
      vChannelAngle: 0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'custom',
      description: '3-Stage Drop-Leg MOLLE hammer rig (ULAW_DropLeg_Hammer #00) with tri-glide clamp mount, 65 mm MOLLE upper cradle, Ø36 mm head lock, and open flared lower handle guide.'
    },
    {
      id: 'milwaukee-16oz-wood-hammer-passthrough',
      brand: 'Milwaukee',
      model: '16 oz Wooden Handle Hammer — Open Pass-Through (Hourglass / Lo-Rider)',
      mpn: '48-22-9018-PT',
      aliases: ['Pass-Through Hammer', 'Hourglass Hammer', 'Lo-Rider Hammer', 'Milwaukee Hammer', '48-22-9018'],
      category: 'Hammers',
      presetName: 'Milwaukee 16oz Hammer 48-22-9018 (Hourglass / Lo-Rider)',
      isHammer: true,
      clampMarkOverride: 'PASS-THRU H65',
      image: __dbAsset('ulaw-tool-milwaukee-16oz-wood-hammer-passthrough-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-milwaukee-16oz-wood-hammer-passthrough-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-milwaukee-16oz-wood-hammer-passthrough-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-milwaukee-16oz-wood-hammer-passthrough-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-milwaukee-16oz-wood-hammer-passthrough-tool-only.jpg')
      },
      basePrice: 15.00,
      toolWidth: 46.0,
      toolTopDepth: 36.0,
      toolBotDepth: 36.0,
      toolHeight: 335.0,
      toolGrab: 60.0,
      toolBladeLength: 0,
      defaultChannelWidth: 50,
      defaultChannelHeight: 65,
      defaultClampDepth: 40,
      defaultTopGap: 36,
      defaultBotGap: 36,
      useVChannel: false,
      vChannelAngle: 0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'custom',
      description: 'Open-bottom Flat-Back Half-Oval Pass-Through sleeve (DB #47/#48) in 65 mm MOLLE height with 3.2 mm walls and 4-sided X+Z funnel flare — available in Hourglass anti-snag or Lo-Rider short-ring profile.'
    },
    {
      id: 'milwaukee-16oz-metal-hammer-head-only',
      brand: 'Milwaukee',
      model: '16 oz Forged Steel / Metal Hammer — Head-Only 65 mm MOLLE',
      mpn: '48-22-9016',
      aliases: ['Metal Hammer', 'Steel Hammer', 'Forged Hammer', 'Milwaukee Hammer', 'Framing Hammer'],
      category: 'Hammers',
      presetName: 'Milwaukee 16oz Metal Hammer (Head-Only 65mm MOLLE)',
      isHammer: true,
      clampMarkOverride: 'HEAD-ONLY H65',
      image: __dbAsset('ulaw-tool-milwaukee-16oz-metal-hammer-head-only-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-milwaukee-16oz-metal-hammer-head-only-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-milwaukee-16oz-metal-hammer-head-only-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-milwaukee-16oz-metal-hammer-head-only-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-milwaukee-16oz-metal-hammer-head-only-tool-only.jpg')
      },
      basePrice: 15.00,
      toolWidth: 42.0,
      toolTopDepth: 30.0,
      toolBotDepth: 30.0,
      toolHeight: 330.0,
      toolGrab: 60.0,
      toolBladeLength: 0,
      defaultChannelWidth: 44,
      defaultChannelHeight: 65,
      defaultClampDepth: 34,
      defaultTopGap: 30,
      defaultBotGap: 30,
      useVChannel: false,
      vChannelAngle: 0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'custom',
      description: 'Head-only 65 mm MOLLE holster (ULAW_DropLeg_Hammer #02) engineered for forged steel hammers with Ø30 mm bell lock, 8.5 mm rectangular neck slot, and 2.52 mm/4.00 mm/0.60R over-center retention.'
    },
    {
      id: 'universal-16oz-hammer-lorider',
      brand: 'Universal / Standard',
      model: '16 oz Claw / Framing Hammer — Lo-Rider Oval 65 mm MOLLE',
      mpn: 'ULAW-HAM-16',
      aliases: ['Universal Hammer', 'Claw Hammer', 'Framing Hammer', 'Lo-Rider', '16oz Hammer', 'Hammer Holster'],
      category: 'Hammers',
      presetName: 'Universal 16oz Hammer Lower Channel (Lo-Rider Oval 65mm)',
      isHammer: true,
      clampMarkOverride: 'LO-RIDER H65',
      image: __dbAsset('ulaw-tool-universal-16oz-hammer-lorider-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-universal-16oz-hammer-lorider-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-universal-16oz-hammer-lorider-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-universal-16oz-hammer-lorider-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-universal-16oz-hammer-lorider-tool-only.jpg')
      },
      basePrice: 15.00,
      toolWidth: 48.6,
      toolTopDepth: 36.0,
      toolBotDepth: 36.0,
      toolHeight: 335.0,
      toolGrab: 60.0,
      toolBladeLength: 0,
      defaultChannelWidth: 52,
      defaultChannelHeight: 65,
      defaultClampDepth: 40,
      defaultTopGap: 36,
      defaultBotGap: 36,
      useVChannel: false,
      vChannelAngle: 0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'custom',
      description: 'Universal 1-column 65 mm MOLLE Lo-Rider oval lower sleeve (ULAW_DropLeg_Hammer #03) with 36 mm backplate, 8 mm top funnel flare, and reinforced 3.2 mm wall for 16 oz claw and framing hammers.'
    },

    // --- PIPE CUTTERS (DB #31/#32) ---
    {
      id: 'milwaukee-1in-pipe-cutters',
      brand: 'Milwaukee',
      model: '1" Close-Quarters / Ratcheting Pipe Cutters',
      mpn: '48-22-4200',
      aliases: ['Pipe Cutter', 'Pipe Cutters', 'Tubing Cutter', 'PVC Cutter', 'PEX Cutter', 'Copper Cutter', '48-22-4202'],
      category: 'Pipe Cutters',
      presetName: 'Milwaukee 1" Pipe Cutters',
      image: __dbAsset('ulaw-tool-milwaukee-1in-pipe-cutters-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-milwaukee-1in-pipe-cutters-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-milwaukee-1in-pipe-cutters-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-milwaukee-1in-pipe-cutters-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-milwaukee-1in-pipe-cutters-tool-only.jpg')
      },
      basePrice: 15.00,
      toolWidth: 59.0,
      toolTopDepth: 22.0,
      toolBotDepth: 22.0,
      toolHeight: 224.0,
      toolGrab: 120.0,
      toolBladeLength: 0,
      defaultChannelWidth: 60,
      defaultChannelHeight: 125,
      defaultClampDepth: 28,
      defaultTopGap: 20,
      defaultBotGap: 20,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'custom',
      description: 'Custom 28 mm deep 125×60 mm ULAW channel (DB #31/#32) with 8 mm outer corner fillets engineered for Milwaukee 1" close-quarters and ratcheting PVC/PEX pipe cutters.'
    },

    // --- ADDITIONAL PLIERS (DB #35, #36, #56, #61) ---
    {
      id: 'milwaukee-7in-diagonal-cutters',
      brand: 'Milwaukee',
      model: '7" Diagonal Cutting Pliers',
      mpn: '48-22-6107',
      aliases: ['Diagonal Cutters', 'Side Cutters', 'Dykes', 'Milwaukee Cutters'],
      category: 'Pliers & Wrenches',
      presetName: 'Milwaukee 7in diagonal cutting pliers',
      image: __dbAsset('ulaw-tool-milwaukee-7in-diagonal-cutters-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-milwaukee-7in-diagonal-cutters-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-milwaukee-7in-diagonal-cutters-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-milwaukee-7in-diagonal-cutters-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-milwaukee-7in-diagonal-cutters-tool-only.jpg')
      },
      basePrice: 10.00,
      toolWidth: 58.0,
      toolTopDepth: 12.0,
      toolBotDepth: 12.0,
      toolHeight: 200.0,
      toolGrab: 120.0,
      toolBladeLength: 0,
      defaultChannelWidth: 60,
      defaultChannelHeight: 100,
      defaultClampDepth: 24,
      defaultTopGap: 10,
      defaultBotGap: 10,
      useVChannel: true,
      vChannelAngle: 8.0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'single_60',
      description: 'Calibrated to ULAW DB #35: 100×60 mm dual-strap MOLLE channel with 8° V-channel rib for Milwaukee 7" diagonal cutting pliers.'
    },
    {
      id: 'milwaukee-6in-diagonal-cutters',
      brand: 'Milwaukee',
      model: '6" Diagonal Cutting Pliers',
      mpn: '48-22-6106',
      aliases: ['6in Diagonal Cutters', 'Side Cutters', 'Dykes', 'Milwaukee Cutters'],
      category: 'Pliers & Wrenches',
      presetName: 'Milwaukee 6in diagonal cutting pliers',
      image: __dbAsset('ulaw-tool-milwaukee-6in-diagonal-cutters-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-milwaukee-6in-diagonal-cutters-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-milwaukee-6in-diagonal-cutters-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-milwaukee-6in-diagonal-cutters-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-milwaukee-6in-diagonal-cutters-tool-only.jpg')
      },
      basePrice: 10.00,
      toolWidth: 58.0,
      toolTopDepth: 15.0,
      toolBotDepth: 10.0,
      toolHeight: 160.0,
      toolGrab: 65.0,
      toolBladeLength: 0,
      defaultChannelWidth: 60,
      defaultChannelHeight: 100,
      defaultClampDepth: 24,
      defaultTopGap: 12,
      defaultBotGap: 8,
      useVChannel: true,
      vChannelAngle: 8.0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'single_60',
      description: 'Calibrated to ULAW DB #56: Tapered 12/8 mm wave spring with 8° V-channel centering inside a compact 100×60 mm channel for Milwaukee 6" diagonal cutters.'
    },
    {
      id: 'milwaukee-6in-pliers',
      brand: 'Milwaukee',
      model: '6" Slip-Joint / Combination Pliers',
      mpn: '48-22-6206',
      aliases: ['Slip-Joint Pliers', 'Slip Joint', 'Combination Pliers', '6inch Pliers'],
      category: 'Pliers & Wrenches',
      presetName: 'Milwaukee 6inch pliers',
      image: __dbAsset('ulaw-tool-milwaukee-6in-pliers-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-milwaukee-6in-pliers-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-milwaukee-6in-pliers-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-milwaukee-6in-pliers-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-milwaukee-6in-pliers-tool-only.jpg')
      },
      basePrice: 10.00,
      toolWidth: 40.0,
      toolTopDepth: 16.0,
      toolBotDepth: 10.28,
      toolHeight: 165.0,
      toolGrab: 100.0,
      toolBladeLength: 0,
      defaultChannelWidth: 60,
      defaultChannelHeight: 100,
      defaultClampDepth: 24,
      defaultTopGap: 14,
      defaultBotGap: 8,
      useVChannel: true,
      vChannelAngle: 10.0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'single_60',
      description: 'Calibrated to ULAW DB #36: Tapered 14/8 mm retention with 10° V-channel rib in a 100×60 mm channel for Milwaukee 6" slip-joint and combination pliers.'
    },
    {
      id: 'milwaukee-needle-nose-pliers',
      brand: 'Milwaukee',
      model: 'Long Needle-Nose Pliers (30 mm 1-Lane)',
      mpn: '48-22-6101',
      aliases: ['Needle Nose Pliers', 'Long Nose Pliers', 'Milwaukee Needle Nose'],
      category: 'Pliers & Wrenches',
      presetName: 'Milwaukee Needle Nose Pliers',
      image: __dbAsset('ulaw-tool-milwaukee-needle-nose-pliers-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-milwaukee-needle-nose-pliers-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-milwaukee-needle-nose-pliers-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-milwaukee-needle-nose-pliers-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-milwaukee-needle-nose-pliers-tool-only.jpg')
      },
      basePrice: 8.00,
      toolWidth: 29.0,
      toolTopDepth: 11.9,
      toolBotDepth: 10.8,
      toolHeight: 210.0,
      toolGrab: 120.0,
      toolBladeLength: 0,
      defaultChannelWidth: 30,
      defaultChannelHeight: 100,
      defaultClampDepth: 24,
      defaultTopGap: 10,
      defaultBotGap: 8,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: true,
      useTipSocket: false,
      recommendedPouch: 'single_30',
      description: 'Calibrated to ULAW DB #61: Slim single pistol mag-pouch 100×30 mm 1-lane holster with 15° V-channel and S2 top backstop for Milwaukee needle-nose pliers.'
    },

    // --- ADDITIONAL WRENCHES / PLIERS WRENCHES (DB #34, #63) ---
    {
      id: 'knipex-7in-pliers-wrench',
      brand: 'Knipex',
      model: '7-1/4" Pliers Wrench (180 mm)',
      mpn: '86 03 180',
      aliases: ['Pliers Wrench', 'Plier Wrench', 'Knipex Pliers Wrench', '86 01 180', 'Smooth Jaw Wrench'],
      category: 'Pliers & Wrenches',
      presetName: 'Knipex 7in plier wrench',
      image: __dbAsset('ulaw-tool-knipex-7in-pliers-wrench-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-knipex-7in-pliers-wrench-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-knipex-7in-pliers-wrench-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-knipex-7in-pliers-wrench-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-knipex-7in-pliers-wrench-tool-only.jpg')
      },
      basePrice: 10.00,
      toolWidth: 42.0,
      toolTopDepth: 14.5,
      toolBotDepth: 14.5,
      toolHeight: 180.0,
      toolGrab: 100.0,
      toolBladeLength: 85.0,
      defaultChannelWidth: 45,
      defaultChannelHeight: 100,
      defaultClampDepth: 24,
      defaultTopGap: 12,
      defaultBotGap: 12,
      useVChannel: true,
      vChannelAngle: 10.0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'single_45',
      description: 'Calibrated to ULAW DB #34: Mid-size 100×45 mm MOLLE channel with 12/12 mm wave spring and 10° V-channel engineered for Knipex 7-1/4" Pliers Wrench (86 03 180).'
    },
    {
      id: 'milwaukee-7in-pliers-wrench',
      brand: 'Milwaukee',
      model: '7" Hex-Jaw Pliers Wrench',
      mpn: '48-22-6407',
      aliases: ['Pliers Wrench', 'Plier Wrench', 'Milwaukee Wrench', 'Smooth Jaw Wrench'],
      category: 'Pliers & Wrenches',
      presetName: 'Milwaukee 7in Pliers Wrench',
      image: __dbAsset('ulaw-tool-milwaukee-7in-pliers-wrench-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-milwaukee-7in-pliers-wrench-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-milwaukee-7in-pliers-wrench-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-milwaukee-7in-pliers-wrench-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-milwaukee-7in-pliers-wrench-tool-only.jpg')
      },
      basePrice: 10.00,
      toolWidth: 48.0,
      toolTopDepth: 16.5,
      toolBotDepth: 13.5,
      toolHeight: 180.0,
      toolGrab: 90.0,
      toolBladeLength: 0,
      defaultChannelWidth: 45,
      defaultChannelHeight: 100,
      defaultClampDepth: 24,
      defaultTopGap: 12,
      defaultBotGap: 12,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'single_45',
      description: 'Calibrated to ULAW DB #63: Mid-size 100×45 mm channel with 10 mm raised floor and uniform 12/12 mm wave spring for Milwaukee 7" hex-jaw pliers wrenches.'
    },

    // --- ADDITIONAL UTILITY KNIVES (DB #26, #45) ---
    {
      id: 'milwaukee-fastback-1501',
      brand: 'Milwaukee',
      model: 'FASTBACK™ Flip Utility Knife (High-Floor H100)',
      mpn: '48-22-1501',
      aliases: ['48-22-1501', 'Fastback', 'Flip Knife', 'Folding Utility Knife'],
      category: 'Utility & Folding Knives',
      presetName: 'Milwaukee Fastback 48-22-1501 (H100-95 HF)',
      image: __dbAsset('ulaw-tool-milwaukee-fastback-compact-1500-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-milwaukee-fastback-compact-1500-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-milwaukee-fastback-compact-1500-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-milwaukee-fastback-compact-1500-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-milwaukee-fastback-compact-1500-tool-only.jpg')
      },
      basePrice: 8.00,
      toolWidth: 29.0,
      toolTopDepth: 15.5,
      toolBotDepth: 15.5,
      toolHeight: 120.0,
      toolGrab: 50.0,
      toolBladeLength: 0,
      defaultChannelWidth: 30,
      defaultChannelHeight: 100,
      defaultClampDepth: 24,
      defaultTopGap: 14,
      defaultBotGap: 14,
      useVChannel: false,
      vChannelAngle: 0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'single_30',
      description: 'Calibrated to ULAW DB #45: High-floor 100×30 mm single pistol mag-pouch channel with symmetric dual-wave clamp for Milwaukee FASTBACK™ 48-22-1501.'
    },
    {
      id: 'milwaukee-fastback-1502',
      brand: 'Milwaukee',
      model: 'FASTBACK™ Folding Utility Knife w/ Blade Storage',
      mpn: '48-22-1502',
      aliases: ['48-22-1502', 'Fastback', 'Blade Storage', 'Folding Utility Knife'],
      category: 'Utility & Folding Knives',
      presetName: 'Milwaukee fastback 48-22-1502',
      image: __dbAsset('ulaw-tool-milwaukee-fastback-1502-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-milwaukee-fastback-1502-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-milwaukee-fastback-1502-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-milwaukee-fastback-1502-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-milwaukee-fastback-1502-tool-only.jpg')
      },
      basePrice: 8.00,
      toolWidth: 29.5,
      toolTopDepth: 19.0,
      toolBotDepth: 19.0,
      toolHeight: 115.0,
      toolGrab: 50.0,
      toolBladeLength: 0,
      defaultChannelWidth: 30,
      defaultChannelHeight: 100,
      defaultClampDepth: 24,
      defaultTopGap: 16,
      defaultBotGap: 16,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'single_30',
      description: 'Calibrated to ULAW DB #26: 100×30 mm holster with 1.26 mm low-effort PETG wave wall tailored to the wider 19 mm FASTBACK™ 48-22-1502 blade-storage body.'
    },

    // --- ADDITIONAL SCISSORS & SHEARS (DB #27, #57, #58) ---
    {
      id: 'milwaukee-9in-jobsite-scissors',
      brand: 'Milwaukee',
      model: '9" Jobsite Straight Scissors',
      mpn: '48-22-4041',
      aliases: ['Scissors', '9inch Scissors', 'Jobsite Scissors', 'Milwaukee Scissors'],
      category: 'Utility & Folding Knives',
      presetName: 'Milwaukee 9inch scissors',
      image: __dbAsset('ulaw-tool-milwaukee-9in-jobsite-scissors-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-milwaukee-9in-jobsite-scissors-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-milwaukee-9in-jobsite-scissors-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-milwaukee-9in-jobsite-scissors-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-milwaukee-9in-jobsite-scissors-tool-only.jpg')
      },
      basePrice: 9.00,
      toolWidth: 15.0,
      toolTopDepth: 6.0,
      toolBotDepth: 5.81,
      toolHeight: 180.0,
      toolGrab: 70.0,
      toolBladeLength: 100.0,
      defaultChannelWidth: 30,
      defaultChannelHeight: 125,
      defaultClampDepth: 24,
      defaultTopGap: 4,
      defaultBotGap: 4,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'single_30',
      description: 'Calibrated to ULAW DB #27: Slim 125×30 mm holster sized to the 100 mm straight blade shank of Milwaukee 9" jobsite scissors.'
    },
    {
      id: 'sk-8in-shears',
      brand: 'SK',
      model: '8" Heavy-Duty Shop Shears (Fanned 2-Lane)',
      mpn: 'SK-SH8',
      aliases: ['SK Shears', 'SK 8in Shears', 'Shop Shears', 'Heavy-Duty Shears', 'Scissors'],
      category: 'Utility & Folding Knives',
      presetName: 'SK 8in shears',
      image: __dbAsset('ulaw-tool-sk-8in-shears-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-sk-8in-shears-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-sk-8in-shears-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-sk-8in-shears-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-sk-8in-shears-tool-only.jpg')
      },
      basePrice: 8.00,
      toolWidth: 23.0,
      toolTopDepth: 10.0,
      toolBotDepth: 9.0,
      toolHeight: 200.0,
      toolGrab: 120.0,
      toolBladeLength: 0,
      defaultChannelWidth: 30,
      defaultChannelHeight: 100,
      defaultClampDepth: 24,
      defaultTopGap: 8,
      defaultBotGap: 6,
      useVChannel: true,
      vChannelAngle: 18.5,
      useNibSeal: false,
      useTopBackstop: true,
      useTipSocket: false,
      recommendedPouch: 'single_30',
      description: 'Calibrated to ULAW DB #57: 18.5° V-channel, 8° fanned 2-lane clearance, and staged top backstop inside a 100×30 mm channel for SK 8" heavy-duty shears.'
    },
    {
      id: 'sk-9in-shears',
      brand: 'SK',
      model: '9" Heavy-Duty Shop Shears (Long-Bow Anti-Twist)',
      mpn: 'SK-SH9',
      aliases: ['SK Shears', 'SK 9in Shears', 'Shop Shears', 'Long-Bow Shears', 'Scissors'],
      category: 'Utility & Folding Knives',
      presetName: 'SK 9in shears',
      image: __dbAsset('ulaw-tool-sk-9in-shears-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-sk-9in-shears-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-sk-9in-shears-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-sk-9in-shears-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-sk-9in-shears-tool-only.jpg')
      },
      basePrice: 10.00,
      toolWidth: 36.0,
      toolTopDepth: 10.5,
      toolBotDepth: 10.5,
      toolHeight: 160.0,
      toolGrab: 120.0,
      toolBladeLength: 70.0,
      defaultChannelWidth: 45,
      defaultChannelHeight: 100,
      defaultClampDepth: 24,
      defaultTopGap: 18,
      defaultBotGap: 4,
      useVChannel: true,
      vChannelAngle: 18.5,
      useNibSeal: false,
      useTopBackstop: true,
      useTipSocket: false,
      recommendedPouch: 'single_45',
      description: 'Calibrated to ULAW DB #58: Features dual Long-Bow anti-twist springs with diagonal CCW detent crest and 18.5° V-channel inside a 100×45 mm channel for SK 9" shears.'
    },

    // --- ADDITIONAL MARKERS (DB #37, #46, #66, #67) ---
    {
      id: 'pica-big-ink-tpu-bushing',
      brand: 'Pica',
      model: 'Pica BIG Ink® Smart-Use Marker XL (TPU 95A Funnel Bushing)',
      mpn: '170/46-TPU',
      aliases: ['Pica Big Ink', 'TPU Bushing', 'Funnel Bushing', 'Nib Seal', 'Capless Marker'],
      category: 'Markers & Pencils',
      presetName: 'Pica BIG Ink (TPU Funnel Bushing H100-95)',
      image: __dbAsset('ulaw-tool-pica-big-ink-170-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-pica-big-ink-170-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-pica-big-ink-170-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-pica-big-ink-170-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-pica-big-ink-170-tool-only.jpg')
      },
      basePrice: 8.00,
      toolWidth: 18.54,
      toolTopDepth: 18.54,
      toolBotDepth: 5.1,
      toolHeight: 150.0,
      toolGrab: 40.0,
      toolBladeLength: 0,
      defaultChannelWidth: 30,
      defaultChannelHeight: 100,
      defaultClampDepth: 24,
      defaultTopGap: 16,
      defaultBotGap: 4,
      useVChannel: true,
      vChannelAngle: 18.0,
      useNibSeal: true,
      nibSealDia: 9.0,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'single_30',
      description: 'Calibrated to ULAW DB #46: Uses a replaceable snap-in TPU 95A airtight funnel bushing on a compact 100×30 mm channel so uncapped Pica BIG Ink® markers stay wet longer.'
    },
    {
      id: 'pica-visor-permanent',
      brand: 'Pica',
      model: 'Pica Visor Permanent Industrial Marker',
      mpn: '990/40',
      aliases: ['Pica Visor', 'Visor Marker', 'Industrial Marker', 'Wax Marker'],
      category: 'Markers & Pencils',
      presetName: 'Pica Visor',
      image: __dbAsset('ulaw-tool-pica-visor-permanent-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-pica-visor-permanent-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-pica-visor-permanent-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-pica-visor-permanent-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-pica-visor-permanent-tool-only.jpg')
      },
      basePrice: 8.00,
      toolWidth: 18.36,
      toolTopDepth: 16.1,
      toolBotDepth: 14.26,
      toolHeight: 124.0,
      toolGrab: 35.0,
      toolBladeLength: 0,
      defaultChannelWidth: 30,
      defaultChannelHeight: 100,
      defaultClampDepth: 24,
      defaultTopGap: 14,
      defaultBotGap: 12,
      useVChannel: true,
      vChannelAngle: 10.0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'single_30',
      description: 'Calibrated to ULAW DB #37: Compact 100×30 mm holster with 10° V-channel for Pica Visor twist-feed permanent industrial markers.'
    },
    {
      id: 'milwaukee-inkzall-marker',
      brand: 'Milwaukee',
      model: 'INKZALL™ Jobsite Marker (w/ Airtight Nib Seal)',
      mpn: '48-22-3100',
      aliases: ['Milwaukee Inkzall', 'Inkzall', 'Jobsite Marker', 'Nib Seal Marker', 'Permanent Marker'],
      category: 'Markers & Pencils',
      presetName: 'Milwaukee Inkzall Marker',
      image: __dbAsset('ulaw-tool-milwaukee-inkzall-marker-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-milwaukee-inkzall-marker-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-milwaukee-inkzall-marker-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-milwaukee-inkzall-marker-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-milwaukee-inkzall-marker-tool-only.jpg')
      },
      basePrice: 8.00,
      toolWidth: 21.0,
      toolTopDepth: 21.0,
      toolBotDepth: 5.0,
      toolHeight: 135.0,
      toolGrab: 50.0,
      toolBladeLength: 0,
      defaultChannelWidth: 30,
      defaultChannelHeight: 100,
      defaultClampDepth: 24,
      defaultTopGap: 18,
      defaultBotGap: 4,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: true,
      nibSealDia: 8.6,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'single_30',
      description: 'Calibrated to ULAW DB #66: Features integral Ø8.6 mm airtight cylindrical nib seal so uncapped Milwaukee INKZALL™ jobsite markers stay ready without drying out.'
    },
    {
      id: 'milwaukee-inkzall-tpu-bushing',
      brand: 'Milwaukee',
      model: 'INKZALL™ Jobsite Marker (TPU 95A Funnel Bushing)',
      mpn: '48-22-3100-TPU',
      aliases: ['Milwaukee Inkzall', 'Inkzall', 'TPU Bushing', 'Funnel Bushing', 'Nib Seal Marker'],
      category: 'Markers & Pencils',
      presetName: 'Milwaukee Inkzall Marker (TPU Funnel Bushing)',
      image: __dbAsset('ulaw-tool-milwaukee-inkzall-marker-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-milwaukee-inkzall-marker-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-milwaukee-inkzall-marker-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-milwaukee-inkzall-marker-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-milwaukee-inkzall-marker-tool-only.jpg')
      },
      basePrice: 8.00,
      toolWidth: 21.0,
      toolTopDepth: 21.0,
      toolBotDepth: 5.0,
      toolHeight: 135.0,
      toolGrab: 50.0,
      toolBladeLength: 0,
      defaultChannelWidth: 30,
      defaultChannelHeight: 100,
      defaultClampDepth: 24,
      defaultTopGap: 18,
      defaultBotGap: 4,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: true,
      nibSealDia: 8.6,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'single_30',
      description: 'Calibrated to ULAW DB #67: Pairs a 100×30 mm clamp with a snap-in TPU 95A airtight funnel bushing for smooth, self-sealing Milwaukee INKZALL™ carry.'
    },

    // --- ADDITIONAL SCREWDRIVERS (DB #28, #29, #38, #39, #59 + Built-in #21) ---
    {
      id: 'standard-screwdriver-2x100',
      brand: 'Universal / Standard',
      model: '#2 × 100 mm Phillips Screwdriver (30 mm Fanned)',
      mpn: 'PH2-100',
      aliases: ['#2x100', 'Phillips #2', 'Screwdriver #2x100', 'Standard Screwdriver'],
      category: 'Screwdrivers',
      presetName: 'Screwdriver #2x100',
      image: __dbAsset('ulaw-tool-standard-screwdriver-2x100-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-standard-screwdriver-2x100-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-standard-screwdriver-2x100-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-standard-screwdriver-2x100-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-standard-screwdriver-2x100-tool-only.jpg')
      },
      basePrice: 8.00,
      toolWidth: 9.15,
      toolTopDepth: 9.0,
      toolBotDepth: 5.81,
      toolHeight: 180.0,
      toolGrab: 100.0,
      toolBladeLength: 100.0,
      defaultChannelWidth: 30,
      defaultChannelHeight: 100,
      defaultClampDepth: 24,
      defaultTopGap: 6,
      defaultBotGap: 4,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: true,
      useTipSocket: true,
      recommendedPouch: 'single_30',
      description: 'Calibrated to ULAW DB #28: Fanned 100×30 mm channel (6.4° fan angle) with 6/4 mm shank clamp, staged top backstop, and 45° tip-centering socket.'
    },
    {
      id: 'standard-screwdriver-2x100-60mm',
      brand: 'Universal / Standard',
      model: '#2 × 100 mm Multi-Lane Screwdriver Set (60 mm Fanned)',
      mpn: 'PH2-100-60',
      aliases: ['#2x100x60mm', 'Multi-Lane Screwdriver', 'Fanned Screwdriver', 'Phillips #2'],
      category: 'Screwdrivers',
      presetName: 'Screwdriver #2x100x60mm',
      image: __dbAsset('ulaw-tool-standard-screwdriver-2x100-60mm-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-standard-screwdriver-2x100-60mm-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-standard-screwdriver-2x100-60mm-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-standard-screwdriver-2x100-60mm-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-standard-screwdriver-2x100-60mm-tool-only.jpg')
      },
      basePrice: 10.00,
      toolWidth: 8.0,
      toolTopDepth: 8.0,
      toolBotDepth: 5.81,
      toolHeight: 230.0,
      toolGrab: 130.0,
      toolBladeLength: 100.0,
      defaultChannelWidth: 60,
      defaultChannelHeight: 100,
      defaultClampDepth: 24,
      defaultTopGap: 6,
      defaultBotGap: 4,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: true,
      useTipSocket: true,
      recommendedPouch: 'single_60',
      description: 'Calibrated to ULAW DB #29: Wide 100×60 mm multi-lane fanned organizer (13.3° fan spread) holding multiple #2 × 100 mm screwdrivers cleanly side by side.'
    },
    {
      id: 'standard-screwdriver-2x125-bolster',
      brand: 'Universal / Standard',
      model: '#2 × 125 mm Phillips Screwdriver (Rim Bolster Saddle)',
      mpn: 'PH2-125-RB',
      aliases: ['#2x125', 'Rim Bolster', 'Phillips #2', 'Screwdriver #2x125'],
      category: 'Screwdrivers',
      presetName: 'Screwdriver #2x125',
      image: __dbAsset('ulaw-tool-standard-screwdriver-2x125-bolster-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-standard-screwdriver-2x125-bolster-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-standard-screwdriver-2x125-bolster-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-standard-screwdriver-2x125-bolster-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-standard-screwdriver-2x125-bolster-tool-only.jpg')
      },
      basePrice: 8.00,
      toolWidth: 9.15,
      toolTopDepth: 9.0,
      toolBotDepth: 5.81,
      toolHeight: 180.0,
      toolGrab: 80.0,
      toolBladeLength: 125.0,
      defaultChannelWidth: 30,
      defaultChannelHeight: 100,
      defaultClampDepth: 24,
      defaultTopGap: 4,
      defaultBotGap: 4,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: true,
      useTipSocket: true,
      recommendedPouch: 'single_30',
      description: 'Calibrated to ULAW DB #38: Adds a 24 mm upper Rim Bolster V-saddle to arrest wobble on long 125 mm #2 screwdriver shanks inside a 100×30 mm channel.'
    },
    {
      id: 'insulated-screwdriver-1x100',
      brand: 'Wera / Wiha',
      model: 'Insulated VDE Screwdriver #1 × 100 mm',
      mpn: 'VDE-1-100',
      aliases: ['Insulated Screwdriver', 'VDE Screwdriver', '#1x100', 'Electrician Screwdriver'],
      category: 'Screwdrivers',
      presetName: 'Insulated screwdriver #1x100mm',
      image: __dbAsset('ulaw-tool-insulated-screwdriver-1x100-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-insulated-screwdriver-1x100-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-insulated-screwdriver-1x100-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-insulated-screwdriver-1x100-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-insulated-screwdriver-1x100-tool-only.jpg')
      },
      basePrice: 9.00,
      toolWidth: 6.0,
      toolTopDepth: 6.0,
      toolBotDepth: 4.0,
      toolHeight: 210.0,
      toolGrab: 95.0,
      toolBladeLength: 95.0,
      defaultChannelWidth: 30,
      defaultChannelHeight: 125,
      defaultClampDepth: 24,
      defaultTopGap: 4,
      defaultBotGap: 2,
      useVChannel: true,
      vChannelAngle: 23.0,
      useNibSeal: false,
      useTopBackstop: true,
      useTipSocket: true,
      recommendedPouch: 'single_30',
      description: 'Calibrated to ULAW DB #39: 23° V-channel with 4/2 mm insulated-shank grip, tip pitch centering, and staged top backstop for #1 × 100 mm VDE screwdrivers.'
    },
    {
      id: 'insulated-screwdriver-2x100',
      brand: 'Wera / Wiha',
      model: 'Insulated VDE Screwdriver #2 × 100 mm (2-Lane Fanned)',
      mpn: 'VDE-2-100',
      aliases: ['Insulated Screwdriver', 'VDE Screwdriver', '#2x100', 'Electrician Screwdriver'],
      category: 'Screwdrivers',
      presetName: 'Insulated Screwdriver #2',
      image: __dbAsset('ulaw-tool-insulated-screwdriver-2x100-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-insulated-screwdriver-2x100-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-insulated-screwdriver-2x100-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-insulated-screwdriver-2x100-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-insulated-screwdriver-2x100-tool-only.jpg')
      },
      basePrice: 8.00,
      toolWidth: 9.0,
      toolTopDepth: 8.5,
      toolBotDepth: 5.5,
      toolHeight: 200.0,
      toolGrab: 110.0,
      toolBladeLength: 100.0,
      defaultChannelWidth: 30,
      defaultChannelHeight: 100,
      defaultClampDepth: 24,
      defaultTopGap: 6,
      defaultBotGap: 4,
      useVChannel: true,
      vChannelAngle: 28.0,
      useNibSeal: false,
      useTopBackstop: true,
      useTipSocket: true,
      recommendedPouch: 'single_30',
      description: 'Calibrated to ULAW DB #59: Dual-lane 8° fanned 100×30 mm holster with 28° V-channel and S2 top backstop sized for insulated #2 VDE screwdriver shanks.'
    },
    {
      id: 'fanned-2lane-precision-drivers',
      brand: 'Wera / Wiha',
      model: 'Fanned 2-Lane Precision Screwdrivers (±4.5°)',
      mpn: 'PREC-2L',
      aliases: ['Fanned Precision', '2-Lane Precision', 'Precision Driver', 'Jewelers Screwdriver'],
      category: 'Screwdrivers',
      presetName: 'Fanned 2-Lane Precision Screwdrivers (+/-4.5 deg)',
      image: __dbAsset('ulaw-tool-fanned-2lane-precision-drivers-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-fanned-2lane-precision-drivers-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-fanned-2lane-precision-drivers-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-fanned-2lane-precision-drivers-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-fanned-2lane-precision-drivers-tool-only.jpg')
      },
      basePrice: 8.00,
      toolWidth: 4.0,
      toolTopDepth: 4.0,
      toolBotDepth: 4.0,
      toolHeight: 150.0,
      toolGrab: 35.0,
      toolBladeLength: 75.0,
      defaultChannelWidth: 30,
      defaultChannelHeight: 100,
      defaultClampDepth: 24,
      defaultTopGap: 2,
      defaultBotGap: 2,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: true,
      useTipSocket: true,
      recommendedPouch: 'single_30',
      description: 'Official ULAW Built-in Preset #21: Holds two precision drivers angled ±4.5° apart inside one 100×30 mm channel so rotating end caps clear effortlessly.'
    },

    // --- ADDITIONAL TAPE MEASURES (DB #30, #62, #64, #65) ---
    {
      id: 'milwaukee-25ft-tape-1025m',
      brand: 'Milwaukee',
      model: '25 ft Compact Tape Measure (Wide Belt Clip Ready)',
      mpn: '48-22-1025M',
      aliases: ['48-22-1025M', 'Milwaukee 25ft Tape', 'Wide Belt Clip', '25 ft Tape Measure'],
      category: 'Tape Measures & Levels',
      presetName: 'Milwaukee 25ft Tape - 48-22-1025M',
      image: __dbAsset('ulaw-tool-milwaukee-25ft-tape-1025m-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-milwaukee-25ft-tape-1025m-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-milwaukee-25ft-tape-1025m-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-milwaukee-25ft-tape-1025m-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-milwaukee-25ft-tape-1025m-tool-only.jpg')
      },
      basePrice: 15.00,
      toolWidth: 95.0,
      toolTopDepth: 51.0,
      toolBotDepth: 51.0,
      toolHeight: 80.0,
      toolGrab: 30.0,
      toolBladeLength: 0,
      defaultChannelWidth: 99,
      defaultChannelHeight: 65,
      defaultClampDepth: 56,
      defaultTopGap: 48,
      defaultBotGap: 48,
      useVChannel: false,
      vChannelAngle: 0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'custom',
      description: 'Calibrated to ULAW DB #65: Compact-front 65 mm low-profile tape holster with 1.26 mm dual-wave retention and Wide Weaver spring-steel belt clip slot.'
    },
    {
      id: 'milwaukee-16ft-wide-tape-1216m',
      brand: 'Milwaukee',
      model: '16 ft Wide Blade Tape Measure',
      mpn: '48-22-1216M',
      aliases: ['48-22-1216M', '16ft Wide Tape', 'Wide Blade Tape', 'Milwaukee 16ft'],
      category: 'Tape Measures & Levels',
      presetName: 'Milwaukee 16ft Wide Tape - 48-22-1216M',
      image: __dbAsset('ulaw-tool-milwaukee-16ft-wide-tape-1216m-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-milwaukee-16ft-wide-tape-1216m-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-milwaukee-16ft-wide-tape-1216m-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-milwaukee-16ft-wide-tape-1216m-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-milwaukee-16ft-wide-tape-1216m-tool-only.jpg')
      },
      basePrice: 15.00,
      toolWidth: 85.0,
      toolTopDepth: 52.05,
      toolBotDepth: 52.05,
      toolHeight: 73.0,
      toolGrab: 30.0,
      toolBladeLength: 0,
      defaultChannelWidth: 89,
      defaultChannelHeight: 65,
      defaultClampDepth: 58,
      defaultTopGap: 50,
      defaultBotGap: 50,
      useVChannel: false,
      vChannelAngle: 0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'custom',
      description: 'Calibrated to ULAW DB #30: Deep 58 mm dual-wave holster tailored to the wider 52 mm Milwaukee 16 ft Wide Blade tape body.'
    },
    {
      id: 'stanley-fatmax-25ft-33-725',
      brand: 'Stanley',
      model: 'FatMax® 25 ft Tape Measure (Wide Belt Clip Ready)',
      mpn: '33-725',
      aliases: ['FatMax', 'Stanley FatMax', '33-725', '25 ft Tape Measure', 'Wide Belt Clip'],
      category: 'Tape Measures & Levels',
      presetName: 'Stanley FatMax 25ft Tape (33-725)',
      image: __dbAsset('ulaw-tool-stanley-fatmax-25ft-33-725-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-stanley-fatmax-25ft-33-725-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-stanley-fatmax-25ft-33-725-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-stanley-fatmax-25ft-33-725-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-stanley-fatmax-25ft-33-725-tool-only.jpg')
      },
      basePrice: 15.00,
      toolWidth: 80.25,
      toolTopDepth: 48.75,
      toolBotDepth: 48.75,
      toolHeight: 80.0,
      toolGrab: 30.0,
      toolBladeLength: 0,
      defaultChannelWidth: 84,
      defaultChannelHeight: 65,
      defaultClampDepth: 54,
      defaultTopGap: 46,
      defaultBotGap: 46,
      useVChannel: false,
      vChannelAngle: 0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'custom',
      description: 'Calibrated to ULAW DB #64: Compact-front 65 mm holster with 1.26 mm symmetric dual-wave clamp and Wide Weaver belt clip slot built for Stanley FatMax® 25 ft (33-725).'
    },
    {
      id: 'stabila-16ft-tape',
      brand: 'Stabila',
      model: '16 ft / 5 m Compact Tape Measure (65 mm Low-Profile)',
      mpn: '30416',
      aliases: ['Stabila 16ft', 'Stabila Tape', '16 ft Tape Measure', 'Compact Tape'],
      category: 'Tape Measures & Levels',
      presetName: 'Stabila 16ft Tape Measure',
      image: __dbAsset('ulaw-tool-stabila-16ft-tape-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-stabila-16ft-tape-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-stabila-16ft-tape-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-stabila-16ft-tape-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-stabila-16ft-tape-tool-only.jpg')
      },
      basePrice: 15.00,
      toolWidth: 81.2,
      toolTopDepth: 44.0,
      toolBotDepth: 44.0,
      toolHeight: 73.0,
      toolGrab: 30.0,
      toolBladeLength: 0,
      defaultChannelWidth: 86,
      defaultChannelHeight: 65,
      defaultClampDepth: 48,
      defaultTopGap: 42,
      defaultBotGap: 42,
      useVChannel: false,
      vChannelAngle: 0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'custom',
      description: 'Calibrated to ULAW DB #62: Ultra-compact 65×86×48 mm MOLLE holster with compact front shape and 1.26 mm dual-wave retention for Stabila 16 ft tape measures.'
    },

    // --- ADDITIONAL TORPEDO LEVELS (DB #41, #60) ---
    {
      id: 'stabila-81sm-torpedo-45mm',
      brand: 'Stabila',
      model: '81SM 10" Magnetic Torpedo Level (45 mm Slim Channel)',
      mpn: '25100-45',
      aliases: ['81SM', 'Stabila 81SM', 'Stabila Torpedo Level', '10" Torpedo Level', '45mm Level'],
      category: 'Tape Measures & Levels',
      presetName: 'Stabila 81SM Torpedo Level',
      image: __dbAsset('ulaw-tool-stabila-81sm-torpedo-45mm-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-stabila-81sm-torpedo-45mm-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-stabila-81sm-torpedo-45mm-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-stabila-81sm-torpedo-45mm-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-stabila-81sm-torpedo-45mm-tool-only.jpg')
      },
      basePrice: 10.00,
      toolWidth: 36.5,
      toolTopDepth: 20.8,
      toolBotDepth: 20.8,
      toolHeight: 250.0,
      toolGrab: 150.0,
      toolBladeLength: 0,
      defaultChannelWidth: 45,
      defaultChannelHeight: 100,
      defaultClampDepth: 24,
      defaultTopGap: 18,
      defaultBotGap: 18,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'single_45',
      description: 'Calibrated to ULAW DB #41: Slimmer 100×45 mm mid-size MOLLE channel built specifically for the Stabila 81SM 10" magnetic torpedo level.'
    },
    {
      id: 'milwaukee-torpedo-level-45mm',
      brand: 'Milwaukee',
      model: 'Billet / Magnetic Torpedo Level (45 mm Slim Channel)',
      mpn: '48-22-5107',
      aliases: ['Milwaukee Level', 'Billet Level', 'Torpedo Level', '48-22-5107', '45mm Level'],
      category: 'Tape Measures & Levels',
      presetName: 'Milwaukee Torpedo Level',
      image: __dbAsset('ulaw-tool-milwaukee-torpedo-level-45mm-no-pouch.jpg'),
      images: {
        noPouch: __dbAsset('ulaw-tool-milwaukee-torpedo-level-45mm-no-pouch.jpg'),
        withPouch: __dbAsset('ulaw-tool-milwaukee-torpedo-level-45mm-with-pouch.jpg'),
        beltClip: __dbAsset('ulaw-tool-milwaukee-torpedo-level-45mm-belt-clip.jpg'),
        toolOnly: __dbAsset('ulaw-tool-milwaukee-torpedo-level-45mm-tool-only.jpg')
      },
      basePrice: 10.00,
      toolWidth: 38.0,
      toolTopDepth: 19.0,
      toolBotDepth: 19.0,
      toolHeight: 180.0,
      toolGrab: 90.0,
      toolBladeLength: 0,
      defaultChannelWidth: 45,
      defaultChannelHeight: 100,
      defaultClampDepth: 24,
      defaultTopGap: 16,
      defaultBotGap: 16,
      useVChannel: true,
      vChannelAngle: 15.0,
      useNibSeal: false,
      useTopBackstop: false,
      useTipSocket: false,
      recommendedPouch: 'single_45',
      description: 'Calibrated to ULAW DB #60: Compact 100×45 mm channel with 1.26 mm PETG wave spring tailored to Milwaukee billet and magnetic torpedo levels.'
    }
  ];

  // Extract unique brands and categories
  const BRANDS = Array.from(new Set(TOOLS.map(t => t.brand))).sort();
  const CATEGORIES = Array.from(new Set(TOOLS.map(t => t.category)));

  /**
   * ULAW v2.22.67+ Real-Time Sizing & Part Marking Engine
   * Computes exact Clamp Mark, Channel Mark, WaveThickness, Lanes, and Price
   */
  function getRecommendedChannelId(tool) {
    if (!tool) return 'single_30_125';
    if (tool.isHammer || tool.defaultClampDepth > 24 || tool.defaultChannelWidth > 60) {
      return 'custom';
    }
    const hRaw = parseInt(tool.defaultChannelHeight, 10) || 125;
    const h = hRaw <= 100 ? 100 : (hRaw >= 150 ? 150 : 125);
    const prefix = tool.defaultChannelWidth >= 60 ? 'single_60' : (tool.defaultChannelWidth >= 45 ? 'single_45' : 'single_30');
    const id = `${prefix}_${h}`;
    return MAG_POUCH_OPTIONS.some(p => p.id === id) ? id : MAG_POUCH_OPTIONS[0].id;
  }

  function getClampOnlyPrice(fullPrice) {
    const base = Number(fullPrice) || 0;
    return Math.round(base * 0.5 * 2) / 2;
  }

  function computeUlawConfiguration(tool, pouchOptionId, heightOverrideMm, markStyle, customWidthMm) {
    const isCustomChannel = !!(tool.isHammer || tool.defaultClampDepth > 24 || tool.defaultChannelWidth > 60);
    const resolvedId = (!pouchOptionId || pouchOptionId === 'auto')
      ? getRecommendedChannelId(tool)
      : pouchOptionId;
    const isCustomWidth = resolvedId === 'custom' || (typeof resolvedId === 'string' && resolvedId.startsWith('custom'));
    let pouch = MAG_POUCH_OPTIONS.find(p => p.id === resolvedId) || MAG_POUCH_OPTIONS[0];

    // Resolve effective channel height (Y) from explicit heightOverrideMm or combined channel option
    let rawHeight = (heightOverrideMm && heightOverrideMm !== 'auto')
      ? parseInt(heightOverrideMm, 10)
      : ((!isCustomWidth && pouch.nominalHeight) ? pouch.nominalHeight : tool.defaultChannelHeight);
    let channelHeight = ((isCustomWidth || isCustomChannel) && rawHeight > 0 && rawHeight < 95)
      ? rawHeight
      : (rawHeight <= 100 ? 100 : (rawHeight >= 150 ? 150 : 125));

    // Resolve effective channel width (Z), depth (X), and slots
    let channelWidth = pouch.nominalWidth || 30;
    let clampDepth = 24;
    let outerWidth = pouch.outerChannelWidth || (channelWidth + 4.0);
    let clampActualWidth = pouch.actualClampWidth || channelWidth;
    let slots = pouch.slots || 1;
    let slotLayout = pouch.slotLayout || [clampActualWidth];
    if (isCustomWidth) {
      const customW = Math.max(15, Math.min(120, parseInt(customWidthMm, 10) || tool.defaultChannelWidth || 45));
      clampDepth = tool.defaultClampDepth || 24;
      channelWidth = customW;
      outerWidth = customW + 4.0;
      clampActualWidth = customW;
      slots = 1;
      slotLayout = [customW];
      pouch = {
        id: 'custom',
        name: tool.isHammer
          ? `Hammer Channel (${customW} × ${clampDepth} mm) — ${channelHeight} mm Tall`
          : `Custom Fit (${customW} × ${clampDepth} mm) — ${channelHeight} mm Tall`,
        shortCode: `${channelHeight}×${customW}`,
        nominalWidth: customW,
        nominalHeight: channelHeight,
        actualClampWidth: customW,
        outerChannelWidth: customW + 4.0,
        slots: 1
      };
    } else if (heightOverrideMm && heightOverrideMm !== 'auto') {
      const prefix = resolvedId.startsWith('div_60_30_30')
        ? 'div_60_30_30'
        : (resolvedId.startsWith('single_60') ? 'single_60' : (resolvedId.startsWith('single_45') ? 'single_45' : 'single_30'));
      const matchedPouch = MAG_POUCH_OPTIONS.find(p => p.id === `${prefix}_${channelHeight}`);
      if (matchedPouch) pouch = matchedPouch;
    }
    let clampLanes = 1;
    let isMolle = false;

    // Multi-lane packing inside undivided 30mm / 45mm / 60mm for narrow tools (§12.2)
    if (slots === 1 && !isCustomChannel && tool.toolWidth <= 13.5) {
      clampLanes = Math.max(1, Math.min(4, Math.floor((clampActualWidth + 0.6) / (Math.max(8.0, tool.toolWidth + 1.5)))));
    }

    // Height-compensated PETG WaveThickness (§3.2 / §18.35 v2.22.38)
    let baseWallMm = (isCustomChannel || tool.defaultTopGap >= 16 || tool.defaultBotGap >= 14) ? 1.26 : 1.68;
    let extraPerimeters = 0;
    if (!isCustomChannel && channelHeight > 100 && baseWallMm === 1.68) {
      extraPerimeters = Math.min(3, Math.floor((channelHeight - 100) / 25));
    }
    const waveThicknessMm = +(baseWallMm + extraPerimeters * 0.42).toFixed(2);

    // Clamp & Channel 3D-Printed Markings (§7.2)
    const topGap = tool.defaultTopGap;
    const botGap = tool.defaultBotGap;
    const clampMark = tool.clampMarkOverride || `${topGap}/${botGap} H${channelHeight}`;
    const channelMark = `${channelHeight}X${channelWidth}`;

    // Dynamic Price strictly based on Channel Dimensions:
    // 30x100 is $8
    // 30x125 and 30x150 is $9
    // 45x100 and 60x100 is $10
    // 45x125, 45x150, 60x125, and 60x150 is $11
    // 60x100, 60x125, and 60x150 with 30x30 divider is $11
    // Custom (tapes, hammers, pipe cutters, deep/wide channels) is $15
    function getHolsterPrice(width, height, isCustom, isDivided) {
      if (isCustom) {
        return 15.00;
      }
      if (isDivided) {
        return 11.00;
      }
      const w = parseInt(width, 10) || 30;
      const h = parseInt(height, 10) || 125;
      if (w <= 30) {
        return h <= 100 ? 8.00 : 9.00;
      } else {
        return h <= 100 ? 10.00 : 11.00;
      }
    }
    const isDividedChannel = (pouch && pouch.slots > 1) || (typeof resolvedId === 'string' && resolvedId.startsWith('div_60_30_30'));
    const effectivePouchForPrice = pouch;
    const unitPrice = getHolsterPrice(channelWidth, channelHeight, isCustomWidth || isCustomChannel, isDividedChannel);

    // Active stability & special features summary
    const features = [];
    if (tool.useVChannel) {
      features.push(`${tool.vChannelAngle}° 7-Pt Zero-Jam V-Channel`);
    } else {
      features.push('Symmetric Dual-Sided Sine Wave');
    }
    if (tool.useNibSeal) {
      features.push(`Print-in-Place Ø${tool.nibSealDia} mm Nib Seal Cup`);
    }
    if (tool.useTopBackstop) {
      features.push('S2 Staged 1.40 mm Top Backstop Boss');
    }
    if (tool.useTipSocket) {
      features.push('N1 45° U-Base Tip-Centering Socket');
    }
    if (slots > 1) {
      features.push(`${slots - 1}× 1.0 mm Semicircular Bullnose Divider`);
    }

    const sku = `ULAW-${channelMark}-${topGap}-${botGap}-${tool.mpn.replace(/[^A-Z0-9]/gi, '').toUpperCase()}`;

    return {
      tool,
      pouch: effectivePouchForPrice,
      selectedPouchId: pouch.id,
      channelHeight,
      channelWidth,
      outerWidth,
      clampActualWidth,
      clampDepth: tool.defaultClampDepth,
      slots,
      slotLayout,
      clampLanes,
      topGap,
      botGap,
      waveThicknessMm,
      clampMark,
      channelMark,
      markStyle: markStyle || 'inlay',
      isMolle,
      isCustomTape: isCustomChannel,
      unitPrice,
      clampOnlyPrice: getClampOnlyPrice(unitPrice),
      sku,
      features
    };
  }

  /**
   * Search & Autocomplete Matcher across Brand, Model, MPN, Category, and Aliases
   */
  function searchTools(query) {
    const q = (query || '').trim().toLowerCase();
    if (!q) {
      return TOOLS.slice(0, 8);
    }
    const tokens = q.split(/\s+/).filter(Boolean);

    const scored = TOOLS.map(tool => {
      const hayBrand = tool.brand.toLowerCase();
      const hayModel = tool.model.toLowerCase();
      const hayMpn = tool.mpn.toLowerCase();
      const hayCat = tool.category.toLowerCase();
      const hayPreset = tool.presetName.toLowerCase();
      const hayAliases = (tool.aliases || []).join(' ').toLowerCase();
      const fullHay = `${hayBrand} ${hayModel} ${hayMpn} ${hayCat} ${hayPreset} ${hayAliases}`;

      const hasSearchTok = (hay, tk) => {
        if (tk === 'tape' || tk === 'tapes') {
          const clean = hay.replace(/\btaper(?:ed|ing|s)?\b/g, '');
          return /(?:^|[^a-z0-9])tapes?(?:[^a-z0-9]|$)|tapemeasure/.test(clean);
        }
        return hay.includes(tk);
      };

      let score = 0;
      // Direct phrase matches
      if (hayMpn === q) score += 120;
      else if (hasSearchTok(hayMpn, q)) score += 85;
      if (hayBrand.startsWith(q)) score += 65;
      if (hasSearchTok(hayModel, q)) score += 60;
      if (hasSearchTok(hayAliases, q)) score += 50;
      if (hasSearchTok(hayCat, q)) score += 40;

      // Token matches
      let matchedTokens = 0;
      for (const tk of tokens) {
        if (hasSearchTok(hayMpn, tk)) { score += 35; matchedTokens++; }
        else if (hasSearchTok(hayBrand, tk)) { score += 28; matchedTokens++; }
        else if (hasSearchTok(hayModel, tk)) { score += 25; matchedTokens++; }
        else if (hasSearchTok(hayAliases, tk)) { score += 20; matchedTokens++; }
        else if (hasSearchTok(hayCat, tk) || hasSearchTok(hayPreset, tk)) { score += 15; matchedTokens++; }
        else if (hasSearchTok(fullHay, tk)) { score += 8; matchedTokens++; }
      }

      if (matchedTokens < tokens.length) {
        score = Math.floor(score * 0.25);
      }
      return { tool, score };
    })
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score);

    return scored.map(s => s.tool);
  }

  // Store Navigation Categories (Shop dropdown + Amazon-style catalog tabs)
  const STORE_CATEGORIES = [
    { id: 'all', name: 'All Products', shortName: 'All', subtitle: 'Browse modular ULAW holsters and accessories.', searchPlaceholder: 'Search holsters, accessories...' },
    { id: 'holsters', name: 'Holsters', shortName: 'Holsters', subtitle: 'Modular ULAW wave-spring tool holsters & clamp inserts.', searchPlaceholder: 'e.g. screwdriver holster' },
    { id: 'accessories', name: 'Accessories', shortName: 'Accessories', subtitle: 'Mounting clips, dividers, and modular ULAW add-ons.', searchPlaceholder: 'Search for accessories...' }
    // Uncomment when ready to sell rigs or tools:
    // , { id: 'belts', name: 'Rigs', shortName: 'Rigs', subtitle: 'Rigid MOLLE belts and rigs built for zero-sag tool carry.', searchPlaceholder: 'Search for rigs...' }
    // , { id: 'tools', name: 'Tools', shortName: 'Tools', subtitle: 'The best holstering tools built to pair with ULAW holsters.', searchPlaceholder: 'Search for tools...' }
  ];

  // Amazon-style Storefront Catalog Listings (23 items across 4 categories)
  const CATALOG_PRODUCTS = [
    // --- HOLSTERS ---
    {
      id: 'ulaw-cant-find-tool',
      category: 'holsters',
      name: "Can't Find Your Tool? (Add Tool)",
      price: 15,
      priceDisplay: '$15',
      badge: 'CUSTOM FIT',
      action: 'build',
      isUlawHolster: true,
      image: __dbAsset('ulaw-belt-hero-studio-white.jpg'),
      summary: 'Enter any tool brand, model, or part number and we custom-fit a ULAW holster for it.',
      specs: ['Any Brand / Model / Part #', 'MOLLE, Belt Clip, or Mag Pouch', 'Full Holster or Clamp Only']
    },
    {
      id: 'ulaw-screwdriver-holster',
      category: 'holsters',
      name: 'ULAW Screwdriver Holster',
      price: 9,
      priceDisplay: '$9',
      dealBadge: 'HUGE DEAL · BOGO',
      action: 'product',
      presetToolType: 'Screwdriver',
      isUlawHolster: true,
      image: __dbAsset('ulaw-tool-wera-kraftform-ph2-125-no-pouch.jpg'),
      summary: 'Long-blade stability for Klein, Wera, Wiha, Milwaukee, Insulated VDE, and fanned #2 screwdrivers.',
      specs: ['30 mm / 60 mm Fanned Lanes', 'N1 Tip Socket + S2 Backstop', 'Clamp Only Option']
    },
    {
      id: 'ulaw-pliers-holster',
      category: 'holsters',
      name: 'ULAW Pliers Holster',
      price: 11,
      priceDisplay: '$11',
      dealBadge: 'HUGE DEAL · BOGO',
      action: 'product',
      presetToolType: 'Pliers',
      isUlawHolster: true,
      image: __dbAsset('ulaw-tool-knipex-cobra-180-no-pouch.jpg'),
      summary: 'Zero-snag grip for Knipex Cobra, TwinGrip, Klein Linesman, and Milwaukee pliers, cutters & strippers.',
      specs: ['30 mm / 45 mm / 60 mm Fit', '15° Zero-Jam V-Channel', 'Clamp Only Option']
    },
    {
      id: 'ulaw-wrench-holster',
      category: 'holsters',
      name: 'ULAW Wrench Holster',
      price: 11,
      priceDisplay: '$11',
      dealBadge: 'HUGE DEAL · BOGO',
      action: 'product',
      presetToolType: 'Wrench',
      isUlawHolster: true,
      image: __dbAsset('ulaw-tool-knipex-7in-pliers-wrench-no-pouch.jpg'),
      summary: 'Rattle-free retention for Knipex & Milwaukee 7" Pliers Wrenches and Crescent 8" adjustable wrenches.',
      specs: ['45 mm / 60 mm Channel', 'Head-Up or Handle-Up', 'Clamp Only Option']
    },
    {
      id: 'ulaw-pipe-cutter-holster',
      category: 'holsters',
      name: 'ULAW Pipe Cutter Holster',
      price: 15,
      priceDisplay: '$15',
      dealBadge: 'HUGE DEAL · BOGO',
      action: 'product',
      presetToolType: 'Pipe Cutter',
      isUlawHolster: true,
      image: __dbAsset('ulaw-tool-milwaukee-1in-pipe-cutters-no-pouch.jpg'),
      summary: 'Deep 28 mm channel built for Milwaukee 1" close-quarters and ratcheting PVC/PEX pipe cutters.',
      specs: ['125×60×28 mm Deep Fit', '8 mm Outer Corner Fillets', 'Clamp Only Option']
    },
    {
      id: 'ulaw-hammer-holster',
      category: 'holsters',
      name: 'ULAW Hammer Holster',
      price: 15,
      priceDisplay: '$15',
      dealBadge: 'HUGE DEAL · BOGO',
      action: 'product',
      presetToolType: 'Hammer',
      isUlawHolster: true,
      image: __dbAsset('ulaw-tool-milwaukee-16oz-wood-hammer-head-only-no-pouch.jpg'),
      summary: '65 mm MOLLE head-only, open pass-through & 3-stage drop-leg holsters for 16 oz wooden and forged steel hammers.',
      specs: ['65 mm MOLLE Head-Only / Pass-Thru', 'Over-Center Bell Retention', 'Fits 16 oz Wood & Metal Hammers']
    },
    {
      id: 'ulaw-knife-holster',
      category: 'holsters',
      name: 'ULAW Utility Knife Holster',
      price: 9,
      priceDisplay: '$9',
      dealBadge: 'HUGE DEAL · BOGO',
      action: 'product',
      presetToolType: 'Utility Knife',
      isUlawHolster: true,
      image: __dbAsset('ulaw-tool-milwaukee-fastback-1505-no-pouch.jpg'),
      summary: 'One-handed draw engineered for Milwaukee FASTBACK (1500/1501/1502/1505) and Stanley 99E knives.',
      specs: ['30 mm / 60 mm Fit', 'Clears Blade Release Button', 'Clamp Only Option']
    },
    {
      id: 'ulaw-scissors-holster',
      category: 'holsters',
      name: 'ULAW Scissors & Shears Holster',
      price: 9,
      priceDisplay: '$9',
      dealBadge: 'HUGE DEAL · BOGO',
      action: 'product',
      presetToolType: 'Scissors & Shears',
      isUlawHolster: true,
      image: __dbAsset('ulaw-tool-milwaukee-9in-jobsite-scissors-no-pouch.jpg'),
      summary: 'Tapered & Long-Bow retention for Milwaukee 9" jobsite scissors, offset scissors, and SK 8"/9" shop shears.',
      specs: ['30 mm / 45 mm Channel', 'Long-Bow Anti-Twist Option', 'Clamp Only Option']
    },
    {
      id: 'ulaw-multitool-holster',
      category: 'holsters',
      name: 'ULAW Multi-Tool Holster',
      price: 10,
      priceDisplay: '$10',
      dealBadge: 'HUGE DEAL · BOGO',
      action: 'product',
      presetToolType: 'Multi-Tool',
      isUlawHolster: true,
      image: __dbAsset('ulaw-tool-leatherman-wave-plus-no-pouch.jpg'),
      summary: 'Flush-seated retention for Leatherman Wave+, ARC, FREE P4, Skeletool, and Victorinox.',
      specs: ['100 mm Compact Height', '30+ mm Top Finger Purchase', 'Clamp Only Option']
    },
    {
      id: 'ulaw-marker-holster',
      category: 'holsters',
      name: 'ULAW Marker Holster',
      price: 9,
      priceDisplay: '$9',
      dealBadge: 'HUGE DEAL · BOGO',
      action: 'product',
      presetToolType: 'Marker',
      isUlawHolster: true,
      image: __dbAsset('ulaw-tool-milwaukee-inkzall-marker-no-pouch.jpg'),
      summary: 'Airtight nib-seal & tapered retention for Milwaukee Inkzall, Pica BIG Ink (+ TPU funnel bushing), Pica Visor & Sharpie PRO.',
      specs: ['Integral or TPU 95A Nib Seal', '100 / 125 mm 30 mm Channel', 'Clamp Only Option']
    },
    {
      id: 'ulaw-pencil-holster',
      category: 'holsters',
      name: 'ULAW Carpenter Pencil Holster',
      price: 9,
      priceDisplay: '$9',
      dealBadge: 'HUGE DEAL · BOGO',
      action: 'product',
      presetToolType: 'Carpenter Pencil',
      isUlawHolster: true,
      image: __dbAsset('ulaw-tool-pica-dry-3030-no-pouch.jpg'),
      summary: 'Snug tapered retention for Pica-Dry automatic pencils (8° fanned 2-lane) and flat octagonal carpenter pencils.',
      specs: ['30 mm Channel', '28° V-Channel / Fanned Fit', 'Clamp Only Option']
    },
    {
      id: 'ulaw-tape-holster',
      category: 'holsters',
      name: 'ULAW Tape Measure Holster',
      price: 15,
      priceDisplay: '$15',
      dealBadge: 'HUGE DEAL · BOGO',
      action: 'product',
      presetToolType: 'Tape Measure',
      isUlawHolster: true,
      image: __dbAsset('ulaw-tool-stabila-bm300-25ft-no-pouch.jpg'),
      summary: 'Low-profile 65 mm MOLLE & Wide Belt Clip holsters for Milwaukee 25 ft / 16 ft Wide, Stanley FatMax 25 ft & Stabila tapes.',
      specs: ['MOLLE or Wide Belt Clip', 'Compact Front Dual-Wave Clamp', '16 ft & 25 ft Calibrated Models']
    },
    {
      id: 'ulaw-level-holster',
      category: 'holsters',
      name: 'ULAW Torpedo Level Holster',
      price: 11,
      priceDisplay: '$11',
      dealBadge: 'HUGE DEAL · BOGO',
      action: 'product',
      presetToolType: 'Torpedo Level',
      isUlawHolster: true,
      image: __dbAsset('ulaw-tool-stabila-torpedo-level-81sm-no-pouch.jpg'),
      summary: 'Protected rattle-free carry in slim 45 mm or 60 mm channels for Stabila 81SM, Milwaukee Billet & Empire torpedo levels.',
      specs: ['45 mm / 60 mm Channel', 'Protective Channel Walls', 'Clamp Only Option']
    },
    {
      id: 'ulaw-chisel-holster',
      category: 'holsters',
      name: 'ULAW Wood Chisel Holster',
      price: 9,
      priceDisplay: '$9',
      dealBadge: 'HUGE DEAL · BOGO',
      action: 'product',
      presetToolType: 'Wood Chisel',
      isUlawHolster: true,
      image: __dbAsset('ulaw-tool-buck-bros-wood-chisel-3-4-no-pouch.jpg'),
      summary: 'Edge-safe retention for Buck Bros., Narex, and bevel-edge wood chisels.',
      specs: ['30 mm Channel', 'Blade-Safe Tang Grip', 'Clamp Only Option']
    },

    // --- ACCESSORIES ---
    {
      id: 'acc-molle-clips',
      category: 'accessories',
      name: 'MOLLE / PALS Mounting Clips (2-Pack)',
      price: 12,
      priceDisplay: '$12',
      badge: 'HARDWARE',
      action: 'item',
      isUlawHolster: false,
      image: __dbAsset('ulaw-belt-hero-hammer-side.jpg'),
      imageFit: 'cover',
      summary: 'Locking quick-weave clips for attaching ULAW channels cleanly to MOLLE tool belts and rigs.',
      description: 'Mount any ULAW modular channel directly onto standard PALS/MOLLE webbing with zero wobble. Sold as a pair with retention tabs.',
      specs: ['Fits standard 1" PALS/MOLLE webbing', 'Sold as a 2-pack', 'Tool-free locking weave'],
      optionLabel: 'Color',
      options: ['Matte Black', 'Ranger Green', 'Coyote Tan']
    },
    {
      id: 'acc-belt-clip',
      category: 'accessories',
      name: 'Spring-Steel Belt Clip Kit',
      price: 8,
      priceDisplay: '$8',
      badge: 'MOUNTING',
      action: 'item',
      isUlawHolster: false,
      image: __dbAsset('ulaw-belt-hero-edc-side.jpg'),
      imageFit: 'cover',
      summary: 'Standard & Wide heat-treated spring-steel belt clip hardware for direct 1.5"–2" belt carry.',
      description: 'Low-profile tempered Weaver spring-steel belt clip kit engineered for everyday carry and 25 ft tape measure holsters with positive detent lock.',
      specs: ['Fits 1.5" to 2.0" work belts', 'Black oxide corrosion-resistant finish', 'Standard & Wide clip options'],
      optionLabel: 'Clip Style',
      options: ['Standard Clip (30–60 mm Holsters)', 'Wide Clip (Tape Measure Holsters)']
    },
    {
      id: 'acc-divider-3030',
      category: 'accessories',
      name: '30/30 Channel Divider Insert',
      price: 6,
      priceDisplay: '$6',
      badge: 'MODULAR',
      action: 'item',
      isUlawHolster: false,
      image: __dbAsset('ulaw-hero-lineup.jpg'),
      imageFit: 'cover',
      summary: 'Drop-in semicircular bullnose divider that splits a 60 mm channel into dual 30 mm lanes.',
      description: 'Convert any 60 mm ULAW channel to run two 30 mm clamps side by side without snagging tool tips during re-holstering.',
      specs: ['1.0 mm bullnose anti-snag profile', 'Fits 100 / 125 / 150 mm channels', 'High-strength PETG'],
      optionLabel: 'Height',
      options: ['100 mm', '125 mm', '150 mm']
    },
    {
      id: 'acc-nib-seal',
      category: 'accessories',
      name: 'Marker Nib Seal / TPU Funnel Bushing',
      price: 7,
      priceDisplay: '$7',
      badge: 'ADD-ON',
      action: 'item',
      isUlawHolster: false,
      image: __dbAsset('ulaw-marker-125x30.jpg'),
      summary: 'Airtight v2 nib seal insert or snap-in TPU 95A funnel bushing keeps uncapped jobsite markers wet.',
      description: 'Replaceable airtight marker seal engineered for Pica BIG Ink® and Milwaukee INKZALL™ deep-hole and jobsite markers — available in rigid PETG or flexible TPU 95A funnel bushing.',
      specs: ['Fits Pica BIG Ink® & Milwaukee INKZALL™', 'PETG integral or TPU 95A snap-in bushing', 'Drop-in ULAW 100×30 clamp fit'],
      optionLabel: 'Fitment',
      options: ['Pica BIG Ink (TPU 95A)', 'Milwaukee INKZALL (TPU 95A)', 'Universal PETG Seal Cup']
    },

    // --- BELTS ---
    {
      id: 'belt-condor-lcs-vector',
      category: 'belts',
      name: 'Condor LCS Vector Belt',
      price: 47,
      priceDisplay: '$47',
      badge: 'FLAGSHIP',
      action: 'item',
      isUlawHolster: false,
      image: __dbAsset('condor-lcs-vector-black.png'),
      imageFit: 'contain',
      gallery: [
        { src: __dbAsset('condor-lcs-vector-black.png'), alt: 'Condor LCS Vector Belt in Black', fit: 'contain' },
        { src: __dbAsset('condor-lcs-vector-coyote.png'), alt: 'Condor LCS Vector Belt in Coyote Brown', fit: 'contain' },
        { src: __dbAsset('condor-lcs-vector-olive.png'), alt: 'Condor LCS Vector Belt in Olive Drab', fit: 'contain' },
        { src: __dbAsset('condor-lcs-vector-velcro.png'), alt: 'Condor LCS Vector Belt removable anti-slip inner pad detail', fit: 'contain' },
        { src: __dbAsset('ulaw-belt-hero-studio-white.jpg'), alt: 'Condor LCS Vector Belt outfitted with ULAW modular holsters', fit: 'contain' }
      ],
      summary: '2" rigid scuba-webbing tactical belt with Condor laser-cut LCS MOLLE slots and self-aligning magnetic buckle.',
      description: 'Official Condor Outdoor LCS Vector Belt (Style 121304) featuring proprietary laser-cut MOLLE exterior slots, a 2-inch self-aligning side-release magnetic buckle, reinforced scuba webbing core, and a removable anti-slip inner pad that swaps cleanly with a hook-and-loop inner belt.',
      specs: ['2" scuba-reinforced rigid webbing', 'Proprietary Condor LCS laser-cut MOLLE', '2" self-aligning magnetic Vector buckle', 'Removable anti-slip inner pad (Style 121304)'],
      optionLabel: 'Size',
      recommendedMount: 'Laser Cut MOLLE',
      options: ['XS/S (26–28" Waist)', 'S/M (30–32" Waist)', 'M/L (34–36" Waist)', 'L/XL (38–40" Waist)', 'XL/XXL (42–44" Waist)']
    },
    {
      id: 'belt-kore-micro-molle',
      category: 'belts',
      name: 'KORE Essentials Micro MOLLE Battle Belt',
      price: 140,
      priceDisplay: '$140',
      badge: 'MICRO MOLLE',
      action: 'item',
      isUlawHolster: false,
      image: __dbAsset('kore-micro-molle-black.png'),
      imageFit: 'contain',
      gallery: [
        { src: __dbAsset('kore-micro-molle-black.png'), alt: 'KORE Essentials Micro MOLLE Battle Belt in Black', fit: 'contain' },
        { src: __dbAsset('kore-micro-molle-coyote.png'), alt: 'KORE Essentials Micro MOLLE Battle Belt in Coyote Brown', fit: 'contain' },
        { src: __dbAsset('kore-micro-molle-ranger.png'), alt: 'KORE Essentials Micro MOLLE Battle Belt in Ranger Green', fit: 'contain' }
      ],
      summary: '1.75" ratcheting Micro MOLLE battle belt with B1 quick-release aluminum buckle, Power-Core™ reinforcement, and 1.5" inner liner.',
      description: 'Two-part KORE Essentials 1.75" Micro MOLLE Battle Belt system combining a rigid Power-Core™ outer belt lined with precision Micro MOLLE webbing loops, a 1.5" hook-and-loop inner belt, and KORE\'s B1 ratcheting battle buckle with 20+ 1/4" micro-adjust positions.',
      specs: [
        '1.75" Power-Core™ rigid outer belt + 1.5" inner belt',
        'Micro MOLLE exterior webbing loops (zero holster shift)',
        'B1 powder-coated aluminum ratcheting buckle (1/4" micro-adjust)',
        'Cut-to-size fit (Standard 24–48" or XL 48–60" waist)'
      ],
      optionLabel: 'Size',
      recommendedMount: 'Micro MOLLE',
      options: ['Standard (Cut-to-Size 24–48" Waist)', 'XL (Cut-to-Size 48–60" Waist)']
    },
    {
      id: 'belt-operator-molle',
      category: 'belts',
      name: 'Operator 2-Piece MOLLE Tool Belt',
      price: 68,
      priceDisplay: '$68',
      badge: '2-PIECE',
      action: 'item',
      isUlawHolster: false,
      image: __dbAsset('ulaw-belt-hero-studio-white.jpg'),
      gallery: [
        { src: __dbAsset('ulaw-belt-hero-studio-white.jpg'), alt: 'Operator 2-Piece MOLLE Tool Belt studio view', fit: 'contain' },
        { src: __dbAsset('ulaw-belt-hero-jobsite.jpg'), alt: 'Operator 2-Piece MOLLE Tool Belt loaded on jobsite', fit: 'cover' },
        { src: __dbAsset('ulaw-belt-hero-studio-dark.jpg'), alt: 'Operator 2-Piece MOLLE Tool Belt dark studio view', fit: 'cover', pos: '72% center' },
        { src: __dbAsset('ulaw-belt-hero-hammer-side.jpg'), alt: 'Pliers, level, and hammer side carry', fit: 'cover' },
        { src: __dbAsset('ulaw-belt-hero-edc-side.jpg'), alt: 'Tape measure, marker, knife, and pliers side carry', fit: 'cover' }
      ],
      summary: 'Rigid two-piece inner/outer MOLLE work belt engineered for zero-sag ULAW carry.',
      description: 'Purpose-built two-piece trades belt pairing a low-profile loop inner belt with a reinforced laser-cut MOLLE outer belt that locks ULAW holsters tight to your hip.',
      specs: ['2" rigid composite-core outer belt', 'Laser-cut PALS/MOLLE slots', 'Quick-release aluminum buckle'],
      optionLabel: 'Size',
      recommendedMount: 'Laser Cut MOLLE',
      options: ['Small (28–32")', 'Medium (32–36")', 'Large (36–40")', 'XL (40–44")']
    },
    {
      id: 'belt-inner-loop',
      category: 'belts',
      name: 'Low-Profile Inner Loop Belt',
      price: 24,
      priceDisplay: '$24',
      action: 'item',
      isUlawHolster: false,
      image: __dbAsset('ulaw-belt-hero-studio-dark.jpg'),
      imageFit: 'cover',
      imagePos: '72% center',
      gallery: [
        { src: __dbAsset('ulaw-belt-hero-studio-dark.jpg'), alt: 'Low-Profile Inner Loop Belt dark studio view', fit: 'cover', pos: '72% center' },
        { src: __dbAsset('ulaw-belt-hero-studio-white.jpg'), alt: 'Inner and outer MOLLE belt studio view', fit: 'contain' },
        { src: __dbAsset('ulaw-belt-hero-jobsite.jpg'), alt: 'Inner and outer belt system on jobsite', fit: 'cover' }
      ],
      summary: 'Comfortable 1.5" hook-and-loop inner belt that threads through standard work pants.',
      description: 'Replacement or spare inner loop belt designed to anchor any 2" outer MOLLE tool belt cleanly without bulky buckles.',
      specs: ['1.5" width fits standard belt loops', 'Full-length loop face', 'Lay-flat overlap closure'],
      optionLabel: 'Size',
      recommendedMount: 'Belt Clip',
      options: ['Small (28–32")', 'Medium (32–36")', 'Large (36–40")', 'XL (40–44")']
    },
    {
      id: 'belt-edc-work',
      category: 'belts',
      name: 'Compact 1.5" EDC Trades Belt',
      price: 42,
      priceDisplay: '$42',
      action: 'item',
      isUlawHolster: false,
      image: __dbAsset('ulaw-belt-hero-edc-side.jpg'),
      imageFit: 'cover',
      gallery: [
        { src: __dbAsset('ulaw-belt-hero-edc-side.jpg'), alt: 'Compact 1.5" EDC Trades Belt side loadout', fit: 'cover' },
        { src: __dbAsset('ulaw-belt-hero-jobsite.jpg'), alt: 'Trades belt loaded on jobsite workbench', fit: 'cover' },
        { src: __dbAsset('ulaw-belt-hero-studio-white.jpg'), alt: 'Trades belt studio view', fit: 'contain' }
      ],
      summary: 'Reinforced everyday work belt built for clip-on holsters and light loadouts.',
      description: 'Stiffened nylon-core everyday carry belt that prevents rollover under pliers, knives, and ULAW clip holsters.',
      specs: ['1.5" stiffened webbing', 'Micro-adjust low-profile buckle', 'Zero sag under daily tools'],
      optionLabel: 'Size',
      recommendedMount: 'Belt Clip',
      options: ['Small (28–32")', 'Medium (32–36")', 'Large (36–40")', 'XL (40–44")']
    },

    // --- TOOLS ---
    {
      id: 'tool-knipex-cobra-180',
      category: 'tools',
      name: 'Knipex Cobra® 7-1/4" Pliers (87 01 180)',
      price: 38,
      priceDisplay: '$38',
      badge: 'ULAW TESTED',
      action: 'item',
      isUlawHolster: false,
      image: __dbAsset('ulaw-tool-knipex-cobra-180-tool-only.jpg'),
      summary: 'Push-button water pump pliers calibrated for the ULAW 150×60 holster.',
      description: 'German-forged Knipex Cobra 180 mm water pump pliers with induction-hardened teeth and fast push-button adjustment.',
      specs: ['Part # 87 01 180', '7-1/4" (180 mm) length', 'Pairs with 150×60 ULAW Holster']
    },
    {
      id: 'tool-wera-ph2',
      category: 'tools',
      name: 'Wera Kraftform Plus PH2 × 125 mm',
      price: 14,
      priceDisplay: '$14',
      badge: 'ULAW TESTED',
      action: 'item',
      isUlawHolster: false,
      image: __dbAsset('ulaw-tool-wera-kraftform-ph2-125-tool-only.jpg'),
      summary: 'Lasertip #2 Phillips screwdriver calibrated for ULAW 30 mm channels.',
      description: 'Ergonomic Kraftform Plus 350 PH2 screwdriver with micro-rough Lasertip grip that bites into screw heads.',
      specs: ['Part # 05008720001', 'PH2 × 125 mm shank', 'Pairs with 150×30 ULAW Holster']
    },
    {
      id: 'tool-milwaukee-fastback',
      category: 'tools',
      name: 'Milwaukee FASTBACK™ 6-in-1 Utility Knife',
      price: 22,
      priceDisplay: '$22',
      badge: 'ULAW TESTED',
      action: 'item',
      isUlawHolster: false,
      image: __dbAsset('ulaw-tool-milwaukee-fastback-1505-tool-only.jpg'),
      summary: 'One-handed press-and-flip folding utility knife with built-in bit driver.',
      description: 'Jobsite staple featuring one-handed blade opening, tool-free blade changes, wire stripper, and fold-out 1/4" bit holder.',
      specs: ['Part # 48-22-1505', '6-in-1 folding utility knife', 'Pairs with 125×30 ULAW Holster']
    },
    {
      id: 'tool-pica-dry',
      category: 'tools',
      name: 'Pica-Dry® Longlife Automatic Pencil (3030)',
      price: 18,
      priceDisplay: '$18',
      badge: 'ULAW TESTED',
      action: 'item',
      isUlawHolster: false,
      image: __dbAsset('ulaw-tool-pica-dry-3030-tool-only.jpg'),
      summary: 'Deep-hole construction pencil calibrated for tapered ULAW 30 mm holsters.',
      description: 'Heavy-duty refillable construction marker with integrated sharpener and dust/moisture protection.',
      specs: ['Part # 3030', '2.8 mm universal graphite lead', 'Pairs with 125×30 ULAW Holster']
    }
  ];

  return {
    TOOLS,
    BRANDS,
    CATEGORIES,
    STORE_CATEGORIES,
    CATALOG_PRODUCTS,
    ULAW_WIDTH_OPTIONS,
    MAG_POUCH_OPTIONS,
    DEFAULT_HOLSTER_IMAGE,
    STREAM_ITEMS,
    PRODUCT_GALLERY,
    getRecommendedChannelId,
    getClampOnlyPrice,
    computeUlawConfiguration,
    searchTools
  };
})();
