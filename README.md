# ACwing MakerWorld tools

Free browser tools for the 3D-printable models published by **ACwing** on
[Bambu Lab MakerWorld](https://makerworld.com). Everything runs in your
browser: nothing you enter or load is uploaded. English and Italian.

**Open:** https://andrea-cirillo.github.io/acwing-mw-tools/

| Tool | URL | Folder |
|---|---|---|
| Print Doctor Tuner: Print Doctor plate readings → tuned Bambu Studio process preset | https://andrea-cirillo.github.io/acwing-mw-tools/print-doctor/ | [`print-doctor/`](print-doctor/) |
| Pipe Rosette Generator: split pipe rosette (escutcheon) for any pipe and base size, STL/3MF download | https://andrea-cirillo.github.io/acwing-mw-tools/pipe-rosette/ | [`pipe-rosette/`](pipe-rosette/) |

## Layout

The repository root is the GitHub Pages site (branch `main`, folder `/`).

| Path | Content |
|---|---|
| `index.html` | landing page |
| `assets/acwing.css` | shared design system: colours, type, top bar, buttons, page layout |
| `assets/` | logo, icon, font (self-hosted), landing and link-preview images |
| `print-doctor/` | Print Doctor Tuner (`index.html`, `style.css`) and its guide |
| `pipe-rosette/` | Pipe Rosette Generator: geometry (`rosette.js`), UI, exporters, vendored libraries |
| `rosetta/` | redirect from the old address, keeps shared `#...` settings |
| `.nojekyll` | serve files as they are |

No build step: edit the files and push. No third-party requests: fonts and
libraries are served from this repository. To try it locally:
`python3 -m http.server`, then open http://localhost:8000/.

## Feedback

Open an issue with the tool name, your printer and filament, and what went
wrong (for Print Doctor: the Tuner report and a photo of the plate).

## License

- Print Doctor Tuner code: [MIT License](LICENSE). The ACwing name and logo are excluded.
- Pipe Rosette Generator code and model: © 2026 Andrea Cirillo (ACwing), all rights reserved.
- Vendored libraries keep their own licences: three.js (MIT), manifold-3d (Apache-2.0), see `pipe-rosette/vendor/`.
- Archivo font: SIL Open Font License 1.1, see `assets/fonts/`.
