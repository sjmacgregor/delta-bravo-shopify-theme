/* ==========================================================================
   ULAW™ Read-Only Catalog Accessor (ZERO hand-maintained TOOLS[] or CAD math).
   Reads exclusively from Build's generated `assets/ulaw-catalog-data.js`:
     - window.ULAW_CATALOG_DATA
     - window.ULAW_MOUNT_TAXONOMY
   ========================================================================== */

window.ULAW_CATALOG = (function () {
  function __dbAsset(file) {
    if (!file) return '';
    return (window.ULAW_ASSET_URLS && window.ULAW_ASSET_URLS[file])
      ? window.ULAW_ASSET_URLS[file]
      : ('assets/' + file);
  }

  const DATA = window.ULAW_CATALOG_DATA || { products: [], storeCategories: [], catalogProducts: [], streamItems: [], productGallery: [] };
  const MOUNT_TAXONOMY = window.ULAW_MOUNT_TAXONOMY || { schemaVersion: 'v1', mounts: [] };
  const PRODUCTS = Array.isArray(DATA.products) ? DATA.products : [];
  const MOUNTS = Array.isArray(MOUNT_TAXONOMY.mounts) ? MOUNT_TAXONOMY.mounts : [];

  function resolveImages(imagesMap, imageKeys) {
    const out = {};
    if (imagesMap && typeof imagesMap === 'object') {
      Object.keys(imagesMap).forEach(function (k) {
        out[k] = __dbAsset(imagesMap[k]);
      });
    }
    const primaryKey = (Array.isArray(imageKeys) && imageKeys[0]) || null;
    const primaryUrl = primaryKey ? __dbAsset(primaryKey) : (out.noPouch || __dbAsset('ulaw-hero-lineup.jpg'));
    return { image: primaryUrl, images: Object.keys(out).length ? out : null };
  }

  // Thin backward-compatible read-only projection for UI & ulaw-rig3d.js
  const TOOLS = PRODUCTS.map(function (p) {
    const v0 = (p.variants && p.variants[0]) || {
      variantKey: 'default',
      label: 'Standard',
      lanes: 1,
      envelope: '30x100',
      channelWidthMm: 30,
      channelHeightMm: 100,
      clampDepthMm: 24,
      isStandardChannel: true,
      isCustomChannel: false,
      channelStockKey: '100X30',
      clampMark: 'ULAW',
      channelMark: '100X30',
      unitPrice: p.basePrice,
      clampOnlyPrice: p.clampOnlyPrice,
    };
    const imgs = resolveImages(p.images, p.imageKeys);
    return {
      id: p.id,
      productKind: p.productKind,
      generator: p.generator,
      lifecycleStatus: p.lifecycleStatus,
      brand: p.brand,
      model: p.model,
      displayName: p.displayName,
      mpn: p.mpn || '',
      aliases: p.aliases || [],
      category: p.category,
      toolType: p.toolType,
      presetName: p.displayName,
      image: imgs.image,
      images: imgs.images,
      basePrice: p.basePrice,
      clampOnlyPrice: p.clampOnlyPrice,
      clampOnlyEligible: p.clampOnlyEligible !== false,
      validMountIds: p.validMountIds || ['molle-std'],
      searchTokens: p.searchTokens || [],
      features: p.features || [],
      clampIcon: p.clampIcon,
      pricingTier: p.pricingTier,
      description: p.description || '',
      defaultChannelWidth: v0.channelWidthMm,
      defaultChannelHeight: v0.channelHeightMm,
      defaultClampDepth: v0.clampDepthMm,
      isCustomChannel: Boolean(v0.isCustomChannel),
      isHammer: p.toolType === 'hammer' || p.generator === 'ulaw_dropleg_hammer',
      variants: p.variants || [v0],
    };
  });

  const BRANDS = Array.from(new Set(TOOLS.map(function (t) { return t.brand; }))).sort();
  const CATEGORIES = Array.from(new Set(TOOLS.map(function (t) { return t.category; }))).sort();
  const STORE_CATEGORIES = (Array.isArray(DATA.storeCategories) && DATA.storeCategories.length)
    ? DATA.storeCategories
    : [
        { id: 'all', name: 'All Products', shortName: 'All', subtitle: 'Browse modular ULAW holsters, dispensers, and accessories.' },
        { id: 'holsters', name: 'Holsters', shortName: 'Holsters', subtitle: 'Validated & Beta modular ULAW tool holsters.' },
        { id: 'accessories', name: 'Accessories', shortName: 'Accessories', subtitle: 'Clips, buttons, and modular add-ons.' },
      ];

  const CATALOG_PRODUCTS = (Array.isArray(DATA.catalogProducts) ? DATA.catalogProducts : []).map(function (p) {
    return Object.assign({}, p, {
      image: p.image ? __dbAsset(p.image) : __dbAsset('ulaw-hero-lineup.jpg'),
      gallery: Array.isArray(p.gallery)
        ? p.gallery.map(function (g) { return Object.assign({}, g, { src: __dbAsset(g.src) }); })
        : undefined,
    });
  });

  const STREAM_ITEMS = (Array.isArray(DATA.streamItems) ? DATA.streamItems : []).map(function (s) {
    return Object.assign({}, s, { src: __dbAsset(s.src) });
  });

  const PRODUCT_GALLERY = (Array.isArray(DATA.productGallery) ? DATA.productGallery : []).map(function (g) {
    return Object.assign({}, g, { src: __dbAsset(g.src) });
  });

  const DEFAULT_HOLSTER_IMAGE = __dbAsset('ulaw-hero-lineup.jpg');

  function getProductById(id) {
    return TOOLS.find(function (t) { return t.id === id; }) || null;
  }

  function getVariant(product, variantKey) {
    if (!product || !Array.isArray(product.variants) || !product.variants.length) return null;
    if (variantKey) {
      const exact = product.variants.find(function (v) { return v.variantKey === variantKey; });
      if (exact) return exact;
    }
    return product.variants[0];
  }

  function getValidMounts(product) {
    const allowed = new Set((product && Array.isArray(product.validMountIds)) ? product.validMountIds : []);
    if (!allowed.size) return MOUNTS.slice();
    return MOUNTS.filter(function (m) { return allowed.has(m.id); });
  }

  function getMountById(mountId) {
    return MOUNTS.find(function (m) { return m.id === mountId; }) || null;
  }

  function getClampOnlyPrice(fullPrice) {
    const base = Number(fullPrice) || 0;
    return Math.round(base * 0.5 * 2) / 2;
  }

  function isCustomChannelTool(tool) {
    return Boolean(tool && (tool.isCustomChannel || tool.isHammer || tool.defaultClampDepth > 24 || tool.defaultChannelWidth > 60));
  }

  /**
   * Pure read-only accessor over Build's precomputed variant configuration.
   * ZERO CAD sizing math runs in the browser.
   */
  function getToolDisplayConfig(toolOrId, variantKey) {
    const tool = typeof toolOrId === 'string' ? getProductById(toolOrId) : toolOrId;
    if (!tool) return null;
    const v = getVariant(tool, variantKey);
    if (!v) return null;
    return {
      tool: tool,
      variant: v,
      variantKey: v.variantKey,
      lanes: v.lanes || 1,
      envelope: v.envelope,
      channelWidth: v.channelWidthMm,
      channelHeight: v.channelHeightMm,
      clampDepth: v.clampDepthMm,
      isStandardChannel: Boolean(v.isStandardChannel),
      isCustomChannel: Boolean(v.isCustomChannel),
      isCustomTape: Boolean(v.isCustomChannel),
      channelStockKey: v.channelStockKey || null,
      clampMark: v.clampMark || 'ULAW',
      channelMark: v.channelMark || (v.channelHeightMm + 'X' + v.channelWidthMm),
      unitPrice: v.unitPrice,
      clampOnlyPrice: v.clampOnlyPrice,
      features: tool.features || [],
      sku: 'ULAW-' + v.envelope.toUpperCase() + '-' + v.variantKey.toUpperCase(),
      pouch: {
        id: v.isStandardChannel ? ('std_' + v.envelope) : 'custom',
        name: v.label,
        shortCode: v.channelMark,
        nominalWidth: v.channelWidthMm,
        nominalHeight: v.channelHeightMm,
        slots: v.envelope.indexOf('split-30-30') !== -1 ? 2 : 1,
      },
    };
  }

  function searchTools(query, opts) {
    const q = String(query || '').trim().toLowerCase();
    const catFilter = (opts && opts.category && opts.category !== 'all') ? String(opts.category).toLowerCase() : '';
    const tokens = q ? q.split(/\s+/).filter(Boolean) : [];

    return TOOLS.filter(function (tool) {
      if (catFilter && String(tool.category || '').toLowerCase() !== catFilter && String(tool.toolType || '').toLowerCase() !== catFilter) {
        return false;
      }
      if (!tokens.length) return true;
      const hay = [
        tool.brand,
        tool.model,
        tool.displayName,
        tool.mpn,
        tool.category,
        tool.toolType,
        (tool.aliases || []).join(' '),
        (tool.searchTokens || []).join(' '),
      ].join(' ').toLowerCase();
      return tokens.every(function (tk) { return hay.includes(tk); });
    });
  }

  const ULAW_WIDTH_OPTIONS = [
    { id: 'single_30', widthMm: 30, name: '30 mm Channel' },
    { id: 'single_45', widthMm: 45, name: '45 mm Channel' },
    { id: 'single_60', widthMm: 60, name: '60 mm Channel' },
    { id: 'div_60_30_30', widthMm: 60, name: '60 mm (30/30 Split)' },
  ];

  return {
    PRODUCTS,
    TOOLS,
    MOUNT_TAXONOMY,
    MOUNTS,
    BRANDS,
    CATEGORIES,
    STORE_CATEGORIES,
    CATALOG_PRODUCTS,
    ULAW_WIDTH_OPTIONS,
    MAG_POUCH_OPTIONS: [],
    DEFAULT_HOLSTER_IMAGE,
    STREAM_ITEMS,
    PRODUCT_GALLERY,
    getProductById,
    getVariant,
    getValidMounts,
    getMountById,
    getToolDisplayConfig,
    isCustomChannelTool,
    getClampOnlyPrice,
    searchTools,
  };
})();
