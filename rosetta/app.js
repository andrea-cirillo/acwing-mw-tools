/**
 * @file app.js
 * @brief Rosetta Generator UI: parameter sheet, 3D preview, downloads, EN/IT.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import Module from './vendor/manifold.js';
import { DEFAULTS, buildRosetta, edgeDistRange } from './rosetta.js';
import { meshToStl, meshTo3mf } from './export.js';
import { installGc, cleanup } from './gc.js';

const PETG_DENSITY = 1.27;   /* g/cm3 */
const DEBOUNCE_MS = 180;

/* ------------------------------------------------------------------ */
/* Text                                                               */
/* ------------------------------------------------------------------ */

const TEXT = {
  en: {
    title: 'Rosetta Generator', busy: 'Updating…', cut: 'Cut view', fit: 'Reset view',
    intro: 'A split rosette that covers the rough hole around a heating pipe, fitted without disconnecting anything. Set your pipe and base, check it in 3D, download the file.',
    hint: 'Drag to turn, scroll or pinch to zoom. The slit side goes towards the wall.',
    dlStl: 'Download STL', dl3mf: 'Download 3MF', share: 'Copy link', copied: 'Link copied',
    reset: 'Back to the original 16 mm model',
    gPipe: 'Pipe', gSize: 'Size and position', gShape: 'Shape', gLip: 'Petal lip', gLock: 'Slit and locks', gOut: 'Mesh quality',
    pipeD: ['Pipe diameter', 'Measure the pipe right where it leaves the wall.'],
    fitClear: ['Lip clearance', 'Added to the pipe diameter. 0.8 slides on easily; less grips tighter.'],
    baseD: ['Base diameter', 'Large enough to cover the hole in the wall.'],
    height: ['Height', 'From the wall to the top of the collar.'],
    edgeDist: ['Opening to base edge', 'On the slit side. Smaller moves the pipe towards the edge, for pipes close to a skirting board or corner.'],
    centre: 'Centre the hole',
    wall: ['Wall thickness', '1 mm opens without cracking in PETG.'],
    skirtH: ['Base rim height', 'Vertical rim against the wall; it also holds the snap hook.'],
    baseAngle: ['Slope at the base', 'Lower is flatter at the wall.'],
    topAngle: ['Slope at the top', 'Higher makes a taller, slimmer collar.'],
    petals: ['Petals', 'Flexible tabs that centre the pipe. 0 = plain collar.'],
    petalH: ['Petal height', ''], petalT: ['Petal thickness', ''],
    slitW: ['Slit width', ''], lockClear: ['Lock clearance', 'Gap around hook and dovetail. Raise it if they fuse in print.'],
    hook: ['Snap hook in the base', 'Keeps the base closed.'],
    dovetail: ['Dovetail lock near the top', 'Stops the collar from spreading.'],
    q: ['Draft', 'Normal', 'Fine'],
    kTop: 'top opening', kLip: 'petal lip', kOff: 'pipe offset', kMass: 'PETG, approx.', kSize: 'base × height',
    errors: {
      baseTooSmall: 'The base is too small for this pipe: make the base larger or the pipe smaller.',
      tooShort: 'The height is too low compared with the base rim.',
      edgeTooLarge: 'The opening cannot be farther from the edge than when centred.',
      edgeTooSmall: 'The opening is too close to the base edge: the shell would get too steep.',
      baseAngleRange: 'Slope at the base: use 15° to 45°.',
      topAngleRange: 'Slope at the top: use 55° to 88°.',
      anglesClose: 'The top slope must be at least 15° steeper than the base slope.',
      lipNoRoom: 'The petal lip cannot join the shell: make the rosette taller or the petals shorter.',
      engine: 'The 3D engine failed to load. Reload the page or try another browser.'
    },
    warnings: {
      wallThin: 'Walls under 0.8 mm are fragile.',
      skirtLowHook: 'The base rim is low for the snap hook: raise it to 1.4 mm or more.',
      hookNoRoom: 'Little room for the snap hook between base and collar: check it in the slicer or switch it off.',
      fitTight: 'With so little clearance the petals may bind on the pipe.',
      lipDeep: 'The collar is solid for several mm below the petals: it will be stiffer to open.'
    },
    hFit: 'Fitting', hPrint: 'Printing',
    fit1: 'Open the slit and pass the pipe through it.',
    fit2: 'Near the top, overlap the flaps slightly and press the dovetail tab into its seat: it clicks.',
    fit3: 'Close the base: the hook clicks behind its catch.',
    fit4: 'Slide the rosette against the wall.',
    fit5: 'To remove it, push the hook towards the centre with a thin flat screwdriver, from the base, on the slit side.',
    pr1: 'PETG: tough and flexible. PLA is brittle and may crack when you open it.',
    pr2: 'Print it on its base. Tree supports from the build plate only, under the inner curve.',
    pr3: 'Put a small support blocker over the snap hook (slit side of the base).',
    pr4: 'Check the slicer preview: the slit and the gaps around hook and dovetail must stay open.',
    foot: 'Everything runs in your browser; nothing is uploaded. Model and generator © 2026 Andrea Cirillo (ACwing).',
    more: 'More ACwing tools'
  },
  it: {
    title: 'Generatore Rosetta', busy: 'Aggiorno…', cut: 'Sezione', fit: 'Vista iniziale',
    intro: 'Una rosetta apribile che copre il foro intorno al tubo del termosifone, montata senza smontare nulla. Imposta tubo e base, controllala in 3D, scarica il file.',
    hint: 'Trascina per ruotare, rotella o pizzico per lo zoom. Il lato del taglio va verso il muro.',
    dlStl: 'Scarica STL', dl3mf: 'Scarica 3MF', share: 'Copia link', copied: 'Link copiato',
    reset: 'Torna al modello originale da 16 mm',
    gPipe: 'Tubo', gSize: 'Misure e posizione', gShape: 'Forma', gLip: 'Labbro a petali', gLock: 'Taglio e chiusure', gOut: 'Qualità mesh',
    pipeD: ['Diametro tubo', 'Misura il tubo proprio dove esce dal muro.'],
    fitClear: ['Gioco del labbro', 'Si somma al diametro del tubo. 0,8 scorre bene; meno stringe di più.'],
    baseD: ['Diametro base', 'Abbastanza grande da coprire il foro nel muro.'],
    height: ['Altezza', 'Dal muro alla cima del collare.'],
    edgeDist: ['Bocca dal bordo base', 'Sul lato del taglio. Meno sposta il tubo verso il bordo, per tubi vicini al battiscopa o a un angolo.'],
    centre: 'Centra il foro',
    wall: ['Spessore parete', '1 mm si apre senza crepe in PETG.'],
    skirtH: ['Altezza bordo base', 'Bordo verticale contro il muro; ospita anche il gancio.'],
    baseAngle: ['Pendenza alla base', 'Meno è più piatta contro il muro.'],
    topAngle: ['Pendenza in cima', 'Più alta rende il collare più alto e snello.'],
    petals: ['Petali', 'Linguette flessibili che centrano il tubo. 0 = collare liscio.'],
    petalH: ['Altezza petali', ''], petalT: ['Spessore petali', ''],
    slitW: ['Larghezza taglio', ''], lockClear: ['Gioco chiusure', 'Spazio intorno a gancio e coda di rondine. Aumentalo se in stampa si saldano.'],
    hook: ['Gancio a scatto nella base', 'Tiene chiusa la base.'],
    dovetail: ['Coda di rondine vicino alla bocca', 'Impedisce al collare di allargarsi.'],
    q: ['Bozza', 'Normale', 'Fine'],
    kTop: 'bocca', kLip: 'labbro petali', kOff: 'spostamento tubo', kMass: 'PETG, circa', kSize: 'base × altezza',
    errors: {
      baseTooSmall: 'La base è troppo piccola per questo tubo: allarga la base o riduci il tubo.',
      tooShort: "L'altezza è troppo bassa rispetto al bordo della base.",
      edgeTooLarge: 'La bocca non può stare più lontana dal bordo che da centrata.',
      edgeTooSmall: 'La bocca è troppo vicina al bordo: il guscio diventerebbe troppo ripido.',
      baseAngleRange: 'Pendenza alla base: usa da 15° a 45°.',
      topAngleRange: 'Pendenza in cima: usa da 55° a 88°.',
      anglesClose: 'La pendenza in cima deve superare di almeno 15° quella alla base.',
      lipNoRoom: 'Il labbro a petali non si collega al guscio: alza la rosetta o accorcia i petali.',
      engine: 'Il motore 3D non si è caricato. Ricarica la pagina o prova un altro browser.'
    },
    warnings: {
      wallThin: 'Pareti sotto 0,8 mm sono fragili.',
      skirtLowHook: 'Il bordo base è basso per il gancio: portalo a 1,4 mm o più.',
      hookNoRoom: 'Poco spazio per il gancio tra base e collare: controllalo nello slicer o disattivalo.',
      fitTight: 'Con così poco gioco i petali possono stringere sul tubo.',
      lipDeep: 'Il collare è pieno per qualche mm sotto i petali: sarà più rigido da aprire.'
    },
    hFit: 'Montaggio', hPrint: 'Stampa',
    fit1: 'Apri il taglio e passa il tubo.',
    fit2: 'Vicino alla bocca sovrapponi leggermente i lembi e premi il tenone nella sede: entra con uno scatto.',
    fit3: 'Chiudi la base: il gancio scatta dietro il dentino.',
    fit4: 'Fai scorrere la rosetta fino al muro.',
    fit5: 'Per toglierla, spingi il gancio verso il centro con un cacciavite piatto sottile, dalla base, sul lato del taglio.',
    pr1: 'PETG: resistente e flessibile. Il PLA è fragile e può creparsi quando la apri.',
    pr2: 'Stampa appoggiata sulla base. Supporti ad albero solo dal piatto, sotto la curva interna.',
    pr3: 'Metti un piccolo blocco supporti sopra il gancio (lato del taglio della base).',
    pr4: "Controlla l'anteprima dello slicer: il taglio e i giochi intorno a gancio e coda di rondine devono restare aperti.",
    foot: 'Tutto gira nel browser; non viene caricato nulla. Modello e generatore © 2026 Andrea Cirillo (ACwing).',
    more: 'Altri strumenti ACwing'
  }
};

