/**
 * @file rosetta.js
 * @brief Parametric split pipe rosette (ACwing "Rosetta copritubo").
 *
 * Pure geometry module: no DOM, no rendering. It receives an initialised
 * manifold-3d module and a parameter object and returns a closed, printable
 * Manifold plus diagnostic data. The same file runs in the browser and in
 * Node (used for regression checks against the published STL).
 *
 * Coordinate system: Z up, build plate at Z = 0, base centred on the origin.
 * The slit runs along +X (y = 0); the pipe axis is shifted by +e along X.
 * Units: millimetres, angles in degrees at the API boundary.
 */

/** @brief Default parameters: they reproduce the published 16 mm model. */
export const DEFAULTS = Object.freeze({
  pipeD: 16.0,       /* pipe outer diameter */
  fitClear: 0.8,     /* diametral clearance of the petal lip */
  baseD: 60.0,       /* base outer diameter */
  height: 20.0,      /* overall height */
  wall: 1.0,         /* shell thickness (normal to the surface) */
  skirtH: 2.0,       /* vertical base rim height */
  edgeDist: 17.8,    /* top opening edge to base edge, slit side */
  baseAngle: 30.5,   /* profile angle at the base, from horizontal */
  topAngle: 69.5,    /* profile angle at the top, from horizontal */
  petals: 12,        /* number of petals (0 = plain collar) */
  petalH: 1.2,       /* free petal height */
  petalT: 0.7,       /* petal thickness */
  slitW: 0.5,        /* slit width */
  hook: true,        /* snap hook inside the base */
  dovetail: true,    /* dovetail lock near the top */
  lockClear: 0.3,    /* clearance of hook and dovetail */
  quality: 1         /* 0 draft, 1 normal, 2 fine */
});

/* Fixed design constants (not exposed: tuned for a 0.4 mm nozzle). */
const PETAL_GAP = 0.25;      /* radial gap petal ring -> neck */
const PETAL_SLOT = 0.6;      /* slot width between petals */
const LEDGE_T = 0.1;         /* vertical lip below the petals */
const LEDGE_ANG_MAX = 42;    /* ledge underside angle from horizontal, deg */
const LEDGE_ANG_MIN = 25;    /* flattest ledge underside, deg */
const LEDGE_TARGET = 3.0;    /* ledge meets the shell within this depth, mm */
const LEDGE_DEEP = 5.0;      /* warn above this ledge depth (stiff collar) */
const LEDGE_OVERLAP = 1.0;   /* extra ledge overlap past the shell mid-surface */
const HANDLE_BASE = 0.148;   /* Bezier handle / chord, base side */
const HANDLE_TOP = 0.359;    /* Bezier handle / chord, top side */
const PROFILE_PTS = 96;      /* samples along the outer profile */
const DT_HEAD_R = 1.7;       /* dovetail head radius */
const DT_NECK_W = 1.4;       /* dovetail neck width */
const DT_NECK_L = 1.2;       /* dovetail neck length */
const DT_POS = 0.19;         /* dovetail position along the slit (0 top, 1 base) */
const HOOK_ARM_T = 1.0;      /* hook arm thickness (radial) */
const HOOK_CATCH_D = 1.5;    /* catch depth from the skirt inner wall */
const HOOK_CATCH_W = 2.0;    /* catch width along the slit normal */
const HOOK_BARB_W = 1.2;     /* barb flat length */
const HOOK_ENGAGE = 0.6;     /* barb overlap behind the catch */
const HOOK_ROOT_Y = 7.0;     /* arm root distance from the slit */
const HOOK_ROOT_W = 2.0;     /* root block width */
const EPS = 0.01;
const CLEAN_EPS = 0.02;       /* 2D clean-up: drops near-duplicate vertices */
const BIG = 500.0;
const SPECK_VOL = 0.5;        /* mm3: smaller fragments are boolean debris */

const DEG = Math.PI / 180.0;

/* ------------------------------------------------------------------ */
/* Parameters                                                         */
/* ------------------------------------------------------------------ */

/**
 * @brief Clamp a number into [lo, hi].
 */
function clamp(v, lo, hi) {
  return Math.min(Math.max(v, lo), hi);
}

/**
 * @brief Merge user parameters with defaults and coerce types.
 * @param {object} user Partial parameter object.
 * @return {object} Complete, numeric parameter object.
 */
