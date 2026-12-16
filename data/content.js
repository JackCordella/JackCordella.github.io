/*
 * QUESTO È IL FILE DA MODIFICARE per aggiornare il sito.
 *
 * Per aggiungere un progetto copia un blocco di PROJECTS e cambia i campi:
 *   id          nome breve senza spazi, diventa l'indirizzo: #/music/il-mio-id
 *   in          una o più categorie: 'ml', 'robotics', 'research', 'music', 'video'
 *   title       titolo completo, nella scheda
 *   short       titolo corto, sotto il pianeta
 *   kind, year  tipo e anno
 *   text        descrizione, un paragrafo per ogni elemento della lista
 *   facts       caratteristiche: [['Nome', 'valore'], ...]   (facoltativo)
 *   image       { src, alt, w, h, chart: true per i grafici }  (facoltativo)
 *   links       [['Testo del pulsante', 'https://...'], ...]  il primo è quello in evidenza
 */

export const PROFILE = {
  first: 'Giacomo',
  last: 'Cordella',
  // Aspetto dell'omino al centro
  look: { skin: '#f2b999', hair: '#3a2418', hoodie: '#7b3ff2', trousers: '#231d33', shoes: '#ff6b1a' },
  links: [
    ['GitHub', 'https://github.com/JackCordella'],
    ['Zenodo', 'https://zenodo.org/search?q=metadata.creators.person_or_org.name%3A%22Cordella%2C%20Giacomo%22&l=list&p=1&s=10&sort=bestmatch'],
    ['YouTube', 'https://www.youtube.com/@jackcordella3006'],
    ['Instagram', 'https://www.instagram.com/jack_cordella/'],
  ],
};

export const ABOUT = {
  lead: 'I’m Giacomo, Jack to most people. I work where artificial intelligence, robotics and software systems meet.',
  sections: [
    {
      title: 'Background',
      text: [
        'I took my Bachelor’s in Economics, Management and Computer Science at Bocconi University, and I’m now doing a Master’s in Artificial Intelligence there.',
        'An Erasmus semester at the Technical University of Munich is where robotics and perception got hold of me. It ended up shaping my Bachelor’s thesis. I don’t come from mechanical engineering, so I approach robots through computation, learning and perception, and fill in the hardware side as I go.',
      ],
    },
    {
      title: 'Now',
      text: [
        'Alongside my studies I work at a startup, half software development and half analysis. One day it’s working out how a financial KPI should really be computed; the next it’s a data pipeline, a Docker network, or two services that stopped talking to each other.',
      ],
    },
    {
      title: 'Tools I use',
      facts: [
        ['Languages', 'Python, C, SQL'],
        ['AI and data', 'PyTorch, NumPy, pandas, scikit-learn, matplotlib'],
        ['Backend', 'REST APIs, Airflow, Odoo, PostgreSQL'],
        ['Infrastructure', 'Linux, Docker, Git, GitLab'],
      ],
    },
    {
      title: 'Exploring next',
      text: ['Reinforcement learning, computer vision, multimodal AI, digital twins, and how representation, perception and decision-making come together in a robot that behaves sensibly.'],
    },
    {
      title: 'Beyond code',
      text: [
        'I play guitar, love sailing, and take photos and videos when a change of perspective is needed. I also spent some time behind a bar, which taught me plenty about precision, improvisation and staying calm when everything happens at once.',
      ],
    },
  ],
};

export const CATEGORIES = [
  { id: 'ml', label: 'ML & AI', intro: 'Models built from scratch, and experiments on when they actually work.', colors: ['#7b3ff2', '#2f5bff', '#ff6b1a'] },
  { id: 'robotics', label: 'Robotics & Electronics', intro: 'How a machine works out where it is.', colors: ['#ff6b1a', '#ffc41f', '#7b3ff2'] },
  { id: 'research', label: 'Research', intro: 'Thesis, papers and reports, archived on Zenodo.', colors: ['#2f5bff', '#7b3ff2', '#ffc41f'] },
  { id: 'music', label: 'Music', intro: 'Guitar, and the instruments I build in code.', colors: ['#ff6b1a', '#7b3ff2', '#2f5bff'] },
  { id: 'video', label: 'Video & Photo', intro: 'Trips, vlogs and pictures.', colors: ['#ffc41f', '#ff6b1a', '#7b3ff2'] },
];

