// Feasibility engine — COMMISSION_TOOL_SPEC.md §5
// Runs before any option is offered. Physically impossible or commercially
// dishonest configurations must never be shown.

export function seatsComfortable(lengthCm, widthMinCm) {
  return 2 * Math.floor(lengthCm / 70) + (widthMinCm >= 90 ? 2 : 0);
}

export function seatsMax(lengthCm, widthMinCm) {
  return 2 * Math.floor(lengthCm / 60) + (widthMinCm >= 90 ? 2 : 0);
}

export function surfacingAllowanceMm(lengthCm) {
  if (lengthCm < 200) return 6;
  if (lengthCm <= 280) return 8;
  return 12; // 10–15mm band on boards over 280cm; 12mm is the working midpoint
}

export function finishedThicknessCm(grossThicknessCm, lengthCm) {
  const allowanceCm = surfacingAllowanceMm(lengthCm) / 10;
  return +(grossThicknessCm - allowanceCm).toFixed(1);
}

export function requiresConcealedStiffener(unsupportedSpanCm, grossThicknessCm) {
  return unsupportedSpanCm > 200 && grossThicknessCm <= 6;
}

/**
 * Evaluate a use class against a slab. Returns { feasible, message, alternative }.
 * useClass: 'dining' | 'end-seating' | 'low' | 'console' | 'desk' | 'bench' | 'refectory'
 */
export function evaluateUseClass(useClass, slab, register) {
  const widthMin = slab.width_min_cm;
  const length = slab.length_cm;

  if (useClass === "dining" || useClass === "refectory") {
    if (widthMin < 73) {
      const alt = nearestBoardForWidth(register, 73, slab.id);
      return {
        feasible: false,
        message: `${slab.id} holds ${widthMin}cm at its narrowest, so a dining layout won't sit comfortably across it. It makes an exceptional console or desk instead.` +
          (alt ? ` If you need a full dining table, ${alt.id} holds ${alt.width_min_cm}cm across its whole run.` : ""),
        alternative: alt ? alt.id : null,
      };
    }
    return { feasible: true, message: null, alternative: null };
  }

  if (useClass === "end-seating") {
    if (widthMin < 90) {
      const alt = nearestBoardForWidth(register, 90, slab.id);
      return {
        feasible: false,
        message: `${slab.id} holds ${widthMin}cm at its narrowest — under the 90cm needed for someone to sit comfortably at the ends. No end seating on this board.` +
          (alt ? ` ${alt.id} holds ${alt.width_min_cm}cm if end seating matters to you.` : ""),
        alternative: alt ? alt.id : null,
      };
    }
    return { feasible: true, message: null, alternative: null };
  }

  if (useClass === "low") {
    return { feasible: true, message: null, alternative: null };
  }

  if (useClass === "console") {
    const preferred = widthMin < 78 && length >= 200;
    return {
      feasible: true,
      message: preferred ? `${slab.id} is well suited to a console — narrow enough and long enough to read as intentional, not compromised.` : null,
      alternative: null,
    };
  }

  if (useClass === "desk" || useClass === "bench") {
    return { feasible: true, message: null, alternative: null };
  }

  return { feasible: true, message: null, alternative: null };
}

function nearestBoardForWidth(register, minWidth, excludeId) {
  const candidates = register
    .filter((b) => b.id !== excludeId && b.width_min_cm >= minWidth)
    .sort((a, b) => a.width_min_cm - b.width_min_cm);
  return candidates[0] || null;
}

export function evaluateSpan(slab, grossThicknessCm) {
  // Unsupported span approximated as full board length minus base footprint;
  // for Phase 1 (no base geometry yet) we flag on raw length as a conservative signal.
  if (requiresConcealedStiffener(slab.length_cm, grossThicknessCm)) {
    return {
      flagged: true,
      message: "Unsupported span exceeds 200cm at 6cm gross thickness — a concealed stiffener will be specified in the build brief. This never changes what you see on the surface.",
    };
  }
  return { flagged: false, message: null };
}
