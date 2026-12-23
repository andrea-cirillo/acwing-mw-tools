# Pipe Rosette Generator

**Open the tool:** https://andrea-cirillo.github.io/acwing-mw-tools/pipe-rosette/

Browser generator for the ACwing split pipe rosette (MakerWorld model
"Rosetta copritubo 16 mm", in English "Pipe rosette 16 mm").
People set the pipe diameter, base, height, hole offset, petal lip and locks,
see the part in 3D and download a watertight STL or 3MF. English and Italian.
Nothing is uploaded: the CAD kernel runs in the browser as WebAssembly.

The default parameters reproduce the published 16 mm model (volume within
1.3 %, profile within 0.05 mm of the original STL).

## Parameters

| Group | Parameter | Default | Notes |
|---|---|---|---|
| Pipe | `pipeD` | 16.0 mm | pipe outer diameter |
| | `fitClear` | 0.8 mm | diametral clearance; petal lip Ø = pipe + clearance |
| Size | `baseD` | 60 mm | |
| | `height` | 20 mm | |
| | `edgeDist` | 17.8 mm | top opening edge to base edge, slit side; range follows the other values |
| Shape | `wall` | 1.0 mm | normal to the surface |
| | `skirtH` | 2.0 mm | vertical base rim, houses the snap hook |
| | `baseAngle` / `topAngle` | 30.5° / 69.5° | Bézier profile end angles (15–45°, 55–88°, top ≥ base + 15°) |
| Lip | `petals` | 12 | 0 = plain collar |
| | `petalH` / `petalT` | 1.2 / 0.7 mm | |
| Locks | `slitW` | 0.5 mm | |
| | `hook`, `dovetail` | on | |
| | `lockClear` | 0.3 mm | gap around hook and dovetail |
| Output | `quality` | 1 | 0 draft (96 seg), 1 normal (180), 2 fine (300) |

Non-default values are kept in the URL hash, so a configuration can be shared
as a link (`#pipeD=22&baseD=70`).

## How the part is built

1. **Profile**: cubic Bézier from the rim top `(R, skirtH)` to the top
   `(Rt, H)`; `Rt` follows from pipe, clearance, petal ring and wall.
2. **Shell**: the region under the profile is offset inwards by the wall
   thickness and revolved (manifold-3d `CrossSection` → `revolve`).
3. **Hole offset**: the shell is sheared along X by `e · s(z)`,
   `s = (R − r(z)) / (R − Rt)`, so the base stays centred and the top is
   coaxial with the pipe.
4. **Petal lip**: ledge + petal ring revolved around the pipe axis, trimmed to
   the shell mid-surface and merged; 12 radial slots. The ledge underside is
   42° (flatter only when the shell is too shallow to meet it).
5. **Slit and dovetail**: one kerf solid (straight band plus the offset outline
   of a round-head tab) is subtracted.
6. **Snap hook**: clearance pocket, then cantilever arm with barb (−Y flap),
   catch block (+Y flap), all trimmed together at z = 0.
7. Fragments under 0.5 mm³ are dropped; the result is a single closed solid.

## Files

| File | Role |
|---|---|
| `index.html`, `style.css` | page layout and styles (shared part in `../assets/acwing.css`) |
| `app.js` | parameter sheet, 3D preview (three.js), downloads, EN/IT text |
| `rosette.js` | geometry only, no DOM: `buildRosette(wasm, params)`; also runs in Node |
| `export.js` | binary STL and 3MF writer (stored zip, no dependencies) |
| `gc.js` | frees manifold WASM objects after each rebuild |
| `vendor/` | pinned copies of three.js r170 (MIT) and manifold-3d 3.5.5 (Apache-2.0), see the licence files |

Libraries are vendored on purpose: the page works without third-party CDNs
and keeps working if they change.

## Regression check (Node)

```
npm i manifold-3d@3.5.5
node -e "import('manifold-3d').then(async ({default:M})=>{const w=await M();w.setup();
const {buildRosette}=await import('./pipe-rosette/rosette.js');
const r=buildRosette(w,{});console.log(r.manifold.status(),r.manifold.volume().toFixed(0),r.errors);})"
```

Expected: `NoError 3700 []` (original STL: 3654 mm³).

## Licence

Model and generator code © 2026 Andrea Cirillo (ACwing), all rights reserved.
Vendored libraries keep their own licences.
