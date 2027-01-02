/* ==========================================================================
   ULAW Storefront v1 Shared Helpers (browser + Node test compatible).
   Handles:
     - Stock badge resolution from stock-snapshot.v1.json (or Phase 1 bridge)
     - 1L / 2L paired Policy #3 variant detection
     - Canonical cart line property builder (`_ulaw_schema: "v1"`, etc.)
     - Structured DesignChallenge.v1 payload builder
   ========================================================================== */

(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.ULAW_STOREFRONT_V1 = api;
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  function getPairedLaneVariants(product) {
    const vars = (product && Array.isArray(product.variants)) ? product.variants : [];
    const v1 = vars.find(function (v) { return v.lanes === 1; }) || null;
    const v2 = vars.find(function (v) { return v.lanes === 2; }) || null;
    if (v1 && v2) return { hasPair: true, single: v1, dual: v2 };
    return { hasPair: false, single: v1, dual: v2 };
  }

  function resolveStockKeyForSelection(variant, mount, clampOnly) {
    if (clampOnly) return 'PRINT_ON_DEMAND_CLAMP';
    if (!variant) return 'PRINT_ON_DEMAND_CUSTOM';
    if (!variant.isStandardChannel || !variant.channelStockKey) return 'PRINT_ON_DEMAND_CUSTOM';
    const mountKey = mount && mount.stockMountKey ? mount.stockMountKey : '';
    if (!mountKey) return '';
    return String(variant.channelStockKey).toUpperCase() + '|' + String(mountKey).toUpperCase();
  }

  function normalizeStockSnapshot(raw) {
    if (!raw || typeof raw !== 'object') {
      return { schemaVersion: 'v1', liveStockActive: false, generatedAt: new Date().toISOString(), byStockKey: {} };
    }
    if (raw.schemaVersion === 'v1' && raw.byStockKey && typeof raw.byStockKey === 'object') {
      return raw;
    }
    // Phase 1 Google Apps Script fallback normalization
    const byStockKey = {};
    const rows = raw.rows || raw.stock || raw.channels || [];
    if (Array.isArray(rows)) {
      rows.forEach(function (r) {
        const key = String(r.channelKey || r.key || '').trim().toUpperCase();
        if (!key) return;
        const avail = Math.max(0, Number(r.available ?? r.qty ?? 0));
        byStockKey[key] = {
          available: avail,
          reserved: Math.max(0, Number(r.reserved ?? 0)),
          leadTimeDays: avail > 0 ? 1 : 3,
          status: avail > 5 ? 'in_stock' : avail > 0 ? 'low_stock' : 'made_to_order',
        };
      });
    }
    return {
      schemaVersion: 'v1',
      liveStockActive: Boolean(raw.enabled ?? raw.liveStockActive ?? true),
      generatedAt: new Date().toISOString(),
      byStockKey: byStockKey,
    };
  }

  function resolveFulfillmentBadge(opts) {
    const product = opts && opts.product;
    const stockKey = (opts && opts.stockKey) || '';
    const snapshot = opts && opts.snapshot;
    const isChallenge = Boolean(opts && opts.isChallenge);

    if (isChallenge) {
      return { code: 'custom_request', label: 'Custom Request', tone: 'warn', inStock: true };
    }
    if (product && product.lifecycleStatus === 'made_to_order_beta') {
      return { code: 'made_to_order_beta', label: 'Made to Order (Beta)', tone: 'beta', inStock: true };
    }
    if (snapshot && snapshot.liveStockActive && stockKey && snapshot.byStockKey && snapshot.byStockKey[stockKey]) {
      const entry = snapshot.byStockKey[stockKey];
      if (entry.available > 0 && (entry.status === 'in_stock' || entry.status === 'low_stock')) {
        return {
          code: entry.status,
          label: entry.status === 'low_stock' ? ('In Stock (' + entry.available + ' left)') : 'In Stock',
          tone: 'ok',
          inStock: true,
        };
      }
    }
    return { code: 'made_to_order', label: 'Made to Order', tone: 'neutral', inStock: true };
  }

  function buildDesignChallengeV1(input) {
    const src = (input && input.source) || 'customer_byo';
    const symptoms = Array.isArray(input && input.symptoms) && input.symptoms.length
      ? input.symptoms.map(String)
      : [src === 'customer_fit' ? 'other' : 'missing_tool'];
    return {
      schemaVersion: 'v1',
      challengeId: (input && input.challengeId) || ('chg_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7)),
      source: src,
      brand: String((input && input.brand) || '').trim() || 'Unknown',
      model: String((input && input.model) || '').trim() || 'Unknown',
      sku: input && input.sku ? String(input.sku).trim() : null,
      category: String((input && input.category) || 'Hand Tools').trim(),
      desiredMountId: (input && input.desiredMountId) || null,
      symptoms: symptoms,
      photoUrl: input && input.photoUrl ? String(input.photoUrl).trim() : null,
      orderId: input && input.orderId ? String(input.orderId).trim() : null,
      notes: String((input && input.notes) || '').trim(),
      createdAt: (input && input.createdAt) || new Date().toISOString(),
    };
  }

  function buildCanonicalCartProperties(opts) {
    const product = opts && opts.product;
    const variant = opts && opts.variant;
    const mount = opts && opts.mount;
    const clampOnly = Boolean(opts && opts.clampOnly);
    const challenge = (opts && opts.challenge) || null;
    const stockKey = resolveStockKeyForSelection(variant, mount, clampOnly);

    const props = {
      _ulaw_schema: 'v1',
      _tool_id: product ? product.id : null,
      _variant_key: variant ? variant.variantKey : null,
      _mount_id: clampOnly ? null : (mount ? mount.id : null),
      _clamp_only: clampOnly,
      _stock_key: stockKey || 'PRINT_ON_DEMAND_CUSTOM',
    };
    if (challenge) {
      props._challenge_json = JSON.stringify(challenge);
    }
    return props;
  }

  function inferPreselectionFromQuery(query, opts) {
    const q = String(query || '').trim();
    const empty = { matched: false, hits: [], tool: null, brand: '', category: '' };
    if (!q) return empty;

    const allTools = (opts && Array.isArray(opts.allTools)) ? opts.allTools : [];
    const scopedTools = (opts && Array.isArray(opts.scopedTools)) ? opts.scopedTools : [];
    const searchFn = (opts && typeof opts.searchTools === 'function') ? opts.searchTools : null;

    let hits = searchFn
      ? searchFn(q)
      : allTools.filter(function (t) {
          const hay = [
            t.brand, t.model, t.displayName, t.mpn, t.category, t.toolType,
            (t.aliases || []).join(' '), (t.searchTokens || []).join(' ')
          ].join(' ').toLowerCase();
          return q.toLowerCase().split(/\s+/).filter(Boolean).every(function (tk) { return hay.includes(tk); });
        });

    if (scopedTools.length > 0 && hits.length > 0) {
      const scopedIds = new Set(scopedTools.map(function (t) { return t.id; }));
      const scopedHits = hits.filter(function (t) { return scopedIds.has(t.id); });
      if (scopedHits.length > 0) hits = scopedHits;
    }

    if (!hits.length) return empty;
    const uniqueBrands = Array.from(new Set(hits.map(function (t) { return t.brand; }).filter(Boolean)));
    const uniqueCategories = Array.from(new Set(hits.map(function (t) { return t.category; }).filter(Boolean)));
    return {
      matched: true,
      hits: hits,
      tool: hits.length === 1 ? hits[0] : null,
      brand: uniqueBrands.length === 1 ? uniqueBrands[0] : '',
      category: uniqueCategories.length === 1 ? uniqueCategories[0] : '',
    };
  }

  return {
    getPairedLaneVariants,
    resolveStockKeyForSelection,
    normalizeStockSnapshot,
    resolveFulfillmentBadge,
    buildDesignChallengeV1,
    buildCanonicalCartProperties,
    inferPreselectionFromQuery,
  };
});
