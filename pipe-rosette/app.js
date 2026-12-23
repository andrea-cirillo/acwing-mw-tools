/**
 * @file app.js
 * @brief Pipe Rosette Generator UI: parameter sheet, 3D preview, downloads, EN/IT.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import Module from './vendor/manifold.js';
import { DEFAULTS, buildRosette, edgeDistRange } from './rosette.js';
import { meshToStl, meshTo3mf } from './export.js';
import { installGc, cleanup } from './gc.js';

const PETG_DENSITY = 1.27;   /* g/cm3 */
const DEBOUNCE_MS = 180;
const PLATE_MM = 256;        /* Bambu Lab A1 plate */
const OPEN_GROUPS = ['gPipe', 'gSize'];

/* ------------------------------------------------------------------ */
/* Text                                                               */
/* ------------------------------------------------------------------ */

const TEXT = {
  en: {
    title: 'Pipe Rosette Generator', navRosette: 'Pipe Rosette Generator', busy: 'Updating…', pipe: 'Pipe', cut: 'Cut view',
    preview: 'Preview', canvas: '3D preview of the rosette', params: 'Measurements', fit: 'Reset view',
    intro: 'A split rosette (escutcheon) that covers the rough hole around a heating pipe, fitted without disconnecting anything. Set your pipe and base, check it in 3D, download the file.',
    hint: 'Drag to turn, scroll or pinch to zoom. Turn the slit towards the skirting board or corner, where it stays hidden.',
    dlStl: 'Download STL', dl3mf: 'Download 3MF', share: 'Copy a link to this rosette', copied: 'Link copied',
    reset: 'Back to the original 16 mm model',
    gPipe: 'Pipe', gSize: 'Size and position', gShape: 'Shape', gLip: 'Petals', gLock: 'Slit and locks', gOut: 'Mesh quality',
    pipeD: ['Pipe diameter', 'Measure the pipe right where it leaves the wall.'],
    fitClear: ['Clearance around the pipe', 'Added to the pipe diameter. 0.8 mm slides easily; less grips tighter.'],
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
    kTop: 'top opening', kLip: 'between petals', kOff: 'pipe offset', kMass: 'PETG, approx.', kSize: 'base × height',
    errors: {
      baseTooSmall: 'The base is too small for this pipe: make the base larger or the pipe smaller.',
      tooShort: 'The height is too low compared with the base rim.',
      edgeTooLarge: 'The opening cannot be farther from the edge than when centred.',
      edgeTooSmall: 'The opening is too close to the base edge: the shell would get too steep.',
      baseAngleRange: 'Slope at the base: use 15° to 45°.',
      topAngleRange: 'Slope at the top: use 55° to 88°.',
      anglesClose: 'The top slope must be at least 15° steeper than the base slope.',
      lipNoRoom: 'The petals cannot join the shell: make the rosette taller or the petals shorter.',
      noGl: 'Your browser has 3D graphics (WebGL) switched off, so there is no preview. Downloads still work.',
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
    title: 'Generatore di rosette copritubo', navRosette: 'Rosette copritubo', busy: 'Aggiorno…', pipe: 'Tubo', cut: 'Sezione',
    preview: 'Anteprima', canvas: 'Anteprima 3D della rosetta', params: 'Misure', fit: 'Vista iniziale',
    intro: 'Una rosetta apribile che copre il foro irregolare intorno al tubo del termosifone e si monta senza smontare nulla. Imposta le misure di tubo e base, controllala in 3D e scarica il file.',
    hint: 'Trascina per ruotare, rotella o due dita per lo zoom. Gira il taglio verso il battiscopa o l\'angolo, dove resta nascosto.',
    dlStl: 'Scarica STL', dl3mf: 'Scarica 3MF', share: 'Copia il link a questa rosetta', copied: 'Link copiato',
    reset: 'Torna al modello originale da 16 mm',
    gPipe: 'Tubo', gSize: 'Misure e posizione', gShape: 'Forma', gLip: 'Petali', gLock: 'Taglio e chiusure', gOut: 'Qualità della mesh',
    pipeD: ['Diametro del tubo', 'Misura il tubo nel punto in cui esce dal muro.'],
    fitClear: ['Gioco intorno al tubo', 'Si somma al diametro del tubo. Con 0,8 mm scorre bene; con meno stringe di più.'],
    baseD: ['Diametro della base', 'Abbastanza grande da coprire il foro nel muro.'],
    height: ['Altezza', 'Dal muro alla cima del collare.'],
    edgeDist: ['Distanza tra bocca e bordo', 'Sul lato del taglio. Riducila per spostare il tubo verso il bordo, se esce vicino al battiscopa o a un angolo.'],
    centre: 'Centra il foro',
    wall: ['Spessore della parete', 'In PETG, 1 mm si apre senza creparsi.'],
    skirtH: ['Altezza del bordo', 'Bordo verticale contro il muro; ospita anche il gancio.'],
    baseAngle: ['Pendenza alla base', 'Più bassa: rosetta più piatta vicino al muro.'],
    topAngle: ['Pendenza in cima', 'Più alta: collare più slanciato.'],
    petals: ['Petali', 'Linguette flessibili che centrano il tubo. 0 = collare liscio.'],
    petalH: ['Altezza dei petali', ''], petalT: ['Spessore dei petali', ''],
    slitW: ['Larghezza del taglio', ''], lockClear: ['Gioco delle chiusure', 'Spazio intorno a gancio e coda di rondine. Aumentalo se in stampa si saldano.'],
    hook: ['Gancio a scatto nella base', 'Tiene chiusa la base.'],
    dovetail: ['Incastro a coda di rondine vicino alla bocca', 'Impedisce al collare di allargarsi.'],
    q: ['Bozza', 'Normale', 'Fine'],
    kTop: 'bocca', kLip: 'tra i petali', kOff: 'spostamento tubo', kMass: 'PETG, circa', kSize: 'base × altezza',
    errors: {
      baseTooSmall: 'La base è troppo piccola per questo tubo: allarga la base o riduci il tubo.',
      tooShort: "L'altezza è troppo bassa rispetto al bordo della base.",
      edgeTooLarge: 'La bocca non può stare più lontana dal bordo che da centrata.',
      edgeTooSmall: 'La bocca è troppo vicina al bordo: il guscio diventerebbe troppo ripido.',
      baseAngleRange: 'Pendenza alla base: usa da 15° a 45°.',
      topAngleRange: 'Pendenza in cima: usa da 55° a 88°.',
      anglesClose: 'La pendenza in cima deve superare di almeno 15° quella alla base.',
      lipNoRoom: 'I petali non si collegano al guscio: alza la rosetta o accorcia i petali.',
      noGl: 'Il browser ha la grafica 3D (WebGL) disattivata: niente anteprima, ma i download funzionano.',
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
    fit2: 'Vicino alla bocca sovrapponi leggermente i lembi e premi la linguetta a coda di rondine nella sede: entra con uno scatto.',
    fit3: 'Chiudi la base: il gancio scatta dietro il dentino.',
    fit4: 'Fai scorrere la rosetta fino al muro.',
    fit5: 'Per toglierla, spingi il gancio verso il centro con un cacciavite piatto sottile, dalla base, sul lato del taglio.',
    pr1: 'PETG: resistente e flessibile. Il PLA è fragile e può creparsi quando la apri.',
    pr2: 'Stampa appoggiata sulla base. Supporti ad albero solo dal piatto, sotto la curva interna.',
    pr3: 'Aggiungi un piccolo blocca-supporti sopra il gancio (alla base, sul lato del taglio).',
    pr4: "Controlla l'anteprima dello slicer: il taglio e i giochi intorno a gancio e coda di rondine devono restare aperti.",
    foot: 'Tutto gira nel tuo browser: nessun dato viene inviato. Modello e generatore © 2026 Andrea Cirillo (ACwing).',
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
  const onInput = (src) => {
    if (src.value === '') { syncForm(null); return; }
    const v = Math.min(Math.max(Number(src.value), Number(src.min)), Number(src.max));
    setParam(f.k, v, src === rng ? src : null);
  };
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
    const changed = g.fields.some((f) => state.params[f.k] !== DEFAULTS[f.k]);
    const box = el('div', { class: 'in' });
    for (const f of g.fields) {
      if (f.bool) { box.append(boolRow(f)); } else if (f.seg) { box.append(segRow(f)); } else { box.append(numberRow(f)); }
    }
    const group = el('details', { class: 'group' }, el('summary', { 'data-g': g.id }), box);
    group.open = OPEN_GROUPS.includes(g.id) || changed;
    form.append(group);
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
      rng.style.setProperty('--p', `${100 * (v - rng.min) / Math.max(rng.max - rng.min, 1e-6)}%`);
    }
  }
}

/**
 * @brief Apply translated labels to the sheet.
 */
function labelForm() {
  const t = tx();
  document.querySelectorAll('summary[data-g]').forEach((l) => { l.textContent = t[l.dataset.g]; });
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
 * @brief Speckled texture of a textured PEI plate with a 10 mm grid.
 */
function plateTexture() {
  const px = 1024;
  const c = document.createElement('canvas');
  c.width = px; c.height = px;
  const g = c.getContext('2d');
  g.fillStyle = '#3a4146';
  g.fillRect(0, 0, px, px);
  for (let i = 0; i < 26000; i++) {
    g.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.14)';
    g.fillRect(Math.random() * px, Math.random() * px, 1.6, 1.6);
  }
  const mm = px / PLATE_MM;
  for (let k = 8; k <= PLATE_MM - 8; k += 10) {
    g.fillStyle = 'rgba(255,255,255,.10)';
    g.fillRect(k * mm, 0, 1.5, px);
    g.fillRect(0, k * mm, px, 1.5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * @brief Add lights and the print plate to a scene.
 */
function addPlateAndLights(scene) {
  scene.add(new THREE.HemisphereLight(0xffffff, 0x6d777d, 1.5));
  const sun = new THREE.DirectionalLight(0xffffff, 2.3);
  sun.position.set(-90, -110, 190);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -130, right: 130, top: 130, bottom: -130, near: 10, far: 500 });
  sun.shadow.radius = 5;
  sun.shadow.normalBias = 0.4;
  scene.add(sun);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(PLATE_MM, PLATE_MM),
    new THREE.MeshStandardMaterial({ map: plateTexture(), roughness: 0.95 }));
  plate.position.z = -0.05;
  plate.receiveShadow = true;
  scene.add(plate);
}

/**
 * @brief Create renderer, scene, camera, plate, pipe and dimension lines.
 */
function initView() {
  const canvas = $('cv');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.localClippingEnabled = true;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 4 / 3, 1, 2000);
  camera.up.set(0, 0, 1);
  const controls = new OrbitControls(camera, canvas);
  controls.maxPolarAngle = Math.PI * 0.495;
  controls.minDistance = 40;
  controls.maxDistance = 700;
  addPlateAndLights(scene);
  const clip = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const material = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.6, metalness: 0, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  const pipe = new THREE.Mesh(new THREE.BufferGeometry(),
    new THREE.MeshStandardMaterial({ color: 0xe3a274, roughness: 0.42, metalness: 0.12 }));
  pipe.castShadow = true;
  const lines = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xf2f5f6 }));
  scene.add(mesh, pipe, lines);
  const labels = ['base', 'height', 'pipe'].map((k) => {
    const node = el('span', { class: 'dim', 'data-dim': k });
    $('dimLabels').append(node);
    return { node, at: new THREE.Vector3() };
  });
  state.view = { renderer, scene, camera, controls, mesh, material, clip, pipe, lines, labels, framed: false, queued: false };
  controls.addEventListener('change', requestRender);
  new ResizeObserver(resizeView).observe($('view'));
  resizeView();
}

