/**
 * Zero-dependency ULAW v1 Contract Validator.
 * Validates JSON payloads against contracts/v1/*.v1.schema.json plus semantic invariants:
 *   - No legacy `100-95` slugs in storefront-catalog.v1 or production-manifest.v1
 *   - Hard cap `lanes <= 2`
 *   - Policy #5: no generic `ulaw_logo` / `logo` / `ulaw` clampIcon
 *   - Valid mountId values against mount-taxonomy.v1.json
 *   - Embedded `_challenge_json` inside order-event.v1 validates as design-challenge.v1
 */

import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const SCHEMA_NAMES = [
  "storefront-catalog.v1",
  "production-manifest.v1",
  "stock-snapshot.v1",
  "order-event.v1",
  "design-challenge.v1",
  "fit-feedback.v1",
];

const FORBIDDEN_ICONS = new Set(["ulaw_logo", "logo", "ulaw"]);
const _cache = new Map();

export function loadMountTaxonomy(contractsDir = __dirname) {
  const file = path.join(contractsDir, "mount-taxonomy.v1.json");
  const key = `tax:${file}`;
  if (_cache.has(key)) return _cache.get(key);
  const doc = JSON.parse(fs.readFileSync(file, "utf8"));
  _cache.set(key, doc);
  return doc;
}

export function loadSchema(schemaName, contractsDir = __dirname) {
  const clean = schemaName.replace(/\.schema\.json$/, "");
  const file = path.join(contractsDir, `${clean}.schema.json`);
  const key = `schema:${file}`;
  if (_cache.has(key)) return _cache.get(key);
  const schema = JSON.parse(fs.readFileSync(file, "utf8"));
  _cache.set(key, schema);
  return schema;
}

function getJsonType(value) {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  if (typeof value === "number") return Number.isInteger(value) ? "integer" : "number";
  return typeof value;
}

function typeMatches(expected, value) {
  const actual = getJsonType(value);
  if (expected === "number") return actual === "number" || actual === "integer";
  return actual === expected;
}

function validateNode(schema, value, pointer, errors) {
  if (!schema || typeof schema !== "object") return;

  if (schema.const !== undefined) {
    if (value !== schema.const) {
      errors.push(`${pointer}: expected const ${JSON.stringify(schema.const)}, got ${JSON.stringify(value)}`);
    }
    return;
  }

  if (Array.isArray(schema.enum)) {
    if (!schema.enum.includes(value)) {
      errors.push(`${pointer}: expected one of ${JSON.stringify(schema.enum)}, got ${JSON.stringify(value)}`);
    }
    if (schema.type === undefined) return;
  }

  if (schema.type !== undefined) {
    const allowed = Array.isArray(schema.type) ? schema.type : [schema.type];
    if (!allowed.some((t) => typeMatches(t, value))) {
      errors.push(`${pointer}: expected type ${allowed.join("|")}, got ${getJsonType(value)}`);
      return;
    }
  }

  if (value === null) return;

  if (typeof value === "string" && schema.pattern) {
    const re = new RegExp(schema.pattern);
    if (!re.test(value)) {
      errors.push(`${pointer}: string ${JSON.stringify(value)} does not match ${schema.pattern}`);
    }
  }

  if (typeof value === "number") {
    if (schema.minimum !== undefined && value < schema.minimum) {
      errors.push(`${pointer}: ${value} is less than minimum ${schema.minimum}`);
    }
    if (schema.maximum !== undefined && value > schema.maximum) {
      errors.push(`${pointer}: ${value} exceeds maximum ${schema.maximum}`);
    }
  }

  if (Array.isArray(value)) {
    if (schema.minItems !== undefined && value.length < schema.minItems) {
      errors.push(`${pointer}: array length ${value.length} is less than minItems ${schema.minItems}`);
    }
    if (schema.items) {
      for (let i = 0; i < value.length; i++) {
        validateNode(schema.items, value[i], `${pointer}[${i}]`, errors);
      }
    }
  }

  if (typeof value === "object" && !Array.isArray(value)) {
    if (Array.isArray(schema.required)) {
      for (const reqKey of schema.required) {
        if (!Object.prototype.hasOwnProperty.call(value, reqKey) || value[reqKey] === undefined) {
          errors.push(`${pointer}: missing required property '${reqKey}'`);
        }
      }
    }
    if (schema.properties && typeof schema.properties === "object") {
      for (const [k, propSchema] of Object.entries(schema.properties)) {
        if (Object.prototype.hasOwnProperty.call(value, k) && value[k] !== undefined) {
          validateNode(propSchema, value[k], `${pointer}.${k}`, errors);
        }
      }
    }
    if (schema.additionalProperties && typeof schema.additionalProperties === "object") {
      const known = new Set(Object.keys(schema.properties || {}));
      for (const [k, v] of Object.entries(value)) {
        if (!known.has(k)) {
          validateNode(schema.additionalProperties, v, `${pointer}.${k}`, errors);
        }
      }
    }
  }
}

