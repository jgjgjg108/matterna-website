// Ask Matterna as a blocking filter — COMMISSION_TOOL_SPEC.md §2
// ASK_MATTERNA.md is not a style guide here; it is implemented as a
// pre-generation constraint and a post-generation validator. A violation
// is never surfaced — it is refused, graciously, with the compliant
// alternative offered in the same breath.

import materials from "../data/materials.json";

const CATEGORY_MAP = {
  base: materials.base,
  finish: materials.finish,
  stabilisation: materials.stabilisation,
  seating: materials.seating,
};

/**
 * Check a proposed material choice against the house standards.
 * Returns { compliant, item, refusal, offeredItem }.
 */
export function checkMaterial(category, materialId) {
  const list = CATEGORY_MAP[category];
  if (!list) return { compliant: true, item: null, refusal: null, offeredItem: null };
  const item = list.find((m) => m.id === materialId);
  if (!item) return { compliant: true, item: null, refusal: null, offeredItem: null };
  if (item.compliant) return { compliant: true, item, refusal: null, offeredItem: null };
  const offeredItem = list.find((m) => m.id === item.offer) || null;
  return { compliant: false, item, refusal: item.refusal, offeredItem };
}

export function compliantOptions(category) {
  const list = CATEGORY_MAP[category] || [];
  return list.filter((m) => m.compliant);
}

export function allOptions(category) {
  return CATEGORY_MAP[category] || [];
}

/**
 * Interpret free text against the blocking filter (§2 table), for the
 * "type what you want" affordance at any axis. Best-effort keyword match —
 * a real build would run this through a constrained generator; Phase 1
 * approximates it so the refusal behaviour is demonstrable end to end.
 */
const FREE_TEXT_TRIGGERS = [
  { pattern: /gloss|lacquer|polyurethane|shiny|shine/i, category: "finish", refuseId: "finish-gloss" },
  { pattern: /hairpin/i, category: "base", refuseId: "base-hairpin" },
  { pattern: /a[- ]?frame/i, category: "base", refuseId: "base-aframe" },
  { pattern: /trestle/i, category: "base", refuseId: "base-trestle" },
  { pattern: /metal leg|steel leg|powder[- ]?coat/i, category: "base", refuseId: "base-hairpin" },
  { pattern: /warmer|warm it up|honey|stain|toner|bleach/i, category: "finish", refuseId: "finish-stain" },
  { pattern: /butterfly key|bowtie|exposed key/i, category: "stabilisation", refuseId: "stab-butterfly" },
  { pattern: /same wood chairs|matching chairs|match the (table|top)/i, category: "seating", refuseId: "seat-matched-wood" },
  { pattern: /matterna (make|build|design) (a|the) chair/i, category: "seating", refuseId: "seat-matterna-made" },
];

export function checkFreeText(text) {
  for (const trigger of FREE_TEXT_TRIGGERS) {
    if (trigger.pattern.test(text)) {
      return checkMaterial(trigger.category, trigger.refuseId);
    }
  }
  return { compliant: true, item: null, refusal: null, offeredItem: null };
}
