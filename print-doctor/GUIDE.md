# Print Doctor — Diagnostic Calibration Plate (v1 + Mini) + Symptom → Fix Guide

**One plate, eleven labelled zones, and for every defect: the likely cause, the exact Bambu Studio setting to change, which direction, by how much, and what *not* to touch.**

Most all-in-one tests tell you *that* something is wrong. This one is built to tell you *what to change next* — and in which order, because calibration settings depend on each other. Fixing stringing with retraction while your filament is wet, or fixing hole sizes with X-Y compensation before your flow ratio is right, just moves the problem somewhere else.

Every zone carries a raised letter (A–K) and its values (angles, spans, diameters, clearances, thicknesses), all raised on the base and at least 4 mm tall — smaller text has strokes thinner than one 0.4 mm line and doesn't print. The parts you measure (E, J, K) also carry their nominal size. You read results directly off the part with a caliper — no guessing which bump was which.

> **Heights in this guide are measured from the top of the base**, not from the build plate: that's where a caliper depth rod naturally sits.

---

## What's on the plate

| Zone | Feature | Nominal values | Main question it answers |
|---|---|---|---|
| **A** | Base plate 127 × 96 × 1.2 mm + raised title | sharp edges and corners | First layer, elephant foot, warping, fine detail |
| **B** | Overhang fan | 30 / 40 / 50 / 60 / 70 / 80° **from vertical** | How far can you overhang without supports? |
| **C** | Bridges | 10 / 20 / 30 / 40 mm spans, 8 mm clearance | Bridge sag and strand quality |
| **D** | Stringing towers | Ø5 mm, 10 mm and 20 mm travels | Retraction / temperature / moisture |
| **E** | Dimensional block | 41.00 × 16.00 × 10.00 mm; vertical holes Ø3/4/5/6/8 | XY accuracy, hole shrinkage, top surface |
| **F** | Horizontal holes | Ø4 / 6 / 8 mm | Circular overhangs (top of hole) |
| **G** | Print-in-place pins | Ø5 pins, radial clearance .10 / .15 / .20 / .25 / .30 mm | Real-world fit tolerance |
| **H** | Thin walls | 0.4 / 0.6 / 0.8 / 1.0 / 1.2 mm | Wall generator, minimum printable feature |
| **I** | Spire | Ø8 → Ø0.4 mm, 40 mm tall | Cooling and minimum layer time |
| **J** | Square tower + engraved X/Y | 14 × 14 × 24 mm | Corners (pressure advance), ringing, Z banding |
| **K** | Cylinder | Ø14 × 24 mm | Seam, surface artefacts, Z wobble |

### Two sizes: v1 (full) and Mini

Same zones, same letters, same guide. Pick **Mini** for routine checks (new spool, after maintenance) and **v1** when you need the full range or want to compare with real parts.

| | v1 | Mini |
|---|---|---|
| Footprint / height | 127 × 96 × 41 mm | 88 × 64 × 27 mm |
| Material (solid model volume) | 44.8 cm³ | 14.0 cm³ — about **one third** |
| A base | 1.2 mm | 0.6 mm |
| B overhang reach | 8 mm | 5 mm |
| C bridges | 10 / 20 / 30 / 40 mm | 10 / 20 / 30 mm |
| D tower gaps | 10 / 20 mm | 7 / 12 mm |
| E block / holes | 41 × 16 × 10 mm · Ø3–8 | 30 × 12 × 8 mm · Ø3–6 |
| F horizontal holes | Ø4 / 6 / 8 | Ø4 / 6 |
| G pins | Ø5 | Ø4 |
| H thin walls | 0.4–1.2 mm | 0.4–1.0 mm |
| I spire (part printed alone) | 40 mm (top 14 mm) | 26 mm (top 11 mm) |
| J tower / K cylinder | 14 mm / Ø14, 24 mm tall | 10 mm / Ø10, 15 mm tall |