export function normalizeParams(user) {
  const p = { ...DEFAULTS, ...(user || {}) };
  for (const k of Object.keys(DEFAULTS)) {
    if (typeof DEFAULTS[k] === 'number') { p[k] = Number(p[k]); }
    if (typeof DEFAULTS[k] === 'boolean') { p[k] = Boolean(p[k]); }
  }
  p.petals = Math.round(p.petals);
  p.quality = Math.round(clamp(p.quality, 0, 2));
  return p;
}

/**
 * @brief Derive every dependent dimension from the parameters.
 * @param {object} p Normalised parameters.
 * @return {object} Derived dimensions (radii, heights, offsets).
 */
export function deriveDims(p) {
  const d = {};
  d.R = p.baseD / 2.0;
  d.H = p.height;
  d.hs = p.skirtH;
  d.t = p.wall;
  d.ab = p.baseAngle * DEG;
  d.at = p.topAngle * DEG;
  d.rp = (p.pipeD + p.fitClear) / 2.0;                   /* petal inner radius */
  d.hasPetals = p.petals >= 3;
  d.ringT = d.hasPetals ? p.petalT : 0.0;
  d.gap = d.hasPetals ? PETAL_GAP : 0.0;
  d.rti = d.rp + d.ringT + d.gap;                         /* top opening radius */
  d.Rt = d.rti + d.t / Math.sin(d.at);                    /* top outer radius */
  d.zb = d.H - (d.hasPetals ? p.petalH : 0.0);            /* petal root height */
  d.e = d.R - p.edgeDist - d.rti;                         /* pipe axis offset */
  d.eMax = maxOffset(d);
  d.segments = [96, 180, 300][p.quality];
  return d;
}

/**
 * @brief Largest axis offset that keeps the shell slope printable.
 * @param {object} d Derived dimensions.
 * @return {number} Maximum offset in mm.
 */
function maxOffset(d) {
  return Math.max(0.0, 0.35 * (d.R - d.Rt));
}

/**
 * @brief Allowed range of the edge distance for the current parameters.
 * @param {object} user Partial parameters.
 * @return {{min:number,max:number}} Edge distance range (min = max offset).
 */
export function edgeDistRange(user) {
  const p = normalizeParams(user);
  const d = deriveDims(p);
  const centred = d.R - d.rti;
  return { min: Math.max(1.0, centred - d.eMax), max: centred };
}

/**
 * @brief Check the parameters; return blocking errors and soft warnings.
 * @param {object} p Normalised parameters.
 * @param {object} d Derived dimensions.
 * @return {{errors:string[], warnings:string[]}} Message keys.
 */
export function validate(p, d) {
  const errors = [];
  const warnings = [];
  if (d.R - d.Rt < 6.0) { errors.push('baseTooSmall'); }
  if (d.H - d.hs < 6.0) { errors.push('tooShort'); }
  if (d.e < -EPS) { errors.push('edgeTooLarge'); }
  if (d.e > d.eMax + EPS) { errors.push('edgeTooSmall'); }
  if (p.baseAngle < 15 || p.baseAngle > 45) { errors.push('baseAngleRange'); }
  if (p.topAngle < 55 || p.topAngle > 88) { errors.push('topAngleRange'); }
  if (p.topAngle - p.baseAngle < 15) { errors.push('anglesClose'); }
  if (d.t < 0.8) { warnings.push('wallThin'); }
  if (p.hook && d.hs < 1.4) { warnings.push('skirtLowHook'); }
  if (p.hook && d.R - d.t - HOOK_CATCH_D - 2.5 < d.Rt + d.e + 2.0) {
    warnings.push('hookNoRoom');
  }
  if (p.fitClear < 0.4) { warnings.push('fitTight'); }
  return { errors, warnings };
}

/* ------------------------------------------------------------------ */
/* Profile (r, z) of the outer surface                                */
/* ------------------------------------------------------------------ */

/**
 * @brief Cubic Bezier point.
 */
function bezier(p0, p1, p2, p3, u) {
  const a = (1 - u) ** 3;
  const b = 3 * (1 - u) ** 2 * u;
  const c = 3 * (1 - u) * u ** 2;
  const k = u ** 3;
  return [a * p0[0] + b * p1[0] + c * p2[0] + k * p3[0],
          a * p0[1] + b * p1[1] + c * p2[1] + k * p3[1]];
}