function validateSemanticRules(schemaName, data, contractsDir, errors) {
  const tax = loadMountTaxonomy(contractsDir);
  const validMountIds = new Set((tax.mounts || []).map((m) => m.id));

  if (schemaName === "storefront-catalog.v1" && data && Array.isArray(data.products)) {
    for (let i = 0; i < data.products.length; i++) {
      const p = data.products[i];
      if (!p || typeof p !== "object") continue;
      if (typeof p.clampIcon === "string" && FORBIDDEN_ICONS.has(p.clampIcon.trim().toLowerCase())) {
        errors.push(`$.products[${i}].clampIcon: forbidden generic icon '${p.clampIcon}' (Policy #5)`);
      }
      if (Array.isArray(p.validMountIds)) {
        for (const mid of p.validMountIds) {
          if (!validMountIds.has(mid)) {
            errors.push(`$.products[${i}].validMountIds: unknown mountId '${mid}'`);
          }
        }
      }
      if (Array.isArray(p.variants)) {
        for (let j = 0; j < p.variants.length; j++) {
          const v = p.variants[j];
          if (!v || typeof v !== "object") continue;
          if (typeof v.envelope === "string" && /100-95/.test(v.envelope)) {
            errors.push(`$.products[${i}].variants[${j}].envelope: obsolete '100-95' slug '${v.envelope}' is forbidden`);
          }
          if (typeof v.channelStockKey === "string" && /100-95/.test(v.channelStockKey)) {
            errors.push(`$.products[${i}].variants[${j}].channelStockKey: obsolete '100-95' in '${v.channelStockKey}'`);
          }
          if (typeof v.lanes === "number" && v.lanes > 2) {
            errors.push(`$.products[${i}].variants[${j}].lanes: ${v.lanes} exceeds hard cap 2 (Policy #3)`);
          }
        }
      }
    }
  }

  if (schemaName === "production-manifest.v1" && data && typeof data === "object") {
    if (Array.isArray(data.parts)) {
      for (let i = 0; i < data.parts.length; i++) {
        const pt = data.parts[i];
        if (typeof pt?.relStlPath === "string" && /100-95/.test(pt.relStlPath)) {
          errors.push(`$.parts[${i}].relStlPath: obsolete '100-95' slug '${pt.relStlPath}' is forbidden`);
        }
        if (typeof pt?.partId === "string" && /100-95/.test(pt.partId)) {
          errors.push(`$.parts[${i}].partId: obsolete '100-95' slug '${pt.partId}' is forbidden`);
        }
      }
    }
    if (data.stockKeyMap && typeof data.stockKeyMap === "object") {
      for (const [k, entry] of Object.entries(data.stockKeyMap)) {
        if (/100-95/.test(k) || /100-95/.test(String(entry?.envelopeSlug || "")) || /100-95/.test(String(entry?.relStlPath || ""))) {
          errors.push(`$.stockKeyMap.${k}: obsolete '100-95' slug is forbidden`);
        }
        if (entry?.mountId && !validMountIds.has(entry.mountId)) {
          errors.push(`$.stockKeyMap.${k}.mountId: unknown mountId '${entry.mountId}'`);
        }
      }
    }
    if (Array.isArray(data.toolVariants)) {
      for (let i = 0; i < data.toolVariants.length; i++) {
        const tv = data.toolVariants[i];
        if (typeof tv?.envelope === "string" && /100-95/.test(tv.envelope)) {
          errors.push(`$.toolVariants[${i}].envelope: obsolete '100-95' slug '${tv.envelope}' is forbidden`);
        }
        if (typeof tv?.lanes === "number" && tv.lanes > 2) {
          errors.push(`$.toolVariants[${i}].lanes: ${tv.lanes} exceeds hard cap 2 (Policy #3)`);
        }
      }
    }
  }

  if (schemaName === "order-event.v1" && data && Array.isArray(data.lineItems)) {
    for (let i = 0; i < data.lineItems.length; i++) {
      const li = data.lineItems[i];
      if (li?._mount_id && !validMountIds.has(li._mount_id)) {
        errors.push(`$.lineItems[${i}]._mount_id: unknown mountId '${li._mount_id}'`);
      }
      if (li?._challenge_json) {
        const sub = validateContract("design-challenge.v1", li._challenge_json, { contractsDir });
        for (const e of sub.errors) {
          errors.push(`$.lineItems[${i}]._challenge_json${e.slice(1)}`);
        }
      }
    }
  }

  if (schemaName === "design-challenge.v1" && data && typeof data === "object") {
    if (!data.challengeId || String(data.challengeId).trim() === "") {
      errors.push("$.challengeId: must be non-empty string");
    }
    if (data.desiredMountId && !validMountIds.has(data.desiredMountId)) {
      errors.push(`$.desiredMountId: unknown mountId '${data.desiredMountId}'`);
    }
  }

  if (schemaName === "order-event.v1" && data && typeof data === "object") {
    if (!data.orderId || String(data.orderId).trim() === "") {
      errors.push("$.orderId: must be non-empty string");
    }
  }
}

export function validateContract(schemaName, data, { contractsDir = __dirname } = {}) {
  const clean = schemaName.replace(/\.schema\.json$/, "");
  const schema = loadSchema(clean, contractsDir);
  const errors = [];
  validateNode(schema, data, "$", errors);
  validateSemanticRules(clean, data, contractsDir, errors);
  return { valid: errors.length === 0, errors };
}

export function assertValidContract(schemaName, data, opts = {}) {
  const res = validateContract(schemaName, data, opts);
  if (!res.valid) {
    throw new Error(`Contract validation failed for '${schemaName}':\n  - ${res.errors.join("\n  - ")}`);
  }
  return data;
}