**What the Mini trades away**
- **Stricter on cooling.** Smaller layers print faster, so overhangs (B), the spire (I) and the corner/seam surfaces (J, K) get less time to cool. Expect results roughly one step worse than on v1 or on larger real parts — a Mini that passes is a safe Mini.
- **Thinner base.** A 0.6 mm base curls up more easily, so it shows warping earlier. Don't compare warping between the two sizes.
- **Smaller pins and holes.** Ø4 pins feel slightly tighter than Ø5 at the same clearance, and there is no 8 mm hole or 40 mm bridge.
- Measure dimensions (E) against the Mini values above, not the v1 ones.
- **Mini labels use shorthand** to fit: B in tens of degrees (3 = 30°), C in centimetres (1 = 10 mm), G in hundredths of mm (10 = 0.10), H in tenths of mm (4 = 0.4). v1 uses G and H the same way.

Angles in zone B are measured from vertical (0° = vertical wall). Bambu Studio's support *threshold angle* is measured from horizontal, so label 50 ≈ threshold 40°.

---

## How to use it (read this first)

1. **Print with the profile you actually want to evaluate.** The included preset only changes what the test needs (no supports, no brim, aligned seam, Arachne walls, no ironing). Everything else is inherited from your normal Bambu profile.
2. **Read the zones in the order below**, not alphabetically. Stop at the first zone that fails, fix it, reprint. Later zones are only meaningful once earlier ones pass.
3. **Change one setting at a time**, and write down what you changed. Two changes at once means you won't know which one worked.
4. **Use the dedicated calibration for the fine-tuning.** This plate is a *diagnostic*: it tells you which knob is wrong. Bambu Studio's *Calibration* menu (Temperature, Flow rate, Pressure advance, Retraction, Max volumetric speed) is the right tool to find the exact value. Then reprint this plate to confirm nothing else broke.

### Calibration order (dependency chain)

| Step | Check | Zones | Why this comes first |
|---|---|---|---|
| 0 | **Prerequisites**: dry filament, clean plate, correct plate type selected, nozzle clean, printer calibration done | — | Wet filament and dirty plates mimic almost every other defect |
| 1 | **First layer & adhesion** | A | Everything sits on it |
| 2 | **Temperature** | D, B, I, A | Affects flow, stringing, overhangs and layer bonding |
| 3 | **Flow ratio** | E (top), A (top), H | Dimensions and pressure advance are wrong if flow is wrong |
| 4 | **Pressure advance** | J corners, K seam | Needs correct flow first |
| 5 | **Retraction** | D | Only after temperature and moisture are ruled out |
| 6 | **Cooling, overhangs, bridges** | B, C, F, I | Depend on temperature and speed |
| 7 | **Dimensions & tolerances** | E, G, H | Only meaningful with correct flow |
| 8 | **Cosmetics**: ringing, seam, VFA, Z banding | J, K | Last, they don't affect function |

> **Finding a setting:** Bambu Studio names are given in *italics*. The fastest way to reach any of them is the search (magnifier) icon at the top of the Process / Filament / Printer settings panel. Menus move between Studio versions; names rarely do.

---

## Print Doctor Tuner (free web tool)

Don't want to do the maths? Open **Print Doctor Tuner**: https://andrea-cirillo.github.io/print-doctor/

1. Choose v1 or Mini and your material, and load the process preset (.json) or the project (.3mf) you printed with.
2. Type your caliper readings and tick what you see, zone by zone.
3. You get at most two changes for the next round, each with the exact place in Bambu Studio, plus a preset JSON you can import (*File → Import → Import Configs*).

It runs entirely in your browser: nothing is uploaded, no account. English and Italian.

## Zone-by-zone diagnosis

### A — Base plate: first layer, elephant foot, warping, fine text

**Good result:** smooth, uniform bottom without gaps between lines or ridges; sharp bottom edge; all four corners flat on the table; the raised title and labels are legible.