/**
 * @brief Draw one frame soon; nothing runs while the view is still.
 */
function requestRender() {
  const v = state.view;
  if (!v || v.queued) { return; }
  v.queued = true;
  requestAnimationFrame(() => {
    v.queued = false;
    v.renderer.render(v.scene, v.camera);
    placeLabels();
  });
}

/**
 * @brief Move the dimension labels to their projected positions.
 */
function placeLabels() {
  const v = state.view;
  const w = v.width;
  const h = v.height;
  const p = new THREE.Vector3();
  for (const { node, at } of v.labels) {
    p.copy(at).project(v.camera);
    const visible = !node.hidden && p.z < 1;
    node.style.visibility = visible ? 'visible' : 'hidden';
    node.style.transform = `translate(${((p.x + 1) / 2 * w).toFixed(1)}px,${((1 - p.y) / 2 * h).toFixed(1)}px) translate(-50%,-50%)`;
  }
}

/**
 * @brief Match the renderer to the container size.
 */
function resizeView() {
  const v = state.view;
  const box = $('view').getBoundingClientRect();
  v.width = box.width;
  v.height = Math.max(box.height, 1);
  v.renderer.setSize(v.width, v.height, false);
  v.camera.aspect = v.width / v.height;
  /* Keep the part centred in the area above the figures strip. */
  const strip = $('strip').offsetHeight;
  v.camera.setViewOffset(v.width, v.height, 0, strip / 2, v.width, v.height);
  v.camera.updateProjectionMatrix();
  requestRender();
}

