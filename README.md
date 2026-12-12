# ACwing MakerWorld tools

Free browser tools for the 3D-printable models published by **ACwing** on
[Bambu Lab MakerWorld](https://makerworld.com). Everything runs in your
browser: nothing you enter or load is uploaded. English and Italian.

**Open:** https://andrea-cirillo.github.io/acwing-mw-tools/

| Tool | URL | Folder |
|---|---|---|
| Print Doctor Tuner: Print Doctor plate readings → tuned Bambu Studio process preset | https://andrea-cirillo.github.io/acwing-mw-tools/print-doctor/ | [`print-doctor/`](print-doctor/) |
| Rosetta Generator: split pipe rosette for any pipe and base size, STL/3MF download | https://andrea-cirillo.github.io/acwing-mw-tools/rosetta/ | [`rosetta/`](rosetta/) |

## Layout

The repository root is the GitHub Pages site (branch `main`, folder `/`).

| Path | Content |
|---|---|
| `index.html` | landing page |
| `assets/acwing.css` | shared colours and logo |
| `print-doctor/` | Print Doctor Tuner (single HTML file) and its guide |
| `rosetta/` | Rosetta Generator: geometry (`rosetta.js`), UI, exporters, vendored libraries |
| `.nojekyll` | serve files as they are |

No build step: edit the files and push.

## Feedback

Open an issue with the tool name, your printer and filament, and what went
wrong (for Print Doctor: the Tuner report and a photo of the plate).

## License

- Print Doctor Tuner code: [MIT License](LICENSE). The ACwing name and logo are excluded.
- Rosetta Generator code and model: © 2026 Andrea Cirillo (ACwing), all rights reserved.
- Vendored libraries keep their own licences: three.js (MIT), manifold-3d (Apache-2.0), see `rosetta/vendor/`.