| Symptom | Likely cause | Fix | Don't |
|---|---|---|---|
| Visible gaps between first-layer lines, rough bottom | Nozzle too high, or plate not detected/levelled | Clean plate (dish soap + water, no fingers); make sure the selected plate type matches the plate; let the printer run *Bed leveling* before the print | Don't raise flow ratio to fill gaps — you'd over-extrude everything else |
| Ridges / "wavy" bottom, transparent first layer | Nozzle too low / first layer over-squished | Check plate type and plate cleanliness first; on Bambu printers Z is auto-calibrated, so a consistently over-squished first layer often means a dirty nozzle tip or wrong plate | — |
| Bottom edge bulges outward (elephant foot) | First layers squished + hot bed | Increase *Elephant foot compensation* in 0.05 mm steps (typical 0.1–0.2); lower *Bed temperature* for initial layer by 5 °C | Don't fix with negative *X-Y contour compensation*: that shrinks the whole part |
| Corners lift (warping) | Poor adhesion, drafts, cold bed, or material shrinkage | Clean plate; raise bed temp 5 °C (within the filament's range); close the room/doors (A1 is open-frame); enable *Brim type* = Outer brim or mouse ears for real parts | Don't keep increasing bed temperature beyond the filament spec — PLA softens and elephant foot gets worse |
| Engraved title blurred/filled | Over-extrusion or too much heat on small features | Check flow ratio (Step 3); lower nozzle temp 5 °C | — |

### B — Overhang fan

Each wedge is separated from its neighbours by a slot and hangs from the back post only, so it is a true free overhang (adjacent wedges would prop each other up and flatter the result).

**Good result:** clean underside up to at least the **50** wedge with PLA; slight roughness at 60; 70–80 are *expected* to curl or droop — they show your limit, not a failure.

| Symptom | Likely cause | Fix | Don't |
|---|---|---|---|
| Edges curl upward, nozzle scrapes | Insufficient cooling | Filament: *Fan max speed* 100 %; enable *Force cooling for overhang and bridge*; overhang/bridge fan speed 100 % | — |
| Underside droopy and stringy | Too hot / too fast on overhangs | Lower nozzle temp 5 °C; Process → Speed: enable *Slow down for overhang* and lower the overhang speeds for the 25–50 % / 50–75 % ranges | Don't lower the overall outer wall speed just for overhangs |
| Failure already at 40–50 | Combination of the above, or layer height too high | Try 0.16 mm layer height for overhang-heavy parts; check *Detect overhang wall* is enabled | — |

### C — Bridges

**Good result:** 10 and 20 mm flat and tight; 30 mm acceptable sag (< 0.5 mm); 40 mm may sag but strands must stay continuous.

| Symptom | Likely cause | Fix | Don't |
|---|---|---|---|
| Strands sag, look loose | Too much material or not enough cooling | *Bridge flow* down in 0.05 steps (0.85–0.95); bridge fan 100 %; lower *Bridge* speed | Don't go below ~0.8 bridge flow: strands start breaking |
| Strands break / gaps | Too little material or too cold/fast | *Bridge flow* up 0.05; try enabling *Thick bridges* | — |
| Bridge OK but first layer above it is rough | Normal on long spans | Add one more *Top shell layers* on real parts | — |

### D — Stringing towers

**Good result:** no strings, or a few very thin hairs that wipe off with a finger. Compare the 10 mm gap (short travel) with the 20 mm gap (long travel).

**Check in this order:**
1. **Moisture first.** Stringing + small bubbles/popping or a rough, matte surface = wet filament. Dry it (PLA ~50 °C / 8 h, PETG ~65 °C / 8 h). No retraction setting fixes wet filament.
2. **Temperature:** lower *Nozzle temperature* 5 °C at a time (run *Calibration → Temperature* to find the band).
3. **Retraction:** *Retraction length* +0.2 mm steps (direct drive: stay ≤ ~2 mm); *Retraction speed* up moderately; enable *Wipe while retracting*.

| Symptom | Likely cause | Fix | Don't |
|---|---|---|---|
| Strings on both gaps | Wet filament or too hot | Dry filament; −5 °C | Don't jump to long retractions — they cause clogs and gaps at layer starts |
| Strings mostly on 20 mm gap | Oozing during long travels | +0.2 mm retraction; enable *Wipe while retracting* | — |
| Small blobs/zits on tower surface | Retraction/unretraction mismatch, seam | Check pressure advance (Step 4); see zone K | — |
| Strings increase with Z hop | Z hop drags ooze upward | Try *Z hop type* = Slope/Spiral or lower *Z hop* height | — |

### E — Dimensional block, vertical holes, top surface

Measure with a caliper **away from the bottom edge** (elephant foot) and away from the seam.

**Nominal (v1):** X 41.00 · Y 16.00 · height 10.00 above the base · holes 3 / 4 / 5 / 6 / 8. Also measure **J** (14.00 × 14.00) and **K** (Ø14.00, 3–4 directions avoiding the seam) and the **base** (127.00 × 96.00, three points per side).

**How to read the numbers** — compare a large part with a small one, and a flat face with a round one:
- Base and small parts off by the **same percentage** → shrinkage.
- Everything off by the **same fixed amount** → contour offset.
- **Flat faces (E, J) oversize but the cylinder (K) and pins (G) undersize** → the flats are reading layer ridges, not extra material. The net offset is ~0: don't touch contour compensation; trust K and G for real fits.
**Reference targets:** outer dimensions within ±0.10 mm; holes typically 0.05–0.20 mm undersize before compensation.

| Symptom | Likely cause | Fix | Don't |
|---|---|---|---|
| E, J **and** K all off by the **same absolute** amount (e.g. +0.15) | Contour offset | Check flow ratio first (*Calibration → Flow rate*) — but note 5 % over-flow moves an edge by only ~0.02 mm. Then *X-Y contour compensation* by −(error/2) | Don't use it if K disagrees with J (see above); don't scale the model |
| Flats oversize, cylinder undersize | Caliper reads surface ridges on flats | Nothing to fix; use cylinder/pin readings for fits | Don't apply contour compensation |
| X and Y off by the **same percentage**, growing with size | Material shrinkage (common on ABS/ASA, some PETG) | Scale real parts by the measured percentage for that filament (or use a shrinkage setting if your slicer has one) | Don't use contour compensation for a percentage error |
| X and Y differ significantly from each other | Mechanical (belt tension, pulley grub screw) | Check belts per Bambu Wiki for your printer | Don't compensate mechanics in the slicer |
| Holes undersize | Normal polygon/extrusion effect | *X-Y hole compensation* + (error/2) using the 5–8 mm holes, typical 0.05–0.10. The 3 mm hole stays a bit small — normal | Don't change flow for this |
| Top surface pillowing / holes in top skin | Too few top layers or weak top cooling | *Top shell layers* +1 (aim ≥ 0.8 mm *Top shell thickness*); raise infill density if very low | — |
| Top surface rough with ridges | Over-extrusion | Flow ratio (Step 3) | — |
| Height off by more than ±0.3 | First-layer squish, or the depth rod sitting on the textured base | Re-measure in 3 spots; check zone A. Bambu Z is not user-calibrated | — |

### F — Horizontal holes

**Good result:** round holes; slight flattening/droop at the very top of the 8 mm hole is normal.

| Symptom | Likely cause | Fix | Don't |
|---|---|---|---|
| Top of hole droops / strings inside | Circular overhang, poor cooling | Same fixes as zone B; for real parts design teardrop or flat-top holes | Don't add supports inside small holes — impossible to remove |
| Holes oval (smaller in Z) | Droop + layer squish | Measure vertically; compensate in design, not slicer | — |

### G — Print-in-place pins

Push each pin from the bottom with a finger, then with a small tool. Do **not** use a hammer — the test is about the force needed.

**Reference targets (PLA, Bambu defaults):** .30 and .25 free, .20 free or with a twist, .15 needs force, .10 fused. If .20 is fused, something is over-extruding.

| Symptom | Likely cause | Fix | Don't |
|---|---|---|---|
| Even .25/.30 fused | Over-extrusion or seam blobs | Flow ratio; pressure advance; *Seam position* away from the gap | Don't judge clearance before flow is right |
| Pins fused only at the bottom | Elephant foot (the base is already relieved +0.3 mm) | Zone A fixes | — |
| All pins rattle loosely, even .10 | Under-extrusion | Flow ratio; check *Max volumetric speed* isn't being hit | — |

**Measure the real gap:** hole diameter (inner jaws) minus pin diameter, divided by 2. Printed holes come out smaller and pins slightly smaller, so the real gap is usually a few hundredths below the label.

**Use the result:** the smallest clearance that moves freely is your design clearance for print-in-place parts on *this* printer + filament.

### H — Thin walls

The preset uses *Wall generator* = **Arachne**, which varies line width so all five walls should print.

| Symptom | Likely cause | Fix | Don't |
|---|---|---|---|
| 0.4 / 0.6 missing | Classic wall generator, or feature below minimum | Set *Wall generator* = Arachne; with Classic enable *Detect thin wall* | — |
| Walls wavy or with holes | Under-extrusion on single lines, too fast | Flow ratio; reduce outer wall speed | — |
| 1.0 / 1.2 have a gap in the middle | Line-width mismatch | Arachne normally fills it; with Classic, enable gap fill | — |

### I — Spire

The top 14 mm print alone, so the printer has nothing else to cool while it waits.

**Good result:** sharp tip, no melted "candle" look.

| Symptom | Likely cause | Fix | Don't |
|---|---|---|---|
| Tip melted, blobby | Tip cools too little | Filament → Cooling → *Max fan speed threshold*: raise *Fan speed* (80–100 %). With PETG a Ø0.4 mm tip is at the limit: a soft tip can be accepted | Don't raise *Layer time* for the spire: on this plate it slows every small layer, so heat builds up — melted holes, worse overhangs, horizontal lines (seen on PETG Matte) |
| Tip leaning / wobbly | Tip is soft when the next layer arrives | Same as above; for real small parts print two copies at once | — |

### J — Square tower: corners, ringing, Z banding

**Good result:** sharp vertical corners; flat faces; no "echo" of the engraved X (front) and Y (left side, facing F) letters.

| Symptom | Likely cause | Fix | Don't |
|---|---|---|---|
| Corners bulge outward, faces slightly concave | Pressure advance too low | Run *Calibration → Pressure advance* (or Flow dynamics calibration on the printer); set *Pressure advance* K in the filament profile | — |
| Corners rounded, small gap after corner | Pressure advance too high | Same calibration; lower K | — |
| Ghost copies of the X/Y letters (ripples after features) | Ringing: vibration | Run the printer's vibration compensation calibration; check belts; put the printer on a heavy, stable surface; lower *Outer wall* acceleration | Don't just slow everything down |
| Ripples on the **front** face (X letter) | X axis (toolhead) | Belts/pulley on X; acceleration | — |
| Ripples on the **side** face (Y letter) | Y axis (bed on A1/A1 mini) | Bed-slinger: heavy parts amplify it; lower acceleration; check Y belt | — |
| Regular, **evenly spaced** horizontal bands along the whole height (also above all other zones and on the spire) | Z banding: extrusion inconsistency or Z mechanics | Check filament diameter / spool drag / AMS feed path; stable room temperature; clean & lubricate Z per Bambu Wiki | — |
| **Isolated** lines at the heights in the table below | Not a defect: another zone ended, layers suddenly print faster and cooler | Nothing — this is a plate artefact | Don't touch the Z axis for these |

**Height events — where other zones end** (above the base top). A single line at one of these heights on J, K, F or D is expected:

| Zone ending | v1 | Mini |
|---|---|---|
| G pin block | 8 mm | 6 mm |
| H thin walls | 10 mm | 6 mm |
| C bridges | 9.2 mm | 7 mm |
| E block | 10 mm | 8 mm |
| F block | 14 mm | 9 mm |
| B overhang fan | 16 mm | 10 mm |
| D towers (body → tip) | 18 → 21 mm | 12 → 14 mm |
| J, K | 24 mm | 15 mm |

### K — Cylinder: seam, surface, Z wobble

The preset uses *Seam position* = **Aligned**, so the seam forms one visible vertical line.

| Symptom | Likely cause | Fix | Don't |
|---|---|---|---|
| Seam is a protruding ridge / blobs | PA too low, or excess at loop end | Calibrate pressure advance; try *Scarf joint seam* (recent Bambu Studio versions) | — |
| Seam is a gap / notch | PA too high or too much *Seam gap* | Calibrate PA; reduce *Seam gap* if your Studio version exposes it | — |
| Fine vertical ripples on smooth walls (VFA) | Motor/speed resonance | Change *Outer wall* speed (e.g. 200 → 150 or 120 mm/s) and compare | Don't assume it's a mechanical defect before trying a different speed |
| Diagonal or periodic surface wave | Z wobble / Z mechanics | Inspect Z screw/rods per Bambu Wiki | — |

---

## Two-colour labels (optional, AMS)

The labels are a separate part, so you can print them in a contrasting colour:
1. Make sure your project has **at least two filaments** (e.g. white in slot 1, black in slot 2).
2. Open the ready-made **`*_2colour_AMS` print profile** (or import `PrintDoctor_v1_2colour_AMS.3mf` / `PrintDoctor_Mini_2colour_AMS.3mf`): the object has three parts — *plate* and *pins* on filament 1, *labels* on filament 2. Change the label filament in the object list if you like.
3. Alternative: import `*_body.stl` **and** `*_labels.stl` together, answer *Yes* to "load as a single object with multiple parts", then assign filament 2 to the labels part.

The colour change only happens on the 3 layers of the labels (0.6 mm): about 6 filament swaps in total, so purge waste and prime tower stay small (check the exact grams in the slicer — dark-to-white swaps purge the most). Without an AMS, print the `*_1colour` profile/file.

## Reference results (author's printer)

Real data points so you know what "good" looks like. Bambu Lab A1, 0.4 mm nozzle, Textured PEI.

### PLA (white, Print Doctor PLA profile)


| Zone | Result |
|---|---|
| A | flat, no lifting; base −0.3 % (shrinkage) |
| B | clean to 60°, small defect at 70°, 80° fails |
| C | 30 mm: 0.3 mm sag after *Bridge flow* 0.90 (40 mm: 0.6 mm at 1.0) |
| D | no strings |
| E | holes −0.10…−0.20 mm (radius) → exact with *X-Y hole compensation* +0.10 |
| G | stock: .20 needs force; with hole compensation +0.10: all pins free |
| H | all walls print; 0.4 mm comes out ~0.6 |
| J / K | sharp corners, no ringing; isolated lines only at the height events |

### PETG Matte (Bambu PETG Matte, black body + white labels, Mini, AMS)

Print Doctor PETG Matte process + Bambu's own PETG Matte filament preset, after three rounds:

| Zone | Result |
|---|---|
| A | flat; true shrinkage ≈ 0.25–0.35 % (scale precision parts > 50 mm to ~100.3 % in your design) |
| B | clean to 60°, rough at 70° (an earlier round with the stock overhang fan was clean to 70°) |
| C | 30 mm: 0.27 mm sag at *Bridge flow* 0.90. A random shorter bridge failing = strand dragged by the nozzle → *Force cooling for overhang and bridge* on, *Fan speed for overhang* 100 %, *Z hop* 0.4 (filament settings). Flow unchanged |
| D | no strings |
| E | holes within 0.01 mm with *X-Y hole compensation* +0.05 |
| G | free clearance 0.15 mm (with *X-Y contour compensation* +0.05) |
| I | sharp tip |
| J / K | flats and cylinder within ±0.01 mm with contour +0.05 |

Lesson learned: **don't raise the filament *Layer time* threshold on this plate** — every layer above the base is small, so the whole print slows down: heat builds up, horizontal lines appear everywhere, overhangs get worse and horizontal holes sag.

## Material quick reference

| Material | Usual first suspect | Typical direction |
|---|---|---|
| PLA | Cooling (B, C, I) | Fans max, lower temp for overhangs |
| PETG | Stringing (D), blobs, too much bed adhesion on smooth PEI | Dry first; lower temp; reduce fan on layer bonding; use textured plate or glue as release agent |
| ABS / ASA | Warping (A), shrinkage (E) | Enclosure, brim, shrinkage compensation, fan low |
| TPU | Stringing, under-extrusion | Slow, minimal retraction, dry |

---

## Print settings

- **Printer:** designed and profiled for Bambu Lab A1 (0.4 mm nozzle). Works on any Bambu printer: apply the same six overrides listed below on that printer's *0.20mm Standard* profile.
- **Plate:** Textured PEI recommended. Place at the centre of the bed. **Do not scale** — the engraved values would no longer match.
- **Three print profiles included — PLA, PETG and PETG Matte.** Both share the test overrides (everything else is the stock A1 *0.20mm Standard*):
  - *Enable support* **off** (overhangs and bridges must be unsupported) · *Brim type* **No brim** (to see warping and elephant foot) · *Seam position* **Aligned** · *Wall generator* **Arachne** · 2 walls, 15 % infill · *Ironing* **off**

| Setting | PLA profile | PETG profile | PETG Matte profile |
|---|---|---|---|
| Nozzle temp (first / other layers) | 220 / 215 °C | 250 / 245 °C | 250 / 245 °C |
| Textured PEI temp | 60 °C | 70 °C | 70 °C |
| Part fan min / max · overhang & bridge | 100 / 100 % · 100 % | 30 / 60 % · 90 % | 30 / 50 % · 90 % |
| Fan off for first layers | 1 | 3 | 3 |
| Slow down if layer time below | 6 s | 10 s | 10 s |
| Max volumetric speed | stock | 12 mm³/s | 10 mm³/s |
| Retraction length | stock (0.8 mm) | 1.0 mm | 1.0 mm |
| Outer / inner wall speed | stock | 120 / 180 mm/s | 100 / 150 mm/s |
| Overhang speeds (25–50 / 50–75 / 75–100 %) | stock | 30 / 15 / 10 mm/s | 30 / 15 / 10 mm/s |
| Bridge speed | 30 mm/s | 25 mm/s | 25 mm/s |
| Elephant foot compensation | 0.10 mm | 0.15 mm | 0.15 mm |

  These are tuned **starting points** derived from generic profiles, not a substitute for calibrating your spool: brands differ by ±10 °C. Run *Calibration → Temperature* and *Flow rate* once per new filament, then use this plate to confirm.
- **Bambu Lab PETG Matte (RFID spool in the AMS):** the printer loads Bambu's own filament preset automatically. Keep it, and use only the *0.20mm Print Doctor PETG Matte* process preset — Bambu's filament preset is tuned on that exact material. The *Print Doctor PETG Matte* filament preset is meant for other matte PETG brands or spools without RFID; it sets density to 1.37 g/cm³ (matte PETG is heavier than plain PETG, otherwise the slicer underestimates grams by ~8 %).
- **PETG Matte note:** the matte finish comes from additives that make the melt less fluid and the layer bond a bit weaker. That's why the profile has a lower flow limit (10 mm³/s) and slower walls for a uniform finish. Matte PETG also gets **glossier when printed hotter**: if the surface looks shiny, go −5 °C; if layers split or the spire (I) cracks, go +5 °C. Dry it like normal PETG.
- **PETG note:** on smooth PEI, PETG can bond too well and tear the plate surface — use the Textured PEI plate or a release layer (glue stick).
- **Loose parts:** the five pins of zone G are separate bodies standing on the bed inside their holes. If Bambu Studio asks whether to load the file as a single object with multiple parts, either answer works.

## Share your results

Post a photo of your plate with your printer, filament and the setting you changed. A before/after pair is the most useful thing you can add to this page for the next person.
