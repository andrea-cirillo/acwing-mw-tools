# Print Doctor Tuner

**Open the tool:** https://andrea-cirillo.github.io/acwing-mw-tools/print-doctor/

Print Doctor Tuner turns the caliper readings and visual checks of the **Print Doctor** calibration plate into a better Bambu Studio process preset. It works with both plate sizes, v1 and Mini.

It is a single HTML page that runs entirely in your browser: what you enter and the files you load never leave your computer (only the web fonts are fetched from Google Fonts). No account. English and Italian.

## How it works

1. **Print the plate** (v1 or Mini) with your current process preset.
2. **Open the Tuner**, choose the plate size and the material, and load the preset you printed with: either the process preset `.json` or the project `.3mf` you sliced.
3. **Enter your measurements** zone by zone, A to K: base, holes, flats and cylinder, bridge sag, overhang angle, pin clearance, and so on. Then tick what you see.
4. **Read the result:**
   - *Change now*: at most two changes for the next print, so the effect of each one stays clear.
   - *Next rounds*: what to fix later.
   - *Check these readings*: values that look implausible and are worth measuring again.
   - *OK*: zones that need nothing.

   Every piece of advice says **where** to apply it: process preset, filament preset, printer/plate, calibration, or your own design.
5. **Download or copy the preset JSON** and import it in Bambu Studio (*File → Import → Import Configs*). Then print the plate again and repeat until nothing is left to change.

Two preset modes:
- **Check print**: keeps the plate's test settings (no supports, no brim, aligned seam, and so on) for the next calibration round.
- **Everyday**: only your tuned values, for normal prints.

## What it calculates

- **Shrinkage and contour offset**: fitted together from the base, the square tower J and block E. When the flat faces and the cylinder disagree, the difference is put down to surface texture, not extra material, and the contour is left alone.
- **Hole compensation**: hole error after shrinkage, from holes of 4 mm and up.
- **Bridges**: rated one by one. If a short bridge fails while a longer one holds, the cause is a strand dragged by the nozzle. The advice is then cooling and Z hop, not a change to *Bridge flow*.
- **Elephant foot, overhangs, stringing, thin walls, spire, pin clearance**: rule-based advice with the exact Bambu Studio setting names.
- **Step size**: corrections are damped to 75 % and rounded to 0.05 mm, so the values converge instead of oscillating.

Bambu Studio keys used: `xy_hole_compensation`, `xy_contour_compensation`, `elefant_foot_compensation`, `bridge_flow`, plus the test overrides in check mode.

## Reference results

Bambu Lab A1, 0.4 mm nozzle, Textured PEI:

| Material | Hole comp. | Contour comp. | Bridge flow | Elephant foot | Free fit clearance |
|---|---|---|---|---|---|
| PLA (white) | +0.10 | 0 | 0.90 | 0.10 | ≤ 0.10 |
| PETG Matte (Bambu, black) | +0.05 | +0.05 | 0.90 | 0.15 | 0.15 |

These values are a starting point, not a recipe: measure your own plate.

## Files

- `index.html`: the whole tool (HTML, CSS and JavaScript in one file, logo embedded). Save it and open it locally to use it offline; the fonts fall back to system fonts without a connection.

## Full guide

[GUIDE.md](GUIDE.md): every zone, every symptom, likely cause, the exact Bambu Studio setting and what not to touch.

## Get the plate

The Print Doctor model, print profile and full symptom → fix guide are on MakerWorld (link coming with the release).

## Feedback

Open an issue with your printer, filament, the Tuner report and a photo of the plate. Reports where the advice made things worse are the most useful.

## License

Code released under the [MIT License](../LICENSE). The ACwing name and logo are excluded.

---

© 2026 Andrea Cirillo (ACwing) — Print Doctor