/**
 * @brief Sample the outer profile from the skirt top to the top rim.
 * @param {object} d Derived dimensions.
 * @return {number[][]} Points [r, z], z strictly increasing.
 */
function outerProfile(d) {
  const p0 = [d.R, d.hs];
  const p3 = [d.Rt, d.H];
  const chord = Math.hypot(p0[0] - p3[0], p3[1] - p0[1]);
  const a = HANDLE_BASE * chord;
  const b = HANDLE_TOP * chord;
  const p1 = [p0[0] - a * Math.cos(d.ab), p0[1] + a * Math.sin(d.ab)];
  const p2 = [p3[0] + b * Math.cos(d.at), p3[1] - b * Math.sin(d.at)];
  const pts = [];
  for (let i = 0; i <= PROFILE_PTS; i++) {
    pts.push(bezier(p0, p1, p2, p3, i / PROFILE_PTS));
  }
  return pts;
}

/**
 * @brief Linear interpolation of r at height z on a monotonic profile.
 */
function radiusAt(profile, z) {
  if (z <= profile[0][1]) { return profile[0][0]; }
  for (let i = 1; i < profile.length; i++) {
    const [r1, z1] = profile[i];
    if (z <= z1) {
      const [r0, z0] = profile[i - 1];
      return r0 + (r1 - r0) * (z - z0) / (z1 - z0);
    }
  }
  return profile[profile.length - 1][0];
}

/**
 * @brief Outer body region: everything inside the outer surface, extended
 *        below the plate, above the top and across the axis so that an
 *        inward offset yields an open shell.
 */
function outerRegion(CS, d, profile) {
  const ext = 5.0;
  const topR = d.Rt - ext / Math.tan(d.at);
  const pts = [[-ext, -ext], [d.R, -ext]];
  for (const q of profile) { pts.push(q); }
  pts.push([topR, d.H + ext], [-ext, d.H + ext]);
  return CS.ofPolygons([pts]);
}

/**
 * @brief Axisymmetric 2D section (r, z) of the shell, plus its core: the
 *        solid bounded by the mid-surface, used to trim the ledge so that it
 *        never shares a face with the shell skin.
 */
function shell2D(CS, d, profile) {
  const outer = outerRegion(CS, d, profile);
  const inner = outer.offset(-d.t, 'Round', 2.0, 64);
  const clip = CS.ofPolygons([[[0, 0], [d.R + 1, 0], [d.R + 1, d.H], [0, d.H]]]);
  return {
    shell: outer.subtract(inner).intersect(clip).simplify(CLEAN_EPS),
    core: outer.offset(-d.t / 2, 'Round', 2.0, 64).intersect(clip).simplify(CLEAN_EPS)
  };
}

/**
 * @brief 2D section (r, z) of ledge and petal ring, around the pipe axis.
 *        It overlaps the shell on purpose; the caller trims it to the
 *        shell core and merges it with the shell.
 */
function ledge2D(CS, d, zc, overlap) {
  const zl = d.zb - LEDGE_T;
  const rEnd = d.rp + (zl - zc) / d.ledgeK + overlap;
  const half = CS.ofPolygons([[[d.rp, d.H], [d.rp, zl],
    [rEnd, zl - (rEnd - d.rp) * d.ledgeK], [rEnd, d.H]]]);
  const gap = CS.ofPolygons([[[d.rp + d.ringT, d.zb], [d.R + 1, d.zb],
    [d.R + 1, d.H + 1], [d.rp + d.ringT, d.H + 1]]]);
  return half.subtract(gap);
}

/**
 * @brief Ledge underside slope dz/dr: as steep as printable (42 deg) but
 *        flat enough to meet the inner shell within LEDGE_TARGET below the
 *        petal root, so short and wide rosettes still get a joined lip.
 */
function ledgeSlope(d, profile) {
  const zl = d.zb - LEDGE_T;
  const zt = Math.max(d.hs + 0.5, zl - LEDGE_TARGET);
  const rIn = radiusAt(profile, zt) - d.t / Math.sin(slopeAt(profile, zt));
  const need = Math.atan2(zl - zt, Math.max(rIn - d.rp, EPS)) / DEG;
  return Math.tan(clamp(need - 1.0, LEDGE_ANG_MIN, LEDGE_ANG_MAX) * DEG);
}

/**
 * @brief Height where the ledge underside meets the inner shell.
 */
