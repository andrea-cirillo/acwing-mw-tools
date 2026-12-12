/**
 * @file gc.js
 * @brief Minimal garbage collection for manifold-3d WASM objects.
 *
 * Embind objects are not freed by the JS garbage collector. After install,
 * every Manifold / CrossSection returned by the patched methods is recorded;
 * cleanup() deletes them all. Call cleanup() once the mesh has been copied.
 */

const M_STATIC = ['cube', 'cylinder', 'sphere', 'extrude', 'revolve', 'union',
  'difference', 'intersection', 'ofMesh', 'hull'];
const M_MEMBER = ['add', 'subtract', 'intersect', 'decompose', 'warp', 'transform',
  'translate', 'rotate', 'scale', 'mirror', 'refine', 'simplify', 'trimByPlane'];
const CS_STATIC = ['square', 'circle', 'union', 'difference', 'intersection',
  'ofPolygons', 'hull'];
const CS_MEMBER = ['add', 'subtract', 'intersect', 'decompose', 'transform',
  'translate', 'rotate', 'scale', 'mirror', 'simplify', 'offset', 'hull',
  'extrude', 'revolve'];

const registry = [];
let installed = false;

/**
 * @brief Record a returned object (or array of objects).
 */
function track(obj) {
  if (obj && (Array.isArray(obj) || typeof obj.delete === 'function')) { registry.push(obj); }
  return obj;
}

/**
 * @brief Replace target[name] with a tracking wrapper.
 */
function wrap(target, name) {
  const fn = target[name];
  if (typeof fn !== 'function') { return; }
  target[name] = function tracked(...args) { return track(fn.apply(this, args)); };
}

/**
 * @brief Patch the module classes once.
 * @param {object} wasm Initialised manifold-3d module.
 */
export function installGc(wasm) {
  if (installed) { return; }
  installed = true;
  for (const n of M_STATIC) { wrap(wasm.Manifold, n); }
  for (const n of M_MEMBER) { wrap(wasm.Manifold.prototype, n); }
  for (const n of CS_STATIC) { wrap(wasm.CrossSection, n); }
  for (const n of CS_MEMBER) { wrap(wasm.CrossSection.prototype, n); }
}

/**
 * @brief Delete every recorded object.
 */
export function cleanup() {
  for (const obj of registry) {
    const list = Array.isArray(obj) ? obj : [obj];
    for (const o of list) {
      try { o.delete(); } catch (err) { /* already deleted */ }
    }
  }
  registry.length = 0;
}