export const PROJECTS = [
  {
    id: 'orthographic-corrector',
    in: ['ml', 'research'],
    title: 'Character-Level Orthographic Correction with Transformers',
    short: 'Spelling Transformer',
    kind: 'Software and report',
    year: '2026',
    text: [
      'A Transformer that fixes misspelled text one character at a time, with attention, masking and decoding all written by hand in PyTorch.',
      'The question behind it: how much data does a corrector need before it stops doing more harm than good? Below about 20 MB of text it makes characters worse while making words look better.',
    ],
    facts: [
      ['Model', 'Encoder–decoder, 4 + 4 layers, about 7.6M parameters'],
      ['Data', 'English Wikipedia with simulated keyboard typos, 10 to 40 MB'],
      ['Result', 'Character error rate from 0.127 to 0.050; 89.9% of sentences improved'],
      ['With', 'Simon Coxner, at TU Munich'],
    ],
    links: [
      ['Code on GitHub', 'https://github.com/JackCordella/character-level-orthographic-corrector'],
      ['Report on Zenodo', 'https://doi.org/10.5281/zenodo.22729521'],
      ['Software DOI', 'https://doi.org/10.5281/zenodo.22728712'],
    ],
  },
  {
    id: 'ksat',
    in: ['ml'],
    title: 'K-SAT with Simulated Annealing',
    short: 'K-SAT annealing',
    kind: 'Software and report',
    year: '2026',
    text: [
      'A simulated-annealing solver for random K-SAT, used to find where the algorithm gives up. It stops finding solutions well before solutions stop existing.',
      'The annealing solver and class skeleton started from course template code; the cost logic, the experiments and the analysis are mine.',
    ],
    facts: [
      ['Finding', 'Solver fails near 3.9 clauses per variable; the known limit is about 4.27'],
      ['Method', 'Metropolis moves with incremental rescoring of affected clauses'],
      ['Built with', 'Python, NumPy'],
    ],
    image: { src: 'assets/img/ksat.webp', chart: true, w: 802, h: 556, alt: 'Line chart: the probability of solving drops sharply as clauses increase, later for larger numbers of variables' },
    links: [
      ['Code on GitHub', 'https://github.com/JackCordella/ksat-simulated-annealing'],
      ['Zenodo DOI', 'https://doi.org/10.5281/zenodo.22728716'],
    ],
  },
  {
    id: 'football-value',
    in: ['ml'],
    title: 'Predicting Football Player Market Value',
    short: 'Football values',
    kind: 'Software and report',
    year: '2026',
    text: [
      'Eight regression models, from linear regression to a PyTorch network, compete to predict what a footballer is worth. Feature selection cuts 58 columns down to five.',
    ],
    facts: [
      ['Winner', 'Two-layer neural network'],
      ['Error', 'RMSE of €558k on hold-out, €421k in 5-fold cross-validation'],
      ['Built with', 'PyTorch, scikit-learn, pandas'],
    ],
    image: { src: 'assets/img/fifa-training.webp', chart: true, w: 412, h: 265, alt: 'Training and validation loss of the neural network over 1,000 epochs' },
    links: [
      ['Code on GitHub', 'https://github.com/JackCordella/fifa-market-value-prediction'],
      ['Zenodo DOI', 'https://doi.org/10.5281/zenodo.22728718'],
    ],
  },
  {
    id: 'ea-localization',
    in: ['robotics', 'research'],
    title: 'Evolutionary Robot Localization',
    short: 'Evolutionary localization',
    kind: 'Software and report',
    year: '2026',
    text: [
      'A robot wakes up somewhere in a known map with a single range scan. A population of guesses evolves until the simulated scan matches the real one.',
      'Because the result is a whole population, you can see when a place is truly ambiguous: different corners of a building that look the same to the sensor.',
    ],
    facts: [
      ['Estimates', 'Position and heading (x, y, θ) from one scan'],
      ['Tested on', 'Five maps, varying beams, parameters and symmetry'],
      ['Built with', 'Python'],
    ],
    image: { src: 'assets/img/ea-localization.webp', chart: true, w: 960, h: 720, alt: 'Floor map with the final population of poses clustered around the robot’s true position' },
    links: [
      ['Code on GitHub', 'https://github.com/JackCordella/ea-robot-localization'],
      ['Report on Zenodo', 'https://doi.org/10.5281/zenodo.22729482'],
      ['Software DOI', 'https://doi.org/10.5281/zenodo.22728714'],
    ],
  },
  {
    id: 'mcl-thesis',
    in: ['research', 'robotics'],
    title: 'Observation Model Design in Monte Carlo Localization',
    short: 'Monte Carlo localization',
    kind: 'Bachelor’s thesis',
    year: '2026',
    text: [
      'A robot using Monte Carlo Localization keeps many guesses about where it is and scores each one against its sensors. This thesis looks at how that score is designed, and how the choice of map shapes it.',
    ],
    facts: [
      ['Covers', 'Beam and likelihood-field models, signed distance fields, normal distributions transforms, implicit neural maps, range images'],
      ['Compares', 'Accuracy, robustness, convergence and computational cost'],
    ],
    links: [['Read on Zenodo', 'https://doi.org/10.5281/zenodo.22728893']],
  },
  {
    id: 'neural-maps-review',
    in: ['research', 'robotics'],
    title: 'Review: Indoor Localization with Implicit Neural Maps',
    short: 'Neural maps review',
    kind: 'Paper review',
    year: '2025',
    text: [
      'A review of ENM-MCL, a localization method that swaps the usual occupancy grid for a small neural network able to say how far the nearest wall is in any direction.',
      'It reconstructs the method, reports its results against four baselines, and explains why it copes with long identical corridors where grids fail.',
    ],
    links: [
      ['Read on Zenodo', 'https://doi.org/10.5281/zenodo.22729120'],
      ['Original paper', 'https://arxiv.org/abs/2503.23480'],
    ],
  },
  {
    id: 'longevity',
    in: ['research'],
    title: 'Theoretical Limit to Longevity',
    short: 'Limit to longevity',
    kind: 'Preprint',
    year: '2024',
    text: [
      'Is there a maximum age for humans? We fitted survival models to people who lived past 105, using the International Database on Longevity, to see what they imply about a limit.',
    ],
    facts: [
      ['Method', 'Extreme value theory'],
      ['With', 'Albert Loog, Apostolos Dedeloudis, Giulio Conti'],
    ],
    links: [['Read on Zenodo', 'https://doi.org/10.5281/zenodo.22729204']],
  },
  {
    id: 'objectsynth',
    in: ['music'],
    title: 'ObjectSynth',
    short: 'ObjectSynth',
    kind: 'Synthesizer plugin',
    year: '2026',
    text: [
      'A polyphonic wavetable synthesizer in C++, as a VST3 plugin and a standalone app. You can load your own WAV files as waveforms.',
      'It is designed around real-time limits: anything slow stays off the audio thread. Built and tested on macOS with Apple Silicon.',
    ],
    facts: [
      ['Voices', '8, with up to 7 unison oscillators each'],
      ['Sound', 'Band-limited wavetables, filter bank, two envelopes, chorus, saturator'],
      ['Modulation', 'Tempo-synced LFO through a 4-slot matrix'],
      ['Built with', 'C++17, JUCE'],
    ],
    image: { src: 'assets/img/objectsynth.webp', w: 1200, h: 750, alt: 'ObjectSynth’s dark interface with oscillator, envelope and filter panels above a piano keyboard' },
    links: [['Code on GitHub', 'https://github.com/JackCordella/ObjectSynth']],
  },
  {
    id: 'youtube',
    in: ['video'],
    title: 'My YouTube channel',
    short: 'YouTube channel',
    kind: 'Videos, in Italian',
    text: ['Vlogs, trips, sailing, questions and answers: a small channel about the things I was curious about at the time.'],
    links: [['Watch on YouTube', 'https://www.youtube.com/@jackcordella3006/videos']],
  },
  {
    id: 'travel-vlogs',
    in: ['video'],
    title: 'Travel vlogs',
    short: 'Travel vlogs',
    kind: 'Playlist, in Italian',
    text: ['Tuscany by coach, five days in Berlin, Bardonecchia, Calabria: the trips I filmed and edited.'],
    links: [['Watch the playlist', 'https://www.youtube.com/playlist?list=PLtKA_bPuvuVXGfL6lPK5AIylWuzzRTo7U']],
  },
  {
    id: 'instagram',
    in: ['video'],
    title: 'Photos on Instagram',
    short: 'Instagram',
    kind: 'Photography',
    text: ['Photography is one of the ways I like to look at the world. This is where the pictures end up.'],
    links: [['Open Instagram', 'https://www.instagram.com/jack_cordella/']],
  },
];