function ledgeStartZ(d, profile) {
  if (!d.hasPetals) { return d.H; }
  const zl = d.zb - LEDGE_T;
  for (let z = zl; z > d.hs; z -= 0.05) {
    const rIn = radiusAt(profile, z) - d.t / Math.sin(slopeAt(profile, z));
    if (d.rp + (zl - z) / d.ledgeK >= rIn) { return z; }
  }
  return d.hs;
}

/**
 * @brief Profile slope angle (from horizontal) at height z.
 */
function slopeAt(profile, z) {
  const h = 0.1;
  const dr = radiusAt(profile, z - h) - radiusAt(profile, z + h);
  return Math.atan2(2 * h, Math.max(dr, 1e-6));
}

/**
 * @brief Build the axis shift function s(z) in [0, 1] used by the warp.
 */
function shiftFunction(d, profile) {
  const span = Math.max(d.R - d.Rt, EPS);
  return (z) => {
    if (z <= d.hs) { return 0.0; }
    return clamp((d.R - radiusAt(profile, z)) / span, 0.0, 1.0);
  };
}

/* ------------------------------------------------------------------ */
/* Cuts and locks                                                     */
/* ------------------------------------------------------------------ */

/**
 * @brief Axis-aligned box from min/max corners.
 */
function box(M, x0, y0, z0, x1, y1, z1) {
  return M.cube([x1 - x0, y1 - y0, z1 - z0]).translate([x0, y0, z0]);
}

/**
 * @brief 2D rectangle as a CrossSection.
 */
function rect2D(CS, x0, y0, x1, y1) {
  return CS.ofPolygons([[[x0, y0], [x1, y0], [x1, y1], [x0, y1]]]);
}

/**
 * @brief Dovetail tab footprint (belongs to the +Y flap, enters the -Y flap).
 */
function dovetailTab(CS, d, x0, w) {
  const cy = -(w / 2 + DT_NECK_L + DT_HEAD_R);
  const head = CS.circle(DT_HEAD_R, 48).translate([x0, cy]);
  const neck = rect2D(CS, x0 - DT_NECK_W / 2, cy, x0 + DT_NECK_W / 2, w / 2 + EPS);
  return head.add(neck);
}

/**
 * @brief Slit kerf solid, including the dovetail outline (full height).
 */
function slitKerf(CS, M, p, d) {
  const w = p.slitW;
  const band = box(M, d.e, -w / 2, -1, d.R + 2, w / 2, d.H + 1);
  if (!p.dovetail) { return band; }
  const x0 = d.e + d.rti + DT_POS * (d.R - d.rti);
  const tab = dovetailTab(CS, d, x0, w);
  const grown = tab.offset(p.lockClear, 'Round', 2.0, 48)
    .intersect(rect2D(CS, -BIG, -BIG, BIG, w / 2)).simplify(CLEAN_EPS);
  const lift = (cs, grow) => cs.extrude(d.H + 2 + 2 * grow).translate([0, 0, -1 - grow]);
  return band.add(lift(grown, 0)).subtract(lift(tab, 1.0));
}

/**
 * @brief Radial slots between petals, around the pipe axis.
 */
function petalSlots(M, p, d) {
  const parts = [];
  const len = d.ringT + d.gap + 1.0;
  for (let k = 1; k < p.petals; k++) {
    const ang = 360.0 * k / p.petals;
    parts.push(box(M, d.rp - 0.5, -PETAL_SLOT / 2, d.zb - 0.2,
      d.rp - 0.5 + len, PETAL_SLOT / 2, d.H + 1)
      .rotate([0, 0, ang]).translate([d.e, 0, 0]));
  }
  return M.union(parts);
}

/**
 * @brief Snap hook geometry (plan coordinates, slit along +X).
 * @return {{arm:object, root:object, barb:object, catch:object, hh:number}}
 */