/* ------------------------------------------------------------------ */
/* Parameter sheet definition                                         */
/* ------------------------------------------------------------------ */

const GROUPS = [
  { id: 'gPipe', fields: [
    { k: 'pipeD', min: 6, max: 50, step: 0.1, unit: 'mm' },
    { k: 'fitClear', min: 0, max: 3, step: 0.1, unit: 'mm' }] },
  { id: 'gSize', fields: [
    { k: 'baseD', min: 30, max: 150, step: 1, unit: 'mm' },
    { k: 'height', min: 10, max: 60, step: 0.5, unit: 'mm' },
    { k: 'edgeDist', min: 1, max: 60, step: 0.1, unit: 'mm', dynamic: true }] },
  { id: 'gShape', fields: [
    { k: 'wall', min: 0.6, max: 3, step: 0.1, unit: 'mm' },
    { k: 'skirtH', min: 0.8, max: 6, step: 0.1, unit: 'mm' },
    { k: 'baseAngle', min: 15, max: 45, step: 0.5, unit: '°' },
    { k: 'topAngle', min: 55, max: 88, step: 0.5, unit: '°' }] },
  { id: 'gLip', fields: [
    { k: 'petals', min: 0, max: 36, step: 1, unit: '' },
    { k: 'petalH', min: 0.5, max: 5, step: 0.1, unit: 'mm' },
    { k: 'petalT', min: 0.4, max: 2, step: 0.05, unit: 'mm' }] },
  { id: 'gLock', fields: [
    { k: 'slitW', min: 0.2, max: 2, step: 0.05, unit: 'mm' },
    { k: 'hook', bool: true },
    { k: 'dovetail', bool: true },
    { k: 'lockClear', min: 0.1, max: 0.8, step: 0.05, unit: 'mm' }] },
  { id: 'gOut', fields: [{ k: 'quality', seg: 3 }] }
];

