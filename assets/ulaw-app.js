/* ==========================================================================
   DELTA BRAVO — ULAW HOLSTER CONTROLLER (MINIMAL SHOPIFY-PORTABLE JS)
   ========================================================================== */

(function () {
  const {
    TOOLS,
    BRANDS,
    MOUNTS = [],
    ULAW_WIDTH_OPTIONS,
    MAG_POUCH_OPTIONS,
    STREAM_ITEMS,
    PRODUCT_GALLERY,
    DEFAULT_HOLSTER_IMAGE: CATALOG_DEFAULT_HOLSTER_IMAGE,
    STORE_CATEGORIES = [],
    CATALOG_PRODUCTS = [],
    getRecommendedChannelId,
    getValidMounts,
    getMountById,
    isCustomChannelTool: catalogIsCustomChannelTool,
    getClampOnlyPrice = (p => Math.round((Number(p) || 0) * 0.5 * 2) / 2),
    getToolDisplayConfig,
    searchTools
  } = window.ULAW_CATALOG;

  const SF_V1 = window.ULAW_STOREFRONT_V1 || {};
  const getPairedLaneVariants = SF_V1.getPairedLaneVariants || (() => ({ hasPair: false, single: null, dual: null }));
  const resolveStockKeyForSelection = SF_V1.resolveStockKeyForSelection || (() => 'PRINT_ON_DEMAND_CUSTOM');
  const normalizeStockSnapshot = SF_V1.normalizeStockSnapshot || ((r) => r || { schemaVersion: 'v1', liveStockActive: false, generatedAt: '', byStockKey: {} });
  const resolveFulfillmentBadge = SF_V1.resolveFulfillmentBadge || (() => ({ code: 'made_to_order', label: 'Made to Order', tone: 'neutral', inStock: true }));
  const buildDesignChallengeV1 = SF_V1.buildDesignChallengeV1 || ((i) => Object.assign({ schemaVersion: 'v1' }, i));
  const buildCanonicalCartProperties = SF_V1.buildCanonicalCartProperties || (() => ({ _ulaw_schema: 'v1' }));
  const inferPreselectionFromQuery = SF_V1.inferPreselectionFromQuery || (() => ({ matched: false, hits: [], tool: null, brand: '', category: '' }));

  function isCustomChannelTool(tool) {
    if (typeof catalogIsCustomChannelTool === 'function') {
      return catalogIsCustomChannelTool(tool);
    }
    return Boolean(tool && (tool.category === 'Hammers' || tool.isHammer || tool.defaultClampDepth > 24 || tool.defaultChannelWidth > 60));
  }

  const DEFAULT_HOLSTER_IMAGE = CATALOG_DEFAULT_HOLSTER_IMAGE || (PRODUCT_GALLERY && PRODUCT_GALLERY[0] && PRODUCT_GALLERY[0].src) || TOOLS[0].image;

  function isProductImagesEnabled() {
    return window.ULAW_SHOW_IMAGES === true;
  }

  function getEffectiveProductPrice(cfg, isClampOnly) {
    if (!cfg) return 0;
    return isClampOnly ? getClampOnlyPrice(cfg.unitPrice) : cfg.unitPrice;
  }

  // Simple Tool Names for Home & Product Search Autofill (e.g. "Screwdriver")
  const TOOL_TYPES = [
    {
      name: 'Screwdriver',
      category: 'Screwdrivers',
      keywords: ['screwdriver', 'screwdrivers', 'driver', 'phillips', 'flathead', 'slotted', 'kraftform', 'picofinish', 'stubby', 'ratcheting', 'insulated', 'vde', 'fanned', 'bolster', '#2x100', '#2x125']
    },
    {
      name: 'Pliers',
      category: 'Pliers & Wrenches',
      keywords: ['pliers', 'plier', 'cobra', 'twingrip', 'linesman', 'lineman', 'needle nose', 'diagonal', 'cutters', 'dykes', 'channellock', 'wire stripper', 'stripper', 'slip-joint', 'slip joint', '6101', '6106', '6107', '6206']
    },
    {
      name: 'Wrench',
      category: 'Pliers & Wrenches',
      keywords: ['wrench', 'wrenches', 'crescent', 'adjustable wrench', 'spud', 'pliers wrench', 'plier wrench', '86 03 180', '48-22-6407', 'smooth jaw']
    },
    {
      name: 'Pipe Cutter',
      category: 'Pipe Cutters',
      keywords: ['pipe cutter', 'pipe cutters', 'tubing cutter', 'pvc cutter', 'pex cutter', 'copper cutter', '48-22-4200']
    },
    {
      name: 'Hammer',
      category: 'Hammers',
      keywords: ['hammer', 'hammers', 'claw hammer', 'framing hammer', '16oz', 'wooden hammer', 'metal hammer', 'drop-leg', 'drop leg', 'pass-through', 'lo-rider', 'head-only', '48-22-9018', 'mallet']
    },
    {
      name: 'Utility Knife',
      category: 'Utility & Folding Knives',
      keywords: ['utility knife', 'knife', 'knives', 'fastback', 'box cutter', 'blade', '99e', 'folding knife', '1501', '1502', 'blade storage', 'flip knife']
    },
    {
      name: 'Scissors & Shears',
      category: 'Utility & Folding Knives',
      keywords: ['scissors', 'shears', 'snips', 'offset scissors', 'sk shears', 'sk 8in', 'sk 9in', '9inch scissors', 'shop shears']
    },
    {
      name: 'Multi-Tool',
      category: 'Multi-Tools',
      keywords: ['multi-tool', 'multitool', 'leatherman', 'wave', 'arc', 'skeletool', 'swisstool', 'victorinox']
    },
    {
      name: 'Marker',
      category: 'Markers & Pencils',
      keywords: ['marker', 'markers', 'sharpie', 'ink', 'pica big', 'permanent marker', 'inkzall', 'visor', 'pica visor', 'tpu', 'nib seal', '48-22-3100']
    },
    {
      name: 'Carpenter Pencil',
      category: 'Markers & Pencils',
      keywords: ['pencil', 'pencils', 'carpenter pencil', 'pica-dry', 'pica dry']
    },
    {
      name: 'Tape Measure',
      category: 'Tape Measures & Levels',
      keywords: ['tape measure', 'tape', 'fatmax', 'powerlock', 'stud', 'bm 300', '33-725', '1025m', '1216m', 'wide blade', 'stabila 16ft']
    },
    {
      name: 'Torpedo Level',
      category: 'Tape Measures & Levels',
      keywords: ['level', 'torpedo', 'torpedo level', 'spirit level', 'stabila', 'empire', '81sm', 'billet', '48-22-5107', '45mm']
    },
    {
      name: 'Wood Chisel',
      category: 'Woodworking & Chisels',
      keywords: ['chisel', 'chisels', 'wood chisel', 'bevel-edge', 'buck bros', 'narex']
    },
    {
      name: 'Fastener Dispenser',
      category: 'Fastener Dispensers',
      keywords: ['fastener', 'dispenser', 'screw', 'screws', 'nail', 'nails', 'pez', 'elevator', 'clamshell', 'flex-jaw']
    },
    {
      name: 'Accessory',
      category: 'Accessories',
      keywords: ['accessory', 'accessories', 'release button', 'button', 'bushing', 'clip']
    }
  ];

  function getToolTypeForTool(tool) {
    if (!tool) return TOOL_TYPES[0];
    if (tool.category === 'Fastener Dispensers' || tool.toolType === 'dispenser') {
      return TOOL_TYPES.find(t => t.name === 'Fastener Dispenser') || TOOL_TYPES[0];
    }
    if (tool.category === 'Accessories' || tool.toolType === 'accessory') {
      return TOOL_TYPES.find(t => t.name === 'Accessory') || TOOL_TYPES[0];
    }
    const m = (tool.model || '').toLowerCase();
    if (tool.category === 'Hammers' || tool.isHammer || m.includes('hammer')) {
      return TOOL_TYPES.find(t => t.name === 'Hammer') || TOOL_TYPES[0];
    }
    if (tool.category === 'Pipe Cutters' || m.includes('pipe cutter')) {
      return TOOL_TYPES.find(t => t.name === 'Pipe Cutter') || TOOL_TYPES[0];
    }
    if (m.includes('wrench')) return TOOL_TYPES.find(t => t.name === 'Wrench') || TOOL_TYPES[0];
    if (m.includes('scissor') || m.includes('shear')) return TOOL_TYPES.find(t => t.name === 'Scissors & Shears') || TOOL_TYPES[0];
    if (m.includes('pencil') || m.includes('pica-dry')) return TOOL_TYPES.find(t => t.name === 'Carpenter Pencil') || TOOL_TYPES[0];
    if (m.includes('level')) return TOOL_TYPES.find(t => t.name === 'Torpedo Level') || TOOL_TYPES[0];
    return TOOL_TYPES.find(t => t.category === tool.category) || TOOL_TYPES[0];
  }

  function getToolsForType(typeObj) {
    if (!typeObj) return TOOLS;
    if (typeObj.name === 'Hammer') {
      const m = TOOLS.filter(t => t.category === 'Hammers' || t.isHammer || (t.model || '').toLowerCase().includes('hammer'));
      if (m.length) return m;
    } else if (typeObj.name === 'Pipe Cutter') {
      const m = TOOLS.filter(t => t.category === 'Pipe Cutters' || (t.model || '').toLowerCase().includes('pipe cutter'));
      if (m.length) return m;
    } else if (typeObj.name === 'Wrench') {
      const m = TOOLS.filter(t => t.category === 'Pliers & Wrenches' && t.model.toLowerCase().includes('wrench'));
      if (m.length) return m;
    } else if (typeObj.name === 'Pliers') {
      const m = TOOLS.filter(t => t.category === 'Pliers & Wrenches' && !t.model.toLowerCase().includes('wrench'));
      if (m.length) return m;
    } else if (typeObj.name === 'Scissors & Shears') {
      const m = TOOLS.filter(t => t.category === 'Utility & Folding Knives' && (t.model.toLowerCase().includes('scissor') || t.model.toLowerCase().includes('shear')));
      if (m.length) return m;
    } else if (typeObj.name === 'Utility Knife') {
      const m = TOOLS.filter(t => {
        const ml = t.model.toLowerCase();
        return t.category === 'Utility & Folding Knives' && !ml.includes('scissor') && !ml.includes('shear');
      });
      if (m.length) return m;
    } else if (typeObj.name === 'Carpenter Pencil') {
      const m = TOOLS.filter(t => {
        const ml = t.model.toLowerCase();
        return t.category === 'Markers & Pencils' && (ml.includes('pencil') || ml.includes('pica-dry'));
      });
      if (m.length) return m;
    } else if (typeObj.name === 'Marker') {
      const m = TOOLS.filter(t => {
        const ml = t.model.toLowerCase();
        return t.category === 'Markers & Pencils' && !ml.includes('pencil') && !ml.includes('pica-dry');
      });
      if (m.length) return m;
    } else if (typeObj.name === 'Torpedo Level') {
      const m = TOOLS.filter(t => t.category === 'Tape Measures & Levels' && t.model.toLowerCase().includes('level'));
      if (m.length) return m;
    } else if (typeObj.name === 'Tape Measure') {
      const m = TOOLS.filter(t => t.category === 'Tape Measures & Levels' && !t.model.toLowerCase().includes('level'));
      if (m.length) return m;
    }
    const byCat = TOOLS.filter(t => t.category === typeObj.category);
    return byCat.length ? byCat : TOOLS;
  }

  function matchesSearchToken(hay, tok) {
    const h = String(hay || '').toLowerCase();
    const t = String(tok || '').toLowerCase();
    if (!t) return true;
    if (t === 'tape' || t === 'tapes') {
      const clean = h.replace(/\btaper(?:ed|ing|s)?\b/g, '');
      return /(?:^|[^a-z0-9])tapes?(?:[^a-z0-9]|$)|tapemeasure/.test(clean);
    }
    return h.includes(t);
  }

  function matchToolTypes(query) {
    const q = (query || '').trim().toLowerCase();
    if (!q) return TOOL_TYPES;

    const scored = TOOL_TYPES.map(typeObj => {
      const nameLower = typeObj.name.toLowerCase();
      let score = 0;
      if (nameLower === q) score += 120;
      else if (nameLower.startsWith(q)) score += 90;
      else if (matchesSearchToken(nameLower, q)) score += 70;

      for (const kw of typeObj.keywords) {
        if (kw === q) score += 80;
        else if (kw.startsWith(q)) score += 50;
        else if (matchesSearchToken(kw, q) || q.includes(kw)) score += 30;
      }

      // Also check if a user typed a brand or model belonging to this tool type
      const matchingTools = getToolsForType(typeObj);
      for (const t of matchingTools) {
        if (matchesSearchToken(t.brand, q) || matchesSearchToken(t.model, q) || matchesSearchToken(t.mpn, q)) {
          score += 25;
          break;
        }
      }
      return { typeObj, score };
    })
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score);

    return scored.map(s => s.typeObj);
  }

  function getDefaultPouchId(tool) {
    if (typeof getRecommendedChannelId === 'function') {
      return getRecommendedChannelId(tool);
    }
    if (!tool) return 'single_30_125';
    if (tool.isHammer || tool.defaultClampDepth > 24 || tool.defaultChannelWidth > 60) {
      return 'custom';
    }
    const hRaw = parseInt(tool.defaultChannelHeight, 10) || 125;
    const h = hRaw <= 100 ? 100 : (hRaw >= 150 ? 150 : 125);
    const prefix = tool.defaultChannelWidth >= 60 ? 'single_60' : (tool.defaultChannelWidth >= 45 ? 'single_45' : 'single_30');
    const id = `${prefix}_${h}`;
    if (Array.isArray(MAG_POUCH_OPTIONS) && MAG_POUCH_OPTIONS.length > 0) {
      return MAG_POUCH_OPTIONS.some(p => p.id === id) ? id : MAG_POUCH_OPTIONS[0].id;
    }
    return id;
  }

  const state = {
    view: 'home',
    query: '',
    results: [],
    activeIndex: -1,
    productQuery: '',
    productResults: [],
    productActiveIndex: -1,
    toolTypeName: '',
    activeCategoryChip: 'all',
    brand: '',
    toolId: '',
    variantKey: '',
    pouchId: 'single_30_125',
    heightOverride: 'auto',
    customWidthMm: 45,
    customImage: null,
    clampOnly: false,
    mount: '',
    mountId: '',
    byo: {
      source: 'customer_byo',
      brand: '',
      model: '',
      sku: '',
      category: 'Hand Tools',
      desiredMountId: 'molle-std',
      symptoms: ['missing_tool'],
      photoUrl: '',
      clampOnly: false,
      mount: 'MOLLE / Laser-Cut PALS',
      notes: '',
      challengeStatus: null
    },
    catalogCategory: 'holsters',
    catalogQuery: '',
    activeItemId: '',
    itemOption: '',
    itemImage: null,
    productReturnView: 'home',
    buildReturnView: 'product',
    cart: []
  };

  try {
    const saved = localStorage.getItem('db_ulaw_cart');
    if (saved) state.cart = JSON.parse(saved);
  } catch (e) {}

  function saveCart() {
    try {
      localStorage.setItem('db_ulaw_cart', JSON.stringify(state.cart));
    } catch (e) {}
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatPrice(val) {
    const num = Number(val);
    if (isNaN(num)) return '$0';
    return num % 1 === 0 ? `$${num.toFixed(0)}` : `$${num.toFixed(2)}`;
  }

  function escapeRegExp(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function highlightMatch(text, query) {
    if (!query || !query.trim()) return escapeHtml(text);
    const tokens = query.trim().split(/\s+/).filter(t => t.length >= 1);
    if (!tokens.length) return escapeHtml(text);
    const rx = new RegExp(`(${tokens.map(escapeRegExp).join('|')})`, 'gi');
    return escapeHtml(text).replace(rx, '<mark>$1</mark>');
  }

  function getSelectedTool() {
    return state.toolId ? (TOOLS.find(t => t.id === state.toolId) || null) : null;
  }

  function getActiveConfig() {
    const tool = getSelectedTool();
    return tool ? getToolDisplayConfig(tool, state.variantKey || undefined) : null;
  }

  function resolveMountObjFromState(product) {
    const valid = (typeof getValidMounts === 'function') ? getValidMounts(product) : MOUNTS;
    if (state.mountId) {
      const exact = valid.find(m => m.id === state.mountId);
      if (exact) return exact;
    }
    if (state.mount) {
      const labelMatch = valid.find(m =>
        m.label === state.mount ||
        m.shortLabel === state.mount ||
        (Array.isArray(m.legacyLabels) && m.legacyLabels.includes(state.mount))
      );
      if (labelMatch) return labelMatch;
    }
    return null;
  }

  function syncMountFromObj(mountObj) {
    if (!mountObj) {
      state.mountId = '';
      state.mount = '';
      return;
    }
    state.mountId = mountObj.id;
    state.mount = mountObj.label;
  }

  function getCategoryChipDefs() {
    const counts = new Map();
    TOOLS.forEach(t => {
      const cat = String(t.category || 'Other');
      counts.set(cat, (counts.get(cat) || 0) + 1);
    });
    const ordered = Array.from(counts.keys()).sort();
    return [{ id: 'all', label: 'All' }, ...ordered.map(c => ({ id: c, label: c }))];
  }

  function renderCategoryChips() {
    const el = document.getElementById('db-category-chips');
    if (!el) return;
    const chips = getCategoryChipDefs();
    el.innerHTML = chips.map(c => `
      <button type="button" class="db-cat-chip ${state.activeCategoryChip === c.id ? 'is-active' : ''}" data-chip-cat="${escapeHtml(c.id)}" aria-pressed="${state.activeCategoryChip === c.id}">
        ${escapeHtml(c.label)}
      </button>
    `).join('');
    el.querySelectorAll('[data-chip-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-chip-cat') || 'all';
        state.activeCategoryChip = cat;
        state.toolTypeName = '';
        state.brand = '';
        state.toolId = '';
        state.variantKey = '';
        const searchEl = document.getElementById('db-product-search-v1');
        updateProductAutocomplete(searchEl ? searchEl.value : '');
        renderProductPage();
      });
    });
  }

  // ==========================================================================
  // VIEW NAVIGATION
  // ==========================================================================
  function showView(viewName, opts) {
    state.view = viewName;
    document.querySelector('.db-shopify-wrapper')?.classList.toggle('is-home-view', viewName === 'home');
    document.getElementById('view-home')?.classList.toggle('is-visible', viewName === 'home');
    document.getElementById('view-catalog')?.classList.toggle('is-visible', viewName === 'catalog');
    document.getElementById('view-product')?.classList.toggle('is-visible', viewName === 'product');
    document.getElementById('view-build')?.classList.toggle('is-visible', viewName === 'build');
    document.getElementById('view-item')?.classList.toggle('is-visible', viewName === 'item');
    document.getElementById('view-about')?.classList.toggle('is-visible', viewName === 'about');
    document.getElementById('view-contact')?.classList.toggle('is-visible', viewName === 'contact');
    document.getElementById('view-rig-builder')?.classList.toggle('is-visible', viewName === 'rig-builder');

    const isShopView = viewName === 'catalog' || viewName === 'product' || viewName === 'build' || viewName === 'item';
    document.getElementById('db-nav-shop-btn')?.classList.toggle('is-active', isShopView);
    document.getElementById('db-nav-rig-btn')?.classList.toggle('is-active', viewName === 'rig-builder');
    document.getElementById('db-nav-about-btn')?.classList.toggle('is-active', viewName === 'about');
    document.getElementById('db-nav-contact-btn')?.classList.toggle('is-active', viewName === 'contact');

    window.scrollTo(0, 0);

    if (viewName === 'product') {
      const backBtn = document.getElementById('db-back-btn');
      if (backBtn) {
        backBtn.innerHTML = state.productReturnView === 'catalog' ? '&larr; Back to Holsters' : '&larr; Home';
      }
      renderProductPage();
    } else if (viewName === 'build') {
      const buildBackBtn = document.getElementById('db-build-back-btn');
      if (buildBackBtn) {
        buildBackBtn.innerHTML = state.buildReturnView === 'catalog' ? '&larr; Back to Holsters' : '&larr; Back to ULAW Holster';
      }
      renderBuildPage();
    } else if (viewName === 'catalog') {
      renderCatalogPage();
    } else if (viewName === 'item') {
      renderItemPage();
    } else if (viewName === 'rig-builder') {
      window.ULAW_RIG_BUILDER?.onShow();
    } else {
      closeAutocomplete();
    }

    let targetHash = '#home';
    let targetTitle = 'DELTA BRAVO — ULAW Tool Holsters';
    if (viewName === 'catalog') {
      const catInfo = getCategoryInfo(state.catalogCategory);
      targetHash = `#shop/${state.catalogCategory || 'holsters'}`;
      targetTitle = `Shop ${catInfo.name} — DELTA BRAVO`;
    } else if (viewName === 'product') {
      if (state.toolId) {
        targetHash = `#product?id=${encodeURIComponent(state.toolId)}`;
      } else if (state.toolTypeName) {
        targetHash = `#product?type=${encodeURIComponent(state.toolTypeName)}`;
      } else {
        targetHash = '#product';
      }
      targetTitle = `${state.toolTypeName ? 'ULAW ' + state.toolTypeName + ' Holster' : 'ULAW Holster'} — DELTA BRAVO`;
    } else if (viewName === 'build') {
      targetHash = '#build';
      targetTitle = "Can't Find Your Tool? — DELTA BRAVO";
    } else if (viewName === 'item') {
      const activeItem = CATALOG_PRODUCTS.find(p => p.id === state.activeItemId);
      targetHash = `#item/${encodeURIComponent(state.activeItemId || '')}`;
      targetTitle = `${activeItem ? activeItem.name : 'Product'} — DELTA BRAVO`;
    } else if (viewName === 'rig-builder') {
      targetHash = '#rig-builder';
      targetTitle = '3D Rig Builder — DELTA BRAVO';
    } else if (viewName === 'about') {
      targetHash = '#about';
      targetTitle = 'About — DELTA BRAVO';
    } else if (viewName === 'contact') {
      targetHash = '#contact';
      targetTitle = 'Contact Us — DELTA BRAVO';
    }
    document.title = targetTitle;
    if (!(opts && opts.fromHash) && window.location.hash !== targetHash) {
      try {
        window.history.pushState(null, '', targetHash);
      } catch (e) {}
    }
  }

  // ==========================================================================
  // HOME SEARCH & AUTOCOMPLETE (JUST THE TOOL NAME, E.G. "SCREWDRIVER")
  // ==========================================================================
  function updateAutocomplete(query) {
    state.query = query || '';
    const hasText = state.query.trim().length > 0;

    const clearBtn = document.getElementById('db-search-clear');
    if (clearBtn) clearBtn.classList.toggle('is-visible', hasText);

    const submitBtn = document.getElementById('db-search-submit');
    if (submitBtn) submitBtn.disabled = !hasText;

    const wrap = document.getElementById('db-search-wrap');
    const listEl = document.getElementById('db-autocomplete');
    if (!wrap || !listEl) return;

    if (!hasText) {
      wrap.classList.remove('is-open');
      state.results = [];
      state.activeIndex = -1;
      return;
    }

    const matches = matchToolTypes(state.query).slice(0, 6);
    state.results = matches;
    state.activeIndex = matches.length ? 0 : -1;

    if (!matches.length) {
      wrap.classList.remove('is-open');
      return;
    }

    // Autofill list showing ONLY the tool name (e.g. "Screwdriver")
    listEl.innerHTML = matches.map((typeObj, idx) => `
      <div class="db-ac-item ${idx === state.activeIndex ? 'is-active' : ''}" data-type-name="${escapeHtml(typeObj.name)}" data-idx="${idx}">
        <div class="db-ac-item__main">
          <span class="db-ac-item__name">${highlightMatch(typeObj.name, state.query)}</span>
        </div>
      </div>
    `).join('');

    wrap.classList.add('is-open');

    listEl.querySelectorAll('.db-ac-item').forEach(el => {
      el.addEventListener('mousedown', (e) => {
        e.preventDefault();
        selectToolTypeAndGo(el.getAttribute('data-type-name'));
      });
      el.addEventListener('mouseenter', () => {
        state.activeIndex = parseInt(el.getAttribute('data-idx'), 10);
        refreshActiveItem();
      });
    });
  }

  function refreshActiveItem() {
    document.querySelectorAll('#db-autocomplete .db-ac-item').forEach((el, idx) => {
      el.classList.toggle('is-active', idx === state.activeIndex);
    });
  }

  function closeAutocomplete() {
    document.getElementById('db-search-wrap')?.classList.remove('is-open');
  }

  // ==========================================================================
  // PRODUCT PAGE INSTANT SEARCH-FIRST TOOL FINDER (Brand, Model, MPN, Alias, Type)
  // ==========================================================================
  function updateProductAutocomplete(query) {
    state.productQuery = query || '';
    const hasText = state.productQuery.trim().length > 0;

    const clearBtn = document.getElementById('db-product-search-clear');
    if (clearBtn) clearBtn.classList.toggle('is-visible', hasText);

    const wrap = document.getElementById('db-product-search-wrap');
    const listEl = document.getElementById('db-product-autocomplete');
    if (!wrap || !listEl) return;

    if (!hasText) {
      wrap.classList.remove('is-open');
      state.productResults = [];
      state.productActiveIndex = -1;
      return;
    }

    let matches = (typeof searchTools === 'function')
      ? searchTools(state.productQuery, { category: state.activeCategoryChip }).slice(0, 12)
      : [];
    if (hasText && !matches.length && state.activeCategoryChip !== 'all' && typeof searchTools === 'function') {
      matches = searchTools(state.productQuery, { category: 'all' }).slice(0, 12);
    }
    state.productResults = matches;
    state.productActiveIndex = matches.length ? 0 : -1;

    // Auto-populate unambiguous Tool/Brand/Category menus live as the user types
    if (matches.length > 0) {
      const pre = inferPreselectionFromQuery(state.productQuery, {
        searchTools: () => matches,
        scopedTools: matches,
        allTools: matches,
      });
      if (pre.tool) {
        const typeObj = getToolTypeForTool(pre.tool);
        state.activeCategoryChip = pre.tool.category || 'all';
        state.toolTypeName = typeObj.name;
        state.brand = pre.tool.brand;
        state.toolId = pre.tool.id;
        state.variantKey = (pre.tool.variants && pre.tool.variants[0]) ? pre.tool.variants[0].variantKey : '';
        state.pouchId = getDefaultPouchId(pre.tool);
        state.heightOverride = 'auto';
        state.customWidthMm = pre.tool.defaultChannelWidth || 45;
        state.customImage = null;
        renderProductPage();
      } else if (pre.brand) {
        state.brand = pre.brand;
        if (pre.category) state.activeCategoryChip = pre.category;
        const uniqueTypes = Array.from(new Set(matches.map(t => getToolTypeForTool(t).name)));
        if (uniqueTypes.length === 1) state.toolTypeName = uniqueTypes[0];
        renderProductPage();
      }
    }

    if (!matches.length) {
      listEl.innerHTML = `
        <div class="db-ac-item" data-action="byo">
          <div class="db-ac-item__main">
            <span class="db-ac-item__name">Can't find "${escapeHtml(state.productQuery)}"? Submit a request &rarr;</span>
          </div>
        </div>
      `;
      wrap.classList.add('is-open');
      const byoItem = listEl.querySelector('[data-action="byo"]');
      byoItem?.addEventListener('mousedown', (e) => {
        e.preventDefault();
      });
      byoItem?.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openBuildForQuery(state.productQuery, 'product');
      });
      return;
    }

    listEl.innerHTML = matches.map((tool, idx) => {
      const betaBadge = tool.lifecycleStatus === 'made_to_order_beta'
        ? '<span class="db-ac-badge">Beta</span>'
        : '';
      const disp = tool.displayName || `${tool.brand} ${tool.model}`;
      const sub = [tool.category, tool.mpn ? `#${tool.mpn}` : ''].filter(Boolean).join(' · ');
      return `
        <div class="db-ac-item ${idx === state.productActiveIndex ? 'is-active' : ''}" data-tool-id="${escapeHtml(tool.id)}" data-idx="${idx}">
          <div class="db-ac-item__main">
            <span class="db-ac-item__name">${highlightMatch(disp, state.productQuery)}${betaBadge}</span>
            <span class="db-ac-item__meta">${escapeHtml(sub)}</span>
          </div>
        </div>
      `;
    }).join('');

    wrap.classList.add('is-open');

    listEl.querySelectorAll('.db-ac-item[data-tool-id]').forEach(el => {
      el.addEventListener('mousedown', (e) => {
        e.preventDefault();
      });
      el.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        applyToolByIdOnProductPage(el.getAttribute('data-tool-id'));
      });
      el.addEventListener('mouseenter', () => {
        state.productActiveIndex = parseInt(el.getAttribute('data-idx'), 10);
        refreshProductActiveItem();
      });
    });
  }

  function applyToolByIdOnProductPage(toolId) {
    const tool = TOOLS.find(t => t.id === toolId);
    if (!tool) return;
    const typeObj = getToolTypeForTool(tool);
    state.activeCategoryChip = tool.category || 'all';
    state.toolTypeName = typeObj.name;
    state.brand = tool.brand;
    state.toolId = tool.id;
    state.variantKey = (tool.variants && tool.variants[0]) ? tool.variants[0].variantKey : '';
    state.pouchId = getDefaultPouchId(tool);
    state.heightOverride = 'auto';
    state.customWidthMm = tool.defaultChannelWidth || 45;
    state.customImage = null;

    const validMounts = (typeof getValidMounts === 'function') ? getValidMounts(tool) : MOUNTS;
    if (state.mountId && !validMounts.some(m => m.id === state.mountId)) {
      syncMountFromObj(null);
    }

    const searchInput = document.getElementById('db-product-search-v1');
    if (searchInput) searchInput.value = tool.displayName || `${tool.brand} ${tool.model}`;
    const clearBtn = document.getElementById('db-product-search-clear');
    if (clearBtn) clearBtn.classList.add('is-visible');

    closeProductAutocomplete();
    renderProductPage();
  }

  function refreshProductActiveItem() {
    document.querySelectorAll('#db-product-autocomplete .db-ac-item').forEach((el, idx) => {
      el.classList.toggle('is-active', idx === state.productActiveIndex);
    });
  }

  function closeProductAutocomplete() {
    document.getElementById('db-product-search-wrap')?.classList.remove('is-open');
  }

  function applyToolTypeOnProductPage(typeName) {
    const typeObj = TOOL_TYPES.find(t => t.name.toLowerCase() === String(typeName || '').toLowerCase())
      || matchToolTypes(typeName)[0]
      || TOOL_TYPES[0];

    state.toolTypeName = typeObj.name;
    state.productQuery = typeObj.name;
    const toolsInType = getToolsForType(typeObj);
    const firstTool = toolsInType[0] || TOOLS[0];

    state.brand = firstTool.brand;
    state.toolId = firstTool.id;
    state.variantKey = (firstTool.variants && firstTool.variants[0]) ? firstTool.variants[0].variantKey : '';
    state.pouchId = getDefaultPouchId(firstTool);
    state.heightOverride = 'auto';
    state.customWidthMm = firstTool.defaultChannelWidth || 45;
    state.customImage = null;

    const homeInput = document.getElementById('db-search-input');
    if (homeInput) homeInput.value = typeObj.name;

    closeProductAutocomplete();
    renderProductPage();
  }

  function selectToolTypeAndGo(explicitTypeName) {
    let typeObj = null;
    if (explicitTypeName) {
      typeObj = TOOL_TYPES.find(t => t.name.toLowerCase() === explicitTypeName.toLowerCase());
    }
    if (!typeObj && state.activeIndex >= 0 && state.results[state.activeIndex]) {
      typeObj = state.results[state.activeIndex];
    }
    if (!typeObj && state.query && state.query.trim()) {
      const matchedTypes = matchToolTypes(state.query);
      if (matchedTypes.length) typeObj = matchedTypes[0];
    }
    if (!typeObj) return;

    const homeInput = document.getElementById('db-search-input');
    if (homeInput) homeInput.value = typeObj.name;

    applyToolTypeOnProductPage(typeObj.name);
    closeAutocomplete();
    showView('product');
  }

  function selectToolAndGo(explicitToolId) {
    if (!explicitToolId && (!state.query || !state.query.trim())) {
      return;
    }

    if (!explicitToolId) {
      selectToolTypeAndGo(null);
      return;
    }

    const matched = TOOLS.find(t => t.id === explicitToolId);
    if (!matched) return;

    const typeObj = getToolTypeForTool(matched);
    state.toolTypeName = typeObj.name;
    state.productQuery = typeObj.name;
    state.brand = matched.brand;
    state.toolId = matched.id;
    state.pouchId = getDefaultPouchId(matched);
    state.heightOverride = 'auto';
    state.customWidthMm = matched.defaultChannelWidth || 45;
    state.customImage = null;

    closeAutocomplete();
    showView('product');
  }

  function getToolImageForMount(tool, mount) {
    if (!tool) return DEFAULT_HOLSTER_IMAGE;
    const isCustom = isCustomChannelTool(tool);
    if (tool.images) {
      if (mount === 'Mag Pouch Insert' && !isCustom && tool.images.withPouch) {
        return tool.images.withPouch;
      }
      if (mount === 'Belt Clip') {
        return tool.images.beltClip || tool.image || DEFAULT_HOLSTER_IMAGE;
      }
      return tool.images.noPouch || tool.image || DEFAULT_HOLSTER_IMAGE;
    }
    return tool.image || DEFAULT_HOLSTER_IMAGE;
  }

  function getToolGallery(tool) {
    if (!tool || !tool.images) return null;
    const name = `${tool.brand} ${tool.model}`;
    const isCustom = isCustomChannelTool(tool);
    const items = [
      { label: 'No Pouch', src: tool.images.noPouch, alt: `${name} — No Pouch (Standalone / MOLLE)` }
    ];
    if (!isCustom && tool.images.withPouch) {
      items.push({ label: 'With Pouch', src: tool.images.withPouch, alt: `${name} — Inside Black Mag Pouch` });
    }
    items.push(
      { label: 'Belt Clip', src: tool.images.beltClip, alt: `${name} — Weaver Belt Clip Rear View` },
      { label: 'Tool Only', src: tool.images.toolOnly, alt: `${name} — Bare Tool Only` }
    );
    return items.filter(item => !!item.src);
  }

  // ==========================================================================
  // ULAW PRODUCT PAGE (TOOL SEARCH + BRAND POP-DOWN + MODEL POP-DOWN ONLY)
  // ==========================================================================
  function renderProductPage() {
    // Resolve active type/category pool and auto-selection FIRST so image, title, price, and selects stay synced
    const typeObj = state.toolTypeName ? (TOOL_TYPES.find(t => t.name === state.toolTypeName) || null) : null;
    if (!typeObj) {
      state.toolTypeName = '';
    }
    const selectedTypeObj = typeObj;
    const hasCategoryChip = Boolean(state.activeCategoryChip && state.activeCategoryChip !== 'all');
    const hasActivePool = Boolean(typeObj || hasCategoryChip);
    const toolsInType = typeObj
      ? getToolsForType(typeObj)
      : hasCategoryChip
        ? TOOLS.filter(t => t.category === state.activeCategoryChip)
        : [];
    const selectedTypeTools = toolsInType;
    const availableBrands = hasActivePool ? Array.from(new Set(toolsInType.map(t => t.brand))) : [];
    if (!hasActivePool || (state.brand && !availableBrands.includes(state.brand))) {
      state.brand = '';
      state.toolId = '';
    }
    if (hasActivePool && !state.brand && availableBrands.length === 1) {
      state.brand = availableBrands[0];
    }
    if (hasActivePool && state.brand) {
      const brandToolsEarly = toolsInType.filter(t => t.brand === state.brand);
      if (state.toolId && !brandToolsEarly.some(t => t.id === state.toolId)) {
        state.toolId = '';
      }
      if (!state.toolId && brandToolsEarly.length === 1) {
        const singleTool = brandToolsEarly[0];
        state.toolId = singleTool.id;
        state.variantKey = (singleTool.variants && singleTool.variants[0]) ? singleTool.variants[0].variantKey : '';
        state.pouchId = getDefaultPouchId(singleTool);
        state.heightOverride = 'auto';
        state.customWidthMm = singleTool.defaultChannelWidth || 45;
      }
    } else if (!hasActivePool) {
      state.toolId = '';
    }

    const cfg = getActiveConfig();
    const typePreviewTool = selectedTypeTools[0] || null;
    const previewTool = cfg ? cfg.tool : typePreviewTool;
    const disallowMagPouchEarly = previewTool
      ? isCustomChannelTool(previewTool)
      : (selectedTypeTools.length > 0 && selectedTypeTools.every(isCustomChannelTool));
    if (disallowMagPouchEarly && state.mount === 'Mag Pouch Insert') {
      state.mount = '';
      state.customImage = null;
    }
    const toolGallery = getToolGallery(previewTool);
    if (state.customImage && toolGallery && !toolGallery.some(p => p.src === state.customImage)) {
      state.customImage = null;
    }
    const mountImgSrc = getToolImageForMount(previewTool, state.clampOnly ? '' : state.mount);
    const activeImgSrc = state.customImage || mountImgSrc || DEFAULT_HOLSTER_IMAGE;

    if (isProductImagesEnabled()) {
      // Image
      const imgEl = document.getElementById('db-product-img');
      if (imgEl) {
        imgEl.src = activeImgSrc;
        if (state.customImage && toolGallery) {
          const matchedToolView = toolGallery.find(p => p.src === state.customImage);
          imgEl.alt = matchedToolView ? matchedToolView.alt : 'ULAW Modular Tool Holster';
        } else if (state.customImage && PRODUCT_GALLERY) {
          const matchedPhoto = PRODUCT_GALLERY.find(p => p.src === state.customImage);
          imgEl.alt = matchedPhoto ? matchedPhoto.alt : 'ULAW Modular Tool Holster';
        } else if (cfg) {
          const mountDesc = state.clampOnly ? 'Clamp Only' : (state.mount || 'No Pouch');
          imgEl.alt = `${cfg.tool.brand} ${cfg.tool.model} — ${mountDesc}`;
        } else if (selectedTypeObj) {
          imgEl.alt = `ULAW ${selectedTypeObj.name} Holster`;
        } else {
          imgEl.alt = 'ULAW Modular Tool Holster Lineup';
        }
      }

      // Studio Photo Thumbnails (3 or 4 labeled views per selected tool; default 7-thumb strip otherwise)
      const thumbsEl = document.getElementById('db-thumbs');
      if (thumbsEl) {
        if (toolGallery && toolGallery.length) {
          thumbsEl.className = toolGallery.length === 3
            ? 'db-thumbs db-thumbs--tool db-thumbs--tool-3'
            : 'db-thumbs db-thumbs--tool';
          thumbsEl.innerHTML = toolGallery.map(photo => `
            <button type="button" class="db-thumb db-thumb--labeled ${photo.src === activeImgSrc ? 'is-active' : ''}" data-photo-src="${photo.src}" aria-label="${escapeHtml(photo.alt)}">
              <img src="${photo.src}" alt="${escapeHtml(photo.alt)}" />
              <span class="db-thumb__cap">${escapeHtml(photo.label)}</span>
            </button>
          `).join('');
        } else if (PRODUCT_GALLERY) {
          thumbsEl.className = 'db-thumbs';
          thumbsEl.innerHTML = PRODUCT_GALLERY.map(photo => `
            <button type="button" class="db-thumb ${photo.src === activeImgSrc ? 'is-active' : ''}" data-photo-src="${photo.src}" aria-label="${escapeHtml(photo.alt)}">
              <img src="${photo.src}" alt="${escapeHtml(photo.alt)}" />
            </button>
          `).join('');
        }

        thumbsEl.querySelectorAll('.db-thumb').forEach(btn => {
          btn.addEventListener('click', () => {
            state.customImage = btn.getAttribute('data-photo-src');
            renderProductPage();
          });
        });
      }
    }

    const photoSubEl = document.getElementById('db-product-photo-sub');
    if (photoSubEl) {
      if (cfg) {
        photoSubEl.textContent = `${cfg.tool.brand} ${cfg.tool.model}${state.clampOnly ? ' · Clamp Only' : ''}`;
      } else if (state.toolTypeName) {
        photoSubEl.textContent = `ULAW ${state.toolTypeName} Holster`;
      } else {
        photoSubEl.textContent = 'ULAW Holster';
      }
    }

    // Title
    const prodTitleEl = document.getElementById('db-product-title');
    if (prodTitleEl) {
      prodTitleEl.textContent = state.toolTypeName
        ? `ULAW ${state.toolTypeName} Holster`
        : hasCategoryChip
          ? `ULAW ${state.activeCategoryChip}`
          : 'ULAW Holster';
    }

    // Price
    const priceEl = document.getElementById('db-product-price');
    if (priceEl) {
      priceEl.textContent = cfg ? formatPrice(getEffectiveProductPrice(cfg, state.clampOnly)) : (state.clampOnly ? '$4–$7.50' : '$8–$15');
    }

    // Add to Cart button
    const addBtn = document.getElementById('db-add-btn');
    if (addBtn) {
      addBtn.disabled = !(cfg && (state.clampOnly || state.mount));
    }

    // Tool Pop-Down
    const toolSelect = document.getElementById('db-select-tool');
    if (toolSelect) {
      toolSelect.innerHTML = `
        <option value="" disabled ${!typeObj ? 'selected' : ''}>Select Tool</option>
        ${TOOL_TYPES.map(t => `
          <option value="${escapeHtml(t.name)}" ${typeObj && t.name === typeObj.name ? 'selected' : ''}>${escapeHtml(t.name)}</option>
        `).join('')}
      `;
      toolSelect.value = typeObj ? typeObj.name : '';
      toolSelect.classList.toggle('is-placeholder', !typeObj);
    }

    // Brand Pop-Down (filtered by Tool Type or selected Category Chip)
    const brandSelect = document.getElementById('db-select-brand');
    if (brandSelect) {
      if (!hasActivePool) {
        brandSelect.innerHTML = `<option value="" disabled selected>Select Brand</option>`;
        brandSelect.value = '';
        brandSelect.disabled = true;
        brandSelect.classList.add('is-placeholder');
      } else {
        brandSelect.innerHTML = `
          <option value="" disabled ${!state.brand ? 'selected' : ''}>Select Brand</option>
          ${availableBrands.map(b => `
            <option value="${escapeHtml(b)}" ${b === state.brand ? 'selected' : ''}>${escapeHtml(b)}</option>
          `).join('')}
        `;
        brandSelect.value = state.brand || '';
        brandSelect.disabled = false;
        brandSelect.classList.toggle('is-placeholder', !state.brand);
      }
    }

    // Model Pop-Down (enabled whenever a Tool Type or Category Chip is active)
    const modelSelect = document.getElementById('db-select-model');
    if (modelSelect) {
      if (!hasActivePool) {
        state.toolId = '';
        modelSelect.innerHTML = `<option value="" disabled selected>Select Model</option>`;
        modelSelect.value = '';
        modelSelect.disabled = true;
        modelSelect.classList.add('is-placeholder');
      } else {
        const modelPool = state.brand
          ? toolsInType.filter(t => t.brand === state.brand)
          : toolsInType;
        if (state.toolId && !modelPool.some(t => t.id === state.toolId)) {
          state.toolId = '';
        }
        modelSelect.innerHTML = `
          <option value="" disabled ${!state.toolId ? 'selected' : ''}>Select Model</option>
          ${modelPool.map(t => `
            <option value="${t.id}" ${t.id === state.toolId ? 'selected' : ''}>
              ${escapeHtml(state.brand ? t.model : `${t.brand} — ${t.model}`)}
            </option>
          `).join('')}
        `;
        modelSelect.value = state.toolId || '';
        modelSelect.disabled = false;
        modelSelect.classList.toggle('is-placeholder', !state.toolId);
      }
    }

    // Re-sync config after Brand/Model auto-select before rendering 1L/2L toggle & Mount cards
    renderCategoryChips();
    const refreshedCfg = getActiveConfig();
    const activeTool = refreshedCfg ? refreshedCfg.tool : null;

    // 1-Tool (1L) vs 2-Tool (2L) paired Policy #3 toggle
    const laneField = document.getElementById('db-lane-field');
    const laneToggle = document.getElementById('db-lane-toggle');
    const paired = getPairedLaneVariants(activeTool);
    if (laneField && laneToggle) {
      if (paired.hasPair) {
        laneField.style.display = 'block';
        const curLanes = (refreshedCfg && refreshedCfg.lanes) || 1;
        laneToggle.innerHTML = `
          <button type="button" class="db-lane-toggle__btn ${curLanes === 1 ? 'is-active' : ''}" data-lane-variant="${escapeHtml(paired.single.variantKey)}" aria-pressed="${curLanes === 1}">
            1-Tool (1L) · ${formatPrice(getEffectiveProductPrice({ unitPrice: paired.single.unitPrice }, state.clampOnly))}
          </button>
          <button type="button" class="db-lane-toggle__btn ${curLanes === 2 ? 'is-active' : ''}" data-lane-variant="${escapeHtml(paired.dual.variantKey)}" aria-pressed="${curLanes === 2}">
            2-Tool (2L) · ${formatPrice(getEffectiveProductPrice({ unitPrice: paired.dual.unitPrice }, state.clampOnly))}
          </button>
        `;
        laneToggle.querySelectorAll('[data-lane-variant]').forEach(btn => {
          btn.addEventListener('click', () => {
            state.variantKey = btn.getAttribute('data-lane-variant') || '';
            renderProductPage();
          });
        });
      } else {
        laneField.style.display = 'none';
      }
    }

    // Visual Mount Cards driven by Unified Mount Taxonomy (auto-hides incompatible mounts)
    const validMounts = activeTool
      ? ((typeof getValidMounts === 'function') ? getValidMounts(activeTool) : MOUNTS)
      : (MOUNTS.length ? MOUNTS : []);
    const selectedMountObj = resolveMountObjFromState(activeTool);
    if (state.mountId && !selectedMountObj) {
      syncMountFromObj(null);
      state.customImage = null;
    } else if (selectedMountObj && state.mount !== selectedMountObj.label) {
      syncMountFromObj(selectedMountObj);
    }

    const mountField = document.getElementById('db-mount-field');
    if (mountField) {
      mountField.style.display = state.clampOnly ? 'none' : 'block';
    }
    const mountCardsEl = document.getElementById('db-mount-cards');
    if (mountCardsEl) {
      mountCardsEl.innerHTML = validMounts.map(m => {
        const isActive = Boolean(selectedMountObj && selectedMountObj.id === m.id);
        let badgeHtml = '';
        if (refreshedCfg && !state.clampOnly) {
          const optKey = resolveStockKeyForSelection(refreshedCfg.variant, m, false);
          const optBadge = resolveFulfillmentBadge({
            product: refreshedCfg.tool,
            stockKey: optKey,
            snapshot: stockState.snapshot
          });
          if (optBadge.code === 'in_stock' || optBadge.code === 'low_stock' || optBadge.code === 'made_to_order_beta') {
            const cls = optBadge.code === 'low_stock' ? ' is-low' : '';
            badgeHtml = `<span class="db-mount-card__badge${cls}">${escapeHtml(optBadge.label)}</span>`;
          }
        }
        return `
          <button type="button" class="db-mount-card ${isActive ? 'is-active' : ''}" role="radio" aria-checked="${isActive}" data-mount-id="${escapeHtml(m.id)}">
            <span class="db-mount-card__title">${escapeHtml(m.shortLabel || m.label)}</span>
            <span class="db-mount-card__sub">${escapeHtml(m.label)}</span>
            ${badgeHtml}
          </button>
        `;
      }).join('');
      mountCardsEl.querySelectorAll('[data-mount-id]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-mount-id');
          const m = validMounts.find(x => x.id === id);
          if (m) {
            syncMountFromObj(m);
            state.customImage = null;
            renderProductPage();
          }
        });
      });
    }

    const mountSelect = document.getElementById('db-select-mount');
    if (mountSelect) {
      mountSelect.innerHTML = `
        <option value="" disabled ${!selectedMountObj ? 'selected' : ''}>Select Mount Style</option>
        ${validMounts.map(m => `
          <option value="${escapeHtml(m.label)}" ${selectedMountObj && selectedMountObj.id === m.id ? 'selected' : ''}>${escapeHtml(m.label)}</option>
        `).join('')}
      `;
      mountSelect.value = selectedMountObj ? selectedMountObj.label : '';
    }

    // Re-sync price, fulfillment badge from stock-snapshot.v1.json, and Add to Cart
    const activeStockKey = refreshedCfg ? resolveStockKeyForSelection(refreshedCfg.variant, selectedMountObj, state.clampOnly) : '';
    const fulfillment = refreshedCfg ? resolveFulfillmentBadge({
      product: refreshedCfg.tool,
      stockKey: activeStockKey,
      snapshot: stockState.snapshot
    }) : null;
    const stockBadgeEl = document.getElementById('db-product-stock');
    if (stockBadgeEl) {
      if (refreshedCfg && (state.clampOnly || selectedMountObj || refreshedCfg.tool.lifecycleStatus === 'made_to_order_beta')) {
        const toneCls = fulfillment.tone === 'ok'
          ? 'is-in'
          : fulfillment.tone === 'beta'
            ? 'is-beta'
            : fulfillment.tone === 'warn'
              ? 'is-custom'
              : 'is-pod';
        stockBadgeEl.className = `db-stock-badge ${toneCls}`;
        stockBadgeEl.textContent = state.clampOnly
          ? 'Clamp Only · Printed to Order'
          : fulfillment.label;
        stockBadgeEl.style.display = 'flex';
      } else {
        stockBadgeEl.style.display = 'none';
        stockBadgeEl.textContent = '';
      }
    }

    if (priceEl) {
      if (refreshedCfg) {
        priceEl.textContent = formatPrice(getEffectiveProductPrice(refreshedCfg, state.clampOnly));
      } else if (toolsInType.length) {
        const typePrices = toolsInType
          .map(t => getEffectiveProductPrice(getToolDisplayConfig(t), state.clampOnly))
          .filter(n => Number.isFinite(n));
        if (typePrices.length) {
          const minP = Math.min(...typePrices);
          const maxP = Math.max(...typePrices);
          priceEl.textContent = minP === maxP ? formatPrice(minP) : `${formatPrice(minP)}–${formatPrice(maxP)}`;
        } else {
          priceEl.textContent = state.clampOnly ? '$4–$7.50' : '$8–$15';
        }
      } else {
        priceEl.textContent = state.clampOnly ? '$4–$7.50' : '$8–$15';
      }
    }
    if (addBtn) {
      const ready = Boolean(refreshedCfg && (state.clampOnly || selectedMountObj));
      addBtn.disabled = !ready;
      if (!hasActivePool) {
        addBtn.textContent = 'Select a Tool';
      } else if (!state.brand) {
        addBtn.textContent = 'Select a Brand';
      } else if (!refreshedCfg) {
        addBtn.textContent = 'Select a Model';
      } else if (!(state.clampOnly || selectedMountObj)) {
        addBtn.textContent = 'Select a Mount Style';
      } else {
        addBtn.textContent = `Add to Cart · ${formatPrice(getEffectiveProductPrice(refreshedCfg, state.clampOnly))}`;
      }
    }

    // Clamp Only Checkbox
    const clampOnlyInput = document.getElementById('db-clamp-only');
    if (clampOnlyInput) {
      clampOnlyInput.checked = !!state.clampOnly;
      clampOnlyInput.closest('.db-checkbox-card')?.classList.toggle('is-checked', !!state.clampOnly);
    }
  }

  // ==========================================================================
  // BUILD YOUR OWN STARTER CONFIGURATOR
  // ==========================================================================
  function getByoUnitPrice() {
    return state.byo.clampOnly ? getClampOnlyPrice(15) : 15;
  }

  function buildCurrentChallengePayload() {
    const b = state.byo;
    const rawNotes = String(b.notes || '').trim();
    const fallbackModel = rawNotes ? rawNotes.slice(0, 80) : '';
    const brand = String(b.brand || '').trim() || (fallbackModel ? fallbackModel.split(/\s+/)[0] : '');
    const model = String(b.model || '').trim() || fallbackModel;
    return buildDesignChallengeV1({
      source: b.source || 'customer_byo',
      brand: brand || 'Unknown',
      model: model || 'Unknown',
      sku: b.sku || null,
      category: b.category || 'Hand Tools',
      desiredMountId: b.clampOnly ? null : (b.desiredMountId || 'molle-std'),
      symptoms: Array.isArray(b.symptoms) && b.symptoms.length ? b.symptoms : [b.source === 'customer_fit' ? 'other' : 'missing_tool'],
      photoUrl: b.photoUrl || null,
      notes: rawNotes || `${brand} ${model}`.trim()
    });
  }

  function renderBuildPage() {
    const sourceEl = document.getElementById('db-byo-source');
    const brandEl = document.getElementById('db-byo-brand');
    const modelEl = document.getElementById('db-byo-model');
    const skuEl = document.getElementById('db-byo-sku');
    const catEl = document.getElementById('db-byo-category');
    const photoEl = document.getElementById('db-byo-photo-url');
    const clampOnlyEl = document.getElementById('db-byo-clamp-only');
    const mountFieldEl = document.getElementById('db-byo-mount-field');
    const mountEl = document.getElementById('db-byo-mount');
    const notesEl = document.getElementById('db-byo-notes');
    const priceEl = document.getElementById('db-byo-price');
    const addBtn = document.getElementById('db-byo-add-btn');
    const chgBtn = document.getElementById('db-byo-submit-challenge-btn');
    const chgStatus = document.getElementById('db-byo-challenge-status');

    if (sourceEl && sourceEl.value !== state.byo.source) sourceEl.value = state.byo.source || 'customer_byo';
    if (brandEl && document.activeElement !== brandEl) brandEl.value = state.byo.brand || '';
    if (modelEl && document.activeElement !== modelEl) modelEl.value = state.byo.model || '';
    if (skuEl && document.activeElement !== skuEl) skuEl.value = state.byo.sku || '';
    if (catEl && state.byo.category) catEl.value = state.byo.category;
    if (photoEl && document.activeElement !== photoEl) photoEl.value = state.byo.photoUrl || '';

    if (clampOnlyEl) {
      clampOnlyEl.checked = !!state.byo.clampOnly;
      clampOnlyEl.closest('.db-checkbox-card')?.classList.toggle('is-checked', !!state.byo.clampOnly);
    }
    if (mountFieldEl) {
      mountFieldEl.style.display = state.byo.clampOnly ? 'none' : 'block';
    }
    if (mountEl) {
      const mountList = (MOUNTS && MOUNTS.length) ? MOUNTS : [
        { id: 'molle-std', label: 'MOLLE / Laser-Cut PALS' },
        { id: 'molle-flush', label: 'Flush-Top MOLLE (Sewn PALS)' },
        { id: 'belt-clip-std', label: 'Belt Clip (Standard Weaver)' },
        { id: 'belt-clip-wide', label: 'Belt Clip (Wide Weaver 38mm)' }
      ];
      mountEl.innerHTML = `
        <option value="" disabled ${!state.byo.desiredMountId ? 'selected' : ''}>Select Mount Style</option>
        ${mountList.map(m => `<option value="${escapeHtml(m.id)}" ${state.byo.desiredMountId === m.id ? 'selected' : ''}>${escapeHtml(m.label)}</option>`).join('')}
      `;
      mountEl.value = state.byo.desiredMountId || '';
      mountEl.classList.toggle('is-placeholder', !state.byo.desiredMountId);
    }
    if (notesEl && document.activeElement !== notesEl) {
      notesEl.value = state.byo.notes;
    }
    if (priceEl) {
      priceEl.textContent = formatPrice(getByoUnitPrice());
    }
    const hasIdentity = Boolean(
      String(state.byo.brand || '').trim() ||
      String(state.byo.model || '').trim() ||
      String(state.byo.notes || '').trim()
    );
    const hasMount = Boolean(state.byo.desiredMountId || state.byo.clampOnly);
    const isReady = hasIdentity && hasMount;
    if (addBtn) {
      addBtn.disabled = !isReady;
      if (!hasIdentity) {
        addBtn.textContent = 'Enter Tool Brand / Model';
      } else if (!hasMount) {
        addBtn.textContent = 'Select a Mount Style';
      } else {
        addBtn.textContent = `${state.byo.clampOnly ? 'Add Custom Clamp Only to Cart' : 'Add Custom Holster to Cart'} · ${formatPrice(getByoUnitPrice())}`;
      }
    }
    if (chgBtn) {
      chgBtn.disabled = !hasIdentity;
    }
    if (chgStatus) {
      if (state.byo.challengeStatus) {
        chgStatus.style.display = 'block';
        chgStatus.className = `db-challenge-status ${state.byo.challengeStatus.ok ? 'is-ok' : 'is-err'}`;
        chgStatus.textContent = state.byo.challengeStatus.message;
      } else {
        chgStatus.style.display = 'none';
      }
    }
  }

  async function submitDesignChallenge() {
    const payload = buildCurrentChallengePayload();
    const url = String(window.ULAW_BUILD_CHALLENGE_URL || '').trim();
    const chgBtn = document.getElementById('db-byo-submit-challenge-btn');
    if (chgBtn) chgBtn.disabled = true;

    if (!url) {
      state.byo.challengeStatus = {
        ok: true,
        message: `DesignChallenge.v1 prepared (${payload.challengeId}) — add to cart to attach automatically or configure Build API URL.`
      };
      renderBuildPage();
      return payload;
    }

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      state.byo.challengeStatus = {
        ok: true,
        message: `Submitted Design Challenge ${payload.challengeId}. Our engineering queue will triage fitment.`
      };
    } catch (err) {
      state.byo.challengeStatus = {
        ok: false,
        message: `Could not reach Build API (${err.message}). Challenge ${payload.challengeId} is still saved if you add to cart.`
      };
    }
    renderBuildPage();
    return payload;
  }

  function getShopifyVariantId() {
    const raw = window.SHOPIFY_VARIANT_ID || document.querySelector('[data-shopify-variant-id]')?.getAttribute('data-shopify-variant-id') || '0';
    const id = parseInt(raw, 10);
    return Number.isFinite(id) && id > 0 ? id : 0;
  }

  const KNOWN_SHOPIFY_NON_HOLSTER_HANDLES = [
    'acc-molle-clips',
    'acc-belt-clip',
    'acc-divider-3030',
    'acc-nib-seal',
    'acc-dropleg-panel',
    'belt-condor-lcs-vector',
    'belt-kore-micro-molle',
    'belt-operator-molle',
    'belt-inner-loop',
    'belt-edc-work',
    'carrier-condor-mopc-gen2',
    'carrier-low-profile-slick',
    'carrier-trades-chest-rig'
  ];

  function hasMappedShopifyVariants() {
    const map = window.SHOPIFY_VARIANT_MAP;
    if (!map || !map.byHandle || typeof map.byHandle !== 'object') return false;
    return Object.keys(map.byHandle).some(h => Array.isArray(map.byHandle[h]) && map.byHandle[h].length > 0);
  }

  function isClampOnlyCartItem(item) {
    if (!item) return false;
    const text = [
      item.title,
      item.customConfig,
      item.pouch,
      item.stamp,
      item.shopifyProperties && item.shopifyProperties['Configuration']
    ].filter(Boolean).join(' ');
    if (/clamp only/i.test(text)) return true;
    const key = String(item.key || '');
    return /-clamp-only$|^byo-clamp-|-c-\d+$/i.test(key);
  }

  function inferShopifyHandleForItem(item) {
    if (!item) return 'ulaw-modular-tool-holster';
    if (item.isUlawHolster !== false) return 'ulaw-modular-tool-holster';
    const key = String(item.key || '').toLowerCase();
    if (key.startsWith('rig-dropleg-')) return 'acc-dropleg-panel';
    for (let i = 0; i < KNOWN_SHOPIFY_NON_HOLSTER_HANDLES.length; i += 1) {
      const handle = KNOWN_SHOPIFY_NON_HOLSTER_HANDLES[i];
      if (key.includes(handle)) return handle;
    }
    const title = String(item.title || '').toLowerCase();
    if (title.includes('drop-leg') || title.includes('drop leg')) return 'acc-dropleg-panel';
    if (title.includes('molle') && title.includes('clip')) return 'acc-molle-clips';
    if (title.includes('belt clip')) return 'acc-belt-clip';
    if (title.includes('30/30') && title.includes('divider')) return 'acc-divider-3030';
    if (title.includes('nib seal') || title.includes('funnel bushing')) return 'acc-nib-seal';
    if (title.includes('condor') && title.includes('vector')) return 'belt-condor-lcs-vector';
    if (title.includes('kore')) return 'belt-kore-micro-molle';
    if (title.includes('operator') && title.includes('2-piece')) return 'belt-operator-molle';
    if (title.includes('inner loop')) return 'belt-inner-loop';
    if (title.includes('edc') && title.includes('belt')) return 'belt-edc-work';
    if (title.includes('mopc')) return 'carrier-condor-mopc-gen2';
    if (title.includes('low-profile slick') || title.includes('slick plate carrier')) return 'carrier-low-profile-slick';
    if (title.includes('chest rig')) return 'carrier-trades-chest-rig';
    return '';
  }

  function normalizeOptionText(value) {
    return String(value || '')
      .toLowerCase()
      .replace(/[–—]/g, '-')
      .replace(/[“”″]/g, '"')
      .replace(/[‘’′]/g, "'")
      .replace(/\s+/g, ' ')
      .trim();
  }

  function resolveShopifyVariantIdForItem(item) {
    const map = window.SHOPIFY_VARIANT_MAP;
    if (map && typeof map === 'object') {
      const bySku = (map.bySku && typeof map.bySku === 'object') ? map.bySku : {};
      const byHandle = (map.byHandle && typeof map.byHandle === 'object') ? map.byHandle : {};
      const handle = inferShopifyHandleForItem(item);
      const priceCents = Math.round((Number(item && item.price) || 0) * 100);

      if (handle === 'ulaw-modular-tool-holster') {
        const isClamp = isClampOnlyCartItem(item);
        const targetSku = `${isClamp ? 'ULAW-CLAMP' : 'ULAW-FULL'}-${priceCents}`;
        const skuId = parseInt(bySku[targetSku], 10);
        if (Number.isFinite(skuId) && skuId > 0) return skuId;

        const variants = Array.isArray(byHandle[handle]) ? byHandle[handle] : [];
        if (variants.length > 0) {
          const exact = variants.find(v => Number(v.price) === priceCents);
          if (exact && parseInt(exact.id, 10) > 0) return parseInt(exact.id, 10);
          let best = variants[0];
          let bestDiff = Math.abs((Number(best.price) || 0) - priceCents);
          variants.forEach(v => {
            const diff = Math.abs((Number(v.price) || 0) - priceCents);
            if (diff < bestDiff) {
              best = v;
              bestDiff = diff;
            }
          });
          if (best && parseInt(best.id, 10) > 0) return parseInt(best.id, 10);
        }
      } else if (handle === 'acc-dropleg-panel') {
        const combined = `${(item && item.title) || ''} ${(item && item.pouch) || ''} ${(item && item.stamp) || ''}`;
        const isPair = priceCents >= 6000 || /pair|both|left\s*&\s*right/i.test(combined);
        const skuId = parseInt(bySku[isPair ? 'DB-ACC-DROPLEG-2' : 'DB-ACC-DROPLEG-1'], 10);
        if (Number.isFinite(skuId) && skuId > 0) return skuId;

        const variants = Array.isArray(byHandle[handle]) ? byHandle[handle] : [];
        const exact = variants.find(v => Number(v.price) === priceCents);
        if (exact && parseInt(exact.id, 10) > 0) return parseInt(exact.id, 10);
        if (variants[0] && parseInt(variants[0].id, 10) > 0) return parseInt(variants[0].id, 10);
      } else if (handle) {
        const variants = Array.isArray(byHandle[handle]) ? byHandle[handle] : [];
        if (variants.length > 0) {
          const propValues = (item && item.shopifyProperties && typeof item.shopifyProperties === 'object')
            ? Object.values(item.shopifyProperties)
            : [];
          const candidates = [
            item && item.pouch,
            item && item.model,
            item && item.stamp,
            ...propValues
          ].map(normalizeOptionText).filter(Boolean);

          // Try exact segment match first (e.g. option value equals text or text segment split by · / ,), then substring
          let matched = variants.find(v => {
            const vt = normalizeOptionText(v.title);
            if (!vt) return false;
            return candidates.some(c => {
              if (c === vt) return true;
              const segs = c.split(/\s*[·|,]\s*/).map(s => s.replace(/^[()]+|[()]+$/g, '').trim());
              return segs.includes(vt);
            });
          });
          if (!matched) {
            matched = variants.find(v => {
              const vt = normalizeOptionText(v.title);
              return vt && candidates.some(c => c.includes(vt));
            });
          }
          if (!matched && priceCents > 0) {
            matched = variants.find(v => Number(v.price) === priceCents);
          }
          if (!matched) matched = variants[0];
          if (matched && parseInt(matched.id, 10) > 0) return parseInt(matched.id, 10);
        }
      }
    }
    return getShopifyVariantId();
  }

  // ==========================================================================
  // LIVE GOOGLE SHEET CHANNEL STOCK ENGINE
  // Standard channels tracked by Size + Mount Type; Clamps & Custom Channels
  // are ALWAYS printed to order (never out of stock).
  // ==========================================================================
  const STANDARD_CHANNEL_SIZES = new Set([
    '100X30', '125X30', '150X30',
    '100X45', '125X45', '150X45',
    '100X60', '125X60', '150X60',
    '100X60-3030', '125X60-3030', '150X60-3030'
  ]);

  const stockState = {
    loaded: false,
    enabled: false,
    lowThreshold: 5,
    map: {},
    snapshot: { schemaVersion: 'v1', liveStockActive: false, generatedAt: '', byStockKey: {} }
  };

  function normalizeMountGroupForStock(mount) {
    const s = String(mount || '').trim().toLowerCase();
    if (!s) return '';
    if (s.includes('mag pouch')) return 'MAG_POUCH';
    if (s.includes('belt clip')) return 'BELT_CLIP';
    if (s.includes('molle')) return 'MOLLE';
    return '';
  }

  function formatMountGroupLabel(mountGroup) {
    if (mountGroup === 'MAG_POUCH') return 'Mag Pouch';
    if (mountGroup === 'BELT_CLIP') return 'Belt Clip';
    if (mountGroup === 'MOLLE') return 'MOLLE';
    return String(mountGroup || '');
  }

  function formatChannelSizeLabel(sizeCode) {
    const code = String(sizeCode || '').toUpperCase();
    if (code.endsWith('-3030')) {
      return `${code.replace('-3030', '').replace('X', '×')} (30/30)`;
    }
    return code.replace('X', '×');
  }

  function formatChannelKeyReadable(stockKey) {
    const parts = String(stockKey || '').split('|');
    if (parts.length !== 2) return String(stockKey || '');
    return `${formatChannelSizeLabel(parts[0])} ${formatMountGroupLabel(parts[1])}`;
  }

  function getStandardChannelCodeForConfig(cfg) {
    if (!cfg || !cfg.tool) return null;
    if (isCustomChannelTool(cfg.tool)) return null;
    if (cfg.selectedPouchId === 'custom' || (cfg.pouch && cfg.pouch.id === 'custom')) return null;
    const h = parseInt(cfg.channelHeight, 10) || 125;
    const w = parseInt(cfg.channelWidth, 10) || 30;
    const isDivided = (cfg.pouch && cfg.pouch.slots > 1)
      || String(cfg.selectedPouchId || '').startsWith('div_60_30_30');
    const code = isDivided ? `${h}X60-3030` : `${h}X${w}`;
    return STANDARD_CHANNEL_SIZES.has(code) ? code : null;
  }

  function computeChannelStockKeyForConfig(cfg, mount, isClampOnly) {
    if (isClampOnly) return 'PRINT_ON_DEMAND_CLAMP';
    if (!cfg) return '';
    const sizeCode = getStandardChannelCodeForConfig(cfg);
    if (!sizeCode) return 'PRINT_ON_DEMAND_CUSTOM';
    const mountGroup = normalizeMountGroupForStock(mount);
    if (!mountGroup) return '';
    return `${sizeCode}|${mountGroup}`;
  }

  function computeChannelStockKeyForCartItem(item) {
    if (!item || item.isUlawHolster === false) return 'NON_HOLSTER';
    if (item.channelStockKey) return String(item.channelStockKey).toUpperCase();
    const explicit = item.shopifyProperties && item.shopifyProperties['_Channel Stock Key'];
    if (explicit) return String(explicit).toUpperCase();
    if (isClampOnlyCartItem(item)) return 'PRINT_ON_DEMAND_CLAMP';
    if (isCustomToolCartItem(item)) return 'PRINT_ON_DEMAND_CUSTOM';

    const tool = item.toolId ? TOOLS.find(t => t.id === item.toolId) : null;
    if (tool && isCustomChannelTool(tool)) return 'PRINT_ON_DEMAND_CUSTOM';

    const props = item.shopifyProperties || {};
    const mountText = props['Mount Style'] || item.customMount || item.pouch || item.stamp || '';
    const mountGroup = normalizeMountGroupForStock(mountText);
    const sizeSource = `${props['Holster Spec'] || ''} ${props['Channel'] || ''} ${item.stamp || ''} ${item.pouch || ''} ${item.model || ''}`.toUpperCase();

    let sizeCode = '';
    if (/30\/30|30-30|DIVIDED/.test(sizeSource)) {
      const dm = sizeSource.match(/(100|125|150)\s*[X×]\s*60/);
      if (dm) sizeCode = `${dm[1]}X60-3030`;
    }
    if (!sizeCode) {
      const sm = sizeSource.match(/(100|125|150)\s*[X×]\s*(30|45|60)/);
      if (sm) sizeCode = `${sm[1]}X${sm[2]}`;
    }
    if (!sizeCode && tool) {
      const cfg = getToolDisplayConfig(tool);
      sizeCode = getStandardChannelCodeForConfig(cfg) || '';
    }
    if (sizeCode && STANDARD_CHANNEL_SIZES.has(sizeCode) && mountGroup) {
      return `${sizeCode}|${mountGroup}`;
    }
    return 'PRINT_ON_DEMAND_CUSTOM';
  }

  function isLiveStockActive() {
    return Boolean(stockState.loaded && stockState.enabled);
  }

  function getCartQtyForStockKey(stockKey) {
    if (!stockKey) return 0;
    const target = String(stockKey).toUpperCase();
    return state.cart.reduce((sum, item) => {
      if (computeChannelStockKeyForCartItem(item) !== target) return sum;
      return sum + Math.max(0, parseInt(item.qty, 10) || 0);
    }, 0);
  }

  function getChannelStockStatus(stockKey, extraUsedQty) {
    const key = String(stockKey || '').toUpperCase();
    if (key === 'PRINT_ON_DEMAND_CLAMP') {
      return {
        status: 'pod_clamp',
        inStock: true,
        rawStock: Infinity,
        inCart: 0,
        available: Infinity,
        stockKey: key,
        message: 'Clamp Only · Printed to Order (Always Available)'
      };
    }
    if (key === 'PRINT_ON_DEMAND_CUSTOM') {
      return {
        status: 'pod_custom',
        inStock: true,
        rawStock: Infinity,
        inCart: 0,
        available: Infinity,
        stockKey: key,
        message: 'Custom Channel · Printed to Order (Always Available)'
      };
    }
    if (!key || key === 'NON_HOLSTER' || !stockState.loaded || !stockState.enabled) {
      return {
        status: 'untracked',
        inStock: true,
        rawStock: Infinity,
        inCart: 0,
        available: Infinity,
        stockKey: key,
        message: ''
      };
    }
    if (!Object.prototype.hasOwnProperty.call(stockState.map, key)) {
      return {
        status: 'untracked',
        inStock: true,
        rawStock: Infinity,
        inCart: 0,
        available: Infinity,
        stockKey: key,
        message: ''
      };
    }

    const rawStock = Math.max(0, Math.floor(Number(stockState.map[key]) || 0));
    const inCart = getCartQtyForStockKey(key);
    const extra = Math.max(0, Math.floor(Number(extraUsedQty) || 0));
    const available = Math.max(0, rawStock - inCart - extra);
    const readable = formatChannelKeyReadable(key);

    if (available <= 0) {
      return {
        status: 'out',
        inStock: false,
        rawStock,
        inCart,
        available: 0,
        stockKey: key,
        message: inCart + extra > 0 && rawStock > 0
          ? `Out of Stock · All ${rawStock} ${readable} channel${rawStock === 1 ? '' : 's'} already in cart/build`
          : `Out of Stock · ${readable} channel — Clamp Only is still available`
      };
    }
    if (available <= stockState.lowThreshold) {
      return {
        status: 'low',
        inStock: true,
        rawStock,
        inCart,
        available,
        stockKey: key,
        message: `Low Stock · Only ${available} left (${readable} channel · clamp printed to order)`
      };
    }
    return {
      status: 'in',
      inStock: true,
      rawStock,
      inCart,
      available,
      stockKey: key,
      message: `In Stock · ${available} channels ready (${readable} · clamp printed to order)`
    };
  }

  function applyChannelStockPayload(payload) {
    if (!payload) return false;
    if (typeof payload === 'string') {
      // CSV fallback if user supplies a published Google Sheet CSV URL
      const lines = payload.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      if (lines.length < 2) return false;
      const map = {};
      for (let i = 1; i < lines.length; i += 1) {
        const cols = lines[i].split(',');
        const key = String(cols[0] || '').replace(/^"|"$/g, '').trim().toUpperCase();
        if (!key || !key.includes('|')) continue;
        const avail = parseInt(String(cols[6] != null ? cols[6] : cols[4] || '0').replace(/[^0-9-]/g, ''), 10);
        map[key] = Number.isFinite(avail) && avail > 0 ? avail : 0;
      }
      if (!Object.keys(map).length) return false;
      stockState.map = map;
      stockState.enabled = true;
      stockState.loaded = true;
      const byStockKey = {};
      Object.keys(map).forEach(k => {
        const av = map[k];
        byStockKey[k] = {
          available: av,
          reserved: 0,
          leadTimeDays: av > 0 ? 1 : 3,
          status: av > 5 ? 'in_stock' : av > 0 ? 'low_stock' : 'made_to_order'
        };
      });
      stockState.snapshot = { schemaVersion: 'v1', liveStockActive: true, generatedAt: new Date().toISOString(), byStockKey };
      return true;
    }
    if (typeof payload === 'object') {
      if (payload.schemaVersion === 'v1' && payload.byStockKey && typeof payload.byStockKey === 'object') {
        const snap = normalizeStockSnapshot(payload);
        stockState.snapshot = snap;
        const nextMap = {};
        Object.keys(snap.byStockKey).forEach(k => {
          const entry = snap.byStockKey[k];
          nextMap[String(k).toUpperCase()] = Math.max(0, Math.floor(Number(entry.available) || 0));
        });
        stockState.map = nextMap;
        stockState.enabled = Boolean(snap.liveStockActive);
        stockState.loaded = true;
        return true;
      }
      if (payload.stock && typeof payload.stock === 'object') {
        const nextMap = {};
        Object.keys(payload.stock).forEach(k => {
          const cleanKey = String(k || '').trim().toUpperCase();
          if (!cleanKey) return;
          const val = Number(payload.stock[k]);
          nextMap[cleanKey] = Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
        });
        stockState.map = nextMap;
        stockState.enabled = payload.enabled !== false;
        const parsedLow = parseInt(payload.lowStockThreshold, 10);
        stockState.lowThreshold = Number.isFinite(parsedLow) && parsedLow >= 0 ? parsedLow : 5;
        stockState.loaded = true;
        stockState.snapshot = normalizeStockSnapshot({
          enabled: stockState.enabled,
          rows: Object.keys(nextMap).map(k => ({ channelKey: k, available: nextMap[k] }))
        });
        return true;
      }
    }
    return false;
  }

  function notifyStockUiUpdated() {
    if (state.view === 'product') renderProductPage();
    renderCart();
    window.ULAW_RIG_BUILDER?.refreshStock?.();
  }

  function loadChannelStockViaJsonp(baseUrl) {
    return new Promise((resolve, reject) => {
      if (typeof document === 'undefined' || !document.head) {
        reject(new Error('No DOM for JSONP'));
        return;
      }
      const cbName = `ulawStockCb_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
      const script = document.createElement('script');
      const timer = setTimeout(() => {
        cleanup();
        reject(new Error('JSONP timeout'));
      }, 8000);
      function cleanup() {
        clearTimeout(timer);
        if (script.parentNode) script.parentNode.removeChild(script);
        try { delete window[cbName]; } catch (_) { window[cbName] = undefined; }
      }
      window[cbName] = (data) => {
        cleanup();
        resolve(data);
      };
      script.onerror = () => {
        cleanup();
        reject(new Error('JSONP failed'));
      };
      const sep = baseUrl.includes('?') ? '&' : '?';
      script.src = `${baseUrl}${sep}callback=${encodeURIComponent(cbName)}&t=${Date.now()}`;
      document.head.appendChild(script);
    });
  }

  async function loadLiveChannelStock() {
    const rawUrl = String(window.ULAW_STOCK_SNAPSHOT_URL || window.ULAW_STOCK_URL || '').trim();
    if (!rawUrl || typeof fetch !== 'function') return;
    const sep = rawUrl.includes('?') ? '&' : '?';
    const url = `${rawUrl}${sep}t=${Date.now()}`;
    try {
      // No custom headers so Google Apps Script does not trigger a CORS preflight
      const res = await fetch(url, { method: 'GET' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      let parsed = null;
      try {
        parsed = JSON.parse(text);
      } catch (_) {
        parsed = text;
      }
      if (applyChannelStockPayload(parsed)) {
        notifyStockUiUpdated();
      }
    } catch (_) {
      try {
        const data = await loadChannelStockViaJsonp(rawUrl);
        if (applyChannelStockPayload(data)) {
          notifyStockUiUpdated();
        }
      } catch (err) {
        console.log('Channel Stock Notice: using default availability', err);
      }
    }
  }

  function isCustomToolCartItem(item) {
    if (!item) return false;
    return item.isCustomTool === true
      || String(item.key || '').startsWith('byo-')
      || /^Custom ULAW/i.test(String(item.title || ''));
  }

  function formatCustomToolLine(item) {
    const qty = Math.max(1, parseInt(item.qty, 10) || 1);
    const toolText = String(item.customToolInput || String(item.model || '').replace(/^·\s*/, '') || item.title || '').trim();
    const configText = item.customConfig || (/clamp only/i.test(String(item.title || '')) ? 'Clamp Only' : 'Full Holster');
    const mountText = item.customMount || item.pouch || '';
    const rawParts = [
      toolText,
      configText,
      mountText,
      item.customChannelWidth,
      item.customColor,
      item.customRigPlacement
    ].filter(Boolean);
    const parts = [];
    rawParts.forEach(part => {
      const clean = String(part).trim();
      if (!clean) return;
      const isDuplicate = parts.some(existing => existing.toLowerCase() === clean.toLowerCase());
      if (!isDuplicate) parts.push(clean);
    });
    return `[${qty}x] ${parts.join(' | ')}`;
  }

  function buildCustomToolOrderMetadata(cart) {
    const customItems = (Array.isArray(cart) ? cart : []).filter(isCustomToolCartItem);
    if (customItems.length > 0) {
      const totalQty = customItems.reduce((sum, i) => sum + Math.max(1, parseInt(i.qty, 10) || 1), 0);
      const lines = customItems.map(formatCustomToolLine);
      return {
        hasCustomTools: true,
        note: `CUSTOM TOOL HOLSTER ORDER (Can't Find Your Tool):\n${lines.map(l => `- ${l}`).join('\n')}`,
        attributes: {
          'Custom Tool Order': 'Yes',
          'Custom Tool Count': String(totalQty),
          'Custom Tool Details': lines.join('; ')
        }
      };
    }
    return {
      hasCustomTools: false,
      note: '',
      attributes: {
        'Custom Tool Order': 'No',
        'Custom Tool Count': '0',
        'Custom Tool Details': ''
      }
    };
  }

  function buildShopifyLineProperties(item, promo) {
    const props = item && item.shopifyProperties && typeof item.shopifyProperties === 'object'
      ? { ...item.shopifyProperties }
      : {};
    const isCustom = isCustomToolCartItem(item);

    if (!Object.keys(props).length && item) {
      if (isCustom) {
        const configText = item.customConfig || (/clamp only/i.test(String(item.title || '')) ? 'Clamp Only' : 'Full Holster');
        const mountText = item.customMount || item.pouch || configText;
        const toolText = String(item.customToolInput || String(item.model || '').replace(/^·\s*/, '') || item.title || '').trim();
        props['Custom Tool Request'] = 'Yes';
        props['Build Source'] = item.customBuildSource || "Can't Find Your Tool";
        props['Configuration'] = configText;
        props['Mount Style'] = mountText;
        if (item.customChannelWidth) props['Channel Width'] = item.customChannelWidth;
        if (item.customColor) props['Holster Color'] = item.customColor;
        if (item.customRigPlacement) props['Rig Placement'] = item.customRigPlacement;
        props['Tool (Brand / Model / Part #)'] = toolText;
      } else {
        props['Product'] = item.title || 'DELTA BRAVO Item';
        if (item.pouch || item.stamp) {
          props['Configuration'] = item.stamp || item.pouch;
        }
        if (item.brand) props['Tool Brand'] = item.brand;
        if (item.model) props['Tool Model'] = String(item.model).replace(/^·\s*/, '').trim();
        if (item.mpn) props['Part Number'] = item.mpn;
      }
    }

    if (isCustom) {
      props['Custom Tool Request'] = 'Yes';
      if (!props['Build Source']) {
        props['Build Source'] = item.customBuildSource || "Can't Find Your Tool";
      }
    }

    if (item && item.isUlawHolster !== false && promo) {
      props['Promo Deal'] = `Huge Deal: Buy 1 Get 1 Free (${promo.freeCount}/1 Free ULAW Applied)`;
    }

    // Hidden property (underscore prefix) read by Shopify Flow / Apps Script to subtract ONLY stocked standard channels
    const resolvedStockKey = computeChannelStockKeyForCartItem(item);
    props['_Channel Stock Key'] = resolvedStockKey;
    if (!props['_ulaw_schema']) props['_ulaw_schema'] = 'v1';
    if (!Object.prototype.hasOwnProperty.call(props, '_tool_id')) props['_tool_id'] = (item && item.toolId) || null;
    if (!Object.prototype.hasOwnProperty.call(props, '_variant_key')) props['_variant_key'] = (item && item.variantKey) || null;
    if (!Object.prototype.hasOwnProperty.call(props, '_mount_id')) props['_mount_id'] = (item && item.mountId) || null;
    if (!Object.prototype.hasOwnProperty.call(props, '_clamp_only')) props['_clamp_only'] = isClampOnlyCartItem(item);
    if (!props['_stock_key']) props['_stock_key'] = resolvedStockKey;

    return props;
  }

  function syncShopifyCartAttributes() {
    if (getShopifyVariantId() <= 0 && !hasMappedShopifyVariants()) return Promise.resolve();
    const meta = buildCustomToolOrderMetadata(state.cart);
    return fetch('/cart/update.js', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        note: meta.note,
        attributes: meta.attributes
      })
    }).catch(() => {});
  }

  async function syncShopifyCartForCheckout() {
    if (!state.cart.length) {
      return { synced: false, hasCustomTools: false };
    }
    const promo = computeCartBogo(state.cart);
    const meta = buildCustomToolOrderMetadata(state.cart);
    const shopifyItems = state.cart.map(item => ({
      id: resolveShopifyVariantIdForItem(item),
      quantity: Math.max(1, parseInt(item.qty, 10) || 1),
      properties: buildShopifyLineProperties(item, promo)
    })).filter(x => x.id > 0);
    if (!shopifyItems.length) {
      return { synced: false, hasCustomTools: false };
    }

    await fetch('/cart/clear.js', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });

    await fetch('/cart/add.js', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        items: shopifyItems
      })
    });

    await fetch('/cart/update.js', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        note: meta.note,
        attributes: meta.attributes
      })
    });

    return { synced: true, hasCustomTools: meta.hasCustomTools };
  }

  function addByoToCart() {
    const { clampOnly, desiredMountId, brand, model, notes } = state.byo;
    const cleanNotes = String(notes || '').trim();
    const displayTool = [brand, model].filter(Boolean).join(' ').trim() || cleanNotes;
    if ((!desiredMountId && !clampOnly) || !displayTool) return;
    const mountObj = (typeof getMountById === 'function' && desiredMountId) ? getMountById(desiredMountId) : null;
    const mountLabel = clampOnly ? 'Clamp Only' : (mountObj ? mountObj.label : (state.byo.mount || 'MOLLE / Laser-Cut PALS'));
    const configLabel = clampOnly ? 'Clamp Only' : 'Full Holster';
    const title = clampOnly ? 'Custom ULAW Clamp Only' : 'Custom ULAW Holster';
    const price = getByoUnitPrice();
    const challenge = buildCurrentChallengePayload();
    const key = `byo-${clampOnly ? 'clamp' : 'full'}-${(desiredMountId || 'none')}-${displayTool.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    const existing = state.cart.find(i => i.key === key);
    const stockKey = clampOnly ? 'PRINT_ON_DEMAND_CLAMP' : 'PRINT_ON_DEMAND_CUSTOM';
    const canonicalProps = buildCanonicalCartProperties({
      product: null,
      variant: null,
      mount: clampOnly ? null : (mountObj || { id: desiredMountId || 'molle-std', stockMountKey: 'MOLLE' }),
      clampOnly,
      challenge
    });
    const shopifyProperties = Object.assign({
      'Custom Tool Request': 'Yes',
      'Build Source': "Can't Find Your Tool / Fit Issue",
      'Configuration': configLabel,
      'Mount Style': mountLabel,
      'Tool (Brand / Model / Part #)': displayTool,
      '_Channel Stock Key': stockKey
    }, canonicalProps);

    let cartEntry = existing;
    if (existing) {
      existing.qty += 1;
      existing.isCustomTool = true;
      existing.mountId = clampOnly ? null : (desiredMountId || 'molle-std');
      existing.customToolInput = displayTool;
      existing.customConfig = configLabel;
      existing.customMount = mountLabel;
      existing.customBuildSource = "Can't Find Your Tool / Fit Issue";
      existing.channelStockKey = stockKey;
      existing.shopifyProperties = shopifyProperties;
    } else {
      cartEntry = {
        key,
        toolId: null,
        variantKey: null,
        mountId: clampOnly ? null : (desiredMountId || 'molle-std'),
        title,
        brand: configLabel,
        model: `· ${displayTool}`,
        mpn: challenge.sku || '',
        pouch: mountLabel,
        stamp: `BYO · ${configLabel} · ${mountLabel}`,
        price,
        qty: 1,
        isUlawHolster: true,
        isCustomTool: true,
        customToolInput: displayTool,
        customConfig: configLabel,
        customMount: mountLabel,
        customBuildSource: "Can't Find Your Tool / Fit Issue",
        channelStockKey: stockKey,
        shopifyProperties,
        image: DEFAULT_HOLSTER_IMAGE
      };
      state.cart.push(cartEntry);
    }

    saveCart();
    renderCart();
    openCart();

    const promo = computeCartBogo(state.cart);
    const variantId = resolveShopifyVariantIdForItem(cartEntry);
    if (variantId > 0) {
      fetch('/cart/add.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: [{
            id: variantId,
            quantity: 1,
            properties: buildShopifyLineProperties(cartEntry, promo)
          }]
        })
      })
        .then(() => syncShopifyCartAttributes())
        .catch(err => console.log('Shopify Cart Notice:', err));
    }
  }

  // ==========================================================================
  // AMAZON-STYLE CATEGORY CATALOG & DEDICATED ITEM PRODUCT PAGES
  // ==========================================================================
  function getVisibleStoreCategories() {
    return STORE_CATEGORIES.filter(c => !c.hidden);
  }

  function getCategoryInfo(categoryId) {
    const visible = getVisibleStoreCategories();
    return visible.find(c => c.id === categoryId)
      || visible.find(c => c.id === 'holsters')
      || { id: 'holsters', name: 'Holsters', shortName: 'Holsters', subtitle: '' };
  }

  function dismissShopDropdown() {
    const drop = document.getElementById('db-nav-shop');
    const btn = document.getElementById('db-nav-shop-btn');
    if (drop) {
      drop.classList.remove('is-open');
      if (drop.matches(':hover')) {
        drop.classList.add('is-dismissed');
      }
      if (document.activeElement && drop.contains(document.activeElement)) {
        document.activeElement.blur();
      }
    }
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function openCatalog(category, opts) {
    const validIds = getVisibleStoreCategories().map(c => c.id);
    const nextCat = validIds.includes(category) ? category : 'holsters';
    state.catalogCategory = nextCat;
    state.catalogQuery = '';
    const searchEl = document.getElementById('db-catalog-search');
    if (searchEl) searchEl.value = '';
    dismissShopDropdown();
    showView('catalog', opts);
  }

  function openBuildForQuery(queryText, returnView) {
    state.buildReturnView = returnView || 'catalog';
    const clean = String(queryText || '').trim();
    if (clean) {
      state.byo.notes = clean;
    }
    showView('build');
  }

  function openCatalogProduct(prod, fallbackQuery) {
    if (!prod) return;
    if (prod.action === 'product') {
      const queryText = String(fallbackQuery !== undefined ? fallbackQuery : state.catalogQuery || '').trim();
      state.productReturnView = 'catalog';
      state.activeCategoryChip = 'all';
      state.toolTypeName = prod.presetToolType || '';
      state.brand = '';
      state.toolId = '';
      state.variantKey = '';
      state.clampOnly = false;
      state.mount = '';
      state.mountId = '';
      state.customImage = null;

      const typeObj = state.toolTypeName ? (TOOL_TYPES.find(t => t.name === state.toolTypeName) || null) : null;
      const scopedPool = typeObj ? getToolsForType(typeObj) : TOOLS;
      const pre = inferPreselectionFromQuery(queryText, {
        searchTools,
        scopedTools: scopedPool,
        allTools: TOOLS,
      });

      if (pre.tool) {
        state.toolTypeName = getToolTypeForTool(pre.tool).name;
        state.activeCategoryChip = pre.tool.category || 'all';
        state.brand = pre.tool.brand;
        state.toolId = pre.tool.id;
        state.variantKey = (pre.tool.variants && pre.tool.variants[0]) ? pre.tool.variants[0].variantKey : '';
        state.pouchId = getDefaultPouchId(pre.tool);
        state.heightOverride = 'auto';
        state.customWidthMm = pre.tool.defaultChannelWidth || 45;
      } else {
        if (pre.brand) state.brand = pre.brand;
        if (!state.toolTypeName && pre.category) state.activeCategoryChip = pre.category;
      }

      const prodSearchInput = document.getElementById('db-product-search-v1');
      const prodSearchClear = document.getElementById('db-product-search-clear');
      const displayQuery = pre.tool ? (pre.tool.displayName || `${pre.tool.brand} ${pre.tool.model}`) : queryText;
      if (prodSearchInput) prodSearchInput.value = displayQuery;
      if (prodSearchClear) prodSearchClear.classList.toggle('is-visible', Boolean(displayQuery));

      showView('product');
    } else if (prod.action === 'build') {
      state.productReturnView = 'catalog';
      openBuildForQuery(fallbackQuery || '', 'catalog');
    } else {
      openCatalogItem(prod.id);
    }
  }

  function getCatalogMatches(query, categoryId) {
    const visibleCategoryIds = new Set(getVisibleStoreCategories().map(c => c.id));
    const q = String(query || '').trim().toLowerCase();
    return CATALOG_PRODUCTS.filter(prod => {
      if (!visibleCategoryIds.has(prod.category)) {
        return false;
      }
      if (categoryId && categoryId !== 'all' && prod.category !== categoryId) {
        return false;
      }
      if (!q) return true;
      const parts = [
        prod.name,
        prod.summary,
        prod.description || '',
        prod.category,
        (prod.specs || []).join(' ')
      ];
      if (prod.presetToolType) {
        const typeObj = TOOL_TYPES.find(t => t.name === prod.presetToolType);
        if (typeObj) {
          parts.push(typeObj.name);
          if (Array.isArray(typeObj.keywords)) {
            parts.push(typeObj.keywords.join(' '));
          }
          const toolsInType = getToolsForType(typeObj) || [];
          toolsInType.forEach(t => {
            parts.push(t.brand || '', t.model || '', t.mpn || '', t.type || '', t.presetName || '', (t.aliases || []).join(' '));
          });
        }
      }
      const hay = parts.join(' ').toLowerCase();
      return q.split(/\s+/).every(tok => matchesSearchToken(hay, tok));
    });
  }

  function renderCatalogPage() {
    const visibleCategories = getVisibleStoreCategories();
    const catInfo = getCategoryInfo(state.catalogCategory);
    const titleEl = document.getElementById('db-catalog-title');
    const subEl = document.getElementById('db-catalog-subtitle');
    const tabsEl = document.getElementById('db-catalog-tabs');
    const searchEl = document.getElementById('db-catalog-search');
    const gridEl = document.getElementById('db-catalog-grid');

    if (titleEl) titleEl.textContent = catInfo.name;
    if (subEl) subEl.textContent = catInfo.subtitle || '';
    if (searchEl) {
      const placeholderText = catInfo.searchPlaceholder || 'Search holsters, accessories...';
      searchEl.placeholder = placeholderText;
      searchEl.setAttribute('aria-label', placeholderText);
      if (document.activeElement !== searchEl) {
        searchEl.value = state.catalogQuery;
      }
    }

    if (tabsEl) {
      tabsEl.innerHTML = visibleCategories.map(cat => `
        <button type="button" class="db-cat-tab ${cat.id === state.catalogCategory ? 'is-active' : ''}" role="tab" aria-selected="${cat.id === state.catalogCategory}" data-cat-tab="${escapeHtml(cat.id)}">
          ${escapeHtml(cat.shortName)}
        </button>
      `).join('');
      tabsEl.querySelectorAll('[data-cat-tab]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.catalogCategory = btn.getAttribute('data-cat-tab') || 'all';
          renderCatalogPage();
        });
      });
    }

    const matches = getCatalogMatches(state.catalogQuery, state.catalogCategory);
    const trimmedQuery = String(state.catalogQuery || '').trim();
    const isFallbackCard = !matches.length;
    const cantFindProd = CATALOG_PRODUCTS.find(p => p.action === 'build' || p.id === 'ulaw-cant-find-tool');
    const list = isFallbackCard ? (cantFindProd ? [cantFindProd] : []) : matches;

    if (!gridEl) return;

    gridEl.innerHTML = list.map(prod => {
      const mediaHtml = (isProductImagesEnabled() && prod.image)
        ? `
          <div class="db-product-card__media${prod.imageFit === 'cover' ? ' is-cover' : ''}">
            <img class="db-product-card__img" src="${escapeHtml(prod.image)}" alt="${escapeHtml(prod.name)}" loading="lazy"${prod.imagePos ? ` style="object-position:${escapeHtml(prod.imagePos)};"` : ''} />
          </div>
        `
        : '';

      return `
        <button type="button" class="db-product-card" data-catalog-id="${escapeHtml(prod.id)}">
          ${mediaHtml}
          <div class="db-product-card__body">
            <div class="db-product-card__title">${escapeHtml(prod.name)}</div>
            <div class="db-product-card__foot">
              <span class="db-product-card__price">${escapeHtml(prod.priceDisplay || formatPrice(prod.price))}</span>
              <span class="db-product-card__arrow" aria-hidden="true">&rarr;</span>
            </div>
          </div>
        </button>
      `;
    }).join('');

    gridEl.querySelectorAll('[data-catalog-id]').forEach(card => {
      card.addEventListener('click', () => {
        const id = card.getAttribute('data-catalog-id');
        const prod = CATALOG_PRODUCTS.find(p => p.id === id);
        openCatalogProduct(prod, trimmedQuery);
      });
    });
  }

  function openCatalogItem(itemId) {
    const item = CATALOG_PRODUCTS.find(p => p.id === itemId);
    if (!item) return;
    state.activeItemId = item.id;
    state.itemOption = '';
    state.itemImage = null;
    showView('item');
  }

  function renderItemPage() {
    const item = CATALOG_PRODUCTS.find(p => p.id === state.activeItemId)
      || CATALOG_PRODUCTS.find(p => p.action === 'item');
    if (!item) return;
    state.activeItemId = item.id;

    const catInfo = getCategoryInfo(item.category);
    const backBtn = document.getElementById('db-item-back-btn');
    const catEl = document.getElementById('db-item-category');
    const titleEl = document.getElementById('db-item-title');
    const priceEl = document.getElementById('db-item-price');
    const descEl = document.getElementById('db-item-desc');
    const specsEl = document.getElementById('db-item-specs');
    const optField = document.getElementById('db-item-option-field');
    const optLabel = document.getElementById('db-item-option-label');
    const optSelect = document.getElementById('db-item-option-select');
    const addBtn = document.getElementById('db-item-add-btn');

    if (backBtn) backBtn.innerHTML = `&larr; Back to ${escapeHtml(catInfo.name)}`;
    if (catEl) catEl.textContent = catInfo.name;
    if (titleEl) titleEl.textContent = item.name;
    const itemPhotoSubEl = document.getElementById('db-item-photo-sub');
    if (itemPhotoSubEl) itemPhotoSubEl.textContent = item.name;

    if (isProductImagesEnabled()) {
      const cardEl = document.getElementById('db-item-image-card');
      const imgEl = document.getElementById('db-item-img');
      const thumbsEl = document.getElementById('db-item-thumbs');
      const gallery = Array.isArray(item.gallery) ? item.gallery : [];
      const activeEntry = (state.itemImage && gallery.find(g => g.src === state.itemImage))
        || gallery[0]
        || { src: item.image || DEFAULT_HOLSTER_IMAGE, alt: item.name, fit: item.imageFit || 'contain', pos: item.imagePos || '' };
      const isCover = activeEntry.fit === 'cover';

      if (cardEl) cardEl.classList.toggle('is-cover', isCover);
      if (imgEl) {
        imgEl.src = activeEntry.src;
        imgEl.alt = activeEntry.alt || item.name;
        imgEl.style.objectPosition = activeEntry.pos || 'center';
      }
      if (thumbsEl) {
        if (gallery.length > 1) {
          thumbsEl.style.display = 'grid';
          thumbsEl.innerHTML = gallery.map(g => `
            <button type="button" class="db-thumb${g.fit === 'cover' ? ' is-cover' : ''}${g.src === activeEntry.src ? ' is-active' : ''}" data-item-photo-src="${escapeHtml(g.src)}" aria-label="${escapeHtml(g.alt || item.name)}">
              <img src="${escapeHtml(g.src)}" alt="${escapeHtml(g.alt || item.name)}"${g.pos ? ` style="object-position:${escapeHtml(g.pos)};"` : ''} />
            </button>
          `).join('');
          thumbsEl.querySelectorAll('[data-item-photo-src]').forEach(btn => {
            btn.addEventListener('click', () => {
              state.itemImage = btn.getAttribute('data-item-photo-src');
              renderItemPage();
            });
          });
        } else {
          thumbsEl.style.display = 'none';
          thumbsEl.innerHTML = '';
        }
      }
    }

    if (priceEl) priceEl.textContent = item.priceDisplay || formatPrice(item.price);
    if (descEl) descEl.textContent = item.description || item.summary || '';
    if (specsEl) {
      specsEl.innerHTML = (item.specs || []).map(s => `<li>${escapeHtml(s)}</li>`).join('');
    }

    const hasOptions = Array.isArray(item.options) && item.options.length > 0;
    if (optField && optSelect) {
      if (hasOptions) {
        optField.style.display = 'block';
        if (optLabel) optLabel.textContent = item.optionLabel || 'Option';
        optSelect.innerHTML = `
          <option value="" disabled ${!state.itemOption ? 'selected' : ''}>Select ${escapeHtml(item.optionLabel || 'Option')}</option>
          ${item.options.map(opt => `
            <option value="${escapeHtml(opt)}" ${opt === state.itemOption ? 'selected' : ''}>${escapeHtml(opt)}</option>
          `).join('')}
        `;
        optSelect.classList.toggle('is-placeholder', !state.itemOption);
      } else {
        optField.style.display = 'none';
        state.itemOption = '';
      }
    }

    if (addBtn) {
      addBtn.disabled = hasOptions && !state.itemOption;
      if (hasOptions && !state.itemOption) {
        addBtn.textContent = `Select ${item.optionLabel || 'Option'}`;
      } else {
        addBtn.textContent = `Add to Cart · ${item.priceDisplay || formatPrice(item.price)}`;
      }
    }
  }

  function addCatalogItemToCart() {
    const item = CATALOG_PRODUCTS.find(p => p.id === state.activeItemId);
    if (!item) return;
    const hasOptions = Array.isArray(item.options) && item.options.length > 0;
    if (hasOptions && !state.itemOption) return;

    const optionText = hasOptions ? state.itemOption : '';
    const catInfo = getCategoryInfo(item.category);
    const key = `cat-${item.id}${optionText ? '-' + optionText.toLowerCase().replace(/[^a-z0-9]+/g, '-') : ''}`;
    const existing = state.cart.find(i => i.key === key);
    const shopifyProperties = {
      'Category': catInfo.name,
      'Product': item.name,
      ...(optionText ? { [item.optionLabel || 'Option']: optionText } : {}),
      '_Channel Stock Key': 'NON_HOLSTER'
    };

    let cartEntry = existing;
    if (existing) {
      existing.qty += 1;
      existing.channelStockKey = 'NON_HOLSTER';
      existing.shopifyProperties = shopifyProperties;
    } else {
      cartEntry = {
        key,
        toolId: null,
        title: item.name,
        brand: catInfo.shortName,
        model: optionText ? `· ${optionText}` : '',
        mpn: '',
        pouch: optionText || 'Standard',
        stamp: item.name,
        price: item.price,
        qty: 1,
        isUlawHolster: false,
        channelStockKey: 'NON_HOLSTER',
        shopifyProperties,
        image: item.image || DEFAULT_HOLSTER_IMAGE
      };
      state.cart.push(cartEntry);
    }

    saveCart();
    renderCart();
    openCart();

    const variantId = resolveShopifyVariantIdForItem(cartEntry);
    if (variantId > 0) {
      fetch('/cart/add.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: [{
            id: variantId,
            quantity: 1,
            properties: buildShopifyLineProperties(cartEntry, computeCartBogo(state.cart))
          }]
        })
      })
        .then(() => syncShopifyCartAttributes())
        .catch(err => console.log('Shopify Cart Notice:', err));
    }
  }

  function addBatchToCart(items) {
    if (!Array.isArray(items) || !items.length) return;
    items.forEach(entry => {
      if (!entry || !entry.title) return;
      const existing = state.cart.find(i => i.key === entry.key);
      if (existing) {
        existing.qty += (entry.qty || 1);
        if (entry.isCustomTool) existing.isCustomTool = true;
        if (entry.customToolInput) existing.customToolInput = entry.customToolInput;
        if (entry.customConfig) existing.customConfig = entry.customConfig;
        if (entry.customMount) existing.customMount = entry.customMount;
        if (entry.customChannelWidth) existing.customChannelWidth = entry.customChannelWidth;
        if (entry.customColor) existing.customColor = entry.customColor;
        if (entry.customRigPlacement) existing.customRigPlacement = entry.customRigPlacement;
        if (entry.customBuildSource) existing.customBuildSource = entry.customBuildSource;
        if (entry.channelStockKey) existing.channelStockKey = entry.channelStockKey;
        if (entry.shopifyProperties) existing.shopifyProperties = { ...entry.shopifyProperties };
      } else {
        state.cart.push({
          key: entry.key,
          toolId: entry.toolId || null,
          title: entry.title,
          brand: entry.brand || 'ULAW',
          model: entry.model || '',
          mpn: entry.mpn || '',
          pouch: entry.pouch || 'Standard',
          stamp: entry.stamp || entry.title,
          price: Number(entry.price) || 0,
          qty: entry.qty || 1,
          isUlawHolster: entry.isUlawHolster !== false,
          ...(entry.channelStockKey ? { channelStockKey: entry.channelStockKey } : {}),
          ...(entry.isCustomTool ? { isCustomTool: true } : {}),
          ...(entry.customToolInput ? { customToolInput: entry.customToolInput } : {}),
          ...(entry.customConfig ? { customConfig: entry.customConfig } : {}),
          ...(entry.customMount ? { customMount: entry.customMount } : {}),
          ...(entry.customChannelWidth ? { customChannelWidth: entry.customChannelWidth } : {}),
          ...(entry.customColor ? { customColor: entry.customColor } : {}),
          ...(entry.customRigPlacement ? { customRigPlacement: entry.customRigPlacement } : {}),
          ...(entry.customBuildSource ? { customBuildSource: entry.customBuildSource } : {}),
          ...(entry.shopifyProperties ? { shopifyProperties: { ...entry.shopifyProperties } } : {}),
          image: entry.image || resolveCartItemImage(entry)
        });
      }
    });

    saveCart();
    renderCart();
    openCart();

    const promo = computeCartBogo(state.cart);
    const shopifyItems = items.map(entry => ({
      id: resolveShopifyVariantIdForItem(entry),
      quantity: Math.max(1, parseInt(entry && entry.qty, 10) || 1),
      properties: buildShopifyLineProperties(entry, promo)
    })).filter(x => x.id > 0);
    if (shopifyItems.length > 0) {
      fetch('/cart/add.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: shopifyItems
        })
      })
        .then(() => syncShopifyCartAttributes())
        .catch(err => console.log('Shopify Cart Notice:', err));
    }
  }

  // ==========================================================================
  // CART & FIRST ORDER BOGO DEAL (BUY 1 GET 1 FREE — MAX 1 FREE ULAW PER ORDER)
  // ==========================================================================
  const BOGO_MAX_FREE_ULAWS = 1; // Limit 1 free ULAW on the first order (buying 8 ULAWs = 1 free, 7 paid)

  function computeCartBogo(cart) {
    let totalQty = 0;
    let ulawQty = 0;
    let subtotal = 0;
    let cheapestRowIdx = -1;
    let cheapestPrice = Infinity;

    const rows = Array.isArray(cart) ? cart : [];
    rows.forEach((item, idx) => {
      const isUlaw = item && item.isUlawHolster !== false;
      const qty = Math.max(0, parseInt(item && item.qty, 10) || 0);
      const price = Number(item && item.price) || 0;
      totalQty += qty;
      subtotal += price * qty;
      if (isUlaw && qty > 0) {
        ulawQty += qty;
        if (price < cheapestPrice) {
          cheapestPrice = price;
          cheapestRowIdx = idx;
        }
      }
    });

    const freeCount = (ulawQty >= 2 && BOGO_MAX_FREE_ULAWS > 0 && cheapestRowIdx >= 0) ? 1 : 0;
    const discount = freeCount > 0 ? cheapestPrice : 0;
    const paidCount = Math.max(0, totalQty - freeCount);

    const rowBreakdown = rows.map((item, idx) => {
      const qty = Math.max(0, parseInt(item && item.qty, 10) || 0);
      const price = Number(item && item.price) || 0;
      const rowFreeQty = (freeCount > 0 && idx === cheapestRowIdx) ? 1 : 0;
      const rowPaidQty = Math.max(0, qty - rowFreeQty);
      const rowSubtotal = price * qty;
      const rowDiscount = price * rowFreeQty;
      return {
        rowSubtotal,
        rowDiscount,
        rowTotal: Math.max(0, rowSubtotal - rowDiscount),
        rowPaidQty,
        rowFreeQty
      };
    });

    const canClaimFreeSecond = ulawQty === 1 && freeCount === 0;

    return {
      totalQty,
      ulawQty,
      paidCount,
      freeCount,
      canClaimFreeSecond,
      subtotal,
      discount,
      total: Math.max(0, subtotal - discount),
      rowBreakdown
    };
  }

  function resolveCartItemImage(item) {
    if (!item) return DEFAULT_HOLSTER_IMAGE;
    const isLegacyImage = !item.image || typeof item.image !== 'string' ||
      /(^|\/)(knife-holster|knipex-pliers-ulaw|marker-holster|milwaukee-pliers-ulaw|multitool-holster|pica-dry-ulaw|pliers-holster|scissors-125x30-ulaw|screwdriver-holster|stream-|tapemeasure-holster|ulaw-side-profile)\./i.test(item.image);

    const matchedTool = TOOLS.find(t =>
      (item.toolId && t.id === item.toolId) ||
      (item.mpn && t.mpn === item.mpn) ||
      (item.model && t.model === item.model && (!item.brand || t.brand === item.brand))
    );
    if (matchedTool && isLegacyImage && matchedTool.image) {
      return matchedTool.image;
    }

    const matchedCatalog = CATALOG_PRODUCTS.find(p => p && p.name && item.title && p.name === item.title);
    if (matchedCatalog && isLegacyImage && matchedCatalog.image) {
      return matchedCatalog.image;
    }

    if (item.image && typeof item.image === 'string' && !isLegacyImage) {
      if (window.ULAW_ASSET_URLS && item.image.startsWith('assets/images/')) {
        const fileName = item.image.replace(/^assets\/images\//, '');
        if (window.ULAW_ASSET_URLS[fileName]) {
          return window.ULAW_ASSET_URLS[fileName];
        }
      }
      return item.image;
    }
    return (matchedTool && matchedTool.image) || (matchedCatalog && matchedCatalog.image) || DEFAULT_HOLSTER_IMAGE;
  }

  function addToCart() {
    const cfg = getActiveConfig();
    if (!cfg) return;
    const { tool } = cfg;
    const isClampOnly = !!state.clampOnly;
    const mountObj = isClampOnly ? null : resolveMountObjFromState(tool);
    if (!isClampOnly && !mountObj) return;

    const stockKey = resolveStockKeyForSelection(cfg.variant, mountObj, isClampOnly);
    const unitPrice = getEffectiveProductPrice(cfg, isClampOnly);
    const mountLabel = isClampOnly ? 'Clamp Only' : mountObj.label;
    const key = `${cfg.sku}-${cfg.variantKey}-${isClampOnly ? 'clamp-only' : mountObj.id}`;
    const activeImgSrc = state.customImage || getToolImageForMount(tool, isClampOnly ? '' : mountObj.label);
    const existing = state.cart.find(i => i.key === key);
    const canonicalProps = buildCanonicalCartProperties({
      product: tool,
      variant: cfg.variant,
      mount: mountObj,
      clampOnly: isClampOnly
    });
    const shopifyProperties = Object.assign({
      'Configuration': isClampOnly ? 'Clamp Only (No Outer Channel)' : 'Full Holster (Clamp + Channel)',
      'Mount Style': mountLabel,
      'Tool Brand': tool.brand,
      'Tool Model': tool.model,
      'Part Number': tool.mpn || '',
      'Channel': isClampOnly ? 'None (Clamp Only)' : cfg.pouch.name,
      'Holster Spec': isClampOnly ? `ULAW ${cfg.clampMark} (Clamp Only)` : `ULAW ${cfg.clampMark} · ${cfg.channelMark}`,
      '_Channel Stock Key': stockKey
    }, canonicalProps);

    let cartEntry = existing;
    if (existing) {
      existing.qty += 1;
      existing.toolId = tool.id;
      existing.variantKey = cfg.variantKey;
      existing.mountId = mountObj ? mountObj.id : null;
      existing.price = unitPrice;
      existing.image = activeImgSrc;
      existing.channelStockKey = stockKey;
      existing.shopifyProperties = shopifyProperties;
    } else {
      cartEntry = {
        key,
        toolId: tool.id,
        variantKey: cfg.variantKey,
        mountId: mountObj ? mountObj.id : null,
        title: isClampOnly ? 'ULAW Clamp Only' : 'ULAW Holster',
        brand: tool.brand,
        model: tool.model,
        mpn: tool.mpn,
        pouch: isClampOnly ? `Clamp Only · ${cfg.clampMark}` : `${mountLabel} · ${cfg.pouch.name}`,
        stamp: isClampOnly ? `ULAW ${cfg.clampMark} (Clamp Only)` : `ULAW ${cfg.clampMark} · ${cfg.channelMark} · ${mountLabel}`,
        price: unitPrice,
        qty: 1,
        isUlawHolster: true,
        channelStockKey: stockKey,
        shopifyProperties,
        image: activeImgSrc
      };
      state.cart.push(cartEntry);
    }

    saveCart();
    renderCart();
    openCart();

    const promo = computeCartBogo(state.cart);

    // Live Shopify Cart API Integration (POST /cart/add.js)
    const variantId = resolveShopifyVariantIdForItem(cartEntry);
    if (variantId > 0) {
      fetch('/cart/add.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: [{
            id: variantId,
            quantity: 1,
            properties: buildShopifyLineProperties(cartEntry, promo)
          }]
        })
      })
        .then(() => syncShopifyCartAttributes())
        .catch(err => console.log('Shopify Cart Notice:', err));
    }
  }

  function renderCart() {
    const promo = computeCartBogo(state.cart);
    const count = promo.totalQty;

    const cartBtn = document.getElementById('db-cart-btn');
    const countEl = document.getElementById('db-cart-count');
    if (cartBtn) cartBtn.classList.toggle('has-items', count > 0);
    if (countEl) countEl.textContent = count;

    const subtotalRowEl = document.getElementById('db-cart-subtotal-row');
    const subtotalEl = document.getElementById('db-cart-subtotal');
    const discountRowEl = document.getElementById('db-cart-discount-row');
    const discountLabelEl = document.getElementById('db-cart-discount-label');
    const discountEl = document.getElementById('db-cart-discount');
    const totalEl = document.getElementById('db-cart-total');
    const checkoutBtn = document.querySelector('.db-checkout-btn');
    if (checkoutBtn) {
      checkoutBtn.disabled = state.cart.length === 0;
    }

    if (subtotalRowEl && subtotalEl) {
      subtotalRowEl.style.display = promo.discount > 0 ? 'flex' : 'none';
      subtotalEl.textContent = formatPrice(promo.subtotal);
    }
    if (discountRowEl && discountEl) {
      discountRowEl.style.display = promo.discount > 0 ? 'flex' : 'none';
      if (discountLabelEl) {
        discountLabelEl.textContent = 'Huge Deal (1 Free)';
      }
      discountEl.textContent = `-${formatPrice(promo.discount)}`;
    }
    if (totalEl) {
      totalEl.textContent = formatPrice(promo.total);
    }

    const bannerEl = document.getElementById('db-cart-bogo-banner');
    if (bannerEl) {
      if (count === 0 || (promo.ulawQty === 0 && promo.freeCount === 0)) {
        bannerEl.innerHTML = `
          <div class="db-bogo-note">
            <span class="db-bogo-note__badge">HUGE DEAL</span>
            <span><strong>Buy One Get One Free</strong> (1 free ULAW holster per order, lowest-priced free)!</span>
          </div>
        `;
      } else if (promo.canClaimFreeSecond) {
        bannerEl.innerHTML = `
          <div class="db-bogo-note db-bogo-note--action">
            <div class="db-bogo-note__top">
              <span class="db-bogo-note__badge">HUGE DEAL</span>
              <span>Your 2nd ULAW is <strong>FREE</strong> (lowest-priced)!</span>
            </div>
            <div class="db-bogo-actions">
              <button type="button" class="db-bogo-claim-btn" id="db-bogo-browse-btn">
                Pick Your Free 2nd Holster &rarr;
              </button>
              <button type="button" class="db-bogo-claim-btn db-bogo-claim-btn--secondary" id="db-bogo-claim-btn">
                + Duplicate This Holster Free ($0)
              </button>
            </div>
          </div>
        `;
        bannerEl.querySelector('#db-bogo-browse-btn')?.addEventListener('click', () => {
          closeCart();
          openCatalog('holsters');
        });
        bannerEl.querySelector('#db-bogo-claim-btn')?.addEventListener('click', () => {
          for (let i = state.cart.length - 1; i >= 0; i--) {
            if (state.cart[i].isUlawHolster !== false) {
              const dupKey = computeChannelStockKeyForCartItem(state.cart[i]);
              if (getChannelStockStatus(dupKey).available <= 0) {
                continue;
              }
              state.cart[i].qty += 1;
              saveCart();
              renderCart();
              if (state.view === 'product') renderProductPage();
              syncShopifyCartAttributes();
              break;
            }
          }
        });
      } else {
        bannerEl.innerHTML = `
          <div class="db-bogo-note db-bogo-note--applied">
            <span class="db-bogo-note__badge">HUGE DEAL APPLIED</span>
            <span><strong>1 FREE ULAW</strong> applied (-${formatPrice(promo.discount)})</span>
          </div>
        `;
      }
    }

    const listEl = document.getElementById('db-cart-list');
    if (!listEl) return;

    if (!state.cart.length) {
      listEl.innerHTML = `<div style="color:var(--db-muted);font-size:0.9rem;text-align:center;padding:32px 0;">Cart is empty</div>`;
      if (state.view === 'rig-builder') {
        window.ULAW_RIG_BUILDER?.refreshPricing?.();
      }
      return;
    }

    listEl.innerHTML = state.cart.map((item, idx) => {
      const rb = promo.rowBreakdown[idx];
      const cleanModel = String(item.model || '').replace(/^·\s*/, '').trim();
      const pouchText = String(item.pouch || '').trim();
      const isDuplicatePouch = Boolean(pouchText && cleanModel && cleanModel.toLowerCase().includes(pouchText.toLowerCase()));
      const imgHtml = isProductImagesEnabled()
        ? `<img class="db-cart-row__img" src="${resolveCartItemImage(item)}" alt="${escapeHtml(cleanModel || item.title)}">`
        : '';
      const priceHtml = rb.rowFreeQty > 0
        ? `<span class="db-cart-row__strike">${formatPrice(rb.rowSubtotal)}</span> <span class="db-cart-row__final">${rb.rowTotal === 0 ? 'FREE' : formatPrice(rb.rowTotal)}</span>`
        : `${formatPrice(rb.rowSubtotal)}`;
      const discountBadgeHtml = rb.rowFreeQty > 0
        ? `<span class="db-cart-row__bogo-tag">1 FREE (BOGO)</span>`
        : '';
      const mpnSuffix = item.mpn ? ` (#${escapeHtml(item.mpn)})` : '';
      const pouchHtml = (!isDuplicatePouch && pouchText)
        ? `<span class="db-cart-row__meta">${escapeHtml(pouchText)}</span>`
        : `<span class="db-cart-row__meta"></span>`;
      const itemStockKey = computeChannelStockKeyForCartItem(item);
      const itemStock = getChannelStockStatus(itemStockKey);
      const isTrackedAtCap = (itemStock.status === 'out' && itemStockKey && itemStockKey.includes('|'));
      const stockNoteHtml = isTrackedAtCap
        ? `<div class="db-cart-row__stock-note">Max available channel stock in cart</div>`
        : '';

      return `
        <div class="db-cart-row">
          ${imgHtml}
          <div class="db-cart-row__info">
            <div class="db-cart-row__title">
              <span>${escapeHtml(item.title)} — ${priceHtml}</span>
              ${discountBadgeHtml}
            </div>
            <div class="db-cart-row__meta">${escapeHtml(item.brand)}${cleanModel ? ' · ' + escapeHtml(cleanModel) : ''}${mpnSuffix}</div>
            ${stockNoteHtml}
            <div class="db-cart-row__controls">
              ${pouchHtml}
              <div class="db-cart-qty">
                <button type="button" class="db-cart-qty__btn" data-qty-dec="${idx}" aria-label="Decrease quantity">&minus;</button>
                <span class="db-cart-qty__val">${item.qty}</span>
                <button type="button" class="db-cart-qty__btn" data-qty-inc="${idx}" aria-label="Increase quantity"${isTrackedAtCap ? ' disabled' : ''}>+</button>
              </div>
            </div>
          </div>
          <button type="button" class="db-cart-row__remove" data-remove="${idx}" aria-label="Remove">✕</button>
        </div>
      `;
    }).join('');

    if (state.view === 'rig-builder') {
      window.ULAW_RIG_BUILDER?.refreshPricing?.();
    }

    listEl.querySelectorAll('[data-qty-dec]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-qty-dec'), 10);
        if (!state.cart[idx]) return;
        if (state.cart[idx].qty > 1) {
          state.cart[idx].qty -= 1;
        } else {
          state.cart.splice(idx, 1);
        }
        saveCart();
        renderCart();
        if (state.view === 'product') renderProductPage();
        syncShopifyCartAttributes();
      });
    });

    listEl.querySelectorAll('[data-qty-inc]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-qty-inc'), 10);
        if (!state.cart[idx]) return;
        const incKey = computeChannelStockKeyForCartItem(state.cart[idx]);
        if (getChannelStockStatus(incKey).available <= 0) return;
        state.cart[idx].qty += 1;
        saveCart();
        renderCart();
        if (state.view === 'product') renderProductPage();
        syncShopifyCartAttributes();
      });
    });

    listEl.querySelectorAll('[data-remove]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-remove'), 10);
        state.cart.splice(idx, 1);
        saveCart();
        renderCart();
        if (state.view === 'product') renderProductPage();
        syncShopifyCartAttributes();
      });
    });
  }

  function openCart() {
    document.getElementById('db-backdrop')?.classList.add('is-open');
    document.getElementById('db-drawer')?.classList.add('is-open');
  }

  function closeCart() {
    document.getElementById('db-backdrop')?.classList.remove('is-open');
    document.getElementById('db-drawer')?.classList.remove('is-open');
  }

  // ==========================================================================
  // HOME PAGE MOVING STREAM (ONLY THE TWO FLOATING TOOLS, NO BACKGROUND)
  // ==========================================================================
  function renderHomeStream() {
    if (!isProductImagesEnabled()) return;
    const trackEl = document.getElementById('db-stream-track');
    const items = STREAM_ITEMS || [];
    if (!trackEl || !items.length) return;

    // Build seamless looping stream using ONLY the two floating tools
    const repeatCount = 6;
    const halfSet = [];
    for (let i = 0; i < repeatCount; i++) {
      halfSet.push(...items);
    }
    const fullLoop = [...halfSet, ...halfSet];

    trackEl.innerHTML = fullLoop.map(item => `
      <div class="db-stream__item" data-tool-id="${item.toolId}" data-photo-src="${item.src}" title="${escapeHtml(item.name)}">
        <img class="db-stream__img" src="${item.src}" alt="${escapeHtml(item.alt)}" />
      </div>
    `).join('');

    trackEl.querySelectorAll('.db-stream__item').forEach(card => {
      card.addEventListener('click', () => {
        const tid = card.getAttribute('data-tool-id');
        const photoSrc = card.getAttribute('data-photo-src');
        selectToolAndGo(tid);
        if (photoSrc) {
          state.customImage = photoSrc;
          renderProductPage();
        }
      });
    });
  }

  // ==========================================================================
  // INIT
  // ==========================================================================
  function init() {
    renderHomeStream();
    renderCart();

    document.getElementById('db-logo')?.addEventListener('click', (e) => {
      e.preventDefault();
      showView('home');
    });

    document.getElementById('db-back-btn')?.addEventListener('click', () => {
      showView(state.productReturnView === 'catalog' ? 'catalog' : 'home');
    });

    document.getElementById('db-hero-cta')?.addEventListener('click', () => {
      openCatalog('holsters');
    });

    // Top Navigation Bar & Shop Dropdown
    const shopDrop = document.getElementById('db-nav-shop');
    const shopBtn = document.getElementById('db-nav-shop-btn');
    if (shopDrop && shopBtn) {
      shopBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        shopDrop.classList.remove('is-dismissed');
        const willOpen = !shopDrop.classList.contains('is-open');
        shopDrop.classList.toggle('is-open', willOpen);
        shopBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      });
      shopDrop.addEventListener('mouseleave', () => {
        shopDrop.classList.remove('is-dismissed');
      });
      shopDrop.querySelectorAll('[data-nav-category]').forEach(btn => {
        btn.addEventListener('click', () => {
          const cat = btn.getAttribute('data-nav-category') || 'holsters';
          openCatalog(cat);
        });
      });
      document.addEventListener('click', (e) => {
        if (!shopDrop.contains(e.target)) {
          shopDrop.classList.remove('is-open');
          shopBtn.setAttribute('aria-expanded', 'false');
        }
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          dismissShopDropdown();
          closeCart();
        }
      });
    }

    document.getElementById('db-nav-rig-btn')?.addEventListener('click', () => {
      dismissShopDropdown();
      showView('rig-builder');
    });

    document.getElementById('db-nav-about-btn')?.addEventListener('click', () => {
      dismissShopDropdown();
      showView('about');
    });

    document.getElementById('db-nav-contact-btn')?.addEventListener('click', () => {
      dismissShopDropdown();
      showView('contact');
    });

    document.getElementById('db-catalog-back-btn')?.addEventListener('click', () => {
      showView('home');
    });

    document.getElementById('db-catalog-search')?.addEventListener('input', (e) => {
      state.catalogQuery = e.target.value;
      renderCatalogPage();
    });

    document.getElementById('db-catalog-search')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const trimmed = String(e.target.value || '').trim();
        if (!trimmed) return;
        const matches = getCatalogMatches(trimmed, state.catalogCategory);
        if (!matches.length) {
          e.preventDefault();
          openBuildForQuery(trimmed, 'catalog');
        } else if (matches.length === 1) {
          e.preventDefault();
          openCatalogProduct(matches[0], trimmed);
        }
      }
    });

    document.getElementById('db-item-back-btn')?.addEventListener('click', () => {
      showView('catalog');
    });

    document.getElementById('db-item-option-select')?.addEventListener('change', (e) => {
      state.itemOption = e.target.value;
      renderItemPage();
    });

    document.getElementById('db-item-add-btn')?.addEventListener('click', addCatalogItemToCart);

    document.getElementById('db-about-back-btn')?.addEventListener('click', () => {
      showView('home');
    });

    document.getElementById('db-about-shop-btn')?.addEventListener('click', () => {
      openCatalog('holsters');
    });

    document.getElementById('db-about-rig-btn')?.addEventListener('click', () => {
      showView('rig-builder');
    });

    document.getElementById('db-rig-back-btn')?.addEventListener('click', () => {
      showView('home');
    });

    document.getElementById('db-contact-back-btn')?.addEventListener('click', () => {
      showView('home');
    });

    document.getElementById('db-clamp-only')?.addEventListener('change', (e) => {
      state.clampOnly = !!e.target.checked;
      renderProductPage();
    });

    document.getElementById('db-build-your-own-btn')?.addEventListener('click', () => {
      state.buildReturnView = 'product';
      showView('build');
    });

    document.getElementById('db-build-back-btn')?.addEventListener('click', () => {
      showView(state.buildReturnView === 'catalog' ? 'catalog' : 'product');
    });

    document.getElementById('db-byo-clamp-only')?.addEventListener('change', (e) => {
      state.byo.clampOnly = !!e.target.checked;
      renderBuildPage();
    });

    document.getElementById('db-byo-source')?.addEventListener('change', (e) => {
      state.byo.source = e.target.value || 'customer_byo';
      state.byo.challengeStatus = null;
      renderBuildPage();
    });

    document.getElementById('db-byo-brand')?.addEventListener('input', (e) => {
      state.byo.brand = e.target.value;
      state.byo.challengeStatus = null;
      renderBuildPage();
    });

    document.getElementById('db-byo-model')?.addEventListener('input', (e) => {
      state.byo.model = e.target.value;
      state.byo.challengeStatus = null;
      renderBuildPage();
    });

    document.getElementById('db-byo-sku')?.addEventListener('input', (e) => {
      state.byo.sku = e.target.value;
      state.byo.challengeStatus = null;
    });

    document.getElementById('db-byo-category')?.addEventListener('change', (e) => {
      state.byo.category = e.target.value || 'Hand Tools';
      state.byo.challengeStatus = null;
    });

    document.getElementById('db-byo-photo-url')?.addEventListener('input', (e) => {
      state.byo.photoUrl = e.target.value;
    });

    document.getElementById('db-byo-symptoms')?.addEventListener('change', () => {
      const checked = Array.from(document.querySelectorAll('#db-byo-symptoms input[type="checkbox"]:checked'))
        .map(el => el.value);
      state.byo.symptoms = checked;
    });

    document.getElementById('db-byo-mount')?.addEventListener('change', (e) => {
      state.byo.desiredMountId = e.target.value;
      const m = (typeof getMountById === 'function') ? getMountById(e.target.value) : null;
      state.byo.mount = m ? m.label : e.target.value;
      renderBuildPage();
    });

    document.getElementById('db-byo-notes')?.addEventListener('input', (e) => {
      state.byo.notes = e.target.value;
      renderBuildPage();
    });

    document.getElementById('db-byo-add-btn')?.addEventListener('click', addByoToCart);
    document.getElementById('db-byo-submit-challenge-btn')?.addEventListener('click', submitDesignChallenge);

    const prodSearchInput = document.getElementById('db-product-search-v1');
    const prodSearchClear = document.getElementById('db-product-search-clear');
    if (prodSearchInput) {
      prodSearchInput.addEventListener('input', (e) => updateProductAutocomplete(e.target.value));
      prodSearchInput.addEventListener('focus', (e) => {
        if (String(e.target.value || '').trim().length > 0) updateProductAutocomplete(e.target.value);
      });
      prodSearchInput.addEventListener('keydown', (e) => {
        const len = state.productResults.length;
        if (e.key === 'ArrowDown' && len) {
          e.preventDefault();
          state.productActiveIndex = (state.productActiveIndex + 1) % len;
          refreshProductActiveItem();
        } else if (e.key === 'ArrowUp' && len) {
          e.preventDefault();
          state.productActiveIndex = (state.productActiveIndex - 1 + len) % len;
          refreshProductActiveItem();
        } else if (e.key === 'Enter' && len) {
          e.preventDefault();
          const chosen = state.productResults[state.productActiveIndex] || state.productResults[0];
          if (chosen) applyToolByIdOnProductPage(chosen.id);
        } else if (e.key === 'Escape') {
          closeProductAutocomplete();
        }
      });
    }
    if (prodSearchClear && prodSearchInput) {
      prodSearchClear.addEventListener('click', () => {
        prodSearchInput.value = '';
        updateProductAutocomplete('');
        prodSearchInput.focus();
      });
    }
    document.addEventListener('click', (e) => {
      const wrap = document.getElementById('db-product-search-wrap');
      if (wrap && !wrap.contains(e.target)) closeProductAutocomplete();
    });

    const searchInput = document.getElementById('db-search-input');
    const searchForm = document.getElementById('db-search-form');
    const clearBtn = document.getElementById('db-search-clear');

    function checkHashRoute(isInitial = false) {
      const hash = window.location.hash || '';
      const search = window.location.search || '';
      const hasContactStatus = isInitial && (
        search.includes('contact_posted=true') ||
        !!document.querySelector('#view-contact .db-contact-status--success, #view-contact .db-contact-status--error')
      );
      if (hasContactStatus || hash === '#contact' || hash === '#db-contact-form') {
        showView('contact', { fromHash: true });
        return;
      }
      if (hash.startsWith('#product')) {
        const queryIdx = hash.indexOf('?');
        if (queryIdx !== -1) {
          const params = new URLSearchParams(hash.slice(queryIdx + 1));
          const id = params.get('id');
          const typeParam = params.get('type');
          if (id) {
            const match = TOOLS.find(t => t.id === id);
            if (match) {
              state.toolTypeName = getToolTypeForTool(match).name;
              state.brand = match.brand;
              state.toolId = match.id;
              state.pouchId = getDefaultPouchId(match);
            }
          } else if (typeParam) {
            const matchedType = TOOL_TYPES.find(t => t.name.toLowerCase() === typeParam.toLowerCase());
            if (matchedType) {
              state.toolTypeName = matchedType.name;
              state.brand = '';
              state.toolId = '';
            }
          }
        }
        showView('product', { fromHash: true });
      } else if (hash.startsWith('#item/')) {
        const itemId = decodeURIComponent(hash.slice(6).split('?')[0] || '');
        const item = CATALOG_PRODUCTS.find(p => p.id === itemId && p.action === 'item');
        if (item) {
          state.activeItemId = item.id;
          state.itemOption = '';
          state.itemImage = null;
          showView('item', { fromHash: true });
        } else {
          openCatalog('accessories', { fromHash: true });
        }
      } else if (hash.startsWith('#build-belt') || hash.startsWith('#rig-builder')) {
        showView('rig-builder', { fromHash: true });
      } else if (hash.startsWith('#build')) {
        showView('build', { fromHash: true });
      } else if (hash.startsWith('#shop')) {
        const parts = hash.split('/');
        const cat = parts[1] || 'holsters';
        openCatalog(cat, { fromHash: true });
      } else if (hash === '#about') {
        showView('about', { fromHash: true });
      } else if (hash === '#home' || hash === '') {
        showView('home', { fromHash: true });
      }
    }
    window.ULAW_RIG_BUILDER?.init({
      addBatchToCart,
      computeCartBogo,
      formatPrice,
      getCart: () => state.cart,
      getChannelStockStatus,
      isLiveStockActive,
      normalizeMountGroupForStock,
      formatChannelSizeLabel,
      formatMountGroupLabel
    });
    loadLiveChannelStock();

    window.addEventListener('hashchange', () => checkHashRoute(false));
    window.addEventListener('popstate', () => checkHashRoute(false));
    checkHashRoute(true);

    const submitBtn = document.getElementById('db-search-submit');
    if (submitBtn) submitBtn.disabled = true;

    if (searchInput) {
      searchInput.addEventListener('input', (e) => updateAutocomplete(e.target.value));
      searchInput.addEventListener('focus', (e) => {
        if (e.target.value && e.target.value.trim()) {
          updateAutocomplete(e.target.value);
        }
      });
      searchInput.addEventListener('keydown', (e) => {
        const len = state.results.length;
        if (e.key === 'Enter') {
          if (!searchInput.value || !searchInput.value.trim()) {
            e.preventDefault();
            return;
          }
        } else if (e.key === 'ArrowDown' && len) {
          e.preventDefault();
          state.activeIndex = (state.activeIndex + 1) % len;
          refreshActiveItem();
        } else if (e.key === 'ArrowUp' && len) {
          e.preventDefault();
          state.activeIndex = (state.activeIndex - 1 + len) % len;
          refreshActiveItem();
        } else if (e.key === 'Escape') {
          closeAutocomplete();
        }
      });
    }

    if (searchForm) {
      searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!state.query || !state.query.trim()) {
          return;
        }
        selectToolAndGo(null);
      });
    }

    if (clearBtn && searchInput) {
      clearBtn.addEventListener('click', () => {
        searchInput.value = '';
        updateAutocomplete('');
        searchInput.focus();
      });
    }

    document.addEventListener('click', (e) => {
      const wrap = document.getElementById('db-search-wrap');
      if (wrap && !wrap.contains(e.target)) closeAutocomplete();
    });

    document.getElementById('db-select-tool')?.addEventListener('change', (e) => {
      state.activeCategoryChip = 'all';
      state.toolTypeName = e.target.value;
      state.brand = '';
      state.toolId = '';
      state.customImage = null;
      renderProductPage();
    });

    document.getElementById('db-select-brand')?.addEventListener('change', (e) => {
      state.brand = e.target.value;
      state.toolId = '';
      state.customImage = null;
      renderProductPage();
    });

    document.getElementById('db-select-model')?.addEventListener('change', (e) => {
      state.toolId = e.target.value;
      const match = TOOLS.find(t => t.id === state.toolId);
      if (match) {
        state.brand = match.brand;
        state.variantKey = (match.variants && match.variants[0]) ? match.variants[0].variantKey : '';
        state.pouchId = getDefaultPouchId(match);
        state.heightOverride = 'auto';
        state.customWidthMm = match.defaultChannelWidth || 45;
      }
      state.customImage = null;
      renderProductPage();
    });

    document.getElementById('db-select-mount')?.addEventListener('change', (e) => {
      state.mount = e.target.value;
      const m = MOUNTS.find(x => x.label === e.target.value || x.id === e.target.value);
      state.mountId = m ? m.id : '';
      state.customImage = null;
      renderProductPage();
    });

    document.getElementById('db-select-pouch')?.addEventListener('change', (e) => {
      state.pouchId = e.target.value || 'single_30_125';
      state.heightOverride = 'auto';
      renderProductPage();
      if (state.pouchId === 'custom') {
        document.getElementById('db-custom-width-input')?.focus();
      }
    });

    document.getElementById('db-custom-width-input')?.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      if (!isNaN(val)) {
        state.customWidthMm = Math.max(15, Math.min(120, val));
        const cfg = getActiveConfig();
        const priceEl = document.getElementById('db-product-price');
        if (cfg && priceEl) {
          priceEl.textContent = formatPrice(getEffectiveProductPrice(cfg, state.clampOnly));
        }
      }
    });

    document.getElementById('db-add-btn')?.addEventListener('click', addToCart);
    document.getElementById('db-cart-btn')?.addEventListener('click', openCart);
    document.getElementById('db-drawer-close')?.addEventListener('click', closeCart);
    document.getElementById('db-backdrop')?.addEventListener('click', closeCart);

    document.querySelector('.db-checkout-btn')?.addEventListener('click', async (e) => {
      if (!state.cart.length) return;
      if (window.Shopify || getShopifyVariantId() > 0 || hasMappedShopifyVariants() || window.location.pathname.includes('/pages/')) {
        const btn = e.currentTarget;
        const origLabel = btn.textContent || 'Checkout';
        btn.disabled = true;
        btn.textContent = 'Preparing Checkout...';
        try {
          await syncShopifyCartForCheckout();
        } catch (err) {
          console.log('Shopify Checkout Sync Notice:', err);
        } finally {
          btn.textContent = origLabel;
          btn.disabled = false;
        }
        window.location.href = '/checkout';
      } else {
        alert('Cart Total: ' + (document.getElementById('db-cart-total')?.textContent || '$0') + '\n\nWhen connected to Shopify, this redirects straight to Shopify Checkout (/checkout).');
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