function hookParts(CS, M, p, d) {
  const w = p.slitW;
  const g = p.lockClear;
  const hh = Math.max(1.0, d.hs - 0.2);
  const rsi = d.R - d.t;
  const xc = rsi - HOOK_CATCH_D;
  const xo = xc - g;
  const xi = xo - HOOK_ARM_T;
  const yCatch1 = w / 2 + HOOK_CATCH_W;
  const yb0 = yCatch1 + g;
  const yb1 = yb0 + HOOK_BARB_W;
  const yTip = yb1 + HOOK_BARB_W;           /* ramp length = flat length */
  const xBarb = xc + HOOK_ENGAGE;
  const disk = CS.circle(d.R - d.t / 2, d.segments);
  const arm2D = rect2D(CS, xi, -HOOK_ROOT_Y, xo + EPS, yTip);
  const barb2D = CS.ofPolygons([[[xo, yb0], [xBarb, yb0], [xBarb, yb1], [xo, yTip]]]);
  const root2D = rect2D(CS, xi, -HOOK_ROOT_Y - HOOK_ROOT_W, d.R, -HOOK_ROOT_Y + EPS)
    .intersect(disk);
  const catch2D = rect2D(CS, xc, w / 2, d.R, yCatch1).intersect(disk);
  return {
    free2D: arm2D.add(barb2D),
    arm: arm2D.add(barb2D).extrude(hh + 1.0).translate([0, 0, -1.0]),
    root: root2D.extrude(hh + 1.0).translate([0, 0, -1.0]),
    catchBlock: catch2D.extrude(hh + 1.0).translate([0, 0, -1.0]),
    hh
  };
}

/**
 * @brief Add the snap hook: clear the space, then add arm, root and catch.
 *        Parts start below the bed and are trimmed together at z = 0.
 */
function addHook(CS, M, body, p, d) {
  const h = hookParts(CS, M, p, d);
  const clearance = h.free2D.offset(p.lockClear, 'Round', 2.0, 32).simplify(CLEAN_EPS)
    .extrude(h.hh + p.lockClear + 1.0).translate([0, 0, -1.0]);
  const merged = body.subtract(clearance).add(h.arm).add(h.root).add(h.catchBlock);
  return merged.trimByPlane([0, 0, 1], 0.0);   /* one clean bed face */
}

/**
 * @brief Remove boolean specks (detached fragments below minVol mm3).
 */
function dropSpecks(M, body, minVol) {
  const parts = body.decompose();
  if (parts.length < 2) { return body; }
  const keep = parts.filter((m) => m.volume() >= minVol);
  return keep.length > 0 ? M.union(keep) : body;
}

/* ------------------------------------------------------------------ */
/* Public builder                                                     */
/* ------------------------------------------------------------------ */

/**
 * @brief Build the rosette.
 * @param {object} wasm Initialised manifold-3d module (after setup()).
 * @param {object} user Partial parameters.
 * @return {{manifold:object|null, params:object, dims:object,
 *           errors:string[], warnings:string[]}}
 */
export function buildRosetta(wasm, user) {
  const M = wasm.Manifold;
  const CS = wasm.CrossSection;
  const p = normalizeParams(user);
  const d = deriveDims(p);
  const check = validate(p, d);
  if (check.errors.length > 0) {
    return { manifold: null, params: p, dims: d, ...check };
  }
  const profile = outerProfile(d);
  d.ledgeK = ledgeSlope(d, profile);
  if (d.hasPetals) {
    const depth = d.zb - LEDGE_T - ledgeStartZ(d, profile);
    if (ledgeStartZ(d, profile) < d.hs + 2.0) {
      return { manifold: null, params: p, dims: d, errors: ['lipNoRoom'], warnings: check.warnings };
    }
    if (depth > LEDGE_DEEP) { check.warnings.push('lipDeep'); }
  }
  const shift = shiftFunction(d, profile);
  const warpFn = (v) => { v[0] += d.e * shift(v[2]); };
  const sec = shell2D(CS, d, profile);
  let body = sec.shell.revolve(d.segments).warp(warpFn);
  if (d.hasPetals) {
    const core = sec.core.revolve(d.segments).warp(warpFn);
    const zc = ledgeStartZ(d, profile);   /* recomputed: cheap */
    const overlap = LEDGE_OVERLAP + d.t / (2 * Math.sin(slopeAt(profile, zc))) + d.e * (1 - shift(zc));
    const ledge = ledge2D(CS, d, zc, overlap)
      .revolve(d.segments).translate([d.e, 0, 0]).intersect(core);
    body = body.add(ledge);
  }
  body = body.subtract(slitKerf(CS, M, p, d));
  if (d.hasPetals) { body = body.subtract(petalSlots(M, p, d)); }
  if (p.hook) { body = addHook(CS, M, body, p, d); }
  body = dropSpecks(M, body, SPECK_VOL);
  return { manifold: body, params: p, dims: d, ...check };
}