const state = {
  lang: 'en',
  params: { ...DEFAULTS },
  wasm: null,
  mesh: null,
  dims: null,
  timer: 0,
  view: null
};

/* ------------------------------------------------------------------ */
/* Small helpers                                                      */
/* ------------------------------------------------------------------ */

const $ = (id) => document.getElementById(id);

/**
 * @brief Current language table.
 */
function tx() {
  return TEXT[state.lang];
}

/**
 * @brief Format a number for display in the current language.
 */
function fmt(v, digits) {
  return v.toLocaleString(state.lang === 'it' ? 'it-IT' : 'en-GB',
    { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

/**
 * @brief Number of decimals implied by a slider step.
 */
function decimals(step) {
  const s = String(step);
  return s.includes('.') ? s.split('.')[1].length : 0;
}

/**
 * @brief Create an element with attributes and children.
 */
function el(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === 'text') { e.textContent = v; } else { e.setAttribute(k, v); }
  }
  for (const c of kids) { if (c) { e.append(c); } }
  return e;
}

/* ------------------------------------------------------------------ */
/* Parameter sheet                                                    */
/* ------------------------------------------------------------------ */

/**
 * @brief Build one numeric row (number box + slider).
 */
function numberRow(f) {
  const id = `p-${f.k}`;
  const num = el('input', { id, type: 'number', min: f.min, max: f.max, step: f.step, inputmode: 'decimal' });
  const rng = el('input', { type: 'range', min: f.min, max: f.max, step: f.step, 'aria-labelledby': `${id}-l` });
  const row = el('div', { class: 'row', 'data-k': f.k },
    el('label', { for: id, id: `${id}-l` }),
    el('span', { class: 'num' }, num, el('u', { text: f.unit })),
    rng, el('small'));
  const onInput = (src) => { setParam(f.k, Number(src.value), src); };
  num.addEventListener('change', () => onInput(num));
  rng.addEventListener('input', () => onInput(rng));
  if (f.k === 'edgeDist') {
    const btn = el('button', { type: 'button', class: 'link', id: 'centre' });
    btn.addEventListener('click', () => setParam('edgeDist', edgeDistRange(state.params).max, null));
    row.append(btn);
  }
  return row;
}

/**
 * @brief Build one checkbox row.
 */
function boolRow(f) {
  const input = el('input', { type: 'checkbox', id: `p-${f.k}` });
  input.addEventListener('change', () => setParam(f.k, input.checked, input));
  return el('label', { class: 'chk', 'data-k': f.k }, input, el('span', {}, el('b'), el('small')));
}

/**
 * @brief Build the quality segmented control.
 */
function segRow(f) {
  const seg = el('div', { class: 'seg', role: 'group', 'data-k': f.k });
  for (let i = 0; i < f.seg; i++) {
    const b = el('button', { type: 'button', 'data-v': i });
    b.addEventListener('click', () => setParam(f.k, i, null));
    seg.append(b);
  }
  return seg;
}

/**
 * @brief Build the whole form from GROUPS.
 */
function buildForm() {
  const form = $('form');
  for (const g of GROUPS) {
    const fs = el('fieldset', {}, el('legend', { 'data-g': g.id }));
    for (const f of g.fields) {
      if (f.bool) { fs.append(boolRow(f)); } else if (f.seg) { fs.append(segRow(f)); } else { fs.append(numberRow(f)); }
    }
    form.append(fs);
  }
}

/**
 * @brief Write parameter values into the controls (skipping the source).
 */
function syncForm(src) {
  const range = edgeDistRange(state.params);
  for (const g of GROUPS) {
    for (const f of g.fields) {
      const v = state.params[f.k];
      if (f.bool) { $(`p-${f.k}`).checked = v; continue; }
      if (f.seg) {
        document.querySelectorAll(`[data-k=${f.k}] button`).forEach((b) => {
          b.setAttribute('aria-pressed', String(Number(b.dataset.v) === v));
        });
        continue;
      }
      const row = document.querySelector(`.row[data-k=${f.k}]`);
      const [num, rng] = row.querySelectorAll('input');
      if (f.dynamic) {
        for (const i of [num, rng]) { i.min = range.min.toFixed(1); i.max = range.max.toFixed(1); }
      }
      if (num !== src) { num.value = Number(v).toFixed(decimals(f.step)); }
      if (rng !== src) { rng.value = v; }
    }
  }
}

/**
 * @brief Apply translated labels to the sheet.
 */
function labelForm() {
  const t = tx();
  document.querySelectorAll('legend[data-g]').forEach((l) => { l.textContent = t[l.dataset.g]; });
  document.querySelectorAll('.row[data-k]').forEach((r) => {
    const [label, help] = t[r.dataset.k];
    r.querySelector('label').textContent = label;
    r.querySelector('small').textContent = help;
  });
  document.querySelectorAll('.chk[data-k]').forEach((r) => {
    const [label, help] = t[r.dataset.k];
    r.querySelector('b').textContent = label;
    r.querySelector('small').textContent = help;
  });
  document.querySelectorAll('.seg button').forEach((b) => { b.textContent = t.q[Number(b.dataset.v)]; });
  $('centre').textContent = t.centre;
}

/**
 * @brief Keep the edge distance inside its valid range after other edits.
 */
function clampEdgeDist() {
  const r = edgeDistRange(state.params);
  state.params.edgeDist = Math.min(Math.max(state.params.edgeDist, r.min), r.max);
}

/**
 * @brief Change one parameter and schedule a rebuild.
 */
function setParam(k, v, src) {
  if (typeof v === 'number' && !Number.isFinite(v)) { return; }
  state.params[k] = v;
  if (k !== 'edgeDist') { clampEdgeDist(); }
  syncForm(src);
  writeHash();
  scheduleBuild();
}

/* ------------------------------------------------------------------ */
/* URL hash (shareable configurations)                                */
/* ------------------------------------------------------------------ */

/**
 * @brief Encode non-default parameters into the URL hash.
 */
function writeHash() {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(state.params)) {
    if (v !== DEFAULTS[k]) { q.set(k, typeof v === 'boolean' ? (v ? '1' : '0') : String(v)); }
  }
  const s = q.toString();
  history.replaceState(null, '', s ? `#${s}` : location.pathname + location.search);
}

