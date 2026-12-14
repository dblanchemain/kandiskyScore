# Pro54 (WAM)

Copie locale du synthétiseur Pro54, pour que la fenêtre Pro54 de KandiskyScore fonctionne hors ligne.
Pro54 est un portage en Cmajor du Pro-53 de Native Instruments, réalisé par Cmajor Software Ltd.

| Fichiers | Origine | Licence |
|---|---|---|
| `Pro54.cmajor`, `Pro54.cmajorpatch`, `gui/`, `worker/`, images | https://github.com/cmajor-lang/cmajor, `examples/patches/Pro54`, commit `4979dbb8ca95cd922c3099abc252fce67e84bd74` | GPLv3 (ou licence commerciale Cmajor), voir `LICENSE.md` et `GPL-3.0.txt` |
| `cmaj_Pro54.js` | version WebAssembly générée depuis ces sources par Cmajor, récupérée sur https://wam-4tt.pages.dev/Pro54/ le 14 décembre 2026 | GPLv3, comme ses sources |
| `index.js`, `descriptor.json`, `thumbnail.png` | enveloppe WAM, même site | voir `LICENSE.md` |
| `cmaj_api/` | même site | ISC, voir l'en-tête des fichiers |
| `sdk/` | SDK Web Audio Modules, même site | MIT, voir `sdk/LICENSE` |

`Pro54.cmajor` est le code source du moteur sonore. Pour régénérer `cmaj_Pro54.js`, utiliser les outils
Cmajor (https://cmajor.dev) avec `Pro54.cmajorpatch`.

Le nom « Pro-53 » appartient à son propriétaire ; KandiskyScore n'est affilié ni à Native Instruments ni à Cmajor.