/**
 * @brief Point the camera at the part from a three-quarter view.
 */
function frameView() {
  const v = state.view;
  const d = state.dims;
  if (!v || !d) { return; }
  const size = Math.max(d.R * 2, d.H * 1.6) * Math.max(1, 1.25 / v.camera.aspect);
  v.controls.target.set(0, 0, d.H * 0.7);
  v.camera.position.set(size * 1.2, -size * 2.3, d.H * 0.6 + size * 1.45);
  v.controls.update();
  requestRender();
}

/**
 * @brief Redraw the pipe and the three dimension lines (base, height, pipe).
 */
function updateDims() {
  const v = state.view;
  const d = state.dims;
  if (!v || !d) { return; }
  /* No valid part: fade the last one and hide its dimensions. */
  const valid = Boolean(state.mesh);
  const pipeOn = valid && $('btnPipe').getAttribute('aria-pressed') === 'true';
  v.material.transparent = !valid;
  v.material.opacity = valid ? 1 : 0.25;
  v.material.needsUpdate = true;
  v.lines.visible = valid;
  v.pipe.visible = pipeOn;
  for (const l of v.labels) { l.node.hidden = !valid; }
  if (!valid) { requestRender(); return; }
  const rPipe = state.params.pipeD / 2;
  const top = d.H + Math.max(22, d.H * 0.9);
  v.pipe.geometry.dispose();
  v.pipe.geometry = new THREE.CylinderGeometry(rPipe, rPipe, top, 72).rotateX(Math.PI / 2).translate(d.e, 0, top / 2);
  const k = Math.max(d.R / 30, 1);   /* keep offsets readable on large parts */
  const off = 7 * k;
  const yb = -d.R - off;
  const xh = -d.R - off;
  const tick = 2 * k;
  const seg = [
    [-d.R, 0, 0.1, -d.R, yb - tick, 0.1], [d.R, 0, 0.1, d.R, yb - tick, 0.1], [-d.R, yb, 0.1, d.R, yb, 0.1],
    [xh, 0, 0, xh, 0, d.H], [xh - tick, 0, d.H, d.e - d.Rt, 0, d.H], [xh - tick, 0, 0.1, -d.R, 0, 0.1]
  ];
  const zp = top + 4 * k;
  if (v.pipe.visible) { seg.push([d.e - rPipe, 0, zp, d.e + rPipe, 0, zp], [d.e - rPipe, 0, zp - tick, d.e - rPipe, 0, zp + tick], [d.e + rPipe, 0, zp - tick, d.e + rPipe, 0, zp + tick]); }
  v.lines.geometry.dispose();
  v.lines.geometry = new THREE.BufferGeometry();
  v.lines.geometry.setAttribute('position', new THREE.Float32BufferAttribute(seg.flat(), 3));
  const [base, height, pipe] = v.labels;
  base.at.set(0, yb, 0);
  height.at.set(xh, 0, d.H / 2);
  pipe.at.set(d.e, 0, zp + 6 * k);
  base.node.textContent = `Ø ${fmt(d.R * 2, 1)}`;
  height.node.textContent = fmt(d.H, 1);
  pipe.node.textContent = `Ø ${fmt(state.params.pipeD, 1)}`;
  pipe.node.hidden = !pipeOn;
  requestRender();
}

