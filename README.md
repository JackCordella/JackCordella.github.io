# jackcordella.github.io

Il mio sito personale: una ghiera di modelli 3D che porta a progetti, ricerca, musica, foto e video.
HTML, CSS e JavaScript, senza build: GitHub Pages pubblica i file così come sono.

## Aggiornare i contenuti

Si modifica un solo file: [`data/content.js`](data/content.js). Contiene nome, link, testo di "About me", categorie e progetti, con le istruzioni in cima.
Le immagini delle schede vanno in `assets/img/`.

## Provarlo in locale

I moduli JavaScript non funzionano aprendo `index.html` con un doppio clic: serve un piccolo server.

```
python -m http.server 5173
```

Poi si apre http://localhost:5173.

## Struttura

| Percorso | Contenuto |
| --- | --- |
| `data/content.js` | testi, link e progetti |
| `js/main.js` | scena, camera, ghiera e interazioni |
| `js/models/` | modelli 3D, generati dal codice |
| `js/background.js` | macchie di colore con la grana |
| `js/orbits.js` | progetti in orbita |
| `js/ui.js` | schede, About me e vista elenco |
| `SPEC.md` | specifica completa del sito |

## Licenze di terze parti

[Three.js](https://threejs.org) (MIT, `vendor/three-LICENSE`) e [Mona Sans](https://github.com/github/mona-sans) (OFL, `fonts/MonaSans-LICENSE.txt`).
