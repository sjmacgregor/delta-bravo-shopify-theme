#!/usr/bin/env node
/**
 * Gate M3 — Automated Storefront Tests for delta-bravo-shopify-theme.
 * Zero external dependencies (uses Node built-in test/assert + vm for loading
 * generated browser globals in isolation without eval/regex patching).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

import { validateContract } from '../contracts/v1/validate.mjs';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CONTRACTS_DIR = path.join(ROOT, 'contracts/v1');

function loadCatalogContext() {
  const dataSrc = fs.readFileSync(path.join(ROOT, 'assets/ulaw-catalog-data.js'), 'utf8');
  const catSrc = fs.readFileSync(path.join(ROOT, 'assets/ulaw-catalog.js'), 'utf8');
  const sfSrc = fs.readFileSync(path.join(ROOT, 'assets/ulaw-storefront-v1.js'), 'utf8');

  const ctx = { window: {}, globalThis: null, console };
  ctx.globalThis = ctx;
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(dataSrc, ctx, { filename: 'ulaw-catalog-data.js' });
  vm.runInContext(catSrc, ctx, { filename: 'ulaw-catalog.js' });
  vm.runInContext(sfSrc, ctx, { filename: 'ulaw-storefront-v1.js' });
  return ctx;
}

const ctx = loadCatalogContext();
const catalog = ctx.window.ULAW_CATALOG;
const sf = ctx.window.ULAW_STOREFRONT_V1;

test('sync-catalog.mjs --check passes with zero drift', () => {
  const buildCatalogPath = '/Users/hamish/ULAW/ULAW-feature/dist/storefront-catalog.v1.json';
  const buildMetaPath = '/Users/hamish/ULAW/ULAW-feature/inventory/storefront_metadata.json';
  const out = execFileSync(process.execPath, [
    path.join(ROOT, 'scripts/sync-catalog.mjs'),
    '--input', buildCatalogPath,
    '--meta', buildMetaPath,
    '--check',
  ], { cwd: ROOT, encoding: 'utf8' });
  assert.match(out, /OK|up to date|matches/i);
});

test('catalog accessor exposes v1 products, dispensers, beta items, and zero computeUlawConfiguration', () => {
  assert.equal(typeof catalog.computeUlawConfiguration, 'undefined');
  assert.equal(typeof catalog.getToolDisplayConfig, 'function');
  assert.ok(Array.isArray(catalog.TOOLS) && catalog.TOOLS.length >= 60, `Expected >= 60 tools, got ${catalog.TOOLS.length}`);

  const betaTools = catalog.TOOLS.filter(t => t.lifecycleStatus === 'made_to_order_beta');
  assert.ok(betaTools.length >= 20, `Expected >= 20 beta tools, got ${betaTools.length}`);

  const dispensers = catalog.TOOLS.filter(t => t.productKind === 'fastener_dispenser');
  assert.ok(dispensers.length >= 1, 'Expected fastener_dispenser products');

  // Ensure zero legacy 100-95 envelopes leak into Sell
  for (const t of catalog.TOOLS) {
    for (const v of t.variants || []) {
      assert.equal(/100-95/.test(String(v.envelope || '')), false, `Found legacy 100-95 in ${t.id}/${v.variantKey}`);
    }
  }
});

test('searchTools matches brand, model, MPN, alias, tool type, dispensers, and beta items', () => {
  const pica = catalog.searchTools('pica dry');
  assert.ok(pica.length >= 1, 'Expected Pica Dry match');

  const betaSample = catalog.TOOLS.find(t => t.lifecycleStatus === 'made_to_order_beta');
  assert.ok(betaSample);
  const betaHits = catalog.searchTools(`${betaSample.brand} ${betaSample.model.split(/\s+/)[0]}`);
  assert.ok(betaHits.some(t => t.id === betaSample.id), 'Expected beta tool to be searchable');

  const dispSample = catalog.TOOLS.find(t => t.productKind === 'fastener_dispenser');
  const dispHits = catalog.searchTools(dispSample.model.split(/\s+/)[0]);
  assert.ok(dispHits.some(t => t.id === dispSample.id), 'Expected dispenser to be searchable');
});

test('1L / 2L paired Policy #3 toggle detects paired variants and returns distinct configs', () => {
  const pairedProduct = catalog.TOOLS.find(t => sf.getPairedLaneVariants(t).hasPair);
  assert.ok(pairedProduct, 'Expected at least one paired 1L/2L Policy #3 product');
  const pair = sf.getPairedLaneVariants(pairedProduct);
  assert.equal(pair.single.lanes, 1);
  assert.equal(pair.dual.lanes, 2);

  const cfg1 = catalog.getToolDisplayConfig(pairedProduct, pair.single.variantKey);
  const cfg2 = catalog.getToolDisplayConfig(pairedProduct, pair.dual.variantKey);
  assert.equal(cfg1.lanes, 1);
  assert.equal(cfg2.lanes, 2);
  assert.notEqual(cfg1.variantKey, cfg2.variantKey);
});

test('mount filtering respects Unified Mount Taxonomy validMountIds[]', () => {
  const stdTool = catalog.TOOLS.find(t => (t.validMountIds || []).includes('mag-pouch'));
  const nonMagTool = catalog.TOOLS.find(t => !(t.validMountIds || []).includes('mag-pouch'));
  assert.ok(stdTool, 'Expected tool supporting mag-pouch');
  assert.ok(nonMagTool, 'Expected tool disallowing mag-pouch');

  assert.ok(catalog.getValidMounts(stdTool).some(m => m.id === 'mag-pouch'));
  assert.equal(catalog.getValidMounts(nonMagTool).some(m => m.id === 'mag-pouch'), false);
});

test('fulfillment badges render correctly from stock-snapshot.v1.json', () => {
  const snapshot = {
    schemaVersion: 'v1',
    liveStockActive: true,
    generatedAt: '2027-01-01T00:00:00.000Z',
    byStockKey: {
      '100X30|MOLLE': { available: 12, reserved: 0, leadTimeDays: 1, status: 'in_stock' },
      '125X30|MOLLE': { available: 2, reserved: 0, leadTimeDays: 1, status: 'low_stock' },
      '150X30|MOLLE': { available: 0, reserved: 0, leadTimeDays: 3, status: 'made_to_order' },
    },
  };
  const snapRes = validateContract('stock-snapshot.v1', snapshot, { contractsDir: CONTRACTS_DIR });
  assert.equal(snapRes.valid, true, JSON.stringify(snapRes.errors));

  const validated = catalog.TOOLS.find(t => t.lifecycleStatus === 'validated');
  const beta = catalog.TOOLS.find(t => t.lifecycleStatus === 'made_to_order_beta');

  assert.equal(sf.resolveFulfillmentBadge({ product: validated, stockKey: '100X30|MOLLE', snapshot }).label, 'In Stock');
  assert.match(sf.resolveFulfillmentBadge({ product: validated, stockKey: '125X30|MOLLE', snapshot }).label, /2 left/);
  assert.equal(sf.resolveFulfillmentBadge({ product: validated, stockKey: '150X30|MOLLE', snapshot }).label, 'Made to Order');
  assert.equal(sf.resolveFulfillmentBadge({ product: beta, stockKey: '100X30|MOLLE', snapshot }).label, 'Made to Order (Beta)');
  assert.equal(sf.resolveFulfillmentBadge({ isChallenge: true }).label, 'Custom Request');
});

test('canonical cart line properties pass order-event.v1.schema.json validation', () => {
  const tool = catalog.TOOLS.find(t => t.lifecycleStatus === 'validated' && (t.variants || []).length);
  const variant = tool.variants[0];
  const mount = catalog.getValidMounts(tool)[0];
  const props = sf.buildCanonicalCartProperties({
    product: tool,
    variant,
    mount,
    clampOnly: false,
  });

  const orderEvent = {
    schemaVersion: 'v1',
    orderId: 'ord-test-1',
    createdAt: '2027-01-01T12:00:00.000Z',
    source: 'shopify_test',
    lineItems: [{
      _ulaw_schema: props._ulaw_schema,
      _tool_id: props._tool_id,
      _variant_key: props._variant_key,
      _mount_id: props._mount_id,
      _clamp_only: props._clamp_only,
      _stock_key: props._stock_key,
      qty: 1,
    }],
  };
  const res = validateContract('order-event.v1', orderEvent, { contractsDir: CONTRACTS_DIR });
  assert.equal(res.valid, true, JSON.stringify(res.errors));
});

test('buildDesignChallengeV1 payload passes design-challenge.v1.schema.json validation', () => {
  const challenge = sf.buildDesignChallengeV1({
    source: 'customer_byo',
    brand: 'Knipex',
    model: 'Raptor Shears Test',
    sku: '95 05 155',
    category: 'Pliers & Wrenches',
    desiredMountId: 'molle-std',
    symptoms: ['missing_tool', 'too_tight'],
    notes: 'Testing structured challenge intake from Sell.',
  });
  const res = validateContract('design-challenge.v1', challenge, { contractsDir: CONTRACTS_DIR });
  assert.equal(res.valid, true, JSON.stringify(res.errors));

  // Verify embedded _challenge_json survives canonical cart properties
  const props = sf.buildCanonicalCartProperties({
    product: null,
    variant: null,
    mount: { id: 'molle-std', stockMountKey: 'MOLLE' },
    clampOnly: false,
    challenge,
  });
  assert.deepEqual(JSON.parse(props._challenge_json), JSON.parse(JSON.stringify(challenge)));
});

test('assets/ulaw-app.js & ulaw-rig3d.js contain valid JS syntax', () => {
  for (const rel of ['assets/ulaw-catalog-data.js', 'assets/ulaw-catalog.js', 'assets/ulaw-storefront-v1.js', 'assets/ulaw-rig3d.js', 'assets/ulaw-app.js']) {
    execFileSync(process.execPath, ['--check', path.join(ROOT, rel)]);
  }
});

test('product search dropdown is visible when open and Markers & Pencils / Pica Dry stay discoverable', () => {
  const css = fs.readFileSync(path.join(ROOT, 'assets/ulaw-store.css'), 'utf8');
  assert.match(css, /\.db-search-v1-wrap\.is-open\s+\.db-autocomplete\s*\{[^}]*display:\s*block/s);

  const picaDryHits = catalog.searchTools('pica dry');
  assert.ok(picaDryHits.some(t => t.id === 'pencil/pica/3030_dry_longlife'), 'Expected searchTools("pica dry") to include Pica Dry');

  const picaModels = catalog.TOOLS.filter(t => t.category === 'Markers & Pencils' && t.brand === 'Pica').map(t => t.id);
  assert.ok(picaModels.includes('nib_marker/pica/170_big_ink_smart_use'), 'Expected Pica BIG Ink');
  assert.ok(picaModels.includes('marker/pica/990_visor_permanent'), 'Expected Pica Visor');
  assert.ok(picaModels.includes('pencil/pica/3030_dry_longlife'), 'Expected Pica Dry under Markers & Pencils');
});

test('all catalog tools map cleanly into TOOL_TYPES and autocomplete uses click (no mousedown click-through)', () => {
  const appSrc = fs.readFileSync(path.join(ROOT, 'assets/ulaw-app.js'), 'utf8');
  const fnBlock = appSrc.slice(appSrc.indexOf('const TOOL_TYPES = ['), appSrc.indexOf('function matchesSearchToken'));
  const helper = new Function('TOOLS', `${fnBlock}; return { TOOL_TYPES, getToolTypeForTool, getToolsForType };`)(catalog.TOOLS);

  const missing = catalog.TOOLS.filter(t => {
    const tt = helper.getToolTypeForTool(t);
    const pool = helper.getToolsForType(tt);
    return !pool.some(x => x.id === t.id);
  });
  assert.equal(missing.length, 0, `Tools missing from TOOL_TYPES pool: ${missing.map(m => m.id).join(', ')}`);

  assert.match(appSrc, /if \(!hasText\)\s*\{\s*wrap\.classList\.remove\('is-open'\);/);
  assert.match(appSrc, /el\.addEventListener\('click',\s*\(e\)\s*=>\s*\{\s*e\.preventDefault\(\);\s*e\.stopPropagation\(\);\s*applyToolByIdOnProductPage/);
  assert.match(appSrc, /modelSelect\.value = state\.toolId \|\| '';/);
});

test('inferPreselectionFromQuery auto-populates unambiguous tool/brand/category and Capacity is independent of mount', () => {
  const prePicaDry = sf.inferPreselectionFromQuery('pica dry', {
    searchTools: catalog.searchTools,
    allTools: catalog.TOOLS,
  });
  assert.equal(prePicaDry.tool?.id, 'pencil/pica/3030_dry_longlife');
  assert.equal(prePicaDry.brand, 'Pica');
  assert.equal(prePicaDry.category, 'Markers & Pencils');

  const prePica = sf.inferPreselectionFromQuery('pica', {
    searchTools: catalog.searchTools,
    allTools: catalog.TOOLS,
  });
  assert.equal(prePica.tool, null);
  assert.equal(prePica.brand, 'Pica');
  assert.equal(prePica.category, 'Markers & Pencils');

  const preFastback = sf.inferPreselectionFromQuery('fastback', {
    searchTools: catalog.searchTools,
    allTools: catalog.TOOLS,
  });
  assert.equal(preFastback.tool, null);
  assert.equal(preFastback.brand, 'Milwaukee');
  assert.equal(preFastback.category, 'Utility & Folding Knives');

  const preCobra = sf.inferPreselectionFromQuery('cobra 180', {
    searchTools: catalog.searchTools,
    allTools: catalog.TOOLS,
  });
  assert.equal(preCobra.tool?.id, 'beta/knipex-cobra-180');
  assert.equal(preCobra.brand, 'Knipex');

  const appSrc = fs.readFileSync(path.join(ROOT, 'assets/ulaw-app.js'), 'utf8');
  assert.match(appSrc, /openCatalogProduct\(prod,\s*trimmedQuery\);/);
  assert.match(appSrc, /openCatalogProduct\(matches\[0\],\s*trimmed\);/);
  assert.match(appSrc, /const paired = getPairedLaneVariants\(activeTool\);\s*if \(laneField && laneToggle\)\s*\{\s*if \(paired\.hasPair\)\s*\{/);
});

test('getDefaultPouchId never throws when MAG_POUCH_OPTIONS is empty across all 99 tools', () => {
  const appSrc = fs.readFileSync(path.join(ROOT, 'assets/ulaw-app.js'), 'utf8');
  const fnMatch = appSrc.match(/function getDefaultPouchId\(tool\)\s*\{[\s\S]*?\n  \}/);
  assert.ok(fnMatch, 'Expected getDefaultPouchId definition');
  const getDefaultPouchId = new Function('MAG_POUCH_OPTIONS', 'getRecommendedChannelId', `${fnMatch[0]}; return getDefaultPouchId;`)(
    [],
    undefined,
  );
  for (const t of catalog.TOOLS) {
    const id = getDefaultPouchId(t);
    assert.ok(typeof id === 'string' && id.length > 0, `Invalid default pouch id for ${t.id}: ${id}`);
  }
});