/**
 * @brief Show or hide the pipe.
 */
function togglePipe() {
  const btn = $('btnPipe');
  const on = btn.getAttribute('aria-pressed') !== 'true';
  btn.setAttribute('aria-pressed', String(on));
  updateDims();
}

/**
 * @brief Replace the preview geometry with a manifold mesh.
 */
function showMesh(mesh) {
  if (!state.view) { return; }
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
  requestRender();
}

/**
 * @brief Toggle the half-section view through the pipe axis.
 */
function toggleCut() {
  const btn = $('btnCut');
  const on = btn.getAttribute('aria-pressed') !== 'true';
  btn.setAttribute('aria-pressed', String(on));
  if (!state.view) { return; }
  for (const m of [state.view.material, state.view.pipe.material]) { m.clippingPlanes = on ? [state.view.clip] : []; m.needsUpdate = true; }
  requestRender();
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
    res = buildRosette(state.wasm, state.params);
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
  renderMessages(res.errors, state.noGl ? ['noGl', ...res.warnings] : res.warnings);
  renderKpis();
  updateDims();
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
  for (const w of warnings) { box.append(el('div', { class: 'msg', text: t.warnings[w] || t.errors[w] || w })); }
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
  for (const [v, l] of items) { box.append(el('div', {}, el('dt', { text: l }), el('dd', { text: v }))); }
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
  return `Pipe_Rosette_D${n(p.pipeD)}_B${n(p.baseD)}_H${n(p.height)}`;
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
  document.querySelectorAll('[data-ia]').forEach((n) => { n.setAttribute('aria-label', t[n.dataset.ia]); });
  document.title = `${t.title} | ACwing`;
  labelForm();
  if (state.lastMsgs) { renderMessages(state.lastMsgs.errors, state.lastMsgs.warnings); }
  renderKpis();
  updateDims();
}

/* ------------------------------------------------------------------ */
/* Start                                                              */
/* ------------------------------------------------------------------ */

/**
 * @brief Wire buttons and start the engine.
 */
async function main() {
  readHash();
  buildForm();
  syncForm(null);
  setLang(initialLang());
  setDownloads(false);
  try { initView(); } catch (err) { console.error(err); state.noGl = true; }
  document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));
  $('btnPipe').addEventListener('click', togglePipe);
  $('btnCut').addEventListener('click', toggleCut);
  $('btnFit').addEventListener('click', frameView);
  $('share').addEventListener('click', shareLink);
  $('reset').addEventListener('click', () => {
    state.params = { ...DEFAULTS }; syncForm(null); writeHash(); if (state.view) { state.view.framed = false; } scheduleBuild();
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