/**
 * @brief Read parameters from the URL hash, ignoring unknown keys.
 */
function readHash() {
  const q = new URLSearchParams(location.hash.slice(1));
  for (const [k, v] of q) {
    if (!(k in DEFAULTS)) { continue; }
    if (typeof DEFAULTS[k] === 'boolean') { state.params[k] = v === '1'; continue; }
    const n = Number(v);
    if (Number.isFinite(n)) { state.params[k] = n; }
  }
  clampEdgeDist();
}

/* ------------------------------------------------------------------ */
/* 3D view                                                            */
/* ------------------------------------------------------------------ */

/**
 * @brief Create renderer, scene, camera, lights and plate.
 */
function initView() {
  const canvas = $('cv');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.localClippingEnabled = true;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 4 / 3, 1, 2000);
  camera.up.set(0, 0, 1);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8899a0, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 1.8);
  sun.position.set(-60, -90, 140);
  scene.add(sun);
  const grid = new THREE.GridHelper(200, 20, 0x9fb0bb, 0xc9d6dd);
  grid.rotation.x = Math.PI / 2;
  grid.material.transparent = true;
  grid.material.opacity = 0.5;
  scene.add(grid);
  const clip = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const material = new THREE.MeshStandardMaterial({ color: 0xf1ede4, roughness: 0.55, metalness: 0, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
  scene.add(mesh);
  state.view = { renderer, scene, camera, controls, mesh, material, clip, grid, framed: false };
  new ResizeObserver(resizeView).observe($('view'));
  resizeView();
  renderer.setAnimationLoop(() => { controls.update(); renderer.render(scene, camera); });
}

/**
 * @brief Match the renderer to the container size.
 */
function resizeView() {
  const v = state.view;
  const box = $('view').getBoundingClientRect();
  v.renderer.setSize(box.width, box.height, false);
  v.camera.aspect = box.width / Math.max(box.height, 1);
  v.camera.updateProjectionMatrix();
}

/**
 * @brief Point the camera at the part from a three-quarter view.
 */
function frameView() {
  const v = state.view;
  const d = state.dims;
  if (!d) { return; }
  const size = Math.max(d.R * 2, d.H);
  v.controls.target.set(0, 0, d.H * 0.35);
  v.camera.position.set(size * 1.2, -size * 1.5, size * 1.1);
  v.grid.scale.setScalar(Math.max(1, d.R / 50));
  v.controls.update();
}

/**
 * @brief Replace the preview geometry with a manifold mesh.
 */
function showMesh(mesh) {
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(mesh.vertProperties.length / mesh.numProp * 3);
  for (let i = 0, j = 0; i < mesh.vertProperties.length; i += mesh.numProp, j += 3) {
    pos[j] = mesh.vertProperties[i]; pos[j + 1] = mesh.vertProperties[i + 1]; pos[j + 2] = mesh.vertProperties[i + 2];
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(new THREE.BufferAttribute(mesh.triVerts, 1));
  const shaded = toCreasedNormals(g, 25 * Math.PI / 180);
  g.dispose();
  state.view.mesh.geometry.dispose();
  state.view.mesh.geometry = shaded;
  if (!state.view.framed) { frameView(); state.view.framed = true; }
}

/**
 * @brief Toggle the half-section view through the pipe axis.
 */
function toggleCut() {
  const btn = $('btnCut');
  const on = btn.getAttribute('aria-pressed') !== 'true';
  btn.setAttribute('aria-pressed', String(on));
  state.view.material.clippingPlanes = on ? [state.view.clip] : [];
  state.view.material.needsUpdate = true;
}

/* ------------------------------------------------------------------ */
/* Build                                                              */
/* ------------------------------------------------------------------ */

/**
 * @brief Debounce rebuilds while sliders move.
 */
function scheduleBuild() {
  $('busy').classList.add('on');
  clearTimeout(state.timer);
  state.timer = setTimeout(runBuild, DEBOUNCE_MS);
}

/**
 * @brief Copy a manifold mesh out of WASM memory.
 */
function copyMesh(m) {
  const mesh = m.getMesh();
  return {
    numProp: mesh.numProp,
    vertProperties: new Float32Array(mesh.vertProperties),
    triVerts: new Uint32Array(mesh.triVerts)
  };
}

/**
 * @brief Build the model, update preview, figures and messages.
 */
function runBuild() {
  if (!state.wasm) { return; }
  let res = null;
  try {
    res = buildRosetta(state.wasm, state.params);
    state.dims = res.dims;
    state.volume = res.manifold ? res.manifold.volume() : 0;
    state.mesh = res.manifold ? copyMesh(res.manifold) : null;
  } catch (err) {
    console.error(err);
    state.mesh = null;
    res = { errors: ['engine'], warnings: [] };
  } finally {
    cleanup();
  }
  if (state.mesh) { showMesh(state.mesh); }
  renderMessages(res.errors, res.warnings);
  renderKpis();
  setDownloads(Boolean(state.mesh) && res.errors.length === 0);
  $('busy').classList.remove('on');
}

/**
 * @brief Show errors and warnings in the current language.
 */
function renderMessages(errors, warnings) {
  const t = tx();
  const box = $('msgs');
  box.replaceChildren();
  for (const e of errors) { box.append(el('div', { class: 'msg err', text: t.errors[e] || e })); }
  for (const w of warnings) { box.append(el('div', { class: 'msg', text: t.warnings[w] || w })); }
  state.lastMsgs = { errors, warnings };
}

/**
 * @brief Key figures under the preview.
 */
function renderKpis() {
  const t = tx();
  const d = state.dims;
  const box = $('kpis');
  box.replaceChildren();
  if (!d) { return; }
  const items = [
    [`Ø ${fmt(d.rti * 2, 1)}`, t.kTop],
    [`Ø ${fmt(d.rp * 2, 1)}`, t.kLip],
    [`${fmt(d.e, 1)} mm`, t.kOff],
    [`${fmt(d.R * 2, 0)} × ${fmt(d.H, 1)}`, t.kSize]
  ];
  if (state.mesh) { items.push([`${fmt(state.volume / 1000 * PETG_DENSITY, 1)} g`, t.kMass]); }
  for (const [v, l] of items) { box.append(el('div', { class: 'kpi' }, el('b', { text: v }), el('span', { text: l }))); }
}

/**
 * @brief Enable or disable the download buttons.
 */
function setDownloads(ok) {
  $('dlStl').disabled = !ok;
  $('dl3mf').disabled = !ok;
}

/* ------------------------------------------------------------------ */
/* Downloads and sharing                                              */
/* ------------------------------------------------------------------ */

/**
 * @brief File name stem from the main dimensions.
 */
function fileStem() {
  const p = state.params;
  const n = (v) => String(+Number(v).toFixed(1)).replace('.', 'p');
  return `Rosetta_D${n(p.pipeD)}_B${n(p.baseD)}_H${n(p.height)}`;
}

/**
 * @brief Trigger a browser download.
 */
function saveBlob(blob, name) {
  const a = el('a', { href: URL.createObjectURL(blob), download: name });
  document.body.append(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

/**
 * @brief Copy the current configuration link.
 */
async function shareLink() {
  const btn = $('share');
  try {
    await navigator.clipboard.writeText(location.href);
    btn.textContent = tx().copied;
    setTimeout(() => { btn.textContent = tx().share; }, 1500);
  } catch (err) {
    window.prompt(tx().share, location.href);
  }
}

/* ------------------------------------------------------------------ */
/* Language                                                           */
/* ------------------------------------------------------------------ */

/**
 * @brief Pick the starting language: saved choice, then browser language.
 */
function initialLang() {
  try {
    const saved = localStorage.getItem('acwing-lang');
    if (saved === 'en' || saved === 'it') { return saved; }
  } catch (err) { /* storage unavailable */ }
  return (navigator.language || '').toLowerCase().startsWith('it') ? 'it' : 'en';
}

/**
 * @brief Apply a language to the whole page.
 */
function setLang(lang) {
  state.lang = lang;
  try { localStorage.setItem('acwing-lang', lang); } catch (err) { /* ignore */ }
  document.documentElement.lang = lang;
  const t = tx();
  document.querySelectorAll('[data-i]').forEach((n) => {
    const v = t[n.dataset.i];
    if (typeof v === 'string') { n.textContent = v; }
  });
  document.querySelectorAll('[data-lang]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  });
  document.title = `${t.title} · ACwing`;
  labelForm();
  if (state.lastMsgs) { renderMessages(state.lastMsgs.errors, state.lastMsgs.warnings); }
  renderKpis();
}

/* ------------------------------------------------------------------ */
/* Start                                                              */
/* ------------------------------------------------------------------ */

/**
 * @brief Wire buttons and start the engine.
 */
async function main() {
  buildForm();
  readHash();
  syncForm(null);
  setLang(initialLang());
  setDownloads(false);
  initView();
  document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));
  $('btnCut').addEventListener('click', toggleCut);
  $('btnFit').addEventListener('click', frameView);
  $('share').addEventListener('click', shareLink);
  $('reset').addEventListener('click', () => {
    state.params = { ...DEFAULTS }; syncForm(null); writeHash(); state.view.framed = false; scheduleBuild();
  });
  $('dlStl').addEventListener('click', () => {
    if (state.mesh) { saveBlob(new Blob([meshToStl(state.mesh, `ACwing ${fileStem()}`)], { type: 'model/stl' }), `${fileStem()}.stl`); }
  });
  $('dl3mf').addEventListener('click', () => {
    if (state.mesh) { saveBlob(meshTo3mf(state.mesh, fileStem()), `${fileStem()}.3mf`); }
  });
  $('busy').classList.add('on');
  try {
    state.wasm = await Module();
    state.wasm.setup();
    installGc(state.wasm);
  } catch (err) {
    console.error(err);
    renderMessages(['engine'], []);
    $('busy').classList.remove('on');
    return;
  }
  runBuild();
}

main();
