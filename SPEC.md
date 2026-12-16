# Specifiche: sito personale di Giacomo Cordella

Indirizzo finale: https://jackcordella.github.io (repository `JackCordella/JackCordella.github.io`).

## 1. Idea

Una ghiera ondeggiante di oggetti 3D attorno al nome. Ogni oggetto è una categoria; cliccandolo la
camera ci vola sopra e i progetti gli orbitano attorno come pianeti. Cliccando un pianeta si apre
una scheda con le caratteristiche e i collegamenti (GitHub, Zenodo, YouTube).

## 2. Struttura

| Vista | Indirizzo | Cosa mostra |
|---|---|---|
| Home | `#/` | Nome al centro con l'omino, ghiera con le 5 categorie |
| About me | `#/about` | Zoom sull'omino, biografia |
| Categoria | `#/research` | Modello al centro, progetti in orbita |
| Progetto | `#/research/mcl-thesis` | Come sopra, con la scheda aperta |
| Elenco | `#/list` | Tutti i contenuti in forma testuale |

Ogni vista ha un indirizzo proprio: si può condividere il link a un singolo progetto e il tasto
Indietro del browser funziona.

## 3. Categorie e modelli 3D

| Categoria | Modello | In movimento | Al passaggio del mouse |
|---|---|---|---|
| ML & AI | Cervello con fibre sottili arancioni, viola, gialle e blu | Lampi che corrono dalla corteccia alle punte | Lampi più frequenti |
| Robotics & Electronics | Manipolatore e scheda ESP32 | Il braccio tiene sospeso un chip | Il braccio inserisce il chip, il LED si accende |
| Research | Schedario con cassetto | Cassetto socchiuso | Il cassetto si apre ed escono i documenti |
| Music | Chitarra elettrica e cuffie | Lieve oscillazione | Le corde vibrano, le cuffie rimbalzano |
| Video & Photo | Fotocamera | Lieve oscillazione | L'obiettivo si estende e scatta il flash |
| (centro) About me | Omino | Respira, sbatte gli occhi, segue il puntatore | Saluta |

I modelli sono generati dal codice (`js/models/`): nessun file da scaricare, nessuna licenza altrui.

## 4. Stile

- Sfondo bianco puro con macchie molto sfumate e appena granulose: viola e arancione, alcune sfumate
  verso blu e giallo. Scorrono, si spezzano in frammenti e si ricompongono. Dentro una categoria
  prendono i suoi colori. Velocità, grandezza, grana e frammentazione si regolano in cima a
  `js/background.js`.
- Una grana leggera compare anche nelle ombre dei modelli, così sfondo e oggetti sembrano dello stesso mondo.
- I lampi del cervello restano sotto i 3 al secondo e si fermano con "riduci movimento".
- Colori: inchiostro `#16121f`, viola `#7b3ff2`, arancione `#ff6b1a`, blu `#2f5bff`, giallo `#ffc41f`.
- Carattere: Mona Sans variabile. Le lettere del nome si allargano e si stringono a onda, come il blob.

## 5. Interazione

- **Ghiera**: si trascina, si gira con la rotella o con le frecce sinistra/destra; si ferma a scatti.
- **Categoria**: trascinando si fanno girare modello e pianeti. Le orbite sono ellissi irregolari e
  si fermano quando il puntatore è su un pianeta, per poterlo cliccare.
- **Esc** o "Back" tornano al livello precedente.
- Tutti gli elementi cliccabili sono veri pulsanti HTML sovrapposti al 3D: funzionano con tastiera,
  touch e lettori di schermo.
- Con "riduci movimento" attivo nel sistema, animazioni continue e voli di camera sono disattivati.
- Senza WebGL il sito mostra l'elenco testuale.

## 6. Tecnologia

HTML, CSS e JavaScript senza compilazione: quello che c'è nella cartella è quello che viene
pubblicato. Three.js e il carattere sono inclusi in locale, quindi nessuna richiesta a servizi esterni.

```text
index.html
css/style.css
data/content.js      <- TUTTI I TESTI E I PROGETTI: è il file da modificare
js/main.js           avvio, ciclo di rendering, camera, ghiera
js/router.js         indirizzi delle viste
js/ui.js             pulsanti, schede, elenco
js/background.js     shader dei blob
js/orbits.js         pianeti e orbite
js/kit.js            materiale granuloso e funzioni per costruire i modelli
js/models/*.js       i sei modelli
vendor/, fonts/      Three.js e Mona Sans
```

## 7. Contenuti

Presi dai README pubblici su GitHub, dai record Zenodo e dal canale YouTube. Un progetto può stare in
più categorie (la tesi è sia in Research sia in Robotics).

Da completare a cura di Giacomo:
- Music contiene solo ObjectSynth: aggiungere brani o registrazioni.
- Video & Photo rimanda a YouTube e Instagram: aggiungere i singoli lavori migliori.
- Robotics & Electronics non ha ancora progetti con elettronica vera e propria.
