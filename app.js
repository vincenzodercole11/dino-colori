/* ==========================================================================
   DinoColori — Logica Educativa Interattiva (Vanilla JS)
   Audio gentile (Web Audio API + Sintesi Vocale Italiana), 0 contenuti violenti
   ========================================================================== */

const DINO_DATA = {
  verde: {
    colorLabel: 'VERDE',
    hex: '#43AA65',
    tint: 'hsl(138, 68%, 93%)',
    dinoName: 'Bruno il Brontosauro',
    image: 'images/verde.jpg',
    alt: 'Bruno il piccolo Brontosauro verde sorridente vicino a un albero frondoso',
    fact: 'Bruno ha un collo lunghissimo per raggiungere le foglie verdi più tenere in cima agli alberi. È un gigante gentile e pacifico!',
    speech: 'Verde! Come Bruno il Brontosauro, che mangia le foglioline verdi sugli alberi alti!',
    items: ['🌿 Foglie tenere', '🍏 Mela verde', '🐸 Ranocchia'],
    melody: [523.25, 659.25, 783.99]
  },
  rosso: {
    colorLabel: 'ROSSO',
    hex: '#E85349',
    tint: 'hsl(6, 92%, 95%)',
    dinoName: 'Tito il Triceratopo',
    image: 'images/rosso.jpg',
    alt: 'Tito il cucciolo di Triceratopo rosso seduto tra le fragole e i papaveri',
    fact: 'Tito ha un grande collare rotondo come un ventaglio e adora annusare i papaveri rossi e fare merenda con le fragole dolci!',
    speech: 'Rosso! Come Tito il Triceratopo, che gioca felice tra le fragole rosse e i papaveri!',
    items: ['🍓 Fragola dolce', '🌺 Papavero', '🐞 Coccinella'],
    melody: [587.33, 739.99, 880.0]
  },
  giallo: {
    colorLabel: 'GIALLO',
    hex: '#F9C74F',
    tint: 'hsl(46, 100%, 93%)',
    dinoName: 'Stella lo Stegosauro',
    image: 'images/giallo.jpg',
    alt: 'Stella il piccolo Stegosauro giallo tra i girasoli sotto il sole',
    fact: 'Stella ha tante piastre morbide sulla schiena che si scaldano sotto i raggi del sole giallo, proprio come i petali dei girasoli!',
    speech: 'Giallo! Come Stella lo Stegosauro, che si scalda felice sotto il sole giallo tra i girasoli!',
    items: ['☀️ Sole caldo', '🌻 Girasole', '🍋 Limone'],
    melody: [659.25, 783.99, 987.77]
  },
  blu: {
    colorLabel: 'BLU',
    hex: '#3298DC',
    tint: 'hsl(202, 92%, 94%)',
    dinoName: 'Pipo il Parasaurolofo',
    image: 'images/blu.jpg',
    alt: 'Pipo il cucciolo di Parasaurolofo blu vicino a un laghetto azzurro con farfalle',
    fact: 'Pipo ha una buffa cresta sulla testa che usa come una trombetta musicale per cantare dolci canzoni vicino al laghetto blu!',
    speech: 'Blu! Come Pipo il Parasaurolofo, che canta dolci melodie vicino all’acqua blu del laghetto!',
    items: ['💧 Acqua fresca', '🦋 Farfalla blu', '🫐 Mirtilli'],
    melody: [493.88, 659.25, 783.99]
  },
  arancione: {
    colorLabel: 'ARANCIONE',
    hex: '#F68B2C',
    tint: 'hsl(28, 100%, 94%)',
    dinoName: 'Nino l’Anchilosauro',
    image: 'images/arancione.jpg',
    alt: 'Nino il piccolo Anchilosauro arancione con mandarini e zucche',
    fact: 'Nino porta sulla schiena un guscio robusto proprio come una tartaruga amica e passeggia tra le zucche e i mandarini arancioni!',
    speech: 'Arancione! Come Nino l’Anchilosauro, con il suo guscio gentile tra i mandarini e le zucche arancioni!',
    items: ['🍊 Mandarino', '🎃 Zucca tonda', '🥕 Carota'],
    melody: [523.25, 698.46, 880.0]
  },
  viola: {
    colorLabel: 'VIOLA',
    hex: '#9B5DE5',
    tint: 'hsl(272, 85%, 95%)',
    dinoName: 'Lilli lo Pterodattilo',
    image: 'images/viola.jpg',
    alt: 'Lilli il piccolo Pterodattilo viola che vola sopra i campi di lavanda e uva',
    fact: 'Lilli apre le sue grandi ali morbide per planare nel cielo del tramonto sopra i fiori profumati di lavanda e i grappoli d’uva viola!',
    speech: 'Viola! Come Lilli, che vola leggera sopra l’uva e i fiori profumati di lavanda viola!',
    items: ['🍇 Uva matura', '🪻 Lavanda', '🌆 Cielo serale'],
    melody: [587.33, 698.46, 987.77]
  }
};

/* ==========================================================================
   Stato Globale dell'Applicazione
   ========================================================================== */

let audioEnabled = false; // Disabilitato automaticamente all'avvio (attivabile a piacere)
let sfxEnabled = true;    // Effetti sonori ATTIVI di default: Animali, Mano Libera, Veicoli e Sport
let starsEarned = 0;
let currentExplorerColor = 'verde';
let audioCtx = null;

// Stato Mescola Colori
let mixSlot1 = null;
let mixSlot2 = null;

// Stato Atelier Pittura
let activeCrayonHex = '#43AA65';
let activeCrayonName = 'Verde';
let activeTemplateId = 'bronto';
let paintStrokeCount = 0;
let coloringHistory = [];

// Stato Gioco Uova
let targetEggColorKey = 'verde';
let eggRoundSolved = false;

// Persistenza Progressi & Notifiche Celebrative
const DINOCOLORI_STORAGE_KEY = 'dinocolori_progress_v2';
let dinoToastTimer = null;
let resetProgressArmed = false;
let resetProgressTimer = null;

function showDinoToast(message, durationMs = 2800) {
  const toastEl = document.getElementById('dino-toast');
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.hidden = false;
  if (dinoToastTimer) clearTimeout(dinoToastTimer);
  dinoToastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, durationMs);
}

function syncProgressStatsUI() {
  const starCountEl = document.getElementById('star-count');
  if (starCountEl) starCountEl.textContent = String(starsEarned);

  const mapStarsEl = document.getElementById('map-stars-count');
  if (mapStarsEl) mapStarsEl.textContent = String(starsEarned);

  const mapAnimalsEl = document.getElementById('map-animals-count');
  if (mapAnimalsEl && typeof discoveredAnimalIds !== 'undefined' && typeof ANIMALS_DATA !== 'undefined') {
    mapAnimalsEl.textContent = `${discoveredAnimalIds.size} / ${ANIMALS_DATA.length}`;
  }

  const mapSpideyEl = document.getElementById('map-spidey-count');
  if (mapSpideyEl && typeof spideyMissionsCompleted !== 'undefined') {
    mapSpideyEl.textContent = String(spideyMissionsCompleted);
  }
}

const grafiaCompletedLetters = new Set();

function saveAppProgress() {
  try {
    const payload = {
      starsEarned,
      audioEnabled,
      sfxEnabled,
      discoveredAnimals: typeof discoveredAnimalIds !== 'undefined' ? Array.from(discoveredAnimalIds) : [],
      spideyMissionsCompleted: typeof spideyMissionsCompleted !== 'undefined' ? spideyMissionsCompleted : 0,
      cartoonMissionsCompleted: typeof cartoonMissionsCompleted !== 'undefined' ? cartoonMissionsCompleted : 0,
      tracedLetters: Array.from(grafiaCompletedLetters)
    };
    window.localStorage.setItem(DINOCOLORI_STORAGE_KEY, JSON.stringify(payload));
  } catch (_) {
    // Fallback silenzioso in modalità privata senza storage
  }
  syncProgressStatsUI();
}

function loadAppProgress() {
  try {
    const raw = window.localStorage.getItem(DINOCOLORI_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (typeof parsed.starsEarned === 'number' && parsed.starsEarned >= 0) {
      starsEarned = parsed.starsEarned;
    }
    if (typeof parsed.audioEnabled === 'boolean') {
      audioEnabled = parsed.audioEnabled;
    }
    if (typeof parsed.sfxEnabled === 'boolean') {
      sfxEnabled = parsed.sfxEnabled;
    }
    if (Array.isArray(parsed.discoveredAnimals) && typeof discoveredAnimalIds !== 'undefined') {
      const validIds = new Set(ANIMALS_DATA.map((a) => a.id));
      parsed.discoveredAnimals.forEach((id) => {
        if (validIds.has(id)) discoveredAnimalIds.add(id);
      });
    }
    if (typeof parsed.spideyMissionsCompleted === 'number' && parsed.spideyMissionsCompleted >= 0) {
      spideyMissionsCompleted = parsed.spideyMissionsCompleted;
    }
    if (typeof parsed.cartoonMissionsCompleted === 'number' && parsed.cartoonMissionsCompleted >= 0) {
      cartoonMissionsCompleted = parsed.cartoonMissionsCompleted;
    }
    if (Array.isArray(parsed.tracedLetters)) {
      parsed.tracedLetters.forEach((ch) => {
        if (typeof ch === 'string' && /^[A-Z0-9]$/.test(ch)) grafiaCompletedLetters.add(ch);
      });
    }
  } catch (_) {
    // Ignora dati corrotti
  }
}

function handleResetProgressClick() {
  const btn = document.getElementById('btn-reset-progress');
  if (!resetProgressArmed) {
    resetProgressArmed = true;
    if (btn) {
      btn.classList.add('is-confirming');
      btn.textContent = '⚠️ Conferma?';
    }
    if (resetProgressTimer) clearTimeout(resetProgressTimer);
    resetProgressTimer = setTimeout(() => {
      resetProgressArmed = false;
      if (btn) {
        btn.classList.remove('is-confirming');
        btn.textContent = '🔄 Azzera';
      }
    }, 3500);
    return;
  }

  resetProgressArmed = false;
  if (resetProgressTimer) clearTimeout(resetProgressTimer);
  if (btn) {
    btn.classList.remove('is-confirming');
    btn.textContent = '🔄 Azzera';
  }

  starsEarned = 0;
  if (typeof discoveredAnimalIds !== 'undefined') discoveredAnimalIds.clear();
  if (typeof spideyMissionsCompleted !== 'undefined') {
    spideyMissionsCompleted = 0;
    const spCount = document.getElementById('spidey-missions-count');
    if (spCount) spCount.textContent = '0';
  }
  if (typeof cartoonMissionsCompleted !== 'undefined') {
    cartoonMissionsCompleted = 0;
    const cCount = document.getElementById('cartoon-missions-count');
    if (cCount) cCount.textContent = '0';
  }
  grafiaCompletedLetters.clear();
  if (typeof renderGrafiaLettersBar === 'function') renderGrafiaLettersBar();
  if (typeof updateAnimalProgressUI === 'function') updateAnimalProgressUI();
  if (typeof renderAnimalAtlas === 'function') renderAnimalAtlas();
  saveAppProgress();
  playSfxTone(523.25, 0, 0.2);
  showDinoToast('✨ Progressi azzerati! Pronti per una nuova avventura!');
}

/* ==========================================================================
   Sistema Sonoro a Doppio Canale Indipendente:
   1) audioEnabled -> Voce narrante + Xilofono UI/Menu dell'app
   2) sfxEnabled   -> Effetti di Animali, Mano Libera, Canzoni, Veicoli e Sport
   ========================================================================== */

function ensureAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  if (audioCtx && typeof decodePendingFreehandBuffers === 'function') {
    decodePendingFreehandBuffers();
  }
  if (audioCtx && typeof decodePendingSportsBuffers === 'function') {
    decodePendingSportsBuffers();
  }
  return audioCtx;
}

function playToneInternal(freq = 523.25, delaySec = 0, durationSec = 0.32) {
  try {
    ensureAudioContext();
    if (!audioCtx) return;

    const now = audioCtx.currentTime + delaySec;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.22, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  } catch (_) {
    // Ignora errori se il browser blocca l'audio prima del primo tocco
  }
}

function playMarimbaNote(freq = 523.25, delaySec = 0, durationSec = 0.32) {
  if (!audioEnabled) return;
  playToneInternal(freq, delaySec, durationSec);
}

function playSfxTone(freq = 523.25, delaySec = 0, durationSec = 0.26) {
  if (!sfxEnabled) return;
  playToneInternal(freq, delaySec, durationSec);
}

function playMelody(notes) {
  notes.forEach((freq, idx) => {
    playMarimbaNote(freq, idx * 0.12, 0.36);
  });
}

function syncAudioControlsUI() {
  const audioBtn = document.getElementById('btn-toggle-audio');
  const mapAudioBtn = document.getElementById('btn-map-toggle-audio');
  const sfxBtn = document.getElementById('btn-toggle-sfx');
  const mapSfxBtn = document.getElementById('btn-map-toggle-sfx');

  if (audioBtn) {
    audioBtn.setAttribute('aria-pressed', String(audioEnabled));
    audioBtn.classList.toggle('sound-muted', !audioEnabled);
    audioBtn.classList.toggle('is-voice-active', audioEnabled);
    document.getElementById('audio-icon').textContent = audioEnabled ? '🗣️' : '🔇';
    document.getElementById('audio-label').textContent = audioEnabled ? 'Voce ON' : 'Voce OFF';
  }

  if (mapAudioBtn) {
    mapAudioBtn.setAttribute('aria-pressed', String(audioEnabled));
    mapAudioBtn.classList.toggle('sound-muted', !audioEnabled);
    mapAudioBtn.classList.toggle('is-voice-active', audioEnabled);
    document.getElementById('map-audio-icon').textContent = audioEnabled ? '🗣️' : '🔇';
    document.getElementById('map-audio-label').textContent = audioEnabled
      ? 'Voce Narrante e Menu: ATTIVA'
      : 'Voce Narrante e Menu: OFF';
  }

  if (sfxBtn) {
    sfxBtn.setAttribute('aria-pressed', String(sfxEnabled));
    sfxBtn.classList.toggle('primary-green', sfxEnabled);
    sfxBtn.classList.toggle('sound-muted', !sfxEnabled);
    document.getElementById('sfx-icon').textContent = sfxEnabled ? '🔊' : '🔕';
    document.getElementById('sfx-label').textContent = sfxEnabled ? 'Suoni ON' : 'Suoni OFF';
  }

  if (mapSfxBtn) {
    mapSfxBtn.setAttribute('aria-pressed', String(sfxEnabled));
    mapSfxBtn.classList.toggle('primary-green', sfxEnabled);
    mapSfxBtn.classList.toggle('sound-muted', !sfxEnabled);
    document.getElementById('map-sfx-icon').textContent = sfxEnabled ? '🔊' : '🔕';
    document.getElementById('map-sfx-label').textContent = sfxEnabled
      ? 'Suoni (Animali • Canzoni • Giochi): ATTIVI'
      : 'Suoni (Animali • Canzoni • Giochi): OFF';
  }

  const ufsSfxBtn = document.getElementById('btn-ufs-toggle-sfx');
  if (ufsSfxBtn) {
    ufsSfxBtn.textContent = sfxEnabled ? '🔊' : '🔕';
  }
}

function toggleAppAudioChannel() {
  audioEnabled = !audioEnabled;
  syncAudioControlsUI();
  saveAppProgress();
  if (!audioEnabled) {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    showDinoToast('🔇 Voce narrante disattivata');
  } else {
    playMarimbaNote(659.25);
    speakItalian('Voce attiva! Giochiamo insieme!');
    showDinoToast('🗣️ Voce narrante attivata!');
  }
}

function toggleSfxAudioChannel() {
  sfxEnabled = !sfxEnabled;
  syncAudioControlsUI();
  saveAppProgress();
  if (!sfxEnabled) {
    stopRealAnimalSound();
    if (typeof stopRunnerAudioAll === 'function') stopRunnerAudioAll();
    if (typeof stopSportsAudioAll === 'function') stopSportsAudioAll();
    if (typeof pauseKidsSongPlayback === 'function') pauseKidsSongPlayback();
    showDinoToast('🔕 Effetti sonori e musica in pausa');
  } else {
    playSfxTone(783.99, 0, 0.22);
    if (typeof syncRunnerLoopAudio === 'function') syncRunnerLoopAudio();
    showDinoToast('🔊 Effetti sonori attivi!');
  }
}

function speakItalian(text) {
  if (!audioEnabled || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'it-IT';
    utter.rate = 0.94;
    utter.pitch = 1.12;

    const voices = window.speechSynthesis.getVoices();
    const italianVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('it'));
    if (italianVoice) {
      utter.voice = italianVoice;
    }
    window.speechSynthesis.speak(utter);
  } catch (_) {
    // Fallback silenzioso
  }
}

/* ==========================================================================
   Effetti Stelline e Scintille
   ========================================================================== */

function addStar(amount = 1) {
  const prevMilestone = Math.floor(starsEarned / 5);
  starsEarned += amount;
  const newMilestone = Math.floor(starsEarned / 5);

  const counterEl = document.getElementById('star-count');
  const badgeEl = document.getElementById('star-counter-badge');
  if (counterEl) counterEl.textContent = String(starsEarned);
  saveAppProgress();

  if (badgeEl && typeof badgeEl.animate === 'function') {
    badgeEl.animate(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1.24) rotate(-5deg)' },
        { transform: 'scale(1)' }
      ],
      { duration: 420, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' }
    );
  }

  if (newMilestone > prevMilestone) {
    showDinoToast(`🌟 Evviva! Hai collezionato ${starsEarned} stelline!`);
    const cx = window.innerWidth / 2;
    const cy = Math.min(180, window.innerHeight * 0.25);
    ['⭐', '🌟', '🎉', '✨', '🦕'].forEach((sym, idx) => {
      setTimeout(() => {
        spawnSparkle(cx + (idx - 2) * 48, cy + (idx % 2) * 20, sym);
      }, idx * 75);
    });
  }
}

function spawnSparkle(x, y, symbol = '✨') {
  const safeX = x || window.innerWidth / 2;
  const safeY = y || window.innerHeight / 2;
  const el = document.createElement('span');
  el.className = 'sparkle-burst';
  el.textContent = symbol;
  el.style.left = `${safeX}px`;
  el.style.top = `${safeY}px`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 860);
}

/* ==========================================================================
   Navigazione Principale: 4 Mondi (Menu) + Sottomenu Contestuali + Mappa
   ========================================================================== */

const MENU_WORLDS = {
  dinosauri: {
    key: 'dinosauri',
    icon: '🦕',
    title: 'Scopri: 30 Città, Mappamondo, Corpo Umano, Dinosauri e Animali',
    items: [
      { key: 'esplora', icon: '🦕', label: 'Amici Dinosauri', badge: '6 Colori', panel: 'esplora' },
      { key: 'citta', icon: '🏙️', label: '30 Città del Mondo', badge: 'Foto Monumenti', panel: 'citta' },
      { key: 'mappamondo', icon: '🌍', label: 'Mappamondo', badge: 'Continenti & Nazioni', panel: 'mappamondo' },
      { key: 'corpo', icon: '🧍', label: 'Corpo Umano', badge: '14 Parti + Organi', panel: 'corpo' },
      { key: 'uova', icon: '🥚', label: "Trova l'Uovo", badge: 'Quiz Colori', panel: 'uova' },
      {
        key: 'animali-quiz',
        icon: '🐾',
        label: 'Quiz 40 Animali',
        badge: 'Versi Veri',
        panel: 'animali',
        onActivate: (announce) => applyAnimalModeFromSubmenu('quiz', false, announce)
      },
      {
        key: 'animali-atlante',
        icon: '📖',
        label: 'Atlante Animali',
        badge: '5 Ambienti',
        panel: 'animali',
        onActivate: (announce) => applyAnimalModeFromSubmenu('atlas', false, announce)
      }
    ],
    quickChips: [
      { label: '🏙️ Riconosci 30 Città', run: () => { selectSubmenuItem('dinosauri', 'citta', true); } },
      { label: '🌍 Mappamondo Quiz', run: () => { selectSubmenuItem('dinosauri', 'mappamondo', true); } },
      { label: '🧍 Il Corpo Umano', run: () => { selectSubmenuItem('dinosauri', 'corpo', true); } },
      { label: '🏡 Fattoria (13)', run: () => { selectSubmenuItem('dinosauri', 'animali-atlante', true); setAtlasHabitatFilter('fattoria', false); } }
    ]
  },
  arte: {
    key: 'arte',
    icon: '🎨',
    title: 'Crea: Colori, Pittura e Prima Grafia',
    items: [
      { key: 'mescola', icon: '🧪', label: 'Mescola Colori', badge: '7 Vasetti • 28 Mix', panel: 'mescola' },
      { key: 'colora', icon: '🖌️', label: 'Colora il Dino', badge: 'Pastelli', panel: 'colora' },
      { key: 'libera', icon: '💥', label: 'Mano Libera', badge: '10 Effetti', panel: 'libera' },
      { key: 'grafia', icon: '✍️', label: 'Prima Grafia', badge: 'A–Z • 0–9', panel: 'grafia' }
    ],
    quickChips: [
      { label: '🔤 Lettere A–Z', run: () => { selectSubmenuItem('arte', 'grafia', false); if (typeof setGrafiaMode === 'function') setGrafiaMode('letters', true); } },
      { label: '🔢 Numeri 0–9', run: () => { selectSubmenuItem('arte', 'grafia', false); if (typeof setGrafiaMode === 'function') setGrafiaMode('numbers', true); } },
      { label: '🧪 28 Mix Colori', run: () => { selectSubmenuItem('arte', 'mescola', true); } },
      { label: '⛶ Mano Libera Fullscreen', run: () => { selectSubmenuItem('arte', 'libera', false); enterFreehandFullscreen(); } }
    ]
  },
  puzzle: {
    key: 'puzzle',
    icon: '🧲',
    title: 'Parco Dinosauri, Magneti, Memory e Puzzle Magico',
    items: [
      {
        key: 'dinopark',
        icon: '🦖',
        label: 'Parco Dinosauri',
        badge: '3 Giochi • Ruggiti',
        panel: 'dinopark',
        onActivate: (announce) => {
          preloadDinoParkAudio();
          startDinoParkLoop();
          if (announce) speakItalian('Benvenuto al Parco Dinosauri! Tocca i dinosauri per ruggiti, vulcano, pappa e scavo fossili!');
        }
      },
      {
        key: 'magneti',
        icon: '🧲',
        label: 'Magneti 30 Pezzi',
        badge: 'Clic Magnetico',
        panel: 'magneti'
      },
      {
        key: 'memory',
        icon: '🃏',
        label: 'Memory Magico',
        badge: '3 Temi • Coppie',
        panel: 'memory'
      },
      {
        key: 'puzzle-tutti',
        icon: '🧩',
        label: 'Puzzle Magico',
        badge: '42 Forme',
        panel: 'puzzle',
        onActivate: (announce) => applyPuzzleCategoryFromSubmenu('tutti', announce)
      },
      {
        key: 'puzzle-geom',
        icon: '📐',
        label: 'Forme',
        badge: 'Geometriche',
        panel: 'puzzle',
        onActivate: (announce) => applyPuzzleCategoryFromSubmenu('geom', announce)
      },
      {
        key: 'puzzle-animali',
        icon: '🐾',
        label: 'Sagome Animali',
        badge: 'Dino/Leone/Mare',
        panel: 'puzzle',
        onActivate: (announce) => applyPuzzleCategoryFromSubmenu('animali', announce)
      }
    ],
    quickChips: [
      { label: '🦖 Parco Dinosauri', run: () => { selectSubmenuItem('puzzle', 'dinopark', true); } },
      { label: '🧲 Lavagna 30 Magneti', run: () => { selectSubmenuItem('puzzle', 'magneti', true); } },
      { label: '🃏 Memory Magico', run: () => { selectSubmenuItem('puzzle', 'memory', true); } },
      { label: '🧩 Puzzle Disney & Marvel', run: () => { selectSubmenuItem('puzzle', 'puzzle-tutti', false); applyPuzzleCategoryFromSubmenu('disney', true); } }
    ]
  },
  canzoni: {
    key: 'canzoni',
    icon: '🎵',
    title: 'Musica: Pianoforte, Pulsantiera DJ e Canzoni',
    items: [
      {
        key: 'canzoni-pianoforte',
        icon: '🎹',
        label: 'Solo Pianoforte',
        badge: '37 Tasti + 10 FX',
        panel: 'pianoforte'
      },
      {
        key: 'canzoni-pulsantiera',
        icon: '🎛️',
        label: 'Pulsantiera DJ',
        badge: '32 Suoni + 5 Loop',
        panel: 'soundboard'
      },
      {
        key: 'canzoni-tutte',
        icon: '🎵',
        label: '12 Canzoni',
        badge: 'Clic & Play',
        panel: 'canzoni',
        onActivate: (announce) => applyKidsSongsCategory('tutte', announce)
      },
      {
        key: 'canzoni-fattoria',
        icon: '🏡',
        label: 'Fattoria',
        badge: '5 Canzoni',
        panel: 'canzoni',
        onActivate: (announce) => applyKidsSongsCategory('fattoria', announce)
      },
      {
        key: 'canzoni-dolci',
        icon: '🌙',
        label: 'Ninne Nanne',
        badge: '3 Canzoni',
        panel: 'canzoni',
        onActivate: (announce) => applyKidsSongsCategory('dolci', announce)
      }
    ],
    quickChips: [
      { label: '🎹 Solo Pianoforte (37 Tasti)', run: () => { selectSubmenuItem('canzoni', 'canzoni-pianoforte', true); } },
      { label: '🎛️ Pulsantiera DJ (5 Loop)', run: () => { selectSubmenuItem('canzoni', 'canzoni-pulsantiera', true); } },
      { label: '🏡 Vecchia Fattoria', run: () => { selectSubmenuItem('canzoni', 'canzoni-tutte', false); clickAndPlayKidsSong('fattoria', true); } },
      { label: '🦈 Squalo Bebè', run: () => { selectSubmenuItem('canzoni', 'canzoni-tutte', false); clickAndPlayKidsSong('squalo', true); } }
    ]
  },
  cartoni: {
    key: 'cartoni',
    icon: '📺',
    title: 'Cartoni: Topolino, Principesse, Bluey, Bing, Spidey e Amici!',
    items: [
      {
        key: 'cartoni-spidey',
        icon: '🕷️',
        label: 'Spidey',
        badge: '24 Eroi',
        panel: 'spidey',
        onActivate: (announce) => applySpideyModeFromSubmenu('team', announce)
      },
      {
        key: 'cartoni-topolino',
        icon: '🐭',
        label: 'Topolino & Amici',
        badge: '6 Personaggi',
        panel: 'cartoni',
        onActivate: (announce) => selectCartoonShow('topolino', announce)
      },
      {
        key: 'cartoni-principesse',
        icon: '👑',
        label: 'Principesse & Magia',
        badge: '24 Personaggi',
        panel: 'cartoni',
        onActivate: (announce) => selectCartoonShow('principesse', announce)
      },
      {
        key: 'cartoni-bluey',
        icon: '🐶',
        label: 'Bluey & Famiglia',
        badge: '6 Personaggi',
        panel: 'cartoni',
        onActivate: (announce) => selectCartoonShow('bluey', announce)
      },
      {
        key: 'cartoni-bing',
        icon: '🐰',
        label: 'Bing & Amici',
        badge: '6 Personaggi',
        panel: 'cartoni',
        onActivate: (announce) => selectCartoonShow('bing', announce)
      },
      {
        key: 'cartoni-onepiece',
        icon: '🏴‍☠️',
        label: 'One Piece',
        badge: '20 Pirati',
        panel: 'cartoni',
        onActivate: (announce) => selectCartoonShow('onepiece', announce)
      },
      {
        key: 'cartoni-dragonball',
        icon: '🐉',
        label: 'Dragon Ball',
        badge: '12 Guerrieri',
        panel: 'cartoni',
        onActivate: (announce) => selectCartoonShow('dragonball', announce)
      },
      {
        key: 'cartoni-simpson',
        icon: '🍩',
        label: 'I Simpson',
        badge: '10 Springfield',
        panel: 'cartoni',
        onActivate: (announce) => selectCartoonShow('simpson', announce)
      },
      {
        key: 'cartoni-blaze',
        icon: '🔥',
        label: 'Blaze',
        badge: '8 Mega Macchine',
        panel: 'cartoni',
        onActivate: (announce) => selectCartoonShow('blaze', announce)
      },
      {
        key: 'cartoni-paw',
        icon: '🐾',
        label: 'PAW Patrol',
        badge: '8 Cuccioli',
        panel: 'cartoni',
        onActivate: (announce) => selectCartoonShow('paw', announce)
      },
      {
        key: 'cartoni-pjmasks',
        icon: '🦉',
        label: 'PJ Masks',
        badge: '6 Pigiamini',
        panel: 'cartoni',
        onActivate: (announce) => selectCartoonShow('pjmasks', announce)
      }
    ],
    quickChips: [
      { label: '🏴‍☠️ Luffy & One Piece', run: () => { selectSubmenuItem('cartoni', 'cartoni-onepiece', false); selectCartoonHero('luffy', true, true); } },
      { label: '🐉 Goku & Dragon Ball', run: () => { selectSubmenuItem('cartoni', 'cartoni-dragonball', false); selectCartoonHero('goku', true, true); } },
      { label: '🍩 Homer & I Simpson', run: () => { selectSubmenuItem('cartoni', 'cartoni-simpson', false); selectCartoonHero('homer', true, true); } },
      { label: '🐭 Topolino & Topolina', run: () => { selectSubmenuItem('cartoni', 'cartoni-topolino', false); selectCartoonHero('topolino', true, true); } },
      { label: '👑 Elsa & Principesse', run: () => { selectSubmenuItem('cartoni', 'cartoni-principesse', false); selectCartoonHero('elsa', true, true); } }
    ]
  },
  sport: {
    key: 'sport',
    icon: '🏆',
    title: 'Sport & Motori: Bowling, Biliardo, Rigori, Corsa e Campione',
    items: [
      {
        key: 'sport-bowling',
        icon: '🎳',
        label: 'Bowling',
        badge: '10 Birilli',
        panel: 'bowling',
        onActivate: (announce) => activateBowlingPanel(announce)
      },
      {
        key: 'sport-biliardo',
        icon: '🎱',
        label: 'Biliardo',
        badge: '15 Bilie',
        panel: 'biliardo',
        onActivate: (announce) => activateBiliardoPanel(announce)
      },
      {
        key: 'sport-rigori',
        icon: '⚽',
        label: 'Rigori',
        badge: 'Stadio + OLA!',
        panel: 'rigori'
      },
      {
        key: 'sport-corsa',
        icon: '🚗',
        label: 'Motori',
        badge: '4 Mezzi',
        panel: 'corsa',
        onActivate: (announce) => selectRunnerVehicle('moto', announce)
      },
      {
        key: 'sport-avatar',
        icon: '👕',
        label: 'Crea Campione',
        badge: 'Calcio • Basket • Volley',
        panel: 'sport-avatar'
      }
    ],
    quickChips: [
      { label: '👕 Crea il Campione', run: () => { selectSubmenuItem('sport', 'sport-avatar', true); } },
      { label: '🎳 Bowling', run: () => { selectSubmenuItem('sport', 'sport-bowling', true); } },
      { label: '🎱 Biliardo', run: () => { selectSubmenuItem('sport', 'sport-biliardo', true); } },
      { label: '⚽ Rigori', run: () => { selectSubmenuItem('sport', 'sport-rigori', true); } },
      { label: '🏍️ Corsa Motori', run: () => { selectSubmenuItem('sport', 'sport-corsa', true); } }
    ]
  }
};

let currentWorldKey = 'dinosauri';
let currentSubItemKey = 'esplora';
const lastSubItemByWorld = {
  dinosauri: 'esplora',
  arte: 'mescola',
  puzzle: 'magneti',
  canzoni: 'canzoni-pianoforte',
  cartoni: 'cartoni-spidey',
  sport: 'sport-bowling'
};

function renderContextualSubmenu() {
  const row = document.getElementById('contextual-submenu');
  const world = MENU_WORLDS[currentWorldKey];
  if (!row || !world) return;

  row.innerHTML = '';
  let activeBtnEl = null;

  world.items.forEach((item) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    const isActive = item.key === currentSubItemKey;
    btn.className = `submenu-pill-btn${isActive ? ' is-active' : ''}`;
    btn.dataset.subitem = item.key;
    btn.id = `submenu-btn-${item.key}`;
    btn.innerHTML = `<span aria-hidden="true">${item.icon}</span><span>${item.label}</span>`;
    btn.addEventListener('click', () => selectSubmenuItem(currentWorldKey, item.key, true));
    row.appendChild(btn);
    if (isActive) activeBtnEl = btn;
  });

  if (activeBtnEl && window.innerWidth <= 680 && typeof activeBtnEl.scrollIntoView === 'function') {
    activeBtnEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }
}

function announcePanelIntro(panelId) {
  if (panelId === 'esplora') {
    const info = DINO_DATA[currentExplorerColor];
    speakItalian(`Scopri i colori con i dinosauri! Ecco ${info.dinoName}.`);
  } else if (panelId === 'uova') {
    const info = DINO_DATA[targetEggColorKey];
    speakItalian(`Aiutami a trovare l'uovo di colore ${info.colorLabel.toLowerCase()}!`);
  } else if (panelId === 'mescola') {
    speakItalian('Mescoliamo i colori primari! Scegli due vasetti di colore.');
  } else if (panelId === 'colora') {
    speakItalian('Scegli un pastello e tocca il dinosauro per colorarlo!');
  } else if (panelId === 'libera') {
    renderFreehandFrame();
    speakItalian('Mano libera magica! Tocca il quadro per fare esplosioni tutte diverse di colore!');
  } else if (panelId === 'grafia') {
    if (typeof drawGrafiaScene === 'function') drawGrafiaScene();
    if (typeof speakCurrentGrafiaLetter === 'function') speakCurrentGrafiaLetter();
  } else if (panelId === 'corsa') {
    drawRunnerSceneFrame();
    playRunnerVehicleOneShot('start');
  } else if (panelId === 'rigori') {
    if (typeof drawRigoriScene === 'function') drawRigoriScene();
    playSportSound('calcio_whistle', 0.85, 1.0);
    speakItalian('Calcio di rigore! Tocca un angolo della porta per segnare e far partire la Ola dello stadio!');
  } else if (panelId === 'magneti') {
    if (typeof drawMagnetiBoard === 'function') drawMagnetiBoard();
    speakItalian('Lavagna magnetica! Scegli tra trenta magneti colorati e attaccali con un bel clic!');
  } else if (panelId === 'pianoforte') {
    if (typeof scrollPianoToOctave === 'function') scrollPianoToOctave('mid');
    speakItalian('Solo Pianoforte! Suona sui trentasette tasti reali e mescola fino a dieci effetti!');
  } else if (panelId === 'corpo') {
    speakItalian('Il Corpo Umano! Tocca le parti del corpo o accendi i raggi X per vedere gli organi dentro di noi!');
  } else if (panelId === 'memory') {
    speakItalian('Memory Magico! Gira due carte alla volta e trova tutte le coppie uguali!');
  } else if (panelId === 'mappamondo') {
    speakItalian('Mappamondo Magico! Tocca i sei continenti e le diciotto nazioni o gioca ai quiz!');
  } else if (panelId === 'citta') {
    if (typeof ensureMissingCityPhotosLoaded === 'function') ensureMissingCityPhotosLoaded();
    speakItalian('Riconosci la Città! Guarda la foto del monumento e scegli una delle trenta città del mondo!');
  }
}

let continuousGameTimer = null;

function clearContinuousGameTimer() {
  if (continuousGameTimer) {
    clearTimeout(continuousGameTimer);
    continuousGameTimer = null;
  }
}

function scheduleContinuousAdvance(panelId, delayMs, advanceFn) {
  clearContinuousGameTimer();
  continuousGameTimer = setTimeout(() => {
    continuousGameTimer = null;
    const panel = document.getElementById(`panel-${panelId}`);
    if (panel && panel.classList.contains('is-visible')) {
      advanceFn();
    }
  }, delayMs);
}

function selectSubmenuItem(worldKey, subItemKey, announce = true) {
  const world = MENU_WORLDS[worldKey];
  if (!world) return;
  const item = world.items.find((it) => it.key === subItemKey) || world.items[0];

  clearContinuousGameTimer();
  stopRealAnimalSound();
  if (item.panel !== 'corsa' && typeof pauseRunnerGame === 'function') {
    pauseRunnerGame();
  }
  if (item.panel !== 'canzoni' && typeof pauseKidsSongPlayback === 'function') {
    pauseKidsSongPlayback();
  }
  if (item.panel !== 'soundboard' && typeof stopSoundboardBeat === 'function') {
    stopSoundboardBeat(true);
  }

  currentWorldKey = worldKey;
  currentSubItemKey = item.key;
  lastSubItemByWorld[worldKey] = item.key;
  document.body.dataset.activeWorld = worldKey;

  document.querySelectorAll('.nav-card-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.world === worldKey);
  });

  document.querySelectorAll('.activity-panel').forEach((panel) => {
    panel.classList.toggle('is-visible', panel.id === `panel-${item.panel}`);
  });

  renderContextualSubmenu();
  renderMenuMapOverlay();

  if (window.innerWidth <= 680) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (item.panel === 'libera') {
    setTimeout(syncFreehandCanvasSize, 30);
  } else if (item.panel === 'grafia') {
    setTimeout(() => {
      if (typeof drawGrafiaScene === 'function') drawGrafiaScene();
    }, 30);
  } else if (item.panel === 'magneti') {
    setTimeout(() => {
      if (typeof drawMagnetiBoard === 'function') drawMagnetiBoard();
    }, 30);
  } else if (item.panel === 'pianoforte') {
    setTimeout(() => {
      if (typeof scrollPianoToOctave === 'function') scrollPianoToOctave('mid');
    }, 30);
  } else if (item.panel === 'corsa') {
    drawRunnerSceneFrame();
  }

  playMarimbaNote(587.33, 0, 0.22);

  if (typeof item.onActivate === 'function') {
    item.onActivate(announce);
  } else if (announce) {
    announcePanelIntro(item.panel);
  }
}

function selectWorld(worldKey) {
  if (!MENU_WORLDS[worldKey]) return;
  const rememberedKey = lastSubItemByWorld[worldKey] || MENU_WORLDS[worldKey].items[0].key;
  selectSubmenuItem(worldKey, rememberedKey, true);
}

function switchActivityTab(tabId) {
  for (const [wKey, world] of Object.entries(MENU_WORLDS)) {
    const match = world.items.find((it) => it.panel === tabId || it.key === tabId);
    if (match) {
      selectSubmenuItem(wKey, match.key, true);
      return;
    }
  }
}

function renderMenuMapOverlay() {
  syncProgressStatsUI();
  const grid = document.getElementById('menu-map-grid');
  if (!grid) return;
  grid.innerHTML = '';

  Object.values(MENU_WORLDS).forEach((world) => {
    const catBox = document.createElement('section');
    catBox.className = 'menu-map-category';
    catBox.dataset.mapWorld = world.key;

    const titleEl = document.createElement('h3');
    titleEl.className = 'menu-map-cat-title';
    titleEl.innerHTML = `<span aria-hidden="true">${world.icon}</span><span>${world.title}</span>`;
    catBox.appendChild(titleEl);

    const sublist = document.createElement('div');
    sublist.className = 'menu-map-sublist';

    world.items.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isCurrent = currentWorldKey === world.key && currentSubItemKey === item.key;
      btn.className = `menu-map-item-btn${isCurrent ? ' is-active' : ''}`;
      btn.innerHTML = `
        <span>${item.icon} ${item.label}</span>
        <span class="menu-map-item-badge">${item.badge || 'Vai ➡️'}</span>
      `;
      btn.addEventListener('click', () => {
        closeMenuMap(false);
        selectSubmenuItem(world.key, item.key, true);
      });
      sublist.appendChild(btn);
    });

    catBox.appendChild(sublist);

    if (world.quickChips && world.quickChips.length > 0) {
      const chipsRow = document.createElement('div');
      chipsRow.className = 'menu-map-quick-chips';
      world.quickChips.forEach((chip) => {
        const chipBtn = document.createElement('button');
        chipBtn.type = 'button';
        chipBtn.className = 'menu-map-chip-btn';
        chipBtn.textContent = chip.label;
        chipBtn.addEventListener('click', () => {
          closeMenuMap(false);
          chip.run();
        });
        chipsRow.appendChild(chipBtn);
      });
      catBox.appendChild(chipsRow);
    }

    grid.appendChild(catBox);
  });
}

function openMenuMap() {
  const overlay = document.getElementById('menu-map-overlay');
  const openBtn = document.getElementById('btn-open-menu-map');
  if (!overlay) return;
  renderMenuMapOverlay();
  overlay.hidden = false;
  if (openBtn) openBtn.setAttribute('aria-expanded', 'true');
  playMarimbaNote(659.25, 0, 0.2);
}

function closeMenuMap(withSound = true) {
  const overlay = document.getElementById('menu-map-overlay');
  const openBtn = document.getElementById('btn-open-menu-map');
  if (!overlay || overlay.hidden) return;
  overlay.hidden = true;
  if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
  if (withSound) playMarimbaNote(523.25, 0, 0.18);
}

function renderInteractiveChips(containerEl, itemsList) {
  if (!containerEl) return;
  containerEl.innerHTML = '';
  const notes = [587.33, 659.25, 783.99, 880.0];
  itemsList.forEach((rawText, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nature-chip';
    btn.textContent = rawText;
    btn.addEventListener('click', (ev) => {
      const parts = rawText.trim().split(/\s+/);
      const firstToken = parts[0] || '✨';
      const spokenText = parts.length > 1 ? parts.slice(1).join(' ') : rawText;
      playSfxTone(notes[idx % notes.length], 0, 0.22);
      playMarimbaNote(notes[idx % notes.length], 0, 0.24);
      speakItalian(spokenText);
      const rect = btn.getBoundingClientRect();
      spawnSparkle(ev.clientX || rect.left + rect.width / 2, ev.clientY || rect.top, firstToken);
    });
    containerEl.appendChild(btn);
  });
}

/* ==========================================================================
   ATTIVITÀ 1: Esplora i Colori con i Dinosauri
   ========================================================================== */

function playDinoCharacterSfx(colorKey) {
  if (!sfxEnabled) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;
  const t = ctx.currentTime;

  const tone = (type, f0, f1, delay, dur, vol = 0.24) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, t + delay);
    if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(f1, t + delay + dur);
    g.gain.setValueAtTime(vol, t + delay);
    g.gain.exponentialRampToValueAtTime(0.001, t + delay + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t + delay);
    osc.stop(t + delay + dur + 0.02);
  };

  if (colorKey === 'verde') {
    // Bruno il Brontosauro: verso caldo e gentile + fruscio foglioline
    tone('triangle', 175, 130, 0, 0.34, 0.3);
    tone('sine', 220, 260, 0.14, 0.22, 0.2);
  } else if (colorKey === 'rosso') {
    // Tito il Triceratopo: due passetti buffi + cip allegro
    tone('sine', 150, 75, 0, 0.12, 0.34);
    tone('sine', 165, 82, 0.14, 0.12, 0.34);
    tone('triangle', 520, 780, 0.26, 0.16, 0.22);
  } else if (colorKey === 'giallo') {
    // Stella lo Stegosauro: trillo solare allegro
    [587.33, 739.99, 880, 1174.66].forEach((f, i) => tone('sine', f, f * 1.03, i * 0.07, 0.18, 0.2));
  } else if (colorKey === 'blu') {
    // Pipo il Parasaurolofo: trombetta musicale dalla cresta!
    tone('sawtooth', 392, 415, 0, 0.13, 0.14);
    tone('sawtooth', 523.25, 587.33, 0.15, 0.26, 0.16);
  } else if (colorKey === 'arancione') {
    // Nino l'Anchilosauro: simpatico toc-toc sul guscio + saltello
    tone('triangle', 260, 140, 0, 0.1, 0.32);
    tone('triangle', 310, 170, 0.12, 0.1, 0.32);
    tone('sine', 440, 660, 0.24, 0.18, 0.22);
  } else if (colorKey === 'viola') {
    // Lilli lo Pterodattilo: battito d'ali arioso + cinguettio dolce
    tone('sine', 420, 920, 0, 0.18, 0.22);
    tone('sine', 920, 680, 0.19, 0.16, 0.2);
    tone('sine', 780, 1080, 0.33, 0.18, 0.2);
  }
}

const DINO_SPARKLE_EMOJIS = {
  verde: ['🦕', '🌿', '🍏'],
  rosso: ['🦖', '🍓', '🌺'],
  giallo: ['🦕', '☀️', '🌻'],
  blu: ['🦕', '💧', '🎵'],
  arancione: ['🦕', '🍊', '🎃'],
  viola: ['🦋', '🍇', '✨']
};

function selectExplorerColor(colorKey, announce = true) {
  const data = DINO_DATA[colorKey];
  if (!data) return;
  currentExplorerColor = colorKey;

  document.querySelectorAll('.color-pebble').forEach((btn) => {
    btn.classList.toggle('is-selected', btn.dataset.color === colorKey);
  });

  const showcase = document.getElementById('dino-showcase-card');
  showcase.style.backgroundColor = data.tint;

  const box = document.getElementById('dino-illustration-box');
  if (box) box.dataset.dinoMotion = colorKey;

  const img = document.getElementById('dino-main-image');
  img.src = data.image;
  img.alt = data.alt;

  document.getElementById('dino-color-dot').style.backgroundColor = data.hex;
  document.getElementById('dino-color-title').textContent = `Colore ${data.colorLabel}`;
  document.getElementById('dino-name-heading').textContent = data.dinoName;
  document.getElementById('dino-fact-text').textContent = data.fact;

  const itemsContainer = document.getElementById('dino-nature-items');
  renderInteractiveChips(itemsContainer, data.items);

  triggerDinoWave(false);
  playMelody(data.melody);
  if (announce) {
    playDinoCharacterSfx(colorKey);
    speakItalian(data.speech);
  }
}

function triggerDinoWave(withSound = true) {
  const box = document.getElementById('dino-illustration-box');
  box.classList.remove('dino-happy-bounce');
  void box.offsetWidth;
  box.classList.add('dino-happy-bounce');

  if (withSound) {
    const data = DINO_DATA[currentExplorerColor];
    playDinoCharacterSfx(currentExplorerColor);
    playMelody(data.melody);
    speakItalian(`Ciao! Io sono ${data.dinoName}!`);
    const rect = box.getBoundingClientRect();
    const icons = DINO_SPARKLE_EMOJIS[currentExplorerColor] || ['🦕', '✨', '⭐'];
    spawnSparkle(rect.left + rect.width * 0.35, rect.top + rect.height * 0.32, icons[0]);
    spawnSparkle(rect.left + rect.width * 0.65, rect.top + rect.height * 0.28, icons[1]);
    spawnSparkle(rect.left + rect.width * 0.50, rect.top + rect.height * 0.20, icons[2]);
  }
}

/* ==========================================================================
   ATTIVITÀ 2: Laboratorio Mescola i Colori (7 Vasetti • 28 Combinazioni Magiche!)
   ========================================================================== */

const MIX_POTS = {
  rosso:  { label: 'ROSSO',  hex: '#E85349', lightText: true,  note: 523.25 },
  giallo: { label: 'GIALLO', hex: '#F9C74F', lightText: false, note: 587.33 },
  blu:    { label: 'BLU',    hex: '#3298DC', lightText: true,  note: 659.25 },
  bianco: { label: 'BIANCO', hex: '#F8FAFC', lightText: false, note: 783.99 },
  nero:   { label: 'NERO',   hex: '#1E293B', lightText: true,  note: 392.00 },
  verde:  { label: 'VERDE',  hex: '#43AA65', lightText: true,  note: 698.46 },
  viola:  { label: 'VIOLA',  hex: '#9B5DE5', lightText: true,  note: 880.00 }
};

const COLOR_MIX_RULES = {
  // Primari + Primari (con Dinosauri!)
  'giallo+rosso':  { resultKey: 'arancione', title: 'È nato l’ARANCIONE! 🍊', desc: 'Rosso e Giallo insieme creano il caldo Arancione di Nino l’Anchilosauro!', speech: 'Magia! Rosso più Giallo fa Arancione!', sparkles: ['🍊', '✨', '🎃'] },
  'blu+giallo':    { resultKey: 'verde',     title: 'È nato il VERDE! 🌿', desc: 'Giallo e Blu insieme creano il bel Verde brillante di Bruno il Brontosauro!', speech: 'Magia! Giallo più Blu fa Verde!', sparkles: ['🌿', '✨', '🐸'] },
  'blu+rosso':     { resultKey: 'viola',     title: 'È nato il VIOLA! 🍇', desc: 'Rosso e Blu insieme creano il dolce Viola di Lilli lo Pterodattilo!', speech: 'Magia! Rosso più Blu fa Viola!', sparkles: ['🍇', '✨', '🦋'] },
  'rosso+rosso':   { resultKey: 'rosso',     title: 'Super ROSSO! 🍓', desc: 'Due gocce di Rosso fanno un Rosso super brillante per Tito il Triceratopo!', speech: 'Rosso più Rosso fa un bellissimo Super Rosso!', sparkles: ['🍓', '❤️', '✨'] },
  'giallo+giallo': { resultKey: 'giallo',    title: 'Super GIALLO! 🌻', desc: 'Due gocce di Giallo brillano come il sole per Stella lo Stegosauro!', speech: 'Giallo più Giallo brilla come il sole!', sparkles: ['☀️', '🌻', '⭐'] },
  'blu+blu':       { resultKey: 'blu',       title: 'Super BLU! 💧', desc: 'Due gocce di Blu creano un laghetto azzurro per Pipo il Parasaurolofo!', speech: 'Blu più Blu fa il colore del mare!', sparkles: ['💧', '🌊', '✨'] },
  'verde+verde':   { resultKey: 'verde',     title: 'Super VERDE! 🦕', desc: 'Due gocce di Verde creano una giungla morbida per Bruno il Brontosauro!', speech: 'Verde più Verde fa una giungla bellissima!', sparkles: ['🌿', '🦕', '✨'] },
  'viola+viola':   { resultKey: 'viola',     title: 'Super VIOLA! 🪻', desc: 'Due gocce di Viola creano un campo di lavanda profumato per Lilli!', speech: 'Viola più Viola è super magico!', sparkles: ['🪻', '🍇', '✨'] },

  // Combinazioni Pastello (+ Bianco)
  'bianco+rosso':  { hex: '#F472B6', tint: '#FDF2F8', emoji: '🌸', title: 'È nato il ROSA CONFETTO! 🌸', desc: 'Rosso e Bianco si abbracciano e creano un dolcissimo Rosa zucchero filato!', speech: 'Magia! Rosso più Bianco fa Rosa Confetto!', sparkles: ['🌸', '🎀', '💖'] },
  'bianco+blu':    { hex: '#38BDF8', tint: '#F0F9FF', emoji: '☁️', title: 'È nato l’AZZURRO CIELO! ☁️', desc: 'Blu e Bianco diventano leggeri come il cielo di primavera con le nuvolette!', speech: 'Magia! Blu più Bianco fa Azzurro Cielo!', sparkles: ['☁️', '🩵', '✨'] },
  'bianco+giallo': { hex: '#FEF08A', tint: '#FEFCE8', emoji: '🍦', title: 'È nato il GIALLO CREMA! 🍦', desc: 'Giallo e Bianco insieme sembrano un morbido gelato alla vaniglia!', speech: 'Magia! Giallo più Bianco fa Giallo Crema come il gelato!', sparkles: ['🍦', '⭐', '✨'] },
  'bianco+verde':  { hex: '#6EE7B7', tint: '#ECFDF5', emoji: '🍃', title: 'È nato il VERDE MENTA! 🍃', desc: 'Verde e Bianco creano un freschissimo Verde Menta come la rugiada!', speech: 'Magia! Verde più Bianco fa Verde Menta!', sparkles: ['🍃', '💚', '✨'] },
  'bianco+viola':  { hex: '#D8B4FE', tint: '#FAF5FF', emoji: '🧚', title: 'È nato il LILLA FATATO! 🧚', desc: 'Viola e Bianco creano un Lilla soffice come le ali di una fatina!', speech: 'Magia! Viola più Bianco fa Lilla Fatato!', sparkles: ['🧚', '🪻', '✨'] },
  'bianco+nero':   { hex: '#94A3B8', tint: '#F1F5F9', emoji: '🐘', title: 'È nato il GRIGIO NUVOLA! 🐘', desc: 'Bianco e Nero mescolati insieme fanno il simpatico Grigio dell’elefantino!', speech: 'Magia! Bianco più Nero fa Grigio!', sparkles: ['🐘', '☁️', '✨'] },
  'bianco+bianco': { hex: '#E2E8F0', tint: '#F8FAFC', emoji: '⛄', title: 'BIANCO NEVE! ⛄', desc: 'Due gocce di Bianco creano un soffice pupazzo di neve!', speech: 'Bianco più Bianco fa un pupazzo di neve!', sparkles: ['⛄', '❄️', '✨'] },

  // Combinazioni Golose, Tropicali & Spaziali
  'rosso+verde':   { hex: '#8B5A2B', tint: '#FEF3C7', emoji: '🍫', title: 'È nato il MARRONE CIOCCOLATO! 🍫', desc: 'Rosso e Verde insieme diventano un goloso Marrone come la torta al cioccolato!', speech: 'Magia! Rosso più Verde fa Marrone Cioccolato!', sparkles: ['🍫', '🍪', '✨'] },
  'rosso+viola':   { hex: '#DB2777', tint: '#FDF2F8', emoji: '🌺', title: 'È nato il MAGENTA FRAGOLA! 🌺', desc: 'Rosso e Viola creano un Magenta super allegro come un fiore tropicale!', speech: 'Magia! Rosso più Viola fa Magenta!', sparkles: ['🌺', '🍓', '💖'] },
  'blu+verde':     { hex: '#14B8A6', tint: '#F0FDFA', emoji: '🐬', title: 'È nato il TURCHESE OCEANO! 🐬', desc: 'Blu e Verde insieme creano il meraviglioso Turchese dove nuotano i delfini!', speech: 'Magia! Blu più Verde fa Turchese Oceano!', sparkles: ['🐬', '🌊', '✨'] },
  'giallo+verde':  { hex: '#84CC16', tint: '#F7FEE7', emoji: '🍋', title: 'È nato il VERDE LIME! 🍋', desc: 'Giallo e Verde creano un frizzante Verde Lime pieno di energia!', speech: 'Magia! Giallo più Verde fa Verde Lime!', sparkles: ['🍋', '🍏', '✨'] },
  'blu+viola':     { hex: '#4F46E5', tint: '#EEF2FF', emoji: '🌌', title: 'È nato l’INDACO STELLARE! 🌌', desc: 'Blu e Viola creano il magico cielo Indaco pieno di stelle lucenti!', speech: 'Magia! Blu più Viola fa Indaco Stellare!', sparkles: ['🌌', '⭐', '🌙'] },
  'giallo+viola':  { hex: '#CA8A04', tint: '#FEF9C3', emoji: '🍪', title: 'È nato l’ORO BISCOTTO! 🍪', desc: 'Giallo e Viola insieme creano un caldo color Biscotto dorato!', speech: 'Magia! Giallo più Viola fa Oro Biscotto!', sparkles: ['🍪', '⭐', '✨'] },
  'verde+viola':   { hex: '#64748B', tint: '#F1F5F9', emoji: '🦉', title: 'È nato il GRIGIO BOSCO! 🦉', desc: 'Verde e Viola si trasformano nel morbido colore delle piume di un gufetto!', speech: 'Magia! Verde più Viola fa Grigio Bosco!', sparkles: ['🦉', '🌲', '✨'] },

  // Combinazioni Profonde (+ Nero)
  'nero+rosso':    { hex: '#991B1B', tint: '#FEF2F2', emoji: '🍒', title: 'È nato il ROSSO CILIEGIA! 🍒', desc: 'Rosso e Nero creano un goloso Rosso Ciliegia scuro!', speech: 'Magia! Rosso più Nero fa Rosso Ciliegia!', sparkles: ['🍒', '✨', '❤️'] },
  'blu+nero':      { hex: '#1E3A8A', tint: '#EFF6FF', emoji: '🌙', title: 'È nato il BLU NOTTE! 🌙', desc: 'Blu e Nero diventano il cielo della buonanotte con la luna!', speech: 'Magia! Blu più Nero fa Blu Notte!', sparkles: ['🌙', '⭐', '✨'] },
  'giallo+nero':   { hex: '#65A30D', tint: '#F7FEE7', emoji: '🫒', title: 'È nato il VERDE OLIVA! 🫒', desc: 'Giallo e Nero insieme creano un simpatico Verde Oliva del bosco!', speech: 'Magia! Giallo più Nero fa Verde Oliva!', sparkles: ['🫒', '🌿', '✨'] },
  'nero+verde':    { hex: '#14532D', tint: '#F0FDF4', emoji: '🌲', title: 'È nato il VERDE PINO! 🌲', desc: 'Verde e Nero creano il colore degli alberi alti della montagna!', speech: 'Magia! Verde più Nero fa Verde Pino!', sparkles: ['🌲', '⭐', '✨'] },
  'nero+viola':    { hex: '#4C1D95', tint: '#F5F3FF', emoji: '🪐', title: 'È nato il VIOLA GALASSIA! 🪐', desc: 'Viola e Nero aprono un viaggio magico tra i pianeti della galassia!', speech: 'Magia! Viola più Nero fa Viola Galassia!', sparkles: ['🪐', '🚀', '⭐'] },
  'nero+nero':     { hex: '#0F172A', tint: '#E2E8F0', emoji: '🚀', title: 'NERO SPAZIO! 🚀', desc: 'Due gocce di Nero creano lo spazio profondo dove volano i razzi!', speech: 'Nero più Nero fa lo spazio con i razzi!', sparkles: ['🚀', '🌟', '🪐'] }
};

function playColorMixMagicSfx() {
  if (!sfxEnabled) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;
  const t = ctx.currentTime;
  // Bollicine del pentolone + arpa scintillante!
  [260, 340, 440].forEach((f, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, t + i * 0.065);
    osc.frequency.exponentialRampToValueAtTime(f * 1.9, t + i * 0.065 + 0.08);
    g.gain.setValueAtTime(0.24, t + i * 0.065);
    g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.065 + 0.1);
    osc.connect(g).connect(ctx.destination);
    osc.start(t + i * 0.065);
    osc.stop(t + i * 0.065 + 0.12);
  });
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(f, t + 0.2 + i * 0.055);
    g.gain.setValueAtTime(0.2, t + 0.2 + i * 0.055);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.2 + i * 0.055 + 0.26);
    osc.connect(g).connect(ctx.destination);
    osc.start(t + 0.2 + i * 0.055);
    osc.stop(t + 0.2 + i * 0.055 + 0.28);
  });
}

function renderMixerState() {
  const slot1El = document.getElementById('mix-slot-1');
  const slot2El = document.getElementById('mix-slot-2');
  const label1El = document.getElementById('mix-slot-1-label');
  const label2El = document.getElementById('mix-slot-2-label');

  const applySlotStyle = (slotEl, labelEl, colorKey, emptyLabel) => {
    if (!colorKey) {
      slotEl.classList.remove('filled');
      slotEl.style.backgroundColor = '#ffffff';
      slotEl.style.color = 'var(--ink-muted)';
      labelEl.textContent = emptyLabel;
    } else {
      const pot = MIX_POTS[colorKey] || { label: colorKey.toUpperCase(), hex: '#3298DC', lightText: true };
      slotEl.classList.add('filled');
      slotEl.style.backgroundColor = pot.hex;
      slotEl.style.color = pot.lightText ? '#ffffff' : '#2c2219';
      labelEl.textContent = pot.label;
    }
  };

  applySlotStyle(slot1El, label1El, mixSlot1, '1° Colore');
  applySlotStyle(slot2El, label2El, mixSlot2, '2° Colore');
  slot1El.classList.toggle('is-waiting-next', !mixSlot1);
  slot2El.classList.toggle('is-waiting-next', Boolean(mixSlot1 && !mixSlot2));

  const cardEl = document.getElementById('mix-result-card');
  const previewEl = document.getElementById('mix-result-preview');
  const titleEl = document.getElementById('mix-result-title');
  const descEl = document.getElementById('mix-result-desc');

  if (mixSlot1 && mixSlot2) {
    const sortedPair = [mixSlot1, mixSlot2].sort().join('+');
    const mixOutcome = COLOR_MIX_RULES[sortedPair];

    cardEl.classList.remove('is-magic-pop');
    void cardEl.offsetWidth;
    cardEl.classList.add('is-magic-pop');

    if (mixOutcome && mixOutcome.resultKey && DINO_DATA[mixOutcome.resultKey]) {
      const dinoInfo = DINO_DATA[mixOutcome.resultKey];
      cardEl.style.backgroundColor = dinoInfo.tint;
      cardEl.style.borderColor = dinoInfo.hex;
      previewEl.innerHTML = `<img src="${dinoInfo.image}" alt="${dinoInfo.dinoName}" />`;
    } else if (mixOutcome) {
      cardEl.style.backgroundColor = mixOutcome.tint;
      cardEl.style.borderColor = mixOutcome.hex;
      previewEl.innerHTML = `<div class="mix-magic-orb" style="background:${mixOutcome.hex}">${mixOutcome.emoji}</div>`;
    }

    if (mixOutcome) {
      titleEl.textContent = mixOutcome.title;
      descEl.textContent = mixOutcome.desc;
      playColorMixMagicSfx();
      playMelody([523.25, 659.25, 783.99, 1046.5]);
      speakItalian(mixOutcome.speech);
      addStar(1);

      const rect = cardEl.getBoundingClientRect();
      const sp = mixOutcome.sparkles || ['🌟', '✨', '🎨'];
      spawnSparkle(rect.left + rect.width * 0.28, rect.top + 24, sp[0]);
      spawnSparkle(rect.left + rect.width * 0.50, rect.top + 10, sp[1]);
      spawnSparkle(rect.left + rect.width * 0.72, rect.top + 24, sp[2]);
    }
  } else {
    cardEl.style.backgroundColor = '#ffffff';
    cardEl.style.borderColor = 'var(--border-warm)';
    previewEl.textContent = '🌈';
    titleEl.textContent = mixSlot1 ? 'Scegli il 2° colore!' : 'Pronto per la magia!';
    descEl.textContent = mixSlot1
      ? 'Tocca un altro vasetto di tempera per vedere cosa succede!'
      : 'Tocca due colori tra i 7 vasetti qui sopra per mescolarli insieme.';
  }
}

function pickPrimaryForMix(colorKey) {
  if (mixSlot1 && mixSlot2) {
    mixSlot1 = colorKey;
    mixSlot2 = null;
  } else if (!mixSlot1) {
    mixSlot1 = colorKey;
  } else {
    mixSlot2 = colorKey;
  }

  const pot = MIX_POTS[colorKey] || MIX_POTS.rosso;
  playMarimbaNote(pot.note);
  playSfxTone(pot.note, 0, 0.14);
  if (!mixSlot2) {
    speakItalian(pot.label);
  }
  renderMixerState();
}

function resetMixer() {
  mixSlot1 = null;
  mixSlot2 = null;
  playMarimbaNote(440, 0, 0.2);
  renderMixerState();
}

/* ==========================================================================
   ATTIVITÀ 3: Atelier del Piccolo Pittore (SVG da Colorare)
   ========================================================================== */

const SVG_TEMPLATES = {
  bronto: `
    <svg viewBox="0 0 680 440" xmlns="http://www.w3.org/2000/svg" aria-label="Disegno di Brontosauro da colorare">
      <!-- Cielo -->
      <rect class="colorable-zone" data-part="Cielo" x="0" y="0" width="680" height="320" fill="#F7FBFF" />
      <!-- Sole -->
      <circle class="colorable-zone" data-part="Sole" cx="585" cy="76" r="44" fill="#FFFDF7" stroke="#3B2D23" stroke-width="4" />
      <!-- Nuvola morbida -->
      <path class="colorable-zone" data-part="Nuvola" d="M105 95 C90 95 78 84 78 70 C78 57 88 47 101 46 C108 31 124 22 142 22 C164 22 182 37 186 57 C198 59 208 69 208 81 C208 94 197 95 184 95 Z" fill="#FFFDF7" stroke="#3B2D23" stroke-width="4" stroke-linejoin="round" />
      <!-- Collina lontana -->
      <path class="colorable-zone" data-part="Collina" d="M0 315 Q190 245 370 305 T680 285 L680 440 L0 440 Z" fill="#F3F8EC" stroke="#3B2D23" stroke-width="4" />
      <!-- Prato in primo piano -->
      <path class="colorable-zone" data-part="Prato" d="M0 345 Q340 315 680 350 L680 440 L0 440 Z" fill="#FFFDF7" stroke="#3B2D23" stroke-width="4" />
      <!-- Tronco Albero -->
      <path class="colorable-zone" data-part="Tronco" d="M522 355 L528 215 L558 215 L566 355 Z" fill="#FFFDF7" stroke="#3B2D23" stroke-width="4" stroke-linejoin="round" />
      <!-- Chioma Albero -->
      <path class="colorable-zone" data-part="Foglie dell'albero" d="M485 220 C462 212 455 182 474 166 C470 140 496 122 522 128 C540 108 576 114 588 138 C614 142 624 172 606 192 C616 214 596 234 570 228 Z" fill="#FFFDF7" stroke="#3B2D23" stroke-width="4" stroke-linejoin="round" />
      <!-- Zampe Posteriori in secondo piano -->
      <rect class="colorable-zone" data-part="Zampa" x="235" y="298" width="38" height="72" rx="16" fill="#FFFDF7" stroke="#3B2D23" stroke-width="4" />
      <rect class="colorable-zone" data-part="Zampa" x="348" y="298" width="38" height="72" rx="16" fill="#FFFDF7" stroke="#3B2D23" stroke-width="4" />
      <!-- Corpo Principale Brontosauro -->
      <path class="colorable-zone" data-part="Corpo del Brontosauro" d="M108 328 C148 326 178 300 198 265 C222 225 278 216 332 232 C368 242 384 210 392 146 C397 104 414 82 448 82 C480 82 498 102 496 128 C494 152 470 162 444 158 C434 196 428 258 398 308 L398 368 C398 378 362 378 362 368 L362 328 C330 335 286 335 258 328 L258 368 C258 378 222 378 222 368 L222 320 C182 338 136 346 108 328 Z" fill="#FFFDF7" stroke="#3B2D23" stroke-width="4.5" stroke-linejoin="round" />
      <!-- Pancia Morbida -->
      <path class="colorable-zone" data-part="Pancia" d="M255 326 C288 302 332 302 364 326 C334 334 288 334 255 326 Z" fill="#FFFDF7" stroke="#3B2D23" stroke-width="3.5" />
      <!-- Macchioline sulla schiena -->
      <circle class="colorable-zone" data-part="Macchiolina" cx="272" cy="252" r="14" fill="#FFFDF7" stroke="#3B2D23" stroke-width="3.5" />
      <circle class="colorable-zone" data-part="Macchiolina" cx="308" cy="248" r="11" fill="#FFFDF7" stroke="#3B2D23" stroke-width="3.5" />
      <circle class="colorable-zone" data-part="Macchiolina" cx="244" cy="272" r="10" fill="#FFFDF7" stroke="#3B2D23" stroke-width="3.5" />
      <!-- Occhio e Sorriso Gentile (non colorabili così restano sempre nitidi) -->
      <circle cx="458" cy="112" r="7" fill="#3B2D23" pointer-events="none" />
      <circle cx="460" cy="109" r="2.5" fill="#FFFFFF" pointer-events="none" />
      <circle cx="445" cy="126" r="8" fill="#F8A5A5" opacity="0.7" pointer-events="none" />
      <path d="M466 134 Q480 144 491 133" fill="none" stroke="#3B2D23" stroke-width="3.8" stroke-linecap="round" pointer-events="none" />
      <!-- Fiorellino sul prato -->
      <circle class="colorable-zone" data-part="Fiore" cx="145" cy="390" r="16" fill="#FFFDF7" stroke="#3B2D23" stroke-width="3.5" />
      <circle cx="145" cy="390" r="6" fill="#F9C74F" pointer-events="none" />
    </svg>
  `,
  stego: `
    <svg viewBox="0 0 680 440" xmlns="http://www.w3.org/2000/svg" aria-label="Disegno di Stegosauro da colorare">
      <rect class="colorable-zone" data-part="Cielo" x="0" y="0" width="680" height="330" fill="#F7FBFF" />
      <circle class="colorable-zone" data-part="Sole" cx="115" cy="82" r="46" fill="#FFFDF7" stroke="#3B2D23" stroke-width="4" />
      <path class="colorable-zone" data-part="Prato" d="M0 330 Q340 295 680 335 L680 440 L0 440 Z" fill="#FFFDF7" stroke="#3B2D23" stroke-width="4" />
      <!-- 5 Piastre dorsali grandi e facili da toccare -->
      <path class="colorable-zone" data-part="Piastra" d="M235 208 L256 154 L288 192 Z" fill="#FFFDF7" stroke="#3B2D23" stroke-width="4" stroke-linejoin="round" />
      <path class="colorable-zone" data-part="Piastra" d="M288 190 L322 126 L358 182 Z" fill="#FFFDF7" stroke="#3B2D23" stroke-width="4" stroke-linejoin="round" />
      <path class="colorable-zone" data-part="Piastra" d="M356 184 L396 128 L426 194 Z" fill="#FFFDF7" stroke="#3B2D23" stroke-width="4" stroke-linejoin="round" />
      <path class="colorable-zone" data-part="Piastra" d="M424 196 L464 152 L482 216 Z" fill="#FFFDF7" stroke="#3B2D23" stroke-width="4" stroke-linejoin="round" />
      <path class="colorable-zone" data-part="Piastra" d="M480 220 L516 188 L524 244 Z" fill="#FFFDF7" stroke="#3B2D23" stroke-width="4" stroke-linejoin="round" />
      <!-- Corpo Stegosauro -->
      <path class="colorable-zone" data-part="Corpo dello Stegosauro" d="M136 266 C136 238 164 222 194 228 C212 232 226 218 248 204 C308 168 416 170 486 222 C526 252 562 268 594 262 C578 296 534 314 484 314 L484 368 C484 378 444 378 444 368 L444 324 C392 332 328 332 286 324 L286 368 C286 378 246 378 246 368 L246 312 C214 304 196 290 176 292 C150 294 136 284 136 266 Z" fill="#FFFDF7" stroke="#3B2D23" stroke-width="4.5" stroke-linejoin="round" />
      <!-- Pancia -->
      <path class="colorable-zone" data-part="Pancia" d="M286 322 C334 296 396 296 444 322 C396 332 334 332 286 322 Z" fill="#FFFDF7" stroke="#3B2D23" stroke-width="3.5" />
      <!-- Macchie tonde -->
      <circle class="colorable-zone" data-part="Macchiolina" cx="332" cy="236" r="15" fill="#FFFDF7" stroke="#3B2D23" stroke-width="3.5" />
      <circle class="colorable-zone" data-part="Macchiolina" cx="384" cy="242" r="13" fill="#FFFDF7" stroke="#3B2D23" stroke-width="3.5" />
      <circle class="colorable-zone" data-part="Macchiolina" cx="430" cy="256" r="11" fill="#FFFDF7" stroke="#3B2D23" stroke-width="3.5" />
      <!-- Viso sorridente -->
      <circle cx="176" cy="254" r="6.5" fill="#3B2D23" pointer-events="none" />
      <circle cx="178" cy="251" r="2.2" fill="#FFFFFF" pointer-events="none" />
      <circle cx="192" cy="268" r="7.5" fill="#F8A5A5" opacity="0.7" pointer-events="none" />
      <path d="M150 272 Q165 283 180 273" fill="none" stroke="#3B2D23" stroke-width="3.8" stroke-linecap="round" pointer-events="none" />
      <!-- Girasole -->
      <line x1="585" y1="385" x2="585" y2="305" stroke="#3B2D23" stroke-width="5" />
      <circle class="colorable-zone" data-part="Petali del girasole" cx="585" cy="292" r="28" fill="#FFFDF7" stroke="#3B2D23" stroke-width="4" />
      <circle cx="585" cy="292" r="11" fill="#6D4C3D" pointer-events="none" />
    </svg>
  `,
  tricera: `
    <svg viewBox="0 0 680 440" xmlns="http://www.w3.org/2000/svg" aria-label="Disegno di Triceratopo da colorare">
      <rect class="colorable-zone" data-part="Cielo" x="0" y="0" width="680" height="330" fill="#F7FBFF" />
      <path class="colorable-zone" data-part="Nuvola" d="M470 98 C455 98 444 86 444 72 C444 58 456 48 470 48 C478 32 496 24 514 26 C536 28 550 44 552 62 C566 64 574 76 572 88 C570 98 558 98 544 98 Z" fill="#FFFDF7" stroke="#3B2D23" stroke-width="4" />
      <path class="colorable-zone" data-part="Prato" d="M0 328 Q340 300 680 332 L680 440 L0 440 Z" fill="#FFFDF7" stroke="#3B2D23" stroke-width="4" />
      <!-- Corpo Triceratopo -->
      <path class="colorable-zone" data-part="Corpo del Triceratopo" d="M245 224 C322 198 432 208 486 258 C518 288 552 296 582 286 C566 322 524 336 482 330 L482 372 C482 382 442 382 442 372 L442 336 C394 342 346 342 308 336 L308 372 C308 382 268 382 268 372 L268 318 Z" fill="#FFFDF7" stroke="#3B2D23" stroke-width="4.5" stroke-linejoin="round" />
      <!-- Collare a ventaglio festonato -->
      <path class="colorable-zone" data-part="Collare a ventaglio" d="M214 148 C228 118 268 112 292 134 C318 140 334 174 322 206 C312 238 282 258 252 252 Z" fill="#FFFDF7" stroke="#3B2D23" stroke-width="4.5" stroke-linejoin="round" />
      <!-- Testa dolce -->
      <path class="colorable-zone" data-part="Viso del Triceratopo" d="M138 248 C136 210 172 176 222 176 C264 176 290 206 286 244 C282 278 248 294 202 292 C160 290 140 272 138 248 Z" fill="#FFFDF7" stroke="#3B2D23" stroke-width="4.5" />
      <!-- Cornetti arrotondati non appuntiti -->
      <path class="colorable-zone" data-part="Cornetto" d="M196 184 L182 146 C180 138 192 134 198 142 L216 178 Z" fill="#FFFDF7" stroke="#3B2D23" stroke-width="4" stroke-linejoin="round" />
      <path class="colorable-zone" data-part="Cornetto" d="M232 182 L228 144 C228 136 240 136 244 144 L250 182 Z" fill="#FFFDF7" stroke="#3B2D23" stroke-width="4" stroke-linejoin="round" />
      <path class="colorable-zone" data-part="Cornetto sul naso" d="M150 226 L138 204 C136 198 146 194 152 200 L166 222 Z" fill="#FFFDF7" stroke="#3B2D23" stroke-width="4" stroke-linejoin="round" />
      <!-- Macchie sulla schiena -->
      <circle class="colorable-zone" data-part="Macchiolina" cx="378" cy="252" r="16" fill="#FFFDF7" stroke="#3B2D23" stroke-width="3.5" />
      <circle class="colorable-zone" data-part="Macchiolina" cx="426" cy="266" r="12" fill="#FFFDF7" stroke="#3B2D23" stroke-width="3.5" />
      <!-- Occhio e Sorriso -->
      <circle cx="196" cy="228" r="7" fill="#3B2D23" pointer-events="none" />
      <circle cx="198" cy="225" r="2.5" fill="#FFFFFF" pointer-events="none" />
      <circle cx="212" cy="246" r="8" fill="#F8A5A5" opacity="0.7" pointer-events="none" />
      <path d="M162 262 Q182 276 202 262" fill="none" stroke="#3B2D23" stroke-width="3.8" stroke-linecap="round" pointer-events="none" />
      <!-- Fragolina gigante nel prato -->
      <path class="colorable-zone" data-part="Fragola" d="M102 365 C84 365 78 392 102 408 C126 392 120 365 102 365 Z" fill="#FFFDF7" stroke="#3B2D23" stroke-width="3.8" />
    </svg>
  `
};

const SCALE_NOTES = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5];

function syncUndoColoringButtonUI() {
  const undoBtn = document.getElementById('btn-undo-canvas');
  if (undoBtn) {
    undoBtn.disabled = coloringHistory.length === 0;
  }
}

function undoColoringStroke() {
  if (coloringHistory.length === 0) return;
  const step = coloringHistory.pop();
  if (Array.isArray(step)) {
    step.forEach(({ zone, prevFill }) => {
      if (zone) zone.setAttribute('fill', prevFill);
    });
  } else if (step && step.zone) {
    step.zone.setAttribute('fill', step.prevFill);
  }
  syncUndoColoringButtonUI();
  playSfxTone(440, 0, 0.16);
  playMarimbaNote(440, 0, 0.18);
}

function saveColoringAsPng() {
  const svgEl = document.querySelector('#svg-board-container svg');
  if (!svgEl) return;
  try {
    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svgEl);
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const outCanvas = document.createElement('canvas');
      outCanvas.width = 1360;
      outCanvas.height = 880;
      const ctx = outCanvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, outCanvas.width, outCanvas.height);
      ctx.drawImage(img, 0, 0, outCanvas.width, outCanvas.height);
      URL.revokeObjectURL(url);

      const link = document.createElement('a');
      link.download = `dinocolori-${activeTemplateId}.png`;
      link.href = outCanvas.toDataURL('image/png');
      link.click();

      playSfxTone(783.99, 0, 0.22);
      playMelody([523.25, 659.25, 783.99]);
      showDinoToast('📸 Disegno salvato sul tuo dispositivo!');
    };
    img.src = url;
  } catch (_) {
    showDinoToast('😊 Tocca e tieni premuto sul disegno per salvarlo!');
  }
}

function loadColoringTemplate(templateId) {
  activeTemplateId = templateId;
  coloringHistory = [];
  syncUndoColoringButtonUI();

  document.querySelectorAll('.template-pill[data-template]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.template === templateId);
  });

  const board = document.getElementById('svg-board-container');
  board.innerHTML = SVG_TEMPLATES[templateId];

  board.querySelectorAll('.colorable-zone').forEach((zone) => {
    zone.addEventListener('click', (ev) => {
      const prevFill = zone.getAttribute('fill') || '#FFFDF7';
      if (prevFill !== activeCrayonHex) {
        coloringHistory.push({ zone, prevFill });
        if (coloringHistory.length > 40) coloringHistory.shift();
        syncUndoColoringButtonUI();
      }
      zone.setAttribute('fill', activeCrayonHex);
      const note = SCALE_NOTES[paintStrokeCount % SCALE_NOTES.length];
      paintStrokeCount += 1;
      playSfxTone(note, 0, 0.18);
      playMarimbaNote(note, 0, 0.28);
      spawnSparkle(ev.clientX, ev.clientY, '🎨');

      if (paintStrokeCount % 6 === 0) {
        addStar(1);
      }
    });
  });
}

function applyMagicRainbow() {
  const paletteHexes = ['#43AA65', '#E85349', '#F9C74F', '#3298DC', '#F68B2C', '#9B5DE5', '#F472B6', '#72EFDD'];
  const zones = document.querySelectorAll('#svg-board-container .colorable-zone');
  const snapshot = [];
  zones.forEach((zone, i) => {
    snapshot.push({ zone, prevFill: zone.getAttribute('fill') || '#FFFDF7' });
    const part = zone.dataset.part || '';
    if (part === 'Cielo') {
      zone.setAttribute('fill', '#E0F4FF');
    } else if (part === 'Sole') {
      zone.setAttribute('fill', '#F9C74F');
    } else if (part === 'Prato' || part === 'Collina') {
      zone.setAttribute('fill', '#B8E994');
    } else {
      zone.setAttribute('fill', paletteHexes[i % paletteHexes.length]);
    }
  });
  if (snapshot.length > 0) {
    coloringHistory.push(snapshot);
    syncUndoColoringButtonUI();
  }
  playMelody([523.25, 659.25, 783.99, 1046.5]);
  speakItalian('Che meraviglia! Un dinosauro tutto colorato come un arcobaleno!');
  addStar(1);
}

/* ==========================================================================
   ATTIVITÀ 4: Gioco Dolce — Trova l'Uovo del Dinosauro
   ========================================================================== */

function createEggSvg(hexColor, hatched = false) {
  if (hatched) {
    return `
      <svg width="96" height="108" viewBox="0 0 96 108" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <!-- Guscio inferiore aperto -->
        <path d="M16 62 L30 72 L46 58 L62 72 L80 60 C80 88 66 102 48 102 C30 102 16 88 16 62 Z" fill="${hexColor}" stroke="#3B2D23" stroke-width="3.5" stroke-linejoin="round" />
        <!-- Cucciolo felice che spunta -->
        <circle cx="48" cy="44" r="22" fill="${hexColor}" stroke="#3B2D23" stroke-width="3.5" />
        <circle cx="41" cy="39" r="3.5" fill="#3B2D23" />
        <circle cx="55" cy="39" r="3.5" fill="#3B2D23" />
        <path d="M40 49 Q48 56 56 49" fill="none" stroke="#3B2D23" stroke-width="3" stroke-linecap="round" />
      </svg>
    `;
  }

  return `
    <svg width="96" height="108" viewBox="0 0 96 108" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M48 10 C72 10 84 48 84 70 C84 92 68 102 48 102 C28 102 12 92 12 70 C12 48 24 10 48 10 Z" fill="${hexColor}" stroke="#3B2D23" stroke-width="3.8" />
      <circle cx="36" cy="46" r="8" fill="#FFFFFF" opacity="0.55" />
      <circle cx="60" cy="62" r="10" fill="#FFFFFF" opacity="0.55" />
      <circle cx="38" cy="78" r="6" fill="#FFFFFF" opacity="0.55" />
    </svg>
  `;
}

function startNewEggRound(announce = false) {
  eggRoundSolved = false;
  const allKeys = Object.keys(DINO_DATA);

  // Scegli 4 colori casuali distinti
  const shuffled = [...allKeys].sort(() => Math.random() - 0.5).slice(0, 4);
  targetEggColorKey = shuffled[Math.floor(Math.random() * shuffled.length)];
  const targetData = DINO_DATA[targetEggColorKey];

  const pillEl = document.getElementById('egg-target-pill');
  pillEl.textContent = targetData.colorLabel;
  pillEl.style.backgroundColor = targetData.hex;
  pillEl.style.color = targetEggColorKey === 'giallo' ? '#2c2219' : '#ffffff';
  pillEl.style.textShadow = targetEggColorKey === 'giallo' ? 'none' : '0 1px 2px rgba(0,0,0,0.22)';

  const feedbackEl = document.getElementById('egg-feedback-text');
  feedbackEl.textContent = 'Tocca l’ovetto del colore giusto!';
  feedbackEl.classList.remove('is-success', 'is-hint');

  const nextBtn = document.getElementById('btn-next-egg-round');
  if (nextBtn) nextBtn.classList.remove('cta-next-pulse');

  const gridEl = document.getElementById('eggs-choices-grid');
  gridEl.innerHTML = '';

  shuffled.forEach((colorKey) => {
    const info = DINO_DATA[colorKey];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'egg-choice-btn';
    btn.id = `egg-option-${colorKey}`;
    btn.setAttribute('aria-label', `Uovo ${info.colorLabel}`);
    btn.innerHTML = `
      <div class="egg-art-holder">${createEggSvg(info.hex, false)}</div>
      <span style="font-family:var(--font-display);font-weight:700;font-size:1.08rem;color:var(--ink-heading);">${info.colorLabel}</span>
    `;

    btn.addEventListener('click', (ev) => handleEggChoice(colorKey, btn, ev));
    gridEl.appendChild(btn);
  });

  if (announce) {
    speakItalian(`Dov'è l'uovo di colore ${targetData.colorLabel.toLowerCase()}?`);
  }
}

function handleEggChoice(chosenKey, btnEl, ev) {
  const chosenData = DINO_DATA[chosenKey];
  const targetData = DINO_DATA[targetEggColorKey];
  const feedbackEl = document.getElementById('egg-feedback-text');
  const nextBtn = document.getElementById('btn-next-egg-round');

  if (chosenKey === targetEggColorKey) {
    btnEl.classList.add('hatched-celebrate');
    btnEl.querySelector('.egg-art-holder').innerHTML = createEggSvg(chosenData.hex, true);
    feedbackEl.textContent = `🎉 Bravissimo! Hai trovato l’uovo ${chosenData.colorLabel}: è nato ${chosenData.dinoName}!`;
    feedbackEl.classList.remove('is-hint');
    feedbackEl.classList.add('is-success');
    if (nextBtn) nextBtn.classList.add('cta-next-pulse');

    playSfxTone(783.99, 0, 0.22);
    playMelody([523.25, 659.25, 783.99, 1046.5]);
    speakItalian(`Evviva! Quello è proprio il colore ${chosenData.colorLabel.toLowerCase()}! Ciao piccolo dinosauro!`);
    spawnSparkle(ev.clientX, ev.clientY, '🐣');

    if (!eggRoundSolved) {
      eggRoundSolved = true;
      addStar(1);
      scheduleContinuousAdvance('uova', 2000, () => {
        if (eggRoundSolved) startNewEggRound(true);
      });
    }
  } else {
    btnEl.classList.remove('gentle-wiggle');
    void btnEl.offsetWidth;
    btnEl.classList.add('gentle-wiggle');

    playSfxTone(392.0, 0, 0.18);
    playMarimbaNote(440, 0, 0.24);
    feedbackEl.textContent = `😊 Quello è un bell’uovo ${chosenData.colorLabel}! Prova a cercare quello ${targetData.colorLabel}!`;
    feedbackEl.classList.remove('is-success');
    feedbackEl.classList.add('is-hint');
    speakItalian(`Quello è ${chosenData.colorLabel.toLowerCase()}! Cerchiamo insieme l'uovo ${targetData.colorLabel.toLowerCase()}.`);
  }
}

/* ==========================================================================
   ATTIVITÀ 5: Gioco Riconosci i 18 Animali con Versi Veri Registrati (.mp3)
   ========================================================================== */

const ANIMALS_DATA = [
  {
    id: 'mucca',
    name: 'Mucca',
    articleName: 'la Mucca',
    emoji: '🐮',
    call: 'Muggisce',
    soundUrl: 'sounds/mucca.mp3',
    habitat: '🏡 Fattoria',
    bgTint: '#E8F7EE',
    clue: 'Vive nella fattoria, mangia l’erba verde e ci regala il buon latte bianco!',
    fact: 'La Mucca ha grandi macchie bianche e nere e mastica felice i fili d’erba fresca.'
  },
  {
    id: 'cane',
    name: 'Cane',
    articleName: 'il Cane',
    emoji: '🐶',
    call: 'Abbaia',
    soundUrl: 'sounds/cane.mp3',
    habitat: '🏡 Amici di Casa',
    bgTint: '#FFF3DF',
    clue: 'È un amico fedele e giocherellone che scodinzola felice quando ti vede!',
    fact: 'Il Cane ha un fiuto super speciale e adora correre nei prati insieme agli amici.'
  },
  {
    id: 'gatto',
    name: 'Gatto',
    articleName: 'il Gatto',
    emoji: '🐱',
    call: 'Miagola',
    soundUrl: 'sounds/gatto.mp3',
    habitat: '🏡 Amici di Casa',
    bgTint: '#FFEDE4',
    clue: 'Ha i baffetti morbidi, cammina piano piano sulle zampine e fa le fusa dolci!',
    fact: 'Il Gatto ama fare i pisolini al sole caldo e giocare con i gomitoli colorati.'
  },
  {
    id: 'pecora',
    name: 'Pecora',
    articleName: 'la Pecora',
    emoji: '🐑',
    call: 'Bela',
    soundUrl: 'sounds/pecora.mp3',
    habitat: '🏡 Fattoria',
    bgTint: '#EEF6FF',
    clue: 'Ha un mantello morbido e soffice proprio come una nuvola bianca nel cielo!',
    fact: 'La Pecora vive in compagnia nel prato verde e ci dona la lana calda.'
  },
  {
    id: 'maialino',
    name: 'Maialino',
    articleName: 'il Maialino',
    emoji: '🐷',
    call: 'Grugnisce',
    soundUrl: 'sounds/maialino.mp3',
    habitat: '🏡 Fattoria',
    bgTint: '#FFE9F2',
    clue: 'È tutto rosa e simpatico, con il grugnetto tondo e un buffo codino arricciato!',
    fact: 'Il Maialino è un animale molto intelligente e pulito che ama rinfrescarsi d’estate.'
  },
  {
    id: 'cavallo',
    name: 'Cavallo',
    articleName: 'il Cavallo',
    emoji: '🐴',
    call: 'Nitrisce',
    soundUrl: 'sounds/cavallo.mp3',
    habitat: '🏡 Fattoria',
    bgTint: '#F9EFE6',
    clue: 'Corre veloce e libero nei prati con la lunga criniera che danza nel vento!',
    fact: 'Il Cavallo va ghiotto di mele rosse croccanti e carote arancioni.'
  },
  {
    id: 'gallo',
    name: 'Gallo',
    articleName: 'il Gallo',
    emoji: '🐓',
    call: 'Canta al mattino',
    soundUrl: 'sounds/gallo.mp3',
    habitat: '🏡 Fattoria',
    bgTint: '#FFEAD7',
    clue: 'Ha una bella cresta rossa sulla testa e canta al mattino presto per svegliare la fattoria!',
    fact: 'Il Gallo ha piume coloratissime sulla coda e saluta il sorgere del sole giallo.'
  },
  {
    id: 'gallina',
    name: 'Gallina',
    articleName: 'la Gallina',
    emoji: '🐔',
    call: 'Chioccia',
    soundUrl: 'sounds/gallina.mp3',
    habitat: '🏡 Fattoria',
    bgTint: '#FFF9D6',
    clue: 'Razola allegra sull’aia della fattoria, depone le uova e protegge i suoi pulcini gialli!',
    fact: 'Mamma Gallina tiene al calduccio i pulcini sotto le sue morbide ali.'
  },
  {
    id: 'anatra',
    name: 'Anatra',
    articleName: 'l’Anatra',
    emoji: '🦆',
    call: 'Starnazza',
    soundUrl: 'sounds/anatra.mp3',
    habitat: '💧 Stagno',
    bgTint: '#E3F6FC',
    clue: 'Nuota allegra sull’acqua azzurra dello stagno spingendosi con le zampette arancioni!',
    fact: 'Le piume dell’Anatra sono impermeabili: scivolano sull’acqua senza mai bagnarsi!'
  },
  {
    id: 'rana',
    name: 'Rana',
    articleName: 'la Rana',
    emoji: '🐸',
    call: 'Gracida',
    soundUrl: 'sounds/rana.mp3',
    habitat: '💧 Stagno',
    bgTint: '#E4F9E8',
    clue: 'Tutta verde brillante, fa grandi salti allegri sulle foglie di ninfea nello stagno!',
    fact: 'La Rana sa nuotare benissimo sott’acqua e saltare altissimo con le zampe posteriori.'
  },
  {
    id: 'ape',
    name: 'Ape',
    articleName: 'l’Ape',
    emoji: '🐝',
    call: 'Ronza tra i fiori',
    soundUrl: 'sounds/ape.mp3',
    habitat: '🌻 Prato Fiorito',
    bgTint: '#FFF7CE',
    clue: 'Porta un vestitino a strisce gialle e nere e vola di fiore in fiore per fare il miele!',
    fact: 'Le Api sono preziose amiche dei fiori: aiutano le piante a far nascere la frutta!'
  },
  {
    id: 'uccellino',
    name: 'Uccellino',
    articleName: 'l’Uccellino',
    emoji: '🐦',
    call: 'Cinguetta',
    soundUrl: 'sounds/uccellino.mp3',
    habitat: '🌳 Alberi e Bosco',
    bgTint: '#E5F7F0',
    clue: 'Vola leggero tra i rami verdi degli alberi e canta dolci melodie primaverili!',
    fact: 'Gli Uccellini costruiscono morbidi nidi tra le foglie per i loro piccoli.'
  },
  {
    id: 'gufo',
    name: 'Gufo',
    articleName: 'il Gufo',
    emoji: '🦉',
    call: 'Canta di notte',
    soundUrl: 'sounds/gufo.mp3',
    habitat: '🌙 Bosco di Notte',
    bgTint: '#EDE8FF',
    clue: 'Ha due occhioni grandi e rotondi per vedere al buio e canta piano dal ramo della quercia!',
    fact: 'Il Gufo sa ruotare la testa quasi tutto intorno ed è il saggio amico del bosco.'
  },
  {
    id: 'asinello',
    name: 'Asinello',
    articleName: 'l’Asinello',
    emoji: '🫏',
    call: 'Raglia',
    soundUrl: 'sounds/asinello.mp3',
    habitat: '🏡 Fattoria',
    bgTint: '#F2EFE9',
    clue: 'Ha il pelo grigio morbido, lunghe orecchie simpatiche e cammina sicuro sui sentieri di collina!',
    fact: 'L’Asinello è un animale dolcissimo, paziente e molto affettuoso con i bambini.'
  },
  {
    id: 'capretta',
    name: 'Capretta',
    articleName: 'la Capretta',
    emoji: '🐐',
    call: 'Bela allegra',
    soundUrl: 'sounds/capretta.mp3',
    habitat: '🏡 Fattoria e Pascolo',
    bgTint: '#F7F2E4',
    clue: 'Saltella agile sulle rocce e nei pascoli verdi della fattoria brucando erbetta e fiori!',
    fact: 'Le Caprette sono curiose ed equilibriste: sanno arrampicarsi ovunque senza scivolare!'
  },
  {
    id: 'delfino',
    name: 'Delfino',
    articleName: 'il Delfino',
    emoji: '🐬',
    call: 'Fischia nel mare',
    soundUrl: 'sounds/delfino.mp3',
    habitat: '🌊 Mare Blu',
    bgTint: '#DFF3FF',
    clue: 'Nuota veloce e fa salti acrobatici tra le onde spumeggianti del mare blu!',
    fact: 'I Delfini parlano sott’acqua con allegri fischi e vivono insieme in grandi gruppi amici.'
  },
  {
    id: 'elefante',
    name: 'Elefante',
    articleName: 'l’Elefante',
    emoji: '🐘',
    call: 'Barrisce',
    soundUrl: 'sounds/elefante.mp3',
    habitat: '🌍 Savana',
    bgTint: '#EAF0F8',
    clue: 'È un gigante gentile con grandi orecchie e una lunga proboscide per spruzzare l’acqua!',
    fact: 'L’Elefante usa la proboscide come una doccia fresca e per raccogliere frutta e foglie.'
  },
  {
    id: 'pinguino',
    name: 'Pinguino',
    articleName: 'il Pinguino',
    emoji: '🐧',
    call: 'Chiama gli amici',
    soundUrl: 'sounds/pinguino.mp3',
    habitat: '❄️ Ghiacci Polari',
    bgTint: '#E6F4FF',
    clue: 'Indossa un elegante vestito bianco e nero, cammina dondolando sul ghiaccio e nuota benissimo!',
    fact: 'Il Pinguino è un uccello che non vola nel cielo, ma sott’acqua sfreccia come un pesciolino!'
  },
  {
    id: 'leone',
    name: 'Leone',
    articleName: 'il Leone',
    emoji: '🦁',
    call: 'Ruggisce',
    soundUrl: 'sounds/leone.mp3',
    habitat: '🌍 Savana',
    bgTint: '#FFF1D6',
    clue: 'Ha una grande criniera dorata come il sole e fa un potente ruggito nella savana!',
    fact: 'Il Leone ama riposare all’ombra degli alberi con tutta la sua grande famiglia di leoncini.'
  },
  {
    id: 'lupo',
    name: 'Lupo',
    articleName: 'il Lupo',
    emoji: '🐺',
    call: 'Ulula alla luna',
    soundUrl: 'sounds/lupo.mp3',
    habitat: '🌲 Bosco e Montagna',
    bgTint: '#E8EDF5',
    clue: 'Vive in branco tra i boschi di montagna e canta un lungo ululato per chiamare i compagni!',
    fact: 'I Lupi sono grandi camminatori e si parlano da lontano cantando tutti insieme.'
  },
  {
    id: 'orso',
    name: 'Orso',
    articleName: 'l’Orso',
    emoji: '🐻',
    call: 'Brontola dolce',
    soundUrl: 'sounds/orso.mp3',
    habitat: '🌲 Bosco e Montagna',
    bgTint: '#F5E9DC',
    clue: 'Grande, peloso e goloso di miele e mirtilli, d’inverno fa un lungo pisolino nella tana!',
    fact: 'L’Orso ha una folta pelliccia marrone e sa nuotare benissimo nei fiumi freschi di montagna.'
  },
  {
    id: 'tigre',
    name: 'Tigre',
    articleName: 'la Tigre',
    emoji: '🐯',
    call: 'Ruggisce nella giungla',
    soundUrl: 'sounds/tigre.mp3',
    habitat: '🌴 Giungla',
    bgTint: '#FFE8D4',
    clue: 'Ha un bellissimo mantello arancione a strisce nere e adora fare il bagno nei fiumi della giungla!',
    fact: 'Ogni Tigre ha un disegno di strisce unico al mondo, proprio come le nostre impronte digitali!'
  },
  {
    id: 'scimmia',
    name: 'Scimmia',
    articleName: 'la Scimmia',
    emoji: '🐵',
    call: 'Chiacchiera allegra',
    soundUrl: 'sounds/scimmia.mp3',
    habitat: '🌴 Giungla',
    bgTint: '#F9EBD9',
    clue: 'Salta agile da un ramo all’altro tra le liane della giungla e va ghiotta di banane gialle!',
    fact: 'Le Scimmie usano anche la lunga coda per tenersi in equilibrio in cima agli alberi.'
  },
  {
    id: 'pappagallo',
    name: 'Pappagallo',
    articleName: 'il Pappagallo',
    emoji: '🦜',
    call: 'Fischia e chiacchiera',
    soundUrl: 'sounds/pappagallo.mp3',
    habitat: '🌴 Giungla',
    bgTint: '#E4FCE8',
    clue: 'Ha piume rosse, verdi, gialle e blu come l’arcobaleno e sa imitare suoni e parole!',
    fact: 'Il Pappagallo ha un becco curvo fortissimo con cui apre noci e semi croccanti.'
  },
  {
    id: 'ippopotamo',
    name: 'Ippopotamo',
    articleName: 'l’Ippopotamo',
    emoji: '🦛',
    call: 'Sbuffa nell’acqua',
    soundUrl: 'sounds/ippopotamo.mp3',
    habitat: '🌍 Savana',
    bgTint: '#EFE9F7',
    clue: 'È grande e rotondo, passa il giorno immerso nel fiume fresco tenendo fuori solo naso e orecchie!',
    fact: 'Anche se è grandissimo, sott’acqua l’Ippopotamo cammina leggero sul fondo del fiume.'
  },
  {
    id: 'coccodrillo',
    name: 'Coccodrillo',
    articleName: 'il Coccodrillo',
    emoji: '🐊',
    call: 'Brontola nel fiume',
    soundUrl: 'sounds/coccodrillo.mp3',
    habitat: '🌴 Giungla',
    bgTint: '#E3F5DF',
    clue: 'Tutto verde con una lunga coda squamosa, prende il sole sulla riva e nuota a pelo d’acqua!',
    fact: 'I Coccodrilli esistono fin dal tempo dei dinosauri e mamma coccodrillo trasporta piano i piccoli!'
  },
  {
    id: 'balena',
    name: 'Balena',
    articleName: 'la Balena',
    emoji: '🐋',
    call: 'Canta negli abissi',
    soundUrl: 'sounds/balena.mp3',
    habitat: '🌊 Mare Blu',
    bgTint: '#DCF0FF',
    clue: 'È il gigante buono dell’oceano: fa uno spruzzo d’acqua sul dorso e intona canti magici sottomarini!',
    fact: 'Il canto melodioso della Balena megattera viaggia per chilometri nell’acqua blu.'
  },
  {
    id: 'foca',
    name: 'Foca',
    articleName: 'la Foca',
    emoji: '🦭',
    call: 'Abbaia e sbuffa',
    soundUrl: 'sounds/foca.mp3',
    habitat: '❄️ Ghiacci Polari',
    bgTint: '#E8F4FA',
    clue: 'Ha lunghi baffi simpatici, batte le pinne allegra sugli scogli e fa capriole sott’acqua!',
    fact: 'I cuccioli di Foca nascono con una pelliccia morbidissima che li tiene sempre al caldo.'
  },
  {
    id: 'aquila',
    name: 'Aquila',
    articleName: 'l’Aquila',
    emoji: '🦅',
    call: 'Fischia in alto',
    soundUrl: 'sounds/aquila.mp3',
    habitat: '⛰️ Montagna',
    bgTint: '#F4ECE1',
    clue: 'Apre due ali grandissime per veleggiare in alto sopra le cime innevate delle montagne!',
    fact: 'L’Aquila ha una vista super acuta e riesce a vedere un fiorellino anche da lontanissimo!'
  },
  {
    id: 'tacchino',
    name: 'Tacchino',
    articleName: 'il Tacchino',
    emoji: '🦃',
    call: 'Fa glu-glu-glu',
    soundUrl: 'sounds/tacchino.mp3',
    habitat: '🏡 Fattoria',
    bgTint: '#FCECE3',
    clue: 'Passeggia fiero nel cortile della fattoria aprendo la coda a ruota e facendo un buffo glu-glu!',
    fact: 'Il Tacchino gonfia le piume come un grande ventaglio per salutare tutta l’aia.'
  },
  {
    id: 'pavone',
    name: 'Pavone',
    articleName: 'il Pavone',
    emoji: '🦚',
    call: 'Richiama dal giardino',
    soundUrl: 'sounds/pavone.mp3',
    habitat: '🏡 Fattoria',
    bgTint: '#E0FAF5',
    clue: 'Apre una coda meravigliosa a ventaglio tutta blu, verde e dorata piena di occhietti brillanti!',
    fact: 'Le piume del Pavone cambiano sfumatura tra il blu e il verde smeraldo sotto i raggi del sole.'
  },
  {
    id: 'oca',
    name: 'Oca',
    articleName: 'l’Oca',
    emoji: '🪿',
    call: 'Starnazza forte',
    soundUrl: 'sounds/oca.mp3',
    habitat: '🏡 Fattoria',
    bgTint: '#F2F7FA',
    clue: 'Tutta bianca con il collo lungo e il becco arancione, cammina in fila indiana coi suoi piccoli!',
    fact: 'Le Oche sono bravissime guardiane della fattoria e volano in cielo formando una grande V!'
  },
  {
    id: 'cigno',
    name: 'Cigno',
    articleName: 'il Cigno',
    emoji: '🦢',
    call: 'Soffia e chiama',
    soundUrl: 'sounds/cigno.mp3',
    habitat: '💧 Stagno',
    bgTint: '#ECF6FF',
    clue: 'Elegante e bianchissimo con il lungo collo curvo, scivola silenzioso come una barchetta sul lago!',
    fact: 'Quando due Cigni si salutano sull’acqua avvicinano i colli formando un bel cuoricino!'
  },
  {
    id: 'fenicottero',
    name: 'Fenicottero',
    articleName: 'il Fenicottero',
    emoji: '🦩',
    call: 'Chiacchiera in laguna',
    soundUrl: 'sounds/fenicottero.mp3',
    habitat: '🌊 Laguna Rosa',
    bgTint: '#FFE8F2',
    clue: 'Ha piume tutte rosa e sta in equilibrio su una zampa sola nell’acqua bassa della laguna!',
    fact: 'I Fenicotteri diventano di questo bel colore rosa grazie ai piccoli gamberetti di cui si nutrono!'
  },
  {
    id: 'colomba',
    name: 'Colomba',
    articleName: 'la Colomba',
    emoji: '🕊️',
    call: 'Tuba dolce',
    soundUrl: 'sounds/colomba.mp3',
    habitat: '🌳 Alberi e Bosco',
    bgTint: '#F4F8FF',
    clue: 'Tutta candida e leggera, vola in cielo portando pace e fa un dolce tubare tra i rami!',
    fact: 'Le Colombe hanno un senso dell’orientamento speciale: ritrovano sempre la strada verso il nido!'
  },
  {
    id: 'cuculo',
    name: 'Cuculo',
    articleName: 'il Cuculo',
    emoji: '🐤',
    call: 'Canta Cu-cù!',
    soundUrl: 'sounds/cuculo.mp3',
    habitat: '🌲 Bosco',
    bgTint: '#FFF8D9',
    clue: 'Nascosto tra le foglie verdi di primavera, fa il canto più simpatico del bosco: cu-cù, cu-cù!',
    fact: 'Il canto del Cuculo annuncia l’arrivo della bella stagione ed ha ispirato gli orologi a cucù!'
  },
  {
    id: 'grillo',
    name: 'Grillo',
    articleName: 'il Grillo',
    emoji: '🦗',
    call: 'Frinisce la sera',
    soundUrl: 'sounds/grillo.mp3',
    habitat: '🌻 Prato di Sera',
    bgTint: '#E9F8E4',
    clue: 'Piccolino e salterino nell’erba estiva, suona una musichetta allegra strofinando le ali sotto le stelle!',
    fact: 'Il Grillo suona come un minuscolo violino per dare la buonanotte a tutto il prato.'
  },
  {
    id: 'volpe',
    name: 'Volpe',
    articleName: 'la Volpe',
    emoji: '🦊',
    call: 'Squittisce nel bosco',
    soundUrl: 'sounds/volpe.mp3',
    habitat: '🌲 Bosco',
    bgTint: '#FFECDF',
    clue: 'Furba e veloce, ha il pelo arancione brillante e una grande coda soffice con la punta bianca!',
    fact: 'Quando fa freddo la Volpe arrotola la sua morbida coda intorno al musetto come una sciarpa calda.'
  },
  {
    id: 'cervo',
    name: 'Cervo',
    articleName: 'il Cervo',
    emoji: '🦌',
    call: 'Bramisce tra i monti',
    soundUrl: 'sounds/cervo.mp3',
    habitat: '🌲 Bosco e Montagna',
    bgTint: '#F6EDE2',
    clue: 'Porta sul capo grandi palchi ramificati come i rami di un albero ed è il nobile re della foresta!',
    fact: 'Ogni primavera al Cervo ricrescono i suoi maestosi palchi e salta agile nelle radure.'
  },
  {
    id: 'scoiattolo',
    name: 'Scoiattolo',
    articleName: 'lo Scoiattolo',
    emoji: '🐿️',
    call: 'Squittisce tra i rami',
    soundUrl: 'sounds/scoiattolo.mp3',
    habitat: '🌳 Alberi e Bosco',
    bgTint: '#FAEEE0',
    clue: 'Piccolo acrobata con una codona folta, corre su e giù per i tronchi facendo provvista di ghiande e nocciole!',
    fact: 'Nascondendo le ghiande nella terra, lo Scoiattolo aiuta a far nascere tanti nuovi alberelli nel bosco!'
  }
];

let animalDeckQueue = [];
let currentTargetAnimal = ANIMALS_DATA[0];
let currentAnimalChoices = [];
let discoveredAnimalIds = new Set();
let riddleOnlyMode = false;
let animalRoundSolved = false;

const realAnimalAudio = new Audio();
realAnimalAudio.preload = 'auto';
let activeAudioHighlightEl = null;

function stopRealAnimalSound() {
  try {
    realAnimalAudio.onended = null;
    realAnimalAudio.onerror = null;
    realAnimalAudio.pause();
    realAnimalAudio.currentTime = 0;
  } catch (_) {}
  if (activeAudioHighlightEl) {
    activeAudioHighlightEl.classList.remove('is-playing-audio');
    activeAudioHighlightEl = null;
  }
}

function playRealAnimalSound(animal, highlightEl = null, afterCallback = null) {
  if (!sfxEnabled || !animal) {
    if (afterCallback && audioEnabled) afterCallback();
    return;
  }

  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  stopRealAnimalSound();

  if (highlightEl) {
    activeAudioHighlightEl = highlightEl;
    highlightEl.classList.add('is-playing-audio');
  }

  realAnimalAudio.src = animal.soundUrl;
  realAnimalAudio.onended = () => {
    if (activeAudioHighlightEl) {
      activeAudioHighlightEl.classList.remove('is-playing-audio');
      activeAudioHighlightEl = null;
    }
    if (afterCallback && audioEnabled) {
      afterCallback();
    }
  };
  realAnimalAudio.onerror = () => {
    if (activeAudioHighlightEl) {
      activeAudioHighlightEl.classList.remove('is-playing-audio');
      activeAudioHighlightEl = null;
    }
    if (afterCallback && audioEnabled) {
      afterCallback();
    }
  };

  const playPromise = realAnimalAudio.play();
  if (playPromise && typeof playPromise.catch === 'function') {
    playPromise.catch(() => {
      if (activeAudioHighlightEl) {
        activeAudioHighlightEl.classList.remove('is-playing-audio');
        activeAudioHighlightEl = null;
      }
      if (afterCallback && audioEnabled) {
        afterCallback();
      }
    });
  }
}

function preloadRoundAnimalSounds(animals) {
  animals.forEach((a) => {
    const link = new Audio();
    link.preload = 'auto';
    link.src = a.soundUrl;
  });
}

function refillAnimalDeck() {
  animalDeckQueue = [...ANIMALS_DATA].sort(() => Math.random() - 0.5);
}

function updateAnimalProgressUI() {
  const countEl = document.getElementById('animal-discovered-count');
  if (countEl) countEl.textContent = `${discoveredAnimalIds.size} / ${ANIMALS_DATA.length}`;
  syncProgressStatsUI();
}

function announceCurrentAnimalClue() {
  if (!currentTargetAnimal) return;
  const callBtn = document.getElementById('btn-play-real-call');
  playRealAnimalSound(currentTargetAnimal, callBtn, () => {
    if (riddleOnlyMode && !animalRoundSolved) {
      speakItalian(`${currentTargetAnimal.clue} Indovina chi è!`);
    } else {
      speakItalian(`${currentTargetAnimal.clue} Tocca ${currentTargetAnimal.articleName}!`);
    }
  });
}

function renderAnimalClueBanner() {
  document.getElementById('animal-clue-sound').textContent = `🔊 ${currentTargetAnimal.call}`;
  document.getElementById('animal-clue-habitat').textContent = currentTargetAnimal.habitat;

  const questionEl = document.getElementById('animal-clue-text');
  if (riddleOnlyMode && !animalRoundSolved) {
    questionEl.innerHTML = `${currentTargetAnimal.clue} <strong>Chi fa questo verso?</strong>`;
  } else {
    questionEl.innerHTML = `${currentTargetAnimal.clue} Tocca <strong style="text-transform:uppercase;">${currentTargetAnimal.articleName}</strong>!`;
  }
}

function renderAnimalChoiceCards() {
  const gridEl = document.getElementById('animal-choices-grid');
  gridEl.innerHTML = '';

  currentAnimalChoices.forEach((animal) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'animal-card-btn';
    btn.id = `animal-choice-${animal.id}`;
    btn.setAttribute('aria-label', animal.name);

    const showLabel = !riddleOnlyMode || animalRoundSolved;
    btn.innerHTML = `
      <div class="animal-medallion" style="background:${animal.bgTint};" aria-hidden="true">${animal.emoji}</div>
      <span class="animal-card-name">${showLabel ? animal.name : '❓ Chi sono?'}</span>
      <span class="animal-card-sound">${showLabel ? `🔊 ${animal.call}` : animal.habitat}</span>
    `;

    btn.addEventListener('click', (ev) => handleAnimalChoice(animal, btn, ev));
    gridEl.appendChild(btn);
  });
}

function startNewAnimalRound(announce = false) {
  animalRoundSolved = false;
  if (animalDeckQueue.length === 0) {
    refillAnimalDeck();
  }

  currentTargetAnimal = animalDeckQueue.pop();

  const distractors = ANIMALS_DATA
    .filter((a) => a.id !== currentTargetAnimal.id)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);

  currentAnimalChoices = [currentTargetAnimal, ...distractors].sort(() => Math.random() - 0.5);
  preloadRoundAnimalSounds(currentAnimalChoices);

  renderAnimalClueBanner();
  renderAnimalChoiceCards();
  const feedbackEl = document.getElementById('animal-feedback-text');
  feedbackEl.textContent = 'Ascolta il verso vero e tocca l’animale giusto!';
  feedbackEl.classList.remove('is-success', 'is-hint');

  const nextBtn = document.getElementById('btn-next-animal-round');
  if (nextBtn) nextBtn.classList.remove('cta-next-pulse');

  if (announce) {
    announceCurrentAnimalClue();
  }
}

function handleAnimalChoice(chosenAnimal, btnEl, ev) {
  const feedbackEl = document.getElementById('animal-feedback-text');
  const nextBtn = document.getElementById('btn-next-animal-round');

  if (chosenAnimal.id === currentTargetAnimal.id) {
    const wasAlreadySolved = animalRoundSolved;
    animalRoundSolved = true;

    if (riddleOnlyMode) {
      const nameSpan = btnEl.querySelector('.animal-card-name');
      const soundSpan = btnEl.querySelector('.animal-card-sound');
      if (nameSpan) nameSpan.textContent = chosenAnimal.name;
      if (soundSpan) soundSpan.textContent = `🔊 ${chosenAnimal.call}`;
    }

    btnEl.classList.add('animal-correct');
    discoveredAnimalIds.add(chosenAnimal.id);
    updateAnimalProgressUI();
    saveAppProgress();
    renderAnimalAtlas();

    const allDone = discoveredAnimalIds.size === ANIMALS_DATA.length && !wasAlreadySolved;
    feedbackEl.textContent = allDone
      ? `🏆 Evviva! Hai conosciuto tutti i ${ANIMALS_DATA.length} amici animali! ${chosenAnimal.fact}`
      : `🎉 Sì, è proprio ${chosenAnimal.articleName}! ${chosenAnimal.fact}`;
    feedbackEl.classList.remove('is-hint');
    feedbackEl.classList.add('is-success');
    if (nextBtn) nextBtn.classList.add('cta-next-pulse');

    spawnSparkle(ev.clientX, ev.clientY, chosenAnimal.emoji);
    if (!wasAlreadySolved) {
      addStar(1);
      scheduleContinuousAdvance('animali', 2400, () => {
        if (animalRoundSolved) startNewAnimalRound(true);
      });
    }

    playRealAnimalSound(chosenAnimal, btnEl, () => {
      speakItalian(
        allDone
          ? `Campione! È proprio ${chosenAnimal.articleName}! Hai scoperto tutti i quaranta animali!`
          : `Evviva! È proprio ${chosenAnimal.articleName}! ${chosenAnimal.fact}`
      );
    });
  } else {
    btnEl.classList.remove('gentle-wiggle');
    void btnEl.offsetWidth;
    btnEl.classList.add('gentle-wiggle');

    feedbackEl.textContent = `😊 Hai toccato ${chosenAnimal.articleName} (ascolta il suo verso!). Poi premi "Verso Vero" per cercare l'altro animale!`;
    feedbackEl.classList.remove('is-success');
    feedbackEl.classList.add('is-hint');
    playRealAnimalSound(chosenAnimal, btnEl, () => {
      speakItalian(
        `Quello era il verso che fa ${chosenAnimal.articleName}! Cerchiamo insieme ${
          riddleOnlyMode ? 'l’altro animale' : currentTargetAnimal.articleName
        }!`
      );
    });
  }
}

let currentAtlasHabitatFilter = 'tutti';

function matchesAtlasHabitatFilter(animal, filterKey) {
  if (!filterKey || filterKey === 'tutti') return true;
  const h = animal.habitat || '';
  if (filterKey === 'fattoria') {
    return h.includes('Fattoria') || h.includes('Casa');
  }
  if (filterKey === 'bosco') {
    return h.includes('Bosco') || h.includes('Montagna');
  }
  if (filterKey === 'stagno') {
    return h.includes('Stagno') || h.includes('Prato');
  }
  if (filterKey === 'mondo') {
    return (
      h.includes('Mare') ||
      h.includes('Savana') ||
      h.includes('Giungla') ||
      h.includes('Ghiacci') ||
      h.includes('Laguna')
    );
  }
  return true;
}

function setAtlasHabitatFilter(filterKey, playTone = true) {
  currentAtlasHabitatFilter = filterKey || 'tutti';
  document.querySelectorAll('#atlas-habitat-submenu [data-habitat-filter]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.habitatFilter === currentAtlasHabitatFilter);
  });
  if (playTone) playMarimbaNote(659.25, 0, 0.18);
  renderAnimalAtlas();
}

function renderAnimalAtlas() {
  const atlasGrid = document.getElementById('animal-atlas-grid');
  if (!atlasGrid) return;
  atlasGrid.innerHTML = '';

  const filteredAnimals = ANIMALS_DATA.filter((a) =>
    matchesAtlasHabitatFilter(a, currentAtlasHabitatFilter)
  );

  filteredAnimals.forEach((animal) => {
    const discovered = discoveredAnimalIds.has(animal.id);
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `atlas-animal-card${discovered ? ' is-discovered' : ''}`;
    card.id = `atlas-card-${animal.id}`;
    card.innerHTML = `
      ${discovered ? '<span class="atlas-star-corner" title="Scoperto!">⭐</span>' : ''}
      <div class="atlas-medallion" style="background:${animal.bgTint};" aria-hidden="true">${animal.emoji}</div>
      <span class="atlas-name">${animal.name}</span>
      <span class="atlas-call">🔊 ${animal.call}</span>
    `;

    card.addEventListener('click', (ev) => {
      const wasNew = !discoveredAnimalIds.has(animal.id);
      discoveredAnimalIds.add(animal.id);
      updateAnimalProgressUI();
      if (wasNew) saveAppProgress();
      card.classList.add('is-discovered');
      if (!card.querySelector('.atlas-star-corner')) {
        card.insertAdjacentHTML('afterbegin', '<span class="atlas-star-corner" title="Scoperto!">⭐</span>');
      }
      spawnSparkle(ev.clientX, ev.clientY, animal.emoji);
      playRealAnimalSound(animal, card, () => {
        speakItalian(`${animal.name}! ${animal.fact}`);
      });
    });

    atlasGrid.appendChild(card);
  });
}

function syncRiddleToggleButtonUI() {
  const riddleBtn = document.getElementById('btn-toggle-riddle-only');
  if (!riddleBtn) return;
  riddleBtn.setAttribute('aria-pressed', String(riddleOnlyMode));
  riddleBtn.classList.toggle('is-active', riddleOnlyMode);
  riddleBtn.textContent = riddleOnlyMode ? '🧩 Sfida Indovinello: ON' : '🧩 Sfida Indovinello: OFF';
}

function applyAnimalModeFromSubmenu(mode, forceRiddleOnly = false, announce = true) {
  stopRealAnimalSound();
  const isQuiz = mode === 'quiz';
  if (isQuiz) {
    riddleOnlyMode = Boolean(forceRiddleOnly);
    syncRiddleToggleButtonUI();
    renderAnimalClueBanner();
    renderAnimalChoiceCards();
  }
  document.getElementById('btn-animal-mode-quiz').classList.toggle('is-active', isQuiz);
  document.getElementById('btn-animal-mode-atlas').classList.toggle('is-active', !isQuiz);
  document.getElementById('animal-quiz-view').hidden = !isQuiz;
  document.getElementById('animal-atlas-view').hidden = isQuiz;

  if (!isQuiz) {
    renderAnimalAtlas();
    if (announce) {
      speakItalian('Ecco tutti i quaranta animali! Filtra per ambiente o toccane uno per sentire il suo vero verso.');
    }
  } else if (announce) {
    announceCurrentAnimalClue();
  }
}

function setAnimalSubmode(mode) {
  const isQuiz = mode === 'quiz';
  const mappedSubKey = !isQuiz ? 'animali-atlante' : 'animali-quiz';
  if (currentWorldKey === 'dinosauri') {
    currentSubItemKey = mappedSubKey;
    lastSubItemByWorld.dinosauri = mappedSubKey;
    renderContextualSubmenu();
  }
  playMarimbaNote(587.33, 0, 0.22);
  applyAnimalModeFromSubmenu(mode, riddleOnlyMode, true);
}

/* ==========================================================================
   ATTIVITÀ 6: Spidey e Tutti i Suoi Fantastici Personaggi (24 Eroi e Birbanti!)
   ========================================================================== */

const SPIDEY_HEROES = {
  spidey: {
    id: 'spidey',
    role: 'eroe',
    emoji: '🕷️',
    title: 'Spidey (Peter Parker)',
    shortName: 'Spidey',
    tagLabel: 'Squadra Ragno',
    colorsLabel: 'Colori: ROSSO e BLU',
    colorsShort: 'Rosso e Blu',
    dot1: '#E85349',
    dot2: '#3298DC',
    pillBg: 'hsl(4, 86%, 95%)',
    pillBorder: '#E85349',
    cardTint: 'hsl(202, 92%, 94%)',
    sfxId: 'spidey',
    sfxType: 'web',
    actionIcon: '🕸️',
    actionLabel: 'Ragnatela Amica!',
    tapHint: '🕸️ Toccami per la ragnatela!',
    sparkle1: '🕸️',
    sparkle2: '🕷️',
    desc: 'Spidey è il leader gentile della Squadra Ragno! Con il suo costume rosso e blu e il simpatico robottino rosso TRACE-E, lancia morbide ragnatele per aiutare tutti in città!',
    speech: 'Ciao, sono Spidey! I miei colori sono il Rosso e il Blu. Insieme al mio robottino rosso Treisi aiutiamo sempre tutti gli amici!',
    gadgets: ['🤖 Amico TRACE-E', '🕸️ Ragnatela morbida', '🤝 Sempre gentile'],
    missionPrompt: 'Un gattino arancione è rimasto su un ramo alto! Chi usa una morbida amaca di ragnatela ROSSA e BLU insieme al robottino TRACE-E?',
    missionSpeech: 'Uebster chiama la squadra! Un gattino è rimasto su un ramo alto: chi usa la ragnatela rossa e blu per aiutarlo?',
    svg: `
      <svg viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg" aria-label="Spidey e TRACE-E">
        <rect width="360" height="270" fill="#E9F5FF" />
        <g stroke="#BBDDF9" stroke-width="2.5" fill="none">
          <circle cx="65" cy="55" r="24" /><circle cx="65" cy="55" r="44" />
          <line x1="21" y1="55" x2="109" y2="55" /><line x1="65" y1="11" x2="65" y2="99" />
          <line x1="34" y1="24" x2="96" y2="86" /><line x1="96" y1="24" x2="34" y2="86" />
        </g>
        <path d="M96 270 C98 206 132 184 175 184 C218 184 252 206 254 270 Z" fill="#3298DC" stroke="#2D231E" stroke-width="4" />
        <path d="M136 188 L214 188 L202 270 L148 270 Z" fill="#E85349" stroke="#2D231E" stroke-width="4" />
        <circle cx="175" cy="228" r="9" fill="#2D231E" />
        <circle cx="175" cy="215" r="6" fill="#2D231E" />
        <ellipse cx="175" cy="122" rx="68" ry="64" fill="#E85349" stroke="#2D231E" stroke-width="4.5" />
        <line x1="175" y1="58" x2="175" y2="186" stroke="#B83229" stroke-width="2.5" />
        <path d="M122 86 Q175 104 228 86" fill="none" stroke="#B83229" stroke-width="2.5" />
        <path d="M114 152 Q175 138 236 152" fill="none" stroke="#B83229" stroke-width="2.5" />
        <path d="M124 126 C120 96 154 90 166 116 C168 134 138 144 124 126 Z" fill="#FFFFFF" stroke="#2D231E" stroke-width="5" stroke-linejoin="round" />
        <path d="M226 126 C230 96 196 90 184 116 C182 134 212 144 226 126 Z" fill="#FFFFFF" stroke="#2D231E" stroke-width="5" stroke-linejoin="round" />
        <g transform="translate(284, 198)">
          <path d="M-28 22 L-38 38 M28 22 L38 38 M-22 28 L-26 44 M22 28 L26 44" stroke="#3298DC" stroke-width="4.5" stroke-linecap="round" />
          <ellipse cx="0" cy="14" rx="26" ry="20" fill="#E85349" stroke="#2D231E" stroke-width="3.8" />
          <ellipse cx="-9" cy="12" rx="6" ry="8" fill="#72EFDD" stroke="#2D231E" stroke-width="2.5" />
          <ellipse cx="9" cy="12" rx="6" ry="8" fill="#72EFDD" stroke="#2D231E" stroke-width="2.5" />
        </g>
      </svg>
    `
  },

  gwen: {
    id: 'gwen',
    role: 'eroe',
    emoji: '🤍',
    title: 'Ghost-Spider (Gwen Stacy)',
    shortName: 'Ghost-Spider',
    tagLabel: 'Squadra Ragno',
    colorsLabel: 'Colori: BIANCO, ROSA e TURCHESE',
    colorsShort: 'Bianco, Rosa e Turchese',
    dot1: '#F472B6',
    dot2: '#4CC9F0',
    pillBg: 'hsl(330, 88%, 96%)',
    pillBorder: '#EC4899',
    cardTint: 'hsl(330, 88%, 96%)',
    sfxId: 'spidey',
    sfxType: 'web',
    actionIcon: '🦋',
    actionLabel: 'Ali-Ragnatela!',
    tapHint: '🥁 Toccami per volare a ritmo!',
    sparkle1: '🎵',
    sparkle2: '🩷',
    desc: 'Gwen indossa un cappuccio bianco e rosa con scarpette turchesi! Adora suonare la batteria, planare leggera con le sue ali-ragnatela e trovare tutti gli indizi!',
    speech: 'Ciao, sono Ghost-Spider! Amo la musica e i miei colori sono il Bianco, il Rosa e il Turchese!',
    gadgets: ['🥁 Batteria musicale', '🦋 Ali-ragnatela', '🔍 Super detective'],
    missionPrompt: 'Alla festa dei cuccioli nel parco serve musica allegra! Chi suona la batteria e ha il cappuccio BIANCO, ROSA e TURCHESE?',
    missionSpeech: 'Alla festa nel parco serve tanta musica allegra! Chi suona la batteria e veste di bianco, rosa e turchese?',
    svg: `
      <svg viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg" aria-label="Ghost-Spider">
        <rect width="360" height="270" fill="#FFF0F7" />
        <text x="44" y="76" font-size="34">🎵</text>
        <text x="286" y="84" font-size="30">🎶</text>
        <path d="M98 270 C102 206 134 186 180 186 C226 186 258 206 262 270 Z" fill="#2E3244" stroke="#2D231E" stroke-width="4" />
        <path d="M126 186 Q180 226 234 186 L250 232 Q180 250 110 232 Z" fill="#FFFFFF" stroke="#2D231E" stroke-width="4" />
        <path d="M96 142 C92 66 132 38 180 38 C228 38 268 66 264 142 C262 178 236 198 180 198 C124 198 98 178 96 142 Z" fill="#FFFFFF" stroke="#2D231E" stroke-width="4.5" />
        <path d="M112 138 C110 78 140 54 180 54 C220 54 250 78 248 138 C246 168 224 184 180 184 C136 184 114 168 112 138 Z" fill="#F472B6" stroke="#2D231E" stroke-width="3.5" />
        <ellipse cx="180" cy="126" rx="56" ry="52" fill="#FFFFFF" stroke="#2D231E" stroke-width="4" />
        <path d="M134 128 C130 100 160 94 172 118 C174 134 146 144 134 128 Z" fill="#FFFFFF" stroke="#F472B6" stroke-width="6" stroke-linejoin="round" />
        <path d="M226 128 C230 100 200 94 188 118 C186 134 214 144 226 128 Z" fill="#FFFFFF" stroke="#F472B6" stroke-width="6" stroke-linejoin="round" />
        <circle cx="180" cy="214" r="11" fill="#4CC9F0" stroke="#2D231E" stroke-width="3" />
      </svg>
    `
  },

  spin: {
    id: 'spin',
    role: 'eroe',
    emoji: '⚡',
    title: 'Spin (Miles Morales)',
    shortName: 'Spin',
    tagLabel: 'Squadra Ragno',
    colorsLabel: 'Colori: NERO, ROSSO e GIALLO',
    colorsShort: 'Nero, Rosso e Giallo',
    dot1: '#2B2D42',
    dot2: '#E85349',
    pillBg: 'hsl(12, 82%, 95%)',
    pillBorder: '#2B2D42',
    cardTint: 'hsl(12, 82%, 95%)',
    sfxId: 'spidey',
    sfxType: 'zap',
    actionIcon: '⚡',
    actionLabel: 'Scintilla Arachno!',
    tapHint: '⚡ Toccami per la scintilla!',
    sparkle1: '⚡',
    sparkle2: '🎨',
    desc: 'Miles è un piccolo artista pieno di fantasia! Indossa una tuta nera e rossa, ha il robottino TWIST-E, diventa invisibile e brilla con una scintilla gialla amica!',
    speech: 'Ciao, io sono Spin! Adoro disegnare e dipingere! Il mio costume è Nero e Rosso con scintille Gialle!',
    gadgets: ['🎨 Pittore creativo', '⚡ Scintilla luminosa', '🤖 Amico TWIST-E'],
    missionPrompt: 'Dobbiamo dipingere un grande arcobaleno di benvenuto per la scuola! Quale amico artista della Squadra Ragno indossa il costume NERO e ROSSO?',
    missionSpeech: 'Dobbiamo dipingere un grande arcobaleno colorato! Quale amico della squadra ama dipingere e veste di nero e rosso?',
    svg: `
      <svg viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg" aria-label="Spin Miles Morales">
        <rect width="360" height="270" fill="#FFF4F0" />
        <text x="44" y="80" font-size="34">🎨</text>
        <text x="284" y="78" font-size="34">⚡</text>
        <path d="M98 270 C102 206 134 184 180 184 C226 184 258 206 262 270 Z" fill="#2B2D42" stroke="#2D231E" stroke-width="4" />
        <path d="M120 192 L180 238 L240 192" fill="none" stroke="#E85349" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" />
        <ellipse cx="180" cy="122" rx="66" ry="62" fill="#2B2D42" stroke="#2D231E" stroke-width="4.5" />
        <line x1="180" y1="60" x2="180" y2="184" stroke="#E85349" stroke-width="3" />
        <path d="M126 88 Q180 106 234 88" fill="none" stroke="#E85349" stroke-width="3" />
        <path d="M120 152 Q180 138 240 152" fill="none" stroke="#E85349" stroke-width="3" />
        <path d="M128 126 C124 96 158 92 170 116 C172 134 142 144 128 126 Z" fill="#FFFFFF" stroke="#E85349" stroke-width="5.5" stroke-linejoin="round" />
        <path d="M232 126 C236 96 202 92 190 116 C188 134 218 144 232 126 Z" fill="#FFFFFF" stroke="#E85349" stroke-width="5.5" stroke-linejoin="round" />
      </svg>
    `
  },

  ironman: {
    id: 'ironman',
    role: 'eroe',
    emoji: '🦾',
    title: 'Iron Man (Tony Stark)',
    shortName: 'Iron Man',
    tagLabel: 'Super Inventore',
    colorsLabel: 'Colori: ROSSO, ORO e AZZURRO',
    colorsShort: 'Rosso e Oro',
    dot1: '#DC2626',
    dot2: '#F59E0B',
    pillBg: 'hsl(42, 100%, 93%)',
    pillBorder: '#D97706',
    cardTint: 'hsl(42, 95%, 94%)',
    sfxId: 'firework',
    sfxType: 'laser',
    actionIcon: '🦾',
    actionLabel: 'Raggio Repulsore!',
    tapHint: '🦾 Toccami per il Raggio Repulsore!',
    sparkle1: '✨',
    sparkle2: '🚀',
    desc: 'Tony Stark è un geniale inventore amico di Spidey! Vola nel cielo con la sua armatura ROSSA e ORO lucente e una luce AZZURRA brillante sul petto per riparare ogni macchinario!',
    speech: 'Ciao! Sono Iron Man! Volo con la mia armatura Rossa e Oro e costruisco invenzioni super tecnologiche per aiutare Spidey!',
    gadgets: ['💎 Luce Azzurra sul petto', '🚀 Stivali a razzo', '🔧 Super inventore'],
    missionPrompt: 'Il ponte levatoio del porto si è bloccato e serve un super inventore volante! Chi arriva con l’armatura ROSSA e ORO e la luce azzurra sul petto?',
    missionSpeech: 'Serve un super inventore volante! Chi arriva nel cielo con l’armatura rossa e oro e il reattore luminoso sul petto?',
    svg: `
      <svg viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg" aria-label="Iron Man">
        <rect width="360" height="270" fill="#FFF8E1" />
        <circle cx="62" cy="68" r="24" fill="#BAE6FD" opacity="0.7" />
        <text x="46" y="79" font-size="30">🚀</text>
        <text x="284" y="78" font-size="32">✨</text>
        <!-- Armatura Spalle Rosse e Placca Oro -->
        <path d="M88 270 C94 200 130 180 180 180 C230 180 266 200 272 270 Z" fill="#DC2626" stroke="#2D231E" stroke-width="4.5" />
        <path d="M112 194 L144 190 L136 246 L104 242 Z" fill="#FBBF24" stroke="#2D231E" stroke-width="3.2" />
        <path d="M248 194 L216 190 L224 246 L256 242 Z" fill="#FBBF24" stroke="#2D231E" stroke-width="3.2" />
        <!-- Reattore Arc Luminoso sul Petto -->
        <circle cx="180" cy="224" r="22" fill="#38BDF8" stroke="#2D231E" stroke-width="4" />
        <circle cx="180" cy="224" r="13" fill="#E0F2FE" />
        <!-- Elmo Rosso Esterno -->
        <rect x="116" y="50" width="128" height="134" rx="54" fill="#DC2626" stroke="#2D231E" stroke-width="4.5" />
        <!-- Maschera Frontale Oro di Iron Man -->
        <path d="M134 76 L160 76 L168 92 L192 92 L200 76 L226 76 C234 104 232 146 214 168 L146 168 C128 146 126 104 134 76 Z" fill="#FBBF24" stroke="#2D231E" stroke-width="4" stroke-linejoin="round" />
        <!-- Occhi Luminosi Azzurri -->
        <rect x="140" y="108" width="32" height="14" rx="6" fill="#E0F2FE" stroke="#0284C7" stroke-width="3.5" />
        <rect x="188" y="108" width="32" height="14" rx="6" fill="#E0F2FE" stroke="#0284C7" stroke-width="3.5" />
        <!-- Sorriso cordiale sull'armatura -->
        <path d="M156 146 L168 152 L192 152 L204 146" fill="none" stroke="#2D231E" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    `
  },

  cap: {
    id: 'cap',
    role: 'eroe',
    emoji: '🛡️',
    title: 'Capitan America (Steve Rogers)',
    shortName: 'Capitan America',
    tagLabel: 'Scudo Stellato',
    colorsLabel: 'Colori: BLU, ROSSO e BIANCO',
    colorsShort: 'Blu, Rosso e Bianco',
    dot1: '#2563EB',
    dot2: '#EF4444',
    pillBg: 'hsl(214, 95%, 94%)',
    pillBorder: '#2563EB',
    cardTint: 'hsl(214, 92%, 95%)',
    sfxId: 'stars',
    sfxType: 'shield',
    actionIcon: '🛡️',
    actionLabel: 'Lancia lo Scudo!',
    tapHint: '🛡️ Toccami per lo Scudo Stellato!',
    sparkle1: '🛡️',
    sparkle2: '⭐',
    desc: 'Capitan America è coraggioso, leale e gentilissimo! Indossa il casco BLU con la lettera "A" e protegge tutta la squadra con il suo famoso scudo rotondo ROSSO, BIANCO e BLU con la stella!',
    speech: 'Ciao campione! Sono Capitan America! Con il mio scudo rotondo Rosso, Bianco e Blu proteggo sempre tutti gli amici!',
    gadgets: ['🛡️ Scudo con la stella', '🅰️ Casco con le alette', '🤝 Capitano leale'],
    missionPrompt: 'Dei palloni giganti stanno rotolando giù dalla collina! Chi protegge i passanti con il grande scudo rotondo BLU, ROSSO e BIANCO con una stella al centro?',
    missionSpeech: 'Serve uno scudo super resistente! Chi protegge tutti con il famoso scudo rotondo rosso, bianco e blu con la stella?',
    svg: `
      <svg viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg" aria-label="Capitan America">
        <rect width="360" height="270" fill="#EFF6FF" />
        <text x="42" y="76" font-size="32">⭐</text>
        <!-- Busto Blu con Strisce Rosse/Bianche e Stella -->
        <path d="M90 270 C96 202 130 182 172 182 C214 182 248 202 254 270 Z" fill="#2563EB" stroke="#2D231E" stroke-width="4.5" />
        <rect x="136" y="236" width="72" height="34" fill="#FFFFFF" stroke="#2D231E" stroke-width="3" />
        <rect x="148" y="236" width="16" height="34" fill="#EF4444" />
        <rect x="180" y="236" width="16" height="34" fill="#EF4444" />
        <polygon points="172,194 176,206 189,206 179,213 183,225 172,218 161,225 165,213 155,206 168,206" fill="#FFFFFF" stroke="#2D231E" stroke-width="2" />
        <!-- Alette Bianche sul Casco -->
        <path d="M108 106 L88 92 L96 118 Z" fill="#FFFFFF" stroke="#2D231E" stroke-width="3.5" stroke-linejoin="round" />
        <path d="M236 106 L256 92 L248 118 Z" fill="#FFFFFF" stroke="#2D231E" stroke-width="3.5" stroke-linejoin="round" />
        <!-- Viso e Casco Blu -->
        <ellipse cx="172" cy="122" rx="60" ry="58" fill="#F5C6A5" stroke="#2D231E" stroke-width="4.5" />
        <path d="M112 124 C110 70 138 56 172 56 C206 56 234 70 232 124 L208 124 L196 108 L172 120 L148 108 L136 124 Z" fill="#2563EB" stroke="#2D231E" stroke-width="4" stroke-linejoin="round" />
        <!-- Lettera A Bianca sulla Fronte -->
        <text x="172" y="96" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="28" font-weight="900" fill="#FFFFFF">A</text>
        <!-- Occhi e Sorriso -->
        <circle cx="150" cy="126" r="7" fill="#1E3A8A" /><circle cx="152" cy="124" r="2.5" fill="#FFFFFF" />
        <circle cx="194" cy="126" r="7" fill="#1E3A8A" /><circle cx="196" cy="124" r="2.5" fill="#FFFFFF" />
        <path d="M152 152 Q172 168 192 152" fill="none" stroke="#2D231E" stroke-width="4" stroke-linecap="round" />
        <!-- Scudo Iconico Rosso-Bianco-Blu -->
        <g transform="translate(274, 198)">
          <circle cx="0" cy="0" r="48" fill="#EF4444" stroke="#2D231E" stroke-width="4" />
          <circle cx="0" cy="0" r="35" fill="#FFFFFF" stroke="#2D231E" stroke-width="3" />
          <circle cx="0" cy="0" r="22" fill="#2563EB" stroke="#2D231E" stroke-width="3" />
          <polygon points="0,-16 4,-5 16,-5 7,2 10,14 0,7 -10,14 -7,2 -16,-5 -4,-5" fill="#FFFFFF" />
        </g>
      </svg>
    `
  },

  hulk: {
    id: 'hulk',
    role: 'eroe',
    emoji: '💚',
    title: 'Hulk Amico Gentile',
    shortName: 'Hulk',
    tagLabel: 'Forza Gentile',
    colorsLabel: 'Colori: VERDE e VIOLA',
    colorsShort: 'Verde e Viola',
    dot1: '#43AA65',
    dot2: '#9B5DE5',
    pillBg: 'hsl(138, 68%, 93%)',
    pillBorder: '#43AA65',
    cardTint: 'hsl(138, 68%, 93%)',
    sfxId: 'dino',
    sfxType: 'stomp',
    actionIcon: '💪',
    actionLabel: 'Super Salto Hulk!',
    tapHint: '💚 Toccami per il salto di Hulk!',
    sparkle1: '💚',
    sparkle2: '💥',
    desc: 'Hulk è grande, tutto verde e ha un sorriso dolcissimo! Usa la sua grande forza solo per spostare i tronchi caduti, aiutare la Squadra Spidey e coccolare i coniglietti!',
    speech: 'Ciao piccolo amico! Io sono Hulk, sono tutto Verde con i pantaloncini Viola e uso la mia forza per aiutare gli amici!',
    gadgets: ['🌿 Colore Verde', '🐰 Amico dei coniglietti', '💪 Forza gentile'],
    missionPrompt: 'Un grosso tronco è caduto davanti al laghetto delle anatre! Chi è grande, gentile e tutto VERDE con i pantaloncini VIOLA per sollevarlo?',
    missionSpeech: 'Un tronco blocca il laghetto delle anatre! Quale amico grande, gentile e tutto verde può spostarlo?',
    svg: `
      <svg viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg" aria-label="Hulk">
        <rect width="360" height="270" fill="#EAF9EE" />
        <text x="48" y="82" font-size="32">🍀</text>
        <text x="282" y="82" font-size="32">🐰</text>
        <path d="M80 270 C86 196 126 178 180 178 C234 178 274 196 280 270 Z" fill="#43AA65" stroke="#2D231E" stroke-width="4.5" />
        <rect x="134" y="236" width="92" height="34" rx="10" fill="#9B5DE5" stroke="#2D231E" stroke-width="3.5" />
        <rect x="114" y="58" width="132" height="126" rx="52" fill="#43AA65" stroke="#2D231E" stroke-width="4.5" />
        <path d="M114 96 C116 54 148 44 180 44 C212 44 244 54 246 96 C230 82 212 88 198 78 C182 90 164 80 148 88 C134 80 124 88 114 96 Z" fill="#2B2D42" stroke="#2D231E" stroke-width="4" stroke-linejoin="round" />
        <circle cx="154" cy="118" r="9" fill="#2D231E" /><circle cx="157" cy="115" r="3" fill="#FFFFFF" />
        <circle cx="206" cy="118" r="9" fill="#2D231E" /><circle cx="209" cy="115" r="3" fill="#FFFFFF" />
        <circle cx="136" cy="134" r="9" fill="#8CE99A" /><circle cx="224" cy="134" r="9" fill="#8CE99A" />
        <path d="M150 144 Q180 168 210 144" fill="#FFFFFF" stroke="#2D231E" stroke-width="4" stroke-linecap="round" />
      </svg>
    `
  },

  thing: {
    id: 'thing',
    role: 'eroe',
    emoji: '🧱',
    title: 'La Cosa (Ben Grimm)',
    shortName: 'La Cosa',
    tagLabel: 'Eroe di Roccia',
    colorsLabel: 'Colori: ARANCIONE ROCCIA e BLU',
    colorsShort: 'Arancione Roccia e Blu',
    dot1: '#F97316',
    dot2: '#2563EB',
    pillBg: 'hsl(28, 96%, 93%)',
    pillBorder: '#EA580C',
    cardTint: 'hsl(28, 92%, 94%)',
    sfxId: 'dino',
    sfxType: 'stomp',
    actionIcon: '🧱',
    actionLabel: 'Forza di Roccia!',
    tapHint: '🧱 Toccami: è l’ora delle rocce!',
    sparkle1: '🧱',
    sparkle2: '🧡',
    desc: 'La Cosa è il simpaticissimo gigante buono fatto tutto di rocce ARANCIONI con i pantaloncini BLU dei Fantastici 4! Ha un cuore d’oro, occhi azzurri gentili e aiuta Spidey a sollevare pesi enormi!',
    speech: 'Ciao amico! Io sono La Cosa! Sono fatto tutto di rocce Arancioni, ho i pantaloni Blu e adoro dare una mano a Spidey!',
    gadgets: ['🧱 Rocce arancioni', '4️⃣ Pantaloncini Blu', '🧡 Cuore gigante'],
    missionPrompt: 'Dei grossi massi bloccano il sentiero del parco giochi! Quale eroe simpatico fatto tutto di ROCCE ARANCIONI e pantaloncini BLU li sposta in un attimo?',
    missionSpeech: 'Dei massi bloccano il sentiero! Chi è l’eroe simpatico fatto tutto di rocce arancioni con i pantaloncini blu?',
    svg: `
      <svg viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg" aria-label="La Cosa Ben Grimm">
        <rect width="360" height="270" fill="#FFF3E6" />
        <text x="42" y="80" font-size="32">🧱</text>
        <text x="284" y="80" font-size="30">🧡</text>
        <!-- Spalle possenti fatte di rocce arancioni -->
        <path d="M76 270 C82 192 124 174 180 174 C236 174 278 192 284 270 Z" fill="#F97316" stroke="#2D231E" stroke-width="4.5" />
        <!-- Linee effetto mattoni/roccia sul corpo -->
        <path d="M102 214 L154 218 L168 194 M258 214 L206 218 L192 194 M180 176 L180 232" fill="none" stroke="#C2410C" stroke-width="3.5" stroke-linecap="round" />
        <!-- Cintura e pantaloncini Blu Fantastici 4 -->
        <rect x="122" y="236" width="116" height="34" rx="8" fill="#2563EB" stroke="#2D231E" stroke-width="3.8" />
        <circle cx="180" cy="252" r="13" fill="#FFFFFF" stroke="#2D231E" stroke-width="2.5" />
        <text x="180" y="258" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="16" fill="#2563EB">4</text>
        <!-- Testa squadrata di roccia arancione -->
        <path d="M114 82 L134 54 L226 54 L246 82 L248 154 L224 180 L136 180 L112 154 Z" fill="#FB923C" stroke="#2D231E" stroke-width="4.5" stroke-linejoin="round" />
        <!-- Linee roccia sulla testa e grande sopracciglio roccioso simpatico -->
        <path d="M156 54 L162 78 M204 54 L198 78 M124 134 L142 138 M236 134 L218 138" stroke="#C2410C" stroke-width="3.2" stroke-linecap="round" />
        <path d="M120 98 L176 106 L180 96 L184 106 L240 98 L236 82 L180 88 L124 82 Z" fill="#EA580C" stroke="#2D231E" stroke-width="3.5" stroke-linejoin="round" />
        <!-- Occhi azzurri dolci e sorriso largo -->
        <circle cx="152" cy="120" r="9" fill="#FFFFFF" stroke="#2D231E" stroke-width="3" />
        <circle cx="152" cy="120" r="4.5" fill="#0284C7" />
        <circle cx="208" cy="120" r="9" fill="#FFFFFF" stroke="#2D231E" stroke-width="3" />
        <circle cx="208" cy="120" r="4.5" fill="#0284C7" />
        <path d="M148 148 Q180 168 212 148" fill="none" stroke="#2D231E" stroke-width="4.5" stroke-linecap="round" />
      </svg>
    `
  },

  groot: {
    id: 'groot',
    role: 'eroe',
    emoji: '🌱',
    title: 'Baby Groot',
    shortName: 'Groot',
    tagLabel: 'Amico Alberello',
    colorsLabel: 'Colori: MARRONE LEGNO e VERDE',
    colorsShort: 'Marrone e Verde Foglia',
    dot1: '#8D5B4C',
    dot2: '#4ADE80',
    pillBg: 'hsl(104, 65%, 93%)',
    pillBorder: '#65A30D',
    cardTint: 'hsl(104, 65%, 94%)',
    sfxId: 'flowers',
    sfxType: 'nature',
    actionIcon: '🌱',
    actionLabel: 'Io sono Groot!',
    tapHint: '🌱 Toccami: Io sono Groot!',
    sparkle1: '🌱',
    sparkle2: '🌸',
    desc: 'Groot è un tenerissimo piccolo alberello spaziale che dice sempre "Io sono Groot!" col sorriso! Con il suo legno MARRONE e le foglioline VERDI fa sbocciare fiori e allunga rami gentili!',
    speech: 'Io sono Groot! Io sono Groot! Sono un piccolo alberello Marrone con foglioline Verdi e amo ballare e far crescere i fiori!',
    gadgets: ['🌱 "Io sono Groot!"', '🍃 Rami allungabili', '🌸 Amico dei fiori'],
    missionPrompt: 'Le piantine dell’orto hanno bisogno di un amico della natura! Quale tenero alberello MARRONE con le foglioline VERDI dice sempre "Io sono Groot"?',
    missionSpeech: 'Chi è il simpatico alberello marrone con le foglioline verdi che dice sempre: Io sono Groot?',
    svg: `
      <svg viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg" aria-label="Baby Groot">
        <rect width="360" height="270" fill="#ECFCCB" />
        <text x="46" y="78" font-size="32">🌸</text>
        <text x="282" y="80" font-size="32">🍃</text>
        <!-- Tronco/Spalle di legno marrone -->
        <path d="M116 270 C120 206 146 186 180 186 C214 186 240 206 244 270 Z" fill="#9C6644" stroke="#2D231E" stroke-width="4.5" />
        <path d="M150 202 L156 258 M184 196 L180 264 M210 204 L204 258" stroke="#6F4518" stroke-width="3" stroke-linecap="round" />
        <!-- Braccino che porge una margherita -->
        <path d="M236 220 Q274 206 284 184" fill="none" stroke="#9C6644" stroke-width="12" stroke-linecap="round" />
        <circle cx="288" cy="174" r="14" fill="#FDE047" stroke="#EC4899" stroke-width="6" />
        <!-- Testa di Alberello con corona di punte di corteccia -->
        <path d="M124 148 L120 76 L138 92 L152 62 L170 86 L184 58 L200 86 L216 64 L228 90 L242 76 L236 148 C234 176 210 190 180 190 C150 190 126 176 124 148 Z" fill="#B07D56" stroke="#2D231E" stroke-width="4.5" stroke-linejoin="round" />
        <!-- Venature del legno -->
        <path d="M144 96 L146 116 M182 88 L182 110 M216 96 L212 116" stroke="#7F4F24" stroke-width="3" stroke-linecap="round" />
        <!-- Germogli e Foglioline Verdi sulla testa -->
        <ellipse cx="146" cy="58" rx="14" ry="8" transform="rotate(-28 146 58)" fill="#4ADE80" stroke="#2D231E" stroke-width="3" />
        <ellipse cx="212" cy="56" rx="15" ry="8" transform="rotate(25 212 56)" fill="#22C55E" stroke="#2D231E" stroke-width="3" />
        <ellipse cx="246" cy="108" rx="12" ry="7" transform="rotate(15 246 108)" fill="#4ADE80" stroke="#2D231E" stroke-width="3" />
        <!-- Grandi occhioni neri lucidi tenerissimi -->
        <circle cx="154" cy="134" r="14" fill="#1F2937" />
        <circle cx="158" cy="129" r="5" fill="#FFFFFF" />
        <circle cx="206" cy="134" r="14" fill="#1F2937" />
        <circle cx="210" cy="129" r="5" fill="#FFFFFF" />
        <!-- Guanciotte e dolce sorriso -->
        <circle cx="136" cy="150" r="7" fill="#86EFAC" opacity="0.8" />
        <circle cx="224" cy="150" r="7" fill="#86EFAC" opacity="0.8" />
        <path d="M164 156 Q180 170 196 156" fill="none" stroke="#2D231E" stroke-width="4" stroke-linecap="round" />
      </svg>
    `
  },

  marvel: {
    id: 'marvel',
    role: 'eroe',
    emoji: '⭐',
    title: 'Ms. Marvel (Kamala Khan)',
    shortName: 'Ms. Marvel',
    tagLabel: 'Luce Stellare',
    colorsLabel: 'Colori: GIALLO, ROSSO e BLU',
    colorsShort: 'Giallo, Rosso e Blu',
    dot1: '#F9C74F',
    dot2: '#E85349',
    pillBg: 'hsl(46, 100%, 93%)',
    pillBorder: '#EAB308',
    cardTint: 'hsl(46, 100%, 93%)',
    sfxId: 'stars',
    sfxType: 'cosmic',
    actionIcon: '✨',
    actionLabel: 'Mani Giganti Luce!',
    tapHint: '⭐ Toccami per la Luce Gialla!',
    sparkle1: '🌟',
    sparkle2: '✨',
    desc: 'Kamala è allegra e solare! Il suo vestito blu e rosso ha una saetta gialla brillante: può ingrandire le mani e creare ponti di luce gialla per recuperare gli aquiloni!',
    speech: 'Ciao, sono Miss Marvel! I miei colori sono il Giallo brillante, il Rosso e il Blu!',
    gadgets: ['✨ Ponti di Luce Gialla', '🎈 Recupera palloncini', '🌟 Super allegria'],
    missionPrompt: 'Il palloncino rosso di un bimbo è volato in alto sopra l’albero! Chi brilla di luce GIALLA con la saetta sul costume ROSSO e BLU?',
    missionSpeech: 'Un palloncino è volato in alto sopra l’albero! Chi brilla di luce gialla con il costume rosso e blu per riprenderlo?',
    svg: `
      <svg viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg" aria-label="Ms. Marvel">
        <rect width="360" height="270" fill="#FFFBE6" />
        <text x="46" y="80" font-size="34">🌟</text>
        <text x="282" y="80" font-size="34">🎈</text>
        <path d="M98 270 C104 204 136 184 180 184 C224 184 256 204 262 270 Z" fill="#3298DC" stroke="#2D231E" stroke-width="4" />
        <path d="M132 186 Q180 208 228 186 L238 206 Q180 226 122 206 Z" fill="#E85349" stroke="#2D231E" stroke-width="3.5" />
        <polygon points="184,210 166,238 182,238 174,264 200,232 184,232" fill="#F9C74F" stroke="#2D231E" stroke-width="3" stroke-linejoin="round" />
        <circle cx="180" cy="118" r="68" fill="#5C3A28" stroke="#2D231E" stroke-width="4" />
        <ellipse cx="180" cy="126" rx="54" ry="50" fill="#F3C6A5" stroke="#2D231E" stroke-width="4" />
        <path d="M132 114 C146 96 168 102 180 110 C192 102 214 96 228 114 C224 134 198 136 180 126 C162 136 136 134 132 114 Z" fill="#3298DC" stroke="#2D231E" stroke-width="3.5" />
        <circle cx="156" cy="116" r="7" fill="#FFFFFF" /><circle cx="204" cy="116" r="7" fill="#FFFFFF" />
        <path d="M158 148 Q180 164 202 148" fill="none" stroke="#2D231E" stroke-width="4" stroke-linecap="round" />
      </svg>
    `
  },

  panther: {
    id: 'panther',
    role: 'eroe',
    emoji: '💜',
    title: 'Pantera Nera (T’Challa)',
    shortName: 'Pantera Nera',
    tagLabel: 'Re del Wakanda',
    colorsLabel: 'Colori: NERO e LUCE VIOLA',
    colorsShort: 'Viola e Nero',
    dot1: '#9B5DE5',
    dot2: '#2B2D42',
    pillBg: 'hsl(272, 85%, 95%)',
    pillBorder: '#9B5DE5',
    cardTint: 'hsl(272, 85%, 95%)',
    sfxId: 'rainbow',
    sfxType: 'cosmic',
    actionIcon: '🐾',
    actionLabel: 'Bagliore Vibranio!',
    tapHint: '💜 Toccami per la Luce Viola!',
    sparkle1: '💜',
    sparkle2: '🐾',
    desc: 'Agile e veloce come un felino, la tuta di Pantera Nera si illumina di una magica luce VIOLA! Conosce tutti i segreti del Wakanda e protegge gli animali della foresta!',
    speech: 'Ciao! Io sono Pantera Nera! La mia tuta è Nera e brilla di una bellissima luce Viola!',
    gadgets: ['💜 Luce Viola magica', '🐾 Salti felini', '🌳 Amico della natura'],
    missionPrompt: 'Al tramonto una piccola tartaruga cerca la strada verso lo stagno! Chi illumina il sentiero con la sua tuta da felino NERA e VIOLA?',
    missionSpeech: 'Una piccola tartaruga cerca la strada verso lo stagno! Chi illumina il sentiero con la sua luce viola?',
    svg: `
      <svg viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg" aria-label="Pantera Nera">
        <rect width="360" height="270" fill="#F5EEFF" />
        <text x="46" y="80" font-size="32">💜</text>
        <text x="282" y="80" font-size="32">🐾</text>
        <path d="M98 270 C104 204 136 184 180 184 C224 184 256 204 262 270 Z" fill="#2B2D42" stroke="#2D231E" stroke-width="4" />
        <polygon points="142,196 154,218 166,198" fill="#9B5DE5" stroke="#FFFFFF" stroke-width="2" />
        <polygon points="170,200 180,224 190,200" fill="#9B5DE5" stroke="#FFFFFF" stroke-width="2" />
        <polygon points="194,198 206,218 218,196" fill="#9B5DE5" stroke="#FFFFFF" stroke-width="2" />
        <path d="M126 84 L134 48 L164 68 Z" fill="#2B2D42" stroke="#2D231E" stroke-width="4" stroke-linejoin="round" />
        <path d="M234 84 L226 48 L196 68 Z" fill="#2B2D42" stroke="#2D231E" stroke-width="4" stroke-linejoin="round" />
        <path d="M134 76 L139 56 L156 69 Z" fill="#9B5DE5" /><path d="M226 76 L221 56 L204 69 Z" fill="#9B5DE5" />
        <ellipse cx="180" cy="124" rx="62" ry="58" fill="#2B2D42" stroke="#2D231E" stroke-width="4.5" />
        <path d="M136 96 Q180 82 224 96" fill="none" stroke="#9B5DE5" stroke-width="4" stroke-linecap="round" />
        <path d="M134 128 C132 104 158 102 168 120 C168 134 144 140 134 128 Z" fill="#FFFFFF" stroke="#9B5DE5" stroke-width="4" />
        <path d="M226 128 C228 104 202 102 192 120 C192 134 216 140 226 128 Z" fill="#FFFFFF" stroke="#9B5DE5" stroke-width="4" />
      </svg>
    `
  },

  antman: {
    id: 'antman',
    role: 'eroe',
    emoji: '🐜',
    title: 'Ant-Man (Scott Lang)',
    shortName: 'Ant-Man',
    tagLabel: 'Mini Eroe',
    colorsLabel: 'Colori: ROSSO, ARGENTO e NERO',
    colorsShort: 'Rosso e Argento',
    dot1: '#EF4444',
    dot2: '#94A3B8',
    pillBg: 'hsl(0, 80%, 95%)',
    pillBorder: '#64748B',
    cardTint: 'hsl(210, 45%, 95%)',
    sfxId: 'bubbles',
    sfxType: 'shrink',
    actionIcon: '🐜',
    actionLabel: 'Diventa Mini!',
    tapHint: '🐜 Toccami per rimpicciolire!',
    sparkle1: '🐜',
    sparkle2: '✨',
    desc: 'Ant-Man indossa un casco ARGENTATO con la visiera ROSSA e le antennine per parlare con le simpatiche formichine! Con un clic diventa piccolissimo per entrare ovunque!',
    speech: 'Ciao! Sono Ant-Man! Con la mia tuta Rossa e il casco Argentato posso diventare piccolissimo come una formichina!',
    gadgets: ['🐜 Parla alle formiche', '🔬 Diventa minuscolo', '🩶 Casco Argentato'],
    missionPrompt: 'Una chiavetta è caduta dentro una piccolissima fessura! Quale eroe ROSSO e ARGENTO può rimpicciolirsi come una formichina per recuperarla?',
    missionSpeech: 'Serve qualcuno che diventi piccolo come una formichina! Chi indossa la tuta rossa e il casco argento?',
    svg: `
      <svg viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg" aria-label="Ant-Man">
        <rect width="360" height="270" fill="#F1F5F9" />
        <text x="44" y="82" font-size="34">🐜</text>
        <text x="284" y="82" font-size="30">🔍</text>
        <!-- Tuta Rossa e Nera -->
        <path d="M98 270 C104 204 136 184 180 184 C224 184 256 204 262 270 Z" fill="#EF4444" stroke="#2D231E" stroke-width="4" />
        <path d="M152 186 L208 186 L196 270 L164 270 Z" fill="#1E293B" stroke="#2D231E" stroke-width="3.5" />
        <!-- Antennine laterali -->
        <path d="M116 142 Q98 118 106 86" fill="none" stroke="#64748B" stroke-width="5" stroke-linecap="round" />
        <circle cx="106" cy="84" r="6" fill="#EF4444" />
        <path d="M244 142 Q262 118 254 86" fill="none" stroke="#64748B" stroke-width="5" stroke-linecap="round" />
        <circle cx="254" cy="84" r="6" fill="#EF4444" />
        <!-- Casco Argento -->
        <ellipse cx="180" cy="122" rx="62" ry="60" fill="#CBD5E1" stroke="#2D231E" stroke-width="4.5" />
        <path d="M144 66 L216 66 L206 90 L154 90 Z" fill="#EF4444" stroke="#2D231E" stroke-width="3" />
        <!-- Grande Visiera Rossa Lucida -->
        <ellipse cx="154" cy="118" rx="22" ry="18" fill="#EF4444" stroke="#2D231E" stroke-width="3.8" />
        <ellipse cx="206" cy="118" rx="22" ry="18" fill="#EF4444" stroke="#2D231E" stroke-width="3.8" />
        <circle cx="148" cy="112" r="5" fill="#FCA5A5" />
        <circle cx="200" cy="112" r="5" fill="#FCA5A5" />
        <!-- Boccaglio tecnologico argento scuro -->
        <rect x="156" y="148" width="48" height="22" rx="10" fill="#64748B" stroke="#2D231E" stroke-width="3.5" />
      </svg>
    `
  },

  wasp: {
    id: 'wasp',
    role: 'eroe',
    emoji: '🐝',
    title: 'Wasp (Hope van Dyne)',
    shortName: 'Wasp',
    tagLabel: 'Ali Dorate',
    colorsLabel: 'Colori: GIALLO ORO e BLU SCURO',
    colorsShort: 'Giallo Oro e Blu Scuro',
    dot1: '#FACC15',
    dot2: '#1E3A8A',
    pillBg: 'hsl(50, 98%, 92%)',
    pillBorder: '#CA8A04',
    cardTint: 'hsl(50, 96%, 94%)',
    sfxId: 'stars',
    sfxType: 'shrink',
    actionIcon: '🐝',
    actionLabel: 'Volo di Wasp!',
    tapHint: '🐝 Toccami per battere le ali!',
    sparkle1: '🐝',
    sparkle2: '✨',
    desc: 'Wasp vola velocissima accanto ad Ant-Man! Ha un costume BLU SCURO e GIALLO ORO con due bellissime alucce luminose per volare tra i petali dei fiori!',
    speech: 'Zzz-ciao! Sono Wasp! Con le mie alucce luminose e il costume Giallo Oro e Blu Scuro volo dappertutto!',
    gadgets: ['🪽 Ali luminose', '💛 Costume Giallo e Blu', '🌸 Vola tra i fiori'],
    missionPrompt: 'Un’apina si è persa tra i girasoli giganti! Quale eroina rimpicciolita vola con le alucce luminose e il costume GIALLO ORO e BLU SCURO?',
    missionSpeech: 'Chi vola veloce tra i fiori con le alucce luminose e il costume giallo oro e blu scuro?',
    svg: `
      <svg viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg" aria-label="Wasp">
        <rect width="360" height="270" fill="#FEFCE8" />
        <!-- Grandi Alucce Luminose Azzurro-Oro dietro -->
        <ellipse cx="98" cy="176" rx="58" ry="26" transform="rotate(-24 98 176)" fill="#BAE6FD" stroke="#F59E0B" stroke-width="4" opacity="0.9" />
        <ellipse cx="262" cy="176" rx="58" ry="26" transform="rotate(24 262 176)" fill="#BAE6FD" stroke="#F59E0B" stroke-width="4" opacity="0.9" />
        <ellipse cx="106" cy="214" rx="44" ry="18" transform="rotate(14 106 214)" fill="#E0F2FE" stroke="#F59E0B" stroke-width="3.5" />
        <ellipse cx="254" cy="214" rx="44" ry="18" transform="rotate(-14 254 214)" fill="#E0F2FE" stroke="#F59E0B" stroke-width="3.5" />
        <!-- Busto Blu Scuro e Oro -->
        <path d="M112 270 C118 206 144 186 180 186 C216 186 242 206 248 270 Z" fill="#1E293B" stroke="#2D231E" stroke-width="4" />
        <polygon points="150,192 180,242 210,192 196,270 164,270" fill="#FACC15" stroke="#2D231E" stroke-width="3" />
        <!-- Casco Wasp Oro e Blu con Antennine -->
        <path d="M156 64 Q142 36 128 40" fill="none" stroke="#F59E0B" stroke-width="4.5" stroke-linecap="round" />
        <path d="M204 64 Q218 36 232 40" fill="none" stroke="#F59E0B" stroke-width="4.5" stroke-linecap="round" />
        <ellipse cx="180" cy="122" rx="58" ry="56" fill="#1E293B" stroke="#2D231E" stroke-width="4.5" />
        <!-- Grande Visiera Dorata Amichevole -->
        <path d="M128 118 C130 84 166 84 180 104 C194 84 230 84 232 118 C228 148 196 150 180 134 C164 150 132 148 128 118 Z" fill="#FDE047" stroke="#2D231E" stroke-width="4" />
        <path d="M164 156 Q180 166 196 156" fill="none" stroke="#FACC15" stroke-width="4" stroke-linecap="round" />
      </svg>
    `
  },

  reptil: {
    id: 'reptil',
    role: 'eroe',
    emoji: '🦖',
    title: 'Reptil (Humberto Lopez)',
    shortName: 'Reptil',
    tagLabel: 'Eroe Dinosauro',
    colorsLabel: 'Colori: ROSSO, VERDE DINO e ORO',
    colorsShort: 'Rosso e Verde Dino',
    dot1: '#EF4444',
    dot2: '#16A34A',
    pillBg: 'hsl(142, 72%, 93%)',
    pillBorder: '#16A34A',
    cardTint: 'hsl(142, 70%, 94%)',
    sfxId: 'dino',
    sfxType: 'stomp',
    actionIcon: '🦖',
    actionLabel: 'Potere Dinosauro!',
    tapHint: '🦖 Toccami: trasformazione Dino!',
    sparkle1: '🦖',
    sparkle2: '🦕',
    desc: 'Reptil ha un magico medaglione D’ORO sul gilet ROSSO! Quando lo tocca può trasformare braccia, coda o ali in quelle di un simpatico DINOSAURO VERDE per aiutare Spidey!',
    speech: 'Roar amichevole! Sono Reptil! Con il mio medaglione magico mi trasformo nei dinosauri Verdi più simpatici del mondo!',
    gadgets: ['🏅 Medaglione fossile', '🦖 Coda e ali da Dino', '❤️ Gilet Rosso'],
    missionPrompt: 'Serve la forza e le ali di un dinosauro amico per esplorare il museo! Chi usa il medaglione d’oro con il gilet ROSSO per trasformarsi in DINOSAURO VERDE?',
    missionSpeech: 'Chi indossa il gilet rosso con il medaglione d’oro e può trasformarsi in un simpatico dinosauro verde?',
    svg: `
      <svg viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg" aria-label="Reptil">
        <rect width="360" height="270" fill="#ECFDF5" />
        <text x="42" y="80" font-size="34">🦖</text>
        <text x="286" y="80" font-size="34">🦕</text>
        <!-- Codina Verde da Dinosauro che spunta allegra! -->
        <path d="M242 252 Q308 242 316 186 Q284 206 238 222 Z" fill="#22C55E" stroke="#2D231E" stroke-width="4" stroke-linejoin="round" />
        <!-- Gilet Rosso e Maglia -->
        <path d="M104 270 C110 204 140 184 180 184 C220 184 250 204 256 270 Z" fill="#EF4444" stroke="#2D231E" stroke-width="4" />
        <!-- Medaglione Fossile Oro sul petto -->
        <circle cx="180" cy="222" r="18" fill="#FBBF24" stroke="#2D231E" stroke-width="3.5" />
        <text x="180" y="229" text-anchor="middle" font-size="18">🐾</text>
        <!-- Viso sorridente e ciuffo castano con fascia rossa -->
        <ellipse cx="180" cy="126" rx="56" ry="52" fill="#E6A983" stroke="#2D231E" stroke-width="4" />
        <path d="M122 110 C120 60 154 46 186 48 C218 50 242 70 238 110 Z" fill="#4A2C1D" stroke="#2D231E" stroke-width="4" />
        <rect x="124" y="92" width="112" height="16" rx="8" fill="#EF4444" stroke="#2D231E" stroke-width="3" />
        <circle cx="158" cy="126" r="7.5" fill="#2D231E" /><circle cx="160" cy="123" r="2.5" fill="#FFFFFF" />
        <circle cx="202" cy="126" r="7.5" fill="#2D231E" /><circle cx="204" cy="123" r="2.5" fill="#FFFFFF" />
        <path d="M158 150 Q180 166 202 150" fill="none" stroke="#2D231E" stroke-width="4" stroke-linecap="round" />
      </svg>
    `
  },

  whitetiger: {
    id: 'whitetiger',
    role: 'eroe',
    emoji: '🐯',
    title: 'Tigre Bianca (Ava Ayala)',
    shortName: 'Tigre Bianca',
    tagLabel: 'Amica Animali',
    colorsLabel: 'Colori: BIANCO, NERO e VERDE GIADA',
    colorsShort: 'Bianco, Nero e Verde Giada',
    dot1: '#10B981',
    dot2: '#1E293B',
    pillBg: 'hsl(160, 70%, 94%)',
    pillBorder: '#10B981',
    cardTint: 'hsl(160, 68%, 95%)',
    sfxId: 'flowers',
    sfxType: 'nature',
    actionIcon: '🐯',
    actionLabel: 'Balzo della Tigre!',
    tapHint: '🐯 Toccami per il balzo felino!',
    sparkle1: '🐾',
    sparkle2: '💚',
    desc: 'Tigre Bianca indossa un costume BIANCO con strisce NERE e un amuleto magico VERDE GIADA! Capisce il linguaggio di tutti gli animali dello zoo e della foresta!',
    speech: 'Ciao! Io sono Tigre Bianca! Con il mio amuleto Verde Giada e il costume Bianco a strisce Nere parlo con tutti gli animali!',
    gadgets: ['💚 Amuleto di Giada', '🐯 Strisce bianche e nere', '🐾 Parla agli animali'],
    missionPrompt: 'Un cucciolo nello zoo è timido e vuole qualcuno che capisca la sua voce! Chi indossa il costume BIANCO a strisce NERE con l’amuleto VERDE GIADA?',
    missionSpeech: 'Chi parla con gli animali e indossa il costume bianco a strisce nere con l’amuleto verde giada?',
    svg: `
      <svg viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg" aria-label="Tigre Bianca">
        <rect width="360" height="270" fill="#ECFDF5" />
        <text x="46" y="80" font-size="32">🐾</text>
        <text x="282" y="80" font-size="32">🌿</text>
        <!-- Costume Bianco con strisce nere -->
        <path d="M100 270 C106 204 138 184 180 184 C222 184 254 204 260 270 Z" fill="#FFFFFF" stroke="#2D231E" stroke-width="4" />
        <path d="M114 222 L138 228 M246 222 L222 228 M120 246 L146 250 M240 246 L214 250" stroke="#1E293B" stroke-width="5" stroke-linecap="round" />
        <!-- Amuleto di Giada Verde -->
        <circle cx="180" cy="214" r="16" fill="#10B981" stroke="#2D231E" stroke-width="3.5" />
        <!-- Coda nera di capelli e orecchiette bianche -->
        <path d="M128 84 L136 50 L164 68 Z" fill="#FFFFFF" stroke="#2D231E" stroke-width="4" />
        <path d="M232 84 L224 50 L196 68 Z" fill="#FFFFFF" stroke="#2D231E" stroke-width="4" />
        <ellipse cx="180" cy="124" rx="60" ry="56" fill="#FFFFFF" stroke="#2D231E" stroke-width="4.5" />
        <!-- Strisce da tigre sulla maschera -->
        <path d="M124 114 L142 118 M124 130 L140 132 M236 114 L218 118 M236 130 L220 132 M180 68 L180 88" stroke="#1E293B" stroke-width="4.5" stroke-linecap="round" />
        <!-- Occhi Verdi Giada e sorriso -->
        <path d="M138 122 C138 104 162 104 168 120 C166 132 144 134 138 122 Z" fill="#34D399" stroke="#2D231E" stroke-width="3.5" />
        <path d="M222 122 C222 104 198 104 192 120 C194 132 216 134 222 122 Z" fill="#34D399" stroke="#2D231E" stroke-width="3.5" />
        <path d="M162 152 Q180 164 198 152" fill="none" stroke="#2D231E" stroke-width="3.8" stroke-linecap="round" />
      </svg>
    `
  },

  squirrel: {
    id: 'squirrel',
    role: 'eroe',
    emoji: '🐿️',
    title: 'Squirrel Girl e Tippy-Toe',
    shortName: 'Squirrel Girl',
    tagLabel: 'Squadra Scoiattoli',
    colorsLabel: 'Colori: MARRONE NOCCIOLA e ROSA',
    colorsShort: 'Marrone Nocciola e Rosa',
    dot1: '#B45309',
    dot2: '#F472B6',
    pillBg: 'hsl(32, 90%, 93%)',
    pillBorder: '#B45309',
    cardTint: 'hsl(32, 88%, 94%)',
    sfxId: 'flowers',
    sfxType: 'nature',
    actionIcon: '🐿️',
    actionLabel: 'Amici Scoiattoli!',
    tapHint: '🐿️ Toccami per chiamare Tippy-Toe!',
    sparkle1: '🐿️',
    sparkle2: '🌰',
    desc: 'Doreen salta tra i rami con la sua soffice coda MARRONE e la sua inseparabile amica scoiattolina Tippy-Toe dal fiocchetto ROSA! Nessuna ghianda sfugge alla loro squadra!',
    speech: 'Ciao! Sono Squirrel Girl e lei è Tippy-Toe! Con i nostri amici scoiattoli aiutiamo sempre la Squadra Spidey!',
    gadgets: ['🐿️ Amica Tippy-Toe', '🌰 Super salti sugli alberi', '🎀 Fiocchetto Rosa'],
    missionPrompt: 'Tante ghiande sono rotolate in mezzo al prato prima dell’inverno! Chi chiama una squadra di simpatici scoiattoli con il costume MARRONE e ROSA?',
    missionSpeech: 'Chi ha una grande coda morbida marrone e guida una squadra di simpatici scoiattolini?',
    svg: `
      <svg viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg" aria-label="Squirrel Girl e Tippy-Toe">
        <rect width="360" height="270" fill="#FEF3C7" />
        <text x="44" y="80" font-size="32">🌰</text>
        <!-- Grande coda soffice da scoiattolo -->
        <path d="M236 254 C312 246 334 156 292 116 C258 84 234 128 242 186 Z" fill="#B45309" stroke="#2D231E" stroke-width="4.5" />
        <!-- Giacca Marrone e Colletto soffice -->
        <path d="M98 270 C104 206 134 186 174 186 C214 186 244 206 250 270 Z" fill="#92400E" stroke="#2D231E" stroke-width="4" />
        <ellipse cx="174" cy="192" rx="46" ry="14" fill="#FDE68A" stroke="#2D231E" stroke-width="3.5" />
        <!-- Orecchiette da scoiattolo e capelli -->
        <circle cx="134" cy="64" r="18" fill="#B45309" stroke="#2D231E" stroke-width="4" />
        <circle cx="214" cy="64" r="18" fill="#B45309" stroke="#2D231E" stroke-width="4" />
        <circle cx="174" cy="120" r="60" fill="#B45309" stroke="#2D231E" stroke-width="4" />
        <ellipse cx="174" cy="128" rx="50" ry="46" fill="#FAD2B8" stroke="#2D231E" stroke-width="4" />
        <circle cx="154" cy="124" r="7.5" fill="#2D231E" /><circle cx="156" cy="121" r="2.5" fill="#FFFFFF" />
        <circle cx="194" cy="124" r="7.5" fill="#2D231E" /><circle cx="196" cy="121" r="2.5" fill="#FFFFFF" />
        <path d="M156 148 Q174 164 192 148" fill="#FFFFFF" stroke="#2D231E" stroke-width="3.5" />
        <!-- Scoiattolina Tippy-Toe col fiocco rosa sulla spalla -->
        <g transform="translate(88, 198)">
          <circle cx="0" cy="0" r="20" fill="#D97706" stroke="#2D231E" stroke-width="3.2" />
          <circle cx="-10" cy="-20" r="8" fill="#F472B6" stroke="#2D231E" stroke-width="2.5" />
          <circle cx="4" cy="-20" r="8" fill="#F472B6" stroke="#2D231E" stroke-width="2.5" />
          <circle cx="-5" cy="-3" r="3.5" fill="#2D231E" /><circle cx="7" cy="-3" r="3.5" fill="#2D231E" />
        </g>
      </svg>
    `
  },

  lockjaw: {
    id: 'lockjaw',
    role: 'eroe',
    emoji: '🐶',
    title: 'Lockjaw (Super Cagnolone)',
    shortName: 'Lockjaw',
    tagLabel: 'Teletrasporto',
    colorsLabel: 'Colori: MARRONE DORATO e BLU',
    colorsShort: 'Marrone Dorato e Blu',
    dot1: '#D97706',
    dot2: '#38BDF8',
    pillBg: 'hsl(38, 95%, 93%)',
    pillBorder: '#D97706',
    cardTint: 'hsl(198, 88%, 94%)',
    sfxId: 'bubbles',
    sfxType: 'cosmic',
    actionIcon: '🌀',
    actionLabel: 'Bau-Teletrasporto!',
    tapHint: '🐶 Toccami per il Teletrasporto!',
    sparkle1: '🐶',
    sparkle2: '🌀',
    desc: 'Lockjaw è il cagnolone gigante amico di Ms. Marvel e Spidey! Ha il pelo MARRONE DORATO, un collare BLU e un’antennina luminosa sulla testa che teletrasporta gli amici in un lampo!',
    speech: 'Bau bau! Sono Lockjaw! Con l’antennina luminosa sulla mia fronte teletrasporto Spidey e gli amici ovunque vogliano andare!',
    gadgets: ['🌀 Antenna teletrasporto', '🐶 Cagnolone coccolone', '💙 Collare Blu'],
    missionPrompt: 'La Squadra Spidey deve arrivare subito su un’isola lontana! Quale dolce cagnolone MARRONE DORATO col collare BLU apre un portale di teletrasporto?',
    missionSpeech: 'Quale grande cagnolone marrone dorato con l’antennina sulla testa teletrasporta subito tutta la squadra?',
    svg: `
      <svg viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg" aria-label="Lockjaw">
        <rect width="360" height="270" fill="#E0F2FE" />
        <circle cx="180" cy="140" r="110" fill="none" stroke="#38BDF8" stroke-width="5" stroke-dasharray="12 8" />
        <!-- Corpo e Collare Blu -->
        <path d="M102 270 C108 208 138 190 180 190 C222 190 252 208 258 270 Z" fill="#D97706" stroke="#2D231E" stroke-width="4.5" />
        <rect x="128" y="188" width="104" height="22" rx="11" fill="#2563EB" stroke="#2D231E" stroke-width="3.8" />
        <circle cx="180" cy="212" r="10" fill="#FACC15" stroke="#2D231E" stroke-width="3" />
        <!-- Antenna Diapasone Luminosa sulla fronte -->
        <path d="M180 76 L180 54 M162 36 L162 54 L198 54 L198 36" fill="none" stroke="#38BDF8" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
        <circle cx="162" cy="34" r="6" fill="#E0F2FE" stroke="#0284C7" stroke-width="3" />
        <circle cx="198" cy="34" r="6" fill="#E0F2FE" stroke="#0284C7" stroke-width="3" />
        <!-- Orecchie piegate e grande musone dolce da bulldog -->
        <ellipse cx="114" cy="118" rx="18" ry="30" transform="rotate(18 114 118)" fill="#92400E" stroke="#2D231E" stroke-width="4" />
        <ellipse cx="246" cy="118" rx="18" ry="30" transform="rotate(-18 246 118)" fill="#92400E" stroke="#2D231E" stroke-width="4" />
        <rect x="118" y="74" width="124" height="118" rx="48" fill="#F59E0B" stroke="#2D231E" stroke-width="4.5" />
        <!-- Guance morbide e linguetta rosa -->
        <ellipse cx="180" cy="156" rx="46" ry="26" fill="#FDE68A" stroke="#2D231E" stroke-width="3.5" />
        <path d="M170 168 Q180 192 190 168 Z" fill="#FB7185" stroke="#2D231E" stroke-width="3" />
        <ellipse cx="180" cy="142" rx="14" ry="9" fill="#2D231E" />
        <circle cx="152" cy="118" r="9" fill="#2D231E" /><circle cx="155" cy="115" r="3" fill="#FFFFFF" />
        <circle cx="208" cy="118" r="9" fill="#2D231E" /><circle cx="211" cy="115" r="3" fill="#FFFFFF" />
      </svg>
    `
  },

  /* ==================== BIRBANTI BUFFI E DISPETTOSI (8) ==================== */

  goblin: {
    id: 'goblin',
    role: 'birbante',
    emoji: '🎃',
    title: 'Green Goblin (Goblin Verde)',
    shortName: 'Green Goblin',
    tagLabel: 'Birbante sull’Aliante',
    colorsLabel: 'Colori: VERDE, VIOLA e ARANCIONE',
    colorsShort: 'Verde, Viola e Zucche',
    dot1: '#22C55E',
    dot2: '#9333EA',
    pillBg: 'hsl(276, 88%, 95%)',
    pillBorder: '#9333EA',
    cardTint: 'hsl(120, 68%, 94%)',
    sfxId: 'confetti',
    sfxType: 'trick',
    actionIcon: '🎃',
    actionLabel: 'Zucca Coriandoli!',
    tapHint: '🎃 Toccami per uno scherzetto di coriandoli!',
    sparkle1: '🎃',
    sparkle2: '🎊',
    desc: 'Ih-ih-ih! Green Goblin è il folletto birichino VERDE col lungo cappello VIOLA! Vola sul suo aliante e lancia buffe zucchette arancioni piene di coriandoli e bolle!',
    speech: 'Ih-ih-ih! Sono Goblin Verde! Volo sul mio aliante Viola e faccio tanti scherzetti buffi con le mie zucche di coriandoli!',
    gadgets: ['🛸 Aliante volante', '🎃 Zucche di coriandoli', '🎩 Cappello Viola'],
    missionPrompt: 'Qualcuno sta volando sopra il parco lasciando una scia di coriandoli dalle zucchette arancioni! Quale birbante VERDE col cappello a punta VIOLA è stato?',
    missionSpeech: 'Chi vola sull’aliante con il cappello viola, la faccia verde e le buffe zucchette di coriandoli?',
    svg: `
      <svg viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg" aria-label="Green Goblin">
        <rect width="360" height="270" fill="#F0FDF4" />
        <text x="40" y="84" font-size="34">🎊</text>
        <!-- Tuta Viola -->
        <path d="M104 270 C110 206 140 186 180 186 C220 186 250 206 256 270 Z" fill="#9333EA" stroke="#2D231E" stroke-width="4.5" />
        <!-- Orecchie lunghe a punta da folletto -->
        <polygon points="122,126 78,106 122,150" fill="#4ADE80" stroke="#2D231E" stroke-width="4" stroke-linejoin="round" />
        <polygon points="238,126 282,106 238,150" fill="#4ADE80" stroke="#2D231E" stroke-width="4" stroke-linejoin="round" />
        <!-- Viso Verde Sorridente Birichino -->
        <ellipse cx="180" cy="134" rx="58" ry="52" fill="#4ADE80" stroke="#2D231E" stroke-width="4.5" />
        <!-- Cappello Viola a Punta Piegata -->
        <path d="M120 104 C128 54 176 28 258 38 C226 58 224 76 240 104 Z" fill="#9333EA" stroke="#2D231E" stroke-width="4.5" stroke-linejoin="round" />
        <!-- Occhi Gialli allegri e gran sorriso -->
        <ellipse cx="156" cy="126" rx="12" ry="10" fill="#FDE047" stroke="#2D231E" stroke-width="3.5" />
        <circle cx="156" cy="126" r="4.5" fill="#2D231E" />
        <ellipse cx="204" cy="126" rx="12" ry="10" fill="#FDE047" stroke="#2D231E" stroke-width="3.5" />
        <circle cx="204" cy="126" r="4.5" fill="#2D231E" />
        <path d="M148 152 Q180 176 212 152 Z" fill="#FFFFFF" stroke="#2D231E" stroke-width="3.8" stroke-linejoin="round" />
        <!-- Zucchetta Arancione buffa accanto -->
        <g transform="translate(292, 188)">
          <circle cx="0" cy="0" r="26" fill="#F97316" stroke="#2D231E" stroke-width="3.8" />
          <rect x="-4" y="-34" width="8" height="10" rx="3" fill="#16A34A" stroke="#2D231E" stroke-width="2.5" />
          <polygon points="-10,-6 -4,-14 0,-6" fill="#FDE047" />
          <polygon points="10,-6 4,-14 0,-6" fill="#FDE047" />
          <path d="M-12 8 Q0 18 12 8" fill="none" stroke="#FDE047" stroke-width="4" stroke-linecap="round" />
        </g>
      </svg>
    `
  },

  venom: {
    id: 'venom',
    role: 'birbante',
    emoji: '🖤',
    title: 'Venom',
    shortName: 'Venom',
    tagLabel: 'Ragnatele Nere',
    colorsLabel: 'Colori: NERO NOTTE e BIANCO',
    colorsShort: 'Nero Notte e Bianco',
    dot1: '#1E293B',
    dot2: '#F8FAFC',
    pillBg: 'hsl(220, 30%, 92%)',
    pillBorder: '#1E293B',
    cardTint: 'hsl(220, 35%, 93%)',
    sfxId: 'spidey',
    sfxType: 'web',
    actionIcon: '🖤',
    actionLabel: 'Ragnatela Nera!',
    tapHint: '🖤 Toccami per il salto elastico!',
    sparkle1: '🕸️',
    sparkle2: '🖤',
    desc: 'Venom è il buffo rivale di Spidey vestito tutto di NERO NOTTE con grandissimi occhi BIANCHI e un enorme ragno BIANCO sul petto! Lancia ragnatele nere super elastiche!',
    speech: 'Eheheh! Io sono Venom! Il mio costume è tutto Nero con grandi occhi Bianchi e un grosso ragno Bianco sul petto!',
    gadgets: ['🖤 Costume Nero lucido', '🕷️ Grande ragno Bianco', '🕸️ Ragnatele elastiche'],
    missionPrompt: 'Qualcuno ha appeso delle ragnatele elastiche NERE vicino al carretto dei gelati per prenderne due! Chi ha il costume tutto NERO con grandi occhi e ragno BIANCHI?',
    missionSpeech: 'Chi indossa un costume tutto nero lucido con grandissimi occhi bianchi e un ragno bianco sul petto?',
    svg: `
      <svg viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg" aria-label="Venom versione per bambini">
        <rect width="360" height="270" fill="#E2E8F0" />
        <g stroke="#94A3B8" stroke-width="2.5" fill="none">
          <circle cx="62" cy="60" r="28" /><line x1="26" y1="60" x2="98" y2="60" /><line x1="62" y1="24" x2="62" y2="96" />
        </g>
        <!-- Spalle Grandi Nere Bluastre -->
        <path d="M84 270 C90 198 128 178 180 178 C232 178 270 198 276 270 Z" fill="#1E293B" stroke="#0F172A" stroke-width="4.5" />
        <!-- Grande Simbolo del Ragno Bianco sul Petto -->
        <ellipse cx="180" cy="232" rx="16" ry="20" fill="#FFFFFF" />
        <circle cx="180" cy="208" r="9" fill="#FFFFFF" />
        <path d="M164 218 L124 204 M164 230 L118 228 M164 242 L126 254 M196 218 L236 204 M196 230 L242 228 M196 242 L234 254" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" />
        <!-- Testa Tonda Nera -->
        <ellipse cx="180" cy="118" rx="66" ry="62" fill="#1E293B" stroke="#0F172A" stroke-width="4.5" />
        <!-- Grandissimi Occhi Bianchi sinuosi e buffi -->
        <path d="M120 116 C114 78 152 72 170 104 C172 124 138 134 120 116 Z" fill="#FFFFFF" stroke="#0F172A" stroke-width="4" />
        <path d="M240 116 C246 78 208 72 190 104 C188 124 222 134 240 116 Z" fill="#FFFFFF" stroke="#0F172A" stroke-width="4" />
        <!-- Grande Sorriso Buffo Bianco con linguetta allegra -->
        <path d="M134 142 Q180 176 226 142 Q180 156 134 142 Z" fill="#FFFFFF" stroke="#0F172A" stroke-width="3.5" stroke-linejoin="round" />
        <path d="M174 156 Q186 178 198 160" fill="#FB7185" stroke="#0F172A" stroke-width="3" stroke-linecap="round" />
      </svg>
    `
  },

  docock: {
    id: 'docock',
    role: 'birbante',
    emoji: '🐙',
    title: 'Doc Ock e il polpetto CAL',
    shortName: 'Doc Ock',
    tagLabel: '4 Tentacoli Robot',
    colorsLabel: 'Colori: VERDE e GIALLO',
    colorsShort: 'Verde e Giallo',
    dot1: '#16A34A',
    dot2: '#FACC15',
    pillBg: 'hsl(84, 80%, 92%)',
    pillBorder: '#16A34A',
    cardTint: 'hsl(84, 78%, 94%)',
    sfxId: 'bubbles',
    sfxType: 'trick',
    actionIcon: '🐙',
    actionLabel: 'Tentacoli in Azione!',
    tapHint: '🐙 Toccami per muovere i tentacoli!',
    sparkle1: '🐙',
    sparkle2: '⚙️',
    desc: 'La Dottoressa Octopus indossa grandi occhialoni GIALLI, una tuta VERDE e ha 4 braccia meccaniche allungabili! Insieme al suo robottino polpetto CAL combina pasticci tecnologici!',
    speech: 'Aha! Sono Doc Ock! Con i miei occhialoni Gialli, la tuta Verde e i miei quattro tentacoli meccanici afferro tutto in un lampo!',
    gadgets: ['🐙 4 Tentacoli robot', '🥽 Occhialoni Gialli', '🤖 Polpetto CAL'],
    missionPrompt: 'Qualcuno sta prendendo quattro ciambelle tutte insieme usando 4 lunghe braccia robotiche! Chi indossa la tuta VERDE e gli occhialoni GIALLI?',
    missionSpeech: 'Chi usa quattro tentacoli meccanici e indossa una tuta verde con grandi occhialoni gialli?',
    svg: `
      <svg viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg" aria-label="Doc Ock">
        <rect width="360" height="270" fill="#F7FEE7" />
        <!-- 4 Tentacoli Meccanici Argento/Giallo -->
        <path d="M126 210 C62 190 44 128 74 88" fill="none" stroke="#64748B" stroke-width="11" stroke-linecap="round" />
        <path d="M234 210 C298 190 316 128 286 88" fill="none" stroke="#64748B" stroke-width="11" stroke-linecap="round" />
        <path d="M122 238 C64 242 46 210 56 178" fill="none" stroke="#64748B" stroke-width="10" stroke-linecap="round" />
        <path d="M238 238 C296 242 314 210 304 178" fill="none" stroke="#64748B" stroke-width="10" stroke-linecap="round" />
        <circle cx="74" cy="88" r="10" fill="#FACC15" stroke="#2D231E" stroke-width="3" />
        <circle cx="286" cy="88" r="10" fill="#FACC15" stroke="#2D231E" stroke-width="3" />
        <!-- Tuta Verde e Gialla -->
        <path d="M112 270 C118 206 144 188 180 188 C216 188 242 206 248 270 Z" fill="#16A34A" stroke="#2D231E" stroke-width="4" />
        <rect x="156" y="190" width="48" height="80" fill="#FACC15" stroke="#2D231E" stroke-width="3" />
        <!-- Capelli Castani a Caschetto e Viso -->
        <circle cx="180" cy="118" r="62" fill="#6D4C41" stroke="#2D231E" stroke-width="4" />
        <ellipse cx="180" cy="130" rx="50" ry="46" fill="#FAD2B8" stroke="#2D231E" stroke-width="4" />
        <!-- Grandi Occhialoni Gialli -->
        <circle cx="156" cy="124" r="20" fill="#FEF08A" stroke="#CA8A04" stroke-width="5" />
        <circle cx="204" cy="124" r="20" fill="#FEF08A" stroke="#CA8A04" stroke-width="5" />
        <line x1="176" y1="124" x2="184" y2="124" stroke="#CA8A04" stroke-width="5" />
        <circle cx="156" cy="124" r="5.5" fill="#2D231E" /><circle cx="204" cy="124" r="5.5" fill="#2D231E" />
        <path d="M162 154 Q180 166 198 154" fill="none" stroke="#2D231E" stroke-width="3.8" stroke-linecap="round" />
      </svg>
    `
  },

  rhino: {
    id: 'rhino',
    role: 'birbante',
    emoji: '🦏',
    title: 'Rhino',
    shortName: 'Rhino',
    tagLabel: 'Corazza Grigia',
    colorsLabel: 'Colori: GRIGIO CORAZZA e AVORIO',
    colorsShort: 'Grigio Corazza e Avorio',
    dot1: '#64748B',
    dot2: '#E2E8F0',
    pillBg: 'hsl(210, 28%, 92%)',
    pillBorder: '#64748B',
    cardTint: 'hsl(210, 32%, 94%)',
    sfxId: 'dino',
    sfxType: 'stomp',
    actionIcon: '🦏',
    actionLabel: 'Carica Bum-Bum!',
    tapHint: '🦏 Toccami per il passo Bum-Bum!',
    sparkle1: '🦏',
    sparkle2: '💨',
    desc: 'Rhino indossa una grossa e buffa armatura GRIGIA da rinoceronte con un grande corno AVORIO sulla fronte! Corre facendo "Bum-Bum!" ma è anche un gran golosone di gelati!',
    speech: 'Bum-bum! Sono Rhino! Con la mia grossa corazza Grigia e il mio corno da rinoceronte sono super robusto!',
    gadgets: ['🦏 Corno sulla fronte', '🛡️ Corazza Grigia', '🍦 Goloso di gelati'],
    missionPrompt: 'Senti questi passi pesanti "Bum-Bum-Bum"? Quale birbante fortissimo indossa una grande corazza GRIGIA con un corno da rinoceronte sulla fronte?',
    missionSpeech: 'Chi fa bum-bum quando corre e indossa una grande corazza grigia da rinoceronte?',
    svg: `
      <svg viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg" aria-label="Rhino">
        <rect width="360" height="270" fill="#F1F5F9" />
        <text x="44" y="84" font-size="32">💨</text>
        <text x="284" y="84" font-size="32">🍦</text>
        <!-- Spallone Grigie da Rinoceronte -->
        <path d="M72 270 C78 188 122 170 180 170 C238 170 282 188 288 270 Z" fill="#94A3B8" stroke="#2D231E" stroke-width="4.5" />
        <!-- Orecchiette e Casco Grigio da Rinoceronte -->
        <ellipse cx="118" cy="96" rx="12" ry="18" transform="rotate(-24 118 96)" fill="#64748B" stroke="#2D231E" stroke-width="4" />
        <ellipse cx="242" cy="96" rx="12" ry="18" transform="rotate(24 242 96)" fill="#64748B" stroke="#2D231E" stroke-width="4" />
        <ellipse cx="180" cy="128" rx="64" ry="58" fill="#94A3B8" stroke="#2D231E" stroke-width="4.5" />
        <!-- Grande Corno Avorio sulla Fronte -->
        <polygon points="180,26 158,92 202,92" fill="#FEFCE8" stroke="#2D231E" stroke-width="4.5" stroke-linejoin="round" />
        <!-- Viso simpatico all'interno del casco -->
        <rect x="138" y="108" width="84" height="56" rx="24" fill="#FAD2B8" stroke="#2D231E" stroke-width="4" />
        <circle cx="160" cy="128" r="6.5" fill="#2D231E" />
        <circle cx="200" cy="128" r="6.5" fill="#2D231E" />
        <path d="M162 148 Q180 158 198 148" fill="none" stroke="#2D231E" stroke-width="4" stroke-linecap="round" />
      </svg>
    `
  },

  electro: {
    id: 'electro',
    role: 'birbante',
    emoji: '⚡',
    title: 'Electro',
    shortName: 'Electro',
    tagLabel: 'Mille Scintille',
    colorsLabel: 'Colori: BLU ELETTRICO, GIALLO e VERDE',
    colorsShort: 'Blu Elettrico e Giallo',
    dot1: '#FACC15',
    dot2: '#0284C7',
    pillBg: 'hsl(196, 94%, 93%)',
    pillBorder: '#0284C7',
    cardTint: 'hsl(196, 92%, 94%)',
    sfxId: 'firework',
    sfxType: 'zap',
    actionIcon: '⚡',
    actionLabel: 'Super Scintille!',
    tapHint: '⚡ Toccami per accendere le scintille!',
    sparkle1: '⚡',
    sparkle2: '💡',
    desc: 'Zzzap! Electro ama l’energia e le luci brillanti! Ha una maschera a forma di stella GIALLA e brilla di BLU ELETTRICO e VERDE sfrecciando come una saetta!',
    speech: 'Zzzap! Sono Electro! Brillo di Giallo e Blu Elettrico e adoro sfrecciare tra mille scintille luminose!',
    gadgets: ['⚡ Corona di fulmini', '💡 Accende ogni luce', '💙 Energia Blu e Gialla'],
    missionPrompt: 'Tutte le giostre del luna park lampeggiano a mille colori! Quale birbante frizzante ha i capelli e la maschera fatti di FULMINI GIALLI e BLU ELETTRICO?',
    missionSpeech: 'Chi sfreccia come un fulmine con scintille gialle e blu elettrico?',
    svg: `
      <svg viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg" aria-label="Electro">
        <rect width="360" height="270" fill="#E0F2FE" />
        <text x="42" y="80" font-size="34">⚡</text>
        <text x="286" y="80" font-size="34">💡</text>
        <!-- Tuta Verde e Blu Elettrico -->
        <path d="M104 270 C110 206 140 186 180 186 C220 186 250 206 256 270 Z" fill="#0284C7" stroke="#2D231E" stroke-width="4" />
        <polygon points="184,196 164,228 182,228 172,262 202,222 184,222" fill="#FDE047" stroke="#2D231E" stroke-width="3" />
        <!-- Corona a Stella di Fulmini Gialli intorno al viso -->
        <polygon points="180,34 198,74 242,56 222,98 262,118 220,138 238,176 196,162 180,192 164,162 122,176 140,138 98,118 138,98 118,56 162,74" fill="#FDE047" stroke="#2D231E" stroke-width="4" stroke-linejoin="round" />
        <!-- Viso Blu Elettrico Luminoso -->
        <circle cx="180" cy="122" r="44" fill="#38BDF8" stroke="#2D231E" stroke-width="4" />
        <circle cx="162" cy="116" r="7.5" fill="#FFFFFF" /><circle cx="198" cy="116" r="7.5" fill="#FFFFFF" />
        <path d="M160 140 Q180 156 200 140" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" />
      </svg>
    `
  },

  sandman: {
    id: 'sandman',
    role: 'birbante',
    emoji: '🏖️',
    title: 'Uomo Sabbia (Sandman)',
    shortName: 'Uomo Sabbia',
    tagLabel: 'Castelli Giganti',
    colorsLabel: 'Colori: GIALLO SABBIA e VERDE',
    colorsShort: 'Giallo Sabbia e Verde',
    dot1: '#EAB308',
    dot2: '#16A34A',
    pillBg: 'hsl(45, 92%, 91%)',
    pillBorder: '#CA8A04',
    cardTint: 'hsl(45, 90%, 93%)',
    sfxId: 'splat',
    sfxType: 'trick',
    actionIcon: '🏰',
    actionLabel: 'Onda di Sabbia!',
    tapHint: '🏖️ Toccami per un castello di sabbia!',
    sparkle1: '🏖️',
    sparkle2: '🏰',
    desc: 'L’Uomo Sabbia indossa una maglietta a righe VERDI e può trasformarsi in una soffice montagna di SABBIA DORATA per costruire castelli giganti alti fino alle nuvole!',
    speech: 'Ciao dalla spiaggia! Sono l’Uomo Sabbia! Indosso la maglia a righe Verdi e costruisco castelli di Sabbia Dorata giganti!',
    gadgets: ['🏰 Castelli di sabbia', '👕 Maglia a righe Verdi', '🏖️ Onde di sabbia dorata'],
    missionPrompt: 'In spiaggia è apparso un castello di sabbia alto come un palazzo! Chi può trasformare le mani in SABBIA DORATA e indossa la maglia a righe VERDI?',
    missionSpeech: 'Chi costruisce enormi castelli di sabbia dorata e indossa una maglia a righe verdi?',
    svg: `
      <svg viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg" aria-label="Uomo Sabbia">
        <rect width="360" height="270" fill="#FEF9C3" />
        <text x="42" y="82" font-size="34">🏰</text>
        <!-- Onda/Mano di Sabbia Dorata -->
        <path d="M242 270 C250 198 282 146 314 162 C338 174 326 240 318 270 Z" fill="#FACC15" stroke="#2D231E" stroke-width="4" />
        <!-- Maglia a Righe Verdi -->
        <path d="M92 270 C98 202 132 182 176 182 C220 182 254 202 260 270 Z" fill="#22C55E" stroke="#2D231E" stroke-width="4.5" />
        <path d="M102 216 L250 216 M96 244 L256 244" stroke="#14532D" stroke-width="12" />
        <!-- Viso e Capelli Sabbiosi -->
        <ellipse cx="176" cy="124" rx="56" ry="52" fill="#FDE047" stroke="#2D231E" stroke-width="4.5" />
        <path d="M122 104 C124 62 152 54 176 54 C200 54 228 62 230 104 Q202 92 176 98 Q150 92 122 104 Z" fill="#CA8A04" stroke="#2D231E" stroke-width="4" />
        <circle cx="154" cy="124" r="7.5" fill="#2D231E" /><circle cx="198" cy="124" r="7.5" fill="#2D231E" />
        <path d="M154 148 Q176 164 198 148" fill="#FFFFFF" stroke="#2D231E" stroke-width="4" stroke-linecap="round" />
      </svg>
    `
  },

  blackcat: {
    id: 'blackcat',
    role: 'birbante',
    emoji: '🐱',
    title: 'Gatta Nera (Black Cat)',
    shortName: 'Gatta Nera',
    tagLabel: 'Salti sui Tetti',
    colorsLabel: 'Colori: NERO e BIANCO ARGENTO',
    colorsShort: 'Nero e Bianco Argento',
    dot1: '#1E293B',
    dot2: '#E2E8F0',
    pillBg: 'hsl(215, 28%, 94%)',
    pillBorder: '#334155',
    cardTint: 'hsl(215, 32%, 95%)',
    sfxId: 'spidey',
    sfxType: 'web',
    actionIcon: '🐾',
    actionLabel: 'Salto Felino!',
    tapHint: '🐱 Toccami: Miao-acrobazia!',
    sparkle1: '🐱',
    sparkle2: '💎',
    desc: 'Miao! Gatta Nera ha morbidi capelli BIANCO ARGENTO, una mascherina NERA e salta agile sui tetti! Adora le cose luccicanti, ma alla fine restituisce sempre tutto a Spidey!',
    speech: 'Miao! Sono Gatta Nera! Salto agile sui tetti con il mio costume Nero e i capelli Bianco Argento!',
    gadgets: ['🐱 Orecchiette da gatta', '🤍 Capelli Bianco Argento', '💎 Ama ciò che brilla'],
    missionPrompt: 'Un gomitolo luccicante è sparito con un agile balzo sui tetti e un allegro "Miao!" Chi ha i capelli BIANCO ARGENTO e la mascherina NERA?',
    missionSpeech: 'Chi salta agile sui tetti dicendo Miao con i capelli bianco argento e la tuta nera?',
    svg: `
      <svg viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg" aria-label="Gatta Nera">
        <rect width="360" height="270" fill="#F8FAFC" />
        <text x="44" y="80" font-size="32">🐾</text>
        <text x="284" y="80" font-size="32">💎</text>
        <!-- Capelli Bianchi Morbidi dietro -->
        <ellipse cx="180" cy="136" rx="76" ry="70" fill="#F1F5F9" stroke="#2D231E" stroke-width="4" />
        <!-- Tuta Nera con Bordo Soffice Bianco -->
        <path d="M104 270 C110 206 140 186 180 186 C220 186 250 206 256 270 Z" fill="#1E293B" stroke="#2D231E" stroke-width="4" />
        <ellipse cx="180" cy="192" rx="44" ry="13" fill="#FFFFFF" stroke="#2D231E" stroke-width="3.5" />
        <!-- Orecchiette Nere da Gattina -->
        <polygon points="128,78 136,44 162,66" fill="#1E293B" stroke="#2D231E" stroke-width="4" />
        <polygon points="232,78 224,44 198,66" fill="#1E293B" stroke="#2D231E" stroke-width="4" />
        <!-- Viso e Mascherina Nera -->
        <ellipse cx="180" cy="126" rx="52" ry="48" fill="#FAD2B8" stroke="#2D231E" stroke-width="4" />
        <path d="M130 116 C142 96 168 104 180 112 C192 104 218 96 230 116 C226 134 200 136 180 126 C160 136 134 134 130 116 Z" fill="#1E293B" stroke="#2D231E" stroke-width="3.5" />
        <circle cx="156" cy="116" r="6.5" fill="#38BDF8" /><circle cx="204" cy="116" r="6.5" fill="#38BDF8" />
        <path d="M164 150 Q180 162 196 150" fill="none" stroke="#2D231E" stroke-width="3.8" stroke-linecap="round" />
      </svg>
    `
  },

  zola: {
    id: 'zola',
    role: 'birbante',
    emoji: '📺',
    title: 'Arnim Zola',
    shortName: 'Arnim Zola',
    tagLabel: 'Robot con Schermo',
    colorsLabel: 'Colori: VIOLA, ORO e SCHERMO VERDE',
    colorsShort: 'Viola, Oro e Schermo Verde',
    dot1: '#7E22CE',
    dot2: '#4ADE80',
    pillBg: 'hsl(280, 82%, 94%)',
    pillBorder: '#7E22CE',
    cardTint: 'hsl(280, 78%, 95%)',
    sfxId: 'bubbles',
    sfxType: 'laser',
    actionIcon: '📺',
    actionLabel: 'Bip-Bop Zola!',
    tapHint: '📺 Toccami per fare Bip-Bop sullo schermo!',
    sparkle1: '📺',
    sparkle2: '🤖',
    desc: 'Arnim Zola è il robot più buffo della serie! Ha un grande corpo VIOLA e ORO e la sua faccia simpatica compare disegnata su uno schermo TV VERDE proprio sulla pancia!',
    speech: 'Bip-bop! Io sono il grandioso Arnim Zola! Guarda la mia faccia sullo schermo Verde dentro la mia armatura Viola e Oro!',
    gadgets: ['📺 Faccia sullo schermo TV', '🤖 Armatura Viola e Oro', '📡 Antennina robot'],
    missionPrompt: 'Un buffo robot fa "Bip-Bop!" mostrando la sua faccia su un grande SCHERMO TV VERDE al centro della pancia VIOLA e ORO! Chi è?',
    missionSpeech: 'Quale buffo robot viola e oro ha la faccia disegnata su uno schermo verde sulla pancia?',
    svg: `
      <svg viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg" aria-label="Arnim Zola">
        <rect width="360" height="270" fill="#FAF5FF" />
        <text x="42" y="80" font-size="32">🤖</text>
        <text x="286" y="80" font-size="32">📡</text>
        <!-- Cupola Superiore e Antenna Oro -->
        <line x1="180" y1="54" x2="180" y2="28" stroke="#F59E0B" stroke-width="6" stroke-linecap="round" />
        <circle cx="180" cy="24" r="9" fill="#4ADE80" stroke="#2D231E" stroke-width="3" />
        <ellipse cx="180" cy="68" rx="34" ry="20" fill="#FBBF24" stroke="#2D231E" stroke-width="4" />
        <!-- Grande Corpo Robotico Viola e Spallacci Oro -->
        <rect x="96" y="76" width="168" height="194" rx="34" fill="#7E22CE" stroke="#2D231E" stroke-width="4.5" />
        <rect x="74" y="92" width="28" height="64" rx="12" fill="#FBBF24" stroke="#2D231E" stroke-width="4" />
        <rect x="258" y="92" width="28" height="64" rx="12" fill="#FBBF24" stroke="#2D231E" stroke-width="4" />
        <!-- Grande Schermo TV Verde sulla Pancia con Faccina -->
        <rect x="120" y="102" width="120" height="106" rx="18" fill="#BBF7D0" stroke="#FBBF24" stroke-width="6" />
        <circle cx="156" cy="142" r="10" fill="#14532D" /><circle cx="204" cy="142" r="10" fill="#14532D" />
        <path d="M144 124 L168 130 M216 124 L192 130" stroke="#14532D" stroke-width="4.5" stroke-linecap="round" />
        <path d="M150 174 Q180 194 210 174" fill="none" stroke="#14532D" stroke-width="5" stroke-linecap="round" />
        <!-- Pulsantini robot sotto lo schermo -->
        <circle cx="154" cy="234" r="8" fill="#EF4444" stroke="#2D231E" stroke-width="2.5" />
        <circle cx="180" cy="234" r="8" fill="#FACC15" stroke="#2D231E" stroke-width="2.5" />
        <circle cx="206" cy="234" r="8" fill="#4ADE80" stroke="#2D231E" stroke-width="2.5" />
      </svg>
    `
  }
};

const SPIDEY_HERO_ORDER = [
  // Squadra Ragno + Big Marvel Stars richiesti per primi!
  'spidey', 'gwen', 'spin',
  'ironman', 'cap', 'hulk', 'thing', 'groot',
  'marvel', 'panther', 'antman', 'wasp', 'reptil', 'whitetiger', 'squirrel', 'lockjaw',
  // Birbanti Buffi (Goblin e Venom in pole position!)
  'goblin', 'venom', 'docock', 'rhino', 'electro', 'sandman', 'blackcat', 'zola'
];

let currentSpideyHeroId = 'spidey';
let currentSpideyGroupFilter = 'tutti';
let currentSpideyMissionFilter = 'tutti';
let spideyMissionQueue = [];
let currentMissionHero = SPIDEY_HEROES.spidey;
let spideyMissionsCompleted = 0;
let spideyMissionSolved = false;

function getFilteredSpideyHeroList(filterKey) {
  const ordered = SPIDEY_HERO_ORDER.map((id) => SPIDEY_HEROES[id]).filter(Boolean);
  if (filterKey === 'eroe' || filterKey === 'birbante') {
    return ordered.filter((h) => h.role === filterKey);
  }
  return ordered;
}

function playSpideyCharacterSfx(hero, isPowerAction = false) {
  if (!sfxEnabled || !hero) return;

  // Riproduce anche il vero file .mp3 tematico su canale sfxEnabled
  if (isPowerAction && hero.sfxId && typeof playFreehandEffectSound === 'function') {
    playFreehandEffectSound(hero.sfxId, false);
  }

  // Sintesi acustica dedicata al potere del personaggio (sempre governata da sfxEnabled!)
  try {
    ensureAudioContext();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    if (hero.sfxType === 'laser') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(isPowerAction ? 880 : 540, now);
      osc.frequency.exponentialRampToValueAtTime(isPowerAction ? 240 : 760, now + 0.24);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.14, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    } else if (hero.sfxType === 'stomp') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(165, now);
      osc.frequency.exponentialRampToValueAtTime(58, now + 0.28);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.24, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    } else if (hero.sfxType === 'shield') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(659.25, now);
      osc.frequency.setValueAtTime(987.77, now + 0.07);
      osc.frequency.setValueAtTime(1318.5, now + 0.14);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    } else if (hero.sfxType === 'zap') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.linearRampToValueAtTime(920, now + 0.11);
      osc.frequency.linearRampToValueAtTime(480, now + 0.22);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.11, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    } else if (hero.sfxType === 'trick') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(392, now);
      osc.frequency.setValueAtTime(466.16, now + 0.08);
      osc.frequency.setValueAtTime(587.33, now + 0.16);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.17, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    } else {
      // 'web' / 'nature' / 'cosmic' / 'shrink': morbido whoosh ascendente da supereroe!
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(980, now + 0.19);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.17, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    }

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.36);
  } catch (_) {
    // Ignora blocchi pre-touch
  }
}

function renderSpideyHeroesBar() {
  const barEl = document.getElementById('spidey-heroes-bar');
  if (!barEl) return;

  const list = getFilteredSpideyHeroList(currentSpideyGroupFilter);
  barEl.innerHTML = '';

  list.forEach((hero) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'spidey-hero-pill' + (hero.id === currentSpideyHeroId ? ' is-selected' : '');
    btn.id = `hero-pill-${hero.id}`;
    btn.dataset.hero = hero.id;
    btn.style.setProperty('--hero-pill-bg', hero.pillBg);
    btn.style.setProperty('--hero-pill-border', hero.pillBorder);

    btn.innerHTML = `
      <span class="spidey-pill-emoji">${hero.emoji}</span>
      <span class="spidey-pill-name">${hero.shortName}</span>
      <span class="spidey-pill-tag">${hero.role === 'birbante' ? '🎭 Birbante' : '🦸 Eroe'}</span>
    `;
    btn.addEventListener('click', () => selectSpideyHero(hero.id, true, true));
    barEl.appendChild(btn);
  });
}

function setSpideyGroupFilter(filterKey, playClickSfx = true) {
  currentSpideyGroupFilter = filterKey;
  document.querySelectorAll('#spidey-group-filter [data-spidey-filter]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.spideyFilter === filterKey);
  });

  const visibleList = getFilteredSpideyHeroList(filterKey);
  if (visibleList.length > 0 && !visibleList.some((h) => h.id === currentSpideyHeroId)) {
    currentSpideyHeroId = visibleList[0].id;
  }

  renderSpideyHeroesBar();
  selectSpideyHero(currentSpideyHeroId, false, playClickSfx);
}

function setSpideyMissionFilter(filterKey) {
  currentSpideyMissionFilter = filterKey;
  document.querySelectorAll('#spidey-mission-group-filter [data-spidey-mfilter]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.spideyMfilter === filterKey);
  });
  spideyMissionQueue = [];
  playSfxTone(587.33, 0, 0.2);
  startNewSpideyMission(true);
}

function selectSpideyHero(heroId, announce = true, withSfx = false) {
  const hero = SPIDEY_HEROES[heroId];
  if (!hero) return;
  currentSpideyHeroId = heroId;

  let activePillBtn = null;
  document.querySelectorAll('.spidey-hero-pill').forEach((btn) => {
    const isSel = btn.dataset.hero === heroId;
    btn.classList.toggle('is-selected', isSel);
    if (isSel) activePillBtn = btn;
  });

  if (activePillBtn && (announce || withSfx) && typeof activePillBtn.scrollIntoView === 'function') {
    activePillBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }

  document.getElementById('spidey-showcase-card').style.backgroundColor = hero.cardTint;
  setRealCartoonVisual(document.getElementById('spidey-svg-holder'), hero, hero.svg, false);
  document.getElementById('spidey-dot-1').style.backgroundColor = hero.dot1;
  document.getElementById('spidey-dot-2').style.backgroundColor = hero.dot2;
  document.getElementById('spidey-colors-label').textContent = hero.colorsLabel;
  document.getElementById('spidey-hero-title').textContent = hero.title;
  document.getElementById('spidey-hero-desc').textContent = hero.desc;

  const roleBadge = document.getElementById('spidey-role-badge');
  if (roleBadge) {
    const isVillain = hero.role === 'birbante';
    roleBadge.className = 'spidey-role-badge ' + (isVillain ? 'is-birbante' : 'is-eroe');
    roleBadge.textContent = isVillain ? `🎭 ${hero.tagLabel}` : `🦸 ${hero.tagLabel}`;
  }

  const tapHint = document.getElementById('spidey-tap-hint');
  if (tapHint) tapHint.textContent = hero.tapHint;

  const actIcon = document.getElementById('spidey-action-icon');
  const actLabel = document.getElementById('spidey-action-label');
  if (actIcon) actIcon.textContent = hero.actionIcon;
  if (actLabel) actLabel.textContent = hero.actionLabel;

  renderInteractiveChips(document.getElementById('spidey-hero-gadgets'), hero.gadgets);

  shootFriendlyWeb(false);
  playMelody([523.25, 659.25, 783.99]);

  if (withSfx) {
    playSpideyCharacterSfx(hero, false);
  }

  if (announce) {
    speakItalian(hero.speech);
  }
}

function shootFriendlyWeb(withSound = true) {
  const stage = document.getElementById('spidey-portrait-box');
  if (!stage) return;
  stage.classList.remove('web-bounce');
  void stage.offsetWidth;
  stage.classList.add('web-bounce');

  if (withSound) {
    const hero = SPIDEY_HEROES[currentSpideyHeroId] || SPIDEY_HEROES.spidey;
    playMelody([587.33, 783.99, 1046.5]);
    playSpideyCharacterSfx(hero, true);
    speakItalian(`${hero.actionLabel} Vai ${hero.shortName}!`);
    const rect = stage.getBoundingClientRect();
    spawnSparkle(rect.left + rect.width * 0.32, rect.top + rect.height * 0.45, hero.sparkle1 || '🕸️');
    spawnSparkle(rect.left + rect.width * 0.68, rect.top + rect.height * 0.35, hero.sparkle2 || '✨');
  }
}

function startNewSpideyMission(announce = false) {
  spideyMissionSolved = false;
  const pool = getFilteredSpideyHeroList(currentSpideyMissionFilter);
  const allHeroObjs = pool.length >= 3 ? pool : Object.values(SPIDEY_HEROES);

  if (spideyMissionQueue.length === 0) {
    spideyMissionQueue = [...allHeroObjs].sort(() => Math.random() - 0.5);
  }

  currentMissionHero = spideyMissionQueue.pop();
  const isVillain = currentMissionHero.role === 'birbante';

  const callerBadge = document.getElementById('spidey-mission-caller-badge');
  if (callerBadge) {
    callerBadge.textContent = isVillain ? '🚨 Allerta Birbante!' : '💻 WEB-STER chiama!';
    callerBadge.style.background = isVillain ? 'var(--col-viola)' : 'var(--col-blu)';
    callerBadge.style.boxShadow = isVillain ? '0 3px 0 var(--col-viola-dark)' : '0 3px 0 var(--col-blu-dark)';
  }

  document.getElementById('spidey-mission-colors-hint').textContent = `🎨 ${currentMissionHero.colorsShort}`;
  document.getElementById('spidey-mission-text').textContent = currentMissionHero.missionPrompt;
  const feedbackEl = document.getElementById('spidey-mission-feedback');
  feedbackEl.textContent = isVillain
    ? 'Tocca il birbante buffo con i colori giusti per risolvere il pasticcio!'
    : 'Tocca il super eroe amico con i colori giusti per completare la missione!';
  feedbackEl.classList.remove('is-success', 'is-hint');

  const nextBtn = document.getElementById('btn-next-spidey-mission');
  if (nextBtn) nextBtn.classList.remove('cta-next-pulse');

  const distractors = allHeroObjs
    .filter((h) => h.id !== currentMissionHero.id)
    .sort(() => Math.random() - 0.5)
    .slice(0, 2);

  const options = [currentMissionHero, ...distractors].sort(() => Math.random() - 0.5);
  const choicesEl = document.getElementById('spidey-mission-choices');
  choicesEl.innerHTML = '';

  options.forEach((hero) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'spidey-mission-card';
    btn.id = `spidey-mission-opt-${hero.id}`;
    btn.innerHTML = `
      <div class="spidey-mini-avatar"></div>
      <span class="animal-card-name">${hero.emoji} ${hero.shortName}</span>
      <span class="animal-card-sound">${hero.colorsShort}</span>
    `;
    setRealCartoonVisual(btn.querySelector('.spidey-mini-avatar'), hero, hero.svg, true);
    btn.addEventListener('click', (ev) => handleSpideyMissionChoice(hero, btn, ev));
    choicesEl.appendChild(btn);
  });

  if (announce) {
    speakItalian(currentMissionHero.missionSpeech);
  }
}

function handleSpideyMissionChoice(chosenHero, btnEl, ev) {
  const feedbackEl = document.getElementById('spidey-mission-feedback');
  const nextBtn = document.getElementById('btn-next-spidey-mission');

  if (chosenHero.id === currentMissionHero.id) {
    btnEl.classList.add('animal-correct');
    const isVillain = chosenHero.role === 'birbante';
    feedbackEl.textContent = isVillain
      ? `🎉 Trovato! Era proprio ${chosenHero.shortName} (${chosenHero.colorsShort})! La Squadra Spidey rimette tutto in ordine!`
      : `🎉 Missione compiuta con ${chosenHero.shortName} (${chosenHero.colorsShort})! Fantastico lavoro di squadra!`;
    feedbackEl.classList.remove('is-hint');
    feedbackEl.classList.add('is-success');
    if (nextBtn) nextBtn.classList.add('cta-next-pulse');

    playMelody([523.25, 659.25, 783.99, 1046.5]);
    playSpideyCharacterSfx(chosenHero, true);
    speakItalian(
      isVillain
        ? `Evviva! Hai scoperto il birbante ${chosenHero.shortName}! Forza Squadra Ragno!`
        : `Evviva! ${chosenHero.shortName} ha completato la missione! Forza Squadra Ragno!`
    );
    spawnSparkle(ev.clientX, ev.clientY, chosenHero.sparkle1 || '🕸️');

    if (!spideyMissionSolved) {
      spideyMissionSolved = true;
      spideyMissionsCompleted += 1;
      document.getElementById('spidey-missions-count').textContent = String(spideyMissionsCompleted);
      saveAppProgress();
      addStar(1);
      scheduleContinuousAdvance('spidey', 2200, () => {
        if (spideyMissionSolved) startNewSpideyMission(true);
      });
    }
  } else {
    btnEl.classList.remove('gentle-wiggle');
    void btnEl.offsetWidth;
    btnEl.classList.add('gentle-wiggle');
    playMarimbaNote(440, 0, 0.24);
    playSfxTone(330, 0, 0.18);
    feedbackEl.textContent = `😊 Quello è ${chosenHero.shortName} (${chosenHero.colorsShort})! Cerchiamo chi ha i colori ${currentMissionHero.colorsShort}!`;
    feedbackEl.classList.remove('is-success');
    feedbackEl.classList.add('is-hint');
    speakItalian(
      `Quello è ${chosenHero.shortName}, con i colori ${chosenHero.colorsShort}! Cerchiamo chi ha i colori ${currentMissionHero.colorsShort}!`
    );
  }
}

function applySpideyModeFromSubmenu(mode, announce = true) {
  const isTeam = mode === 'team';
  document.getElementById('btn-spidey-mode-team').classList.toggle('is-active', isTeam);
  document.getElementById('btn-spidey-mode-missions').classList.toggle('is-active', !isTeam);
  document.getElementById('spidey-team-view').hidden = !isTeam;
  document.getElementById('spidey-missions-view').hidden = isTeam;

  if (announce) {
    if (!isTeam) {
      speakItalian(currentMissionHero.missionSpeech);
    } else {
      speakItalian(SPIDEY_HEROES[currentSpideyHeroId].speech);
    }
  }
}

function setSpideySubmode(mode) {
  playMarimbaNote(587.33, 0, 0.22);
  playSfxTone(587.33, 0, 0.16);
  applySpideyModeFromSubmenu(mode, true);
}

/* ==========================================================================
   MONDO CARTONI: Blaze e le Mega Macchine, PAW Patrol e PJ Masks
   22 Personaggi educativi con ritratti SVG, colori, suoni e Missioni Quiz
   ========================================================================== */

const CARTOON_SHOWS = {
  blaze: {
    key: 'blaze',
    icon: '🔥',
    title: 'Blaze e le Mega Macchine',
    subtitle: 'Scopri Blaze, AJ e tutte le Mega Macchine di Axle City con i loro colori, turbo e super missioni!',
    callerBadge: '🏁 Axle City chiama!',
    callerColor: '#E85349',
    callerShadow: '#B22B22',
    teamCheer: 'Evviva le Mega Macchine!'
  },
  paw: {
    key: 'paw',
    icon: '🐾',
    title: 'PAW Patrol — La Squadra dei Cuccioli',
    subtitle: 'Nessun lavoro è troppo grande, nessun cucciolo è troppo piccolo! Scopri Chase, Marshall, Skye e tutta la squadra!',
    callerBadge: '🗼 Torre di Controllo chiama!',
    callerColor: '#2563EB',
    callerShadow: '#1D4ED8',
    teamCheer: 'PAW Patrol è sempre pronta!'
  },
  pjmasks: {
    key: 'pjmasks',
    icon: '🦉',
    title: 'PJ Masks — Super Pigiamini',
    subtitle: 'Di notte arrivano Gattoboy, Gufetta e Geco per fermare gli scherzi buffi di Romeo, Lunetta e Ninja della Notte!',
    callerBadge: '🌙 Quartier Generale PJ!',
    callerColor: '#7C3AED',
    callerShadow: '#5B21B6',
    teamCheer: 'PJ Masks, evviva, la notte è salva!'
  },
  topolino: {
    key: 'topolino',
    icon: '🐭',
    title: 'La Casa di Topolino & Amici',
    subtitle: 'Miska, Muska, Topolino! Scopri Topolino, Topolina, Paperino, Paperina, Pippo e Pluto con i loro colori e risate!',
    callerBadge: '✨ Casa di Topolino!',
    callerColor: '#E11D48',
    callerShadow: '#9F1239',
    teamCheer: 'Evviva Topolino e tutti i suoi amici!'
  },
  principesse: {
    key: 'principesse',
    icon: '👑',
    title: 'Principesse & Magia Disney (24 Personaggi)',
    subtitle: 'Scopri Frozen, Principesse, Aladdin, Il Re Leone, La Bella e la Bestia, Coco ed Encanto con colori, magie e quiz!',
    callerBadge: '🏰 Castello Incantato!',
    callerColor: '#EC4899',
    callerShadow: '#BE185D',
    teamCheer: 'Che magia nel regno delle fiabe!'
  },
  bluey: {
    key: 'bluey',
    icon: '🐶',
    title: 'Bluey & la Famiglia Heeler',
    subtitle: 'Giochiamo insieme a Bluey, Bingo, papà Bandit, mamma Chilli, Muffin e Chloe con giochi super buffi!',
    callerBadge: '🎈 Casa Heeler!',
    callerColor: '#2563EB',
    callerShadow: '#1E40AF',
    teamCheer: 'Evviva Bluey e Bingo!'
  },
  bing: {
    key: 'bing',
    icon: '🐰',
    title: 'Bing & i Suoi Amici',
    subtitle: 'È una cosa da Bing! Scopri Bing, Flop, Sula, Pando, Coco e il piccolo Charlie tra giochi, coccole e scoperte!',
    callerBadge: '🌈 Parco di Bing!',
    callerColor: '#EF4444',
    callerShadow: '#B91C1C',
    teamCheer: 'Bravissimo, è una cosa da Bing!'
  },
  onepiece: {
    key: 'onepiece',
    icon: '🏴‍☠️',
    title: 'One Piece — Ciurma di Cappello di Paglia',
    subtitle: 'Salpa sulla Thousand Sunny con Rufy, Zoro, Nami, Chopper e 20 mitici pirati alla ricerca del tesoro One Piece!',
    callerBadge: '⚓ Thousand Sunny!',
    callerColor: '#DC2626',
    callerShadow: '#991B1B',
    teamCheer: 'Evviva la Ciurma di Cappello di Paglia!'
  },
  dragonball: {
    key: 'dragonball',
    icon: '🐉',
    title: 'Dragon Ball — Guerrieri Z',
    subtitle: 'Kamehameha! Scopri Goku, Vegeta, Gohan, Piccolo, Bulma e tutti gli eroi alla ricerca delle 7 Sfere del Drago!',
    callerBadge: '🟠 7 Sfere del Drago!',
    callerColor: '#EA580C',
    callerShadow: '#9A3412',
    teamCheer: 'Potenza Super Saiyan al massimo!'
  },
  simpson: {
    key: 'simpson',
    icon: '🍩',
    title: 'I Simpson — Famiglia di Springfield',
    subtitle: 'D’oh! Scopri Homer, Marge, Bart, Lisa, Maggie e i simpatici vicini di Springfield tra ciambelle e risate!',
    callerBadge: '🍩 Springfield chiama!',
    callerColor: '#EAB308',
    callerShadow: '#A16207',
    teamCheer: 'Evviva la famiglia Simpson!'
  }
};

function buildCartoonSvg(c) {
  const bg = c.bgGradient || ['#FEF3C7', '#FDE68A'];
  const p = c.dot1;
  const s = c.dot2;

  if (c.svgType === 'onepiece') {
    const hair = c.hairColor || '#1E293B';
    const skin = c.skinColor || '#FDE2C4';
    const hatSvg = c.id === 'luffy'
      ? `<ellipse cx="120" cy="78" rx="60" ry="15" fill="#FACC15" stroke="#2B2118" stroke-width="4"/>
         <path d="M84 78 Q120 34 156 78 Z" fill="#FDE047" stroke="#2B2118" stroke-width="4"/>
         <path d="M88 73 Q120 67 152 73" fill="none" stroke="#DC2626" stroke-width="7"/>`
      : c.id === 'chopper'
      ? `<path d="M74 84 L82 44 Q120 34 158 44 L166 84 Z" fill="#EC4899" stroke="#2B2118" stroke-width="4"/>
         <line x1="112" y1="54" x2="128" y2="70" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>
         <line x1="128" y1="54" x2="112" y2="70" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>`
      : c.id === 'law'
      ? `<path d="M78 86 Q120 42 162 86 Z" fill="#FFFFFF" stroke="#2B2118" stroke-width="4"/>
         <circle cx="102" cy="70" r="5" fill="#1E293B"/><circle cx="126" cy="64" r="5" fill="#1E293B"/><circle cx="142" cy="74" r="4.5" fill="#1E293B"/>`
      : c.id === 'ace' || c.id === 'sabo'
      ? `<ellipse cx="120" cy="78" rx="58" ry="13" fill="${p}" stroke="#2B2118" stroke-width="4"/>
         <path d="M86 78 L94 46 Q120 38 146 46 L154 78 Z" fill="${p}" stroke="#2B2118" stroke-width="4"/>`
      : '';
    return `
      <svg viewBox="0 0 240 240" width="100%" height="100%" aria-hidden="true">
        <defs><radialGradient id="cg-${c.id}" cx="50%" cy="40%" r="60%"><stop offset="0%" stop-color="${bg[0]}"/><stop offset="100%" stop-color="${bg[1]}"/></radialGradient></defs>
        <circle cx="120" cy="120" r="110" fill="url(#cg-${c.id})" stroke="#2B2118" stroke-width="5"/>
        <path d="M58 212 Q78 158 120 158 Q162 158 182 212 Z" fill="${p}" stroke="#2B2118" stroke-width="5"/>
        <path d="M98 164 L120 190 L142 164" fill="${s}" stroke="#2B2118" stroke-width="3.5"/>
        <text x="120" y="204" text-anchor="middle" font-size="18">${c.emoji}</text>
        <circle cx="120" cy="116" r="44" fill="${skin}" stroke="#2B2118" stroke-width="4.5"/>
        <path d="M76 112 Q84 68 120 72 Q156 68 164 112 L152 94 L134 102 L120 88 L106 102 L88 94 Z" fill="${hair}" stroke="#2B2118" stroke-width="3.5" stroke-linejoin="round"/>
        ${hatSvg}
        <circle cx="104" cy="118" r="7.5" fill="#FFFFFF" stroke="#2B2118" stroke-width="3"/><circle cx="105" cy="118" r="4" fill="#1E293B"/>
        <circle cx="136" cy="118" r="7.5" fill="#FFFFFF" stroke="#2B2118" stroke-width="3"/><circle cx="135" cy="118" r="4" fill="#1E293B"/>
        <path d="M100 136 Q120 154 140 136" fill="none" stroke="#2B2118" stroke-width="4" stroke-linecap="round"/>
      </svg>`;
  }

  if (c.svgType === 'dragonball') {
    const hair = c.hairColor || '#1E293B';
    const skin = c.skinColor || '#FDE2C4';
    const spikyHair = c.bald
      ? ''
      : `<path d="M72 114 L58 84 L84 88 L78 52 L106 72 L120 38 L134 72 L162 52 L156 88 L182 84 L168 114 Q146 92 120 96 Q94 92 72 114 Z" fill="${hair}" stroke="#2B2118" stroke-width="4" stroke-linejoin="round"/>`;
    return `
      <svg viewBox="0 0 240 240" width="100%" height="100%" aria-hidden="true">
        <defs><radialGradient id="cg-${c.id}" cx="50%" cy="40%" r="60%"><stop offset="0%" stop-color="${bg[0]}"/><stop offset="100%" stop-color="${bg[1]}"/></radialGradient></defs>
        <circle cx="120" cy="120" r="110" fill="url(#cg-${c.id})" stroke="#2B2118" stroke-width="5"/>
        <circle cx="120" cy="120" r="96" fill="none" stroke="${s}" stroke-width="4" stroke-dasharray="10 8" opacity="0.7"/>
        <path d="M60 212 Q78 158 120 158 Q162 158 180 212 Z" fill="${p}" stroke="#2B2118" stroke-width="5"/>
        <path d="M96 160 L120 186 L144 160" fill="${s}" stroke="#2B2118" stroke-width="3.5"/>
        <text x="120" y="204" text-anchor="middle" font-size="18">${c.emoji}</text>
        <circle cx="120" cy="120" r="42" fill="${skin}" stroke="#2B2118" stroke-width="4.5"/>
        ${spikyHair}
        <path d="M92 108 L112 114" stroke="#2B2118" stroke-width="4" stroke-linecap="round"/>
        <path d="M148 108 L128 114" stroke="#2B2118" stroke-width="4" stroke-linecap="round"/>
        <circle cx="104" cy="122" r="7" fill="#FFFFFF" stroke="#2B2118" stroke-width="3"/><circle cx="105" cy="122" r="3.8" fill="#1E293B"/>
        <circle cx="136" cy="122" r="7" fill="#FFFFFF" stroke="#2B2118" stroke-width="3"/><circle cx="135" cy="122" r="3.8" fill="#1E293B"/>
        <path d="M104 140 Q120 152 136 140" fill="none" stroke="#2B2118" stroke-width="4" stroke-linecap="round"/>
      </svg>`;
  }

  if (c.svgType === 'simpson') {
    const hairSvg = c.id === 'marge'
      ? `<rect x="86" y="24" width="68" height="72" rx="32" fill="#2563EB" stroke="#2B2118" stroke-width="4.5"/>`
      : c.id === 'bart'
      ? `<path d="M84 96 L86 64 L98 78 L108 58 L120 76 L132 58 L142 78 L154 64 L156 96 Z" fill="#FACC15" stroke="#2B2118" stroke-width="4" stroke-linejoin="round"/>`
      : c.id === 'lisa' || c.id === 'maggie'
      ? `<path d="M74 114 L64 92 L82 86 L82 64 L102 74 L120 56 L138 74 L158 64 L158 86 L176 92 L166 114 Z" fill="#FACC15" stroke="#2B2118" stroke-width="4" stroke-linejoin="round"/>`
      : c.id === 'krusty'
      ? `<circle cx="74" cy="96" r="22" fill="#14B8A6" stroke="#2B2118" stroke-width="4"/><circle cx="166" cy="96" r="22" fill="#14B8A6" stroke="#2B2118" stroke-width="4"/>`
      : `<path d="M106 76 Q114 60 120 74 Q126 60 134 76" fill="none" stroke="#2B2118" stroke-width="4" stroke-linecap="round"/>`;
    const beardSvg = c.id === 'homer'
      ? `<ellipse cx="120" cy="144" rx="34" ry="22" fill="#D4A373" stroke="#2B2118" stroke-width="3.5"/>`
      : c.id === 'ned'
      ? `<path d="M98 136 Q120 128 142 136 L138 146 Q120 142 102 146 Z" fill="#92400E" stroke="#2B2118" stroke-width="3"/>`
      : '';
    return `
      <svg viewBox="0 0 240 240" width="100%" height="100%" aria-hidden="true">
        <defs><radialGradient id="cg-${c.id}" cx="50%" cy="40%" r="60%"><stop offset="0%" stop-color="${bg[0]}"/><stop offset="100%" stop-color="${bg[1]}"/></radialGradient></defs>
        <circle cx="120" cy="120" r="110" fill="url(#cg-${c.id})" stroke="#2B2118" stroke-width="5"/>
        <path d="M62 212 Q78 162 120 162 Q162 162 178 212 Z" fill="${p}" stroke="#2B2118" stroke-width="5"/>
        <text x="120" y="204" text-anchor="middle" font-size="18">${c.emoji}</text>
        ${hairSvg}
        <ellipse cx="120" cy="122" rx="40" ry="44" fill="#FACC15" stroke="#2B2118" stroke-width="4.5"/>
        ${beardSvg}
        <circle cx="106" cy="112" r="12" fill="#FFFFFF" stroke="#2B2118" stroke-width="3.5"/><circle cx="107" cy="112" r="3.5" fill="#1E293B"/>
        <circle cx="134" cy="112" r="12" fill="#FFFFFF" stroke="#2B2118" stroke-width="3.5"/><circle cx="133" cy="112" r="3.5" fill="#1E293B"/>
        <path d="M104 142 Q120 154 136 142" fill="none" stroke="#2B2118" stroke-width="4" stroke-linecap="round"/>
      </svg>`;
  }

  if (c.svgType === 'mouse') {
    const isMinnie = c.id === 'topolina';
    const isPluto = c.id === 'pluto';
    const isPippo = c.id === 'pippo';
    const earColor = isPluto ? '#1E293B' : '#1E293B';
    const headFill = isPluto ? '#FACC15' : '#1E293B';
    const faceFill = isPluto ? '#FDE047' : '#FDE2C4';
    const earsSvg = isPluto || isPippo
      ? `<ellipse cx="64" cy="126" rx="18" ry="44" transform="rotate(18 64 126)" fill="${earColor}" stroke="#2B2118" stroke-width="4.5"/>
         <ellipse cx="176" cy="126" rx="18" ry="44" transform="rotate(-18 176 126)" fill="${earColor}" stroke="#2B2118" stroke-width="4.5"/>`
      : `<circle cx="72" cy="70" r="30" fill="${earColor}" stroke="#2B2118" stroke-width="4.5"/>
         <circle cx="168" cy="70" r="30" fill="${earColor}" stroke="#2B2118" stroke-width="4.5"/>`;
    const bowOrHat = isMinnie
      ? `<path d="M90 70 Q120 56 150 70 Q138 92 120 82 Q102 92 90 70 Z" fill="${p}" stroke="#2B2118" stroke-width="4"/>
         <circle cx="120" cy="74" r="9" fill="${p}" stroke="#2B2118" stroke-width="3.5"/>
         <circle cx="102" cy="74" r="3.5" fill="#FFFFFF"/>
         <circle cx="138" cy="74" r="3.5" fill="#FFFFFF"/>`
      : isPippo
      ? `<path d="M92 78 L104 42 Q120 34 136 42 L148 78 Z" fill="#22C55E" stroke="#2B2118" stroke-width="4"/>
         <rect x="88" y="72" width="64" height="10" rx="5" fill="#1E293B"/>`
      : '';
    return `
      <svg viewBox="0 0 240 240" width="100%" height="100%" aria-hidden="true">
        <defs><radialGradient id="cg-${c.id}" cx="50%" cy="40%" r="60%"><stop offset="0%" stop-color="${bg[0]}"/><stop offset="100%" stop-color="${bg[1]}"/></radialGradient></defs>
        <circle cx="120" cy="120" r="110" fill="url(#cg-${c.id})" stroke="#2B2118" stroke-width="5"/>
        <path d="M68 210 Q78 164 120 164 Q162 164 172 210 Z" fill="${p}" stroke="#2B2118" stroke-width="5"/>
        <circle cx="106" cy="190" r="6" fill="${s}"/><circle cx="134" cy="190" r="6" fill="${s}"/>
        ${earsSvg}
        <circle cx="120" cy="118" r="46" fill="${headFill}" stroke="#2B2118" stroke-width="5"/>
        <ellipse cx="105" cy="118" rx="18" ry="26" fill="${faceFill}"/>
        <ellipse cx="135" cy="118" rx="18" ry="26" fill="${faceFill}"/>
        <ellipse cx="120" cy="138" rx="34" ry="22" fill="${faceFill}"/>
        ${bowOrHat}
        <ellipse cx="106" cy="112" rx="7" ry="11" fill="#FFFFFF" stroke="#2B2118" stroke-width="3"/>
        <circle cx="107" cy="115" r="4.5" fill="#1E293B"/>
        <ellipse cx="134" cy="112" rx="7" ry="11" fill="#FFFFFF" stroke="#2B2118" stroke-width="3"/>
        <circle cx="133" cy="115" r="4.5" fill="#1E293B"/>
        <ellipse cx="120" cy="128" rx="10" ry="7" fill="#1E293B"/>
        <path d="M98 140 Q120 156 142 140" fill="none" stroke="#2B2118" stroke-width="4" stroke-linecap="round"/>
      </svg>`;
  }

  if (c.svgType === 'duck') {
    const isDaisy = c.id === 'paperina';
    const topPiece = isDaisy
      ? `<path d="M84 72 Q120 50 156 72 Q140 94 120 82 Q100 94 84 72 Z" fill="${p}" stroke="#2B2118" stroke-width="4"/>
         <circle cx="120" cy="74" r="9" fill="${s}" stroke="#2B2118" stroke-width="3.5"/>`
      : `<ellipse cx="120" cy="64" rx="36" ry="16" fill="#2563EB" stroke="#2B2118" stroke-width="4"/>
         <rect x="92" y="68" width="56" height="10" rx="4" fill="#1E293B"/>
         <path d="M150 68 L174 82 L168 90 L146 76 Z" fill="#1E293B"/>`;
    return `
      <svg viewBox="0 0 240 240" width="100%" height="100%" aria-hidden="true">
        <defs><radialGradient id="cg-${c.id}" cx="50%" cy="40%" r="60%"><stop offset="0%" stop-color="${bg[0]}"/><stop offset="100%" stop-color="${bg[1]}"/></radialGradient></defs>
        <circle cx="120" cy="120" r="110" fill="url(#cg-${c.id})" stroke="#2B2118" stroke-width="5"/>
        <path d="M68 210 Q78 164 120 164 Q162 164 172 210 Z" fill="${p}" stroke="#2B2118" stroke-width="5"/>
        <path d="M104 172 L120 184 L136 172" fill="${s}" stroke="#2B2118" stroke-width="3.5"/>
        <circle cx="120" cy="118" r="46" fill="#FFFFFF" stroke="#2B2118" stroke-width="5"/>
        ${topPiece}
        <ellipse cx="104" cy="108" rx="8" ry="12" fill="#FFFFFF" stroke="#2B2118" stroke-width="3"/>
        <circle cx="106" cy="111" r="4.5" fill="#1D4ED8"/>
        <ellipse cx="136" cy="108" rx="8" ry="12" fill="#FFFFFF" stroke="#2B2118" stroke-width="3"/>
        <circle cx="134" cy="111" r="4.5" fill="#1D4ED8"/>
        <!-- Becco arancione -->
        <ellipse cx="120" cy="136" rx="30" ry="15" fill="#FB923C" stroke="#2B2118" stroke-width="4"/>
        <path d="M98 136 Q120 148 142 136" fill="none" stroke="#2B2118" stroke-width="3.5" stroke-linecap="round"/>
      </svg>`;
  }

  if (c.svgType === 'princess') {
    const hair = c.hairColor || '#FACC15';
    const skin = c.skinColor || '#FDE2C4';
    return `
      <svg viewBox="0 0 240 240" width="100%" height="100%" aria-hidden="true">
        <defs><radialGradient id="cg-${c.id}" cx="50%" cy="40%" r="60%"><stop offset="0%" stop-color="${bg[0]}"/><stop offset="100%" stop-color="${bg[1]}"/></radialGradient></defs>
        <circle cx="120" cy="120" r="110" fill="url(#cg-${c.id})" stroke="#2B2118" stroke-width="5"/>
        <!-- Capelli lunghi dietro -->
        <ellipse cx="120" cy="126" rx="60" ry="64" fill="${hair}" stroke="#2B2118" stroke-width="4.5"/>
        <!-- Abito da Principessa -->
        <path d="M62 212 Q78 160 120 160 Q162 160 178 212 Z" fill="${p}" stroke="#2B2118" stroke-width="5"/>
        <path d="M92 164 Q120 184 148 164" fill="none" stroke="${s}" stroke-width="6" stroke-linecap="round"/>
        <text x="120" y="196" text-anchor="middle" font-size="18">${c.emoji}</text>
        <!-- Viso -->
        <circle cx="120" cy="116" r="42" fill="${skin}" stroke="#2B2118" stroke-width="4.5"/>
        <!-- Frangia -->
        <path d="M78 110 Q98 70 120 76 Q142 70 162 110 Q142 90 120 94 Q98 90 78 110 Z" fill="${hair}" stroke="#2B2118" stroke-width="3.5"/>
        <!-- Corona / Tiara -->
        ${c.noCrown ? '' : `<path d="M92 78 L100 54 L112 68 L120 48 L128 68 L140 54 L148 78 Z" fill="#FACC15" stroke="#2B2118" stroke-width="3.5" stroke-linejoin="round"/><circle cx="120" cy="64" r="4.5" fill="${p}"/>`}
        <!-- Occhi dolci -->
        <circle cx="104" cy="118" r="8" fill="#FFFFFF" stroke="#2B2118" stroke-width="3"/>
        <circle cx="105" cy="118" r="4.2" fill="#1E293B"/>
        <circle cx="107" cy="116" r="1.8" fill="#FFFFFF"/>
        <circle cx="136" cy="118" r="8" fill="#FFFFFF" stroke="#2B2118" stroke-width="3"/>
        <circle cx="135" cy="118" r="4.2" fill="#1E293B"/>
        <circle cx="137" cy="116" r="1.8" fill="#FFFFFF"/>
        ${c.glasses ? `<circle cx="104" cy="118" r="13" fill="none" stroke="#16A34A" stroke-width="3.5"/><circle cx="136" cy="118" r="13" fill="none" stroke="#16A34A" stroke-width="3.5"/><line x1="117" y1="118" x2="123" y2="118" stroke="#16A34A" stroke-width="3.5"/>` : ''}
        <circle cx="94" cy="130" r="5" fill="#FDA4AF" opacity="0.65"/>
        <circle cx="146" cy="130" r="5" fill="#FDA4AF" opacity="0.65"/>
        <path d="M108 138 Q120 148 132 138" fill="none" stroke="#E11D48" stroke-width="3.8" stroke-linecap="round"/>
      </svg>`;
  }

  if (c.svgType === 'disneyHero') {
    const hair = c.hairColor || '#1E293B';
    const skin = c.skinColor || '#D99B66';
    const hatSvg = c.id === 'aladdin'
      ? `<path d="M106 72 L112 52 L128 52 L134 72 Z" fill="#EF4444" stroke="#2B2118" stroke-width="3.5"/>`
      : c.id === 'miguel'
      ? `<path d="M74 118 Q74 64 120 64 Q166 64 166 118" fill="none" stroke="#EF4444" stroke-width="10" stroke-linecap="round"/>`
      : '';
    return `
      <svg viewBox="0 0 240 240" width="100%" height="100%" aria-hidden="true">
        <defs><radialGradient id="cg-${c.id}" cx="50%" cy="40%" r="60%"><stop offset="0%" stop-color="${bg[0]}"/><stop offset="100%" stop-color="${bg[1]}"/></radialGradient></defs>
        <circle cx="120" cy="120" r="110" fill="url(#cg-${c.id})" stroke="#2B2118" stroke-width="5"/>
        <path d="M62 212 Q78 158 120 158 Q162 158 178 212 Z" fill="${p}" stroke="#2B2118" stroke-width="5"/>
        <path d="M96 164 L120 186 L144 164" fill="none" stroke="${s}" stroke-width="5" stroke-linecap="round"/>
        <text x="120" y="200" text-anchor="middle" font-size="18">${c.emoji}</text>
        <circle cx="120" cy="116" r="44" fill="${skin}" stroke="#2B2118" stroke-width="4.5"/>
        <path d="M76 112 Q88 66 120 72 Q152 66 164 112 Q144 90 120 94 Q96 90 76 112 Z" fill="${hair}" stroke="#2B2118" stroke-width="3.5"/>
        ${hatSvg}
        <circle cx="104" cy="118" r="8" fill="#FFFFFF" stroke="#2B2118" stroke-width="3"/><circle cx="105" cy="118" r="4.2" fill="#1E293B"/>
        <circle cx="136" cy="118" r="8" fill="#FFFFFF" stroke="#2B2118" stroke-width="3"/><circle cx="135" cy="118" r="4.2" fill="#1E293B"/>
        <path d="M106 138 Q120 150 134 138" fill="none" stroke="#2B2118" stroke-width="4" stroke-linecap="round"/>
      </svg>`;
  }

  if (c.svgType === 'genie') {
    return `
      <svg viewBox="0 0 240 240" width="100%" height="100%" aria-hidden="true">
        <defs><radialGradient id="cg-${c.id}" cx="50%" cy="40%" r="60%"><stop offset="0%" stop-color="${bg[0]}"/><stop offset="100%" stop-color="${bg[1]}"/></radialGradient></defs>
        <circle cx="120" cy="120" r="110" fill="url(#cg-${c.id})" stroke="#2B2118" stroke-width="5"/>
        <path d="M120 62 Q132 36 146 46" fill="none" stroke="#1E293B" stroke-width="9" stroke-linecap="round"/>
        <path d="M70 210 Q84 156 120 156 Q156 156 170 210 Z" fill="#38BDF8" stroke="#2B2118" stroke-width="5"/>
        <rect x="92" y="186" width="56" height="16" rx="8" fill="#EF4444" stroke="#2B2118" stroke-width="3.5"/>
        <circle cx="120" cy="114" r="44" fill="#38BDF8" stroke="#2B2118" stroke-width="5"/>
        <circle cx="104" cy="110" r="8" fill="#FFFFFF" stroke="#2B2118" stroke-width="3"/><circle cx="105" cy="110" r="4.2" fill="#1E293B"/>
        <circle cx="136" cy="110" r="8" fill="#FFFFFF" stroke="#2B2118" stroke-width="3"/><circle cx="135" cy="110" r="4.2" fill="#1E293B"/>
        <path d="M100 132 Q120 150 140 132" fill="none" stroke="#1E293B" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M114 152 Q120 166 126 152" fill="#1E293B"/>
      </svg>`;
  }

  if (c.svgType === 'beast') {
    return `
      <svg viewBox="0 0 240 240" width="100%" height="100%" aria-hidden="true">
        <defs><radialGradient id="cg-${c.id}" cx="50%" cy="40%" r="60%"><stop offset="0%" stop-color="${bg[0]}"/><stop offset="100%" stop-color="${bg[1]}"/></radialGradient></defs>
        <circle cx="120" cy="120" r="110" fill="url(#cg-${c.id})" stroke="#2B2118" stroke-width="5"/>
        <path d="M62 212 Q78 160 120 160 Q162 160 178 212 Z" fill="#1D4ED8" stroke="#2B2118" stroke-width="5"/>
        <path d="M104 166 L120 190 L136 166" fill="#FFFFFF" stroke="#FACC15" stroke-width="4"/>
        <!-- Criniera e corna buffe -->
        <circle cx="120" cy="118" r="56" fill="#78350F" stroke="#2B2118" stroke-width="5"/>
        <path d="M78 84 Q66 56 88 64" fill="none" stroke="#FEF3C7" stroke-width="10" stroke-linecap="round"/>
        <path d="M162 84 Q174 56 152 64" fill="none" stroke="#FEF3C7" stroke-width="10" stroke-linecap="round"/>
        <circle cx="120" cy="122" r="40" fill="#B45309" stroke="#2B2118" stroke-width="4"/>
        <circle cx="104" cy="114" r="8" fill="#FFFFFF" stroke="#2B2118" stroke-width="3"/><circle cx="105" cy="114" r="4.2" fill="#2563EB"/>
        <circle cx="136" cy="114" r="8" fill="#FFFFFF" stroke="#2B2118" stroke-width="3"/><circle cx="135" cy="114" r="4.2" fill="#2563EB"/>
        <ellipse cx="120" cy="132" rx="14" ry="9" fill="#451A03"/>
        <path d="M104 146 Q120 156 136 146" fill="none" stroke="#FEF3C7" stroke-width="4" stroke-linecap="round"/>
      </svg>`;
  }

  if (c.svgType === 'candle') {
    return `
      <svg viewBox="0 0 240 240" width="100%" height="100%" aria-hidden="true">
        <defs><radialGradient id="cg-${c.id}" cx="50%" cy="40%" r="60%"><stop offset="0%" stop-color="${bg[0]}"/><stop offset="100%" stop-color="${bg[1]}"/></radialGradient></defs>
        <circle cx="120" cy="120" r="110" fill="url(#cg-${c.id})" stroke="#2B2118" stroke-width="5"/>
        <path d="M120 34 Q134 54 120 68 Q106 54 120 34 Z" fill="#F97316" stroke="#2B2118" stroke-width="3.5"/>
        <path d="M120 44 Q127 55 120 64 Q113 55 120 44 Z" fill="#FEF08A"/>
        <rect x="98" y="68" width="44" height="108" rx="12" fill="#FFFBEB" stroke="#2B2118" stroke-width="4.5"/>
        <path d="M84 176 L156 176 L146 206 L94 206 Z" fill="#FACC15" stroke="#2B2118" stroke-width="4.5"/>
        <circle cx="110" cy="108" r="6" fill="#1E293B"/><circle cx="130" cy="108" r="6" fill="#1E293B"/>
        <path d="M108 126 Q120 138 132 126" fill="none" stroke="#2B2118" stroke-width="4" stroke-linecap="round"/>
      </svg>`;
  }

  if (c.svgType === 'clock') {
    return `
      <svg viewBox="0 0 240 240" width="100%" height="100%" aria-hidden="true">
        <defs><radialGradient id="cg-${c.id}" cx="50%" cy="40%" r="60%"><stop offset="0%" stop-color="${bg[0]}"/><stop offset="100%" stop-color="${bg[1]}"/></radialGradient></defs>
        <circle cx="120" cy="120" r="110" fill="url(#cg-${c.id})" stroke="#2B2118" stroke-width="5"/>
        <rect x="74" y="66" width="92" height="134" rx="22" fill="#92400E" stroke="#2B2118" stroke-width="5"/>
        <circle cx="120" cy="122" r="36" fill="#FEF9C3" stroke="#FACC15" stroke-width="5"/>
        <line x1="120" y1="122" x2="120" y2="96" stroke="#1E293B" stroke-width="4.5" stroke-linecap="round"/>
        <line x1="120" y1="122" x2="142" y2="122" stroke="#1E293B" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="120" cy="122" r="5" fill="#EF4444"/>
        <path d="M104 172 Q120 184 136 172" fill="none" stroke="#FEF08A" stroke-width="4" stroke-linecap="round"/>
      </svg>`;
  }

  if (c.svgType === 'calavera') {
    return `
      <svg viewBox="0 0 240 240" width="100%" height="100%" aria-hidden="true">
        <defs><radialGradient id="cg-${c.id}" cx="50%" cy="40%" r="60%"><stop offset="0%" stop-color="${bg[0]}"/><stop offset="100%" stop-color="${bg[1]}"/></radialGradient></defs>
        <circle cx="120" cy="120" r="110" fill="url(#cg-${c.id})" stroke="#2B2118" stroke-width="5"/>
        <path d="M68 210 Q78 164 120 164 Q162 164 172 210 Z" fill="${p}" stroke="#2B2118" stroke-width="5"/>
        <ellipse cx="120" cy="70" rx="54" ry="14" fill="#FDE047" stroke="#2B2118" stroke-width="4"/>
        <path d="M90 70 Q120 34 150 70 Z" fill="#FACC15" stroke="#2B2118" stroke-width="4"/>
        <circle cx="120" cy="120" r="42" fill="#FFFFFF" stroke="#2B2118" stroke-width="4.5"/>
        <circle cx="104" cy="116" r="10" fill="#A855F7" stroke="#2B2118" stroke-width="3"/><circle cx="104" cy="116" r="4" fill="#FFFFFF"/>
        <circle cx="136" cy="116" r="10" fill="#A855F7" stroke="#2B2118" stroke-width="3"/><circle cx="136" cy="116" r="4" fill="#FFFFFF"/>
        <path d="M115 130 L125 130 L120 123 Z" fill="#F97316"/>
        <path d="M102 142 Q120 154 138 142" fill="none" stroke="#2B2118" stroke-width="4" stroke-linecap="round"/>
      </svg>`;
  }

  if (c.svgType === 'critter') {
    const isPumbaa = c.id === 'pumbaa';
    return `
      <svg viewBox="0 0 240 240" width="100%" height="100%" aria-hidden="true">
        <defs><radialGradient id="cg-${c.id}" cx="50%" cy="40%" r="60%"><stop offset="0%" stop-color="${bg[0]}"/><stop offset="100%" stop-color="${bg[1]}"/></radialGradient></defs>
        <circle cx="120" cy="120" r="110" fill="url(#cg-${c.id})" stroke="#2B2118" stroke-width="5"/>
        <circle cx="76" cy="86" r="18" fill="${p}" stroke="#2B2118" stroke-width="4"/>
        <circle cx="164" cy="86" r="18" fill="${p}" stroke="#2B2118" stroke-width="4"/>
        <circle cx="120" cy="126" r="50" fill="${p}" stroke="#2B2118" stroke-width="5"/>
        <ellipse cx="120" cy="144" rx="28" ry="18" fill="${s}" stroke="#2B2118" stroke-width="3.5"/>
        ${isPumbaa ? '<path d="M84 148 Q74 128 88 134 M156 148 Q166 128 152 134" fill="none" stroke="#FEF9C3" stroke-width="7" stroke-linecap="round"/>' : ''}
        <circle cx="102" cy="114" r="8" fill="#FFFFFF" stroke="#2B2118" stroke-width="3"/><circle cx="103" cy="114" r="4.5" fill="#1E293B"/>
        <circle cx="138" cy="114" r="8" fill="#FFFFFF" stroke="#2B2118" stroke-width="3"/><circle cx="137" cy="114" r="4.5" fill="#1E293B"/>
        <ellipse cx="120" cy="138" rx="9" ry="6" fill="#1E293B"/>
        <path d="M106 154 Q120 164 134 154" fill="none" stroke="#2B2118" stroke-width="3.8" stroke-linecap="round"/>
      </svg>`;
  }

  if (c.svgType === 'snowman') {
    return `
      <svg viewBox="0 0 240 240" width="100%" height="100%" aria-hidden="true">
        <defs><radialGradient id="cg-${c.id}" cx="50%" cy="40%" r="60%"><stop offset="0%" stop-color="${bg[0]}"/><stop offset="100%" stop-color="${bg[1]}"/></radialGradient></defs>
        <circle cx="120" cy="120" r="110" fill="url(#cg-${c.id})" stroke="#2B2118" stroke-width="5"/>
        <path d="M120 64 L112 42 M120 64 L122 38 M120 64 L132 44" stroke="#78350F" stroke-width="4" stroke-linecap="round"/>
        <circle cx="120" cy="184" r="38" fill="#FFFFFF" stroke="#2B2118" stroke-width="4.5"/>
        <circle cx="120" cy="176" r="6" fill="#1E293B"/><circle cx="120" cy="196" r="6" fill="#1E293B"/>
        <ellipse cx="120" cy="114" rx="38" ry="44" fill="#FFFFFF" stroke="#2B2118" stroke-width="4.5"/>
        <circle cx="106" cy="102" r="7" fill="#FFFFFF" stroke="#2B2118" stroke-width="3"/><circle cx="107" cy="102" r="3.5" fill="#1E293B"/>
        <circle cx="134" cy="102" r="7" fill="#FFFFFF" stroke="#2B2118" stroke-width="3"/><circle cx="133" cy="102" r="3.5" fill="#1E293B"/>
        <path d="M120 112 L156 118 L120 124 Z" fill="#F97316" stroke="#2B2118" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M98 130 Q120 150 142 130" fill="none" stroke="#2B2118" stroke-width="4" stroke-linecap="round"/>
        <rect x="112" y="135" width="16" height="8" rx="2" fill="#FFFFFF" stroke="#2B2118" stroke-width="2.5"/>
      </svg>`;
  }

  if (c.svgType === 'lion') {
    return `
      <svg viewBox="0 0 240 240" width="100%" height="100%" aria-hidden="true">
        <defs><radialGradient id="cg-${c.id}" cx="50%" cy="40%" r="60%"><stop offset="0%" stop-color="${bg[0]}"/><stop offset="100%" stop-color="${bg[1]}"/></radialGradient></defs>
        <circle cx="120" cy="120" r="110" fill="url(#cg-${c.id})" stroke="#2B2118" stroke-width="5"/>
        ${c.noMane ? '' : `<circle cx="120" cy="124" r="68" fill="${s}" stroke="#2B2118" stroke-width="5"/>`}
        <circle cx="80" cy="76" r="18" fill="${p}" stroke="#2B2118" stroke-width="4"/>
        <circle cx="160" cy="76" r="18" fill="${p}" stroke="#2B2118" stroke-width="4"/>
        <circle cx="120" cy="124" r="48" fill="${p}" stroke="#2B2118" stroke-width="4.5"/>
        <ellipse cx="120" cy="140" rx="26" ry="18" fill="#FEF3C7"/>
        <circle cx="102" cy="116" r="8" fill="#FFFFFF" stroke="#2B2118" stroke-width="3"/><circle cx="103" cy="116" r="4.5" fill="#1E293B"/>
        <circle cx="138" cy="116" r="8" fill="#FFFFFF" stroke="#2B2118" stroke-width="3"/><circle cx="137" cy="116" r="4.5" fill="#1E293B"/>
        <path d="M111 130 L129 130 L120 140 Z" fill="#B45309" stroke="#2B2118" stroke-width="3"/>
        <path d="M106 146 Q120 156 134 146" fill="none" stroke="#2B2118" stroke-width="3.8" stroke-linecap="round"/>
      </svg>`;
  }

  if (c.svgType === 'heeler') {
    const snout = c.snoutColor || '#FDE68A';
    const patch = c.patchColor || s;
    return `
      <svg viewBox="0 0 240 240" width="100%" height="100%" aria-hidden="true">
        <defs><radialGradient id="cg-${c.id}" cx="50%" cy="40%" r="60%"><stop offset="0%" stop-color="${bg[0]}"/><stop offset="100%" stop-color="${bg[1]}"/></radialGradient></defs>
        <circle cx="120" cy="120" r="110" fill="url(#cg-${c.id})" stroke="#2B2118" stroke-width="5"/>
        <!-- Orecchie a punta stile Bluey -->
        <path d="M74 96 L82 40 L108 86 Z" fill="${p}" stroke="#2B2118" stroke-width="4.5" stroke-linejoin="round"/>
        <path d="M82 86 L86 56 L100 84 Z" fill="${snout}"/>
        <path d="M166 96 L158 40 L132 86 Z" fill="${p}" stroke="#2B2118" stroke-width="4.5" stroke-linejoin="round"/>
        <path d="M158 86 L154 56 L140 84 Z" fill="${snout}"/>
        <!-- Corpo rettangolare arrotondato stile Bluey -->
        <rect x="74" y="82" width="92" height="126" rx="28" fill="${p}" stroke="#2B2118" stroke-width="5"/>
        <!-- Macchie occhi -->
        <rect x="76" y="86" width="36" height="44" rx="14" fill="${patch}"/>
        <rect x="128" y="86" width="36" height="44" rx="14" fill="${patch}"/>
        <!-- Musetto chiaro -->
        <rect x="84" y="122" width="72" height="44" rx="18" fill="${snout}" stroke="#2B2118" stroke-width="3.5"/>
        <!-- Occhi grandi -->
        <ellipse cx="104" cy="110" rx="10" ry="13" fill="#FFFFFF" stroke="#2B2118" stroke-width="3"/>
        <circle cx="106" cy="112" r="5" fill="#1E293B"/>
        <ellipse cx="136" cy="110" rx="10" ry="13" fill="#FFFFFF" stroke="#2B2118" stroke-width="3"/>
        <circle cx="134" cy="112" r="5" fill="#1E293B"/>
        <!-- Nasino -->
        <ellipse cx="120" cy="134" rx="11" ry="8" fill="#1E293B"/>
        <path d="M104 148 Q120 160 136 148" fill="none" stroke="#2B2118" stroke-width="4" stroke-linecap="round"/>
      </svg>`;
  }

  if (c.svgType === 'bing') {
    const isElephant = c.id === 'sula';
    const isFlop = c.id === 'flop';
    const isPanda = c.id === 'pando';
    const headCol = c.headColor || '#1E293B';
    const earsSvg = isElephant
      ? `<circle cx="64" cy="116" r="30" fill="${headCol}" stroke="#2B2118" stroke-width="4.5"/>
         <circle cx="176" cy="116" r="30" fill="${headCol}" stroke="#2B2118" stroke-width="4.5"/>`
      : isFlop
      ? `<ellipse cx="76" cy="108" rx="14" ry="26" transform="rotate(24 76 108)" fill="${headCol}" stroke="#2B2118" stroke-width="4"/>
         <ellipse cx="164" cy="108" rx="14" ry="26" transform="rotate(-24 164 108)" fill="${headCol}" stroke="#2B2118" stroke-width="4"/>`
      : isPanda
      ? `<circle cx="82" cy="76" r="18" fill="#1E293B" stroke="#2B2118" stroke-width="4"/>
         <circle cx="158" cy="76" r="18" fill="#1E293B" stroke="#2B2118" stroke-width="4"/>`
      : `<ellipse cx="98" cy="58" rx="13" ry="34" transform="rotate(-8 98 58)" fill="${headCol}" stroke="#2B2118" stroke-width="4.5"/>
         <ellipse cx="142" cy="58" rx="13" ry="34" transform="rotate(8 142 58)" fill="${headCol}" stroke="#2B2118" stroke-width="4.5"/>`;
    return `
      <svg viewBox="0 0 240 240" width="100%" height="100%" aria-hidden="true">
        <defs><radialGradient id="cg-${c.id}" cx="50%" cy="40%" r="60%"><stop offset="0%" stop-color="${bg[0]}"/><stop offset="100%" stop-color="${bg[1]}"/></radialGradient></defs>
        <circle cx="120" cy="120" r="110" fill="url(#cg-${c.id})" stroke="#2B2118" stroke-width="5"/>
        <!-- Salopette / Vestitino -->
        <path d="M68 210 Q78 162 120 162 Q162 162 172 210 Z" fill="${p}" stroke="#2B2118" stroke-width="5"/>
        <circle cx="120" cy="186" r="11" fill="${s}" stroke="#2B2118" stroke-width="3"/>
        ${earsSvg}
        <circle cx="120" cy="118" r="44" fill="${headCol}" stroke="#2B2118" stroke-width="5"/>
        ${isPanda ? '<ellipse cx="102" cy="114" rx="12" ry="14" fill="#1E293B"/><ellipse cx="138" cy="114" rx="12" ry="14" fill="#1E293B"/>' : ''}
        <circle cx="104" cy="114" r="8" fill="#FFFFFF" stroke="#2B2118" stroke-width="3"/><circle cx="105" cy="114" r="4.5" fill="${c.eyeColor || '#16A34A'}"/>
        <circle cx="136" cy="114" r="8" fill="#FFFFFF" stroke="#2B2118" stroke-width="3"/><circle cx="135" cy="114" r="4.5" fill="${c.eyeColor || '#16A34A'}"/>
        ${isElephant
          ? `<path d="M120 124 Q120 152 138 148" fill="none" stroke="${headCol}" stroke-width="14" stroke-linecap="round"/><path d="M120 124 Q120 152 138 148" fill="none" stroke="#2B2118" stroke-width="3.5" stroke-linecap="round"/>`
          : `<ellipse cx="120" cy="128" rx="7" ry="5" fill="#F472B6"/>
             <path d="M106 140 Q120 150 134 140" fill="none" stroke="${headCol === '#1E293B' ? '#FFFFFF' : '#2B2118'}" stroke-width="4" stroke-linecap="round"/>`
        }
      </svg>`;
  }

  if (c.svgType === 'truck') {
    let topDecor = '';
    if (c.id === 'blaze') {
      topDecor = `<path d="M98 66 Q118 40 132 62 Q145 48 152 68 Z" fill="#F97316" stroke="#2B2118" stroke-width="4" stroke-linejoin="round"/>
                  <path d="M108 66 Q120 50 128 65 Z" fill="#FDE047"/>`;
    } else if (c.id === 'crusher') {
      topDecor = `<path d="M90 66 L104 46 L116 66 M124 66 L138 46 L150 66" fill="#FACC15" stroke="#2B2118" stroke-width="4" stroke-linejoin="round"/>`;
    } else if (c.id === 'pickle') {
      topDecor = `<ellipse cx="120" cy="60" rx="22" ry="11" fill="#86EFAC" stroke="#2B2118" stroke-width="4"/>
                  <circle cx="120" cy="52" r="5" fill="#FDE047" stroke="#2B2118" stroke-width="3"/>`;
    } else if (c.id === 'starla') {
      topDecor = `<path d="M78 68 Q120 40 162 68 Q120 75 78 68 Z" fill="#B45309" stroke="#2B2118" stroke-width="4" stroke-linejoin="round"/>
                  <path d="M96 63 Q120 34 144 63 Z" fill="#D97706" stroke="#2B2118" stroke-width="4"/>
                  <text x="120" y="59" text-anchor="middle" font-size="14">⭐</text>`;
    } else if (c.id === 'stripes') {
      topDecor = `<circle cx="92" cy="62" r="12" fill="#F97316" stroke="#2B2118" stroke-width="4"/>
                  <circle cx="148" cy="62" r="12" fill="#F97316" stroke="#2B2118" stroke-width="4"/>
                  <path d="M104 68 L110 82 M120 66 L120 82 M136 68 L130 82" stroke="#2B2118" stroke-width="5" stroke-linecap="round"/>`;
    } else if (c.id === 'darington') {
      topDecor = `<path d="M88 68 Q120 38 152 68 Z" fill="#FFFFFF" stroke="#2B2118" stroke-width="4"/>
                  <text x="120" y="61" text-anchor="middle" font-size="18">⭐</text>`;
    } else if (c.id === 'zeg') {
      topDecor = `<path d="M88 68 L100 48 L112 66 L122 46 L134 66 L146 50 L156 68 Z" fill="#FACC15" stroke="#2B2118" stroke-width="4" stroke-linejoin="round"/>`;
    }

    return `
      <svg viewBox="0 0 240 240" width="100%" height="100%" aria-hidden="true">
        <defs>
          <radialGradient id="cg-${c.id}" cx="50%" cy="42%" r="60%">
            <stop offset="0%" stop-color="${bg[0]}"/>
            <stop offset="100%" stop-color="${bg[1]}"/>
          </radialGradient>
        </defs>
        <circle cx="120" cy="120" r="110" fill="url(#cg-${c.id})" stroke="#2B2118" stroke-width="5"/>
        <ellipse cx="120" cy="196" rx="76" ry="12" fill="rgba(43,33,24,0.16)"/>
        <!-- Mega Ruote -->
        <circle cx="66" cy="168" r="32" fill="#2B2118"/>
        <circle cx="66" cy="168" r="18" fill="${s}" stroke="#FFFFFF" stroke-width="3"/>
        <circle cx="66" cy="168" r="7" fill="#2B2118"/>
        <circle cx="174" cy="168" r="32" fill="#2B2118"/>
        <circle cx="174" cy="168" r="18" fill="${s}" stroke="#FFFFFF" stroke-width="3"/>
        <circle cx="174" cy="168" r="7" fill="#2B2118"/>
        <!-- Carrozzeria Monster Truck -->
        <rect x="44" y="102" width="152" height="58" rx="22" fill="${p}" stroke="#2B2118" stroke-width="5"/>
        <path d="M68 106 L82 66 L158 66 L172 106 Z" fill="${p}" stroke="#2B2118" stroke-width="5" stroke-linejoin="round"/>
        ${topDecor}
        <!-- Parabrezza con Occhi Allegri -->
        <rect x="78" y="74" width="84" height="34" rx="14" fill="#E0F2FE" stroke="#2B2118" stroke-width="4"/>
        <circle cx="102" cy="91" r="10" fill="#FFFFFF" stroke="#2B2118" stroke-width="3"/>
        <circle cx="104" cy="91" r="5" fill="#1E293B"/>
        <circle cx="106" cy="89" r="2" fill="#FFFFFF"/>
        <circle cx="138" cy="91" r="10" fill="#FFFFFF" stroke="#2B2118" stroke-width="3"/>
        <circle cx="136" cy="91" r="5" fill="#1E293B"/>
        <circle cx="138" cy="89" r="2" fill="#FFFFFF"/>
        <!-- Fari e Sorriso -->
        <circle cx="62" cy="130" r="10" fill="#FEF08A" stroke="#2B2118" stroke-width="3.5"/>
        <circle cx="178" cy="130" r="10" fill="#FEF08A" stroke="#2B2118" stroke-width="3.5"/>
        <rect x="90" y="122" width="60" height="24" rx="11" fill="#FFFFFF" stroke="#2B2118" stroke-width="3.5"/>
        <path d="M98 134 Q120 146 142 134" fill="none" stroke="#2B2118" stroke-width="4" stroke-linecap="round"/>
        <!-- Striscia Turbo -->
        <path d="M46 116 L76 116 M164 116 L194 116" stroke="${s}" stroke-width="6" stroke-linecap="round"/>
      </svg>
    `;
  }

  if (c.svgType === 'pup') {
    const fur = c.furColor || '#D9A066';
    const muzzle = c.muzzleColor || '#FDE8CD';
    const spots = c.id === 'marshall'
      ? `<circle cx="88" cy="118" r="7" fill="#1E293B"/><circle cx="154" cy="126" r="6" fill="#1E293B"/><circle cx="102" cy="164" r="5" fill="#1E293B"/>`
      : '';
    const goggles = c.id === 'skye'
      ? `<ellipse cx="100" cy="80" rx="16" ry="11" fill="#38BDF8" stroke="#2B2118" stroke-width="3.5"/>
         <ellipse cx="140" cy="80" rx="16" ry="11" fill="#38BDF8" stroke="#2B2118" stroke-width="3.5"/>
         <line x1="116" y1="80" x2="124" y2="80" stroke="#2B2118" stroke-width="4"/>`
      : '';

    return `
      <svg viewBox="0 0 240 240" width="100%" height="100%" aria-hidden="true">
        <defs>
          <radialGradient id="cg-${c.id}" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stop-color="${bg[0]}"/>
            <stop offset="100%" stop-color="${bg[1]}"/>
          </radialGradient>
        </defs>
        <circle cx="120" cy="120" r="110" fill="url(#cg-${c.id})" stroke="#2B2118" stroke-width="5"/>
        <!-- Corpo & Divisa -->
        <path d="M68 208 Q74 166 120 166 Q166 166 172 208 Z" fill="${p}" stroke="#2B2118" stroke-width="5"/>
        <!-- Orecchie morbide -->
        <ellipse cx="64" cy="126" rx="22" ry="38" transform="rotate(14 64 126)" fill="${fur}" stroke="#2B2118" stroke-width="5"/>
        <ellipse cx="176" cy="126" rx="22" ry="38" transform="rotate(-14 176 126)" fill="${fur}" stroke="#2B2118" stroke-width="5"/>
        <!-- Viso Cucciolo -->
        <circle cx="120" cy="124" r="52" fill="${fur}" stroke="#2B2118" stroke-width="5"/>
        ${spots}
        <!-- Musetto -->
        <ellipse cx="120" cy="142" rx="32" ry="22" fill="${muzzle}" stroke="#2B2118" stroke-width="3.5"/>
        <!-- Occhi dolci -->
        <circle cx="100" cy="116" r="11" fill="#FFFFFF" stroke="#2B2118" stroke-width="3.5"/>
        <circle cx="102" cy="116" r="6" fill="#2B2118"/>
        <circle cx="104" cy="113" r="2.2" fill="#FFFFFF"/>
        <circle cx="140" cy="116" r="11" fill="#FFFFFF" stroke="#2B2118" stroke-width="3.5"/>
        <circle cx="138" cy="116" r="6" fill="#2B2118"/>
        <circle cx="140" cy="113" r="2.2" fill="#FFFFFF"/>
        <!-- Nasino & Sorriso -->
        <ellipse cx="120" cy="135" rx="10" ry="7" fill="#1E293B"/>
        <path d="M108 147 Q120 158 132 147" fill="none" stroke="#2B2118" stroke-width="4" stroke-linecap="round"/>
        <path d="M115 151 Q120 162 125 151 Z" fill="#FB7185" stroke="#2B2118" stroke-width="2.5"/>
        <!-- Casco / Cappello Squadra -->
        <path d="M68 94 Q120 42 172 94 Z" fill="${p}" stroke="#2B2118" stroke-width="5" stroke-linejoin="round"/>
        <rect x="64" y="88" width="112" height="16" rx="8" fill="${s}" stroke="#2B2118" stroke-width="4"/>
        <circle cx="120" cy="76" r="14" fill="#FFFFFF" stroke="#2B2118" stroke-width="3.5"/>
        <text x="120" y="81" text-anchor="middle" font-size="14">${c.emoji}</text>
        ${goggles}
        <!-- Collare e Medaglietta -->
        <rect x="86" y="168" width="68" height="14" rx="7" fill="${s}" stroke="#2B2118" stroke-width="3.5"/>
        <circle cx="120" cy="184" r="13" fill="#FDE047" stroke="#2B2118" stroke-width="3.5"/>
        <text x="120" y="189" text-anchor="middle" font-size="12">🐾</text>
      </svg>
    `;
  }

  // svgType === 'hero' (AJ, Ryder, PJ Masks & Birbanti)
  let headGear = '';
  const skin = c.skinColor || '#FDE2C4';
  if (c.id === 'gattoboy') {
    headGear = `<polygon points="74,90 88,46 112,78" fill="${p}" stroke="#2B2118" stroke-width="5" stroke-linejoin="round"/>
                <polygon points="166,90 152,46 128,78" fill="${p}" stroke="#2B2118" stroke-width="5" stroke-linejoin="round"/>
                <path d="M72 118 Q120 62 168 118 L166 130 Q120 120 74 130 Z" fill="${p}" stroke="#2B2118" stroke-width="4"/>`;
  } else if (c.id === 'gufetta') {
    headGear = `<path d="M46 156 Q68 126 88 158 L70 182 Z" fill="${p}" stroke="#2B2118" stroke-width="4"/>
                <path d="M194 156 Q172 126 152 158 L170 182 Z" fill="${p}" stroke="#2B2118" stroke-width="4"/>
                <path d="M72 118 Q120 62 168 118 L166 130 Q120 120 74 130 Z" fill="${p}" stroke="#2B2118" stroke-width="4"/>
                <polygon points="108,74 120,56 132,74" fill="${s}" stroke="#2B2118" stroke-width="3.5"/>`;
  } else if (c.id === 'geco') {
    headGear = `<path d="M104 72 L114 50 L122 68 L130 48 L138 72 Z" fill="${s}" stroke="#2B2118" stroke-width="4" stroke-linejoin="round"/>
                <path d="M72 118 Q120 62 168 118 L166 130 Q120 120 74 130 Z" fill="${p}" stroke="#2B2118" stroke-width="4"/>`;
  } else if (c.id === 'aj') {
    headGear = `<path d="M68 108 Q120 46 172 108 Z" fill="${p}" stroke="#2B2118" stroke-width="5"/>
                <rect x="76" y="84" width="88" height="22" rx="10" fill="#38BDF8" stroke="#2B2118" stroke-width="4"/>`;
  } else if (c.id === 'ryder') {
    headGear = `<path d="M72 104 Q88 54 120 64 Q152 50 168 104 Q146 84 120 88 Q94 84 72 104 Z" fill="#451A03" stroke="#2B2118" stroke-width="4"/>`;
  } else if (c.id === 'romeo') {
    headGear = `<path d="M70 102 Q120 44 170 102 Z" fill="#1E293B" stroke="#2B2118" stroke-width="4"/>
                <circle cx="100" cy="96" r="14" fill="#93C5FD" stroke="#2B2118" stroke-width="4"/>
                <circle cx="140" cy="96" r="14" fill="#93C5FD" stroke="#2B2118" stroke-width="4"/>`;
  } else if (c.id === 'lunetta') {
    headGear = `<path d="M70 112 Q84 54 120 62 Q156 54 170 112 Q144 86 120 92 Q96 86 70 112 Z" fill="#E2E8F0" stroke="#2B2118" stroke-width="4"/>
                <circle cx="120" cy="64" r="12" fill="#FDE047" stroke="#2B2118" stroke-width="3.5"/>`;
  } else {
    headGear = `<path d="M68 122 Q120 56 172 122 Z" fill="${p}" stroke="#2B2118" stroke-width="5"/>
                <rect x="76" y="100" width="88" height="22" rx="10" fill="${s}" stroke="#2B2118" stroke-width="3.5"/>`;
  }

  return `
    <svg viewBox="0 0 240 240" width="100%" height="100%" aria-hidden="true">
      <defs>
        <radialGradient id="cg-${c.id}" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stop-color="${bg[0]}"/>
          <stop offset="100%" stop-color="${bg[1]}"/>
        </radialGradient>
      </defs>
      <circle cx="120" cy="120" r="110" fill="url(#cg-${c.id})" stroke="#2B2118" stroke-width="5"/>
      <!-- Tuta Super Eroe -->
      <path d="M64 210 Q74 162 120 162 Q166 162 176 210 Z" fill="${p}" stroke="#2B2118" stroke-width="5"/>
      <circle cx="120" cy="188" r="17" fill="${s}" stroke="#2B2118" stroke-width="3.5"/>
      <text x="120" y="194" text-anchor="middle" font-size="16">${c.emoji}</text>
      <!-- Testa -->
      <circle cx="120" cy="118" r="48" fill="${skin}" stroke="#2B2118" stroke-width="5"/>
      ${headGear}
      <!-- Occhi & Sorriso -->
      <circle cx="101" cy="120" r="10" fill="#FFFFFF" stroke="#2B2118" stroke-width="3.5"/>
      <circle cx="103" cy="120" r="5" fill="#1E293B"/>
      <circle cx="105" cy="118" r="2" fill="#FFFFFF"/>
      <circle cx="139" cy="120" r="10" fill="#FFFFFF" stroke="#2B2118" stroke-width="3.5"/>
      <circle cx="137" cy="120" r="5" fill="#1E293B"/>
      <circle cx="139" cy="118" r="2" fill="#FFFFFF"/>
      <path d="M106 142 Q120 154 134 142" fill="none" stroke="#2B2118" stroke-width="4" stroke-linecap="round"/>
    </svg>
  `;
}

const CARTOON_CHARACTERS = {
  // === BLAZE E LE MEGA MACCHINE (8) ===
  blaze: {
    id: 'blaze',
    show: 'blaze',
    svgType: 'truck',
    role: 'eroe',
    tagLabel: 'Mega Macchina Eroe',
    emoji: '🔥',
    shortName: 'Blaze',
    title: 'Blaze — La Mega Macchina Rossa',
    dot1: '#E85349',
    dot2: '#F97316',
    bgGradient: ['#FEE2E2', '#FECACA'],
    cardTint: '#FFF1F0',
    colorsLabel: 'ROSSO & ARANCIONE',
    colorsShort: 'Rosso e Arancione',
    desc: 'Blaze è la Mega Macchina più veloce di Axle City! Con la sua Super Velocità di fuoco supera ogni ostacolo insieme al suo amico AJ.',
    speech: 'Blaze! La Mega Macchina rossa e arancione! Pronti per la Super Velocità?',
    gadgets: ['🔥 Super Velocità', '🔧 Trasformazione', '🏁 Campione di Axle City'],
    tapHint: '🔥 Tocca Blaze per la Super Velocità!',
    actionIcon: '🔥',
    actionLabel: 'Super Velocità!',
    sparkle1: '🔥',
    sparkle2: '🏁',
    sfxNotes: [392, 523.25, 659.25, 783.99],
    missionPrompt: 'Serve la Mega Macchina ROSSA e ARANCIONE con la Super Velocità per saltare il ponte!',
    missionSpeech: 'Axle City chiama! Serve la Mega Macchina rossa e arancione con la Super Velocità!'
  },
  aj: {
    id: 'aj',
    show: 'blaze',
    svgType: 'hero',
    skinColor: '#A1623B',
    role: 'eroe',
    tagLabel: 'Pilota & Scienziato',
    emoji: '🎧',
    shortName: 'AJ',
    title: 'AJ — Il Pilota di Blaze',
    dot1: '#DC2626',
    dot2: '#38BDF8',
    bgGradient: ['#E0F2FE', '#BAE6FD'],
    cardTint: '#F0F9FF',
    colorsLabel: 'ROSSO & AZZURRO',
    colorsShort: 'Rosso e Azzurro',
    desc: 'AJ è il migliore amico e pilota di Blaze! Indossa il suo casco rosso con visiera azzurra e conosce tutti i segreti della scienza e dei numeri.',
    speech: 'AJ! Il pilota super intelligente con il casco rosso e azzurro!',
    gadgets: ['🎧 Casco Visiera', '🧮 Genio dei Numeri', '🤝 Migliore amico di Blaze'],
    tapHint: '🎧 Tocca AJ per attivare il Visore!',
    actionIcon: '🎧',
    actionLabel: 'Attiva Visore!',
    sparkle1: '⚡',
    sparkle2: '✨',
    sfxNotes: [523.25, 659.25, 880],
    missionPrompt: 'Serve il pilota con il casco ROSSO e la visiera AZZURRA per calcolare il salto!',
    missionSpeech: 'Axle City chiama! Chi è il pilota con il casco rosso e azzurro che guida Blaze?'
  },
  crusher: {
    id: 'crusher',
    show: 'blaze',
    svgType: 'truck',
    role: 'birbante',
    tagLabel: 'Rivale Buffo',
    emoji: '😈',
    shortName: 'Crusher',
    title: 'Crusher — Il Truck Blu Pasticcione',
    dot1: '#2563EB',
    dot2: '#FACC15',
    bgGradient: ['#DBEAFE', '#BFDBFE'],
    cardTint: '#EFF6FF',
    colorsLabel: 'BLU & GIALLO',
    colorsShort: 'Blu e Giallo',
    desc: 'Crusher è una grande Mega Macchina blu che vuole sempre arrivare prima inventando trappole buffe che però fanno ridere tutti!',
    speech: 'Crusher! Il grande camion blu e giallo che fa scherzi buffi in gara!',
    gadgets: ['🔧 Macchine Buffe', '💙 Carrozzeria Blu', '😂 Scherzi Pasticcioni'],
    tapHint: '🔧 Tocca Crusher per una risata!',
    actionIcon: '🔧',
    actionLabel: 'Invenzione Buffa!',
    sparkle1: '🔧',
    sparkle2: '💨',
    sfxNotes: [330, 392, 311.13],
    missionPrompt: 'Oh no! Chi è la grande Mega Macchina BLU e GIALLA che ha lasciato una bolla gigante in pista?',
    missionSpeech: 'Allerta buffa! Chi è il camion blu e giallo che combina scherzi in pista?'
  },
  pickle: {
    id: 'pickle',
    show: 'blaze',
    svgType: 'truck',
    role: 'eroe',
    tagLabel: 'Amico Simpatico',
    emoji: '🥒',
    shortName: 'Pickle',
    title: 'Pickle — Il Piccolino Verde',
    dot1: '#22C55E',
    dot2: '#FDE047',
    bgGradient: ['#DCFCE7', '#BBF7D0'],
    cardTint: '#F0FDF4',
    colorsLabel: 'VERDE & GIALLO',
    colorsShort: 'Verde e Giallo',
    desc: 'Pickle è il piccolo amico verde di Crusher! È super gentile, adora raccontare storie buffe e fa sempre sorridere tutta Axle City.',
    speech: 'Pickle! La piccola Mega Macchina verde e gialla, allegra e gentilissima!',
    gadgets: ['🥒 Risate Allegre', '💚 Cuore d’Oro', '🎵 Canzoncine Buffe'],
    tapHint: '🥒 Tocca Pickle per una battuta allegra!',
    actionIcon: '🥒',
    actionLabel: 'Risata di Pickle!',
    sparkle1: '💚',
    sparkle2: '✨',
    sfxNotes: [587.33, 698.46, 880],
    missionPrompt: 'Cerchiamo il piccolo camioncino VERDE e GIALLO che ama fare amicizia con tutti!',
    missionSpeech: 'Axle City chiama! Trova il simpatico amico verde e giallo che fa sorridere tutti!'
  },
  starla: {
    id: 'starla',
    show: 'blaze',
    svgType: 'truck',
    role: 'eroe',
    tagLabel: 'Cowgirl Mega Macchina',
    emoji: '🤠',
    shortName: 'Starla',
    title: 'Starla — La Cowgirl Viola',
    dot1: '#9333EA',
    dot2: '#F59E0B',
    bgGradient: ['#F3E8FF', '#E9D5FF'],
    cardTint: '#FAF5FF',
    colorsLabel: 'VIOLA & ARANCIONE',
    colorsShort: 'Viola e Arancione',
    desc: 'Yee-haw! Starla è la Mega Macchina viola con il cappello da cowgirl e un lazo magico perfetto per acchiappare qualsiasi cosa!',
    speech: 'Starla! La Mega Macchina viola e arancione con il lazo da cowgirl!',
    gadgets: ['🤠 Cappello Cowgirl', '🪢 Lazo Preciso', '⭐ Salto Rodeo'],
    tapHint: '🤠 Tocca Starla per lanciare il Lazo!',
    actionIcon: '🪢',
    actionLabel: 'Lancia il Lazo!',
    sparkle1: '⭐',
    sparkle2: '🤠',
    sfxNotes: [440, 554.37, 659.25],
    missionPrompt: 'Serve la Mega Macchina VIOLA e ARANCIONE con il cappello da cowgirl e il lazo!',
    missionSpeech: 'Axle City chiama! Serve la cowgirl viola e arancione con il suo lazo!'
  },
  stripes: {
    id: 'stripes',
    show: 'blaze',
    svgType: 'truck',
    role: 'eroe',
    tagLabel: 'Mega Tigre',
    emoji: '🐯',
    shortName: 'Stripes',
    title: 'Stripes — Il Camion Tigre',
    dot1: '#F97316',
    dot2: '#1E293B',
    bgGradient: ['#FFEDD5', '#FED7AA'],
    cardTint: '#FFF7ED',
    colorsLabel: 'ARANCIONE & NERO',
    colorsShort: 'Arancione e Nero',
    desc: 'Stripes è veloce e agile come una tigre! Con le sue strisce arancioni e nere fa salti altissimi sugli alberi della giungla.',
    speech: 'Stripes! La Mega Macchina tigre arancione e nera, agile e scattante!',
    gadgets: ['🐯 Artigli da Giungla', '🦘 Super Balzo', '👀 Vista Acuta'],
    tapHint: '🐯 Tocca Stripes per un Super Balzo!',
    actionIcon: '🐯',
    actionLabel: 'Balzo della Tigre!',
    sparkle1: '🐾',
    sparkle2: '✨',
    sfxNotes: [493.88, 659.25, 783.99],
    missionPrompt: 'Dobbiamo saltare sopra gli alberi! Chi è la Mega Macchina tigre ARANCIONE e NERA?',
    missionSpeech: 'Axle City chiama! Chi è la Mega Macchina tigre arancione e nera?'
  },
  darington: {
    id: 'darington',
    show: 'blaze',
    svgType: 'truck',
    role: 'eroe',
    tagLabel: 'Campione Acrobata',
    emoji: '⭐',
    shortName: 'Darington',
    title: 'Darington — L’Acrobata Stellare',
    dot1: '#3B82F6',
    dot2: '#EF4444',
    bgGradient: ['#E0E7FF', '#C7D2FE'],
    cardTint: '#EEF2FF',
    colorsLabel: 'BLU & ROSSO',
    colorsShort: 'Blu e Rosso',
    desc: 'Darington adora fare capriole e salti spettacolari con la sua stella sul casco! Quando spicca il volo grida sempre: Daringtooon!',
    speech: 'Darington! L’acrobata blu e rosso che fa salti stellari!',
    gadgets: ['⭐ Casco Stellare', '🤸 Salto Acrobatico', '🚀 Rampa Volante'],
    tapHint: '⭐ Tocca Darington per un Salto Acrobatico!',
    actionIcon: '⭐',
    actionLabel: 'Salto Stellare!',
    sparkle1: '⭐',
    sparkle2: '🚀',
    sfxNotes: [523.25, 783.99, 1046.5],
    missionPrompt: 'Serve il camion acrobata BLU e ROSSO con la stella per fare una capriola in aria!',
    missionSpeech: 'Axle City chiama! Trova l’acrobata blu e rosso con la stella sul casco!'
  },
  zeg: {
    id: 'zeg',
    show: 'blaze',
    svgType: 'truck',
    role: 'eroe',
    tagLabel: 'Dino Mega Macchina',
    emoji: '🦕',
    shortName: 'Zeg',
    title: 'Zeg — Il Dinosauro Mega Macchina',
    dot1: '#16A34A',
    dot2: '#FACC15',
    bgGradient: ['#DCFCE7', '#A7F3D0'],
    cardTint: '#F0FDF4',
    colorsLabel: 'VERDE & GIALLO',
    colorsShort: 'Verde e Giallo',
    desc: 'Zeg è metà dinosauro e metà Mega Macchina! È verde con la cresta gialla, fortissimo e dolcissimo, e adora spaccare i massi con un allegro Zeg-Smash!',
    speech: 'Zeg! Il dinosauro Mega Macchina verde e giallo, forte e simpaticissimo!',
    gadgets: ['🦕 Cresta Dino', '💥 Zeg-Smash!', '💚 Amico Forte'],
    tapHint: '🦕 Tocca Zeg per lo Zeg-Smash!',
    actionIcon: '💥',
    actionLabel: 'Zeg-Smash!',
    sparkle1: '🦕',
    sparkle2: '⭐',
    sfxNotes: [261.63, 329.63, 392, 523.25],
    missionPrompt: 'Un grande sasso blocca la strada! Chi è il dinosauro Mega Macchina VERDE e GIALLO?',
    missionSpeech: 'Axle City chiama! Chi è il forte dinosauro Mega Macchina verde e giallo?'
  },

  // === PAW PATROL (8) ===
  chase: {
    id: 'chase',
    show: 'paw',
    svgType: 'pup',
    furColor: '#B47B44',
    muzzleColor: '#F3D6B1',
    role: 'eroe',
    tagLabel: 'Cucciolo Poliziotto',
    emoji: '🚓',
    shortName: 'Chase',
    title: 'Chase — Il Cucciolo Poliziotto',
    dot1: '#2563EB',
    dot2: '#FACC15',
    bgGradient: ['#DBEAFE', '#BFDBFE'],
    cardTint: '#EFF6FF',
    colorsLabel: 'BLU & GIALLO',
    colorsShort: 'Blu e Giallo',
    desc: 'Chase è pronto all’azione! Con il suo berretto blu, il megafono e la rete di salvataggio dirige il traffico e aiuta tutti ad Adventure Bay.',
    speech: 'Chase! Il cucciolo poliziotto blu e giallo! Chase è pronto all’azione!',
    gadgets: ['🚓 Auto Polizia', '📢 Megafono', '🕸️ Rete Salvataggio'],
    tapHint: '🚓 Tocca Chase per accendere la sirena!',
    actionIcon: '🚓',
    actionLabel: 'Pronto all’Azione!',
    sparkle1: '⭐',
    sparkle2: '🐾',
    sfxNotes: [523.25, 659.25, 783.99],
    missionPrompt: 'Serve il cucciolo poliziotto BLU e GIALLO con il megafono per guidare i pulcini!',
    missionSpeech: 'Torre di Controllo chiama! Serve il cucciolo poliziotto blu e giallo!'
  },
  marshall: {
    id: 'marshall',
    show: 'paw',
    svgType: 'pup',
    furColor: '#F8FAFC',
    muzzleColor: '#FFFFFF',
    role: 'eroe',
    tagLabel: 'Cucciolo Pompiere',
    emoji: '🚒',
    shortName: 'Marshall',
    title: 'Marshall — Il Dalmata Pompiere',
    dot1: '#EF4444',
    dot2: '#FACC15',
    bgGradient: ['#FEE2E2', '#FECACA'],
    cardTint: '#FEF2F2',
    colorsLabel: 'ROSSO & BIANCO',
    colorsShort: 'Rosso e Bianco',
    desc: 'Marshall è il simpaticissimo dalmata pompiere e dottore! Indossa il casco rosso e con il suo camion scala e i getti d’acqua corre subito in aiuto.',
    speech: 'Marshall! Il dalmata pompiere rosso e bianco! Tutto a posto!',
    gadgets: ['🚒 Camion Pompieri', '💦 Cannoni d’Acqua', '🩺 Kit Dottore'],
    tapHint: '🚒 Tocca Marshall per spruzzare acqua fresca!',
    actionIcon: '💦',
    actionLabel: 'Spruzzo d’Acqua!',
    sparkle1: '💦',
    sparkle2: '🐾',
    sfxNotes: [440, 587.33, 659.25],
    missionPrompt: 'Dobbiamo annaffiare e spegnere una scintilla! Chi è il dalmata pompiere ROSSO e BIANCO?',
    missionSpeech: 'Torre di Controllo chiama! Serve il dalmata pompiere rosso e bianco!'
  },
  skye: {
    id: 'skye',
    show: 'paw',
    svgType: 'pup',
    furColor: '#E6B88A',
    muzzleColor: '#FFF3E0',
    role: 'eroe',
    tagLabel: 'Cucciola Aviatrice',
    emoji: '🚁',
    shortName: 'Skye',
    title: 'Skye — La Cucciola Volante',
    dot1: '#EC4899',
    dot2: '#38BDF8',
    bgGradient: ['#FCE7F3', '#FBCFE8'],
    cardTint: '#FDF2F8',
    colorsLabel: 'ROSA & AZZURRO',
    colorsShort: 'Rosa e Azzurro',
    desc: 'Questa cucciola mette le ali! Skye indossa i suoi occhialoni da volo e pilota l’elicottero rosa per guardare Adventure Bay dall’alto.',
    speech: 'Skye! La cucciola aviatrice rosa e azzurra che vola nel cielo!',
    gadgets: ['🚁 Elicottero Rosa', '🥽 Occhialoni Volo', '🪽 Ali Spiegabili'],
    tapHint: '🚁 Tocca Skye per spiccare il volo!',
    actionIcon: '🚁',
    actionLabel: 'Metti le Ali!',
    sparkle1: '💖',
    sparkle2: '✨',
    sfxNotes: [659.25, 783.99, 1046.5],
    missionPrompt: 'Dobbiamo cercare un palloncino volato tra le nuvole! Chi è la cucciola ROSA con l’elicottero?',
    missionSpeech: 'Torre di Controllo chiama! Serve la cucciola rosa che vola con l’elicottero!'
  },
  rubble: {
    id: 'rubble',
    show: 'paw',
    svgType: 'pup',
    furColor: '#C88A4B',
    muzzleColor: '#FFF0DB',
    role: 'eroe',
    tagLabel: 'Cucciolo Costruttore',
    emoji: '🚜',
    shortName: 'Rubble',
    title: 'Rubble — Il Cucciolo Ruspa',
    dot1: '#EAB308',
    dot2: '#1E293B',
    bgGradient: ['#FEF9C3', '#FDE047'],
    cardTint: '#FEFCE8',
    colorsLabel: 'GIALLO & NERO',
    colorsShort: 'Giallo e Nero',
    desc: 'Rubble è fortissimo con la sua ruspa gialla! Costruisce ponti, sposta i massi e dopo il lavoro adora fare una bella merenda.',
    speech: 'Rubble! Il cucciolo costruttore giallo e nero! Rubble al lavoro!',
    gadgets: ['🚜 Ruspa Gialla', '⛑️ Casco Cantiere', '🦴 Super Merenda'],
    tapHint: '🚜 Tocca Rubble per scavare con la ruspa!',
    actionIcon: '🚜',
    actionLabel: 'Ruspa al Lavoro!',
    sparkle1: '⭐',
    sparkle2: '🐾',
    sfxNotes: [392, 493.88, 587.33],
    missionPrompt: 'Dobbiamo riparare una strada con la ruspa! Chi è il cucciolo costruttore GIALLO e NERO?',
    missionSpeech: 'Torre di Controllo chiama! Serve il cucciolo costruttore giallo e nero!'
  },
  rocky: {
    id: 'rocky',
    show: 'paw',
    svgType: 'pup',
    furColor: '#94A3B8',
    muzzleColor: '#F1F5F9',
    role: 'eroe',
    tagLabel: 'Cucciolo del Riciclo',
    emoji: '♻️',
    shortName: 'Rocky',
    title: 'Rocky — Il Genio del Riciclo',
    dot1: '#22C55E',
    dot2: '#F97316',
    bgGradient: ['#DCFCE7', '#BBF7D0'],
    cardTint: '#F0FDF4',
    colorsLabel: 'VERDE & ARANCIONE',
    colorsShort: 'Verde e Arancione',
    desc: 'Verde vuol dire via! Rocky indossa il cappellino verde e trova sempre il modo geniale per aggiustare e riciclare ogni oggetto rotto.',
    speech: 'Rocky! Il cucciolo verde e arancione del riciclo! Verde vuol dire via!',
    gadgets: ['♻️ Camion Riciclo', '🔧 Pinza Magica', '🌱 Amico della Natura'],
    tapHint: '♻️ Tocca Rocky per riparare tutto!',
    actionIcon: '♻️',
    actionLabel: 'Verde Vuol Dire Via!',
    sparkle1: '🌿',
    sparkle2: '✨',
    sfxNotes: [493.88, 587.33, 739.99],
    missionPrompt: 'Si è rotto un carretto di legno! Chi è il cucciolo VERDE e ARANCIONE che aggiusta e ricicla tutto?',
    missionSpeech: 'Torre di Controllo chiama! Serve il cucciolo verde del riciclo!'
  },
  zuma: {
    id: 'zuma',
    show: 'paw',
    svgType: 'pup',
    furColor: '#78350F',
    muzzleColor: '#B45309',
    role: 'eroe',
    tagLabel: 'Cucciolo del Mare',
    emoji: '🚤',
    shortName: 'Zuma',
    title: 'Zuma — Il Cucciolo dell’Acqua',
    dot1: '#F97316',
    dot2: '#0EA5E9',
    bgGradient: ['#FFEDD5', '#FED7AA'],
    cardTint: '#FFF7ED',
    colorsLabel: 'ARANCIONE & AZZURRO',
    colorsShort: 'Arancione e Azzurro',
    desc: 'Pronti a tuffarsi! Zuma ama il mare, le onde e pilota il suo motoscafo arancione per aiutare le balene, i delfini e le barchette.',
    speech: 'Zuma! Il cucciolo del mare arancione e azzurro! Pronti a tuffarsi!',
    gadgets: ['🚤 Motoscafo Hovercraft', '🤿 Maschera Sub', '🌊 Amico delle Onde'],
    tapHint: '🚤 Tocca Zuma per solcare le onde!',
    actionIcon: '🌊',
    actionLabel: 'Pronti a Tuffarsi!',
    sparkle1: '🌊',
    sparkle2: '🐾',
    sfxNotes: [440, 523.25, 659.25],
    missionPrompt: 'Una barchetta ha bisogno di aiuto in mare! Chi è il cucciolo ARANCIONE e AZZURRO dell’acqua?',
    missionSpeech: 'Torre di Controllo chiama! Serve il cucciolo del mare arancione e azzurro!'
  },
  everest: {
    id: 'everest',
    show: 'paw',
    svgType: 'pup',
    furColor: '#CBD5E1',
    muzzleColor: '#FFFFFF',
    role: 'eroe',
    tagLabel: 'Cucciola delle Nevi',
    emoji: '❄️',
    shortName: 'Everest',
    title: 'Everest — La Cucciola della Neve',
    dot1: '#06B6D4',
    dot2: '#A855F7',
    bgGradient: ['#CFFAFE', '#A5F3FC'],
    cardTint: '#ECFEFF',
    colorsLabel: 'TURCHESE & VIOLA',
    colorsShort: 'Turchese e Viola',
    desc: 'Neve o ghiaccio, io ci sono! Everest è una dolcissima husky turchese e viola che guida il gatto delle nevi sulle montagne.',
    speech: 'Everest! La cucciola delle nevi turchese e viola! Neve o ghiaccio, io ci sono!',
    gadgets: ['❄️ Gatto delle Nevi', '🏂 Snowboard', '🏔️ Salvataggio Montagna'],
    tapHint: '❄️ Tocca Everest per scivolare sulla neve!',
    actionIcon: '❄️',
    actionLabel: 'Neve e Ghiaccio!',
    sparkle1: '❄️',
    sparkle2: '✨',
    sfxNotes: [587.33, 739.99, 880],
    missionPrompt: 'Sulla montagna ha nevicato tanto! Chi è la cucciola TURCHESE e VIOLA della neve?',
    missionSpeech: 'Torre di Controllo chiama! Serve la cucciola delle nevi turchese e viola!'
  },
  ryder: {
    id: 'ryder',
    show: 'paw',
    svgType: 'hero',
    skinColor: '#FDE2C4',
    role: 'eroe',
    tagLabel: 'Capo della Squadra',
    emoji: '📱',
    shortName: 'Ryder',
    title: 'Ryder — Il Capo dei PAW Patrol',
    dot1: '#EF4444',
    dot2: '#2563EB',
    bgGradient: ['#E0F2FE', '#DBEAFE'],
    cardTint: '#F0F9FF',
    colorsLabel: 'ROSSO & BLU',
    colorsShort: 'Rosso e Blu',
    desc: 'Ryder è il ragazzo coraggioso e gentile che guida tutti i cuccioli! Con il suo Pup-Pad chiama subito la squadra alla Torre di Controllo.',
    speech: 'Ryder! Il capo rosso e blu della PAW Patrol! Cuccioli, alla Torre!',
    gadgets: ['📱 Pup-Pad', '🏍️ Quad Trasformabile', '🗼 Torre di Controllo'],
    tapHint: '📱 Tocca Ryder per chiamare i cuccioli!',
    actionIcon: '📱',
    actionLabel: 'Cuccioli alla Torre!',
    sparkle1: '🐾',
    sparkle2: '⭐',
    sfxNotes: [523.25, 659.25, 783.99, 1046.5],
    missionPrompt: 'Chi è il capo con il gilet ROSSO e BLU che chiama tutta la squadra con il Pup-Pad?',
    missionSpeech: 'Torre di Controllo chiama! Chi è il capo rosso e blu dei PAW Patrol?'
  },

  // === PJ MASKS — SUPER PIGIAMINI (6) ===
  gattoboy: {
    id: 'gattoboy',
    show: 'pjmasks',
    svgType: 'hero',
    skinColor: '#FDE2C4',
    role: 'eroe',
    tagLabel: 'Super Pigiamino',
    emoji: '🐱',
    shortName: 'Gattoboy',
    title: 'Gattoboy — Super Velocità Felina',
    dot1: '#2563EB',
    dot2: '#38BDF8',
    bgGradient: ['#DBEAFE', '#93C5FD'],
    cardTint: '#EFF6FF',
    colorsLabel: 'BLU & AZZURRO',
    colorsShort: 'Blu e Azzurro',
    desc: 'Con il suo costume blu da gatto, Gattoboy corre alla Super Velocità di Gatto, fa salti altissimi e guida la Gatto-Mobile!',
    speech: 'Gattoboy! Il super pigiamino blu e azzurro con la Super Velocità di Gatto!',
    gadgets: ['⚡ Super Velocità', '👂 Super Udito', '🚙 Gatto-Mobile'],
    tapHint: '🐱 Tocca Gattoboy per la Super Velocità!',
    actionIcon: '⚡',
    actionLabel: 'Super Velocità di Gatto!',
    sparkle1: '⚡',
    sparkle2: '💙',
    sfxNotes: [523.25, 659.25, 987.77],
    missionPrompt: 'Serve il Super Pigiamino BLU e AZZURRO con le orecchie da gatto e la Super Velocità!',
    missionSpeech: 'Quartier Generale PJ! Chi è il Super Pigiamino blu e azzurro velocissimo?'
  },
  gufetta: {
    id: 'gufetta',
    show: 'pjmasks',
    svgType: 'hero',
    skinColor: '#FDE2C4',
    role: 'eroe',
    tagLabel: 'Super Pigiamina',
    emoji: '🦉',
    shortName: 'Gufetta',
    title: 'Gufetta — Super Ali di Gufo',
    dot1: '#EF4444',
    dot2: '#F472B6',
    bgGradient: ['#FEE2E2', '#FBCFE8'],
    cardTint: '#FFF1F2',
    colorsLabel: 'ROSSO & ROSA',
    colorsShort: 'Rosso e Rosa',
    desc: 'Gufetta indossa il suo mantello rosso con le ali! Vola nel cielo notturno con la Super Vista di Gufo e pilota il Gufo-Aliante.',
    speech: 'Gufetta! La super pigiamina rossa e rosa che vola con le Ali di Gufo!',
    gadgets: ['🪽 Ali di Gufo', '👀 Vista di Gufo', '✈️ Gufo-Aliante'],
    tapHint: '🦉 Tocca Gufetta per il Vento di Gufo!',
    actionIcon: '🪽',
    actionLabel: 'Ali di Gufo!',
    sparkle1: '🦉',
    sparkle2: '✨',
    sfxNotes: [587.33, 783.99, 1046.5],
    missionPrompt: 'Dobbiamo volare sopra i tetti di notte! Chi è la Super Pigiamina ROSSA e ROSA con le ali?',
    missionSpeech: 'Quartier Generale PJ! Serve la Super Pigiamina rossa e rosa che vola!'
  },
  geco: {
    id: 'geco',
    show: 'pjmasks',
    svgType: 'hero',
    skinColor: '#FDE2C4',
    role: 'eroe',
    tagLabel: 'Super Pigiamino',
    emoji: '🦎',
    shortName: 'Geco',
    title: 'Geco — Super Muscoli di Geco',
    dot1: '#22C55E',
    dot2: '#84CC16',
    bgGradient: ['#DCFCE7', '#BEF264'],
    cardTint: '#F0FDF4',
    colorsLabel: 'VERDE & LIME',
    colorsShort: 'Verde e Lime',
    desc: 'Geco è il Super Pigiamino verde! È fortissimo con i Super Muscoli di Geco, si arrampica sui muri e guida la Geco-Mobile sott’acqua.',
    speech: 'Geco! Il super pigiamino verde con i Super Muscoli di Geco!',
    gadgets: ['💪 Super Muscoli', '🦎 Super Mimetismo', '🚤 Geco-Mobile'],
    tapHint: '🦎 Tocca Geco per i Super Muscoli!',
    actionIcon: '💪',
    actionLabel: 'Super Muscoli di Geco!',
    sparkle1: '💚',
    sparkle2: '⭐',
    sfxNotes: [392, 523.25, 659.25],
    missionPrompt: 'Serve spostare un baule pesantissimo! Chi è il Super Pigiamino VERDE con i Super Muscoli?',
    missionSpeech: 'Quartier Generale PJ! Serve il Super Pigiamino verde fortissimo!'
  },
  romeo: {
    id: 'romeo',
    show: 'pjmasks',
    svgType: 'hero',
    skinColor: '#FDE2C4',
    role: 'birbante',
    tagLabel: 'Birbante Inventore',
    emoji: '🤖',
    shortName: 'Romeo',
    title: 'Romeo — Lo Scienziato Pasticcione',
    dot1: '#64748B',
    dot2: '#38BDF8',
    bgGradient: ['#E2E8F0', '#CBD5E1'],
    cardTint: '#F8FAFC',
    colorsLabel: 'GRIGIO & AZZURRO',
    colorsShort: 'Grigio e Azzurro',
    desc: 'Romeo gira di notte con il suo laboratorio su ruote e i suoi robot buffi, ma i PJ Masks riescono sempre a trasformare i suoi scherzi in risate!',
    speech: 'Romeo! Lo scienziato buffo grigio e azzurro con gli occhialoni da laboratorio!',
    gadgets: ['🤖 Robot Buffo', '🥽 Occhialoni Lab', '🔬 Invenzioni Pazze'],
    tapHint: '🤖 Tocca Romeo per un bip-bop robotico!',
    actionIcon: '🤖',
    actionLabel: 'Bip-Bop Robot!',
    sparkle1: '⚙️',
    sparkle2: '✨',
    sfxNotes: [330, 440, 392],
    missionPrompt: 'Chi è lo scienziato birbante GRIGIO e AZZURRO che inventa robot buffi di notte?',
    missionSpeech: 'Allerta PJ! Chi è lo scienziato birbante grigio e azzurro con gli occhialoni?'
  },
  lunetta: {
    id: 'lunetta',
    show: 'pjmasks',
    svgType: 'hero',
    skinColor: '#FDE2C4',
    role: 'birbante',
    tagLabel: 'Birbante della Luna',
    emoji: '🌙',
    shortName: 'Lunetta',
    title: 'Lunetta — La Ragazza della Luna',
    dot1: '#7C3AED',
    dot2: '#FDE047',
    bgGradient: ['#EDE9FE', '#DDD6FE'],
    cardTint: '#F5F3FF',
    colorsLabel: 'VIOLA & GIALLO',
    colorsShort: 'Viola e Giallo',
    desc: 'Lunetta vola sulla sua Luna-Tavola insieme alle farfalline notturne! Adora collezionare giocattoli luccicanti, ma poi li restituisce sempre.',
    speech: 'Lunetta! La ragazza della luna viola e gialla con la sua Luna-Tavola!',
    gadgets: ['🌙 Magnete Lunare', '🦋 Farfalline Notturne', '🛹 Luna-Tavola'],
    tapHint: '🌙 Tocca Lunetta per una scia di stelle!',
    actionIcon: '🌙',
    actionLabel: 'Magia Lunare!',
    sparkle1: '🌙',
    sparkle2: '🦋',
    sfxNotes: [493.88, 659.25, 783.99],
    missionPrompt: 'Chi è la birbante VIOLA e GIALLA che vola sulla Luna-Tavola con le farfalline?',
    missionSpeech: 'Allerta PJ! Trova la birbante viola e gialla della Luna!'
  },
  ninjanotte: {
    id: 'ninjanotte',
    show: 'pjmasks',
    svgType: 'hero',
    skinColor: '#FDE2C4',
    role: 'birbante',
    tagLabel: 'Birbante Ninja',
    emoji: '🥷',
    shortName: 'Ninja Notte',
    title: 'Ninja della Notte — Salti & Macchie',
    dot1: '#4338CA',
    dot2: '#60A5FA',
    bgGradient: ['#E0E7FF', '#C7D2FE'],
    cardTint: '#EEF2FF',
    colorsLabel: 'INDACO & BLU',
    colorsShort: 'Indaco e Blu',
    desc: 'Il Ninja della Notte e i suoi piccoli Mini-Ninja fanno salti acrobatici e lanciano buffe macchie appiccicose, ma i PJ Masks sono più furbi!',
    speech: 'Ninja della Notte! Il ninja indaco e blu che salta tra i tetti!',
    gadgets: ['🥷 Mini-Ninja', '🟣 Macchie Appiccicose', '🤸 Super Salti'],
    tapHint: '🥷 Tocca il Ninja per un salto acrobatico!',
    actionIcon: '🥷',
    actionLabel: 'Salto Ninja!',
    sparkle1: '💨',
    sparkle2: '✨',
    sfxNotes: [349.23, 440, 523.25],
    missionPrompt: 'Chi è il birbante INDACO e BLU che fa salti acrobatici con i piccoli Mini-Ninja?',
    missionSpeech: 'Allerta PJ! Trova il Ninja della Notte indaco e blu!'
  },

  // === LA CASA DI TOPOLINO & AMICI (6) ===
  topolino: {
    id: 'topolino', show: 'topolino', svgType: 'mouse', role: 'eroe', tagLabel: 'Capo della Casa',
    emoji: '🐭', shortName: 'Topolino', title: 'Topolino — Miska, Muska, Topolino!',
    dot1: '#EF4444', dot2: '#FACC15', bgGradient: ['#FEE2E2', '#FECACA'], cardTint: '#FFF1F2',
    colorsLabel: 'ROSSO, NERO & GIALLO', colorsShort: 'Rosso e Giallo',
    desc: 'Topolino è allegro, gentile e pronto a risolvere ogni indovinello con i suoi amici e gli strumenti del suo amico Toodles!',
    speech: 'Oh ragazzi! Sono Topolino! Con i pantaloncini rossi e le scarpe gialle, giochiamo insieme!',
    gadgets: ['✨ Toodles', '🎵 Danza del Topo', '❤️ Migliore Amico'],
    tapHint: '🐭 Tocca Topolino per chiamare Toodles!', actionIcon: '✨', actionLabel: 'Oh Toodles!',
    sparkle1: '✨', sparkle2: '❤️', sfxNotes: [523.25, 659.25, 783.99, 1046.5],
    missionPrompt: 'Chi ha le orecchie tonde NERE, i pantaloncini ROSSI e chiama sempre Toodles?',
    missionSpeech: 'Casa di Topolino! Trova Topolino con i pantaloncini rossi!'
  },
  topolina: {
    id: 'topolina', show: 'topolino', svgType: 'mouse', role: 'eroe', tagLabel: 'Regina dei Fiocchi',
    emoji: '🎀', shortName: 'Topolina', title: 'Topolina (Minnie) — Fiocchi & Pois!',
    dot1: '#EC4899', dot2: '#FFFFFF', bgGradient: ['#FCE7F3', '#FBCFE8'], cardTint: '#FDF2F8',
    colorsLabel: 'ROSA & BIANCO A POIS', colorsShort: 'Rosa e Bianco',
    desc: 'Topolina (Minnie) ama i fiocchi rosa a pois bianchi, preparare dolcetti buonissimi e fare festa con tutti gli amici!',
    speech: 'Ciao tesoro! Sono Topolina! Adoro il mio fiocco rosa a pois bianchi e fare torte deliziose!',
    gadgets: ['🎀 Fiocco a Pois', '🧁 Dolcetti', '💃 Ballo Felice'],
    tapHint: '🎀 Tocca Topolina per far brillare il Fiocco!', actionIcon: '🎀', actionLabel: 'Magia Fiocco!',
    sparkle1: '🎀', sparkle2: '💖', sfxNotes: [587.33, 739.99, 880, 1174.66],
    missionPrompt: 'Chi indossa un grande FIOCCO ROSA a pois bianchi e prepara torte deliziose?',
    missionSpeech: 'Casa di Topolino! Trova Topolina con il fiocco rosa a pois!'
  },
  paperino: {
    id: 'paperino', show: 'topolino', svgType: 'duck', role: 'eroe', tagLabel: 'Papero Marinaio',
    emoji: '⚓', shortName: 'Paperino', title: 'Paperino — Cappello da Marinaio!',
    dot1: '#2563EB', dot2: '#EF4444', bgGradient: ['#DBEAFE', '#BFDBFE'], cardTint: '#EFF6FF',
    colorsLabel: 'BLU, BIANCO & ROSSO', colorsShort: 'Blu e Rosso',
    desc: 'Paperino indossa la sua giacca blu da marinaio con il papillon rosso! È un po’ buffo e pasticcione ma ha un cuore d’oro!',
    speech: 'Quack quack! Sono Paperino! Con il mio cappello blu da marinaio sono pronto all’avventura!',
    gadgets: ['⚓ Cappello Marinaio', '🦆 Quack Buffo', '⛵ Barca a Vela'],
    tapHint: '⚓ Tocca Paperino per un grande Quack!', actionIcon: '🦆', actionLabel: 'Quack Quack!',
    sparkle1: '⚓', sparkle2: '💙', sfxNotes: [440, 523.25, 440, 659.25],
    missionPrompt: 'Chi è il papero col cappello BLU da marinaio che fa sempre Quack Quack?',
    missionSpeech: 'Casa di Topolino! Trova Paperino con il cappello blu!'
  },
  paperina: {
    id: 'paperina', show: 'topolino', svgType: 'duck', role: 'eroe', tagLabel: 'Stile & Allegria',
    emoji: '💜', shortName: 'Paperina', title: 'Paperina — Fiocco Viola & Rosa!',
    dot1: '#A855F7', dot2: '#F472B6', bgGradient: ['#F3E8FF', '#E9D5FF'], cardTint: '#FAF5FF',
    colorsLabel: 'VIOLA & ROSA', colorsShort: 'Viola e Rosa',
    desc: 'Paperina è la migliore amica di Topolina! Porta sempre un fiocco elegante viola e rosa e ama cantare, ballare e raccogliere fiori!',
    speech: 'Ciao a tutti! Sono Paperina! Con il mio fiocco viola e rosa porto allegria ovunque!',
    gadgets: ['💜 Fiocco Viola', '🌸 Fiori Profumati', '🎤 Canzoni Dolci'],
    tapHint: '💜 Tocca Paperina per una pioggia di fiori!', actionIcon: '🌸', actionLabel: 'Pioggia di Fiori!',
    sparkle1: '💜', sparkle2: '🌸', sfxNotes: [523.25, 659.25, 880],
    missionPrompt: 'Chi è la papera elegante con il fiocco VIOLA e ROSA che ama i fiori?',
    missionSpeech: 'Casa di Topolino! Trova Paperina con il fiocco viola e rosa!'
  },
  pippo: {
    id: 'pippo', show: 'topolino', svgType: 'mouse', role: 'eroe', tagLabel: 'Amico Buffo',
    emoji: '🎩', shortName: 'Pippo', title: 'Pippo — Risate & Capitomboli!',
    dot1: '#F97316', dot2: '#22C55E', bgGradient: ['#FFEDD5', '#FED7AA'], cardTint: '#FFF7ED',
    colorsLabel: 'ARANCIONE & VERDE', colorsShort: 'Arancione e Verde',
    desc: 'Yuk-yuk! Pippo porta il suo cappellino verde e la maglia arancione: fa sempre ridere tutti con i suoi salti goffi e la sua gentilezza!',
    speech: 'Yuk-yuk! Sono Pippo! Con il mio cappellino verde ci divertiremo un mondo!',
    gadgets: ['🎩 Cappello Verde', '😂 Risata Yuk-Yuk', '🤸 Salti Buffi'],
    tapHint: '🎩 Tocca Pippo per una risata Yuk-Yuk!', actionIcon: '😂', actionLabel: 'Yuk-Yuk!',
    sparkle1: '🎩', sparkle2: '⭐', sfxNotes: [392, 493.88, 587.33, 783.99],
    missionPrompt: 'Chi indossa la maglia ARANCIONE, il cappello VERDE e ride sempre Yuk-Yuk?',
    missionSpeech: 'Casa di Topolino! Trova Pippo con il cappello verde!'
  },
  pluto: {
    id: 'pluto', show: 'topolino', svgType: 'mouse', role: 'eroe', tagLabel: 'Cagnolino Fedele',
    emoji: '🦴', shortName: 'Pluto', title: 'Pluto — Il Cagnolino Giallo!',
    dot1: '#FACC15', dot2: '#22C55E', bgGradient: ['#FEF9C3', '#FEF08A'], cardTint: '#FEFCE8',
    colorsLabel: 'GIALLO & VERDE', colorsShort: 'Giallo e Verde',
    desc: 'Bau bau! Pluto è il cagnolino giallo dal collare verde di Topolino: scodinzola felice, fiuta le tracce e adora giocare con la palla!',
    speech: 'Bau bau! Sono Pluto! Scodinzolo felice e corro a prendere la pallina!',
    gadgets: ['🦴 Osso Croccante', '🐾 Super Fiuto', '🎾 Gioco Palla'],
    tapHint: '🦴 Tocca Pluto per farlo scodinzolare!', actionIcon: '🐾', actionLabel: 'Bau Bau!',
    sparkle1: '🦴', sparkle2: '💛', sfxNotes: [349.23, 440, 523.25],
    missionPrompt: 'Chi è il cagnolino GIALLO con le orecchie nere che abbaia felice con Topolino?',
    missionSpeech: 'Casa di Topolino! Trova il cagnolino giallo Pluto!'
  },

  // === PRINCIPESSE & MAGIA DELLE FIABE (8) ===
  elsa: {
    id: 'elsa', show: 'principesse', svgType: 'princess', hairColor: '#FEF08A', skinColor: '#FDE2C4', role: 'eroe', tagLabel: 'Regina dei Ghiacci',
    emoji: '❄️', shortName: 'Elsa', title: 'Elsa — Magia di Ghiaccio!',
    dot1: '#38BDF8', dot2: '#E0F2FE', bgGradient: ['#E0F2FE', '#BAE6FD'], cardTint: '#F0F9FF',
    colorsLabel: 'AZZURRO GHIACCIO & BIANCO', colorsShort: 'Azzurro e Bianco',
    desc: 'Elsa ha i poteri magici della neve e del ghiaccio! Con un gesto delle mani crea fiocchi brillanti e castelli di cristallo!',
    speech: 'Ciao! Sono Elsa! Guarda quanti fiocchi di neve azzurri posso creare con la mia magia!',
    gadgets: ['❄️ Fiocchi di Neve', '🏰 Castello di Ghiaccio', '✨ Mantello Stellato'],
    tapHint: '❄️ Tocca Elsa per far nevicare stelle!', actionIcon: '❄️', actionLabel: 'Magia Neve!',
    sparkle1: '❄️', sparkle2: '✨', sfxNotes: [659.25, 783.99, 987.77, 1318.5],
    missionPrompt: 'Chi è la regina dal vestito AZZURRO che crea fiocchi di neve magici?',
    missionSpeech: 'Castello Incantato! Trova Elsa con il vestito azzurro ghiaccio!'
  },
  anna: {
    id: 'anna', show: 'principesse', svgType: 'princess', hairColor: '#C2410C', skinColor: '#FDE2C4', role: 'eroe', tagLabel: 'Principessa Coraggiosa',
    emoji: '🌻', shortName: 'Anna', title: 'Anna — Sorella Super Coraggiosa!',
    dot1: '#9333EA', dot2: '#16A34A', bgGradient: ['#F3E8FF', '#DCFCE7'], cardTint: '#FAF5FF',
    colorsLabel: 'VIOLA & VERDE', colorsShort: 'Viola e Verde',
    desc: 'Anna è la sorella di Elsa: piena di energia, sorrisi e coraggio! Con il suo mantello viola non si arrende mai e ama gli abbracci!',
    speech: 'Ciao! Sono Anna! Vuoi costruire un pupazzo di neve insieme a me?',
    gadgets: ['💜 Mantello Viola', '🌻 Cuore Coraggioso', '⛄ Pupazzi di Neve'],
    tapHint: '🌻 Tocca Anna per un caldo abbraccio!', actionIcon: '🌻', actionLabel: 'Super Abbraccio!',
    sparkle1: '🌻', sparkle2: '💜', sfxNotes: [523.25, 659.25, 783.99, 1046.5],
    missionPrompt: 'Chi è la principessa coraggiosa sorella di Elsa con i capelli ramati e il mantello VIOLA?',
    missionSpeech: 'Castello Incantato! Trova Anna con il mantello viola!'
  },
  olaf: {
    id: 'olaf', show: 'principesse', svgType: 'snowman', role: 'eroe', tagLabel: 'Pupazzo Simpatico',
    emoji: '⛄', shortName: 'Olaf', title: 'Olaf — Amo i Caldi Abbracci!',
    dot1: '#FFFFFF', dot2: '#F97316', bgGradient: ['#E0F2FE', '#FEF3C7'], cardTint: '#F8FAFC',
    colorsLabel: 'BIANCO & ARANCIONE', colorsShort: 'Bianco e Arancione',
    desc: 'Ciao, io sono Olaf e amo i caldi abbracci! È un pupazzo di neve bianco con il naso a carota arancione che sogna il sole d’estate!',
    speech: 'Ciao! Io sono Olaf e amo i caldi abbracci! Guarda il mio nasino a carota arancione!',
    gadgets: ['🥕 Naso Carota', '🤗 Caldi Abbracci', '☀️ Sogno d’Estate'],
    tapHint: '⛄ Tocca Olaf per un caldo abbraccio!', actionIcon: '🤗', actionLabel: 'Caldo Abbraccio!',
    sparkle1: '❄️', sparkle2: '🥕', sfxNotes: [523.25, 587.33, 659.25, 783.99],
    missionPrompt: 'Chi è il pupazzo di neve BIANCO con il naso a carota ARANCIONE che ama i caldi abbracci?',
    missionSpeech: 'Castello Incantato! Trova il simpatico pupazzo Olaf!'
  },
  cenerentola: {
    id: 'cenerentola', show: 'principesse', svgType: 'princess', hairColor: '#FDE047', skinColor: '#FDE2C4', role: 'eroe', tagLabel: 'Principessa del Ballo',
    emoji: '👠', shortName: 'Cenerentola', title: 'Cenerentola — Scarpetta di Cristallo!',
    dot1: '#60A5FA', dot2: '#FDE047', bgGradient: ['#DBEAFE', '#FEF9C3'], cardTint: '#EFF6FF',
    colorsLabel: 'CELESTE & ORO', colorsShort: 'Celeste e Oro',
    desc: 'Cenerentola è dolce e gentile con tutti gli animaletti! Con la sua carrozza magica e l’abito celeste balla felice nel castello!',
    speech: 'Bibbidi-Bobbidi-Bu! Sono Cenerentola! Il mio abito celeste splende come le stelle!',
    gadgets: ['👠 Scarpetta Cristallo', '🎃 Carrozza Magica', '✨ Bibbidi-Bobbidi-Bu'],
    tapHint: '👠 Tocca Cenerentola per la magia Bibbidi-Bobbidi-Bu!', actionIcon: '✨', actionLabel: 'Bibbidi-Bobbidi-Bu!',
    sparkle1: '✨', sparkle2: '💎', sfxNotes: [587.33, 739.99, 880, 1174.66],
    missionPrompt: 'Chi è la principessa bionda dall’abito CELESTE con la scarpetta di cristallo?',
    missionSpeech: 'Castello Incantato! Trova Cenerentola dall’abito celeste!'
  },
  ariel: {
    id: 'ariel', show: 'principesse', svgType: 'princess', hairColor: '#DC2626', skinColor: '#FDE2C4', role: 'eroe', tagLabel: 'Principessa del Mare',
    emoji: '🧜‍♀️', shortName: 'Ariel', title: 'Ariel — La Sirenetta Curiosa!',
    dot1: '#10B981', dot2: '#A855F7', bgGradient: ['#CCFBF1', '#E9D5FF'], cardTint: '#F0FDFA',
    colorsLabel: 'VERDE MARE, ROSSO & VIOLA', colorsShort: 'Verde Mare e Viola',
    desc: 'Ariel ha lunghi capelli rossi e una coda scintillante verde mare! Canta benissimo e nuota tra i pesciolini e le bolle dell’oceano!',
    speech: 'Ciao! Sono Ariel! In fondo al mar nuoto felice tra bolle, conchiglie e pesciolini!',
    gadgets: ['🐚 Conchiglia Magica', '🫧 Bolle del Mare', '🎶 Voce Incantata'],
    tapHint: '🧜‍♀️ Tocca Ariel per fare bolle del mare!', actionIcon: '🫧', actionLabel: 'Bolle del Mare!',
    sparkle1: '🫧', sparkle2: '🐚', sfxNotes: [493.88, 659.25, 783.99, 987.77],
    missionPrompt: 'Chi è la sirenetta dai capelli ROSSI e i colori VERDE MARE e VIOLA?',
    missionSpeech: 'Castello Incantato! Trova Ariel la Sirenetta!'
  },
  belle: {
    id: 'belle', show: 'principesse', svgType: 'princess', hairColor: '#78350F', skinColor: '#FDE2C4', role: 'eroe', tagLabel: 'Principessa dei Libri',
    emoji: '🌹', shortName: 'Belle', title: 'Belle — Abito Giallo & Rosa Incantata!',
    dot1: '#FACC15', dot2: '#EF4444', bgGradient: ['#FEF9C3', '#FEE2E2'], cardTint: '#FEFCE8',
    colorsLabel: 'GIALLO ORO & ROSSO', colorsShort: 'Giallo Oro e Rosso',
    desc: 'Belle adora leggere libri pieni di avventure! Indossa uno splendido abito giallo oro e custodisce una magica rosa rossa!',
    speech: 'Ciao! Sono Belle! Mi piace tantissimo leggere storie meravigliose e scoprire cose nuove!',
    gadgets: ['🌹 Rosa Incantata', '📚 Libri di Fiabe', '💛 Abito Dorato'],
    tapHint: '🌹 Tocca Belle per far fiorire la Rosa!', actionIcon: '🌹', actionLabel: 'Rosa Magica!',
    sparkle1: '🌹', sparkle2: '✨', sfxNotes: [523.25, 659.25, 783.99, 987.77],
    missionPrompt: 'Chi è la principessa con l’abito GIALLO ORO che ama leggere i libri e ha una rosa rossa?',
    missionSpeech: 'Castello Incantato! Trova Belle con l’abito giallo oro!'
  },
  rapunzel: {
    id: 'rapunzel', show: 'principesse', svgType: 'princess', hairColor: '#FACC15', skinColor: '#FDE2C4', role: 'eroe', tagLabel: 'Principessa Artista',
    emoji: '🏮', shortName: 'Rapunzel', title: 'Rapunzel — Capelli Lunghi & Lanterne!',
    dot1: '#A855F7', dot2: '#FACC15', bgGradient: ['#F3E8FF', '#FEF08A'], cardTint: '#FAF5FF',
    colorsLabel: 'VIOLA & ORO', colorsShort: 'Viola e Oro',
    desc: 'Rapunzel adora dipingere colori vivaci e guardare le lanterne luminose nel cielo! Ha lunghi capelli dorati e un abito viola!',
    speech: 'Ciao! Sono Rapunzel! Dipingiamo insieme e facciamo volare le lanterne dorate nel cielo!',
    gadgets: ['🏮 Lanterne Volanti', '🎨 Pennelli Colorati', '☀️ Capelli d’Oro'],
    tapHint: '🏮 Tocca Rapunzel per accendere le Lanterne!', actionIcon: '🏮', actionLabel: 'Volo Lanterne!',
    sparkle1: '🏮', sparkle2: '🌟', sfxNotes: [587.33, 659.25, 880, 1046.5],
    missionPrompt: 'Chi è la principessa con l’abito VIOLA, i capelli lunghissimi d’ORO e le lanterne volanti?',
    missionSpeech: 'Castello Incantato! Trova Rapunzel con l’abito viola!'
  },
  simba: {
    id: 'simba', show: 'principesse', svgType: 'lion', role: 'eroe', tagLabel: 'Re della Savana',
    emoji: '🦁', shortName: 'Simba', title: 'Simba — Il Leone Coraggioso!',
    dot1: '#F59E0B', dot2: '#B45309', bgGradient: ['#FEF3C7', '#FDE68A'], cardTint: '#FFFBEB',
    colorsLabel: 'ORO & MARRONE', colorsShort: 'Oro e Marrone',
    desc: 'Hakuna Matata! Simba è il leoncino coraggioso della savana: ama correre sotto il sole e ruggire felice con i suoi amici!',
    speech: 'Hakuna Matata! Sono Simba! Ruggiamo insieme senza pensieri nella savana!',
    gadgets: ['🦁 Super Ruggito', '☀️ Re della Savana', '🎶 Hakuna Matata'],
    tapHint: '🦁 Tocca Simba per un Ruggito felice!', actionIcon: '🦁', actionLabel: 'Ruggito!',
    sparkle1: '🦁', sparkle2: '☀️', sfxNotes: [329.63, 440, 523.25, 659.25],
    missionPrompt: 'Chi è il leoncino ORO e MARRONE della savana che canta Hakuna Matata?',
    missionSpeech: 'Castello Incantato! Trova il leoncino Simba!'
  },
  // === ALADDIN (3) ===
  aladdin: {
    id: 'aladdin', show: 'principesse', svgType: 'disneyHero', hairColor: '#1E293B', skinColor: '#D99B66', role: 'eroe', tagLabel: 'Eroe di Agrabah',
    emoji: '🪔', shortName: 'Aladdin', title: 'Aladdin — Il Tappeto Volante!',
    dot1: '#7C3AED', dot2: '#EF4444', bgGradient: ['#EDE9FE', '#FEF3C7'], cardTint: '#F5F3FF',
    colorsLabel: 'VIOLA, ROSSO & ORO', colorsShort: 'Viola e Rosso',
    desc: 'Aladdin vola sopra le nuvole sul suo Tappeto Magico insieme alla scimmietta Abu! Con il suo cappellino rosso e il gilet viola vive mille avventure!',
    speech: 'Ciao! Sono Aladdin! Sali sul mio Tappeto Volante: il mondo è tuo!',
    gadgets: ['🪄 Tappeto Volante', '🪔 Lampada Magica', '🐒 Amico Abu'],
    tapHint: '🪔 Tocca Aladdin per volare sul Tappeto!', actionIcon: '🪄', actionLabel: 'Volo Magico!',
    sparkle1: '🪔', sparkle2: '✨', sfxNotes: [440, 554.37, 659.25, 880],
    missionPrompt: 'Chi indossa il gilet VIOLA, il cappellino ROSSO e vola sul Tappeto Magico?',
    missionSpeech: 'Castello Incantato! Trova Aladdin sul tappeto volante!'
  },
  jasmine: {
    id: 'jasmine', show: 'principesse', svgType: 'princess', hairColor: '#0F172A', skinColor: '#D99B66', role: 'eroe', tagLabel: 'Principessa di Agrabah',
    emoji: '💎', shortName: 'Jasmine', title: 'Jasmine — Principessa Turchese!',
    dot1: '#06B6D4', dot2: '#FACC15', bgGradient: ['#CFFAFE', '#FEF9C3'], cardTint: '#ECFEFF',
    colorsLabel: 'TURCHESE & ORO', colorsShort: 'Turchese e Oro',
    desc: 'Jasmine è una principessa coraggiosa con un abito turchese brillante, la sua tigre amica Rajah e tanta voglia di esplorare il mondo!',
    speech: 'Ciao! Sono Jasmine! Adoro il mio vestito turchese e fare giri sul tappeto volante!',
    gadgets: ['💎 Gemma Turchese', '🐯 Tigre Rajah', '✨ Cuore Libero'],
    tapHint: '💎 Tocca Jasmine per far brillare la Gemma!', actionIcon: '💎', actionLabel: 'Stelle d’Oro!',
    sparkle1: '💎', sparkle2: '✨', sfxNotes: [523.25, 659.25, 783.99, 1046.5],
    missionPrompt: 'Chi è la principessa con l’abito TURCHESE e i capelli neri amica di Aladdin?',
    missionSpeech: 'Castello Incantato! Trova la principessa Jasmine!'
  },
  genio: {
    id: 'genio', show: 'principesse', svgType: 'genie', role: 'eroe', tagLabel: 'Genio della Lampada',
    emoji: '🧞', shortName: 'Il Genio', title: 'Il Genio — Tre Desideri Magici!',
    dot1: '#38BDF8', dot2: '#FACC15', bgGradient: ['#E0F2FE', '#FEF08A'], cardTint: '#F0F9FF',
    colorsLabel: 'BLU MAGICO & ORO', colorsShort: 'Blu e Oro',
    desc: 'Esce dalla lampada d’oro con una nuvola di stelle! Il Genio blu è simpaticissimo, trasforma tutto per gioco ed esaudisce 3 desideri!',
    speech: 'Eccomi! Sono il Genio della Lampada! Non hai mai avuto un amico blu così simpatico!',
    gadgets: ['🪔 Lampada d’Oro', '✨ 3 Desideri', '😂 Mille Trucchi'],
    tapHint: '🧞 Tocca il Genio per esaudire un Desiderio!', actionIcon: '✨', actionLabel: 'Desiderio!',
    sparkle1: '✨', sparkle2: '💙', sfxNotes: [392, 523.25, 659.25, 987.77],
    missionPrompt: 'Chi è il simpaticissimo Genio BLU che esce dalla lampada d’ORO ed esaudisce 3 desideri?',
    missionSpeech: 'Castello Incantato! Trova il Genio blu della lampada!'
  },
  // === IL RE LEONE (3 + Simba) ===
  nala: {
    id: 'nala', show: 'principesse', svgType: 'lion', noMane: true, role: 'eroe', tagLabel: 'Leonessa Coraggiosa',
    emoji: '🐾', shortName: 'Nala', title: 'Nala — La Migliore Amica di Simba!',
    dot1: '#FDE68A', dot2: '#D97706', bgGradient: ['#FEF9C3', '#FFEDD5'], cardTint: '#FFFBEB',
    colorsLabel: 'SABBIA & ORO', colorsShort: 'Sabbia e Oro',
    desc: 'Nala è la leonessa agile e coraggiosa migliore amica di Simba! È velocissima nella corsa e protegge tutti gli animali della savana!',
    speech: 'Ciao! Sono Nala! Corriamo insieme nella savana a giocare con Simba!',
    gadgets: ['🐾 Super Corsa', '💛 Cuore Forte', '☀️ Amica di Simba'],
    tapHint: '🐾 Tocca Nala per uno scatto nella savana!', actionIcon: '🐾', actionLabel: 'Super Scatto!',
    sparkle1: '🐾', sparkle2: '☀️', sfxNotes: [440, 523.25, 659.25],
    missionPrompt: 'Chi è la leonessa coraggiosa color SABBIA e ORO migliore amica di Simba?',
    missionSpeech: 'Castello Incantato! Trova la leonessa Nala!'
  },
  timon: {
    id: 'timon', show: 'principesse', svgType: 'critter', role: 'eroe', tagLabel: 'Suricato Simpatico',
    emoji: '🌴', shortName: 'Timon', title: 'Timon — Hakuna Matata!',
    dot1: '#D97706', dot2: '#FEF3C7', bgGradient: ['#FEF3C7', '#DCFCE7'], cardTint: '#FFFBEB',
    colorsLabel: 'MARRONE CHIARO & CREMA', colorsShort: 'Marrone e Crema',
    desc: 'Timon è un piccolo suricato furbo e divertente! Insieme al suo inseparabile amico Pumbaa canta sempre Hakuna Matata!',
    speech: 'Hakuna Matata! Sono Timon! Balla con me e il mio grande amico Pumbaa!',
    gadgets: ['🎶 Hakuna Matata', '🌴 Danza della Giungla', '🤝 Amico di Pumbaa'],
    tapHint: '🌴 Tocca Timon per cantare Hakuna Matata!', actionIcon: '🎶', actionLabel: 'Hakuna Matata!',
    sparkle1: '🎶', sparkle2: '🌴', sfxNotes: [523.25, 587.33, 659.25, 783.99],
    missionPrompt: 'Chi è il piccolo suricato allegro amico di Pumbaa che canta Hakuna Matata?',
    missionSpeech: 'Castello Incantato! Trova il simpatico Timon!'
  },
  pumbaa: {
    id: 'pumbaa', show: 'principesse', svgType: 'critter', role: 'eroe', tagLabel: 'Facocero dal Cuore d’Oro',
    emoji: '🐗', shortName: 'Pumbaa', title: 'Pumbaa — Il Facocero più Buono!',
    dot1: '#92400E', dot2: '#FDBA74', bgGradient: ['#FFEDD5', '#DCFCE7'], cardTint: '#FFF7ED',
    colorsLabel: 'MARRONE & ARANCIONE', colorsShort: 'Marrone e Arancione',
    desc: 'Pumbaa è il facocero più gentile della giungla! Porta Timon sulla schiena, ama fare amicizia con tutti e fa ridere con il suo buonumore!',
    speech: 'Ciao amico! Sono Pumbaa! Hakuna Matata significa senza pensieri!',
    gadgets: ['🐗 Super Corsa', '❤️ Cuore Enorme', '🎶 Amico di Timon'],
    tapHint: '🐗 Tocca Pumbaa per una carica allegra!', actionIcon: '🐗', actionLabel: 'Evviva Pumbaa!',
    sparkle1: '🌴', sparkle2: '💛', sfxNotes: [293.66, 392, 440, 523.25],
    missionPrompt: 'Chi è il facocero MARRONE dal cuore d’oro migliore amico di Timon?',
    missionSpeech: 'Castello Incantato! Trova il simpatico Pumbaa!'
  },
  // === LA BELLA E LA BESTIA (3 + Belle) ===
  bestia: {
    id: 'bestia', show: 'principesse', svgType: 'beast', role: 'eroe', tagLabel: 'Principe del Castello',
    emoji: '🏰', shortName: 'La Bestia', title: 'La Bestia — Principe dal Cuore Buono!',
    dot1: '#1D4ED8', dot2: '#FACC15', bgGradient: ['#DBEAFE', '#FEF3C7'], cardTint: '#EFF6FF',
    colorsLabel: 'BLU REALE & ORO', colorsShort: 'Blu e Oro',
    desc: 'Sembra grande e peloso, ma ha un cuore dolcissimo! Indossa la sua giacca blu e oro, ama ballare con Belle e proteggere gli amici del castello!',
    speech: 'Ciao! Sono la Bestia! Con la mia giacca blu e oro ballo felice insieme a Belle!',
    gadgets: ['🏰 Castello Incantato', '🌹 Rosa Magica', '💙 Cuore Gentile'],
    tapHint: '🏰 Tocca la Bestia per un ballo nel castello!', actionIcon: '💃', actionLabel: 'Ballo Reale!',
    sparkle1: '🌹', sparkle2: '✨', sfxNotes: [329.63, 440, 523.25],
    missionPrompt: 'Chi indossa la giacca BLU REALE e ORO nel castello incantato insieme a Belle?',
    missionSpeech: 'Castello Incantato! Trova la Bestia!'
  },
  lumiere: {
    id: 'lumiere', show: 'principesse', svgType: 'candle', role: 'eroe', tagLabel: 'Candelabro Allegria',
    emoji: '🕯️', shortName: 'Lumière', title: 'Lumière — Stia con Noi!',
    dot1: '#FACC15', dot2: '#F97316', bgGradient: ['#FEF9C3', '#FFEDD5'], cardTint: '#FEFCE8',
    colorsLabel: 'ORO & FIAMMA ARANCIONE', colorsShort: 'Oro e Arancione',
    desc: 'Stia con noi! Lumière è il candelabro d’oro più allegro del castello di Belle: illumina le feste, balla sui tavoli e organizza cene magiche!',
    speech: 'Stia con noi! Sono Lumière! Accendiamo le candele e iniziamo la festa!',
    gadgets: ['🕯️ Fiamma Magica', '🎶 Canzone Festa', '✨ Candelabro d’Oro'],
    tapHint: '🕯️ Tocca Lumière per la festa Stia con Noi!', actionIcon: '🕯️', actionLabel: 'Stia con Noi!',
    sparkle1: '🕯️', sparkle2: '✨', sfxNotes: [523.25, 659.25, 783.99, 1046.5],
    missionPrompt: 'Chi è il candelabro d’ORO e ARANCIONE che canta sempre Stia con Noi?',
    missionSpeech: 'Castello Incantato! Trova il candelabro Lumière!'
  },
  tockins: {
    id: 'tockins', show: 'principesse', svgType: 'clock', role: 'eroe', tagLabel: 'Orologio Preciso',
    emoji: '🕰️', shortName: 'Tockins', title: 'Tockins — Tic-Tac nel Castello!',
    dot1: '#92400E', dot2: '#FACC15', bgGradient: ['#FEF3C7', '#E2E8F0'], cardTint: '#FFFBEB',
    colorsLabel: 'LEGNO & ORO', colorsShort: 'Marrone e Oro',
    desc: 'Tic-tac, tic-tac! Tockins è il simpatico orologio da tavolo del castello: è super preciso, controlla sempre l’ora ed è amico inseparabile di Lumière!',
    speech: 'Tic-tac! Sono Tockins! È sempre l’ora giusta per giocare e sorridere!',
    gadgets: ['🕰️ Tic-Tac Preciso', '⚙️ Ingranaggi d’Oro', '🤝 Amico di Lumière'],
    tapHint: '🕰️ Tocca Tockins per sentire Tic-Tac!', actionIcon: '🕰️', actionLabel: 'Tic-Tac!',
    sparkle1: '🕰️', sparkle2: '⭐', sfxNotes: [587.33, 440, 587.33, 440],
    missionPrompt: 'Chi è il simpatico orologio MARRONE e ORO del castello di Belle che fa Tic-Tac?',
    missionSpeech: 'Castello Incantato! Trova l’orologio Tockins!'
  },
  // === COCO (3) ===
  miguel: {
    id: 'miguel', show: 'principesse', svgType: 'disneyHero', hairColor: '#0F172A', skinColor: '#C68642', role: 'eroe', tagLabel: 'Piccolo Musicista',
    emoji: '🎸', shortName: 'Miguel', title: 'Miguel — Un Poco Loco!',
    dot1: '#EF4444', dot2: '#FACC15', bgGradient: ['#FEE2E2', '#FEF08A'], cardTint: '#FFF1F2',
    colorsLabel: 'ROSSO & BIANCO', colorsShort: 'Rosso e Bianco',
    desc: 'Miguel indossa la sua felpa rossa e sogna di diventare un grande musicista! Suona la chitarra bianca magica e ama tantissimo la sua famiglia!',
    speech: 'Ciao! Sono Miguel! Prendo la mia chitarra e cantiamo insieme Un Poco Loco!',
    gadgets: ['🎸 Chitarra Magica', '🔴 Felpa Rossa', '🎶 Canzoni del Cuore'],
    tapHint: '🎸 Tocca Miguel per suonare la Chitarra!', actionIcon: '🎸', actionLabel: 'Un Poco Loco!',
    sparkle1: '🎸', sparkle2: '🎶', sfxNotes: [523.25, 659.25, 783.99, 659.25, 1046.5],
    missionPrompt: 'Chi è il bambino con la felpa ROSSA che suona la chitarra magica in Coco?',
    missionSpeech: 'Castello Incantato! Trova Miguel di Coco!'
  },
  dante: {
    id: 'dante', show: 'principesse', svgType: 'critter', role: 'eroe', tagLabel: 'Cagnolino Alebrije',
    emoji: '🐕', shortName: 'Dante', title: 'Dante — Il Cagnolino di Miguel!',
    dot1: '#475569', dot2: '#EC4899', bgGradient: ['#F3E8FF', '#FCE7F3'], cardTint: '#FAF5FF',
    colorsLabel: 'GRIGIO & COLORI MAGICI', colorsShort: 'Grigio e Fucsia',
    desc: 'Dante è il cagnolino buffo e fedelissimo di Miguel! Ha la lingua sempre di fuori, scodinzola felice e si trasforma in un alebrije con le ali colorate!',
    speech: 'Bau! Sono Dante! Corro sempre insieme al mio amico Miguel tra mille colori!',
    gadgets: ['🪽 Ali Arcobaleno', '🦴 Amico Fedele', '😂 Lingua Buffa'],
    tapHint: '🐕 Tocca Dante per far apparire le Ali Colorate!', actionIcon: '🪽', actionLabel: 'Ali Magiche!',
    sparkle1: '🌈', sparkle2: '🐾', sfxNotes: [392, 523.25, 659.25],
    missionPrompt: 'Chi è il cagnolino buffo e fedele di Miguel che diventa un alebrije colorato?',
    missionSpeech: 'Castello Incantato! Trova il cagnolino Dante!'
  },
  hector: {
    id: 'hector', show: 'principesse', svgType: 'calavera', role: 'eroe', tagLabel: 'Musicista Simpatico',
    emoji: '🎶', shortName: 'Héctor', title: 'Héctor — Ricordami!',
    dot1: '#7C3AED', dot2: '#FACC15', bgGradient: ['#F3E8FF', '#FEF08A'], cardTint: '#FAF5FF',
    colorsLabel: 'VIOLA, BIANCO & GIALLO', colorsShort: 'Viola e Giallo',
    desc: 'Héctor è il simpatico musicista con il cappello di paglia giallo! Scrive canzoni dolcissime come Ricordami e aiuta Miguel nella sua avventura!',
    speech: 'Hola amigo! Sono Héctor! La musica ci tiene sempre uniti nel cuore!',
    gadgets: ['👒 Cappello di Paglia', '🎸 Canzone Ricordami', '💜 Cuore Grande'],
    tapHint: '🎶 Tocca Héctor per una melodia dolce!', actionIcon: '🎶', actionLabel: 'Ricordami!',
    sparkle1: '🎶', sparkle2: '🌼', sfxNotes: [440, 523.25, 659.25, 783.99],
    missionPrompt: 'Chi è il musicista simpatico di Coco con il cappello di paglia GIALLO e i colori VIOLA?',
    missionSpeech: 'Castello Incantato! Trova Héctor di Coco!'
  },
  // === ENCANTO (4) ===
  mirabel: {
    id: 'mirabel', show: 'principesse', svgType: 'princess', noCrown: true, glasses: true, hairColor: '#1E293B', skinColor: '#C68642', role: 'eroe', tagLabel: 'Cuore di Casita',
    emoji: '🦋', shortName: 'Mirabel', title: 'Mirabel — La Magia sei Tu!',
    dot1: '#0EA5E9', dot2: '#22C55E', bgGradient: ['#E0F2FE', '#DCFCE7'], cardTint: '#F0F9FF',
    colorsLabel: 'AZZURRO, VERDE & FARFALLE', colorsShort: 'Azzurro e Verde',
    desc: 'Mirabel porta gli occhiali tondi verdi e un vestito ricamato di farfalle colorate! È il cuore della famiglia Madrigal e salva la magia di Casita!',
    speech: 'Ciao! Sono Mirabel! Con i miei occhiali verdi e le farfalle dorate proteggo la nostra Casita!',
    gadgets: ['👓 Occhiali Verdi', '🦋 Farfalle d’Oro', '🏡 Amica di Casita'],
    tapHint: '🦋 Tocca Mirabel per far volare le Farfalle!', actionIcon: '🦋', actionLabel: 'Magia Casita!',
    sparkle1: '🦋', sparkle2: '✨', sfxNotes: [523.25, 659.25, 783.99, 1046.5],
    missionPrompt: 'Chi porta gli occhiali tondi VERDI e il vestito AZZURRO con le farfalle in Encanto?',
    missionSpeech: 'Castello Incantato! Trova Mirabel di Encanto!'
  },
  isabela: {
    id: 'isabela', show: 'principesse', svgType: 'princess', noCrown: true, hairColor: '#0F172A', skinColor: '#C68642', role: 'eroe', tagLabel: 'Magia dei Fiori',
    emoji: '🌺', shortName: 'Isabela', title: 'Isabela — Pioggia di Fiori Colorati!',
    dot1: '#D946EF', dot2: '#F472B6', bgGradient: ['#FAE8FF', '#FCE7F3'], cardTint: '#FDF4FF',
    colorsLabel: 'LILLA, ROSA & FUCSIA', colorsShort: 'Lilla e Rosa',
    desc: 'Isabela fa sbocciare fiori profumati, rose e cactus variopinti con un semplice movimento delle mani! Riempie tutta Casita di colori!',
    speech: 'Ciao! Sono Isabela! Guarda quanti fiori rosa e lilla posso far sbocciare!',
    gadgets: ['🌺 Fiori Magici', '🌸 Petali Volanti', '💜 Abito Lilla'],
    tapHint: '🌺 Tocca Isabela per far sbocciare i Fiori!', actionIcon: '🌺', actionLabel: 'Sbocciano Fiori!',
    sparkle1: '🌺', sparkle2: '🌸', sfxNotes: [587.33, 739.99, 880, 1174.66],
    missionPrompt: 'Chi è la sorella di Mirabel con l’abito LILLA che fa sbocciare mille fiori colorati?',
    missionSpeech: 'Castello Incantato! Trova Isabela di Encanto!'
  },
  luisa: {
    id: 'luisa', show: 'principesse', svgType: 'princess', noCrown: true, hairColor: '#1E293B', skinColor: '#C68642', role: 'eroe', tagLabel: 'Super Forza',
    emoji: '💪', shortName: 'Luisa', title: 'Luisa — Super Forza da Campionessa!',
    dot1: '#4F46E5', dot2: '#F43F5E', bgGradient: ['#E0E7FF', '#FFE4E6'], cardTint: '#EEF2FF',
    colorsLabel: 'BLU INDACO & ROSSO', colorsShort: 'Blu e Rosso',
    desc: 'Luisa è fortissima: riesce a sollevare ponti, pianoforti e asinelli buffi senza fatica, ma ha un cuore tenero e ama ballare!',
    speech: 'Ciao! Sono Luisa! Con la mia super forza aiuto tutto il villaggio e gli asinelli!',
    gadgets: ['💪 Super Forza', '🫏 Asinelli Simpatici', '💙 Cuore Tenero'],
    tapHint: '💪 Tocca Luisa per una prova di Super Forza!', actionIcon: '💪', actionLabel: 'Super Forza!',
    sparkle1: '💪', sparkle2: '⭐', sfxNotes: [349.23, 440, 523.25, 698.46],
    missionPrompt: 'Chi è la sorella di Mirabel con la SUPER FORZA che solleva anche gli asinelli?',
    missionSpeech: 'Castello Incantato! Trova la fortissima Luisa!'
  },
  bruno: {
    id: 'bruno', show: 'principesse', svgType: 'disneyHero', hairColor: '#1E293B', skinColor: '#C68642', role: 'eroe', tagLabel: 'Visioni Smeraldo',
    emoji: '⏳', shortName: 'Zio Bruno', title: 'Bruno — Visioni Verdi & Topolini!',
    dot1: '#16A34A', dot2: '#4ADE80', bgGradient: ['#DCFCE7', '#FEF9C3'], cardTint: '#F0FDF4',
    colorsLabel: 'VERDE SMERALDO', colorsShort: 'Verde Smeraldo',
    desc: 'Zio Bruno indossa un mantello verde smeraldo con le clessidre! È un po’ timido, adora i suoi topolini attori e vuole un mondo di bene alla famiglia!',
    speech: 'Shhh... sono zio Bruno! Guarda le mie visioni verde smeraldo e i miei simpatici topolini!',
    gadgets: ['⏳ Clessidra Verde', '🐭 Topolini Attori', '💚 Mantello Smeraldo'],
    tapHint: '⏳ Tocca Bruno per una Visione Smeraldo!', actionIcon: '✨', actionLabel: 'Visione Verde!',
    sparkle1: '💚', sparkle2: '✨', sfxNotes: [493.88, 587.33, 739.99],
    missionPrompt: 'Chi indossa il mantello VERDE SMERALDO con le clessidre in Encanto?',
    missionSpeech: 'Castello Incantato! Trova zio Bruno!'
  },

  // === BLUEY & LA FAMIGLIA HEELER (6) ===
  bluey: {
    id: 'bluey', show: 'bluey', svgType: 'heeler', snoutColor: '#FDE68A', patchColor: '#1E3A8A', role: 'eroe', tagLabel: 'Sorella Maggiore',
    emoji: '💙', shortName: 'Bluey', title: 'Bluey — La Cucciola Blu Fantasiosa!',
    dot1: '#38BDF8', dot2: '#1D4ED8', bgGradient: ['#E0F2FE', '#BAE6FD'], cardTint: '#F0F9FF',
    colorsLabel: 'AZZURRO & BLU', colorsShort: 'Azzurro e Blu',
    desc: 'Bluey è una cucciola blu piena di fantasia! Inventa ogni giorno giochi divertentissimi come Non far cadere il palloncino con Bingo, mamma e papà!',
    speech: 'Evviva! Sono Bluey! Giochiamo a non far cadere il palloncino!',
    gadgets: ['🎈 Palloncino Volante', '🪄 Xilofono Magico', '🤸 Giochi di Fantasia'],
    tapHint: '💙 Tocca Bluey per giocare col Palloncino!', actionIcon: '🎈', actionLabel: 'Palloncino!',
    sparkle1: '🎈', sparkle2: '💙', sfxNotes: [523.25, 659.25, 783.99, 1046.5],
    missionPrompt: 'Chi è la cucciola AZZURRA e BLU che inventa mille giochi con la sorellina Bingo?',
    missionSpeech: 'Casa Heeler! Trova la cucciola blu Bluey!'
  },
  bingo: {
    id: 'bingo', show: 'bluey', svgType: 'heeler', snoutColor: '#FEF3C7', patchColor: '#EA580C', role: 'eroe', tagLabel: 'Sorellina Dolce',
    emoji: '🧡', shortName: 'Bingo', title: 'Bingo — La Sorellina Arancione!',
    dot1: '#FB923C', dot2: '#EA580C', bgGradient: ['#FFEDD5', '#FED7AA'], cardTint: '#FFF7ED',
    colorsLabel: 'ARANCIONE & CREMA', colorsShort: 'Arancione e Crema',
    desc: 'Bingo è la dolce sorellina arancione di Bluey! È curiosa, gentile, ama osservare le coccinelle in giardino e abbracciare il suo coniglietto Floppy!',
    speech: 'Ciao! Sono Bingo! Guardo le coccinelle e gioco felice con la mia sorella Bluey!',
    gadgets: ['🐰 Coniglietto Floppy', '🐞 Amica Coccinelle', '🧡 Cuore Dolce'],
    tapHint: '🧡 Tocca Bingo per far saltare Floppy!', actionIcon: '🐰', actionLabel: 'Salto Floppy!',
    sparkle1: '🧡', sparkle2: '🐞', sfxNotes: [587.33, 659.25, 880],
    missionPrompt: 'Chi è la sorellina ARANCIONE di Bluey che adora il suo coniglietto Floppy?',
    missionSpeech: 'Casa Heeler! Trova la dolce Bingo arancione!'
  },
  bandit: {
    id: 'bandit', show: 'bluey', svgType: 'heeler', snoutColor: '#FDE68A', patchColor: '#1E293B', role: 'eroe', tagLabel: 'Super Papà',
    emoji: '🦴', shortName: 'Papà Bandit', title: 'Bandit — Il Papà più Buffo!',
    dot1: '#2563EB', dot2: '#1E293B', bgGradient: ['#DBEAFE', '#CBD5E1'], cardTint: '#EFF6FF',
    colorsLabel: 'BLU SCURO & AZZURRO', colorsShort: 'Blu e Azzurro',
    desc: 'Bandit è il papà di Bluey e Bingo: è sempre pronto a trasformarsi in un robot ballerino, un treno o un cavallo pur di far ridere le sue bimbe!',
    speech: 'Oh biscotti! Sono papà Bandit! Pronti per un altro gioco super buffo?',
    gadgets: ['🤖 Robot Ballerino', '🎒 Archeologo', '😂 Papà Simpatico'],
    tapHint: '🦴 Tocca Papà Bandit per il Ballo Robot!', actionIcon: '🤖', actionLabel: 'Ballo Robot!',
    sparkle1: '🤖', sparkle2: '💙', sfxNotes: [392, 523.25, 659.25],
    missionPrompt: 'Chi è il papà BLU SCURO di Bluey e Bingo che fa sempre il robot ballerino?',
    missionSpeech: 'Casa Heeler! Trova papà Bandit!'
  },
  chilli: {
    id: 'chilli', show: 'bluey', svgType: 'heeler', snoutColor: '#FEF3C7', patchColor: '#C2410C', role: 'eroe', tagLabel: 'Super Mamma',
    emoji: '❤️', shortName: 'Mamma Chilli', title: 'Chilli — La Mamma Saggia & Allegro!',
    dot1: '#F97316', dot2: '#FDE047', bgGradient: ['#FFEDD5', '#FEF9C3'], cardTint: '#FFFBEB',
    colorsLabel: 'ARANCIONE & ORO', colorsShort: 'Arancione e Oro',
    desc: 'Chilli è la mamma di Bluey e Bingo: dà sempre consigli dolci, fa ridere tutta la casa e sa ballare benissimo!',
    speech: 'Ciao piccoli! Sono mamma Chilli! Un grande sorriso e un abbraccio sistemano tutto!',
    gadgets: ['💃 Regine del Ballo', '💛 Consigli Dolci', '🏡 Mamma Super'],
    tapHint: '❤️ Tocca Mamma Chilli per un balletto felice!', actionIcon: '💃', actionLabel: 'Ballo Felice!',
    sparkle1: '❤️', sparkle2: '✨', sfxNotes: [523.25, 659.25, 783.99],
    missionPrompt: 'Chi è la mamma ARANCIONE e ORO di Bluey e Bingo?',
    missionSpeech: 'Casa Heeler! Trova mamma Chilli!'
  },
  muffin: {
    id: 'muffin', show: 'bluey', svgType: 'heeler', snoutColor: '#FFFFFF', patchColor: '#64748B', role: 'eroe', tagLabel: 'Cuginetta Scatenata',
    emoji: '🦄', shortName: 'Muffin', title: 'Muffin — Energia a Mille!',
    dot1: '#94A3B8', dot2: '#EC4899', bgGradient: ['#F1F5F9', '#FCE7F3'], cardTint: '#F8FAFC',
    colorsLabel: 'BIANCO, GRIGIO & ROSA', colorsShort: 'Bianco e Grigio',
    desc: 'Muffin è la cuginetta scatenata di Bluey e Bingo! Corre ovunque con la sua macchinina elettrica e ama travestirsi da ballerina e fenicottero!',
    speech: 'Ciao! Sono Muffin! Sono la regina dei fenicotteri e vado velocissima!',
    gadgets: ['🦩 Regina Fenicotteri', '🚗 Mini Macchina', '⚡ Super Energia'],
    tapHint: '🦄 Tocca Muffin per la danza del Fenicottero!', actionIcon: '🦩', actionLabel: 'Fenicottero!',
    sparkle1: '🦩', sparkle2: '💖', sfxNotes: [659.25, 783.99, 1046.5],
    missionPrompt: 'Chi è la cuginetta BIANCA e GRIGIA piena di energia di Bluey e Bingo?',
    missionSpeech: 'Casa Heeler! Trova la cuginetta Muffin!'
  },
  chloe: {
    id: 'chloe', show: 'bluey', svgType: 'heeler', snoutColor: '#FFFFFF', patchColor: '#1E293B', role: 'eroe', tagLabel: 'Migliore Amica',
    emoji: '🐙', shortName: 'Chloe', title: 'Chloe — La Dalmata Fantasiosa!',
    dot1: '#E2E8F0', dot2: '#1E293B', bgGradient: ['#F8FAFC', '#E0F2FE'], cardTint: '#F8FAFC',
    colorsLabel: 'BIANCO & NERO A MACCHIE', colorsShort: 'Bianco e Nero',
    desc: 'Chloe è la migliore amica di Bluey! È una dalmata bianca con le macchie nere che adora giocare al gioco del Polpo e delle Principesse!',
    speech: 'Ciao! Sono Chloe! Giochiamo insieme al Polpo e inventiamo storie fantastiche!',
    gadgets: ['🐙 Gioco del Polpo', '🎨 Creativa', '🤝 Migliore Amica'],
    tapHint: '🐙 Tocca Chloe per il gioco del Polpo!', actionIcon: '🐙', actionLabel: 'Gioco Polpo!',
    sparkle1: '🐙', sparkle2: '✨', sfxNotes: [523.25, 659.25, 880],
    missionPrompt: 'Chi è la migliore amica dalmata BIANCA e NERA di Bluey?',
    missionSpeech: 'Casa Heeler! Trova l’amica Chloe!'
  },

  // === BING & I SUOI AMICI (6) ===
  bing: {
    id: 'bing', show: 'bing', svgType: 'bing', headColor: '#1E293B', eyeColor: '#22C55E', role: 'eroe', tagLabel: 'Coniglietto Curioso',
    emoji: '🐰', shortName: 'Bing', title: 'Bing — È una Cosa da Bing!',
    dot1: '#EF4444', dot2: '#22C55E', bgGradient: ['#FEE2E2', '#DCFCE7'], cardTint: '#FFF1F2',
    colorsLabel: 'NERO, ROSSO & VERDE', colorsShort: 'Rosso e Verde',
    desc: 'Bing è un dolce coniglietto nero con la salopette rossa a quadretti e la maglia verde! Ogni giorno scopre il mondo insieme al suo amico Flop!',
    speech: 'Ciao! Sono Bing! Con la mia salopette rossa e il mio amico Flop imparo cose nuove ogni giorno!',
    gadgets: ['🔴 Salopette Rossa', '🧸 Pupazzo Hoppity', '🌈 È una cosa da Bing!'],
    tapHint: '🐰 Tocca Bing per far saltare Hoppity!', actionIcon: '🐰', actionLabel: 'Hoppity Voosh!',
    sparkle1: '🐰', sparkle2: '❤️', sfxNotes: [523.25, 659.25, 783.99],
    missionPrompt: 'Chi è il coniglietto NERO con la salopette ROSSA e la maglia VERDE amico di Flop?',
    missionSpeech: 'Parco di Bing! Trova il coniglietto Bing!'
  },
  flop: {
    id: 'flop', show: 'bing', svgType: 'bing', headColor: '#F97316', eyeColor: '#1E293B', role: 'eroe', tagLabel: 'Amico Paziente',
    emoji: '🧡', shortName: 'Flop', title: 'Flop — Il Migliore Aiutante di Bing!',
    dot1: '#F97316', dot2: '#FDE047', bgGradient: ['#FFEDD5', '#FEF9C3'], cardTint: '#FFF7ED',
    colorsLabel: 'ARANCIONE CALDO', colorsShort: 'Arancione',
    desc: 'Flop è il piccolo amico arancione fatto a maglia che si prende sempre cura di Bing con tanta pazienza, dolcezza e una buona parola!',
    speech: 'Ciao Bing-amico! Sono Flop! Non preoccuparti, tutto si sistema: è una cosa da Bing!',
    gadgets: ['🧡 Tanta Pazienza', '☕ Cioccolata Calda', '🤗 Abbracci Dolci'],
    tapHint: '🧡 Tocca Flop per una frase dolce!', actionIcon: '🧡', actionLabel: 'Tutto Bene!',
    sparkle1: '🧡', sparkle2: '✨', sfxNotes: [440, 523.25, 659.25],
    missionPrompt: 'Chi è il piccolo amico ARANCIONE paziente che aiuta sempre Bing?',
    missionSpeech: 'Parco di Bing! Trova il dolce Flop arancione!'
  },
  sula: {
    id: 'sula', show: 'bing', svgType: 'bing', headColor: '#A16207', eyeColor: '#1E293B', role: 'eroe', tagLabel: 'Elefantina Allegra',
    emoji: '🐘', shortName: 'Sula', title: 'Sula — L’Elefantina con le Scarpine d’Oro!',
    dot1: '#EC4899', dot2: '#FACC15', bgGradient: ['#FCE7F3', '#FEF08A'], cardTint: '#FDF2F8',
    colorsLabel: 'MARRONE, ROSA & ORO', colorsShort: 'Rosa e Oro',
    desc: 'Sula è la migliore amica di Bing! È un’elefantina marrone allegra che adora le cose brillanti, i vestiti rosa, le fatine e le sue scarpine dorate!',
    speech: 'Ciao! Sono Sula! Adoro le stelline, le fatine e giocare al parco con Bing!',
    gadgets: ['✨ Scarpine d’Oro', '🧚 Fatina Hippo', '💖 Vestito Rosa'],
    tapHint: '🐘 Tocca Sula per una pioggia di brillantini!', actionIcon: '✨', actionLabel: 'Brillantini!',
    sparkle1: '🐘', sparkle2: '✨', sfxNotes: [587.33, 739.99, 880],
    missionPrompt: 'Chi è l’elefantina migliore amica di Bing con il vestito ROSA e le scarpine d’ORO?',
    missionSpeech: 'Parco di Bing! Trova l’elefantina Sula!'
  },
  pando: {
    id: 'pando', show: 'bing', svgType: 'bing', headColor: '#FFFFFF', eyeColor: '#1E293B', role: 'eroe', tagLabel: 'Panda Giocherellone',
    emoji: '🐼', shortName: 'Pando', title: 'Pando — Il Panda Pieno di Energia!',
    dot1: '#FACC15', dot2: '#1E293B', bgGradient: ['#FEF9C3', '#E2E8F0'], cardTint: '#FEFCE8',
    colorsLabel: 'BIANCO, NERO & GIALLO', colorsShort: 'Bianco, Nero e Giallo',
    desc: 'Pando è il simpatico panda vicino di casa di Bing! Indossa la maglietta gialla, adora andare sull’altalena e correre dappertutto!',
    speech: 'Ciao! Sono Pando! Andiamo subito sull’altalena e facciamo una gara di corsa!',
    gadgets: ['💛 Maglia Gialla', '🛝 Altalena', '🏃 Super Corsa'],
    tapHint: '🐼 Tocca Pando per farlo saltare felice!', actionIcon: '🐼', actionLabel: 'Evviva!',
    sparkle1: '🐼', sparkle2: '💛', sfxNotes: [523.25, 587.33, 783.99],
    missionPrompt: 'Chi è il panda BIANCO e NERO con la maglietta GIALLA amico di Bing?',
    missionSpeech: 'Parco di Bing! Trova il panda Pando!'
  },
  coco: {
    id: 'coco', show: 'bing', svgType: 'bing', headColor: '#F8FAFC', eyeColor: '#2563EB', role: 'eroe', tagLabel: 'Cugina Maggiore',
    emoji: '🎀', shortName: 'Coco', title: 'Coco — La Coniglietta Bianca!',
    dot1: '#F472B6', dot2: '#FFFFFF', bgGradient: ['#FCE7F3', '#F8FAFC'], cardTint: '#FDF2F8',
    colorsLabel: 'BIANCO & ROSA', colorsShort: 'Bianco e Rosa',
    desc: 'Coco è la cugina più grande di Bing! È una coniglietta bianca dolcissima che ama il rosa, i giochi da grandi e badare al fratellino Charlie!',
    speech: 'Ciao! Sono Coco! Mi piace fare finta di essere una principessa con il mio vestitino rosa!',
    gadgets: ['🎀 Vestito Rosa', '👑 Giochi da Grandi', '🐰 Cugina di Bing'],
    tapHint: '🎀 Tocca Coco per un girotondo rosa!', actionIcon: '🎀', actionLabel: 'Girotondo!',
    sparkle1: '🎀', sparkle2: '💕', sfxNotes: [659.25, 783.99, 987.77],
    missionPrompt: 'Chi è la coniglietta BIANCA con il vestito ROSA, cugina grande di Bing?',
    missionSpeech: 'Parco di Bing! Trova la coniglietta Coco!'
  },
  charlie: {
    id: 'charlie', show: 'bing', svgType: 'bing', headColor: '#F8FAFC', eyeColor: '#2563EB', role: 'eroe', tagLabel: 'Piccolo Fratellino',
    emoji: '🍼', shortName: 'Charlie', title: 'Charlie — Il Piccolo Coniglietto!',
    dot1: '#38BDF8', dot2: '#FDE047', bgGradient: ['#E0F2FE', '#FEF9C3'], cardTint: '#F0F9FF',
    colorsLabel: 'AZZURRO & BIANCO', colorsShort: 'Azzurro e Bianco',
    desc: 'Charlie è il piccolo fratellino di Coco e cuginetto di Bing! Ride sempre, gioca con i cubi colorati e fa tenerezza a tutti!',
    speech: 'Hihi! Sono il piccolo Charlie! Mi piace giocare con i cubetti colorati!',
    gadgets: ['🧸 Cubi Colorati', '😊 Risatine Dolci', '💙 Tutina Azzurra'],
    tapHint: '🍼 Tocca Charlie per una dolce risatina!', actionIcon: '😊', actionLabel: 'Hihihi!',
    sparkle1: '💙', sparkle2: '⭐', sfxNotes: [587.33, 659.25, 783.99],
    missionPrompt: 'Chi è il piccolo coniglietto BIANCO con la tutina AZZURRA fratellino di Coco?',
    missionSpeech: 'Parco di Bing! Trova il piccolo Charlie!'
  },
  // ==================== ONE PIECE (20 PERSONAGGI) ====================
  luffy: {
    id: 'luffy', show: 'onepiece', svgType: 'onepiece', hairColor: '#1E293B', role: 'eroe', tagLabel: 'Capitano Gomma',
    emoji: '👒', shortName: 'Luffy', title: 'Monkey D. Rufy (Luffy) — Re dei Pirati!',
    dot1: '#DC2626', dot2: '#FACC15', bgGradient: ['#FEF3C7', '#FCA5A5'], cardTint: '#FEF2F2',
    colorsLabel: 'ROSSO & GIALLO PAGLIA', colorsShort: 'Rosso e Giallo',
    desc: 'Rufy indossa sempre il suo amato Cappello di Paglia e può allungare braccia e gambe come gomma con il frutto Gom Gom!',
    speech: 'Gom Gom! Sono Monkey D. Rufy e diventerò il Re dei Pirati!',
    gadgets: ['👒 Cappello di Paglia', '👊 Pugno Gom Gom', '🍖 Carne Arrosto'],
    tapHint: '👒 Tocca Luffy per un super pugno elastico!', actionIcon: '👊', actionLabel: 'Gom Gom!',
    sparkle1: '👒', sparkle2: '⚡', sfxNotes: [523.25, 659.25, 783.99, 1046.5],
    missionPrompt: 'Chi è il capitano in ROSSO con il mitico CAPPELLO DI PAGLIA giallo?',
    missionSpeech: 'Thousand Sunny! Trova il capitano Rufy col cappello di paglia!'
  },
  zoro: {
    id: 'zoro', show: 'onepiece', svgType: 'onepiece', hairColor: '#16A34A', role: 'eroe', tagLabel: 'Spadaccino a 3 Spade',
    emoji: '⚔️', shortName: 'Zoro', title: 'Roronoa Zoro — Il Grande Spadaccino!',
    dot1: '#15803D', dot2: '#1E293B', bgGradient: ['#DCFCE7', '#86EFAC'], cardTint: '#F0FDF4',
    colorsLabel: 'VERDE & NERO', colorsShort: 'Verde e Nero',
    desc: 'Zoro ha i capelli verdi e combatte con ben tre spade per diventare lo spadaccino più forte del mondo, anche se perde sempre la strada!',
    speech: 'Sono Roronoa Zoro! Con le mie tre spade proteggo tutta la ciurma!',
    gadgets: ['⚔️ Tre Katane', '💚 Capelli Verdi', '🧭 Senso Orientamento Buffo'],
    tapHint: '⚔️ Tocca Zoro per un vortice di spade!', actionIcon: '⚔️', actionLabel: 'Tre Spade!',
    sparkle1: '⚔️', sparkle2: '💚', sfxNotes: [392.0, 493.88, 587.33],
    missionPrompt: 'Chi è lo spadaccino con i capelli VERDI che usa tre spade?',
    missionSpeech: 'Thousand Sunny! Trova Roronoa Zoro dai capelli verdi!'
  },
  nami: {
    id: 'nami', show: 'onepiece', svgType: 'onepiece', hairColor: '#F97316', role: 'eroe', tagLabel: 'Navigatrice della Ciurma',
    emoji: '🧭', shortName: 'Nami', title: 'Nami — La Navigatrice del Mare!',
    dot1: '#F97316', dot2: '#38BDF8', bgGradient: ['#FFEDD5', '#BAE6FD'], cardTint: '#FFF7ED',
    colorsLabel: 'ARANCIONE & AZZURRO', colorsShort: 'Arancione e Azzurro',
    desc: 'Nami disegna la mappa di tutto il mondo, guida la nave tra le onde e comanda nuvole e fulmini col suo bastone Clima-Tact!',
    speech: 'Ciao! Sono Nami, la navigatrice! Seguite la mia bussola verso il tesoro!',
    gadgets: ['🧭 Bussola Log Pose', '⛈️ Clima-Tact', '🍊 Mandarini'],
    tapHint: '🧭 Tocca Nami per creare una nuvoletta magica!', actionIcon: '⛈️', actionLabel: 'Clima-Tact!',
    sparkle1: '🍊', sparkle2: '⚡', sfxNotes: [587.33, 659.25, 880.0],
    missionPrompt: 'Chi è la navigatrice dai capelli ARANCIONI che disegna le mappe del mare?',
    missionSpeech: 'Thousand Sunny! Trova la navigatrice Nami!'
  },
  usopp: {
    id: 'usopp', show: 'onepiece', svgType: 'onepiece', hairColor: '#1E293B', role: 'eroe', tagLabel: 'Cecchino Inventore',
    emoji: '🎯', shortName: 'Usopp', title: 'Usopp — Il Grande Cecchino!',
    dot1: '#CA8A04', dot2: '#16A34A', bgGradient: ['#FEF9C3', '#BBF7D0'], cardTint: '#FEFCE8',
    colorsLabel: 'GIALLO & VERDE', colorsShort: 'Giallo e Verde',
    desc: 'Usopp ha una mira infallibile con la sua grande fionda Kabuto, inventa gadget incredibili e racconta storie divertentissime!',
    speech: 'Sono il coraggioso capitano Usopp! Con la mia fionda non sbaglio mai un colpo!',
    gadgets: ['🎯 Fionda Kabuto', '🌱 Semi Magici', '🥽 Occhialoni da Cecchino'],
    tapHint: '🎯 Tocca Usopp per un colpo perfetto!', actionIcon: '🎯', actionLabel: 'Centro!',
    sparkle1: '🎯', sparkle2: '⭐', sfxNotes: [440.0, 554.37, 659.25],
    missionPrompt: 'Chi è il simpatico cecchino inventore con gli occhialoni e la fionda?',
    missionSpeech: 'Thousand Sunny! Trova il cecchino Usopp!'
  },
  sanji: {
    id: 'sanji', show: 'onepiece', svgType: 'onepiece', hairColor: '#FACC15', role: 'eroe', tagLabel: 'Cuoco della Ciurma',
    emoji: '🍳', shortName: 'Sanji', title: 'Sanji — Il Super Cuoco!',
    dot1: '#1E293B', dot2: '#FACC15', bgGradient: ['#FEF08A', '#CBD5E1'], cardTint: '#FEFCE8',
    colorsLabel: 'NERO & BIONDO', colorsShort: 'Nero e Giallo',
    desc: 'Sanji prepara piatti deliziosi per tutta la ciurma e combatte solo con calci velocissimi infuocati per proteggere le sue mani da chef!',
    speech: 'Buon appetito! Sono Sanji, il cuoco della Thousand Sunny!',
    gadgets: ['🍳 Cucina Stellata', '🔥 Calcio Infuocato', '🤵 Giacca Elegante'],
    tapHint: '🍳 Tocca Sanji per un piatto speciale!', actionIcon: '🔥', actionLabel: 'Calcio Turbo!',
    sparkle1: '🍳', sparkle2: '🔥', sfxNotes: [493.88, 587.33, 739.99],
    missionPrompt: 'Chi è il cuoco BIONDO in giacca NERA che cucina per tutta la ciurma?',
    missionSpeech: 'Thousand Sunny! Trova il super cuoco Sanji!'
  },
  chopper: {
    id: 'chopper', show: 'onepiece', svgType: 'onepiece', hairColor: '#92400E', skinColor: '#D99B66', role: 'eroe', tagLabel: 'Dottore Renna',
    emoji: '🦌', shortName: 'Chopper', title: 'Tony Tony Chopper — Il Dottore Renna!',
    dot1: '#EC4899', dot2: '#38BDF8', bgGradient: ['#FCE7F3', '#BAE6FD'], cardTint: '#FDF2F8',
    colorsLabel: 'ROSA & AZZURRO', colorsShort: 'Rosa e Azzurro',
    desc: 'Chopper è una dolcissima renna dal nasino blu che ama lo zucchero filato e cura tutti gli amici con le sue medicine!',
    speech: 'Ciao! Sono Chopper, il dottore della ciurma! Vuoi un po’ di zucchero filato?',
    gadgets: ['🩺 Borsa da Dottore', '🍬 Zucchero Filato', '🎩 Cappello Rosa'],
    tapHint: '🦌 Tocca Chopper per una danza felice!', actionIcon: '🍬', actionLabel: 'Zucchero Filato!',
    sparkle1: '💖', sparkle2: '🩺', sfxNotes: [659.25, 783.99, 1046.5],
    missionPrompt: 'Chi è la tenera renna dottore col cappello ROSA e il nasino blu?',
    missionSpeech: 'Thousand Sunny! Trova il dottore Chopper!'
  },
  robin: {
    id: 'robin', show: 'onepiece', svgType: 'onepiece', hairColor: '#1E293B', role: 'eroe', tagLabel: 'Archeologa dei Fiori',
    emoji: '🌸', shortName: 'Robin', title: 'Nico Robin — L’Archeologa dei Fiori!',
    dot1: '#7C3AED', dot2: '#F472B6', bgGradient: ['#EDE9FE', '#FBCFE8'], cardTint: '#F5F3FF',
    colorsLabel: 'VIOLA & ROSA', colorsShort: 'Viola e Rosa',
    desc: 'Nico Robin legge antiche pietre misteriose e fa sbocciare petali di fiori ovunque grazie al suo frutto Fior Fior!',
    speech: 'Ciao! Sono Nico Robin. Scopriamo insieme i segreti della storia!',
    gadgets: ['📚 Libri Antichi', '🌸 Petali Magici', '🕶️ Occhiali da Sole'],
    tapHint: '🌸 Tocca Robin per far sbocciare i fiori!', actionIcon: '🌸', actionLabel: 'Fior Fior!',
    sparkle1: '🌸', sparkle2: '✨', sfxNotes: [523.25, 622.25, 783.99],
    missionPrompt: 'Chi è l’archeologa in VIOLA che fa sbocciare petali di fiori?',
    missionSpeech: 'Thousand Sunny! Trova l’archeologa Nico Robin!'
  },
  franky: {
    id: 'franky', show: 'onepiece', svgType: 'onepiece', hairColor: '#06B6D4', role: 'eroe', tagLabel: 'Carpentiere Cyborg',
    emoji: '🤖', shortName: 'Franky', title: 'Franky — Il Super Carpentiere!',
    dot1: '#06B6D4', dot2: '#EF4444', bgGradient: ['#CFFAFE', '#FECACA'], cardTint: '#ECFEFF',
    colorsLabel: 'CELESTE & ROSSO', colorsShort: 'Celeste e Rosso',
    desc: 'Franky ha costruito la nave Thousand Sunny! Va a cola, fa pose buffissime e urla sempre SUPER!',
    speech: 'SUUUPER! Sono Franky, il carpentiere che ha costruito la Thousand Sunny!',
    gadgets: ['🔨 Martello Super', '🥤 Energia a Cola', '⭐ Stelle sulle Braccia'],
    tapHint: '🤖 Tocca Franky per una posa SUPER!', actionIcon: '⭐', actionLabel: 'SUUUPER!',
    sparkle1: '⭐', sparkle2: '🤖', sfxNotes: [349.23, 440.0, 523.25, 698.46],
    missionPrompt: 'Chi è il carpentiere cyborg dai capelli CELESTI che grida sempre SUPER?',
    missionSpeech: 'Thousand Sunny! Trova il super carpentiere Franky!'
  },
  brook: {
    id: 'brook', show: 'onepiece', svgType: 'onepiece', hairColor: '#1E293B', skinColor: '#F8FAFC', role: 'eroe', tagLabel: 'Musicista Scheletro',
    emoji: '🎻', shortName: 'Brook', title: 'Brook — Il Musicista Allegro!',
    dot1: '#1E293B', dot2: '#F59E0B', bgGradient: ['#F1F5F9', '#FDE68A'], cardTint: '#F8FAFC',
    colorsLabel: 'BIANCO, NERO & ORO', colorsShort: 'Bianco e Nero',
    desc: 'Brook è uno scheletro gentilissimo con una chioma afro e un violino! Ride sempre “Yohohoho!” e suona canzoni allegre!',
    speech: 'Yohohoho! Sono Brook, il musicista della ciurma! Suoniamo una canzone!',
    gadgets: ['🎻 Violino Magico', '🎩 Cilindro Elegante', '🎵 Note Musicali'],
    tapHint: '🎻 Tocca Brook per una melodia allegra!', actionIcon: '🎵', actionLabel: 'Yohohoho!',
    sparkle1: '🎵', sparkle2: '🎻', sfxNotes: [523.25, 659.25, 783.99, 659.25],
    missionPrompt: 'Chi è il simpatico musicista scheletro che suona il violino e ride Yohohoho?',
    missionSpeech: 'Thousand Sunny! Trova il musicista Brook!'
  },
  jinbe: {
    id: 'jinbe', show: 'onepiece', svgType: 'onepiece', hairColor: '#1E293B', skinColor: '#38BDF8', role: 'eroe', tagLabel: 'Timoniere del Mare',
    emoji: '🦈', shortName: 'Jinbe', title: 'Jinbe — Il Saggio Timoniere!',
    dot1: '#0284C7', dot2: '#F59E0B', bgGradient: ['#BAE6FD', '#FEF3C7'], cardTint: '#F0F9FF',
    colorsLabel: 'BLU OCEANO & ORO', colorsShort: 'Blu e Oro',
    desc: 'Jinbe è un uomo-pesce saggio e fortissimo che guida il timone della nave anche tra le onde più alte!',
    speech: 'Sono Jinbe, il timoniere! Con il karate degli uomini-pesce domiamo ogni onda!',
    gadgets: ['☸️ Timone della Nave', '🌊 Onda d’Acqua', '🥋 Karate Marino'],
    tapHint: '🦈 Tocca Jinbe per cavalcare le onde!', actionIcon: '🌊', actionLabel: 'Onda Blu!',
    sparkle1: '🌊', sparkle2: '⚓', sfxNotes: [293.66, 369.99, 440.0],
    missionPrompt: 'Chi è il saggio timoniere BLU esperto di karate marino?',
    missionSpeech: 'Thousand Sunny! Trova il timoniere Jinbe!'
  },
  shanks: {
    id: 'shanks', show: 'onepiece', svgType: 'onepiece', hairColor: '#DC2626', role: 'eroe', tagLabel: 'Imperatore Rosso',
    emoji: '🚩', shortName: 'Shanks', title: 'Shanks il Rosso — Il Mentore di Rufy!',
    dot1: '#B91C1C', dot2: '#1E293B', bgGradient: ['#FEE2E2', '#CBD5E1'], cardTint: '#FEF2F2',
    colorsLabel: 'ROSSO & NERO', colorsShort: 'Rosso e Nero',
    desc: 'Shanks il Rosso è un pirata leggendario e generoso: è stato proprio lui a regalare il famoso Cappello di Paglia a Rufy!',
    speech: 'Ciao piccolo pirata! Sono Shanks il Rosso: proteggi sempre i tuoi amici!',
    gadgets: ['🗡️ Spada Gryphon', '🧥 Mantello Nero', '👒 Promessa del Cappello'],
    tapHint: '🚩 Tocca Shanks per un grande brindisi!', actionIcon: '🚩', actionLabel: 'Avanti Ciurma!',
    sparkle1: '🔥', sparkle2: '⭐', sfxNotes: [392.0, 493.88, 659.25],
    missionPrompt: 'Chi è il pirata dai capelli ROSSI che ha regalato il cappello di paglia a Rufy?',
    missionSpeech: 'Thousand Sunny! Trova Shanks il Rosso!'
  },
  ace: {
    id: 'ace', show: 'onepiece', svgType: 'onepiece', hairColor: '#1E293B', role: 'eroe', tagLabel: 'Pugno di Fuoco',
    emoji: '🔥', shortName: 'Ace', title: 'Portgas D. Ace — Pugno di Fuoco!',
    dot1: '#EA580C', dot2: '#FACC15', bgGradient: ['#FFEDD5', '#FDE047'], cardTint: '#FFF7ED',
    colorsLabel: 'ARANCIONE & FUOCO', colorsShort: 'Arancione e Giallo',
    desc: 'Ace è il fratello maggiore di Rufy! Porta un cappello arancione con due faccine e controlla le fiamme del frutto Foco Foco!',
    speech: 'Pugno di Fuoco! Sono Ace, il fratello maggiore di Rufy!',
    gadgets: ['🔥 Fiamme Foco Foco', '🤠 Cappello Arancione', '📿 Collana Rossa'],
    tapHint: '🔥 Tocca Ace per accendere una fiamma luminosa!', actionIcon: '🔥', actionLabel: 'Pugno di Fuoco!',
    sparkle1: '🔥', sparkle2: '✨', sfxNotes: [440.0, 554.37, 739.99],
    missionPrompt: 'Chi è il fratello di Rufy col cappello ARANCIONE che controlla il fuoco?',
    missionSpeech: 'Thousand Sunny! Trova Portgas D. Ace!'
  },
  sabo: {
    id: 'sabo', show: 'onepiece', svgType: 'onepiece', hairColor: '#FACC15', role: 'eroe', tagLabel: 'Fratello Coraggioso',
    emoji: '🎩', shortName: 'Sabo', title: 'Sabo — Il Fratello dal Cilindro!',
    dot1: '#1D4ED8', dot2: '#F97316', bgGradient: ['#DBEAFE', '#FFEDD5'], cardTint: '#EFF6FF',
    colorsLabel: 'BLU & ARANCIONE', colorsShort: 'Blu e Arancione',
    desc: 'Sabo è il fratello biondo di Rufy e Ace! Indossa un elegante cilindro con occhialoni azzurri e aiuta sempre chi è in difficoltà!',
    speech: 'Ciao! Sono Sabo! Con il mio cilindro e la mia fiamma proteggo i miei fratelli!',
    gadgets: ['🎩 Cilindro con Occhialoni', '🔥 Fiamma del Drago', '💙 Giacca Blu'],
    tapHint: '🎩 Tocca Sabo per un saluto da eroe!', actionIcon: '🎩', actionLabel: 'Artiglio del Drago!',
    sparkle1: '🔥', sparkle2: '💙', sfxNotes: [493.88, 659.25, 783.99],
    missionPrompt: 'Chi è il fratello biondo di Rufy in giacca BLU con il cilindro e gli occhialoni?',
    missionSpeech: 'Thousand Sunny! Trova il coraggioso Sabo!'
  },
  law: {
    id: 'law', show: 'onepiece', svgType: 'onepiece', hairColor: '#1E293B', role: 'eroe', tagLabel: 'Chirurgo della Morte',
    emoji: '💛', shortName: 'Law', title: 'Trafalgar Law — Il Capitano Stratega!',
    dot1: '#FACC15', dot2: '#1E293B', bgGradient: ['#FEF9C3', '#CBD5E1'], cardTint: '#FEFCE8',
    colorsLabel: 'GIALLO, BIANCO & NERO', colorsShort: 'Giallo e Nero',
    desc: 'Trafalgar Law è un dottore e capitano geniale col cappello bianco a macchie nere! Crea una bolla magica chiamata ROOM!',
    speech: 'ROOM! Sono Trafalgar Law, alleato della ciurma di Rufy!',
    gadgets: ['🫧 Bolla Magica ROOM', '🎩 Cappello a Macchie', '🚢 Sottomarino Giallo'],
    tapHint: '💛 Tocca Law per aprire la bolla ROOM!', actionIcon: '🫧', actionLabel: 'ROOM!',
    sparkle1: '🫧', sparkle2: '💛', sfxNotes: [392.0, 523.25, 659.25],
    missionPrompt: 'Chi è il capitano dottore in GIALLO e NERO col cappello bianco a macchie?',
    missionSpeech: 'Thousand Sunny! Trova Trafalgar Law!'
  },
  vivi: {
    id: 'vivi', show: 'onepiece', svgType: 'onepiece', hairColor: '#38BDF8', role: 'eroe', tagLabel: 'Principessa di Alabasta',
    emoji: '👑', shortName: 'Bibi (Vivi)', title: 'Principessa Bibi — Amica per Sempre!',
    dot1: '#0284C7', dot2: '#FACC15', bgGradient: ['#E0F2FE', '#FEF08A'], cardTint: '#F0F9FF',
    colorsLabel: 'AZZURRO & ORO', colorsShort: 'Azzurro e Oro',
    desc: 'La Principessa Bibi ha lunghi capelli azzurri, un papero velocissimo chiamato Karl e una grande amicizia con tutta la ciurma!',
    speech: 'Ciao! Sono la Principessa Bibi! Il segno dell’amicizia ci unisce per sempre!',
    gadgets: ['👑 Regno di Alabasta', '🦆 Papero Karl', '💙 Capelli Azzurri'],
    tapHint: '👑 Tocca Bibi per il saluto dell’amicizia!', actionIcon: '🤝', actionLabel: 'Amici per Sempre!',
    sparkle1: '👑', sparkle2: '💙', sfxNotes: [587.33, 739.99, 880.0],
    missionPrompt: 'Chi è la principessa dai capelli AZZURRI amica della ciurma?',
    missionSpeech: 'Thousand Sunny! Trova la Principessa Bibi!'
  },
  yamato: {
    id: 'yamato', show: 'onepiece', svgType: 'onepiece', hairColor: '#F8FAFC', role: 'eroe', tagLabel: 'Guardiano di Wano',
    emoji: '🐺', shortName: 'Yamato', title: 'Yamato — Lo Spirito Libero di Wano!',
    dot1: '#DC2626', dot2: '#14B8A6', bgGradient: ['#F8FAFC', '#99F6E4'], cardTint: '#F0FDFA',
    colorsLabel: 'BIANCO, ROSSO & TURCHESE', colorsShort: 'Bianco e Rosso',
    desc: 'Yamato sogna di viaggiare per tutti i mari del mondo! Ha lunghi capelli bianchi con punte turchesi e un grande cuore coraggioso!',
    speech: 'Ciao! Sono Yamato! Voglio salpare per il mare e vivere mille avventure!',
    gadgets: ['❄️ Potere del Lupo', '🎀 Corda Viola', '📖 Diario di Avventure'],
    tapHint: '🐺 Tocca Yamato per un ruggito coraggioso!', actionIcon: '❄️', actionLabel: 'Avventura!',
    sparkle1: '❄️', sparkle2: '✨', sfxNotes: [440.0, 587.33, 783.99],
    missionPrompt: 'Chi è il guerriero coraggioso di Wano con i capelli BIANCHI e TURCHESI?',
    missionSpeech: 'Thousand Sunny! Trova Yamato!'
  },
  boa: {
    id: 'boa', show: 'onepiece', svgType: 'onepiece', hairColor: '#1E293B', role: 'eroe', tagLabel: 'Imperatrice Pirata',
    emoji: '💖', shortName: 'Boa Hancock', title: 'Boa Hancock — L’Imperatrice Pirata!',
    dot1: '#E11D48', dot2: '#FACC15', bgGradient: ['#FFE4E6', '#FEF08A'], cardTint: '#FFF1F2',
    colorsLabel: 'ROSSO & ORO', colorsShort: 'Rosso e Oro',
    desc: 'Boa Hancock è la regina dell’isola delle Amazzoni e grande amica di Rufy! Ha sempre con sé il suo serpente Salome!',
    speech: 'Ciao! Sono Boa Hancock, l’Imperatrice Pirata!',
    gadgets: ['💖 Cuore Magico', '🐍 Serpente Salome', '👑 Corona d’Oro'],
    tapHint: '💖 Tocca Boa Hancock per un raggio di cuoricini!', actionIcon: '💖', actionLabel: 'Mero Mero!',
    sparkle1: '💖', sparkle2: '✨', sfxNotes: [587.33, 698.46, 880.0],
    missionPrompt: 'Chi è l’Imperatrice Pirata in ROSSO e ORO che lancia cuoricini magici?',
    missionSpeech: 'Thousand Sunny! Trova Boa Hancock!'
  },
  buggy: {
    id: 'buggy', show: 'onepiece', svgType: 'onepiece', hairColor: '#2563EB', role: 'birbante', tagLabel: 'Pirata Clown Buffo',
    emoji: '🤡', shortName: 'Bagy (Buggy)', title: 'Bagy il Clown — Il Pirata Scomponibile!',
    dot1: '#EF4444', dot2: '#2563EB', bgGradient: ['#FEE2E2', '#BFDBFE'], cardTint: '#FEF2F2',
    colorsLabel: 'ROSSO & BLU CLOWN', colorsShort: 'Rosso e Blu',
    desc: 'Bagy ha il naso rosso da clown, i capelli blu e può separare le mani e i piedi che volano in aria facendo scherzi buffissimi!',
    speech: 'Ahahaha! Sono il grande Capitan Bagy il Clown! Non guardare il mio naso rosso!',
    gadgets: ['🤡 Naso Rosso Buffo', '✋ Mani Volanti', '🎪 Circo Pirata'],
    tapHint: '🤡 Tocca Bagy per uno scherzo da clown!', actionIcon: '🤡', actionLabel: 'Puzzle Puzzle!',
    sparkle1: '🤡', sparkle2: '⭐', sfxNotes: [392.0, 440.0, 349.23],
    missionPrompt: 'Chi è il pirata clown buffo con il naso ROSSO e i capelli BLU?',
    missionSpeech: 'Thousand Sunny! Trova Bagy il Clown!'
  },
  barbanera: {
    id: 'barbanera', show: 'onepiece', svgType: 'onepiece', hairColor: '#1E293B', role: 'birbante', tagLabel: 'Pirata Rivale',
    emoji: '🏴‍☠️', shortName: 'Barbanera', title: 'Barbanera — Il Pirata della Risata!',
    dot1: '#1E293B', dot2: '#DC2626', bgGradient: ['#CBD5E1', '#FCA5A5'], cardTint: '#F8FAFC',
    colorsLabel: 'NERO & ROSSO', colorsShort: 'Nero e Rosso',
    desc: 'Barbanera è un famoso pirata rivale con una lunga barba nera che ride sempre “Zehahaha!” e adora la torta di ciliegie!',
    speech: 'Zehahaha! Sono Barbanera! I sogni delle persone non finiscono mai!',
    gadgets: ['🥧 Torta di Ciliegie', '🏴‍☠️ Bandiera Pirata', '🌑 Vortice Misterioso'],
    tapHint: '🏴‍☠️ Tocca Barbanera per la sua risata buffa!', actionIcon: '🏴‍☠️', actionLabel: 'Zehahaha!',
    sparkle1: '🏴‍☠️', sparkle2: '⚡', sfxNotes: [261.63, 293.66, 329.63],
    missionPrompt: 'Chi è il pirata rivale con la grande barba NERA che ride Zehahaha?',
    missionSpeech: 'Thousand Sunny! Trova il pirata Barbanera!'
  },
  kaido: {
    id: 'kaido', show: 'onepiece', svgType: 'onepiece', hairColor: '#1E293B', role: 'birbante', tagLabel: 'Drago Gigante',
    emoji: '🐲', shortName: 'Kaido', title: 'Kaido — Il Grande Drago Azzurro!',
    dot1: '#7C3AED', dot2: '#06B6D4', bgGradient: ['#EDE9FE', '#A5F3FC'], cardTint: '#F5F3FF',
    colorsLabel: 'VIOLA & DRAGO AZZURRO', colorsShort: 'Viola e Azzurro',
    desc: 'Kaido è un gigantesco pirata con grandi corna che può trasformarsi in un enorme drago azzurro che vola tra le nuvole!',
    speech: 'Worororo! Sono Kaido e posso trasformarmi in un drago gigante tra le nuvole!',
    gadgets: ['🐲 Trasformazione Drago', '☁️ Nuvole di Fuoco', '⚡ Tuono'],
    tapHint: '🐲 Tocca Kaido per un ruggito da drago!', actionIcon: '🐲', actionLabel: 'Drago Volante!',
    sparkle1: '🐲', sparkle2: '⚡', sfxNotes: [220.0, 261.63, 329.63],
    missionPrompt: 'Chi è il pirata gigante VIOLA che si trasforma in un drago azzurro?',
    missionSpeech: 'Thousand Sunny! Trova il drago Kaido!'
  },

  // ==================== DRAGON BALL (12 PERSONAGGI) ====================
  goku: {
    id: 'goku', show: 'dragonball', svgType: 'dragonball', hairColor: '#1E293B', role: 'eroe', tagLabel: 'Eroe Super Saiyan',
    emoji: '🟠', shortName: 'Goku', title: 'Son Goku — L’Eroe della Kamehameha!',
    dot1: '#EA580C', dot2: '#2563EB', bgGradient: ['#FFEDD5', '#BFDBFE'], cardTint: '#FFF7ED',
    colorsLabel: 'ARANCIONE & BLU', colorsShort: 'Arancione e Blu',
    desc: 'Goku è allegro, golosissimo e ha un cuore d’oro! Vola sulla Nuvola Speedy e lancia la leggendaria onda Kamehameha!',
    speech: 'Ciao, sono Goku! Kamehameha! Cerchiamo insieme le sette Sfere del Drago!',
    gadgets: ['☁️ Nuvola Speedy', '💥 Onda Kamehameha', '🟠 Sfera a 4 Stelle'],
    tapHint: '🟠 Tocca Goku per lanciare la Kamehameha!', actionIcon: '💥', actionLabel: 'Kamehameha!',
    sparkle1: '⚡', sparkle2: '🟠', sfxNotes: [523.25, 659.25, 783.99, 1046.5],
    missionPrompt: 'Chi è l’eroe con la tuta ARANCIONE e BLU che vola sulla Nuvola Speedy?',
    missionSpeech: 'Sfere del Drago! Trova Son Goku!'
  },
  vegeta: {
    id: 'vegeta', show: 'dragonball', svgType: 'dragonball', hairColor: '#1E293B', role: 'eroe', tagLabel: 'Principe dei Saiyan',
    emoji: '⚡', shortName: 'Vegeta', title: 'Vegeta — Il Principe dei Saiyan!',
    dot1: '#1D4ED8', dot2: '#FACC15', bgGradient: ['#DBEAFE', '#FEF08A'], cardTint: '#EFF6FF',
    colorsLabel: 'BLU, BIANCO & ORO', colorsShort: 'Blu e Giallo',
    desc: 'Vegeta è il fiero Principe dei Saiyan! Si allena ogni giorno per superare Goku e protegge sempre la sua famiglia!',
    speech: 'Sono Vegeta, il Principe dei Saiyan! Guarda la potenza del mio Final Flash!',
    gadgets: ['⚡ Final Flash', '🛡️ Armatura Saiyan', '✨ Aura Super Saiyan'],
    tapHint: '⚡ Tocca Vegeta per caricare l’aura dorata!', actionIcon: '⚡', actionLabel: 'Final Flash!',
    sparkle1: '⚡', sparkle2: '💙', sfxNotes: [392.0, 493.88, 659.25, 783.99],
    missionPrompt: 'Chi è il Principe dei Saiyan con la tuta BLU e l’armatura bianca?',
    missionSpeech: 'Sfere del Drago! Trova il Principe Vegeta!'
  },
  gohan: {
    id: 'gohan', show: 'dragonball', svgType: 'dragonball', hairColor: '#1E293B', role: 'eroe', tagLabel: 'Studioso & Guerriero',
    emoji: '📚', shortName: 'Gohan', title: 'Son Gohan — Il Figlio di Goku!',
    dot1: '#7C3AED', dot2: '#EF4444', bgGradient: ['#EDE9FE', '#FECACA'], cardTint: '#F5F3FF',
    colorsLabel: 'VIOLA & ROSSO', colorsShort: 'Viola e Rosso',
    desc: 'Gohan è il figlio gentile di Goku: ama studiare i libri ma quando serve sa trasformarsi in un guerriero potentissimo!',
    speech: 'Ciao! Sono Gohan! Amo studiare e difendere tutti gli amici della Terra!',
    gadgets: ['📚 Libri di Scienza', '💥 Masenko', '🦸 Great Saiyaman'],
    tapHint: '📚 Tocca Gohan per scatenare il Masenko!', actionIcon: '✨', actionLabel: 'Masenko!',
    sparkle1: '✨', sparkle2: '💜', sfxNotes: [493.88, 587.33, 783.99],
    missionPrompt: 'Chi è il figlio di Goku vestito di VIOLA che ama i libri e le arti marziali?',
    missionSpeech: 'Sfere del Drago! Trova Son Gohan!'
  },
  piccolo: {
    id: 'piccolo', show: 'dragonball', svgType: 'dragonball', skinColor: '#4ADE80', bald: true, role: 'eroe', tagLabel: 'Maestro Namecciano',
    emoji: '🟢', shortName: 'Piccolo', title: 'Piccolo (Junior) — Il Saggio Maestro!',
    dot1: '#16A34A', dot2: '#7C3AED', bgGradient: ['#DCFCE7', '#DDD6FE'], cardTint: '#F0FDF4',
    colorsLabel: 'VERDE, BIANCO & VIOLA', colorsShort: 'Verde e Viola',
    desc: 'Piccolo viene dal pianeta Namecc, ha la pelle verde, un mantello bianco e ha allenato Gohan con grande saggezza!',
    speech: 'Sono Piccolo! Concentrazione e calma rendono ogni guerriero imbattibile!',
    gadgets: ['🧣 Mantello Bianco', '🧘 Meditazione', '✨ Raggio Speciale'],
    tapHint: '🟢 Tocca Piccolo per caricare l’energia!', actionIcon: '⚡', actionLabel: 'Energia Verde!',
    sparkle1: '💚', sparkle2: '⚡', sfxNotes: [329.63, 440.0, 523.25],
    missionPrompt: 'Chi è il saggio maestro VERDE di Namecc con il mantello bianco e la tuta VIOLA?',
    missionSpeech: 'Sfere del Drago! Trova Piccolo!'
  },
  crilin: {
    id: 'crilin', show: 'dragonball', svgType: 'dragonball', bald: true, role: 'eroe', tagLabel: 'Migliore Amico di Goku',
    emoji: '☀️', shortName: 'Crilin', title: 'Crilin — Il Migliore Amico di Goku!',
    dot1: '#F97316', dot2: '#FACC15', bgGradient: ['#FFEDD5', '#FEF08A'], cardTint: '#FFF7ED',
    colorsLabel: 'ARANCIONE & GIALLO', colorsShort: 'Arancione e Giallo',
    desc: 'Crilin è il migliore amico di Goku fin da quando erano bambini! È coraggiosissimo e crea il luminoso Disco Tagliente!',
    speech: 'Ciao! Sono Crilin! Insieme a Goku non abbiamo paura di nessuna avventura!',
    gadgets: ['☀️ Colpo del Sole', '💛 Disco Luminoso', '🥋 Tuta Arancione'],
    tapHint: '☀️ Tocca Crilin per un lampo di luce!', actionIcon: '☀️', actionLabel: 'Colpo del Sole!',
    sparkle1: '☀️', sparkle2: '✨', sfxNotes: [523.25, 587.33, 659.25],
    missionPrompt: 'Chi è il migliore amico di Goku in tuta ARANCIONE che lancia il Colpo del Sole?',
    missionSpeech: 'Sfere del Drago! Trova Crilin!'
  },
  bulma: {
    id: 'bulma', show: 'dragonball', svgType: 'princess', hairColor: '#06B6D4', noCrown: true, role: 'eroe', tagLabel: 'Scienziata Geniale',
    emoji: '📡', shortName: 'Bulma', title: 'Bulma — La Geniale Inventrice!',
    dot1: '#06B6D4', dot2: '#EC4899', bgGradient: ['#CFFAFE', '#FCE7F3'], cardTint: '#ECFEFF',
    colorsLabel: 'TURCHESE & ROSA', colorsShort: 'Turchese e Rosa',
    desc: 'Bulma ha inventato il Radar Cercasfere e le Capsule Hoi-Poi che contengono auto, aerei e persino casette intere!',
    speech: 'Ciao! Sono Bulma! Con il mio Radar troviamo subito tutte le Sfere del Drago!',
    gadgets: ['📡 Radar Cercasfere', '💊 Capsule Hoi-Poi', '🔧 Genio Capsule Corp'],
    tapHint: '📡 Tocca Bulma per accendere il Radar!', actionIcon: '📡', actionLabel: 'Bip Bip Radar!',
    sparkle1: '📡', sparkle2: '✨', sfxNotes: [659.25, 783.99, 880.0],
    missionPrompt: 'Chi è la geniale inventrice dai capelli TURCHESI che ha creato il Radar Cercasfere?',
    missionSpeech: 'Sfere del Drago! Trova la scienziata Bulma!'
  },
  trunks: {
    id: 'trunks', show: 'dragonball', svgType: 'dragonball', hairColor: '#A855F7', role: 'eroe', tagLabel: 'Viaggiatore del Tempo',
    emoji: '🗡️', shortName: 'Trunks', title: 'Trunks — Il Ragazzo dal Futuro!',
    dot1: '#6366F1', dot2: '#A855F7', bgGradient: ['#E0E7FF', '#F3E8FF'], cardTint: '#EEF2FF',
    colorsLabel: 'BLU & VIOLA LILLA', colorsShort: 'Blu e Viola',
    desc: 'Trunks è il figlio di Vegeta e Bulma! Ha i capelli lilla, una spada leggendaria e sa viaggiare nella macchina del tempo!',
    speech: 'Ciao! Sono Trunks! Con la mia spada e la macchina del tempo difendo il futuro!',
    gadgets: ['🗡️ Spada del Futuro', '⏱️ Macchina del Tempo', '💜 Capelli Lilla'],
    tapHint: '🗡️ Tocca Trunks per un lampo del futuro!', actionIcon: '🗡️', actionLabel: 'Super Trunks!',
    sparkle1: '⚡', sparkle2: '💜', sfxNotes: [523.25, 659.25, 880.0],
    missionPrompt: 'Chi è il guerriero dai capelli LILLA con la spada e la macchina del tempo?',
    missionSpeech: 'Sfere del Drago! Trova Trunks!'
  },
  goten: {
    id: 'goten', show: 'dragonball', svgType: 'dragonball', hairColor: '#1E293B', role: 'eroe', tagLabel: 'Piccolo Super Saiyan',
    emoji: '🌟', shortName: 'Goten', title: 'Son Goten — Il Piccolo Saiyan!',
    dot1: '#EA580C', dot2: '#FACC15', bgGradient: ['#FFEDD5', '#FEF08A'], cardTint: '#FFF7ED',
    colorsLabel: 'ARANCIONE & ORO', colorsShort: 'Arancione e Oro',
    desc: 'Goten è il fratellino di Gohan e migliore amico di Trunks! È identico a papà Goku da piccolo e fa la divertentissima danza della Fusione!',
    speech: 'Ciao! Sono Goten! Facciamo insieme la danza della Fusione con Trunks!',
    gadgets: ['🕺 Danza Fusione', '🌟 Energia Super', '🟠 Mini Tuta'],
    tapHint: '🌟 Tocca Goten per una capriola volante!', actionIcon: '🌟', actionLabel: 'Fu-sio-ne!',
    sparkle1: '🌟', sparkle2: '⚡', sfxNotes: [587.33, 739.99, 987.77],
    missionPrompt: 'Chi è il piccolo figlio di Goku che fa la danza della Fusione con Trunks?',
    missionSpeech: 'Sfere del Drago! Trova il piccolo Goten!'
  },
  muten: {
    id: 'muten', show: 'dragonball', svgType: 'dragonball', bald: true, role: 'eroe', tagLabel: 'Genio delle Tartarughe',
    emoji: '🐢', shortName: 'Maestro Muten', title: 'Maestro Muten — Il Genio delle Tartarughe!',
    dot1: '#EF4444', dot2: '#16A34A', bgGradient: ['#FEE2E2', '#BBF7D0'], cardTint: '#FEF2F2',
    colorsLabel: 'ROSSO & VERDE TARTARUGA', colorsShort: 'Rosso e Verde',
    desc: 'Il Maestro Muten vive sulla Kame House in mezzo al mare, porta un guscio di tartaruga sulla schiena e ha insegnato la Kamehameha a Goku!',
    speech: 'Hohoho! Sono il Maestro Muten! Allenati bene, mangia bene e riposa bene!',
    gadgets: ['🐢 Guscio di Tartaruga', '🕶️ Occhiali da Sole', '🏝️ Isola Kame House'],
    tapHint: '🐢 Tocca il Maestro Muten per un consiglio saggio!', actionIcon: '🐢', actionLabel: 'Kame House!',
    sparkle1: '🐢', sparkle2: '☀️', sfxNotes: [349.23, 440.0, 523.25],
    missionPrompt: 'Chi è il simpatico maestro con gli occhiali da sole e il guscio di TARTARUGA?',
    missionSpeech: 'Sfere del Drago! Trova il Maestro Muten!'
  },
  freezer: {
    id: 'freezer', show: 'dragonball', svgType: 'dragonball', skinColor: '#F8FAFC', bald: true, role: 'birbante', tagLabel: 'Rivale Spaziale',
    emoji: '👾', shortName: 'Freezer', title: 'Freezer — L’Imperatore Galattico!',
    dot1: '#9333EA', dot2: '#F8FAFC', bgGradient: ['#F3E8FF', '#E2E8F0'], cardTint: '#FAF5FF',
    colorsLabel: 'BIANCO & VIOLA', colorsShort: 'Bianco e Viola',
    desc: 'Freezer viaggia nello spazio sulla sua navicella fluttuante e può persino diventare tutto dorato nella forma Golden Freezer!',
    speech: 'Ohohoho! Sono Freezer! Nessuno nell’universo è veloce quanto la mia navicella!',
    gadgets: ['🛸 Navicella Fluttuante', '💜 Raggio Viola', '✨ Forma Dorata'],
    tapHint: '👾 Tocca Freezer per un bagliore spaziale!', actionIcon: '💜', actionLabel: 'Ohohoho!',
    sparkle1: '💜', sparkle2: '✨', sfxNotes: [311.13, 392.0, 466.16],
    missionPrompt: 'Chi è il famoso rivale spaziale BIANCO e VIOLA che vola sulla navicella?',
    missionSpeech: 'Sfere del Drago! Trova Freezer!'
  },
  majinbu: {
    id: 'majinbu', show: 'dragonball', svgType: 'dragonball', skinColor: '#F472B6', bald: true, role: 'birbante', tagLabel: 'Golosone di Dolci',
    emoji: '🍬', shortName: 'Majin Bu', title: 'Majin Bu — Il Buffo Amante dei Dolci!',
    dot1: '#EC4899', dot2: '#FACC15', bgGradient: ['#FCE7F3', '#FEF08A'], cardTint: '#FDF2F8',
    colorsLabel: 'ROSA & GIALLO', colorsShort: 'Rosa e Giallo',
    desc: 'Majin Bu è tutto rosa e gommoso, adora i cioccolatini e i budini e diventa un grande amico del simpatico Mr. Satan!',
    speech: 'Bu ha fame! Dammi cioccolatini e budini buonissimi!',
    gadgets: ['🍫 Cioccolatini', '🍮 Budini Giganti', '💖 Mantello Viola'],
    tapHint: '🍬 Tocca Majin Bu per trasformare tutto in caramelle!', actionIcon: '🍬', actionLabel: 'Dolcetti!',
    sparkle1: '🍬', sparkle2: '💖', sfxNotes: [440.0, 523.25, 659.25],
    missionPrompt: 'Chi è il personaggio tutto ROSA e gommoso che adora cioccolatini e budini?',
    missionSpeech: 'Sfere del Drago! Trova Majin Bu!'
  },
  beerus: {
    id: 'beerus', show: 'dragonball', svgType: 'dragonball', skinColor: '#A855F7', bald: true, role: 'eroe', tagLabel: 'Gatto Cosmico Goloso',
    emoji: '🐱', shortName: 'Beerus', title: 'Beerus — Il Gatto Cosmico!',
    dot1: '#7C3AED', dot2: '#38BDF8', bgGradient: ['#EDE9FE', '#BAE6FD'], cardTint: '#F5F3FF',
    colorsLabel: 'VIOLA & AZZURRO', colorsShort: 'Viola e Azzurro',
    desc: 'Beerus sembra un gatto viola con grandi orecchie a punta: adora fare lunghissimi pisolini e assaggiare i piatti più buoni della Terra!',
    speech: 'Miao cosmico! Sono Beerus! Avete preparato un budino speciale per me?',
    gadgets: ['🍮 Passione Budino', '😴 Super Pisolino', '✨ Aura Viola'],
    tapHint: '🐱 Tocca Beerus per risvegliarlo dal pisolino!', actionIcon: '✨', actionLabel: 'Pisolino Cosmico!',
    sparkle1: '💜', sparkle2: '⭐', sfxNotes: [369.99, 440.0, 554.37],
    missionPrompt: 'Chi è il gatto cosmico VIOLA che adora dormire e mangiare il budino?',
    missionSpeech: 'Sfere del Drago! Trova Beerus!'
  },

  // ==================== I SIMPSON (10 PERSONAGGI) ====================
  homer: {
    id: 'homer', show: 'simpson', svgType: 'simpson', role: 'eroe', tagLabel: 'Papà Goloso di Ciambelle',
    emoji: '🍩', shortName: 'Homer', title: 'Homer Simpson — Evviva le Ciambelle!',
    dot1: '#38BDF8', dot2: '#EC4899', bgGradient: ['#FEF9C3', '#BAE6FD'], cardTint: '#FEFCE8',
    colorsLabel: 'GIALLO, BIANCO & BLU', colorsShort: 'Giallo e Blu',
    desc: 'Homer è il simpatico papà dei Simpson! Adora le ciambelle rosa con gli zuccherini, il divano di casa e grida sempre “D’oh!”!',
    speech: 'Mmm... ciambelle! D’oh! Ciao, sono Homer Simpson!',
    gadgets: ['🍩 Ciambella Rosa', '🛋️ Divano di Casa', '😆 Mitico D’oh!'],
    tapHint: '🍩 Tocca Homer per una ciambella gigante!', actionIcon: '🍩', actionLabel: 'Mmm Ciambelle!',
    sparkle1: '🍩', sparkle2: '💛', sfxNotes: [392.0, 440.0, 523.25],
    missionPrompt: 'Chi è il papà GIALLO che adora le ciambelle rosa e dice sempre D’oh?',
    missionSpeech: 'Springfield! Trova papà Homer Simpson!'
  },
  marge: {
    id: 'marge', show: 'simpson', svgType: 'simpson', role: 'eroe', tagLabel: 'Mamma dai Capelli Blu',
    emoji: '💙', shortName: 'Marge', title: 'Marge Simpson — La Dolce Mamma!',
    dot1: '#2563EB', dot2: '#84CC16', bgGradient: ['#DBEAFE', '#ECFCCB'], cardTint: '#EFF6FF',
    colorsLabel: 'BLU & VERDE', colorsShort: 'Blu e Verde',
    desc: 'Marge ha una torre altissima di capelli blu ricci, una collana di perle rosse e si prende cura con tanto amore di tutta la famiglia!',
    speech: 'Mmmmm! Ciao tesori, sono Marge! Teniamo sempre uniti i nostri cari!',
    gadgets: ['💙 Capelli Blu Alti', '📿 Perle Rosse', '🥧 Torte fatte in casa'],
    tapHint: '💙 Tocca Marge per un abbraccio di mamma!', actionIcon: '💖', actionLabel: 'Bravissimi!',
    sparkle1: '💙', sparkle2: '✨', sfxNotes: [523.25, 659.25, 783.99],
    missionPrompt: 'Chi è la mamma con i capelli altissimi BLU e il vestito VERDE?',
    missionSpeech: 'Springfield! Trova mamma Marge Simpson!'
  },
  bart: {
    id: 'bart', show: 'simpson', svgType: 'simpson', role: 'eroe', tagLabel: 'Campione di Skateboard',
    emoji: '🛹', shortName: 'Bart', title: 'Bart Simpson — Il Re dello Skateboard!',
    dot1: '#F97316', dot2: '#2563EB', bgGradient: ['#FFEDD5', '#BFDBFE'], cardTint: '#FFF7ED',
    colorsLabel: 'ARANCIONE & BLU', colorsShort: 'Arancione e Blu',
    desc: 'Bart sfreccia per tutta Springfield sul suo skateboard verde, ha i capelli a punta e urla sempre “Ciucciati il calzino!”!',
    speech: 'Ehi amico! Sono Bart Simpson! Sfrecciamo insieme sullo skateboard!',
    gadgets: ['🛹 Skateboard Verde', '🎯 Fionda Buffa', '🖍️ Lavagna Scuola'],
    tapHint: '🛹 Tocca Bart per un salto sullo skateboard!', actionIcon: '🛹', actionLabel: 'Ay Caramba!',
    sparkle1: '🛹', sparkle2: '⚡', sfxNotes: [587.33, 659.25, 783.99],
    missionPrompt: 'Chi è il ragazzo con la maglietta ARANCIONE che sfreccia sullo skateboard?',
    missionSpeech: 'Springfield! Trova Bart Simpson!'
  },
  lisa: {
    id: 'lisa', show: 'simpson', svgType: 'simpson', role: 'eroe', tagLabel: 'Genietto del Sassofono',
    emoji: '🎷', shortName: 'Lisa', title: 'Lisa Simpson — Musica e Intelligenza!',
    dot1: '#EF4444', dot2: '#FACC15', bgGradient: ['#FEE2E2', '#FEF08A'], cardTint: '#FEF2F2',
    colorsLabel: 'ROSSO & GIALLO', colorsShort: 'Rosso e Giallo',
    desc: 'Lisa è bravissima a scuola, ama gli animali e suona melodie jazz dolcissime con il suo sassofono dorato!',
    speech: 'Ciao! Sono Lisa Simpson! Ascolta una nota del mio sassofono!',
    gadgets: ['🎷 Sassofono d’Oro', '📚 Libri di Studio', '🐴 Amore per i Pony'],
    tapHint: '🎷 Tocca Lisa per suonare il sassofono!', actionIcon: '🎷', actionLabel: 'Jazz Magico!',
    sparkle1: '🎷', sparkle2: '🎵', sfxNotes: [523.25, 622.25, 698.46, 783.99],
    missionPrompt: 'Chi è la bambina col vestito ROSSO che suona il sassofono dorato?',
    missionSpeech: 'Springfield! Trova Lisa Simpson!'
  },
  maggie: {
    id: 'maggie', show: 'simpson', svgType: 'simpson', role: 'eroe', tagLabel: 'Piccola col Ciuccio',
    emoji: '🍼', shortName: 'Maggie', title: 'Maggie Simpson — La Piccola di Casa!',
    dot1: '#38BDF8', dot2: '#FACC15', bgGradient: ['#E0F2FE', '#FEF08A'], cardTint: '#F0F9FF',
    colorsLabel: 'AZZURRO & GIALLO', colorsShort: 'Azzurro e Giallo',
    desc: 'Maggie è la sorellina più piccola dei Simpson: porta un fiocchetto azzurro in testa e fa sempre “ciuc ciuc” col suo ciuccio rosso!',
    speech: 'Ciuc ciuc! Sono la piccola Maggie!',
    gadgets: ['🎀 Fiocchetto Azzurro', '🔴 Ciuccio Rosso', '🧸 Orsacchiotto'],
    tapHint: '🍼 Tocca Maggie per sentire il suo ciuccio!', actionIcon: '🎀', actionLabel: 'Ciuc Ciuc!',
    sparkle1: '🎀', sparkle2: '💙', sfxNotes: [659.25, 783.99, 659.25],
    missionPrompt: 'Chi è la sorellina più piccola con la tutina AZZURRA e il ciuccio rosso?',
    missionSpeech: 'Springfield! Trova la piccola Maggie!'
  },
  nonnoabe: {
    id: 'nonnoabe', show: 'simpson', svgType: 'simpson', role: 'eroe', tagLabel: 'Nonno Raccontastorie',
    emoji: '👴', shortName: 'Nonno Abe', title: 'Nonno Abe — Mille Storie Buffe!',
    dot1: '#D97706', dot2: '#94A3B8', bgGradient: ['#FEF3C7', '#E2E8F0'], cardTint: '#FFFBEB',
    colorsLabel: 'ARANCIONE & GRIGIO', colorsShort: 'Arancione e Grigio',
    desc: 'Nonno Abe è il papà di Homer! Adora raccontare lunghissime storie divertenti di quando era giovane e fa ridere tutta la famiglia!',
    speech: 'Ai miei tempi...! Ciao nipotini, sono Nonno Abe!',
    gadgets: ['📖 Storie di una Volta', '👓 Occhialini', '🪑 Poltrona Comoda'],
    tapHint: '👴 Tocca Nonno Abe per una storia simpatica!', actionIcon: '📖', actionLabel: 'Ai Miei Tempi!',
    sparkle1: '⭐', sparkle2: '💛', sfxNotes: [349.23, 392.0, 440.0],
    missionPrompt: 'Chi è il simpatico nonno di Bart e Lisa che racconta mille storie di una volta?',
    missionSpeech: 'Springfield! Trova Nonno Abe!'
  },
  ned: {
    id: 'ned', show: 'simpson', svgType: 'simpson', role: 'eroe', tagLabel: 'Vicino Gentilissimo',
    emoji: '👋', shortName: 'Ned Flanders', title: 'Ned Flanders — Il Vicino Salutino!',
    dot1: '#16A34A', dot2: '#F472B6', bgGradient: ['#DCFCE7', '#FCE7F3'], cardTint: '#F0FDF4',
    colorsLabel: 'VERDE & ROSA', colorsShort: 'Verde e Rosa',
    desc: 'Ned Flanders è il vicino di casa più gentile del mondo! Porta il maglione verde, i baffoni e saluta tutti dicendo “Salve salvino!”!',
    speech: 'Salve salvino vicinino! Sono Ned Flanders, sempre pronto ad aiutare!',
    gadgets: ['🧶 Maglione Verde', '👋 Salve Salvino', '🤓 Occhiali Tondi'],
    tapHint: '👋 Tocca Ned per un allegro Salve Salvino!', actionIcon: '👋', actionLabel: 'Salve Salvino!',
    sparkle1: '💚', sparkle2: '✨', sfxNotes: [493.88, 587.33, 659.25],
    missionPrompt: 'Chi è il vicino gentilissimo col maglione VERDE che dice Salve Salvino?',
    missionSpeech: 'Springfield! Trova Ned Flanders!'
  },
  krusty: {
    id: 'krusty', show: 'simpson', svgType: 'simpson', role: 'eroe', tagLabel: 'Clown della TV',
    emoji: '🤡', shortName: 'Krusty', title: 'Krusty il Clown — Risate in TV!',
    dot1: '#14B8A6', dot2: '#A855F7', bgGradient: ['#CCFBF1', '#F3E8FF'], cardTint: '#F0FDFA',
    colorsLabel: 'TURCHESE & VIOLA', colorsShort: 'Turchese e Viola',
    desc: 'Krusty è il clown più famoso della TV di Springfield! Ha i capelli turchesi, il naso rosso e fa ridere tutti i bambini con il suo show!',
    speech: 'Ehi ehi ragazzi! Sono Krusty il Clown! Pronti a ridere insieme?',
    gadgets: ['🤡 Naso da Clown', '🍔 Krusty Burger', '📺 Show in TV'],
    tapHint: '🤡 Tocca Krusty per una grande risata!', actionIcon: '🤡', actionLabel: 'Ehi Ehi!',
    sparkle1: '🤡', sparkle2: '🎉', sfxNotes: [523.25, 659.25, 587.33, 783.99],
    missionPrompt: 'Chi è il clown famoso della TV con i capelli TURCHESI e la maglia VIOLA?',
    missionSpeech: 'Springfield! Trova Krusty il Clown!'
  },
  milhouse: {
    id: 'milhouse', show: 'simpson', svgType: 'simpson', role: 'eroe', tagLabel: 'Migliore Amico di Bart',
    emoji: '👓', shortName: 'Milhouse', title: 'Milhouse — Il Migliore Amico di Bart!',
    dot1: '#2563EB', dot2: '#EC4899', bgGradient: ['#DBEAFE', '#FCE7F3'], cardTint: '#EFF6FF',
    colorsLabel: 'BLU & ROSA', colorsShort: 'Blu e Rosa',
    desc: 'Milhouse ha capelli e sopracciglia blu e grandi occhiali rossi! È il migliore amico di Bart e colleziona tanti fumetti!',
    speech: 'Ciao! Sono Milhouse! Andiamo a leggere fumetti insieme a Bart!',
    gadgets: ['👓 Occhiali Rossi', '💙 Capelli Blu', '📚 Fumetti'],
    tapHint: '👓 Tocca Milhouse per un saluto da amico!', actionIcon: '👓', actionLabel: 'Tutto Milhouse!',
    sparkle1: '💙', sparkle2: '⭐', sfxNotes: [440.0, 523.25, 587.33],
    missionPrompt: 'Chi è il migliore amico di Bart con i capelli BLU e gli occhiali rossi?',
    missionSpeech: 'Springfield! Trova Milhouse!'
  },
  burns: {
    id: 'burns', show: 'simpson', svgType: 'simpson', role: 'birbante', tagLabel: 'Capo Buffo di Springfield',
    emoji: '🎩', shortName: 'Signor Burns', title: 'Signor Burns — “Eccellente!”',
    dot1: '#0F766E', dot2: '#FACC15', bgGradient: ['#CCFBF1', '#FEF08A'], cardTint: '#F0FDFA',
    colorsLabel: 'VERDE PETROLIO & ORO', colorsShort: 'Verde e Oro',
    desc: 'Il Signor Burns è il capo buffo della centrale di Springfield! Unisce le dita e dice sempre la sua parola preferita: “Eccellente!”!',
    speech: 'Eccellente! Sono il Signor Burns di Springfield!',
    gadgets: ['🎩 Giacca Elegante', '🐻 Orsetto Bobo', '✨ Parola Eccellente'],
    tapHint: '🎩 Tocca il Signor Burns per sentirlo dire Eccellente!', actionIcon: '✨', actionLabel: 'Eccellente!',
    sparkle1: '✨', sparkle2: '🎩', sfxNotes: [293.66, 349.23, 440.0],
    missionPrompt: 'Chi è il capo buffo di Springfield che dice sempre Eccellente?',
    missionSpeech: 'Springfield! Trova il Signor Burns!'
  }
};

let currentCartoonShowKey = 'blaze';
let currentCartoonHeroId = 'blaze';
let currentCartoonMissionHero = CARTOON_CHARACTERS.blaze;
let cartoonMissionQueue = [];
let cartoonMissionSolved = false;
let cartoonMissionsCompleted = 0;

function getCartoonCharactersForShow(showKey) {
  return Object.values(CARTOON_CHARACTERS).filter((c) => c.show === showKey);
}

function playCartoonSfx(hero, isPowerAction = false) {
  if (!sfxEnabled) return;
  const notes = hero.sfxNotes || [523.25, 659.25, 783.99];
  const shift = isPowerAction ? 1.15 : 1.0;
  notes.forEach((freq, idx) => {
    playSfxTone(freq * shift, idx * 0.08, 0.22);
  });
}

function selectCartoonShow(showKey, announce = true) {
  const show = CARTOON_SHOWS[showKey] || CARTOON_SHOWS.blaze;
  currentCartoonShowKey = show.key;

  const headingEl = document.getElementById('heading-cartoni');
  const subtitleEl = document.getElementById('cartoni-intro-subtitle');
  if (headingEl) headingEl.textContent = `${show.icon} ${show.title}`;
  if (subtitleEl) subtitleEl.textContent = show.subtitle;

  document.querySelectorAll('#panel-cartoni .cartoni-fs-show-pill').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.fsCartoon === `cartoni-${show.key}`);
  });

  // Reset queue for this show
  cartoonMissionQueue = [];

  // Switch to team view by default when changing cartoon show
  const btnTeam = document.getElementById('btn-cartoon-mode-team');
  const btnMissions = document.getElementById('btn-cartoon-mode-missions');
  const teamView = document.getElementById('cartoon-team-view');
  const missionsView = document.getElementById('cartoon-missions-view');
  if (btnTeam) btnTeam.classList.add('is-active');
  if (btnMissions) btnMissions.classList.remove('is-active');
  if (teamView) teamView.hidden = false;
  if (missionsView) missionsView.hidden = true;

  renderCartoonHeroesBar();
  const list = getCartoonCharactersForShow(show.key);
  if (list.length > 0) {
    selectCartoonHero(list[0].id, announce, announce);
  }
  startNewCartoonMission(false);
}

let cartoonUseRealPhotos = false;

function setRealCartoonVisual(holderEl, hero, fallbackSvg, isMini = false) {
  if (!holderEl || !hero) return;
  if (!cartoonUseRealPhotos) {
    holderEl.innerHTML = fallbackSvg || '';
    return;
  }
  holderEl.innerHTML = '';
  const img = document.createElement('img');
  img.className = isMini ? 'cartoon-real-mini-img' : 'cartoon-real-portrait-img';
  img.src = `assets/cartoons/${hero.id}.webp`;
  img.alt = hero.shortName || hero.title || hero.id;
  img.loading = isMini ? 'lazy' : 'eager';
  img.decoding = 'async';
  img.addEventListener('error', () => {
    holderEl.innerHTML = fallbackSvg || '';
  });
  holderEl.appendChild(img);
}

function updateCartoonPhotoToggleButtons() {
  ['btn-cartoon-toggle-photos', 'btn-spidey-toggle-photos'].forEach((id) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.classList.toggle('is-active', cartoonUseRealPhotos);
    btn.setAttribute('aria-pressed', cartoonUseRealPhotos ? 'true' : 'false');
    btn.textContent = cartoonUseRealPhotos ? '🎨 Disegni SVG' : '🖼️ Mostra Foto';
  });
}

function toggleCartoonPhotoMode() {
  cartoonUseRealPhotos = !cartoonUseRealPhotos;
  updateCartoonPhotoToggleButtons();

  // Aggiorna Cartoni (barra, scheda principale e carte missione)
  renderCartoonHeroesBar();
  const activeCartoon = CARTOON_CHARACTERS[currentCartoonHeroId];
  if (activeCartoon) {
    setRealCartoonVisual(
      document.getElementById('cartoon-svg-holder'),
      activeCartoon,
      buildCartoonSvg(activeCartoon),
      false
    );
  }
  document.querySelectorAll('#cartoon-mission-choices .spidey-mission-card').forEach((card) => {
    const hid = card.id.replace('cartoon-mission-opt-', '');
    const h = CARTOON_CHARACTERS[hid];
    if (h) setRealCartoonVisual(card.querySelector('.spidey-mini-avatar'), h, buildCartoonSvg(h), true);
  });

  // Aggiorna Spidey (scheda principale e carte missione)
  const activeSpidey = SPIDEY_HEROES[currentSpideyHeroId];
  if (activeSpidey) {
    setRealCartoonVisual(
      document.getElementById('spidey-svg-holder'),
      activeSpidey,
      activeSpidey.svg,
      false
    );
  }
  document.querySelectorAll('#spidey-mission-choices .spidey-mission-card').forEach((card) => {
    const hid = card.id.replace('spidey-mission-opt-', '');
    const h = SPIDEY_HEROES[hid];
    if (h) setRealCartoonVisual(card.querySelector('.spidey-mini-avatar'), h, h.svg, true);
  });

  playMarimbaNote(cartoonUseRealPhotos ? 659.25 : 523.25, 0, 0.16);
  showDinoToast(cartoonUseRealPhotos ? '🖼️ Foto dei personaggi attivate!' : '🎨 Disegni SVG originali attivati!');
}

function renderCartoonHeroesBar() {
  const bar = document.getElementById('cartoon-heroes-bar');
  if (!bar) return;
  bar.innerHTML = '';

  const list = getCartoonCharactersForShow(currentCartoonShowKey);
  list.forEach((hero) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'spidey-hero-pill' + (hero.id === currentCartoonHeroId ? ' is-active' : '');
    btn.dataset.cartoonHero = hero.id;
    btn.id = `cartoon-pill-${hero.id}`;
    if (cartoonUseRealPhotos) {
      btn.innerHTML = `
        <img class="cartoon-pill-thumb" src="assets/cartoons/${hero.id}.webp" alt="" loading="lazy" decoding="async" />
        <span>${hero.shortName}</span>
      `;
      const thumb = btn.querySelector('.cartoon-pill-thumb');
      if (thumb) {
        thumb.addEventListener('error', () => { thumb.style.display = 'none'; });
      }
    } else {
      btn.innerHTML = `
        <span class="spidey-pill-dots" aria-hidden="true">
          <span style="background:${hero.dot1}"></span>
          <span style="background:${hero.dot2}"></span>
        </span>
        <span class="spidey-pill-emoji" aria-hidden="true">${hero.emoji}</span>
        <span>${hero.shortName}</span>
      `;
    }
    btn.addEventListener('click', () => selectCartoonHero(hero.id, true, true));
    bar.appendChild(btn);
  });
}

function selectCartoonHero(heroId, announce = true, withSfx = true) {
  const hero = CARTOON_CHARACTERS[heroId];
  if (!hero) return;
  currentCartoonHeroId = hero.id;

  let activePillBtn = null;
  document.querySelectorAll('#cartoon-heroes-bar .spidey-hero-pill').forEach((btn) => {
    const isAct = btn.dataset.cartoonHero === hero.id;
    btn.classList.toggle('is-active', isAct);
    if (isAct) activePillBtn = btn;
  });
  if (activePillBtn && (announce || withSfx) && typeof activePillBtn.scrollIntoView === 'function') {
    activePillBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }

  const cardEl = document.getElementById('cartoon-showcase-card');
  if (cardEl) cardEl.style.backgroundColor = hero.cardTint;
  const svgHolder = document.getElementById('cartoon-svg-holder');
  if (svgHolder) setRealCartoonVisual(svgHolder, hero, buildCartoonSvg(hero), false);
  const dot1 = document.getElementById('cartoon-dot-1');
  const dot2 = document.getElementById('cartoon-dot-2');
  if (dot1) dot1.style.backgroundColor = hero.dot1;
  if (dot2) dot2.style.backgroundColor = hero.dot2;

  const colorsLabel = document.getElementById('cartoon-colors-label');
  const titleEl = document.getElementById('cartoon-hero-title');
  const descEl = document.getElementById('cartoon-hero-desc');
  if (colorsLabel) colorsLabel.textContent = hero.colorsLabel;
  if (titleEl) titleEl.textContent = hero.title;
  if (descEl) descEl.textContent = hero.desc;

  const roleBadge = document.getElementById('cartoon-role-badge');
  if (roleBadge) {
    const isVillain = hero.role === 'birbante';
    roleBadge.className = 'spidey-role-badge ' + (isVillain ? 'is-birbante' : 'is-eroe');
    roleBadge.textContent = isVillain ? `🎭 ${hero.tagLabel}` : `⭐ ${hero.tagLabel}`;
  }

  const tapHint = document.getElementById('cartoon-tap-hint');
  if (tapHint) tapHint.textContent = hero.tapHint;

  const actIcon = document.getElementById('cartoon-action-icon');
  const actLabel = document.getElementById('cartoon-action-label');
  if (actIcon) actIcon.textContent = hero.actionIcon;
  if (actLabel) actLabel.textContent = hero.actionLabel;

  renderInteractiveChips(document.getElementById('cartoon-hero-gadgets'), hero.gadgets);

  triggerCartoonAction(false);
  playMelody([523.25, 659.25, 783.99]);

  if (withSfx) {
    playCartoonSfx(hero, false);
  }
  if (announce) {
    speakItalian(hero.speech);
  }
}

function triggerCartoonAction(withSound = true) {
  const stage = document.getElementById('cartoon-portrait-box');
  if (!stage) return;
  stage.classList.remove('web-bounce');
  void stage.offsetWidth;
  stage.classList.add('web-bounce');

  if (withSound) {
    const hero = CARTOON_CHARACTERS[currentCartoonHeroId] || CARTOON_CHARACTERS.blaze;
    playMelody([587.33, 783.99, 1046.5]);
    playCartoonSfx(hero, true);
    speakItalian(`${hero.actionLabel} Vai ${hero.shortName}!`);
    const rect = stage.getBoundingClientRect();
    spawnSparkle(rect.left + rect.width * 0.32, rect.top + rect.height * 0.45, hero.sparkle1 || '⭐');
    spawnSparkle(rect.left + rect.width * 0.68, rect.top + rect.height * 0.35, hero.sparkle2 || '✨');
  }
}

function setCartoonSubmode(mode) {
  const isTeam = mode === 'team';
  const btnTeam = document.getElementById('btn-cartoon-mode-team');
  const btnMissions = document.getElementById('btn-cartoon-mode-missions');
  const teamView = document.getElementById('cartoon-team-view');
  const missionsView = document.getElementById('cartoon-missions-view');

  if (btnTeam) btnTeam.classList.toggle('is-active', isTeam);
  if (btnMissions) btnMissions.classList.toggle('is-active', !isTeam);
  if (teamView) teamView.hidden = !isTeam;
  if (missionsView) missionsView.hidden = isTeam;

  playMarimbaNote(587.33, 0, 0.22);
  playSfxTone(587.33, 0, 0.16);

  if (!isTeam) {
    if (!currentCartoonMissionHero || currentCartoonMissionHero.show !== currentCartoonShowKey) {
      startNewCartoonMission(true);
    } else {
      speakItalian(currentCartoonMissionHero.missionSpeech);
    }
  } else {
    const hero = CARTOON_CHARACTERS[currentCartoonHeroId];
    if (hero) speakItalian(hero.speech);
  }
}

function startNewCartoonMission(announce = false) {
  cartoonMissionSolved = false;
  const show = CARTOON_SHOWS[currentCartoonShowKey] || CARTOON_SHOWS.blaze;
  const pool = getCartoonCharactersForShow(show.key);

  if (cartoonMissionQueue.length === 0) {
    cartoonMissionQueue = [...pool].sort(() => Math.random() - 0.5);
  }
  currentCartoonMissionHero = cartoonMissionQueue.pop() || pool[0];

  const callerBadge = document.getElementById('cartoon-mission-caller-badge');
  if (callerBadge) {
    callerBadge.textContent = show.callerBadge;
    callerBadge.style.background = show.callerColor;
    callerBadge.style.boxShadow = `0 3px 0 ${show.callerShadow}`;
  }

  const hintEl = document.getElementById('cartoon-mission-colors-hint');
  const textEl = document.getElementById('cartoon-mission-text');
  const feedbackEl = document.getElementById('cartoon-mission-feedback');
  if (hintEl) hintEl.textContent = `🎨 ${currentCartoonMissionHero.colorsShort}`;
  if (textEl) textEl.textContent = currentCartoonMissionHero.missionPrompt;
  if (feedbackEl) {
    feedbackEl.textContent = 'Tocca il personaggio giusto con questi colori per completare la missione!';
    feedbackEl.classList.remove('is-success', 'is-hint');
  }

  const nextBtn = document.getElementById('btn-next-cartoon-mission');
  if (nextBtn) nextBtn.classList.remove('cta-next-pulse');

  const distractors = pool
    .filter((h) => h.id !== currentCartoonMissionHero.id)
    .sort(() => Math.random() - 0.5)
    .slice(0, 2);

  const options = [currentCartoonMissionHero, ...distractors].sort(() => Math.random() - 0.5);
  const choicesEl = document.getElementById('cartoon-mission-choices');
  if (choicesEl) {
    choicesEl.innerHTML = '';
    options.forEach((hero) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'spidey-mission-card';
      btn.id = `cartoon-mission-opt-${hero.id}`;
      btn.innerHTML = `
        <div class="spidey-mini-avatar"></div>
        <span class="animal-card-name">${hero.emoji} ${hero.shortName}</span>
        <span class="animal-card-sound">${hero.colorsShort}</span>
      `;
      setRealCartoonVisual(btn.querySelector('.spidey-mini-avatar'), hero, buildCartoonSvg(hero), true);
      btn.addEventListener('click', (ev) => handleCartoonMissionChoice(hero, btn, ev));
      choicesEl.appendChild(btn);
    });
  }

  if (announce) {
    speakItalian(currentCartoonMissionHero.missionSpeech);
  }
}

function handleCartoonMissionChoice(chosenHero, btnEl, ev) {
  const feedbackEl = document.getElementById('cartoon-mission-feedback');
  const nextBtn = document.getElementById('btn-next-cartoon-mission');
  const show = CARTOON_SHOWS[currentCartoonShowKey] || CARTOON_SHOWS.blaze;

  if (chosenHero.id === currentCartoonMissionHero.id) {
    btnEl.classList.add('animal-correct');
    if (feedbackEl) {
      feedbackEl.textContent = `🎉 Missione compiuta con ${chosenHero.shortName} (${chosenHero.colorsShort})! ${show.teamCheer}`;
      feedbackEl.classList.remove('is-hint');
      feedbackEl.classList.add('is-success');
    }
    if (nextBtn) nextBtn.classList.add('cta-next-pulse');

    playMelody([523.25, 659.25, 783.99, 1046.5]);
    playCartoonSfx(chosenHero, true);
    speakItalian(`Evviva! ${chosenHero.shortName} ha completato la missione! ${show.teamCheer}`);
    spawnSparkle(ev.clientX, ev.clientY, chosenHero.sparkle1 || '⭐');

    if (!cartoonMissionSolved) {
      cartoonMissionSolved = true;
      cartoonMissionsCompleted += 1;
      const countEl = document.getElementById('cartoon-missions-count');
      if (countEl) countEl.textContent = String(cartoonMissionsCompleted);
      saveAppProgress();
      addStar(1);
      scheduleContinuousAdvance('cartoni', 2200, () => {
        if (cartoonMissionSolved) startNewCartoonMission(true);
      });
    }
  } else {
    btnEl.classList.remove('gentle-wiggle');
    void btnEl.offsetWidth;
    btnEl.classList.add('gentle-wiggle');
    playMarimbaNote(440, 0, 0.24);
    playSfxTone(330, 0, 0.18);
    if (feedbackEl) {
      feedbackEl.textContent = `😊 Quello è ${chosenHero.shortName} (${chosenHero.colorsShort})! Cerchiamo chi ha i colori ${currentCartoonMissionHero.colorsShort}!`;
      feedbackEl.classList.remove('is-success');
      feedbackEl.classList.add('is-hint');
    }
    speakItalian(
      `Quello è ${chosenHero.shortName}, con i colori ${chosenHero.colorsShort}! Cerchiamo chi ha i colori ${currentCartoonMissionHero.colorsShort}!`
    );
  }
}

/* ==========================================================================
   Inizializzazione Eventi
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.getVoices();
  }

  // Ripristina stelline, animali scoperti, missioni e preferenze audio salvate
  loadAppProgress();
  const spideyCountEl = document.getElementById('spidey-missions-count');
  if (spideyCountEl) spideyCountEl.textContent = String(spideyMissionsCompleted);
  const cartoonCountEl = document.getElementById('cartoon-missions-count');
  if (cartoonCountEl) cartoonCountEl.textContent = String(cartoonMissionsCompleted);

  // Sblocca subito il motore audio al primo tocco su iPhone / Android
  document.addEventListener('touchstart', () => ensureAudioContext(), { passive: true, once: true });

  // Doppio controllo audio indipendente: 1) Voce Narrante  2) Suoni & Musica
  const audioBtn = document.getElementById('btn-toggle-audio');
  const mapAudioBtn = document.getElementById('btn-map-toggle-audio');
  const sfxBtn = document.getElementById('btn-toggle-sfx');
  const mapSfxBtn = document.getElementById('btn-map-toggle-sfx');

  if (audioBtn) audioBtn.addEventListener('click', toggleAppAudioChannel);
  if (mapAudioBtn) mapAudioBtn.addEventListener('click', toggleAppAudioChannel);
  if (sfxBtn) sfxBtn.addEventListener('click', toggleSfxAudioChannel);
  if (mapSfxBtn) mapSfxBtn.addEventListener('click', toggleSfxAudioChannel);
  syncAudioControlsUI();

  // Mascotte & Scrigno Stelline nell'header
  const brandTrigger = document.getElementById('brand-home-trigger');
  if (brandTrigger) {
    brandTrigger.addEventListener('click', (ev) => {
      const rect = brandTrigger.getBoundingClientRect();
      spawnSparkle(ev.clientX || rect.left + 30, ev.clientY || rect.top + 25, '🦕');
      playSfxTone(659.25, 0, 0.18);
      openMenuMap();
    });
    brandTrigger.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        openMenuMap();
      }
    });
  }

  const starBadgeBtn = document.getElementById('star-counter-badge');
  if (starBadgeBtn) {
    starBadgeBtn.addEventListener('click', (ev) => {
      const rect = starBadgeBtn.getBoundingClientRect();
      spawnSparkle(ev.clientX || rect.left + rect.width / 2, ev.clientY || rect.top, '⭐');
      playSfxTone(783.99, 0, 0.22);
      openMenuMap();
    });
  }

  const resetProgressBtn = document.getElementById('btn-reset-progress');
  if (resetProgressBtn) {
    resetProgressBtn.addEventListener('click', handleResetProgressClick);
  }

  // Menu Principale a 7 Categorie + Finestra Mappa Completa (Menu + Sottomenu)
  document.querySelectorAll('.nav-card-btn').forEach((btn) => {
    btn.addEventListener('click', () => selectWorld(btn.dataset.world));
  });

  const openMenuBtn = document.getElementById('btn-open-menu-map');
  const closeMenuBtn = document.getElementById('btn-close-menu-map');
  const menuOverlay = document.getElementById('menu-map-overlay');
  if (openMenuBtn) openMenuBtn.addEventListener('click', openMenuMap);
  if (closeMenuBtn) closeMenuBtn.addEventListener('click', () => closeMenuMap(true));
  if (menuOverlay) {
    menuOverlay.addEventListener('click', (ev) => {
      if (ev.target === menuOverlay) closeMenuMap(true);
    });
  }
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && menuOverlay && !menuOverlay.hidden) {
      closeMenuMap(true);
    }
  });

  // Attività 1: Esplora Colori
  document.querySelectorAll('.color-pebble').forEach((btn) => {
    btn.addEventListener('click', () => selectExplorerColor(btn.dataset.color, true));
  });

  document.getElementById('btn-speak-dino').addEventListener('click', () => {
    const data = DINO_DATA[currentExplorerColor];
    playMarimbaNote(659.25);
    speakItalian(`${data.dinoName}. ${data.fact}`);
  });

  document.getElementById('btn-wave-dino').addEventListener('click', () => triggerDinoWave(true));
  document.getElementById('dino-illustration-box').addEventListener('click', () => triggerDinoWave(true));

  // Attività 2: Mescola Colori
  document.querySelectorAll('.paint-pot-btn').forEach((btn) => {
    btn.addEventListener('click', () => pickPrimaryForMix(btn.dataset.mixColor));
  });
  document.getElementById('btn-reset-mixer').addEventListener('click', resetMixer);
  document.getElementById('mix-slot-1').addEventListener('click', resetMixer);
  document.getElementById('mix-slot-2').addEventListener('click', resetMixer);
  renderMixerState();

  // Attività 3: Colora il Dino
  document.querySelectorAll('.crayon-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.crayon-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      activeCrayonHex = btn.dataset.hex;
      activeCrayonName = btn.dataset.name;
      const dotEl = document.getElementById('active-crayon-dot');
      const lblEl = document.getElementById('active-crayon-label');
      if (dotEl) dotEl.style.backgroundColor = activeCrayonHex;
      if (lblEl) lblEl.textContent = `Pastello: ${activeCrayonName}`;
      playSfxTone(698.46, 0, 0.16);
      playMarimbaNote(698.46, 0, 0.22);
      speakItalian(activeCrayonName);
    });
  });

  document.querySelectorAll('.template-pill[data-template]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playMarimbaNote(587.33, 0, 0.22);
      loadColoringTemplate(btn.dataset.template);
    });
  });

  document.getElementById('btn-magic-rainbow').addEventListener('click', applyMagicRainbow);
  const undoCanvasBtn = document.getElementById('btn-undo-canvas');
  if (undoCanvasBtn) undoCanvasBtn.addEventListener('click', undoColoringStroke);
  const saveColoringBtn = document.getElementById('btn-save-coloring');
  if (saveColoringBtn) saveColoringBtn.addEventListener('click', saveColoringAsPng);

  document.getElementById('btn-clear-canvas').addEventListener('click', () => {
    playMarimbaNote(493.88, 0, 0.22);
    loadColoringTemplate(activeTemplateId);
  });

  // Attività 4: Gioco Uova
  document.getElementById('btn-repeat-egg-voice').addEventListener('click', () => {
    const info = DINO_DATA[targetEggColorKey];
    playMarimbaNote(659.25, 0, 0.22);
    speakItalian(`Cerchiamo l'uovo di colore ${info.colorLabel.toLowerCase()}!`);
  });

  document.getElementById('btn-next-egg-round').addEventListener('click', () => {
    playMarimbaNote(587.33, 0, 0.22);
    startNewEggRound(true);
  });

  // Attività 5: Gioco 40 Animali & Atlante (+ Sottomenu Ambienti)
  document.getElementById('btn-animal-mode-quiz').addEventListener('click', () => setAnimalSubmode('quiz'));
  document.getElementById('btn-animal-mode-atlas').addEventListener('click', () => setAnimalSubmode('atlas'));

  document.querySelectorAll('#atlas-habitat-submenu [data-habitat-filter]').forEach((btn) => {
    btn.addEventListener('click', () => setAtlasHabitatFilter(btn.dataset.habitatFilter, true));
  });

  const riddleBtn = document.getElementById('btn-toggle-riddle-only');
  riddleBtn.addEventListener('click', () => {
    riddleOnlyMode = !riddleOnlyMode;
    syncRiddleToggleButtonUI();
    if (currentWorldKey === 'dinosauri' && document.getElementById('animal-atlas-view').hidden) {
      currentSubItemKey = 'animali-quiz';
      lastSubItemByWorld.dinosauri = currentSubItemKey;
      renderContextualSubmenu();
    }
    playMarimbaNote(659.25, 0, 0.22);
    renderAnimalClueBanner();
    renderAnimalChoiceCards();
  });

  const playRealCallBtn = document.getElementById('btn-play-real-call');
  playRealCallBtn.addEventListener('click', () => {
    playRealAnimalSound(currentTargetAnimal, playRealCallBtn, null);
  });

  document.getElementById('btn-repeat-animal-clue').addEventListener('click', () => {
    announceCurrentAnimalClue();
  });

  document.getElementById('btn-next-animal-round').addEventListener('click', () => {
    playMarimbaNote(587.33, 0, 0.22);
    startNewAnimalRound(true);
  });

  // Attività 6: Spidey e Tutti i Suoi Fantastici Personaggi (24 Eroi e Birbanti!)
  document.getElementById('btn-spidey-mode-team').addEventListener('click', () => setSpideySubmode('team'));
  document.getElementById('btn-spidey-mode-missions').addEventListener('click', () => setSpideySubmode('missions'));

  const spideyBarEl = document.getElementById('spidey-heroes-bar');
  const btnSpideyPrev = document.getElementById('btn-spidey-scroll-prev');
  const btnSpideyNext = document.getElementById('btn-spidey-scroll-next');
  if (btnSpideyPrev && spideyBarEl) {
    btnSpideyPrev.addEventListener('click', () => {
      spideyBarEl.scrollBy({ left: -340, behavior: 'smooth' });
    });
  }
  if (btnSpideyNext && spideyBarEl) {
    btnSpideyNext.addEventListener('click', () => {
      spideyBarEl.scrollBy({ left: 340, behavior: 'smooth' });
    });
  }

  document.querySelectorAll('#spidey-group-filter [data-spidey-filter]').forEach((btn) => {
    btn.addEventListener('click', () => setSpideyGroupFilter(btn.dataset.spideyFilter, true));
  });

  document.querySelectorAll('#spidey-mission-group-filter [data-spidey-mfilter]').forEach((btn) => {
    btn.addEventListener('click', () => setSpideyMissionFilter(btn.dataset.spideyMfilter));
  });

  document.getElementById('btn-speak-spidey').addEventListener('click', () => {
    playMarimbaNote(659.25, 0, 0.22);
    speakItalian(SPIDEY_HEROES[currentSpideyHeroId].speech);
  });

  const triggerShowcaseSlideAnim = (cardEl, dir) => {
    if (!cardEl) return;
    cardEl.classList.remove('slide-in-left', 'slide-in-right');
    void cardEl.offsetWidth;
    cardEl.classList.add(dir > 0 ? 'slide-in-right' : 'slide-in-left');
  };

  const stepSpideyHero = (delta) => {
    const list = getFilteredSpideyHeroList(currentSpideyGroupFilter);
    if (!list.length) return;
    const idx = Math.max(0, list.findIndex((h) => h.id === currentSpideyHeroId));
    const nextHero = list[(idx + delta + list.length) % list.length];
    selectSpideyHero(nextHero.id, true, true);
    triggerShowcaseSlideAnim(document.getElementById('spidey-showcase-card'), delta);
  };

  const stepCartoonHero = (delta) => {
    const list = getCartoonCharactersForShow(currentCartoonShowKey);
    if (!list.length) return;
    const idx = Math.max(0, list.findIndex((h) => h.id === currentCartoonHeroId));
    const nextHero = list[(idx + delta + list.length) % list.length];
    selectCartoonHero(nextHero.id, true, true);
    triggerShowcaseSlideAnim(document.getElementById('cartoon-showcase-card'), delta);
  };

  const attachHorizontalSwipeSlide = (cardEl, onPrev, onNext) => {
    if (!cardEl) return;
    let startX = 0;
    let startY = 0;
    let tracking = false;

    cardEl.addEventListener('pointerdown', (ev) => {
      if (ev.target && ev.target.closest('button')) return;
      startX = ev.clientX;
      startY = ev.clientY;
      tracking = true;
    });

    cardEl.addEventListener('pointerup', (ev) => {
      if (!tracking) return;
      tracking = false;
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        cardEl.dataset.justSwiped = String(Date.now());
        if (dx < 0) onNext();
        else onPrev();
      }
    });

    cardEl.addEventListener('pointercancel', () => {
      tracking = false;
    });
  };

  const wasRecentSwipe = (cardId) => {
    const card = document.getElementById(cardId);
    const ts = card ? Number(card.dataset.justSwiped || 0) : 0;
    return Date.now() - ts < 320;
  };

  document.getElementById('btn-shoot-web').addEventListener('click', () => shootFriendlyWeb(true));
  document.getElementById('spidey-portrait-box').addEventListener('click', () => {
    if (wasRecentSwipe('spidey-showcase-card')) return;
    shootFriendlyWeb(true);
  });

  const btnSpideyCardPrev = document.getElementById('btn-spidey-card-prev');
  const btnSpideyCardNext = document.getElementById('btn-spidey-card-next');
  if (btnSpideyCardPrev) btnSpideyCardPrev.addEventListener('click', () => stepSpideyHero(-1));
  if (btnSpideyCardNext) btnSpideyCardNext.addEventListener('click', () => stepSpideyHero(1));
  attachHorizontalSwipeSlide(
    document.getElementById('spidey-showcase-card'),
    () => stepSpideyHero(-1),
    () => stepSpideyHero(1)
  );

  document.getElementById('btn-repeat-spidey-mission').addEventListener('click', () => {
    playMarimbaNote(659.25, 0, 0.22);
    speakItalian(currentMissionHero.missionSpeech);
  });

  document.getElementById('btn-next-spidey-mission').addEventListener('click', () => {
    playMarimbaNote(587.33, 0, 0.22);
    playSfxTone(587.33, 0, 0.16);
    startNewSpideyMission(true);
  });

  // Mondo Cartoni: Blaze, PAW Patrol e PJ Masks
  const btnCartoonTeam = document.getElementById('btn-cartoon-mode-team');
  const btnCartoonMissions = document.getElementById('btn-cartoon-mode-missions');
  const btnCartoonTogglePhotos = document.getElementById('btn-cartoon-toggle-photos');
  const btnSpideyTogglePhotos = document.getElementById('btn-spidey-toggle-photos');
  if (btnCartoonTeam) btnCartoonTeam.addEventListener('click', () => setCartoonSubmode('team'));
  if (btnCartoonMissions) btnCartoonMissions.addEventListener('click', () => setCartoonSubmode('missions'));
  if (btnCartoonTogglePhotos) btnCartoonTogglePhotos.addEventListener('click', toggleCartoonPhotoMode);
  if (btnSpideyTogglePhotos) btnSpideyTogglePhotos.addEventListener('click', toggleCartoonPhotoMode);

  const cartoonBarEl = document.getElementById('cartoon-heroes-bar');
  const btnCartoonPrev = document.getElementById('btn-cartoon-scroll-prev');
  const btnCartoonNext = document.getElementById('btn-cartoon-scroll-next');
  if (btnCartoonPrev && cartoonBarEl) {
    btnCartoonPrev.addEventListener('click', () => {
      cartoonBarEl.scrollBy({ left: -340, behavior: 'smooth' });
    });
  }
  if (btnCartoonNext && cartoonBarEl) {
    btnCartoonNext.addEventListener('click', () => {
      cartoonBarEl.scrollBy({ left: 340, behavior: 'smooth' });
    });
  }

  const btnSpeakCartoon = document.getElementById('btn-speak-cartoon');
  if (btnSpeakCartoon) {
    btnSpeakCartoon.addEventListener('click', () => {
      playMarimbaNote(659.25, 0, 0.22);
      const hero = CARTOON_CHARACTERS[currentCartoonHeroId];
      if (hero) speakItalian(hero.speech);
    });
  }

  const btnActionCartoon = document.getElementById('btn-action-cartoon');
  const cartoonPortraitBox = document.getElementById('cartoon-portrait-box');
  if (btnActionCartoon) btnActionCartoon.addEventListener('click', () => triggerCartoonAction(true));
  if (cartoonPortraitBox) {
    cartoonPortraitBox.addEventListener('click', () => {
      if (wasRecentSwipe('cartoon-showcase-card')) return;
      triggerCartoonAction(true);
    });
  }

  const btnCartoonCardPrev = document.getElementById('btn-cartoon-card-prev');
  const btnCartoonCardNext = document.getElementById('btn-cartoon-card-next');
  if (btnCartoonCardPrev) btnCartoonCardPrev.addEventListener('click', () => stepCartoonHero(-1));
  if (btnCartoonCardNext) btnCartoonCardNext.addEventListener('click', () => stepCartoonHero(1));
  attachHorizontalSwipeSlide(
    document.getElementById('cartoon-showcase-card'),
    () => stepCartoonHero(-1),
    () => stepCartoonHero(1)
  );

  // Supporto frecce tastiera (Sinistra/Destra) per scorrere i personaggi di Spidey e Cartoni
  document.addEventListener('keydown', (ev) => {
    if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
    const delta = ev.key === 'ArrowRight' ? 1 : -1;
    const spideyPanel = document.getElementById('panel-spidey');
    const spideyTeam = document.getElementById('spidey-team-view');
    if (spideyPanel && spideyPanel.classList.contains('is-visible') && spideyTeam && !spideyTeam.hidden) {
      stepSpideyHero(delta);
      return;
    }
    const cartoniPanel = document.getElementById('panel-cartoni');
    const cartoniTeam = document.getElementById('cartoon-team-view');
    if (cartoniPanel && cartoniPanel.classList.contains('is-visible') && cartoniTeam && !cartoniTeam.hidden) {
      stepCartoonHero(delta);
    }
  });

  const btnRepeatCartoonMission = document.getElementById('btn-repeat-cartoon-mission');
  if (btnRepeatCartoonMission) {
    btnRepeatCartoonMission.addEventListener('click', () => {
      playMarimbaNote(659.25, 0, 0.22);
      if (currentCartoonMissionHero) speakItalian(currentCartoonMissionHero.missionSpeech);
    });
  }

  const btnNextCartoonMission = document.getElementById('btn-next-cartoon-mission');
  if (btnNextCartoonMission) {
    btnNextCartoonMission.addEventListener('click', () => {
      playMarimbaNote(587.33, 0, 0.22);
      playSfxTone(587.33, 0, 0.16);
      startNewCartoonMission(true);
    });
  }

  document.querySelectorAll('.cartoni-fs-show-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetSubKey = btn.dataset.fsCartoon;
      if (!targetSubKey) return;
      const wasInFs = Boolean(activeUniversalFsPanel);
      selectSubmenuItem('cartoni', targetSubKey, true);
      if (wasInFs) {
        const nextPanel = document.querySelector('.activity-panel.is-visible');
        if (nextPanel && nextPanel !== activeUniversalFsPanel) {
          openActiveGameFullscreen(nextPanel);
        }
      }
    });
  });

  // Attività 7: Mano Libera Magica (10 Effetti + 20 Sfondi)
  initFreehandMagicStage();

  // Attività 7B: Prima Grafia — Ricalca le Lettere dell'Alfabeto (A-Z)
  initPrimaGrafiaGame();

  // Attività 8: Corsa a 3 Corsie (Moto, Auto, Bus, Aereo)
  initRunner3LaneGame();

  // Attività 9, 10, 11 & 12: Bowling, Biliardo, Calcio di Rigore, Puzzle Magico e Canzoni Bimbi!
  initCueAndBowlingGames();
  initPenaltyKickGame();
  initMagicPuzzleGame();
  initKidsSongsJukebox();
  initSoundboardGame();
  initSportAvatarCreator();
  initMagnetiBoardGame();
  initSoloPianoGame();
  initCorpoUmanoGame();
  initMemoryGame();
  initMappamondoGame();
  initCittaQuizGame();
  initDinoParkGames();

  // Modalità Tutto Schermo Universale per tutti i giochi + Blocco Zoom Web!
  initUniversalGameFullscreen();
  initAntiZoomGuard();

  // Stato Iniziale + Sottomenu Contestuale e Mappa Completa
  syncProgressStatsUI();
  renderContextualSubmenu();
  renderMenuMapOverlay();
  selectExplorerColor('verde', false);
  loadColoringTemplate('bronto');
  startNewEggRound(false);
  refillAnimalDeck();
  startNewAnimalRound(false);
  renderAnimalAtlas();
  updateAnimalProgressUI();
  renderSpideyHeroesBar();
  selectSpideyHero('spidey', false, false);
  startNewSpideyMission(false);
  selectCartoonShow('blaze', false);

  // Precarica dolcemente in background le 6 illustrazioni dei dinosauri per cambi colore istantanei
  setTimeout(() => {
    Object.values(DINO_DATA).forEach((d) => {
      const preloadImg = new Image();
      preloadImg.src = d.image;
    });
  }, 600);
});

/* ==========================================================================
   ATTIVITÀ 7: Mano Libera Magica — 10 Effetti Bomba Colore & 20 Sfondi
   ========================================================================== */

const FREEHAND_PALETTE = [
  '#E85349', '#F9C74F', '#43AA65', '#3298DC',
  '#F68B2C', '#9B5DE5', '#F472B6', '#00BBF9',
  '#00F5D4', '#FF5D8F'
];

const FREEHAND_EFFECTS = [
  { id: 'splat', icon: '🎨', label: 'Bomba Vernice', soundUrl: 'sounds/fh_splat.mp3', soundName: 'Splash di vernice!' },
  { id: 'firework', icon: '🎆', label: 'Fuochi Arcobaleno', soundUrl: 'sounds/fh_firework.mp3', soundName: 'Scoppio di fuochi!' },
  { id: 'bubbles', icon: '🫧', label: 'Bolle Magiche', soundUrl: 'sounds/fh_bubbles.mp3', soundName: 'Bolle d’acqua!' },
  { id: 'stars', icon: '⭐', label: 'Pioggia di Stelle', soundUrl: 'sounds/fh_stars.mp3', soundName: 'Campanellini stellari!' },
  { id: 'rainbow', icon: '🌈', label: 'Onda Arcobaleno', soundUrl: 'sounds/fh_rainbow.mp3', soundName: 'Arpa arcobaleno!' },
  { id: 'flowers', icon: '🌸', label: 'Sboccia-Fiori', soundUrl: 'sounds/fh_flowers.mp3', soundName: 'Fiori di primavera!' },
  { id: 'confetti', icon: '🎊', label: 'Festa Coriandoli', soundUrl: 'sounds/fh_confetti.mp3', soundName: 'Trombetta di festa!' },
  { id: 'dino', icon: '🦕', label: 'Orma Dinosauro', soundUrl: 'sounds/fh_dino.mp3', soundName: 'Passo di dinosauro!' },
  { id: 'spidey', icon: '🕸️', label: 'Ragnatela Colorata', soundUrl: 'sounds/fh_spidey.mp3', soundName: 'Lancio ragnatela!' },
  { id: 'hearts', icon: '💖', label: 'Vortice Cuoricini', soundUrl: 'sounds/fh_hearts.mp3', soundName: 'Battito e carillon!' }
];

const FREEHAND_BACKGROUNDS = [
  { id: 'carta', emoji: '📄', name: '1. Foglio Crema', preview: 'linear-gradient(135deg,#FFFDF7,#F8EFE0)' },
  { id: 'prato', emoji: '☀️', name: '2. Prato Soleggiato', preview: 'linear-gradient(180deg,#BCE6FF,#A8E6A1)' },
  { id: 'arcobaleno', emoji: '🌈', name: '3. Valle Arcobaleno', preview: 'linear-gradient(135deg,#FFD6E0,#FFF5BA,#C4F1BE)' },
  { id: 'dino_isola', emoji: '🦕', name: '4. Isola Dinosauri', preview: 'linear-gradient(180deg,#FFE5B4,#9AE6B4)' },
  { id: 'mare', emoji: '🌊', name: '5. Fondo del Mare', preview: 'linear-gradient(180deg,#64DFDF,#227C9D)' },
  { id: 'spazio', emoji: '🚀', name: '6. Spazio e Pianeti', preview: 'linear-gradient(180deg,#1D2D50,#3E497A)' },
  { id: 'fattoria', emoji: '🏡', name: '7. Fattoria Allegra', preview: 'linear-gradient(180deg,#D4F1F9,#95D5B2)' },
  { id: 'spidey_city', emoji: '🕸️', name: '8. Città di Spidey', preview: 'linear-gradient(180deg,#A2D2FF,#CDB4DB)' },
  { id: 'primavera', emoji: '🌸', name: '9. Giardino Fiori', preview: 'linear-gradient(180deg,#FFE5EC,#C7F9CC)' },
  { id: 'spiaggia', emoji: '🏖️', name: '10. Spiaggia Dorata', preview: 'linear-gradient(180deg,#90E0EF,#FFE699)' },
  { id: 'neve', emoji: '❄️', name: '11. Regno di Neve', preview: 'linear-gradient(180deg,#CAF0F8,#F1FAFF)' },
  { id: 'autunno', emoji: '🍂', name: '12. Bosco Autunno', preview: 'linear-gradient(180deg,#FFF1D0,#F4A261)' },
  { id: 'castello', emoji: '🏰', name: '13. Castello Fiabe', preview: 'linear-gradient(180deg,#F3D9FA,#D0F4DE)' },
  { id: 'giungla', emoji: '🌴', name: '14. Giungla Verde', preview: 'linear-gradient(180deg,#D8F3DC,#52B788)' },
  { id: 'tramonto', emoji: '🌅', name: '15. Tramonto Viola', preview: 'linear-gradient(180deg,#FFB5A7,#B8C0FF)' },
  { id: 'palloncini', emoji: '🎈', name: '16. Festa Palloncini', preview: 'linear-gradient(180deg,#E0FBFC,#FFD6FF)' },
  { id: 'farfalle', emoji: '🦋', name: '17. Collina Lavanda', preview: 'linear-gradient(180deg,#F8EDEB,#DEC9E9)' },
  { id: 'trenino', emoji: '🚂', name: '18. Prato Trenino', preview: 'linear-gradient(180deg,#D9ED92,#99D98C)' },
  { id: 'caramelle', emoji: '🍭', name: '19. Mondo Caramella', preview: 'linear-gradient(135deg,#FFCFD2,#FBF8CC,#B9FBC0)' },
  { id: 'notte', emoji: '🌙', name: '20. Notte Stellata', preview: 'linear-gradient(180deg,#23395B,#406E8E)' }
];

let FH_W = 960;
let FH_H = 560;
let fhIsFullscreen = false;
let fhBgCanvas = null;
let fhPaintCanvas = null;
let fhMainCanvas = null;
let fhMainCtx = null;

let fhSelectedEffectMode = 'auto'; // 'auto' ruota tutti i 10 effetti ad ogni tocco!
let fhAutoCycleIndex = 0;
let fhCurrentBgIndex = 0;
let fhParticles = [];
let fhWaves = [];
let fhAnimId = null;
let fhTouchCount = 0;
const fhPointerLastPos = new Map();

// Motore Audio Polifonico Dedicato per Mano Libera (10 veri suoni correlati agli effetti!)
const fhRawAudioBytes = new Map();
const fhDecodedBuffers = new Map();
const fhDecodingIds = new Set();
const fhFallbackAudioMap = new Map();
let fhLastDragSoundMs = 0;

function decodePendingFreehandBuffers() {
  if (!audioCtx) return;
  fhRawAudioBytes.forEach((rawBuf, effId) => {
    if (fhDecodedBuffers.has(effId) || fhDecodingIds.has(effId)) return;
    fhDecodingIds.add(effId);
    try {
      audioCtx.decodeAudioData(
        rawBuf.slice(0),
        (decoded) => {
          fhDecodedBuffers.set(effId, decoded);
          fhDecodingIds.delete(effId);
        },
        () => {
          fhDecodingIds.delete(effId);
        }
      );
    } catch (_) {
      fhDecodingIds.delete(effId);
    }
  });
}

function preloadFreehandEffectSounds() {
  FREEHAND_EFFECTS.forEach((eff) => {
    if (!eff.soundUrl) return;
    const tag = new Audio();
    tag.preload = 'auto';
    tag.src = eff.soundUrl;
    fhFallbackAudioMap.set(eff.id, tag);

    fetch(eff.soundUrl)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((buf) => {
        if (!buf) return;
        fhRawAudioBytes.set(eff.id, buf);
        if (audioCtx) decodePendingFreehandBuffers();
      })
      .catch(() => {});
  });
}

function playFreehandEffectSound(effectId, isDragTrail = false) {
  if (!sfxEnabled) return;

  if (isDragTrail) {
    const nowMs = performance.now();
    if (nowMs - fhLastDragSoundMs < 155) return;
    fhLastDragSoundMs = nowMs;
  }

  ensureAudioContext();
  decodePendingFreehandBuffers();

  const decoded = fhDecodedBuffers.get(effectId);
  if (audioCtx && decoded) {
    try {
      const src = audioCtx.createBufferSource();
      const gain = audioCtx.createGain();
      src.buffer = decoded;
      // Leggera variazione naturale di intonazione ad ogni tocco multi-touch
      src.playbackRate.value = isDragTrail
        ? 1.06 + Math.random() * 0.12
        : 0.95 + Math.random() * 0.11;
      gain.gain.value = isDragTrail ? 0.42 : 0.88;
      src.connect(gain);
      gain.connect(audioCtx.destination);
      src.start(0);
      return;
    } catch (_) {}
  }

  // Fallback immediato HTML5 Audio se il buffer WebAudio sta ancora decodificando al primissimo tocco
  const baseTag = fhFallbackAudioMap.get(effectId);
  if (baseTag) {
    try {
      const clone = baseTag.cloneNode();
      clone.volume = isDragTrail ? 0.42 : 0.88;
      const p = clone.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (_) {}
  }
}

function pickRandomColor(excludeHex = '') {
  const pool = FREEHAND_PALETTE.filter((c) => c !== excludeHex);
  return pool[Math.floor(Math.random() * pool.length)];
}

function drawCloudFh(ctx, cx, cy, scale = 1, fill = 'rgba(255,255,255,0.9)') {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(-28, 6, 22, 0, Math.PI * 2);
  ctx.arc(0, -6, 30, 0, Math.PI * 2);
  ctx.arc(30, 5, 23, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawStarShapeFh(ctx, cx, cy, spikes, outerR, innerR, color, rot = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / spikes - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawHeartShapeFh(ctx, cx, cy, size, color, rot = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.scale(size / 24, size / 24);
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.bezierCurveTo(-14, -6, -24, 6, 0, 24);
  ctx.bezierCurveTo(24, 6, 14, -6, 0, 8);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawFreehandSceneToBg(bgIndex) {
  if (!fhBgCanvas) return;
  const ctx = fhBgCanvas.getContext('2d');
  const scene = FREEHAND_BACKGROUNDS[bgIndex] || FREEHAND_BACKGROUNDS[0];
  const W = FH_W;
  const H = FH_H;
  const horizonY = H * 0.74;
  ctx.clearRect(0, 0, W, H);

  const fillGrad = (topHex, botHex) => {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, topHex);
    g.addColorStop(1, botHex);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  };

  const drawHills = (color1, color2, yBase = horizonY) => {
    ctx.fillStyle = color1;
    ctx.beginPath();
    ctx.moveTo(0, yBase);
    ctx.quadraticCurveTo(W * 0.28, yBase - 80, W * 0.56, yBase - 10);
    ctx.quadraticCurveTo(W * 0.8, yBase + 42, W, yBase - 32);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.fill();

    ctx.fillStyle = color2;
    ctx.beginPath();
    ctx.moveTo(0, yBase + 42);
    ctx.quadraticCurveTo(W * 0.42, yBase - 22, W, yBase + 32);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.fill();
  };

  switch (scene.id) {
    case 'carta':
      fillGrad('#FFFDF8', '#F7EFE1');
      ctx.strokeStyle = 'rgba(210, 190, 160, 0.25)';
      ctx.lineWidth = 2;
      for (let y = 65; y < H; y += 60) {
        ctx.beginPath();
        ctx.moveTo(32, y);
        ctx.lineTo(W - 32, y);
        ctx.stroke();
      }
      break;

    case 'prato':
      fillGrad('#CBEBFF', '#FEF9E7');
      ctx.fillStyle = '#FFD166';
      ctx.beginPath();
      ctx.arc(W * 0.84, H * 0.18, 48, 0, Math.PI * 2);
      ctx.fill();
      drawCloudFh(ctx, W * 0.22, H * 0.19, 1.05);
      drawCloudFh(ctx, W * 0.55, H * 0.15, 0.9);
      drawHills('#A7E8BD', '#74C69D', horizonY);
      break;

    case 'arcobaleno': {
      fillGrad('#E2F4FF', '#FFF9F2');
      const maxArcR = Math.min(W * 0.42, H * 0.58);
      ['#FF6B6B', '#FF9F1C', '#FFD166', '#52B788', '#4CC9F0', '#9B5DE5'].forEach((col, i) => {
        const r = Math.max(24, maxArcR - i * 16);
        ctx.strokeStyle = col;
        ctx.lineWidth = 16;
        ctx.beginPath();
        ctx.arc(W / 2, horizonY + 35, r, Math.PI, 0);
        ctx.stroke();
      });
      drawCloudFh(ctx, W / 2 - maxArcR + 20, horizonY + 15, 1.2);
      drawCloudFh(ctx, W / 2 + maxArcR - 20, horizonY + 15, 1.2);
      drawHills('#B7E4C7', '#95D5B2', horizonY + 25);
      break;
    }

    case 'dino_isola': {
      fillGrad('#FFF0D4', '#FFE3B3');
      const vx = W * 0.72;
      ctx.fillStyle = '#C9A27E';
      ctx.beginPath();
      ctx.moveTo(vx - 125, horizonY + 20);
      ctx.lineTo(vx - 30, horizonY - 165);
      ctx.lineTo(vx + 30, horizonY - 165);
      ctx.lineTo(vx + 125, horizonY + 20);
      ctx.fill();
      drawHeartShapeFh(ctx, vx, horizonY - 210, 32, '#FF8FA3');
      drawHills('#95D5B2', '#52B788', horizonY);
      const px = W * 0.18;
      ctx.strokeStyle = '#8D6E63';
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.moveTo(px - 20, horizonY + 35);
      ctx.quadraticCurveTo(px - 32, horizonY - 65, px, horizonY - 145);
      ctx.stroke();
      [-0.8, -0.3, 0.3, 0.8].forEach((a) => {
        ctx.save();
        ctx.translate(px, horizonY - 145);
        ctx.rotate(a);
        ctx.fillStyle = '#40916C';
        ctx.beginPath();
        ctx.ellipse(36, 0, 42, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      break;
    }

    case 'mare':
      fillGrad('#90E0EF', '#1D6FA5');
      ctx.fillStyle = '#F6E2B3';
      ctx.beginPath();
      ctx.moveTo(0, H - 85);
      ctx.quadraticCurveTo(W * 0.5, H - 120, W, H - 80);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.fill();
      for (let x = 80; x < W; x += 170) {
        ctx.strokeStyle = '#2A9D8F';
        ctx.lineWidth = 11;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x, H - 70);
        ctx.quadraticCurveTo(x - 20, H - 140, x + 10, H - 195);
        ctx.stroke();
      }
      drawStarShapeFh(ctx, W * 0.28, H - 52, 5, 22, 10, '#FF9F1C', 0.2);
      break;

    case 'spazio':
      fillGrad('#1B263B', '#33415C');
      for (let i = 0; i < 42; i++) {
        ctx.fillStyle = i % 3 === 0 ? '#FFE66D' : '#FFFFFF';
        ctx.beginPath();
        ctx.arc((i * 173) % W, (i * 97) % H, (i % 3) + 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#FF9F1C';
      ctx.beginPath();
      ctx.arc(W * 0.76, H * 0.28, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFE66D';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.ellipse(W * 0.76, H * 0.28, 86, 20, -0.28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#FFF3B0';
      ctx.beginPath();
      ctx.arc(W * 0.2, H * 0.22, 40, 0, Math.PI * 2);
      ctx.fill();
      break;

    case 'fattoria': {
      fillGrad('#D8F3FF', '#FFFDF5');
      drawCloudFh(ctx, W * 0.24, H * 0.17, 1.0);
      drawHills('#B7E4C7', '#74C69D', horizonY);
      const bx = W * 0.7;
      ctx.fillStyle = '#E85349';
      ctx.fillRect(bx - 65, horizonY - 95, 130, 105);
      ctx.fillStyle = '#B83229';
      ctx.beginPath();
      ctx.moveTo(bx - 80, horizonY - 95);
      ctx.lineTo(bx, horizonY - 152);
      ctx.lineTo(bx + 80, horizonY - 95);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 4.5;
      ctx.strokeRect(bx - 22, horizonY - 52, 44, 62);
      ctx.fillStyle = '#FFFFFF';
      for (let x = 40; x < W * 0.52; x += 44) {
        ctx.fillRect(x, horizonY - 16, 12, 46);
      }
      ctx.fillRect(32, horizonY - 2, W * 0.5, 9);
      break;
    }

    case 'spidey_city': {
      fillGrad('#BDE0FE', '#E2ECE9');
      const cols = ['#90CAF9', '#F48FB1', '#CE93D8', '#80DEEA', '#FFCC80', '#9FA8DA'];
      const count = Math.max(4, Math.floor(W / 145));
      const step = W / count;
      for (let i = 0; i < count; i++) {
        const bh = H * (0.34 + ((i * 37) % 22) / 100);
        ctx.fillStyle = cols[i % cols.length];
        ctx.fillRect(i * step + 8, H - bh, step - 16, bh);
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 3;
      for (let r = 35; r <= 140; r += 35) {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI / 2);
        ctx.stroke();
      }
      break;
    }

    case 'primavera':
      fillGrad('#FFE5EC', '#FFFDF9');
      drawHills('#C7F9CC', '#80ED99', horizonY);
      for (let x = 70; x < W; x += 120) {
        ctx.strokeStyle = '#40916C';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(x, H - 30);
        ctx.lineTo(x, horizonY + 25);
        ctx.stroke();
        drawStarShapeFh(ctx, x, horizonY + 20, 6, 19, 9, x % 240 === 70 ? '#FF8FA3' : '#FFD166');
      }
      break;

    case 'spiaggia':
      fillGrad('#ADE8F4', '#CAF0F8');
      ctx.fillStyle = '#FFD166';
      ctx.beginPath();
      ctx.arc(W * 0.18, H * 0.17, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#48CAE4';
      ctx.fillRect(0, H * 0.6, W, H * 0.18);
      ctx.fillStyle = '#FFE5A3';
      ctx.beginPath();
      ctx.moveTo(0, H * 0.75);
      ctx.quadraticCurveTo(W * 0.5, H * 0.7, W, H * 0.76);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.fill();
      ctx.strokeStyle = '#8D6E63';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(W * 0.78, H * 0.86);
      ctx.lineTo(W * 0.78, H * 0.58);
      ctx.stroke();
      ctx.fillStyle = '#EF476F';
      ctx.beginPath();
      ctx.arc(W * 0.78, H * 0.6, 64, Math.PI, 0);
      ctx.fill();
      break;

    case 'neve':
      fillGrad('#CAF0F8', '#EDF6F9');
      ctx.fillStyle = '#A8DADC';
      ctx.beginPath();
      ctx.moveTo(0, horizonY + 10);
      ctx.lineTo(W * 0.28, horizonY - 175);
      ctx.lineTo(W * 0.55, horizonY + 10);
      ctx.lineTo(W * 0.8, horizonY - 155);
      ctx.lineTo(W, horizonY + 10);
      ctx.fill();
      drawHills('#FFFFFF', '#E8F6FA', horizonY);
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(W * 0.22, horizonY + 20, 34, 0, Math.PI * 2);
      ctx.arc(W * 0.22, horizonY - 32, 24, 0, Math.PI * 2);
      ctx.fill();
      break;

    case 'autunno':
      fillGrad('#FFF3D6', '#FFE5B4');
      drawHills('#F4A261', '#E76F51', horizonY);
      [0.16, 0.39, 0.64, 0.85].forEach((ratio, idx) => {
        const tx = W * ratio;
        const cols = ['#E9C46A', '#F4A261', '#E76F51', '#E9C46A'];
        ctx.fillStyle = '#7F5539';
        ctx.fillRect(tx - 9, horizonY - 68, 18, 85);
        ctx.fillStyle = cols[idx];
        ctx.beginPath();
        ctx.arc(tx, horizonY - 90, 46, 0, Math.PI * 2);
        ctx.fill();
      });
      break;

    case 'castello': {
      fillGrad('#F3D9FA', '#FFF8FC');
      drawCloudFh(ctx, W * 0.24, H * 0.18, 1.05);
      drawHills('#D0F4DE', '#A9DEF9', horizonY);
      const cx = W * 0.74;
      ctx.fillStyle = '#FFCFD2';
      ctx.fillRect(cx - 70, horizonY - 130, 140, 135);
      ctx.fillRect(cx - 88, horizonY - 168, 40, 173);
      ctx.fillRect(cx + 48, horizonY - 168, 40, 173);
      ctx.fillStyle = '#B5838D';
      [cx - 68, cx + 68, cx].forEach((rx, idx) => {
        const topY = idx === 2 ? horizonY - 185 : horizonY - 212;
        const baseY = idx === 2 ? horizonY - 130 : horizonY - 168;
        ctx.beginPath();
        ctx.moveTo(rx - 26, baseY);
        ctx.lineTo(rx, topY);
        ctx.lineTo(rx + 26, baseY);
        ctx.fill();
      });
      break;
    }

    case 'giungla':
      fillGrad('#D8F3DC', '#B7E4C7');
      drawHills('#74C69D', '#40916C', horizonY);
      ctx.strokeStyle = '#52B788';
      ctx.lineWidth = 7;
      for (let x = 95; x < W; x += 200) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.quadraticCurveTo(x + 32, H * 0.22, x - 10, H * 0.38);
        ctx.stroke();
      }
      break;

    case 'tramonto':
      fillGrad('#FFCAD4', '#B8C0FF');
      ctx.fillStyle = '#FFD166';
      ctx.beginPath();
      ctx.arc(W / 2, H * 0.66, 68, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#9D8DF1';
      ctx.fillRect(0, H * 0.66, W, H * 0.34);
      break;

    case 'palloncini':
      fillGrad('#E0FBFC', '#FFFDF9');
      [
        [0.16, 0.26, '#FF6B6B'], [0.34, 0.2, '#FFD166'], [0.68, 0.24, '#4CC9F0'], [0.84, 0.29, '#C77DFF']
      ].forEach(([rx, ry, bcol]) => {
        const bx = W * rx;
        const by = H * ry;
        ctx.strokeStyle = 'rgba(90,90,90,0.35)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(bx, by + 32);
        ctx.quadraticCurveTo(bx - 10, by + 80, bx + 4, by + 125);
        ctx.stroke();
        ctx.fillStyle = bcol;
        ctx.beginPath();
        ctx.ellipse(bx, by, 28, 36, 0, 0, Math.PI * 2);
        ctx.fill();
      });
      drawHills('#D8F3DC', '#95D5B2', horizonY + 25);
      break;

    case 'farfalle':
      fillGrad('#F8EDEB', '#F9F5FF');
      drawHills('#E2CFEA', '#C8B6FF', horizonY);
      drawCloudFh(ctx, W * 0.78, H * 0.18, 1.05);
      break;

    case 'trenino':
      fillGrad('#E9F7EF', '#FFFDF7');
      drawHills('#B5E48C', '#99D98C', horizonY);
      ctx.strokeStyle = '#8D6E63';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, H - 65);
      ctx.quadraticCurveTo(W * 0.5, H - 125, W, H - 55);
      ctx.stroke();
      break;

    case 'caramelle':
      fillGrad('#FFF0F3', '#FFFDF2');
      drawHills('#FFCCD5', '#FFB3C1', horizonY);
      [0.2, 0.8].forEach((ratio, idx) => {
        const lx = W * ratio;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(lx, horizonY + 25);
        ctx.lineTo(lx, horizonY - 85);
        ctx.stroke();
        ctx.fillStyle = idx === 0 ? '#FF85A1' : '#72EFDD';
        ctx.beginPath();
        ctx.arc(lx, horizonY - 95, 34, 0, Math.PI * 2);
        ctx.fill();
      });
      break;

    case 'notte':
      fillGrad('#1D3557', '#457B9D');
      for (let i = 0; i < 30; i++) {
        drawStarShapeFh(ctx, ((i * 197) % (W - 60)) + 30, ((i * 83) % (H * 0.6)) + 28, 5, 8, 4, '#FFE66D');
      }
      ctx.fillStyle = '#FFE66D';
      ctx.beginPath();
      ctx.arc(W * 0.8, H * 0.2, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#24436B';
      ctx.beginPath();
      ctx.arc(W * 0.8 + 18, H * 0.2 - 12, 39, 0, Math.PI * 2);
      ctx.fill();
      drawHills('#2B4C7E', '#1B3358', horizonY + 25);
      break;
  }
}

function renderFreehandFrame() {
  if (!fhMainCtx || !fhBgCanvas || !fhPaintCanvas) return;
  fhMainCtx.clearRect(0, 0, FH_W, FH_H);
  fhMainCtx.drawImage(fhBgCanvas, 0, 0);
  fhMainCtx.drawImage(fhPaintCanvas, 0, 0);

  // Onde/Anelli in espansione
  for (let i = fhWaves.length - 1; i >= 0; i--) {
    const w = fhWaves[i];
    w.r += w.speed;
    w.alpha -= 0.024;
    if (w.alpha <= 0) {
      fhWaves.splice(i, 1);
      continue;
    }
    fhMainCtx.save();
    fhMainCtx.globalAlpha = Math.max(0, w.alpha);
    fhMainCtx.strokeStyle = w.color;
    fhMainCtx.lineWidth = w.lineWidth;
    fhMainCtx.beginPath();
    fhMainCtx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
    fhMainCtx.stroke();
    fhMainCtx.restore();
  }

  // Particelle vive 60fps
  for (let i = fhParticles.length - 1; i >= 0; i--) {
    const p = fhParticles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.gravity;
    p.rot += p.vRot;
    p.life -= p.decay;

    if (p.life <= 0) {
      fhParticles.splice(i, 1);
      continue;
    }

    fhMainCtx.save();
    fhMainCtx.globalAlpha = Math.max(0, p.life);
    if (p.kind === 'star') {
      drawStarShapeFh(fhMainCtx, p.x, p.y, 5, p.size, p.size * 0.46, p.color, p.rot);
    } else if (p.kind === 'heart') {
      drawHeartShapeFh(fhMainCtx, p.x, p.y, p.size, p.color, p.rot);
    } else if (p.kind === 'bubble') {
      fhMainCtx.fillStyle = p.color;
      fhMainCtx.beginPath();
      fhMainCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      fhMainCtx.fill();
      fhMainCtx.strokeStyle = '#FFFFFF';
      fhMainCtx.lineWidth = 2.5;
      fhMainCtx.stroke();
      fhMainCtx.fillStyle = 'rgba(255,255,255,0.75)';
      fhMainCtx.beginPath();
      fhMainCtx.arc(p.x - p.size * 0.3, p.y - p.size * 0.3, p.size * 0.24, 0, Math.PI * 2);
      fhMainCtx.fill();
    } else if (p.kind === 'confetti') {
      fhMainCtx.translate(p.x, p.y);
      fhMainCtx.rotate(p.rot);
      fhMainCtx.fillStyle = p.color;
      fhMainCtx.fillRect(-p.size * 0.7, -p.size * 0.38, p.size * 1.4, p.size * 0.76);
    } else {
      fhMainCtx.fillStyle = p.color;
      fhMainCtx.beginPath();
      fhMainCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      fhMainCtx.fill();
    }
    fhMainCtx.restore();
  }

  if (fhParticles.length > 0 || fhWaves.length > 0) {
    fhAnimId = requestAnimationFrame(renderFreehandFrame);
  } else {
    fhAnimId = null;
  }
}

function ensureFreehandLoop() {
  if (!fhAnimId) {
    fhAnimId = requestAnimationFrame(renderFreehandFrame);
  }
}

function triggerColorBurstAt(x, y, isDragTrail = false) {
  if (!fhPaintCanvas) return;
  const pCtx = fhPaintCanvas.getContext('2d');
  const scale = isDragTrail ? 0.58 : 1.0;

  let effectObj;
  if (fhSelectedEffectMode === 'auto') {
    if (!isDragTrail) {
      effectObj = FREEHAND_EFFECTS[fhAutoCycleIndex % FREEHAND_EFFECTS.length];
      fhAutoCycleIndex += 1;
    } else {
      effectObj = FREEHAND_EFFECTS[(fhAutoCycleIndex + FREEHAND_EFFECTS.length - 1) % FREEHAND_EFFECTS.length];
    }
  } else {
    effectObj = FREEHAND_EFFECTS.find((e) => e.id === fhSelectedEffectMode) || FREEHAND_EFFECTS[0];
  }

  const mainCol = pickRandomColor();
  const secondCol = pickRandomColor(mainCol);

  playFreehandEffectSound(effectObj.id, isDragTrail);

  if (!isDragTrail) {
    fhTouchCount += 1;
    if (fhTouchCount % 8 === 0) addStar(1);
    const badge = document.getElementById('freehand-last-effect');
    if (badge) {
      badge.textContent = `${effectObj.icon} ${effectObj.label} — 🔊 ${effectObj.soundName}`;
    }
    const fsBadge = document.getElementById('fs-live-badge');
    if (fsBadge) {
      fsBadge.textContent = `${effectObj.icon} ${effectObj.label}`;
    }
  }

  pCtx.save();
  switch (effectObj.id) {
    case 'splat': {
      // 1. Bomba di Vernice organica con goccioline satelliti
      pCtx.fillStyle = mainCol;
      pCtx.beginPath();
      const baseR = 34 * scale;
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        const wobble = baseR * (0.72 + (i % 2 === 0 ? 0.45 : 0.05) + Math.random() * 0.22);
        const px = x + Math.cos(ang) * wobble;
        const py = y + Math.sin(ang) * wobble;
        if (i === 0) pCtx.moveTo(px, py);
        else pCtx.lineTo(px, py);
      }
      pCtx.closePath();
      pCtx.fill();

      for (let d = 0; d < 10; d++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = (38 + Math.random() * 44) * scale;
        pCtx.beginPath();
        pCtx.arc(x + Math.cos(ang) * dist, y + Math.sin(ang) * dist, (4 + Math.random() * 7) * scale, 0, Math.PI * 2);
        pCtx.fill();
      }
      for (let k = 0; k < 16; k++) {
        const ang = Math.random() * Math.PI * 2;
        const sp = (3 + Math.random() * 6) * scale;
        fhParticles.push({
          kind: 'dot', x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
          gravity: 0.18, size: 7 * scale, color: mainCol, rot: 0, vRot: 0, life: 1, decay: 0.032
        });
      }
      break;
    }

    case 'firework': {
      // 2. Fuochi d'Artificio Arcobaleno a raggiera
      const rays = isDragTrail ? 12 : 22;
      for (let i = 0; i < rays; i++) {
        const ang = (i / rays) * Math.PI * 2;
        const col = FREEHAND_PALETTE[i % FREEHAND_PALETTE.length];
        const len = (42 + (i % 3) * 14) * scale;
        pCtx.strokeStyle = col;
        pCtx.lineWidth = 4 * scale;
        pCtx.lineCap = 'round';
        pCtx.beginPath();
        pCtx.moveTo(x + Math.cos(ang) * 8 * scale, y + Math.sin(ang) * 8 * scale);
        pCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
        pCtx.stroke();

        fhParticles.push({
          kind: 'dot', x, y, vx: Math.cos(ang) * 6.5 * scale, vy: Math.sin(ang) * 6.5 * scale,
          gravity: 0.08, size: 6 * scale, color: col, rot: 0, vRot: 0, life: 1, decay: 0.028
        });
      }
      fhWaves.push({ x, y, r: 10, speed: 5.5, alpha: 0.9, color: '#FFD166', lineWidth: 5 });
      break;
    }

    case 'bubbles': {
      // 3. Bolle di Sapone Iridescenti
      const count = isDragTrail ? 5 : 11;
      for (let i = 0; i < count; i++) {
        const bx = x + (Math.random() - 0.5) * 70 * scale;
        const by = y + (Math.random() - 0.5) * 70 * scale;
        const br = (10 + Math.random() * 18) * scale;
        const bcol = pickRandomColor();
        pCtx.globalAlpha = 0.34;
        pCtx.fillStyle = bcol;
        pCtx.beginPath();
        pCtx.arc(bx, by, br, 0, Math.PI * 2);
        pCtx.fill();
        pCtx.globalAlpha = 0.85;
        pCtx.strokeStyle = '#FFFFFF';
        pCtx.lineWidth = 2.5;
        pCtx.stroke();

        fhParticles.push({
          kind: 'bubble', x: bx, y: by,
          vx: (Math.random() - 0.5) * 2.5, vy: -1.8 - Math.random() * 2.6,
          gravity: -0.03, size: br * 0.85, color: bcol + '66', rot: 0, vRot: 0, life: 1, decay: 0.022
        });
      }
      break;
    }

    case 'stars': {
      // 4. Pioggia di Stelline Dorate e Colorate
      drawStarShapeFh(pCtx, x, y, 5, 32 * scale, 15 * scale, '#F9C74F', Math.random());
      const nStars = isDragTrail ? 6 : 14;
      for (let i = 0; i < nStars; i++) {
        const ang = (i / nStars) * Math.PI * 2 + Math.random() * 0.3;
        const col = i % 2 === 0 ? '#F9C74F' : pickRandomColor();
        fhParticles.push({
          kind: 'star', x, y,
          vx: Math.cos(ang) * (3 + Math.random() * 5) * scale,
          vy: Math.sin(ang) * (3 + Math.random() * 5) * scale - 1.5,
          gravity: 0.14, size: (12 + Math.random() * 10) * scale,
          color: col, rot: Math.random(), vRot: 0.12, life: 1, decay: 0.024
        });
      }
      break;
    }

    case 'rainbow': {
      // 5. Onda Arcobaleno Concentrica
      const rainbowCols = ['#E85349', '#F68B2C', '#F9C74F', '#43AA65', '#3298DC', '#9B5DE5'];
      rainbowCols.forEach((col, idx) => {
        pCtx.strokeStyle = col;
        pCtx.lineWidth = 5.5 * scale;
        pCtx.beginPath();
        pCtx.arc(x, y, (12 + idx * 8.5) * scale, 0, Math.PI * 2);
        pCtx.stroke();

        if (!isDragTrail) {
          fhWaves.push({ x, y, r: 10 + idx * 9, speed: 4.2, alpha: 0.85, color: col, lineWidth: 4 });
        }
      });
      break;
    }

    case 'flowers': {
      // 6. Sboccia-Fiori Colorati
      const petalCol = mainCol;
      const rPetal = 16 * scale;
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        pCtx.fillStyle = petalCol;
        pCtx.beginPath();
        pCtx.arc(x + Math.cos(ang) * 20 * scale, y + Math.sin(ang) * 20 * scale, rPetal, 0, Math.PI * 2);
        pCtx.fill();
      }
      pCtx.fillStyle = '#F9C74F';
      pCtx.beginPath();
      pCtx.arc(x, y, 14 * scale, 0, Math.PI * 2);
      pCtx.fill();

      for (let k = 0; k < 10; k++) {
        const ang = Math.random() * Math.PI * 2;
        fhParticles.push({
          kind: 'dot', x, y, vx: Math.cos(ang) * 4 * scale, vy: Math.sin(ang) * 4 * scale,
          gravity: 0.06, size: 8 * scale, color: k % 2 ? petalCol : secondCol, rot: 0, vRot: 0, life: 1, decay: 0.03
        });
      }
      break;
    }

    case 'confetti': {
      // 7. Festa di Coriandoli
      const count = isDragTrail ? 10 : 24;
      for (let i = 0; i < count; i++) {
        const col = FREEHAND_PALETTE[i % FREEHAND_PALETTE.length];
        const cx = x + (Math.random() - 0.5) * 90 * scale;
        const cy = y + (Math.random() - 0.5) * 90 * scale;
        pCtx.save();
        pCtx.translate(cx, cy);
        pCtx.rotate(Math.random() * Math.PI);
        pCtx.fillStyle = col;
        pCtx.fillRect(-8 * scale, -4 * scale, 16 * scale, 8 * scale);
        pCtx.restore();

        const ang = Math.random() * Math.PI * 2;
        fhParticles.push({
          kind: 'confetti', x, y,
          vx: Math.cos(ang) * (2.5 + Math.random() * 5.5) * scale,
          vy: Math.sin(ang) * (2.5 + Math.random() * 5.5) * scale - 2,
          gravity: 0.16, size: 11 * scale, color: col, rot: Math.random(), vRot: 0.18, life: 1, decay: 0.025
        });
      }
      break;
    }

    case 'dino': {
      // 8. Orma Colorata di Cucciolo di Dinosauro!
      pCtx.save();
      pCtx.translate(x, y);
      pCtx.rotate((Math.random() - 0.5) * 0.5);
      pCtx.scale(scale, scale);
      pCtx.fillStyle = mainCol;
      pCtx.beginPath();
      pCtx.ellipse(0, 12, 26, 22, 0, 0, Math.PI * 2);
      pCtx.fill();
      [[-20, -16, -0.3], [0, -22, 0], [20, -16, 0.3]].forEach(([tx, ty, rot]) => {
        pCtx.save();
        pCtx.translate(tx, ty);
        pCtx.rotate(rot);
        pCtx.beginPath();
        pCtx.ellipse(0, 0, 10, 16, 0, 0, Math.PI * 2);
        pCtx.fill();
        pCtx.restore();
      });
      pCtx.restore();
      fhWaves.push({ x, y, r: 18, speed: 3.8, alpha: 0.8, color: mainCol, lineWidth: 4 });
      break;
    }

    case 'spidey': {
      // 9. Ragnatela Colorata Stile Squadra Spidey!
      const webCol = Math.random() < 0.5 ? '#E85349' : '#3298DC';
      const maxR = 54 * scale;
      pCtx.strokeStyle = webCol;
      pCtx.lineWidth = 3 * scale;
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        pCtx.beginPath();
        pCtx.moveTo(x, y);
        pCtx.lineTo(x + Math.cos(ang) * maxR, y + Math.sin(ang) * maxR);
        pCtx.stroke();
      }
      [0.42, 0.75, 1.0].forEach((ratio) => {
        pCtx.beginPath();
        pCtx.arc(x, y, maxR * ratio, 0, Math.PI * 2);
        pCtx.stroke();
      });
      for (let k = 0; k < 10; k++) {
        const ang = (k / 10) * Math.PI * 2;
        fhParticles.push({
          kind: 'star', x, y, vx: Math.cos(ang) * 5 * scale, vy: Math.sin(ang) * 5 * scale,
          gravity: 0.05, size: 9 * scale, color: k % 2 ? '#E85349' : '#3298DC', rot: 0, vRot: 0.14, life: 1, decay: 0.03
        });
      }
      break;
    }

    case 'hearts': {
      // 10. Vortice di Cuoricini Colorati
      drawHeartShapeFh(pCtx, x, y, 30 * scale, mainCol, (Math.random() - 0.5) * 0.4);
      const count = isDragTrail ? 5 : 12;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2;
        const col = i % 2 === 0 ? '#F472B6' : secondCol;
        fhParticles.push({
          kind: 'heart', x, y,
          vx: Math.cos(ang) * (3 + Math.random() * 3.5) * scale,
          vy: Math.sin(ang) * (3 + Math.random() * 3.5) * scale - 1.2,
          gravity: 0.05, size: (16 + Math.random() * 10) * scale,
          color: col, rot: (Math.random() - 0.5) * 0.4, vRot: 0.04, life: 1, decay: 0.025
        });
      }
      break;
    }
  }
  pCtx.restore();

  renderFreehandFrame();
  ensureFreehandLoop();
}

function setFreehandEffectMode(effectId, announce = true) {
  fhSelectedEffectMode = effectId;
  const allEffectButtons = [
    { id: 'auto', icon: '🎲', label: 'Sorpresa' },
    ...FREEHAND_EFFECTS
  ];
  const found = allEffectButtons.find((e) => e.id === effectId) || allEffectButtons[0];

  document.querySelectorAll('[data-fh-effect]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.fhEffect === effectId);
  });

  const fsBadge = document.getElementById('fs-live-badge');
  if (fsBadge) {
    fsBadge.textContent = `${found.icon} ${found.label}`;
  }

  const badge = document.getElementById('freehand-last-effect');
  if (badge) {
    badge.textContent =
      effectId === 'auto'
        ? '🎲 Sorpresa a ogni tocco: 10 effetti + 10 suoni diversi!'
        : `${found.icon} ${found.label} — 🔊 ${found.soundName || ''}`;
  }

  if (announce) {
    if (effectId === 'auto') {
      playMarimbaNote(698.46, 0, 0.22);
      speakItalian('Effetto sorpresa a ogni tocco!');
    } else {
      playFreehandEffectSound(effectId, false);
    }
  }
}

function selectFreehandBackground(bgIdx, announce = false) {
  fhCurrentBgIndex = (bgIdx + FREEHAND_BACKGROUNDS.length) % FREEHAND_BACKGROUNDS.length;
  drawFreehandSceneToBg(fhCurrentBgIndex);
  renderFreehandFrame();

  const counterEl = document.getElementById('freehand-bg-counter');
  if (counterEl) {
    counterEl.textContent = `Sfondo ${fhCurrentBgIndex + 1} / ${FREEHAND_BACKGROUNDS.length}`;
  }

  document.querySelectorAll('[data-fh-bg-idx]').forEach((btn) => {
    btn.classList.toggle('is-active', Number(btn.dataset.fhBgIdx) === fhCurrentBgIndex);
  });

  if (announce) {
    playMarimbaNote(659.25, 0, 0.2);
    const cleanName = FREEHAND_BACKGROUNDS[fhCurrentBgIndex].name.replace(/^\d+\.\s*/, '');
    speakItalian(cleanName);
  }
}

function clearFreehandPaint() {
  if (!fhPaintCanvas) return;
  fhPaintCanvas.getContext('2d').clearRect(0, 0, FH_W, FH_H);
  fhParticles = [];
  fhWaves = [];
  renderFreehandFrame();
  playFreehandEffectSound('bubbles', false);
}

// Verifica se l'antenato .is-css-landscape-90 è effettivamente ruotato di 90° sullo schermo
// (in :fullscreen nativo su alcuni browser il top-layer ignora transform:rotate(90deg))
function isElementActuallyRotated90(el) {
  const rotAncestor = el && el.closest ? el.closest('.is-css-landscape-90') : null;
  if (!rotAncestor) return false;
  const r = rotAncestor.getBoundingClientRect();
  const ow = rotAncestor.offsetWidth;
  const oh = rotAncestor.offsetHeight;
  if (ow > 0 && oh > 0 && Math.abs(ow - oh) > 20) {
    return (ow > oh && r.width < r.height) || (oh > ow && r.height < r.width);
  }
  const tf = window.getComputedStyle(rotAncestor).transform;
  if (!tf || tf === 'none') return false;
  const m = tf.match(/matrix\(([^)]+)\)/);
  if (!m) return false;
  const parts = m[1].split(',').map(Number);
  return Math.abs(parts[0]) < 0.2 && Math.abs(parts[1]) > 0.8;
}

// Converte le coordinate schermo (clientX, clientY) in coordinate normalizzate locali (0..1)
// anche quando il contenitore è ruotato di 90° in orizzontale via CSS (.is-css-landscape-90)!
function getElementLocalUV(el, ev) {
  const rect = el.getBoundingClientRect();
  if (!rect.width || !rect.height) {
    return { u: 0.5, v: 0.5, localW: 1, localH: 1, rotated90: false };
  }
  if (isElementActuallyRotated90(el)) {
    return {
      u: (ev.clientY - rect.top) / rect.height,
      v: (rect.right - ev.clientX) / rect.width,
      localW: rect.height,
      localH: rect.width,
      rotated90: true
    };
  }
  return {
    u: (ev.clientX - rect.left) / rect.width,
    v: (ev.clientY - rect.top) / rect.height,
    localW: rect.width,
    localH: rect.height,
    rotated90: false
  };
}

let fhWantLandscape = true;

function syncFreehandOrientationClass() {
  const wrap = document.getElementById('freehand-canvas-wrap');
  if (!wrap) return;
  if (!fhIsFullscreen) {
    wrap.classList.remove('is-css-landscape-90');
    return;
  }
  const vw = (window.visualViewport ? window.visualViewport.width : window.innerWidth) || 390;
  const vh = (window.visualViewport ? window.visualViewport.height : window.innerHeight) || 844;
  const needCss90 = fhWantLandscape && vh > vw;
  wrap.classList.toggle('is-css-landscape-90', needCss90);
}

function syncFreehandCanvasSize() {
  if (!fhMainCanvas || !fhBgCanvas || !fhPaintCanvas) return;
  syncFreehandOrientationClass();

  let targetW = 960;
  let targetH = 560;

  if (fhIsFullscreen) {
    const rawW = (window.visualViewport ? window.visualViewport.width : window.innerWidth) || 390;
    const rawH = (window.visualViewport ? window.visualViewport.height : window.innerHeight) || 844;
    const wrap = document.getElementById('freehand-canvas-wrap');
    const isCss90 = Boolean(wrap && wrap.classList.contains('is-css-landscape-90'));
    const effW = isCss90 ? rawH : rawW;
    const effH = isCss90 ? rawW : rawH;

    if (effH > effW) {
      targetW = 680;
      targetH = Math.max(680, Math.round(680 * (effH / effW)));
    } else {
      targetW = 1040;
      targetH = Math.max(420, Math.round(1040 * (effH / effW)));
    }
  } else if (window.innerWidth <= 680) {
    targetW = 800;
    targetH = 640; // corrisponde a aspect-ratio 4 / 3.2 su mobile
  }

  if (targetW === FH_W && targetH === FH_H) return;

  // Salva gli schizzi già disegnati dal bambino così ruotando il telefono non vanno persi!
  const prevW = FH_W;
  const prevH = FH_H;
  const snapshot = document.createElement('canvas');
  snapshot.width = prevW;
  snapshot.height = prevH;
  snapshot.getContext('2d').drawImage(fhPaintCanvas, 0, 0);

  FH_W = targetW;
  FH_H = targetH;

  fhMainCanvas.width = FH_W;
  fhMainCanvas.height = FH_H;
  fhBgCanvas.width = FH_W;
  fhBgCanvas.height = FH_H;
  fhPaintCanvas.width = FH_W;
  fhPaintCanvas.height = FH_H;

  // Ridisegna gli schizzi preservando le proporzioni (senza schiacciarli!)
  const pCtx = fhPaintCanvas.getContext('2d');
  const fitScale = Math.min(FH_W / prevW, FH_H / prevH);
  const drawW = prevW * fitScale;
  const drawH = prevH * fitScale;
  pCtx.drawImage(snapshot, (FH_W - drawW) / 2, (FH_H - drawH) / 2, drawW, drawH);

  drawFreehandSceneToBg(fhCurrentBgIndex);
  renderFreehandFrame();
}

function enterFreehandFullscreen() {
  const wrap = document.getElementById('freehand-canvas-wrap');
  if (!wrap) return;

  fhIsFullscreen = true;
  fhWantLandscape = true;
  document.body.classList.add('fh-immersive-active');
  wrap.classList.add('is-immersive-fs');

  // Richiedi il Fullscreen nativo + orientamento Orizzontale (con fallback CSS 90° automatico!)
  const reqFs = wrap.requestFullscreen || wrap.webkitRequestFullscreen;
  if (reqFs) {
    try {
      const p = reqFs.call(wrap, { navigationUI: 'hide' });
      if (p && typeof p.then === 'function') {
        p.then(() => {
          if (screen.orientation && typeof screen.orientation.lock === 'function') {
            screen.orientation.lock('landscape').catch(() => {});
          }
        }).catch(() => {});
      }
    } catch (_) {}
  }

  syncFreehandCanvasSize();
  setTimeout(syncFreehandCanvasSize, 120);
  setTimeout(syncFreehandCanvasSize, 320);
  playMelody([523.25, 659.25, 783.99]);
}

function exitFreehandFullscreen() {
  const wrap = document.getElementById('freehand-canvas-wrap');
  fhIsFullscreen = false;
  document.body.classList.remove('fh-immersive-active');
  if (wrap) {
    wrap.classList.remove('is-immersive-fs');
    wrap.classList.remove('is-css-landscape-90');
  }

  if (screen.orientation && typeof screen.orientation.unlock === 'function') {
    try {
      screen.orientation.unlock();
    } catch (_) {}
  }

  const drawer = document.getElementById('freehand-fs-drawer');
  const toggleBtn = document.getElementById('btn-fs-toggle-drawer');
  if (drawer) drawer.hidden = true;
  if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');

  const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
  if (fsEl) {
    const exitFn = document.exitFullscreen || document.webkitExitFullscreen;
    if (exitFn) {
      try {
        const p = exitFn.call(document);
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } catch (_) {}
    }
  }

  setTimeout(syncFreehandCanvasSize, 60);
  playMarimbaNote(523.25, 0, 0.2);
}

function setFreehandLocalSubpanel(subKey, playTone = true) {
  const showEffects = subKey !== 'bgs';
  const btnEff = document.getElementById('btn-fh-sub-effects');
  const btnBgs = document.getElementById('btn-fh-sub-bgs');
  const panelEff = document.getElementById('fh-subpanel-effects');
  const panelBgs = document.getElementById('fh-subpanel-bgs');

  if (btnEff) btnEff.classList.toggle('is-active', showEffects);
  if (btnBgs) btnBgs.classList.toggle('is-active', !showEffects);
  if (panelEff) panelEff.hidden = !showEffects;
  if (panelBgs) panelBgs.hidden = showEffects;

  if (playTone) playMarimbaNote(659.25, 0, 0.18);
}

function initFreehandMagicStage() {
  fhMainCanvas = document.getElementById('freehand-canvas');
  if (!fhMainCanvas) return;
  fhMainCtx = fhMainCanvas.getContext('2d');

  fhBgCanvas = document.createElement('canvas');
  fhBgCanvas.width = FH_W;
  fhBgCanvas.height = FH_H;

  fhPaintCanvas = document.createElement('canvas');
  fhPaintCanvas.width = FH_W;
  fhPaintCanvas.height = FH_H;

  preloadFreehandEffectSounds();

  const effectsStrip = document.getElementById('freehand-effects-strip');
  const fsEffectsStrip = document.getElementById('fs-effects-strip');
  const allEffectButtons = [
    { id: 'auto', icon: '🎲', label: 'Sorpresa a Ogni Tocco (Tutti i 10!)', shortLabel: 'Sorpresa (10)' },
    ...FREEHAND_EFFECTS.map((e) => ({ ...e, shortLabel: e.label }))
  ];

  effectsStrip.innerHTML = '';
  fsEffectsStrip.innerHTML = '';
  allEffectButtons.forEach((eff) => {
    // Pulsante vista normale
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `effect-chip-btn${eff.id === 'auto' ? ' is-active' : ''}`;
    btn.dataset.fhEffect = eff.id;
    btn.id = `fh-effect-btn-${eff.id}`;
    btn.innerHTML = `<span>${eff.icon}</span><span>${eff.label}</span>`;
    btn.addEventListener('click', () => setFreehandEffectMode(eff.id, true));
    effectsStrip.appendChild(btn);

    // Chip compatto per il cassetto Tutto Schermo
    const fsBtn = document.createElement('button');
    fsBtn.type = 'button';
    fsBtn.className = `fs-mini-chip${eff.id === 'auto' ? ' is-active' : ''}`;
    fsBtn.dataset.fhEffect = eff.id;
    fsBtn.innerHTML = `<span>${eff.icon}</span><span>${eff.shortLabel}</span>`;
    fsBtn.addEventListener('click', () => setFreehandEffectMode(eff.id, true));
    fsEffectsStrip.appendChild(fsBtn);
  });

  // Costruisci griglia/barra dei 20 Sfondi (sia normale sia Tutto Schermo)
  const bgGrid = document.getElementById('freehand-bg-grid');
  const fsBgStrip = document.getElementById('fs-bg-strip');
  bgGrid.innerHTML = '';
  fsBgStrip.innerHTML = '';
  FREEHAND_BACKGROUNDS.forEach((bg, idx) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `bg-scene-card${idx === 0 ? ' is-active' : ''}`;
    card.dataset.fhBgIdx = String(idx);
    card.id = `fh-bg-card-${bg.id}`;
    card.innerHTML = `
      <div class="bg-scene-swatch" style="background:${bg.preview};" aria-hidden="true">${bg.emoji}</div>
      <span class="bg-scene-label">${bg.name}</span>
    `;
    card.addEventListener('click', () => selectFreehandBackground(idx, true));
    bgGrid.appendChild(card);

    const fsChip = document.createElement('button');
    fsChip.type = 'button';
    fsChip.className = `fs-mini-chip${idx === 0 ? ' is-active' : ''}`;
    fsChip.dataset.fhBgIdx = String(idx);
    fsChip.innerHTML = `<span>${bg.emoji}</span><span>${bg.name}</span>`;
    fsChip.addEventListener('click', () => selectFreehandBackground(idx, true));
    fsBgStrip.appendChild(fsChip);
  });

  // Controlli vista normale + controlli Tutto Schermo
  document.getElementById('btn-prev-bg').addEventListener('click', () => {
    selectFreehandBackground(fhCurrentBgIndex - 1, true);
  });
  document.getElementById('btn-next-bg').addEventListener('click', () => {
    selectFreehandBackground(fhCurrentBgIndex + 1, true);
  });
  document.getElementById('btn-fs-next-bg').addEventListener('click', () => {
    selectFreehandBackground(fhCurrentBgIndex + 1, true);
  });
  document.getElementById('btn-clear-freehand').addEventListener('click', clearFreehandPaint);
  document.getElementById('btn-fs-clear').addEventListener('click', clearFreehandPaint);

  const btnSaveFh = document.getElementById('btn-save-freehand');
  if (btnSaveFh) {
    btnSaveFh.addEventListener('click', () => {
      if (!fhMainCanvas) return;
      renderFreehandFrame();
      try {
        const link = document.createElement('a');
        link.download = `dinocolori-quadro-${fhCurrentBgIndex + 1}.png`;
        link.href = fhMainCanvas.toDataURL('image/png');
        link.click();
        playSfxTone(783.99, 0, 0.22);
        playMelody([523.25, 659.25, 783.99]);
        showDinoToast('📸 Quadro magico salvato sul dispositivo!');
      } catch (_) {
        showDinoToast('😊 Tieni premuto sul quadro per salvarlo!');
      }
    });
  }

  document.getElementById('btn-enter-fullscreen').addEventListener('click', enterFreehandFullscreen);
  document.getElementById('btn-corner-fullscreen').addEventListener('click', enterFreehandFullscreen);
  document.getElementById('btn-exit-fullscreen').addEventListener('click', exitFreehandFullscreen);

  const btnFsRotate = document.getElementById('btn-fs-rotate');
  if (btnFsRotate) {
    btnFsRotate.addEventListener('click', () => {
      fhWantLandscape = !fhWantLandscape;
      if (screen.orientation && typeof screen.orientation.lock === 'function') {
        screen.orientation.lock(fhWantLandscape ? 'landscape' : 'portrait').catch(() => {});
      }
      syncFreehandCanvasSize();
      playSfxTone(659.25, 0, 0.12);
    });
  }

  const btnFhSubEffects = document.getElementById('btn-fh-sub-effects');
  const btnFhSubBgs = document.getElementById('btn-fh-sub-bgs');
  if (btnFhSubEffects) {
    btnFhSubEffects.addEventListener('click', () => setFreehandLocalSubpanel('effects', true));
  }
  if (btnFhSubBgs) {
    btnFhSubBgs.addEventListener('click', () => setFreehandLocalSubpanel('bgs', true));
  }

  const toggleDrawerBtn = document.getElementById('btn-fs-toggle-drawer');
  const fsDrawer = document.getElementById('freehand-fs-drawer');
  toggleDrawerBtn.addEventListener('click', () => {
    const nextHidden = !fsDrawer.hidden;
    fsDrawer.hidden = nextHidden;
    toggleDrawerBtn.setAttribute('aria-expanded', String(!nextHidden));
    playMarimbaNote(587.33, 0, 0.18);
  });

  // Se l'utente esce dal Fullscreen nativo col tasto Indietro di Android o ESC
  const onNativeFsChange = () => {
    const fsActive = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    if (!fsActive && fhIsFullscreen) {
      const wrap = document.getElementById('freehand-canvas-wrap');
      fhIsFullscreen = false;
      document.body.classList.remove('fh-immersive-active');
      if (wrap) {
        wrap.classList.remove('is-immersive-fs');
        wrap.classList.remove('is-css-landscape-90');
      }
      fsDrawer.hidden = true;
      toggleDrawerBtn.setAttribute('aria-expanded', 'false');
    }
    setTimeout(syncFreehandCanvasSize, 60);
  };
  document.addEventListener('fullscreenchange', onNativeFsChange);
  document.addEventListener('webkitfullscreenchange', onNativeFsChange);

  // Adattamento istantaneo alla rotazione automatica del telefonino (Verticale <-> Orizzontale)
  const onViewportRotateOrResize = () => {
    syncFreehandCanvasSize();
    setTimeout(syncFreehandCanvasSize, 180);
  };
  window.addEventListener('resize', onViewportRotateOrResize);
  window.addEventListener('orientationchange', onViewportRotateOrResize);
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', onViewportRotateOrResize);
  }
  if (screen.orientation && typeof screen.orientation.addEventListener === 'function') {
    screen.orientation.addEventListener('change', onViewportRotateOrResize);
  }

  // Coordinate precise da evento touch/mouse -> coordinate dinamiche (FH_W x FH_H), anche ruotate a 90°!
  const getCanvasCoords = (ev) => {
    const uv = getElementLocalUV(fhMainCanvas, ev);
    return {
      x: uv.u * FH_W,
      y: uv.v * FH_H
    };
  };

  fhMainCanvas.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    if (!fsDrawer.hidden) {
      // Chiudi automaticamente il cassettino quando il bimbo tocca la tela per dipingere!
      fsDrawer.hidden = true;
      toggleDrawerBtn.setAttribute('aria-expanded', 'false');
    }
    try {
      fhMainCanvas.setPointerCapture(ev.pointerId);
    } catch (_) {}
    const pt = getCanvasCoords(ev);
    fhPointerLastPos.set(ev.pointerId, pt);
    triggerColorBurstAt(pt.x, pt.y, false);
  });

  fhMainCanvas.addEventListener('pointermove', (ev) => {
    if (!fhPointerLastPos.has(ev.pointerId)) return;
    ev.preventDefault();
    const prev = fhPointerLastPos.get(ev.pointerId);
    const pt = getCanvasCoords(ev);
    const dist = Math.hypot(pt.x - prev.x, pt.y - prev.y);
    if (dist >= 44) {
      fhPointerLastPos.set(ev.pointerId, pt);
      triggerColorBurstAt(pt.x, pt.y, true);
    }
  });

  const endPointer = (ev) => {
    fhPointerLastPos.delete(ev.pointerId);
  };
  fhMainCanvas.addEventListener('pointerup', endPointer);
  fhMainCanvas.addEventListener('pointercancel', endPointer);

  syncFreehandCanvasSize();
  selectFreehandBackground(0, false);
}

/* ==========================================================================
   ATTIVITÀ 8: Corsa a 3 Corsie (Moto, Auto, Bus, Aereo) — Stile Temple Run 3D
   Con Veri Suoni Registrati (.mp3) di Motore, Decollo, Cambio Corsia e Clacson!
   ========================================================================== */

if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) {
    this.rect(x, y, w, h);
  };
}

const RUNNER_VEHICLES = {
  moto: {
    id: 'moto',
    name: 'Moto Rossa',
    isSky: false,
    startSound: 'sounds/moto_start.mp3',
    loopSound: 'sounds/moto_loop.mp3',
    hornSound: 'sounds/moto_horn.mp3',
    hornLabel: '📯 Clacson Moto!'
  },
  auto: {
    id: 'auto',
    name: 'Auto Sportiva Blu',
    isSky: false,
    startSound: 'sounds/auto_start.mp3',
    loopSound: 'sounds/auto_loop.mp3',
    hornSound: 'sounds/auto_horn.mp3',
    hornLabel: '📯 Clacson Auto!'
  },
  bus: {
    id: 'bus',
    name: 'Scuolabus Giallo',
    isSky: false,
    startSound: 'sounds/bus_start.mp3',
    loopSound: 'sounds/bus_loop.mp3',
    hornSound: 'sounds/bus_horn.mp3',
    hornLabel: '📯 Tromba Bus!'
  },
  aereo: {
    id: 'aereo',
    name: 'Aereo Azzurro',
    isSky: true,
    startSound: 'sounds/aereo_start.mp3',
    loopSound: 'sounds/aereo_loop.mp3',
    hornSound: 'sounds/aereo_horn.mp3',
    hornLabel: '🛩️ Turbo Elica!'
  }
};

const RUNNER_W = 720;
const RUNNER_H = 540;
const RUNNER_HORIZON_Y = 172;
const RUNNER_PLAYER_Y = 458;

let runnerCanvas = null;
let runnerCtx = null;
let runnerVehicleKey = 'moto';
let runnerTargetLane = 1; // 0 = Sinistra, 1 = Centro, 2 = Destra
let runnerVisualLane = 1.0;
let runnerIsPlaying = false;
let runnerRafId = null;
let runnerRoadPhase = 0;
let runnerPropAngle = 0;
let runnerScore = 0;
let runnerSpawnTimer = 0;
let runnerBumpWobble = 0;
let runnerObjects = []; // { lane: 0|1|2, z: 0..1.15, kind: 'star'|'balloon'|'cone'|'puddle'|'cloud', color, hit }
let runnerSideScenery = []; // Alberi o nuvolette laterali in prospettiva
let runnerFloatTexts = []; // "+1 ⭐", "Splash!"

const runnerLoopAudio = new Audio();
runnerLoopAudio.loop = true;
runnerLoopAudio.volume = 0.36;

const runnerOneShotAudio = new Audio();
runnerOneShotAudio.volume = 0.9;

const runnerShiftAudio = new Audio('sounds/lane_shift.mp3');
runnerShiftAudio.volume = 0.48;

const runnerSplashAudio = new Audio('sounds/splash.mp3');
runnerSplashAudio.volume = 0.72;

function stopRunnerAudioAll() {
  try {
    runnerLoopAudio.pause();
    runnerOneShotAudio.pause();
    runnerShiftAudio.pause();
    runnerSplashAudio.pause();
  } catch (_) {}
}

function syncRunnerLoopAudio() {
  const veh = RUNNER_VEHICLES[runnerVehicleKey];
  if (!veh) return;
  if (runnerIsPlaying && sfxEnabled) {
    if (!runnerLoopAudio.src.endsWith(veh.loopSound)) {
      runnerLoopAudio.src = veh.loopSound;
    }
    const p = runnerLoopAudio.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  } else {
    try {
      runnerLoopAudio.pause();
    } catch (_) {}
  }
}

function playRunnerVehicleOneShot(kind = 'start') {
  if (!sfxEnabled) return;
  const veh = RUNNER_VEHICLES[runnerVehicleKey];
  if (!veh) return;
  try {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    runnerOneShotAudio.pause();
    runnerOneShotAudio.currentTime = 0;
    runnerOneShotAudio.src = kind === 'horn' ? veh.hornSound : veh.startSound;
    const p = runnerOneShotAudio.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  } catch (_) {}
}

function playLaneShiftSound() {
  if (!sfxEnabled) return;
  try {
    runnerShiftAudio.currentTime = 0;
    const p = runnerShiftAudio.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  } catch (_) {}
}

function steerRunnerLane(deltaOrExact, isExact = false) {
  const prevLane = runnerTargetLane;
  if (isExact) {
    runnerTargetLane = Math.max(0, Math.min(2, deltaOrExact));
  } else {
    runnerTargetLane = Math.max(0, Math.min(2, runnerTargetLane + deltaOrExact));
  }

  if (runnerTargetLane !== prevLane) {
    playLaneShiftSound();
  }
  if (!runnerIsPlaying) {
    drawRunnerSceneFrame();
  }
}

function selectRunnerVehicle(vehKey, announce = true) {
  if (!RUNNER_VEHICLES[vehKey]) return;
  runnerVehicleKey = vehKey;
  const veh = RUNNER_VEHICLES[vehKey];

  document.querySelectorAll('.runner-veh-btn').forEach((btn) => {
    btn.classList.toggle('is-selected', btn.dataset.vehicle === vehKey);
  });

  const hornBtn = document.getElementById('btn-runner-horn');
  if (hornBtn) {
    hornBtn.textContent = veh.hornLabel;
  }

  // Converti eventuali ostacoli stradali/aerei quando cambi tra strada e cielo
  runnerObjects.forEach((obj) => {
    if (veh.isSky && (obj.kind === 'cone' || obj.kind === 'puddle')) {
      obj.kind = 'cloud';
    } else if (!veh.isSky && obj.kind === 'cloud') {
      obj.kind = 'puddle';
    }
  });

  if (announce) {
    playRunnerVehicleOneShot('start');
  }
  if (runnerIsPlaying) {
    syncRunnerLoopAudio();
  }
  drawRunnerSceneFrame();
}

function startRunnerGame() {
  if (runnerIsPlaying) return;
  runnerIsPlaying = true;
  document.getElementById('runner-play-icon').textContent = '⏸️';
  document.getElementById('runner-play-label').textContent = 'Pausa';
  syncRunnerLoopAudio();
  if (!runnerRafId) {
    runnerRafId = requestAnimationFrame(stepRunnerGameLoop);
  }
}

function pauseRunnerGame() {
  runnerIsPlaying = false;
  const iconEl = document.getElementById('runner-play-icon');
  const labelEl = document.getElementById('runner-play-label');
  if (iconEl) iconEl.textContent = '▶️';
  if (labelEl) labelEl.textContent = 'Parti!';
  syncRunnerLoopAudio();
  if (runnerRafId) {
    cancelAnimationFrame(runnerRafId);
    runnerRafId = null;
  }
  drawRunnerSceneFrame();
}

// Proiezione prospettica 3D (z = 0 all'orizzonte -> z = 1 al veicolo del bimbo)
function projectTrackPoint(laneFloat, z) {
  const persp = z * z; // Accelerazione prospettica naturale stile Temple Run
  const y = RUNNER_HORIZON_Y + (RUNNER_H - RUNNER_HORIZON_Y) * persp;
  const roadW = 92 + (620 - 92) * persp;
  const laneW = roadW / 3;
  const x = RUNNER_W / 2 + (laneFloat - 1) * laneW;
  const scale = 0.18 + 0.92 * persp;
  return { x, y, roadW, laneW, scale };
}

function spawnRunnerWave() {
  const veh = RUNNER_VEHICLES[runnerVehicleKey];
  // Scegli una corsia per l'ostacolo morbido (lasciando SEMPRE almeno 2 corsie libere e sicure!)
  const allLanes = [0, 1, 2];
  const obstacleLane = Math.random() < 0.65 ? allLanes[Math.floor(Math.random() * 3)] : -1;

  if (obstacleLane >= 0) {
    const obsKind = veh.isSky ? 'cloud' : Math.random() < 0.5 ? 'cone' : 'puddle';
    runnerObjects.push({
      lane: obstacleLane,
      z: 0.02,
      kind: obsKind,
      color: '#F68B2C',
      hit: false
    });
  }

  // Metti una stellina o palloncino premio in una corsia libera!
  const freeLanes = allLanes.filter((l) => l !== obstacleLane);
  const prizeLane = freeLanes[Math.floor(Math.random() * freeLanes.length)];
  const isStar = Math.random() < 0.58;
  const balloonColors = ['#E85349', '#F9C74F', '#43AA65', '#9B5DE5', '#F472B6'];
  runnerObjects.push({
    lane: prizeLane,
    z: 0.02,
    kind: isStar ? 'star' : 'balloon',
    color: balloonColors[Math.floor(Math.random() * balloonColors.length)],
    hit: false
  });
}

function drawVehicle3DRear(ctx, vehKey, cx, cy, tiltRad) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tiltRad);

  // Ombra morbida sotto il mezzo
  ctx.fillStyle = 'rgba(20, 30, 45, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 38, vehKey === 'aereo' ? 68 : 54, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  if (vehKey === 'moto') {
    // Ruota posteriore larga
    ctx.fillStyle = '#2B2D42';
    ctx.beginPath();
    ctx.roundRect(-16, 4, 32, 42, 12);
    ctx.fill();
    // Marmitte cromate
    ctx.fillStyle = '#CFD8DC';
    ctx.fillRect(-26, 14, 9, 20);
    ctx.fillRect(17, 14, 9, 20);
    // Carena rossa sportiva
    ctx.fillStyle = '#E85349';
    ctx.strokeStyle = '#2D231E';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(-24, -22, 48, 34, 16);
    ctx.fill();
    ctx.stroke();
    // Fanale posteriore luminoso
    ctx.fillStyle = '#FFE66D';
    ctx.beginPath();
    ctx.roundRect(-11, -12, 22, 9, 4);
    ctx.fill();
    // Manubrio
    ctx.strokeStyle = '#2B2D42';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-36, -28);
    ctx.lineTo(36, -28);
    ctx.stroke();
    // Pilota simpatico con casco azzurro
    ctx.fillStyle = '#3298DC';
    ctx.strokeStyle = '#2D231E';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, -46, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-14, -52, 28, 7);
  } else if (vehKey === 'auto') {
    // Ruote posteriori
    ctx.fillStyle = '#2B2D42';
    ctx.beginPath();
    ctx.roundRect(-58, 8, 22, 34, 7);
    ctx.roundRect(36, 8, 22, 34, 7);
    ctx.fill();
    // Carrozzeria Auto Blu arrotondata
    ctx.fillStyle = '#3298DC';
    ctx.strokeStyle = '#2D231E';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.roundRect(-54, -22, 108, 48, 18);
    ctx.fill();
    ctx.stroke();
    // Tettuccio e lunotto posteriore
    ctx.fillStyle = '#72EFDD';
    ctx.beginPath();
    ctx.roundRect(-38, -48, 76, 30, 14);
    ctx.fill();
    ctx.stroke();
    // Fari posteriori rossi + targa DINO
    ctx.fillStyle = '#E85349';
    ctx.beginPath();
    ctx.roundRect(-46, -8, 20, 12, 5);
    ctx.roundRect(26, -8, 20, 12, 5);
    ctx.fill();
    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(-16, 4, 32, 13);
  } else if (vehKey === 'bus') {
    // Ruote gemelle del Bus
    ctx.fillStyle = '#2B2D42';
    ctx.beginPath();
    ctx.roundRect(-60, 14, 22, 32, 6);
    ctx.roundRect(38, 14, 22, 32, 6);
    ctx.fill();
    // Grande Scuolabus Giallo Allegro
    ctx.fillStyle = '#F9C74F';
    ctx.strokeStyle = '#2D231E';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-58, -68, 116, 94, 18);
    ctx.fill();
    ctx.stroke();
    // Striscia arancione e paraurti
    ctx.fillStyle = '#F68B2C';
    ctx.fillRect(-56, -12, 112, 12);
    ctx.fillStyle = '#4A5568';
    ctx.beginPath();
    ctx.roundRect(-60, 18, 120, 12, 6);
    ctx.fill();
    // Grande finestrino posteriore azzurro
    ctx.fillStyle = '#BDE0FE';
    ctx.beginPath();
    ctx.roundRect(-42, -54, 84, 34, 10);
    ctx.fill();
    ctx.stroke();
    // Luci posteriori
    ctx.fillStyle = '#E85349';
    ctx.beginPath();
    ctx.arc(-42, 6, 8, 0, Math.PI * 2);
    ctx.arc(42, 6, 8, 0, Math.PI * 2);
    ctx.fill();
  } else if (vehKey === 'aereo') {
    // Scie bianche morbide sulle punte delle ali
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-78, 4);
    ctx.lineTo(-82, 34);
    ctx.moveTo(78, 4);
    ctx.lineTo(82, 34);
    ctx.stroke();

    // Grandi Ali Bianche e Rosse
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#2D231E';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.roundRect(-88, -14, 176, 24, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#E85349';
    ctx.beginPath();
    ctx.arc(-68, -2, 8, 0, Math.PI * 2);
    ctx.arc(68, -2, 8, 0, Math.PI * 2);
    ctx.fill();

    // Fusoliera Azzurra Tonda
    ctx.fillStyle = '#3298DC';
    ctx.beginPath();
    ctx.ellipse(0, -4, 28, 36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Timone di coda verticale con stellina gialla
    ctx.fillStyle = '#F9C74F';
    ctx.beginPath();
    ctx.moveTo(-8, -16);
    ctx.lineTo(0, -56);
    ctx.lineTo(8, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Elica rotante anteriore/superiore
    ctx.save();
    ctx.translate(0, -40);
    ctx.rotate(runnerPropAngle);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
    ctx.fillRect(-34, -4, 68, 8);
    ctx.restore();
  }

  ctx.restore();
}

function drawRunnerObject3D(ctx, obj) {
  const pt = projectTrackPoint(obj.lane, obj.z);
  const s = pt.scale;
  ctx.save();
  ctx.translate(pt.x, pt.y);
  ctx.scale(s, s);

  if (obj.kind === 'star') {
    drawStarShapeFh(ctx, 0, -24, 5, 28, 13, '#F9C74F', runnerRoadPhase * 2);
  } else if (obj.kind === 'balloon') {
    ctx.strokeStyle = '#555';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(0, 14);
    ctx.stroke();
    ctx.fillStyle = obj.color;
    ctx.strokeStyle = '#2D231E';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, -28, 22, 27, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (obj.kind === 'cone') {
    // Birillo morbido arancione e bianco
    ctx.fillStyle = '#F68B2C';
    ctx.strokeStyle = '#2D231E';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-22, 4);
    ctx.lineTo(-6, -42);
    ctx.lineTo(6, -42);
    ctx.lineTo(22, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-12, -22, 24, 9);
  } else if (obj.kind === 'puddle') {
    ctx.fillStyle = '#48CAE4';
    ctx.strokeStyle = '#90E0EF';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, -2, 38, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (obj.kind === 'cloud') {
    drawCloudFh(ctx, 0, -20, 0.92, 'rgba(255, 255, 255, 0.96)');
  }

  ctx.restore();
}

function drawRunnerSceneFrame() {
  if (!runnerCtx) return;
  const ctx = runnerCtx;
  const isSky = RUNNER_VEHICLES[runnerVehicleKey].isSky;
  ctx.clearRect(0, 0, RUNNER_W, RUNNER_H);

  if (isSky) {
    // Cielo luminoso ad alta quota per l'Aereo!
    const skyGrad = ctx.createLinearGradient(0, 0, 0, RUNNER_H);
    skyGrad.addColorStop(0, '#48CAE4');
    skyGrad.addColorStop(0.5, '#ADE8F4');
    skyGrad.addColorStop(1, '#CAF0F8');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, RUNNER_W, RUNNER_H);

    // Sole e grande arcobaleno lontano
    ctx.fillStyle = '#FFD166';
    ctx.beginPath();
    ctx.arc(610, 74, 40, 0, Math.PI * 2);
    ctx.fill();
    drawCloudFh(ctx, 135, 86, 1.0);
    drawCloudFh(ctx, 430, 66, 0.85);

    // Pista celeste traslucida a 3 corsie nel cielo
    ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
    ctx.beginPath();
    ctx.moveTo(RUNNER_W / 2 - 46, RUNNER_HORIZON_Y);
    ctx.lineTo(RUNNER_W / 2 + 46, RUNNER_HORIZON_Y);
    ctx.lineTo(RUNNER_W / 2 + 310, RUNNER_H);
    ctx.lineTo(RUNNER_W / 2 - 310, RUNNER_H);
    ctx.closePath();
    ctx.fill();
  } else {
    // Cielo + Prato Verde Soleggiato per Moto, Auto e Bus!
    const skyG = ctx.createLinearGradient(0, 0, 0, RUNNER_HORIZON_Y);
    skyG.addColorStop(0, '#8ECAE6');
    skyG.addColorStop(1, '#E0F7FA');
    ctx.fillStyle = skyG;
    ctx.fillRect(0, 0, RUNNER_W, RUNNER_HORIZON_Y + 4);

    ctx.fillStyle = '#FFD166';
    ctx.beginPath();
    ctx.arc(600, 68, 38, 0, Math.PI * 2);
    ctx.fill();
    drawCloudFh(ctx, 145, 76, 0.95);
    drawCloudFh(ctx, 410, 58, 0.8);

    // Colline e Prato laterale
    const grassG = ctx.createLinearGradient(0, RUNNER_HORIZON_Y, 0, RUNNER_H);
    grassG.addColorStop(0, '#95D5B2');
    grassG.addColorStop(1, '#52B788');
    ctx.fillStyle = grassG;
    ctx.fillRect(0, RUNNER_HORIZON_Y, RUNNER_W, RUNNER_H - RUNNER_HORIZON_Y);

    // Cordoli esterni bianco-rossi della pista
    ctx.fillStyle = '#E85349';
    ctx.beginPath();
    ctx.moveTo(RUNNER_W / 2 - 52, RUNNER_HORIZON_Y);
    ctx.lineTo(RUNNER_W / 2 + 52, RUNNER_HORIZON_Y);
    ctx.lineTo(RUNNER_W / 2 + 332, RUNNER_H);
    ctx.lineTo(RUNNER_W / 2 - 332, RUNNER_H);
    ctx.closePath();
    ctx.fill();

    // Asfalto grigio morbido a 3 corsie in prospettiva 3D
    ctx.fillStyle = '#4A5568';
    ctx.beginPath();
    ctx.moveTo(RUNNER_W / 2 - 46, RUNNER_HORIZON_Y);
    ctx.lineTo(RUNNER_W / 2 + 46, RUNNER_HORIZON_Y);
    ctx.lineTo(RUNNER_W / 2 + 310, RUNNER_H);
    ctx.lineTo(RUNNER_W / 2 - 310, RUNNER_H);
    ctx.closePath();
    ctx.fill();
  }

  // Strisce bianche animate che dividono le 3 corsie (stile Temple Run!)
  ctx.strokeStyle = isSky ? 'rgba(255,255,255,0.85)' : '#FFFDF7';
  ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const z1 = ((i / 9) + runnerRoadPhase) % 1;
    const z2 = Math.min(1, z1 + 0.055);
    if (z2 <= z1) continue;

    [-0.5, 0.5].forEach((dividerOffset) => {
      // dividerOffset -0.5 separa corsia 0 e 1; +0.5 separa corsia 1 e 2
      const p1 = projectTrackPoint(1 + dividerOffset, z1);
      const p2 = projectTrackPoint(1 + dividerOffset, z2);
      ctx.lineWidth = Math.max(2, 6 * p1.scale);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    });
  }

  // Alberelli / Nuvolette ai lati della pista che sfrecciano in prospettiva
  runnerSideScenery.forEach((sc) => {
    const pt = projectTrackPoint(sc.side < 0 ? -0.65 : 2.65, sc.z);
    ctx.save();
    ctx.translate(pt.x, pt.y);
    ctx.scale(pt.scale, pt.scale);
    if (isSky) {
      drawCloudFh(ctx, 0, -15, 0.75, 'rgba(255,255,255,0.85)');
    } else {
      ctx.fillStyle = '#7F5539';
      ctx.fillRect(-7, -36, 14, 38);
      ctx.fillStyle = '#2D6A4F';
      ctx.beginPath();
      ctx.arc(0, -52, 28, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  });

  // Disegna oggetti in ordine di profondità (dal più lontano al più vicino)
  const sortedObjs = [...runnerObjects].sort((a, b) => a.z - b.z);
  sortedObjs.forEach((obj) => {
    if (!obj.hit) {
      drawRunnerObject3D(ctx, obj);
    }
  });

  // Disegna il veicolo del bambino nella corsia corrente
  const playerPt = projectTrackPoint(runnerVisualLane, 0.88);
  const steerTilt = (runnerTargetLane - runnerVisualLane) * 0.25 + Math.sin(runnerBumpWobble) * 0.14;
  const engineBounce = runnerIsPlaying ? Math.sin(runnerRoadPhase * Math.PI * 8) * 2.2 : 0;
  drawVehicle3DRear(ctx, runnerVehicleKey, playerPt.x, RUNNER_PLAYER_Y + engineBounce, steerTilt);

  // Testi flottanti ("+1 ⭐", "Splash!")
  for (let i = runnerFloatTexts.length - 1; i >= 0; i--) {
    const ft = runnerFloatTexts[i];
    ctx.save();
    ctx.globalAlpha = Math.max(0, ft.life);
    ctx.font = '700 24px Fredoka, sans-serif';
    ctx.fillStyle = ft.color;
    ctx.textAlign = 'center';
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }

  // Messaggio invito gentile quando il gioco è in pausa
  if (!runnerIsPlaying) {
    ctx.save();
    ctx.fillStyle = 'rgba(28, 38, 56, 0.52)';
    ctx.beginPath();
    ctx.roundRect(RUNNER_W / 2 - 210, RUNNER_H / 2 - 44, 420, 88, 26);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 24px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('▶️ Tocca la strada o premi "Parti!"', RUNNER_W / 2, RUNNER_H / 2 - 4);
    ctx.font = '600 17px Nunito, sans-serif';
    ctx.fillText('Scorri col dito tra le 3 corsie!', RUNNER_W / 2, RUNNER_H / 2 + 26);
    ctx.restore();
  }
}

function stepRunnerGameLoop() {
  if (!runnerIsPlaying) {
    runnerRafId = null;
    return;
  }

  // Velocità dolce e adatta ai bambini piccoli
  const speed = 0.0082;
  runnerRoadPhase = (runnerRoadPhase + speed * 1.4) % 1;
  runnerPropAngle += 0.45;
  runnerVisualLane += (runnerTargetLane - runnerVisualLane) * 0.18;

  if (runnerBumpWobble > 0) {
    runnerBumpWobble = Math.max(0, runnerBumpWobble - 0.35);
  }

  // Aggiorna alberi/nuvole laterali
  runnerSideScenery.forEach((sc) => {
    sc.z += speed;
    if (sc.z > 1.05) sc.z -= 1.05;
  });

  // Genera regolarmente stelline e birilli morbidi
  runnerSpawnTimer += 1;
  if (runnerSpawnTimer >= 58) {
    runnerSpawnTimer = 0;
    spawnRunnerWave();
  }

  // Aggiorna oggetti nelle 3 corsie e controlla collisioni gentili
  for (let i = runnerObjects.length - 1; i >= 0; i--) {
    const obj = runnerObjects[i];
    obj.z += speed;

    if (!obj.hit && obj.z >= 0.83 && obj.z <= 0.94) {
      if (Math.abs(runnerVisualLane - obj.lane) < 0.42) {
        obj.hit = true;
        const pt = projectTrackPoint(obj.lane, 0.88);

        if (obj.kind === 'star' || obj.kind === 'balloon') {
          runnerScore += 1;
          document.getElementById('runner-score-count').textContent = String(runnerScore);
          playSfxTone(659.25, 0, 0.22);
          playSfxTone(880.0, 0.1, 0.26);
          if (runnerScore % 5 === 0) addStar(1);
          runnerFloatTexts.push({ x: pt.x, y: pt.y - 45, text: '+1 ⭐', color: '#FFE66D', life: 1.0 });
        } else {
          // Ostacolo morbido non punitivo: piccolo rimbalzo buffo o splash reale!
          runnerBumpWobble = Math.PI * 2;
          if (obj.kind === 'puddle' && sfxEnabled) {
            try {
              runnerSplashAudio.currentTime = 0;
              runnerSplashAudio.play().catch(() => {});
            } catch (_) {}
            runnerFloatTexts.push({ x: pt.x, y: pt.y - 45, text: '💦 Splash!', color: '#90E0EF', life: 1.0 });
          } else {
            playSfxTone(392.0, 0, 0.22);
            runnerFloatTexts.push({ x: pt.x, y: pt.y - 45, text: obj.kind === 'cloud' ? '☁️ Puff!' : '🚧 Ops!', color: '#FFD166', life: 1.0 });
          }
        }
      }
    }

    if (obj.z > 1.12) {
      runnerObjects.splice(i, 1);
    }
  }

  for (let i = runnerFloatTexts.length - 1; i >= 0; i--) {
    runnerFloatTexts[i].y -= 1.5;
    runnerFloatTexts[i].life -= 0.03;
    if (runnerFloatTexts[i].life <= 0) runnerFloatTexts.splice(i, 1);
  }

  drawRunnerSceneFrame();
  runnerRafId = requestAnimationFrame(stepRunnerGameLoop);
}

function initRunner3LaneGame() {
  runnerCanvas = document.getElementById('runner-canvas');
  if (!runnerCanvas) return;
  runnerCtx = runnerCanvas.getContext('2d');

  // Prepara 8 elementi scenografici laterali
  runnerSideScenery = [];
  for (let i = 0; i < 8; i++) {
    runnerSideScenery.push({
      side: i % 2 === 0 ? -1 : 1,
      z: (i / 8)
    });
  }

  // Bottoni scelta mezzo (Moto, Auto, Bus, Aereo)
  document.querySelectorAll('.runner-veh-btn').forEach((btn) => {
    btn.addEventListener('click', () => selectRunnerVehicle(btn.dataset.vehicle, true));
  });

  // Parti / Pausa + Rombo Vero + Clacson Vero + Sinistra / Destra
  document.getElementById('btn-runner-toggle-play').addEventListener('click', () => {
    if (runnerIsPlaying) pauseRunnerGame();
    else startRunnerGame();
  });

  document.getElementById('btn-runner-rev').addEventListener('click', () => {
    playRunnerVehicleOneShot('start');
  });

  document.getElementById('btn-runner-horn').addEventListener('click', () => {
    playRunnerVehicleOneShot('horn');
  });

  document.getElementById('btn-runner-left').addEventListener('click', () => {
    if (!runnerIsPlaying) startRunnerGame();
    steerRunnerLane(-1, false);
  });

  document.getElementById('btn-runner-right').addEventListener('click', () => {
    if (!runnerIsPlaying) startRunnerGame();
    steerRunnerLane(1, false);
  });

  // Swipe Sinistra/Destra + Tocco diretto sulle 3 corsie (compatibile anche con rotazione 90° Orizzontale!)
  let touchStartLocalX = null;
  let swiped = false;

  runnerCanvas.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    const uv = getElementLocalUV(runnerCanvas, ev);
    touchStartLocalX = uv.u * uv.localW;
    swiped = false;
    if (!runnerIsPlaying) {
      startRunnerGame();
    }
  });

  runnerCanvas.addEventListener('pointermove', (ev) => {
    if (touchStartLocalX === null || swiped) return;
    const uv = getElementLocalUV(runnerCanvas, ev);
    const dx = uv.u * uv.localW - touchStartLocalX;
    if (Math.abs(dx) >= 28) {
      swiped = true;
      steerRunnerLane(dx > 0 ? 1 : -1, false);
    }
  });

  runnerCanvas.addEventListener('pointerup', (ev) => {
    if (touchStartLocalX !== null && !swiped) {
      const uv = getElementLocalUV(runnerCanvas, ev);
      const tappedLane = uv.u < 0.34 ? 0 : uv.u > 0.66 ? 2 : 1;
      steerRunnerLane(tappedLane, true);
    }
    touchStartLocalX = null;
  });

  // Frecce tastiera su PC
  window.addEventListener('keydown', (ev) => {
    const panel = document.getElementById('panel-corsa');
    if (!panel || !panel.classList.contains('is-visible')) return;
    if (ev.key === 'ArrowLeft') {
      ev.preventDefault();
      if (!runnerIsPlaying) startRunnerGame();
      steerRunnerLane(-1, false);
    } else if (ev.key === 'ArrowRight') {
      ev.preventDefault();
      if (!runnerIsPlaying) startRunnerGame();
      steerRunnerLane(1, false);
    } else if (ev.key === ' ') {
      ev.preventDefault();
      playRunnerVehicleOneShot('horn');
    }
  });

  selectRunnerVehicle('moto', false);
  drawRunnerSceneFrame();
}

/* ==========================================================================
   ATTIVITÀ 9 & 10: Bowling 10 Birilli, Mini Biliardo 6 Buche & Calcio di Rigore
   Con Veri Suoni Registrati (.mp3) Polifonici Indipendenti (sfxEnabled) + OLA!
   ========================================================================== */

const SPORT_SOUND_FILES = {
  bowling_roll: 'sounds/bowling_roll.mp3',
  bowling_strike: 'sounds/bowling_strike.mp3',
  biliardo_cue: 'sounds/biliardo_cue.mp3',
  biliardo_clack: 'sounds/biliardo_clack.mp3',
  biliardo_pocket: 'sounds/biliardo_pocket.mp3',
  calcio_whistle: 'sounds/calcio_whistle.mp3',
  calcio_kick: 'sounds/calcio_kick.mp3',
  calcio_goal_ola: 'sounds/calcio_goal_ola.mp3',
  calcio_save: 'sounds/calcio_save.mp3',
  puzzle_pickup: 'sounds/puzzle_pickup.mp3',
  puzzle_slide: 'sounds/puzzle_slide.mp3',
  puzzle_snap: 'sounds/puzzle_snap.mp3',
  puzzle_drop: 'sounds/puzzle_drop.mp3',
  puzzle_win: 'sounds/puzzle_win.mp3'
};

const sportRawBytes = new Map();
const sportDecodedBuffers = new Map();
const sportDecodingSet = new Set();
const sportFallbackTags = new Map();
const activeSportSources = new Set();
const activeSportHtmlClones = new Set();

function decodePendingSportsBuffers() {
  if (!audioCtx) return;
  sportRawBytes.forEach((buf, key) => {
    if (sportDecodedBuffers.has(key) || sportDecodingSet.has(key)) return;
    sportDecodingSet.add(key);
    try {
      audioCtx.decodeAudioData(
        buf.slice(0),
        (decoded) => {
          sportDecodedBuffers.set(key, decoded);
          sportDecodingSet.delete(key);
        },
        () => {
          sportDecodingSet.delete(key);
        }
      );
    } catch (_) {
      sportDecodingSet.delete(key);
    }
  });
}

function preloadSportsSounds() {
  Object.entries(SPORT_SOUND_FILES).forEach(([key, url]) => {
    const tag = new Audio();
    tag.preload = 'auto';
    tag.src = url;
    sportFallbackTags.set(key, tag);

    fetch(url)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((buf) => {
        if (!buf) return;
        sportRawBytes.set(key, buf);
        if (audioCtx) decodePendingSportsBuffers();
      })
      .catch(() => {});
  });
}

function stopSportsAudioAll() {
  activeSportSources.forEach((src) => {
    try {
      src.stop(0);
    } catch (_) {}
  });
  activeSportSources.clear();

  activeSportHtmlClones.forEach((clone) => {
    try {
      clone.pause();
    } catch (_) {}
  });
  activeSportHtmlClones.clear();
}

function playSportSound(key, volume = 0.88, playbackRate = 1.0) {
  if (!sfxEnabled) return;
  ensureAudioContext();
  decodePendingSportsBuffers();

  const safeVol = Math.max(0.05, Math.min(1.0, volume));
  const decoded = sportDecodedBuffers.get(key);

  if (audioCtx && decoded) {
    try {
      const src = audioCtx.createBufferSource();
      const gain = audioCtx.createGain();
      src.buffer = decoded;
      src.playbackRate.value = playbackRate;
      gain.gain.value = safeVol;
      src.connect(gain);
      gain.connect(audioCtx.destination);
      activeSportSources.add(src);
      src.onended = () => activeSportSources.delete(src);
      src.start(0);
      return;
    } catch (_) {}
  }

  const baseTag = sportFallbackTags.get(key);
  if (baseTag) {
    try {
      const clone = baseTag.cloneNode();
      clone.volume = safeVol;
      activeSportHtmlClones.add(clone);
      clone.onended = () => activeSportHtmlClones.delete(clone);
      const p = clone.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => activeSportHtmlClones.delete(clone));
      }
    } catch (_) {}
  }
}

/* --------------------------------------------------------------------------
   Attivazione Pannelli Indipendenti: Bowling (#panel-bowling) e Biliardo (#panel-biliardo)
   -------------------------------------------------------------------------- */

function activateBowlingPanel(announce = true) {
  requestAnimationFrame(() => {
    drawBowlingScene();
  });
  if (announce) {
    speakItalian('Pista da Bowling! Fai rotolare la palla per abbattere tutti i dieci birilli!');
  }
}

function activateBiliardoPanel(announce = true) {
  requestAnimationFrame(() => {
    syncBiliardoPowerUI(0, bilPresetPowerPct);
    drawBiliardoScene();
  });
  if (announce) {
    speakItalian('Tavolo da Biliardo! Trascina sul panno per mirare e tira giù la barra della stecca per imbucare le bilie!');
  }
}

/* --------------------------------------------------------------------------
   GIOCO 9A: BOWLING REALISTICO 10 BIRILLI
   (Pista 39 Listelli + Zona Oliata/Backend Hook + Canalette Vere + Fisica Rigida 8x
    + Sponde Kickback "Messenger" + Spazzatrice Meccanica + Tabellone 10 Frame)
   -------------------------------------------------------------------------- */

const BOWL_W = 840;
const BOWL_H = 540;
const BOWL_SUBSTEPS = 8;

// Coordinate fisiche in unità di mezza-corsia (1.0 = 20.75 pollici = 52.7 cm)
const BOWL_BALL_R = 0.205;         // Raggio palla regolamentare (4.25")
const BOWL_PIN_R = 0.115;          // Raggio pancia birillo in piedi (2.38")
const BOWL_PIN_TUMBLE_R = 0.212;   // Raggio spazzata reale birillo da 15" inclinato in volo
const BOWL_BALL_MASS = 6.80;       // Palla 15 lb (6.80 kg)
const BOWL_PIN_MASS = 1.53;        // Birillo in acero (1.53 kg)

const BOWL_STANCE_S = 0.55;        // Posizione palla sulla pedana
const BOWL_FOUL_S = 1.45;          // Linea di fallo con fotocellula
const BOWL_ARROWS_S = 5.65;        // 7 Frecce di mira (Rangefinders)
const BOWL_OIL_END_S = 11.20;      // Fine olio (39 ft) -> inizio Backend asciutto!
const BOWL_HEADPIN_S = 15.20;      // Birillo #1 (60 ft)
const BOWL_TAILPLANK_S = 17.38;    // Fine piano birilli -> caduta nella fossa (Pit)
const BOWL_PIT_BACK_S = 18.35;     // Telo ammortizzante di fondo
const BOWL_KICKBACK_X = 1.34;      // Sponde laterali "Kickback" zona birilli

// Posizioni regolamentari triangolo equilatero USBC (distanza 12" = 0.578 unità)
const BOWL_RACK_COORDS = [
  { num: 1, x: 0.000, s: 15.200 },
  { num: 2, x: -0.289, s: 15.701 },
  { num: 3, x: 0.289, s: 15.701 },
  { num: 4, x: -0.578, s: 16.202 },
  { num: 5, x: 0.000, s: 16.202 },
  { num: 6, x: 0.578, s: 16.202 },
  { num: 7, x: -0.867, s: 16.703 },
  { num: 8, x: -0.289, s: 16.703 },
  { num: 9, x: 0.289, s: 16.703 },
  { num: 10, x: 0.867, s: 16.703 }
];

// Grafo diagonale tra file per rilevamento ufficiale degli SPLIT
const BOWL_SPLIT_ADJ = {
  1: [2, 3],
  2: [1, 4, 5],
  3: [1, 5, 6],
  4: [2, 7, 8],
  5: [2, 3, 8, 9],
  6: [3, 9, 10],
  7: [4],
  8: [4, 5],
  9: [5, 6],
  10: [6]
};

const BOWL_SPIN_MODES = [
  { key: 'straight', label: '⬆️ Giro: Dritto', hookVal: 0.0 },
  { key: 'hookLeft', label: '↰ Giro: Hook SX', hookVal: -1.0 },
  { key: 'hookRight', label: '↱ Giro: Hook DX', hookVal: 1.0 }
];

const BOWL_POWER_PRESETS = [
  { key: 'soft', label: '⚡ Forza: Giro+ (22 km/h)', kmh: 22, vs: 0.128 },
  { key: 'med', label: '⚡ Forza: Media (27 km/h)', kmh: 27, vs: 0.158 },
  { key: 'hard', label: '⚡ Forza: Forte (33 km/h)', kmh: 33, vs: 0.192 }
];

let bowlCanvas = null;
let bowlCtx = null;
let bowlBallColor = '#D93829';
let bowlBallCoreColor = '#FF7A59';
let bowlSpinIdx = 0;   // Default all'apertura: Dritto senza Hook!
let bowlPowerIdx = 1;  // Default: 27 km/h
let bowlStartX = 0.0;  // Default: centrata sulla pedana davanti al birillo #1
let bowlAimSlope = 0.0; // Default: mira perfettamente dritta senza inclinazione
let bowlLastShotKmh = 27;

let bowlStrikesTotal = 0;
let bowlFrames = []; // 10 frame: { rolls: number[], isSplit: boolean }
let bowlCurrentFrame = 0; // 0..9
let bowlGameOver = false;
let bowlPreRollStanding = 10;

// Macchina a stati pista: 'aim' | 'rolling' | 'settling' | 'sweeping'
let bowlPhase = 'aim';
let bowlSettleFrames = 0;
let bowlSweepTimer = 0; // 0..1 animazione barra spazzatrice meccanica
let bowlSweepAction = 'spare'; // 'spare' (pulisce solo i caduti) | 'full' (nuovo rack da 10)
let bowlFoulFlash = 0;
let bowlLastClackMs = 0;

let bowlPins = [];
let bowlBall = {
  active: false,
  x: 0.0,
  s: BOWL_STANCE_S,
  vx: 0,
  vs: 0,
  hookSpin: 0.0,
  rollPitch: 0,
  rollYaw: 0.0,
  inGutter: 0,    // 0 = in pista, -1 = canaletta SX, +1 = canaletta DX
  gutterDrop: 0,  // 0..1 affondamento visivo nella canaletta
  inPit: false,
  hitAnyPin: false
};

let bowlParticles = [];
let bowlBannerText = '';
let bowlBannerSub = '';
let bowlBannerTimer = 0;
let bowlRafId = null;
let bowlAutoResetTimer = null;

function syncBowlingSpinButtonsUI() {
  const mode = BOWL_SPIN_MODES[bowlSpinIdx] || BOWL_SPIN_MODES[0];
  const shortLabels = { straight: '⬆️ Dritto', hookLeft: '↰ Hook SX', hookRight: '↱ Hook DX' };
  const btnBowlSpin = document.getElementById('btn-bowl-spin');
  const btnBowlSpinFs = document.getElementById('btn-bowl-spin-fs');
  if (btnBowlSpin) {
    btnBowlSpin.textContent = mode.label;
    btnBowlSpin.classList.toggle('is-active', mode.hookVal !== 0);
  }
  if (btnBowlSpinFs) {
    btnBowlSpinFs.textContent = shortLabels[mode.key] || mode.label;
  }
}

// Proiezione prospettica 3D continua (x in mezze-corsie, s in profondità 0..18.5)
function projectBowlAlley(x, s, yLift = 0) {
  const u = Math.max(-0.04, Math.min(1.04, s / 18.4));
  const depth = 1.0 + 1.66 * Math.pow(Math.max(0, u), 0.82);
  const persp = 1.0 / depth; // 1.00 sulla pedana -> 0.414 sul birillo 1 -> 0.376 fondo fossa
  const halfLaneW = 282 * persp;
  const baseScreenY = 162 + 346 * ((persp - 0.376) / (1.0 - 0.376));
  const screenX = BOWL_W / 2 + x * halfLaneW;
  const screenY = baseScreenY - yLift * halfLaneW;
  return { x: screenX, y: screenY, halfLaneW, scale: persp };
}

// Inversa analitica dallo schermo (cx, cy) alle coordinate fisiche (x, s) della pista
function unprojectScreenToBowl(cx, cy) {
  const normPersp = Math.max(0.001, Math.min(1.0, (cy - 162) / 346));
  const persp = 0.376 + normPersp * (1.0 - 0.376);
  const depth = 1.0 / persp;
  const u = Math.pow(Math.max(0, (depth - 1.0) / 1.66), 1 / 0.82);
  const s = u * 18.4;
  const halfLaneW = 282 * persp;
  const x = (cx - BOWL_W / 2) / halfLaneW;
  return { x, s };
}

function createFreshBowlingRack() {
  bowlPins = BOWL_RACK_COORDS.map((rc) => ({
    num: rc.num,
    homeX: rc.x,
    homeS: rc.s,
    x: rc.x,
    s: rc.s,
    vx: 0,
    vs: 0,
    yLift: 0,
    vyLift: 0,
    tilt: 0,
    vTilt: 0,
    tiltDir: 0,
    wobblePhase: 0,
    wobbleAmp: 0,
    inPit: false,
    pitDrop: 0,
    fallen: false,
    swept: false
  }));
  bowlPreRollStanding = 10;
}

function positionBallAtStance() {
  bowlBall.active = false;
  bowlBall.x = bowlStartX;
  bowlBall.s = BOWL_STANCE_S;
  bowlBall.vx = 0;
  bowlBall.vs = 0;
  bowlBall.inGutter = 0;
  bowlBall.gutterDrop = 0;
  bowlBall.inPit = false;
  bowlBall.hitAnyPin = false;
  bowlBall.rollPitch = 0.25;
  bowlBall.rollYaw = BOWL_SPIN_MODES[bowlSpinIdx].hookVal * -0.35;
}

// Avvia una nuova partita regolamentare completa da 10 Frame (mantiene anche il nome storico resetBowlingPins)
function resetBowlingPins() {
  if (bowlAutoResetTimer) {
    clearTimeout(bowlAutoResetTimer);
    bowlAutoResetTimer = null;
  }
  bowlFrames = Array.from({ length: 10 }, () => ({ rolls: [], isSplit: false }));
  bowlCurrentFrame = 0;
  bowlGameOver = false;
  bowlPhase = 'aim';
  bowlSpinIdx = 0;    // Parte sempre Dritto senza Hook!
  bowlStartX = 0.0;   // Palla centrata davanti al birillo #1
  bowlAimSlope = 0.0; // Mira dritta
  bowlSweepTimer = 0;
  bowlBannerText = '';
  bowlBannerSub = '';
  bowlBannerTimer = 0;
  syncBowlingSpinButtonsUI();
  createFreshBowlingRack();
  positionBallAtStance();
  updateBowlingHUD();
  drawBowlingScene();
}

// Rileva se i birilli rimasti in piedi formano uno SPLIT ufficiale USBC
function detectBowlingSplit(standingNums) {
  if (standingNums.length < 2) return false;
  if (standingNums.includes(1)) return false; // Se c'è il birillo 1 non è mai Split!
  const set = new Set(standingNums);
  const visited = new Set();
  const queue = [standingNums[0]];
  visited.add(standingNums[0]);
  while (queue.length > 0) {
    const cur = queue.shift();
    (BOWL_SPLIT_ADJ[cur] || []).forEach((nb) => {
      if (set.has(nb) && !visited.has(nb)) {
        visited.add(nb);
        queue.push(nb);
      }
    });
  }
  return visited.size < standingNums.length;
}

// Calcola punteggi cumulativi ufficiali USBC sui 10 Frame (Strike = 10 + 2 tiri, Spare = 10 + 1 tiro)
function computeBowlingScorecard() {
  const flatRolls = [];
  const frameRollStart = [];
  for (let f = 0; f < 10; f++) {
    frameRollStart.push(flatRolls.length);
    bowlFrames[f].rolls.forEach((r) => flatRolls.push(r));
  }

  const cumulative = Array(10).fill(null);
  let running = 0;
  let liveProvisional = 0;

  for (let f = 0; f < 10; f++) {
    const fr = bowlFrames[f];
    if (fr.rolls.length === 0) continue;
    const idx = frameRollStart[f];

    if (f < 9) {
      if (fr.rolls[0] === 10) {
        // Strike
        const b1 = flatRolls[idx + 1];
        const b2 = flatRolls[idx + 2];
        liveProvisional += 10 + (b1 ?? 0) + (b2 ?? 0);
        if (b1 !== undefined && b2 !== undefined) {
          running += 10 + b1 + b2;
          cumulative[f] = running;
        }
      } else if (fr.rolls.length >= 2) {
        const sum2 = fr.rolls[0] + fr.rolls[1];
        if (sum2 === 10) {
          // Spare
          const b1 = flatRolls[idx + 2];
          liveProvisional += 10 + (b1 ?? 0);
          if (b1 !== undefined) {
            running += 10 + b1;
            cumulative[f] = running;
          }
        } else {
          // Open frame
          running += sum2;
          liveProvisional += sum2;
          cumulative[f] = running;
        }
      } else {
        liveProvisional += fr.rolls[0];
      }
    } else {
      // 10° Frame (fino a 3 lanci in caso di Strike o Spare)
      const sum10 = fr.rolls.reduce((a, b) => a + b, 0);
      liveProvisional += sum10;
      const is10Done =
        (fr.rolls[0] === 10 && fr.rolls.length === 3) ||
        (fr.rolls.length >= 2 && fr.rolls[0] + fr.rolls[1] === 10 && fr.rolls.length === 3) ||
        (fr.rolls.length === 2 && fr.rolls[0] + fr.rolls[1] < 10);
      if (is10Done) {
        running += sum10;
        cumulative[9] = running;
      }
    }
  }

  return { cumulative, totalLive: cumulative.filter((v) => v !== null).pop() ?? liveProvisional };
}

function formatRollSymbol(frameIdx, rollIdx, rolls) {
  const val = rolls[rollIdx];
  if (val === undefined) return { text: '', cls: '' };
  const fmtZero = (n) => (n === 0 ? '-' : String(n));

  if (frameIdx < 9) {
    if (rolls[0] === 10) {
      return rollIdx === 0 ? { text: '', cls: '' } : { text: 'X', cls: 'is-strike' };
    }
    if (rollIdx === 0) {
      return {
        text: fmtZero(val),
        cls: bowlFrames[frameIdx].isSplit ? 'is-split' : ''
      };
    }
    if (rolls[0] + rolls[1] === 10) {
      return { text: '/', cls: 'is-spare' };
    }
    return { text: fmtZero(val), cls: '' };
  }

  // 10° Frame (3 caselle)
  if (rollIdx === 0) {
    if (val === 10) return { text: 'X', cls: 'is-strike' };
    return { text: fmtZero(val), cls: bowlFrames[9].isSplit ? 'is-split' : '' };
  }
  if (rollIdx === 1) {
    if (rolls[0] === 10) {
      return val === 10 ? { text: 'X', cls: 'is-strike' } : { text: fmtZero(val), cls: '' };
    }
    if (rolls[0] + val === 10) return { text: '/', cls: 'is-spare' };
    return { text: fmtZero(val), cls: '' };
  }
  // 3° tiro del 10° frame
  if (rolls[0] === 10 && rolls[1] < 10 && rolls[1] + val === 10) {
    return { text: '/', cls: 'is-spare' };
  }
  if (val === 10) return { text: 'X', cls: 'is-strike' };
  return { text: fmtZero(val), cls: '' };
}

function renderBowlingScoreboardDOM() {
  const grid = document.getElementById('bowling-scoreboard-grid');
  if (!grid) return;

  const { cumulative, totalLive } = computeBowlingScorecard();
  let html = '';

  for (let f = 0; f < 10; f++) {
    const fr = bowlFrames[f];
    const isCur = !bowlGameOver && f === bowlCurrentFrame;
    const cumStr = cumulative[f] !== null ? String(cumulative[f]) : '';

    if (f < 9) {
      const r0 = formatRollSymbol(f, 0, fr.rolls);
      const r1 = formatRollSymbol(f, 1, fr.rolls);
      html += `
        <div class="bowl-frame-cell${isCur ? ' is-current' : ''}">
          <div class="bowl-frame-head">${f + 1}</div>
          <div class="bowl-frame-rolls">
            <span class="bowl-roll-box ${r0.cls}">${r0.text}</span>
            <span class="bowl-roll-box ${r1.cls}">${r1.text}</span>
          </div>
          <div class="bowl-frame-cum">${cumStr}</div>
        </div>`;
    } else {
      const r0 = formatRollSymbol(9, 0, fr.rolls);
      const r1 = formatRollSymbol(9, 1, fr.rolls);
      const r2 = formatRollSymbol(9, 2, fr.rolls);
      html += `
        <div class="bowl-frame-cell${isCur ? ' is-current' : ''}">
          <div class="bowl-frame-head">10</div>
          <div class="bowl-frame-rolls is-tenth">
            <span class="bowl-roll-box ${r0.cls}">${r0.text}</span>
            <span class="bowl-roll-box ${r1.cls}">${r1.text}</span>
            <span class="bowl-roll-box ${r2.cls}">${r2.text}</span>
          </div>
          <div class="bowl-frame-cum">${cumStr}</div>
        </div>`;
    }
  }

  html += `
    <div class="bowl-frame-cell is-total">
      <div class="bowl-frame-head">TOT</div>
      <div class="bowl-frame-cum">${totalLive}</div>
    </div>`;

  grid.innerHTML = html;
}

function updateBowlingHUD() {
  const downCount = bowlPins.filter((p) => p.fallen || p.swept).length;
  const scoreEl = document.getElementById('bowling-pins-score');
  const strikeEl = document.getElementById('bowling-strikes-count');
  const statusEl = document.getElementById('bowling-frame-status');
  const speedEl = document.getElementById('bowling-speed-kmh');

  if (scoreEl) scoreEl.textContent = `${downCount} / 10`;
  if (strikeEl) strikeEl.textContent = String(bowlStrikesTotal);
  if (speedEl) speedEl.textContent = `${bowlLastShotKmh} km/h`;

  if (statusEl) {
    if (bowlGameOver) {
      const { totalLive } = computeBowlingScorecard();
      statusEl.textContent = `Partita Finita: ${totalLive} pt`;
    } else {
      const rollNum = bowlFrames[bowlCurrentFrame].rolls.length + 1;
      const spareHint =
        rollNum === 2 && bowlPreRollStanding < 10 ? ' (Spare)' : rollNum === 3 ? ' (Bonus)' : '';
      statusEl.textContent = `Frame ${bowlCurrentFrame + 1}/10 • ${rollNum}° Tiro${spareHint}`;
    }
  }

  renderBowlingScoreboardDOM();
}

// Calcola la curva reale di anteprima integrando scivolamento su olio + hook sul backend asciutto!
function computeBowlingPreviewPath() {
  const pts = [];
  const preset = BOWL_POWER_PRESETS[bowlPowerIdx];
  const hookVal = BOWL_SPIN_MODES[bowlSpinIdx].hookVal;
  let px = bowlStartX;
  let ps = BOWL_STANCE_S;
  let vs = preset.vs;
  let vx = bowlAimSlope * vs;
  let inGut = false;

  pts.push({ x: px, s: ps, dry: false, gutter: false });
  for (let step = 0; step < 120; step++) {
    ps += vs;
    const oilGrip =
      ps < BOWL_OIL_END_S
        ? 0.08
        : 0.08 + 0.92 * Math.min(1, (ps - BOWL_OIL_END_S) / 1.8);
    if (!inGut) {
      vx += hookVal * 0.00112 * oilGrip;
      px += vx;
      if (Math.abs(px) > 1.02) {
        inGut = true;
        px = px > 0 ? 1.16 : -1.16;
      }
    }
    pts.push({ x: px, s: ps, dry: ps >= BOWL_OIL_END_S, gutter: inGut });
    if (ps >= 14.95) break;
  }
  return pts;
}

// Lancia la palla da bowling con velocità reale (km/h), angolo e curva (hook)!
function launchBowlingBall(customOpts = null) {
  if (bowlPhase !== 'aim') return;

  if (bowlGameOver) {
    resetBowlingPins();
  }

  const preset = BOWL_POWER_PRESETS[bowlPowerIdx];
  const baseHook = BOWL_SPIN_MODES[bowlSpinIdx].hookVal;

  const vs = customOpts && customOpts.vs ? customOpts.vs : preset.vs;
  const slope = customOpts && customOpts.slope !== undefined ? customOpts.slope : bowlAimSlope;
  const extraCurve = customOpts && customOpts.extraHook !== undefined ? customOpts.extraHook : 0;

  bowlLastShotKmh = Math.round(Math.max(18, Math.min(36, (vs / 0.158) * 27)));
  bowlPhase = 'rolling';
  bowlSettleFrames = 0;

  bowlBall.active = true;
  bowlBall.x = bowlStartX;
  bowlBall.s = BOWL_STANCE_S;
  bowlBall.vs = vs;
  bowlBall.vx = slope * vs;
  bowlBall.hookSpin = Math.max(-1.65, Math.min(1.65, baseHook + extraCurve));
  bowlBall.inGutter = 0;
  bowlBall.gutterDrop = 0;
  bowlBall.inPit = false;
  bowlBall.hitAnyPin = false;
  bowlFoulFlash = 1.0;

  updateBowlingHUD();
  playSportSound('bowling_roll', 0.88, 0.92 + (vs - 0.128) * 1.4);
  ensureBowlingAnimLoop();
}

function playPinWoodClack(intensity = 0.7) {
  const now = performance.now();
  if (now - bowlLastClackMs < 42) return;
  bowlLastClackMs = now;
  playSportSound(
    'biliardo_clack',
    Math.max(0.18, Math.min(0.88, intensity)),
    1.16 + Math.random() * 0.28
  );
}

function spawnBowlingImpactSparks(x, s, count = 16) {
  const pt = projectBowlAlley(x, s, 0.22);
  const sparkPalette = ['#FDE047', '#FB923C', '#EF4444', '#60A5FA', '#FFFFFF'];
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2 + Math.random() * 0.35;
    const spd = 2.0 + Math.random() * 5.2;
    bowlParticles.push({
      x: pt.x,
      y: pt.y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 1.8,
      color: sparkPalette[i % sparkPalette.length],
      size: 3.5 + Math.random() * 4.0,
      life: 1.0
    });
  }
}

// Motore fisico rigido sub-steppato (8 sotto-passi a frame!) per Palla, Canalette, Sponde Kickback e 10 Birilli
function stepBowlingPhysicsSubstep() {
  const dt = 1 / BOWL_SUBSTEPS;

  // 1. Dinamica Palla da Bowling (Olio -> Backend Hook -> Canalette -> Impatto Birilli)
  if (bowlBall.active) {
    if (bowlBall.inGutter !== 0) {
      // La palla è caduta nella canaletta concava: guida verso x = ±1.17 senza mai risalire in pista!
      const targetGutX = bowlBall.inGutter * 1.17;
      bowlBall.x += (targetGutX - bowlBall.x) * 0.16 * dt * 4;
      bowlBall.vx = 0;
      bowlBall.gutterDrop = Math.min(1, bowlBall.gutterDrop + 0.08 * dt * 4);
      bowlBall.vs *= Math.pow(0.996, dt);
    } else {
      // Coefficiente d'attrito reale: basso sull'olio (skid), alto sul legno asciutto in fondo (hook)!
      const oilGrip =
        bowlBall.s < BOWL_OIL_END_S
          ? 0.08
          : 0.08 + 0.92 * Math.min(1, (bowlBall.s - BOWL_OIL_END_S) / 1.8);
      bowlBall.vx += bowlBall.hookSpin * 0.00112 * oilGrip * dt;
      bowlBall.vs *= Math.pow(oilGrip > 0.4 ? 0.9975 : 0.9992, dt);
      bowlBall.x += bowlBall.vx * dt;

      // Controllo caduta nella Canaletta laterale (solo lungo la corsia prima dei birilli!)
      if (!bowlBall.hitAnyPin && Math.abs(bowlBall.x) > 1.025 && bowlBall.s < 14.95) {
        bowlBall.inGutter = bowlBall.x > 0 ? 1 : -1;
        // Tonfo cupo reale di caduta nella canaletta!
        playSportSound('biliardo_pocket', 0.72, 0.76);
      } else if (bowlBall.s >= 14.95 && Math.abs(bowlBall.x) > BOWL_KICKBACK_X - BOWL_BALL_R) {
        const sign = bowlBall.x > 0 ? 1 : -1;
        bowlBall.x = sign * (BOWL_KICKBACK_X - BOWL_BALL_R);
        bowlBall.vx = -bowlBall.vx * 0.35;
      }
    }

    bowlBall.s += bowlBall.vs * dt;
    bowlBall.rollPitch += bowlBall.vs * 3.8 * dt;
    bowlBall.rollYaw += bowlBall.hookSpin * 0.16 * dt;

    if (bowlBall.s >= BOWL_TAILPLANK_S + 0.18 && !bowlBall.inPit) {
      bowlBall.inPit = true;
    }
    if (bowlBall.s >= BOWL_PIT_BACK_S + 0.35) {
      bowlBall.active = false;
    }
  }

  // 2. Collisioni Rigide Palla (6.8 kg) -> Birilli (1.53 kg) con vera deflessione della palla (~18%)!
  if (bowlBall.active && bowlBall.inGutter === 0 && !bowlBall.inPit && bowlBall.s >= 14.65) {
    for (let i = 0; i < bowlPins.length; i++) {
      const pin = bowlPins[i];
      if (pin.swept || pin.inPit) continue;

      const pinRad = pin.tilt > 0.35 ? BOWL_PIN_TUMBLE_R * 0.85 : BOWL_PIN_R;
      const minD = BOWL_BALL_R + pinRad;
      const dx = pin.x - bowlBall.x;
      const ds = pin.s - bowlBall.s;
      const dist = Math.hypot(dx, ds);

      if (dist < minD && dist > 0.0001) {
        const nx = dx / dist;
        const ns = ds / dist;
        const overlap = minD - dist;

        const invBall = 1 / BOWL_BALL_MASS;
        const invPin = 1 / BOWL_PIN_MASS;
        const invSum = invBall + invPin;

        // Separa compenetrazione in base alle masse
        bowlBall.x -= nx * overlap * (invBall / invSum);
        bowlBall.s -= ns * overlap * (invBall / invSum);
        pin.x += nx * overlap * (invPin / invSum);
        pin.s += ns * overlap * (invPin / invSum);

        // Velocità relativa lungo la normale d'urto
        const rvx = pin.vx - bowlBall.vx;
        const rvs = pin.vs - bowlBall.vs;
        const velAlongNormal = rvx * nx + rvs * ns;

        if (velAlongNormal < 0) {
          const restitution = 0.74;
          const j = (-(1 + restitution) * velAlongNormal) / invSum;

          // La palla pesante devia leggermente (~18%), rendendo il taschino 1-3 decisivo per lo Strike!
          bowlBall.vx -= (j * nx) * invBall;
          bowlBall.vs -= (j * ns) * invBall * 0.65;

          // Il birillo in acero schizza via con energia reale + trasferimento di spin laterale della palla!
          const spinKickX = bowlBall.hookSpin * 0.018;
          pin.vx += (j * nx) * invPin + spinKickX;
          pin.vs += (j * ns) * invPin;

          const hitSpeed = Math.hypot(pin.vx, pin.vs);
          pin.tiltDir = Math.atan2(pin.vx, Math.max(0.02, pin.vs));
          pin.vTilt = Math.max(pin.vTilt, 0.09 + hitSpeed * 0.55);
          pin.vyLift = Math.max(pin.vyLift, Math.min(0.042, hitSpeed * 0.14));

          if (!bowlBall.hitAnyPin) {
            bowlBall.hitAnyPin = true;
            playSportSound('bowling_strike', 0.94, 0.96 + Math.random() * 0.08);
            spawnBowlingImpactSparks((bowlBall.x + pin.x) * 0.5, pin.s, 18);
          } else {
            playPinWoodClack(Math.min(0.9, hitSpeed * 4.5));
          }
        }
      }
    }
  }

  // 3. Collisioni Rigide Catena Birillo <-> Birillo (45 coppie, inclusi birilli "Messenger" di sponda!)
  for (let i = 0; i < bowlPins.length; i++) {
    const a = bowlPins[i];
    if (a.swept || a.inPit) continue;

    for (let j = i + 1; j < bowlPins.length; j++) {
      const b = bowlPins[j];
      if (b.swept || b.inPit) continue;

      const radA = a.tilt > 0.32 ? BOWL_PIN_TUMBLE_R : BOWL_PIN_R;
      const radB = b.tilt > 0.32 ? BOWL_PIN_TUMBLE_R : BOWL_PIN_R;
      const minD = radA + radB;

      const dx = b.x - a.x;
      const ds = b.s - a.s;
      const dist = Math.hypot(dx, ds);

      if (dist < minD && dist > 0.0001) {
        const nx = dx / dist;
        const ns = ds / dist;
        const overlap = (minD - dist) * 0.5;

        a.x -= nx * overlap;
        a.s -= ns * overlap;
        b.x += nx * overlap;
        b.s += ns * overlap;

        const rvx = b.vx - a.vx;
        const rvs = b.vs - a.vs;
        const relN = rvx * nx + rvs * ns;

        if (relN < 0) {
          const restitution = 0.68;
          const imp = -(1 + restitution) * relN * 0.5;

          a.vx -= imp * nx;
          a.vs -= imp * ns;
          b.vx += imp * nx;
          b.vs += imp * ns;

          const impMag = Math.abs(imp);
          if (impMag > 0.006) {
            playPinWoodClack(Math.min(0.82, impMag * 8.5));
          }

          // Trasferimento urto -> inclinazione o oscillazione (wobble!)
          [a, b].forEach((p) => {
            const spd = Math.hypot(p.vx, p.vs);
            if (spd > 0.022) {
              p.tiltDir = Math.atan2(p.vx, Math.max(0.015, Math.abs(p.vs)));
              p.vTilt = Math.max(p.vTilt, 0.055 + spd * 0.52);
              p.vyLift = Math.max(p.vyLift, Math.min(0.028, spd * 0.09));
            } else if (spd > 0.007 && !p.fallen) {
              // Tocco leggero: il birillo oscilla in bilico!
              p.wobbleAmp = Math.max(p.wobbleAmp, 0.22 + spd * 6.5);
              p.tiltDir = Math.atan2(p.vx, 0.02);
            }
          });
        }
      }
    }
  }

  // 4. Integrazione moto, gravità, oscillazione in bilico, sponde Kickback e caduta nella Fossa (Pit)
  for (let i = 0; i < bowlPins.length; i++) {
    const p = bowlPins[i];
    if (p.swept) continue;

    p.x += p.vx * dt;
    p.s += p.vs * dt;

    // Attrito sul parquet d'acero (più alto nella fossa ammortizzata)
    const fric = p.inPit ? 0.90 : p.fallen ? 0.976 : 0.955;
    p.vx *= Math.pow(fric, dt);
    p.vs *= Math.pow(fric, dt);

    // Salto verticale del birillo all'impatto
    if (p.yLift > 0 || p.vyLift !== 0) {
      p.yLift += p.vyLift * dt;
      p.vyLift -= 0.0038 * dt;
      if (p.yLift <= 0) {
        p.yLift = 0;
        if (Math.abs(p.vyLift) > 0.009) {
          p.vyLift = -p.vyLift * 0.28;
          playPinWoodClack(0.26);
        } else {
          p.vyLift = 0;
        }
      }
    }

    // Rimbalzo sulle sponde laterali "Kickback" (genera i veri birilli "Messenger"!)
    if (!p.inPit && Math.abs(p.x) > BOWL_KICKBACK_X - BOWL_PIN_R) {
      const sign = p.x > 0 ? 1 : -1;
      p.x = sign * (BOWL_KICKBACK_X - BOWL_PIN_R);
      if (Math.abs(p.vx) > 0.032) {
        p.vx = -p.vx * 0.62;
        playPinWoodClack(0.55);
      } else {
        p.vx = 0;
      }
    }

    // Caduta del birillo oltre il Tailplank (fossa posteriore) o lento nelle canalette laterali
    if (!p.inPit) {
      const slowInSideGutter =
        Math.abs(p.x) > 1.05 && Math.hypot(p.vx, p.vs) < 0.028 && p.s > 14.8;
      if (p.s > BOWL_TAILPLANK_S || slowInSideGutter) {
        p.inPit = true;
        p.fallen = true;
        p.vTilt = Math.max(p.vTilt, 0.09);
      }
    } else {
      p.pitDrop = Math.min(1, p.pitDrop + 0.08 * dt * 3);
      if (p.s > BOWL_PIT_BACK_S) {
        p.s = BOWL_PIT_BACK_S;
        p.vs = -Math.abs(p.vs) * 0.18;
      }
    }

    // Inclinazione gravitazionale del birillo vs recupero in bilico (wobble)
    if (p.vTilt > 0 || p.tilt > 0) {
      p.tilt += p.vTilt * dt;
      if (p.tilt > 0.34) {
        // Superato l'angolo critico del baricentro: la gravità lo fa cadere sul legno!
        p.fallen = true;
        p.wobbleAmp = 0;
        if (p.tilt < Math.PI * 0.49) {
          p.vTilt += 0.0055 * dt;
        } else {
          p.tilt = Math.PI * 0.49;
          if (p.vTilt > 0.03) {
            p.vTilt = -p.vTilt * 0.22;
            playPinWoodClack(0.32);
          } else {
            p.vTilt = 0;
          }
        }
      } else if (!p.fallen) {
        // Sotto l'angolo critico: coppia raddrizzante della base piatta!
        p.vTilt -= 0.0042 * dt;
        if (p.tilt <= 0) {
          p.tilt = 0;
          p.vTilt = 0;
        }
      }
    }

    if (p.wobbleAmp > 0.002 && !p.fallen) {
      p.wobblePhase += 0.24 * dt;
      p.wobbleAmp *= Math.pow(0.972, dt);
      // Un wobble fortissimo al limite può comunque farlo crollare all'ultimo istante!
      if (p.wobbleAmp > 0.42) {
        p.fallen = true;
        p.vTilt = 0.065;
        p.wobbleAmp = 0;
      }
    }

    // Spostamento significativo dal proprio punto equivale a birillo abbattuto
    if (!p.fallen && Math.hypot(p.x - p.homeX, p.s - p.homeS) > 0.26) {
      p.fallen = true;
      p.vTilt = Math.max(p.vTilt, 0.07);
    }
  }
}

function areBowlingObjectsSettled() {
  if (bowlBall.active) return false;
  for (let i = 0; i < bowlPins.length; i++) {
    const p = bowlPins[i];
    if (p.swept) continue;
    if (Math.hypot(p.vx, p.vs) > 0.006) return false;
    if (Math.abs(p.vTilt) > 0.008) return false;
    if (!p.fallen && p.wobbleAmp > 0.04) return false;
    if (p.fallen && p.tilt < Math.PI * 0.46) return false;
  }
  return true;
}

// Registra il tiro nel Tabellone Ufficiale a 10 Frame e aziona la Spazzatrice Meccanica!
function evaluateCompletedBowlingRoll() {
  const standingPins = bowlPins.filter((p) => !p.fallen && !p.swept);
  const standingCount = standingPins.length;
  const knockedThisRoll = Math.max(0, bowlPreRollStanding - standingCount);

  const fr = bowlFrames[bowlCurrentFrame];
  const rollIndex = fr.rolls.length;
  fr.rolls.push(knockedThisRoll);

  let needFullRack = false;
  let advanceNextFrame = false;

  if (bowlCurrentFrame < 9) {
    // Frame 1..9
    if (rollIndex === 0) {
      if (knockedThisRoll === 10) {
        // STRIKE!
        bowlStrikesTotal += 1;
        addStar(1);
        bowlBannerText = '🎳 STRIKE! X';
        bowlBannerSub = 'Tutti i 10 birilli esplosi nel taschino!';
        bowlBannerTimer = 1.25;
        speakItalian('Strike spettacolare! Tutti e dieci i birilli abbattuti!');
        needFullRack = true;
        advanceNextFrame = true;
      } else {
        const standingNums = standingPins.map((p) => p.num);
        const isSplit = detectBowlingSplit(standingNums);
        fr.isSplit = isSplit;
        if (knockedThisRoll === 0) {
          bowlBannerText = bowlBall.inGutter !== 0 ? '🕳️ Canaletta!' : '😮 Liscio!';
          bowlBannerSub = 'Ora hai il 2° tiro per tentare lo SPARE!';
        } else if (isSplit) {
          bowlBannerText = `⚡ SPLIT (${standingNums.join('-')})!`;
          bowlBannerSub = `${knockedThisRoll} giù • Sfida tecnica per lo Spare!`;
        } else {
          bowlBannerText = `👏 ${knockedThisRoll} Birilli Giù!`;
          bowlBannerSub = `Ne restano ${standingCount}: mira per fare SPARE (/)!`;
        }
        bowlBannerTimer = 1.1;
        needFullRack = false;
        advanceNextFrame = false;
      }
    } else {
      // 2° Tiro dei Frame 1..9
      if (standingCount === 0) {
        addStar(1);
        bowlBannerText = '✨ SPARE! /';
        bowlBannerSub = 'Chiusura perfetta al secondo tiro!';
        bowlBannerTimer = 1.2;
        speakItalian('Spare perfetto! Hai chiuso tutti i birilli rimasti!');
      } else {
        bowlBannerText = `Frame ${bowlCurrentFrame + 1}: ${10 - standingCount} birilli`;
        bowlBannerSub = knockedThisRoll > 0 ? `+${knockedThisRoll} al secondo tiro` : 'Nessun altro birillo colpito';
        bowlBannerTimer = 1.0;
      }
      needFullRack = true;
      advanceNextFrame = true;
    }
  } else {
    // 10° FRAME UFFICIALE (fino a 3 tiri con Strike o Spare!)
    if (rollIndex === 0) {
      if (knockedThisRoll === 10) {
        bowlStrikesTotal += 1;
        addStar(1);
        bowlBannerText = '🎳 STRIKE al 10° Frame!';
        bowlBannerSub = 'Hai guadagnato 2 tiri bonus!';
        bowlBannerTimer = 1.2;
        needFullRack = true;
      } else {
        fr.isSplit = detectBowlingSplit(standingPins.map((p) => p.num));
        bowlBannerText = `${knockedThisRoll} Birilli al 10° Frame`;
        bowlBannerSub = 'Tenta lo Spare per vincere il 3° tiro bonus!';
        bowlBannerTimer = 1.0;
        needFullRack = false;
      }
    } else if (rollIndex === 1) {
      if (fr.rolls[0] === 10) {
        if (knockedThisRoll === 10) {
          bowlStrikesTotal += 1;
          addStar(1);
          bowlBannerText = '🔥 DOPPIO STRIKE!';
          bowlBannerSub = 'Ultimo tiro bonus del 10° Frame!';
          bowlBannerTimer = 1.2;
          needFullRack = true;
        } else {
          bowlBannerText = `+${knockedThisRoll} Birilli`;
          bowlBannerSub = 'Ultimo tiro bonus per lo Spare!';
          bowlBannerTimer = 1.0;
          needFullRack = false;
        }
      } else if (fr.rolls[0] + knockedThisRoll === 10) {
        addStar(1);
        bowlBannerText = '✨ SPARE al 10° Frame!';
        bowlBannerSub = 'Hai guadagnato 1 tiro bonus su 10 birilli!';
        bowlBannerTimer = 1.2;
        needFullRack = true;
      } else {
        bowlGameOver = true;
      }
    } else {
      // 3° Tiro finale del 10° Frame
      if (knockedThisRoll === 10) {
        bowlStrikesTotal += 1;
        addStar(1);
      }
      bowlGameOver = true;
    }
  }

  if (bowlGameOver) {
    const { totalLive } = computeBowlingScorecard();
    addStar(2);
    bowlBannerText = `🏆 Partita Conclusa: ${totalLive} Punti!`;
    bowlBannerSub = 'Premi Lancia o Nuova Partita per rigiocare sui 10 Frame!';
    bowlBannerTimer = 1.8;
    speakItalian(`Partita conclusa con ${totalLive} punti! Complimenti campione!`);
    bowlSweepAction = 'gameover';
  } else if (advanceNextFrame) {
    bowlCurrentFrame += 1;
    bowlSweepAction = 'full';
  } else {
    bowlSweepAction = needFullRack ? 'full' : 'spare';
  }

  updateBowlingHUD();

  // Avvia il ciclo animato della Spazzatrice Meccanica (Pinsetter Sweep Bar)
  bowlPhase = 'sweeping';
  bowlSweepTimer = 0.001;
}

function finishPinsetterSweep() {
  if (bowlSweepAction === 'full') {
    createFreshBowlingRack();
  } else if (bowlSweepAction === 'spare') {
    // Rimuove dal piano solo i birilli caduti ("deadwood") e raddrizza perfettamente i rimasti!
    bowlPins.forEach((p) => {
      if (p.fallen) {
        p.swept = true;
      } else {
        p.x = p.homeX;
        p.s = p.homeS;
        p.vx = 0;
        p.vs = 0;
        p.tilt = 0;
        p.vTilt = 0;
        p.wobbleAmp = 0;
      }
    });
    bowlPreRollStanding = bowlPins.filter((p) => !p.swept).length;
  }

  positionBallAtStance();
  bowlPhase = 'aim';
  bowlSweepTimer = 0;
  updateBowlingHUD();
}

// Disegna un singolo birillo regolamentare in acero tornito 3D con doppia striscia rossa sul collo!
function drawRealisticMaplePin(ctx, pin, isReflection = false) {
  if (pin.swept) return;
  const pt = projectBowlAlley(pin.x, pin.s, isReflection ? 0 : pin.yLift);
  const pitOffsetPx = isReflection ? 0 : pin.pitDrop * 22 * pt.scale;
  const s = pt.halfLaneW / 112; // ~1.04 al birillo #1

  ctx.save();
  ctx.translate(pt.x, pt.y + pitOffsetPx);

  if (isReflection) {
    ctx.scale(1, -0.58);
    ctx.globalAlpha = 0.14;
  } else {
    // Ombra ellittica realistica sul parquet d'acero
    const shadowStretch = 1 + Math.sin(pin.tilt) * 1.15;
    const shadowShiftX = Math.sin(pin.tilt) * Math.sin(pin.tiltDir) * 20 * s;
    ctx.fillStyle = pin.inPit ? 'rgba(5, 8, 15, 0.45)' : 'rgba(28, 16, 6, 0.30)';
    ctx.beginPath();
    ctx.ellipse(
      shadowShiftX,
      4 * s,
      14 * s * shadowStretch,
      5.5 * s,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  const wobbleAng = !pin.fallen ? Math.sin(pin.wobblePhase) * pin.wobbleAmp : 0;
  const screenRot =
    pin.tilt * (Math.sin(pin.tiltDir) >= 0 ? 1 : -1) * (0.55 + 0.45 * Math.abs(Math.sin(pin.tiltDir))) +
    wobbleAng;
  const foreshortenY = 1 - 0.36 * Math.sin(pin.tilt) * Math.abs(Math.cos(pin.tiltDir));

  ctx.rotate(screenRot);
  ctx.scale(s, s * Math.max(0.55, foreshortenY));

  // Sagoma ufficiale birillo in acero verniciato (altezza ~68px in scala 1.0)
  const pinGrad = ctx.createLinearGradient(-15, -34, 15, -34);
  pinGrad.addColorStop(0, '#DFCBB2');
  pinGrad.addColorStop(0.28, '#FFFDF9');
  pinGrad.addColorStop(0.62, '#F7F1E5');
  pinGrad.addColorStop(1, '#C5B097');

  ctx.fillStyle = pinGrad;
  ctx.strokeStyle = isReflection ? 'transparent' : 'rgba(42, 30, 22, 0.72)';
  ctx.lineWidth = 1.6;

  ctx.beginPath();
  ctx.moveTo(-8.5, 2);
  ctx.bezierCurveTo(-16.5, -10, -15.5, -27, -6.5, -39);
  ctx.bezierCurveTo(-5.2, -44, -8.5, -53, -7.2, -59);
  ctx.bezierCurveTo(-5.8, -65, 5.8, -65, 7.2, -59);
  ctx.bezierCurveTo(8.5, -53, 5.2, -44, 6.5, -39);
  ctx.bezierCurveTo(15.5, -27, 16.5, -10, 8.5, 2);
  ctx.closePath();
  ctx.fill();
  if (!isReflection) ctx.stroke();

  // Doppia corona rossa regolamentare USBC sul collo del birillo
  ctx.save();
  ctx.clip();
  ctx.fillStyle = '#D92D20';
  ctx.fillRect(-12, -44.5, 24, 3.8);
  ctx.fillRect(-12, -37.5, 24, 4.2);

  // Specular highlight verticale della laccatura lucida
  if (!isReflection) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-4.2, -23, 2.6, 12, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-2.6, -56, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.restore();
}

// Disegna la Palla da Bowling in Resina Reattiva 3D con riflessi e 3 fori per le dita in rotazione sferica!
function drawRealisticBowlingBall(ctx) {
  const bx = bowlPhase === 'aim' ? bowlStartX : bowlBall.x;
  const bs = bowlPhase === 'aim' ? BOWL_STANCE_S : bowlBall.s;
  if (bowlPhase !== 'aim' && !bowlBall.active) return;

  const pt = projectBowlAlley(bx, bs, 0);
  const r = BOWL_BALL_R * pt.halfLaneW;
  const gutSink = bowlBall.gutterDrop * r * 0.34;
  const pitSink = bowlBall.inPit ? r * 0.55 : 0;
  const cx = pt.x;
  const cy = pt.y - r * 0.88 + gutSink + pitSink;

  ctx.save();

  // Ombra morbida di contatto sul legno (o dentro la canaletta)
  ctx.fillStyle = bowlBall.inGutter !== 0 ? 'rgba(5, 8, 15, 0.52)' : 'rgba(20, 12, 6, 0.36)';
  ctx.beginPath();
  ctx.ellipse(cx + r * 0.08, pt.y + gutSink + 2, r * 0.92, r * 0.30, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sfera 3D marmorizzata in resina reattiva
  ctx.translate(cx, cy);
  const grad = ctx.createRadialGradient(-r * 0.34, -r * 0.36, r * 0.08, 0, 0, r);
  grad.addColorStop(0, bowlBallCoreColor);
  grad.addColorStop(0.55, bowlBallColor);
  grad.addColorStop(1, '#141118');

  ctx.fillStyle = grad;
  ctx.strokeStyle = 'rgba(15, 18, 28, 0.78)';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Venatura marmorizzata che ruota insieme alla sfera!
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, r - 1, 0, Math.PI * 2);
  ctx.clip();

  ctx.rotate(bowlBall.rollYaw);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = r * 0.24;
  ctx.beginPath();
  const swirlY = Math.sin(bowlBall.rollPitch) * r * 0.55;
  ctx.bezierCurveTo(-r, swirlY - r * 0.3, -r * 0.2, swirlY + r * 0.5, r, swirlY - r * 0.2);
  ctx.stroke();

  // 3 Fori regolamentari (Medio, Anulare + Pollice) proiettati su sfera 3D!
  const holes = [
    { lat: 0.22, lon: -0.18, hr: 0.105 },
    { lat: 0.22, lon: 0.18, hr: 0.105 },
    { lat: -0.18, lon: 0.0, hr: 0.125 }
  ];
  holes.forEach((h) => {
    const theta = bowlBall.rollPitch + h.lat;
    const zVis = Math.cos(theta) * Math.cos(h.lon);
    if (zVis > 0.08) {
      const hx = Math.sin(h.lon) * r * 0.78;
      const hy = -Math.sin(theta) * r * 0.78;
      const foreshorten = Math.max(0.35, zVis);
      ctx.fillStyle = 'rgba(10, 12, 18, 0.85)';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(hx, hy, r * h.hr, r * h.hr * foreshorten, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  });
  ctx.restore();

  // Riflesso speculare curvo dei neon della sala bowling sulla palla lucida
  ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.33, -r * 0.36, r * 0.28, r * 0.13, -0.62, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// Disegna il Pannello Luminoso Sopra-Pista (Masking Unit) con le 10 Spie Birilli in tempo reale!
function drawOverheadPinIndicatorHood(ctx) {
  const hoodLeft = BOWL_W / 2 - 178;
  const hoodW = 356;

  // Struttura metallica sospesa sopra i birilli
  const hoodGrad = ctx.createLinearGradient(0, 6, 0, 76);
  hoodGrad.addColorStop(0, '#0F172A');
  hoodGrad.addColorStop(1, '#1E293B');
  ctx.fillStyle = hoodGrad;
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(hoodLeft, 8, hoodW, 66, 12);
  ctx.fill();
  ctx.stroke();

  // Cono di luce riflettore caldo sui 10 birilli sottostanti
  const spotGrad = ctx.createLinearGradient(0, 74, 0, 185);
  spotGrad.addColorStop(0, 'rgba(254, 249, 195, 0.22)');
  spotGrad.addColorStop(1, 'rgba(254, 249, 195, 0)');
  ctx.fillStyle = spotGrad;
  ctx.beginPath();
  ctx.moveTo(hoodLeft + 26, 74);
  ctx.lineTo(hoodLeft + hoodW - 26, 74);
  ctx.lineTo(BOWL_W / 2 + 148, 188);
  ctx.lineTo(BOWL_W / 2 - 148, 188);
  ctx.closePath();
  ctx.fill();

  // Telemetria Live sul Masking Unit della pista (così anche a Schermo Intero vedi Frame e Punti!)
  const { totalLive } = computeBowlingScorecard();
  const rollInFr = bowlGameOver ? '-' : bowlFrames[bowlCurrentFrame].rolls.length + 1;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#38BDF8';
  ctx.font = '700 13px Fredoka, sans-serif';
  ctx.fillText(
    bowlGameOver ? `FINALE: ${totalLive} PT` : `FRAME ${bowlCurrentFrame + 1}/10 • ${rollInFr}° TIRO`,
    hoodLeft + 14,
    28
  );
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '700 11.5px Nunito, sans-serif';
  ctx.fillText(`Punti: ${totalLive}  •  ${bowlLastShotKmh} km/h`, hoodLeft + 14, 46);
  ctx.fillStyle = '#FDE047';
  ctx.fillText(BOWL_SPIN_MODES[bowlSpinIdx].label, hoodLeft + 14, 63);

  // Triangolo luminoso delle 10 Spie Birilli (1..10) a destra sul Masking Unit!
  const rackCenterX = hoodLeft + hoodW - 68;
  const rowY = [60, 47, 34, 21]; // Riga 1 in basso, Riga 4 in alto
  const pinMapRows = [
    [{ n: 1, dx: 0 }],
    [{ n: 2, dx: -11 }, { n: 3, dx: 11 }],
    [{ n: 4, dx: -22 }, { n: 5, dx: 0 }, { n: 6, dx: 22 }],
    [{ n: 7, dx: -33 }, { n: 8, dx: -11 }, { n: 9, dx: 11 }, { n: 10, dx: 33 }]
  ];

  pinMapRows.forEach((row, rIdx) => {
    row.forEach((item) => {
      const pObj = bowlPins[item.n - 1];
      const standing = pObj && !pObj.fallen && !pObj.swept;
      const lx = rackCenterX + item.dx;
      const ly = rowY[rIdx];
      ctx.beginPath();
      ctx.arc(lx, ly, 4.6, 0, Math.PI * 2);
      ctx.fillStyle = standing ? '#FDE047' : 'rgba(148, 163, 184, 0.20)';
      ctx.fill();
      if (standing) {
        ctx.strokeStyle = '#FEF08A';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    });
  });

  // Display centrale LED (SPLIT / SPAZZATRICE / DINO BOWL)
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 14px Fredoka, sans-serif';
  const curFr = bowlFrames[bowlCurrentFrame];
  const centerTag =
    curFr && curFr.isSplit && curFr.rolls.length === 1
      ? '⚠️ SPLIT'
      : bowlPhase === 'sweeping'
        ? '⚙️ PULIZIA'
        : '🎳 PRO';
  ctx.fillText(centerTag, BOWL_W / 2 + 24, 45);
}

// Disegna la Barra Spazzatrice Meccanica (Pinsetter Sweep Bar) quando scende a pulire i birilli!
function drawMechanicalSweepBar(ctx) {
  if (bowlPhase !== 'sweeping' || bowlSweepTimer <= 0) return;

  // Ciclo: 0..0.28 scende davanti al birillo 1 -> 0.28..0.78 spazza fino al fondo -> 0.78..1.0 risale
  let barS = 14.65;
  let barLift = 0;
  if (bowlSweepTimer < 0.25) {
    const k = bowlSweepTimer / 0.25;
    barLift = (1 - k) * 0.65;
    barS = 14.65;
  } else if (bowlSweepTimer < 0.78) {
    const k = (bowlSweepTimer - 0.25) / 0.53;
    barS = 14.65 + k * 2.85;
    barLift = 0.02;
    // Spinge fisicamente nella fossa tutti i birilli caduti!
    bowlPins.forEach((p) => {
      if (p.fallen && !p.swept && p.s < barS + 0.15) {
        p.s = barS + 0.15;
        if (p.s > BOWL_TAILPLANK_S) p.inPit = true;
      }
    });
  } else {
    const k = (bowlSweepTimer - 0.78) / 0.22;
    barS = 17.5;
    barLift = k * 0.70;
  }

  const leftPt = projectBowlAlley(-1.06, barS, barLift);
  const rightPt = projectBowlAlley(1.06, barS, barLift);
  const barH = Math.max(10, 18 * leftPt.scale);

  ctx.save();
  // Aste telescopiche verticali della macchina
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(leftPt.x + 10, 74);
  ctx.lineTo(leftPt.x + 10, leftPt.y - barH);
  ctx.moveTo(rightPt.x - 10, 74);
  ctx.lineTo(rightPt.x - 10, rightPt.y - barH);
  ctx.stroke();

  // Traversa spazzatrice gialla/antracite Dino-Pro
  const barGrad = ctx.createLinearGradient(0, leftPt.y - barH, 0, leftPt.y);
  barGrad.addColorStop(0, '#FACC15');
  barGrad.addColorStop(0.55, '#EAB308');
  barGrad.addColorStop(1, '#1E293B');
  ctx.fillStyle = barGrad;
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(leftPt.x, leftPt.y - barH, rightPt.x - leftPt.x, barH, 5);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawBowlingScene() {
  if (!bowlCtx) return;
  const ctx = bowlCtx;
  ctx.clearRect(0, 0, BOWL_W, BOWL_H);

  // 1. Parete di fondo sala bowling professionale (atmosfera blu notte + luci pista calde)
  const bgWall = ctx.createLinearGradient(0, 0, 0, 185);
  bgWall.addColorStop(0, '#0B101E');
  bgWall.addColorStop(0.65, '#162038');
  bgWall.addColorStop(1, '#1E293B');
  ctx.fillStyle = bgWall;
  ctx.fillRect(0, 0, BOWL_W, 185);

  // Pavimento laterale e corsie adiacenti soffuse
  const floorOuter = ctx.createLinearGradient(0, 165, 0, BOWL_H);
  floorOuter.addColorStop(0, '#1B2234');
  floorOuter.addColorStop(1, '#2B354F');
  ctx.fillStyle = floorOuter;
  ctx.fillRect(0, 165, BOWL_W, BOWL_H - 165);

  // Strisce LED blu lungo i camminamenti esterni della pista
  const ledTopL = projectBowlAlley(-1.42, 18.2);
  const ledBotL = projectBowlAlley(-1.42, 0.0);
  const ledTopR = projectBowlAlley(1.42, 18.2);
  const ledBotR = projectBowlAlley(1.42, 0.0);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(ledTopL.x, ledTopL.y);
  ctx.lineTo(ledBotL.x, ledBotL.y);
  ctx.moveTo(ledTopR.x, ledTopR.y);
  ctx.lineTo(ledBotR.x, ledBotR.y);
  ctx.stroke();

  // 2. Fossa Posteriore Scura dei Birilli (Pin Pit) + Sponde Laterali "Kickback"
  const pitTL = projectBowlAlley(-BOWL_KICKBACK_X, BOWL_PIT_BACK_S);
  const pitTR = projectBowlAlley(BOWL_KICKBACK_X, BOWL_PIT_BACK_S);
  const pitBL = projectBowlAlley(-BOWL_KICKBACK_X, 14.6);
  const pitBR = projectBowlAlley(BOWL_KICKBACK_X, 14.6);

  ctx.fillStyle = '#090D16';
  ctx.beginPath();
  ctx.moveTo(pitTL.x, pitTL.y - 36);
  ctx.lineTo(pitTR.x, pitTR.y - 36);
  ctx.lineTo(pitBR.x, pitBR.y);
  ctx.lineTo(pitBL.x, pitBL.y);
  ctx.closePath();
  ctx.fill();

  // Sponde Kickback laterali imbottite (dove rimbalzano i birilli Messenger!)
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.moveTo(pitTL.x, pitTL.y - 34);
  ctx.lineTo(pitBL.x, pitBL.y);
  ctx.lineTo(pitBL.x + 9, pitBL.y);
  ctx.lineTo(pitTL.x + 7, pitTL.y - 34);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(pitTR.x, pitTR.y - 34);
  ctx.lineTo(pitBR.x, pitBR.y);
  ctx.lineTo(pitBR.x - 9, pitBR.y);
  ctx.lineTo(pitTR.x - 7, pitTR.y - 34);
  ctx.closePath();
  ctx.fill();

  // 3. Canalette Laterali Concave Vere (Sinistra e Destra, da s = 1.45 a s = 17.4)
  [-1, 1].forEach((side) => {
    const gInTop = projectBowlAlley(side * 1.0, BOWL_TAILPLANK_S);
    const gOutTop = projectBowlAlley(side * 1.34, BOWL_TAILPLANK_S);
    const gOutBot = projectBowlAlley(side * 1.34, BOWL_FOUL_S);
    const gInBot = projectBowlAlley(side * 1.0, BOWL_FOUL_S);

    const gutGrad = ctx.createLinearGradient(gInBot.x, 0, gOutBot.x, 0);
    gutGrad.addColorStop(0, '#1E293B');
    gutGrad.addColorStop(0.48, '#0F172A');
    gutGrad.addColorStop(1, '#334155');
    ctx.fillStyle = gutGrad;
    ctx.beginPath();
    ctx.moveTo(gInTop.x, gInTop.y);
    ctx.lineTo(gOutTop.x, gOutTop.y);
    ctx.lineTo(gOutBot.x, gOutBot.y);
    ctx.lineTo(gInBot.x, gInBot.y);
    ctx.closePath();
    ctx.fill();

    // Filetto d'ombra concavo centrale della canaletta
    const gMidTop = projectBowlAlley(side * 1.17, BOWL_TAILPLANK_S);
    const gMidBot = projectBowlAlley(side * 1.17, BOWL_FOUL_S);
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(gMidTop.x, gMidTop.y);
    ctx.lineTo(gMidBot.x, gMidBot.y);
    ctx.stroke();
  });

  // 4. Piano Pista Regolamentare in Acero a 39 Listelli (s = 0.0 pedana -> s = 17.38 tailplank)
  const laneTL = projectBowlAlley(-1.0, BOWL_TAILPLANK_S);
  const laneTR = projectBowlAlley(1.0, BOWL_TAILPLANK_S);
  const laneBR = projectBowlAlley(1.0, -0.15);
  const laneBL = projectBowlAlley(-1.0, -0.15);

  const mapleGrad = ctx.createLinearGradient(0, laneTL.y, 0, laneBL.y);
  mapleGrad.addColorStop(0, '#DFA86A');     // Pin deck asciutto
  mapleGrad.addColorStop(0.24, '#E8B87D');  // Backend asciutto
  mapleGrad.addColorStop(0.55, '#F5CFA0');  // Zona centrale oliata lucida
  mapleGrad.addColorStop(0.84, '#EBB97E');  // Linea di lancio
  mapleGrad.addColorStop(1, '#DFAD74');     // Pedana di rincorsa
  ctx.fillStyle = mapleGrad;
  ctx.beginPath();
  ctx.moveTo(laneTL.x, laneTL.y);
  ctx.lineTo(laneTR.x, laneTR.y);
  ctx.lineTo(laneBR.x, laneBR.y);
  ctx.lineTo(laneBL.x, laneBL.y);
  ctx.closePath();
  ctx.fill();

  // Disegna i listelli d'acero alternati in vera prospettiva (ogni ~2 listelli su 39 per nitidezza)
  for (let b = -18; b <= 18; b += 2) {
    const bx1 = b / 19.5;
    const bx2 = (b + 1) / 19.5;
    const pT1 = projectBowlAlley(bx1, BOWL_TAILPLANK_S);
    const pT2 = projectBowlAlley(bx2, BOWL_TAILPLANK_S);
    const pB2 = projectBowlAlley(bx2, -0.15);
    const pB1 = projectBowlAlley(bx1, -0.15);

    ctx.fillStyle = b % 4 === 0 ? 'rgba(155, 92, 34, 0.11)' : 'rgba(255, 248, 232, 0.09)';
    ctx.beginPath();
    ctx.moveTo(pT1.x, pT1.y);
    ctx.lineTo(pT2.x, pT2.y);
    ctx.lineTo(pB2.x, pB2.y);
    ctx.lineTo(pB1.x, pB1.y);
    ctx.closePath();
    ctx.fill();
  }

  // 5. Riflesso Lucido Speculare sulla Zona Oliata (s = 1.45 -> 11.20) + Riflesso dei Birilli!
  const oilTL = projectBowlAlley(-0.96, BOWL_OIL_END_S);
  const oilTR = projectBowlAlley(0.96, BOWL_OIL_END_S);
  const oilBR = projectBowlAlley(0.96, BOWL_FOUL_S);
  const oilBL = projectBowlAlley(-0.96, BOWL_FOUL_S);

  const sheenGrad = ctx.createLinearGradient(0, oilTL.y, 0, oilBL.y);
  sheenGrad.addColorStop(0, 'rgba(255, 255, 255, 0.03)');
  sheenGrad.addColorStop(0.35, 'rgba(255, 255, 255, 0.22)');
  sheenGrad.addColorStop(0.75, 'rgba(255, 255, 255, 0.12)');
  sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0.18)');
  ctx.fillStyle = sheenGrad;
  ctx.beginPath();
  ctx.moveTo(oilTL.x, oilTL.y);
  ctx.lineTo(oilTR.x, oilTR.y);
  ctx.lineTo(oilBR.x, oilBR.y);
  ctx.lineTo(oilBL.x, oilBL.y);
  ctx.closePath();
  ctx.fill();

  // Sottile indicatore visivo fine olio ("Backend Dry Zone") a 39 piedi
  const dryLineL = projectBowlAlley(-0.98, BOWL_OIL_END_S);
  const dryLineR = projectBowlAlley(0.98, BOWL_OIL_END_S);
  ctx.strokeStyle = 'rgba(120, 68, 25, 0.22)';
  ctx.setLineDash([6, 6]);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(dryLineL.x, dryLineL.y);
  ctx.lineTo(dryLineR.x, dryLineR.y);
  ctx.stroke();
  ctx.setLineDash([]);

  // Riflesso soffuso dei birilli in piedi sul legno lucido!
  bowlPins.forEach((pin) => {
    if (!pin.fallen && !pin.swept) {
      drawRealisticMaplePin(ctx, pin, true);
    }
  });

  // 6. Sette Frecce di Mira Regolamentari a V rovesciata (Rangefinder Chevrons) + Puntini Pedana
  const arrowXs = [-0.75, -0.50, -0.25, 0.0, 0.25, 0.50, 0.75];
  arrowXs.forEach((ax) => {
    const arrowS = BOWL_ARROWS_S - Math.abs(ax) * 0.55;
    const ap = projectBowlAlley(ax, arrowS);
    const aw = 7.5 * ap.scale;
    const ah = 18 * ap.scale;
    ctx.fillStyle = 'rgba(92, 45, 16, 0.72)';
    ctx.beginPath();
    ctx.moveTo(ap.x, ap.y - ah);
    ctx.lineTo(ap.x + aw, ap.y + ah * 0.45);
    ctx.lineTo(ap.x, ap.y + ah * 0.12);
    ctx.lineTo(ap.x - aw, ap.y + ah * 0.45);
    ctx.closePath();
    ctx.fill();
  });

  // Puntini di allineamento sulla pedana (Approach Dots) + Linea Nera di Fallo con Fotocellula!
  arrowXs.forEach((dx) => {
    const dp = projectBowlAlley(dx, 0.22);
    ctx.fillStyle = 'rgba(65, 35, 15, 0.62)';
    ctx.beginPath();
    ctx.arc(dp.x, dp.y, 3.6, 0, Math.PI * 2);
    ctx.fill();
  });

  const foulL = projectBowlAlley(-1.34, BOWL_FOUL_S);
  const foulR = projectBowlAlley(1.34, BOWL_FOUL_S);
  ctx.strokeStyle = '#14110F';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(foulL.x, foulL.y);
  ctx.lineTo(foulR.x, foulR.y);
  ctx.stroke();

  // Fotocellule rosse ai lati della linea di fallo
  [foulL, foulR].forEach((fp) => {
    ctx.fillStyle = bowlFoulFlash > 0 ? '#EF4444' : '#7F1D1D';
    ctx.beginPath();
    ctx.arc(fp.x, fp.y, 5.2, 0, Math.PI * 2);
    ctx.fill();
  });

  // 7. Curva di Mira Fisica (Skid sull'olio -> Hook sul Backend asciutto!) quando si mira
  if (bowlPhase === 'aim') {
    const pathPts = computeBowlingPreviewPath();
    ctx.save();
    for (let i = 1; i < pathPts.length; i += 2) {
      const p0 = projectBowlAlley(pathPts[i - 1].x, pathPts[i - 1].s);
      const p1 = projectBowlAlley(pathPts[i].x, pathPts[i].s);
      ctx.strokeStyle = pathPts[i].gutter
        ? 'rgba(239, 68, 68, 0.85)'
        : pathPts[i].dry
          ? '#FACC15'
          : 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = Math.max(2.4, 5.2 * p0.scale);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
    }

    // Mirino finale sul punto d'ingresso ai birilli
    const last = pathPts[pathPts.length - 1];
    const targetScreen = projectBowlAlley(last.x, last.s);
    ctx.strokeStyle = last.gutter ? '#EF4444' : '#FDE047';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(targetScreen.x, targetScreen.y, 9, 0, Math.PI * 2);
    ctx.stroke();

    // Suggerimento discreto sulla pedana
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.beginPath();
    ctx.roundRect(BOWL_W / 2 - 220, BOWL_H - 31, 440, 24, 12);
    ctx.fill();
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '700 12.5px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      '👣 Trascina la palla sulla pedana • 🎯 Tocca le frecce • 👆 Scorri in su per lanciare!',
      BOWL_W / 2,
      BOWL_H - 15
    );
    ctx.restore();
  }

  // 8. Ordina in profondità (dal più lontano s maggiore al più vicino s minore) Birilli e Palla!
  const drawables = bowlPins
    .filter((p) => !p.swept)
    .map((p) => ({ kind: 'pin', s: p.s, obj: p }));

  if (bowlPhase === 'aim' || bowlBall.active) {
    drawables.push({
      kind: 'ball',
      s: bowlPhase === 'aim' ? BOWL_STANCE_S : bowlBall.s,
      obj: bowlBall
    });
  }

  drawables.sort((a, b) => b.s - a.s);
  drawables.forEach((d) => {
    if (d.kind === 'pin') {
      drawRealisticMaplePin(ctx, d.obj, false);
    } else {
      drawRealisticBowlingBall(ctx);
    }
  });

  // 9. Barra Spazzatrice Meccanica + Masking Unit Superiore con Spie 10 Birilli
  drawMechanicalSweepBar(ctx);
  drawOverheadPinIndicatorHood(ctx);

  // 10. Scintille d'impatto e Banner Televisivo Strike / Spare / Split
  for (let i = bowlParticles.length - 1; i >= 0; i--) {
    const ptc = bowlParticles[i];
    ctx.save();
    ctx.globalAlpha = Math.max(0, ptc.life);
    ctx.fillStyle = ptc.color;
    ctx.beginPath();
    ctx.arc(ptc.x, ptc.y, ptc.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (bowlBannerTimer > 0 && bowlBannerText) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, bowlBannerTimer * 1.8);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(BOWL_W / 2 - 220, 84, 440, 62, 18);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FDE047';
    ctx.font = '700 22px Fredoka, sans-serif';
    ctx.fillText(bowlBannerText, BOWL_W / 2, 111);

    if (bowlBannerSub) {
      ctx.fillStyle = '#E2E8F0';
      ctx.font = '700 13px Nunito, sans-serif';
      ctx.fillText(bowlBannerSub, BOWL_W / 2, 133);
    }
    ctx.restore();
  }
}

function stepBowlingLoop() {
  let keepGoing = false;

  if (bowlPhase === 'rolling' || bowlPhase === 'settling') {
    keepGoing = true;
    for (let sub = 0; sub < BOWL_SUBSTEPS; sub++) {
      stepBowlingPhysicsSubstep();
    }

    if (bowlPhase === 'rolling' && !bowlBall.active) {
      bowlPhase = 'settling';
      bowlSettleFrames = 0;
    }

    if (bowlPhase === 'settling') {
      bowlSettleFrames += 1;
      if (areBowlingObjectsSettled() || bowlSettleFrames > 85) {
        evaluateCompletedBowlingRoll();
      }
    }
  } else if (bowlPhase === 'sweeping') {
    keepGoing = true;
    bowlSweepTimer += 0.022;
    if (bowlSweepTimer >= 1.0) {
      finishPinsetterSweep();
    }
  }

  if (bowlFoulFlash > 0) {
    keepGoing = true;
    bowlFoulFlash = Math.max(0, bowlFoulFlash - 0.04);
  }

  for (let i = bowlParticles.length - 1; i >= 0; i--) {
    keepGoing = true;
    const p = bowlParticles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.18;
    p.life -= 0.032;
    if (p.life <= 0) bowlParticles.splice(i, 1);
  }

  if (bowlBannerTimer > 0) {
    keepGoing = true;
    bowlBannerTimer = Math.max(0, bowlBannerTimer - 0.012);
  }

  drawBowlingScene();

  if (keepGoing) {
    bowlRafId = requestAnimationFrame(stepBowlingLoop);
  } else {
    bowlRafId = null;
  }
}

function ensureBowlingAnimLoop() {
  if (!bowlRafId) {
    bowlRafId = requestAnimationFrame(stepBowlingLoop);
  }
}

/* --------------------------------------------------------------------------
   GIOCO 9B: BILIARDO REALISTICO 2:1 (15 Bilie Piene e Rigate + Ghost Ball +
             Barra Potenza Stecca + Effetto Seguito/Retrocesso + Fisica 8x)
   -------------------------------------------------------------------------- */

const BIL_W = 880;
const BIL_H = 480;
const BIL_LEFT = 50;
const BIL_RIGHT = 830;   // Larghezza panno = 780px
const BIL_TOP = 45;
const BIL_BOTTOM = 435;  // Altezza panno = 390px (Proporzione regolamentare esatta 2:1!)
const BIL_BALL_R = 13.0;
const BIL_CORNER_GAP = 27;
const BIL_SIDE_GAP = 23;
const BIL_POCKET_R = 23.5;

const BIL_POCKETS = [
  { x: BIL_LEFT - 4, y: BIL_TOP - 4, isCorner: true },
  { x: (BIL_LEFT + BIL_RIGHT) / 2, y: BIL_TOP - 9, isCorner: false },
  { x: BIL_RIGHT + 4, y: BIL_TOP - 4, isCorner: true },
  { x: BIL_LEFT - 4, y: BIL_BOTTOM + 4, isCorner: true },
  { x: (BIL_LEFT + BIL_RIGHT) / 2, y: BIL_BOTTOM + 9, isCorner: false },
  { x: BIL_RIGHT + 4, y: BIL_BOTTOM + 4, isCorner: true }
];

// Segmenti fisici reali delle 6 sponde + ganasce inclinate (knuckles) delle buche!
const BIL_MID_X = (BIL_LEFT + BIL_RIGHT) / 2;
const BIL_CUSHION_SEGMENTS = [
  // Sponda superiore sinistra + ganasce
  [BIL_LEFT + BIL_CORNER_GAP, BIL_TOP, BIL_MID_X - BIL_SIDE_GAP, BIL_TOP],
  [BIL_LEFT + BIL_CORNER_GAP, BIL_TOP, BIL_LEFT + 6, BIL_TOP - 16],
  [BIL_MID_X - BIL_SIDE_GAP, BIL_TOP, BIL_MID_X - 15, BIL_TOP - 16],
  // Sponda superiore destra + ganasce
  [BIL_MID_X + BIL_SIDE_GAP, BIL_TOP, BIL_RIGHT - BIL_CORNER_GAP, BIL_TOP],
  [BIL_MID_X + BIL_SIDE_GAP, BIL_TOP, BIL_MID_X + 15, BIL_TOP - 16],
  [BIL_RIGHT - BIL_CORNER_GAP, BIL_TOP, BIL_RIGHT - 6, BIL_TOP - 16],
  // Sponda inferiore sinistra + ganasce
  [BIL_LEFT + BIL_CORNER_GAP, BIL_BOTTOM, BIL_MID_X - BIL_SIDE_GAP, BIL_BOTTOM],
  [BIL_LEFT + BIL_CORNER_GAP, BIL_BOTTOM, BIL_LEFT + 6, BIL_BOTTOM + 16],
  [BIL_MID_X - BIL_SIDE_GAP, BIL_BOTTOM, BIL_MID_X - 15, BIL_BOTTOM + 16],
  // Sponda inferiore destra + ganasce
  [BIL_MID_X + BIL_SIDE_GAP, BIL_BOTTOM, BIL_RIGHT - BIL_CORNER_GAP, BIL_BOTTOM],
  [BIL_MID_X + BIL_SIDE_GAP, BIL_BOTTOM, BIL_MID_X + 15, BIL_BOTTOM + 16],
  [BIL_RIGHT - BIL_CORNER_GAP, BIL_BOTTOM, BIL_RIGHT - 6, BIL_BOTTOM + 16],
  // Sponda corta sinistra + ganasce
  [BIL_LEFT, BIL_TOP + BIL_CORNER_GAP, BIL_LEFT, BIL_BOTTOM - BIL_CORNER_GAP],
  [BIL_LEFT, BIL_TOP + BIL_CORNER_GAP, BIL_LEFT - 16, BIL_TOP + 6],
  [BIL_LEFT, BIL_BOTTOM - BIL_CORNER_GAP, BIL_LEFT - 16, BIL_BOTTOM - 6],
  // Sponda corta destra + ganasce
  [BIL_RIGHT, BIL_TOP + BIL_CORNER_GAP, BIL_RIGHT, BIL_BOTTOM - BIL_CORNER_GAP],
  [BIL_RIGHT, BIL_TOP + BIL_CORNER_GAP, BIL_RIGHT + 16, BIL_TOP + 6],
  [BIL_RIGHT, BIL_BOTTOM - BIL_CORNER_GAP, BIL_RIGHT + 16, BIL_BOTTOM - 6]
];

// Tutte le 15 Bilie regolamentari da Pool Americano (1..7 Piene, 8 Nera, 9..15 Rigate)
const BIL_ALL_15_DEFS = [
  { num: 1, name: '1 Gialla', color: '#F5B700', striped: false },
  { num: 2, name: '2 Blu', color: '#1D4ED8', striped: false },
  { num: 3, name: '3 Rossa', color: '#DC2626', striped: false },
  { num: 4, name: '4 Viola', color: '#6D28D9', striped: false },
  { num: 5, name: '5 Arancione', color: '#EA580C', striped: false },
  { num: 6, name: '6 Verde', color: '#15803D', striped: false },
  { num: 7, name: '7 Amaranto', color: '#881337', striped: false },
  { num: 8, name: '8 Nera', color: '#18181B', striped: false },
  { num: 9, name: '9 Gialla Rigata', color: '#F5B700', striped: true },
  { num: 10, name: '10 Blu Rigata', color: '#1D4ED8', striped: true },
  { num: 11, name: '11 Rossa Rigata', color: '#DC2626', striped: true },
  { num: 12, name: '12 Viola Rigata', color: '#6D28D9', striped: true },
  { num: 13, name: '13 Arancione Rigata', color: '#EA580C', striped: true },
  { num: 14, name: '14 Verde Rigata', color: '#15803D', striped: true },
  { num: 15, name: '15 Amaranto Rigata', color: '#881337', striped: true }
];

let bilCanvas = null;
let bilCtx = null;
let bilBalls = [];
let bilPottedOrder = [];
let bilParticles = [];
let bilRackMode = 15; // 15 = Pool completo (Piene + Rigate), 9 = 9-Ball a rombo
let bilSpinMode = 'flat'; // 'flat' | 'top' (Seguito) | 'back' (Retrocesso)
let bilAimAngle = 0;
let bilCuePull = 0;        // Spostamento visivo stecca durante il caricamento (0..62px)
let bilPresetPowerPct = 65; // Potenza usata dal pulsante "Colpisci!" o ultima barra
let bilShotsTaken = 0;
let bilBallInHand = false; // Quando la bianca finisce in buca, puoi riposizionarla col dito!
let bilDraggingCueBall = false;
let bilIsAimingTable = false;
let bilRafId = null;
let bilLastClackMs = 0;
let bilLastCushionMs = 0;

function resetBiliardoTable() {
  bilBalls = [];
  bilPottedOrder = [];
  bilShotsTaken = 0;
  bilBallInHand = false;
  bilCuePull = 0;

  const midY = (BIL_TOP + BIL_BOTTOM) / 2;
  const headX = BIL_LEFT + (BIL_RIGHT - BIL_LEFT) * 0.25; // Linea di battuta (1/4 tavolo)
  const footX = BIL_LEFT + (BIL_RIGHT - BIL_LEFT) * 0.74; // Acchito (Foot spot)

  // Pallino Bianco (num 0)
  bilBalls.push({
    num: 0,
    name: 'Pallino Bianco',
    color: '#FAF8F2',
    striped: false,
    x: headX,
    y: midY,
    vx: 0,
    vy: 0,
    rollPhase: 0,
    rollTilt: 0.3,
    spinCarryX: 0,
    spinCarryY: 0,
    spinActive: false,
    potted: false
  });

  const dxRow = BIL_BALL_R * 1.745;
  const dyStep = BIL_BALL_R * 2.02;

  if (bilRackMode === 9) {
    // Rombo regolamentare 9-Ball (1 in punta, 9 al centro!)
    const order9 = [1, 2, 3, 4, 9, 5, 6, 7, 8];
    const diamondOffsets = [
      [0, 0],
      [1, -0.5], [1, 0.5],
      [2, -1], [2, 0], [2, 1],
      [3, -0.5], [3, 0.5],
      [4, 0]
    ];
    order9.forEach((bNum, idx) => {
      const def = BIL_ALL_15_DEFS.find((d) => d.num === bNum);
      const [rCol, rOff] = diamondOffsets[idx];
      bilBalls.push({
        ...def,
        x: footX + rCol * dxRow + (Math.random() - 0.5) * 0.16,
        y: midY + rOff * dyStep + (Math.random() - 0.5) * 0.16,
        vx: 0,
        vy: 0,
        rollPhase: Math.random() * Math.PI * 2,
        rollTilt: (Math.random() - 0.5) * 1.2,
        potted: false
      });
    });
  } else {
    // Triangolo regolamentare 15 Bilie (1 in punta, 8 Nera al centro della 3ª fila!)
    const rackOrder15 = [
      1,
      9, 2,
      3, 8, 10,
      11, 4, 12, 5,
      6, 13, 14, 7, 15
    ];
    let k = 0;
    for (let row = 0; row < 5; row++) {
      for (let pos = 0; pos <= row; pos++) {
        const def = BIL_ALL_15_DEFS.find((d) => d.num === rackOrder15[k]);
        const yOff = (pos - row / 2) * dyStep;
        bilBalls.push({
          ...def,
          x: footX + row * dxRow + (Math.random() - 0.5) * 0.18,
          y: midY + yOff + (Math.random() - 0.5) * 0.18,
          vx: 0,
          vy: 0,
          rollPhase: Math.random() * Math.PI * 2,
          rollTilt: (Math.random() - 0.5) * 1.2,
          potted: false
        });
        k += 1;
      }
    }
  }

  bilAimAngle = 0;
  syncBiliardoPowerUI(0, bilPresetPowerPct);
  updateBiliardoHUD();
  renderBiliardoPottedTray();

  const fb = document.getElementById('biliardo-feedback-text');
  if (fb) {
    fb.innerHTML =
      'Trascina sul tavolo per orientare il mirino <strong>Ghost Ball</strong>, poi tira giù la barra <strong>Stecca</strong> (o premi <strong>Colpisci!</strong>) per spaccare!';
  }
  drawBiliardoScene();
}

function updateBiliardoHUD() {
  const totalTarget = bilBalls.length - 1;
  const pottedCount = bilBalls.filter((b) => b.num > 0 && b.potted).length;
  const scoreEl = document.getElementById('biliardo-potted-score');
  const shotsEl = document.getElementById('biliardo-shots-count');
  if (scoreEl) scoreEl.textContent = `${pottedCount} / ${totalTarget}`;
  if (shotsEl) shotsEl.textContent = String(bilShotsTaken);
}

function renderBiliardoPottedTray() {
  const tray = document.getElementById('biliardo-potted-tray');
  if (!tray) return;
  if (bilPottedOrder.length === 0) {
    tray.innerHTML = '<span class="biliardo-tray-empty">Nessuna bilia ancora in buca</span>';
    return;
  }
  tray.innerHTML = bilPottedOrder
    .map((b) => {
      const bg = b.striped
        ? `linear-gradient(180deg, #FAF8F2 0%, #FAF8F2 22%, ${b.color} 22%, ${b.color} 78%, #FAF8F2 78%, #FAF8F2 100%)`
        : b.color;
      return `<span class="mini-potted-ball" style="background:${bg};" title="${b.name}"><span>${b.num}</span></span>`;
    })
    .join('');
}

function syncBiliardoPowerUI(livePullPct, displayPct) {
  const pctEl = document.getElementById('bil-power-pct');
  const fillEl = document.getElementById('bil-power-fill');
  const knobEl = document.getElementById('bil-power-knob');
  const trackEl = document.getElementById('bil-power-track');

  if (pctEl) pctEl.textContent = `${Math.round(displayPct)}%`;
  if (trackEl) trackEl.setAttribute('aria-valuenow', String(Math.round(livePullPct)));

  const isTrackHoriz = Boolean(trackEl && trackEl.offsetWidth > trackEl.offsetHeight * 1.4);
  if (fillEl) {
    if (isTrackHoriz) {
      fillEl.style.width = `${livePullPct}%`;
      fillEl.style.height = '100%';
    } else {
      fillEl.style.height = `${livePullPct}%`;
      fillEl.style.width = '100%';
    }
  }
  if (knobEl && trackEl) {
    if (isTrackHoriz) {
      const maxLeft = Math.max(4, trackEl.offsetWidth - 68);
      knobEl.style.left = `${4 + (livePullPct / 100) * maxLeft}px`;
      knobEl.style.top = '3px';
    } else {
      const maxTop = Math.max(5, trackEl.offsetHeight - 54);
      knobEl.style.top = `${5 + (livePullPct / 100) * maxTop}px`;
      knobEl.style.left = '3px';
    }
  }
}

function areBiliardoBallsMoving() {
  return bilBalls.some((b) => !b.potted && Math.hypot(b.vx, b.vy) > 0.03);
}

function autoAimNearestBallAngle() {
  const cue = bilBalls[0];
  if (!cue) return 0;
  let bestAng = 0;
  let bestScore = Infinity;
  bilBalls.forEach((b) => {
    if (b.num === 0 || b.potted) return;
    const d = Math.hypot(b.x - cue.x, b.y - cue.y);
    if (d < bestScore) {
      bestScore = d;
      bestAng = Math.atan2(b.y - cue.y, b.x - cue.x);
    }
  });
  return bestAng;
}

// Calcolo esatto del raggio di mira (Ghost Ball + vettori di deviazione post-urto!)
function computeBiliardoAimRaycast(cue, angleRad) {
  const dirX = Math.cos(angleRad);
  const dirY = Math.sin(angleRad);
  const sumR = BIL_BALL_R * 2;

  let bestT = Infinity;
  let hitBall = null;

  // Intersezione analitica raggio-cerchio (raggio espanso = 2 * R)
  for (let i = 1; i < bilBalls.length; i++) {
    const b = bilBalls[i];
    if (b.potted) continue;
    const ocX = cue.x - b.x;
    const ocY = cue.y - b.y;
    const proj = ocX * dirX + ocY * dirY;
    const cVal = ocX * ocX + ocY * ocY - sumR * sumR;
    const disc = proj * proj - cVal;
    if (disc >= 0) {
      const t = -proj - Math.sqrt(disc);
      if (t > 0.5 && t < bestT) {
        bestT = t;
        hitBall = b;
      }
    }
  }

  // Intersezione con i bordi del panno se non tocca prima una bilia
  const railMinX = BIL_LEFT + BIL_BALL_R;
  const railMaxX = BIL_RIGHT - BIL_BALL_R;
  const railMinY = BIL_TOP + BIL_BALL_R;
  const railMaxY = BIL_BOTTOM - BIL_BALL_R;

  let railT = Infinity;
  if (dirX > 0.0001) railT = Math.min(railT, (railMaxX - cue.x) / dirX);
  else if (dirX < -0.0001) railT = Math.min(railT, (railMinX - cue.x) / dirX);
  if (dirY > 0.0001) railT = Math.min(railT, (railMaxY - cue.y) / dirY);
  else if (dirY < -0.0001) railT = Math.min(railT, (railMinY - cue.y) / dirY);

  if (railT < bestT) {
    bestT = Math.max(0, railT);
    hitBall = null;
  }

  const ghostX = cue.x + dirX * bestT;
  const ghostY = cue.y + dirY * bestT;

  let objDirX = 0;
  let objDirY = 0;
  let cueDeflectX = 0;
  let cueDeflectY = 0;

  if (hitBall) {
    const nx = (hitBall.x - ghostX) / sumR;
    const ny = (hitBall.y - ghostY) / sumR;
    objDirX = nx;
    objDirY = ny;

    // Componente tangenziale residua del pallino bianco + effetto Seguito/Retrocesso
    const dotN = dirX * nx + dirY * ny;
    let tx = dirX - dotN * nx;
    let ty = dirY - dotN * ny;
    if (bilSpinMode === 'top') {
      tx += dirX * 0.45;
      ty += dirY * 0.45;
    } else if (bilSpinMode === 'back') {
      tx -= nx * 0.55;
      ty -= ny * 0.55;
    }
    const tLen = Math.hypot(tx, ty);
    if (tLen > 0.04) {
      cueDeflectX = tx / tLen;
      cueDeflectY = ty / tLen;
    }
  }

  return { ghostX, ghostY, hitBall, objDirX, objDirY, cueDeflectX, cueDeflectY };
}

function shootCueBallWithPct(powerPct) {
  const cue = bilBalls[0];
  if (!cue || cue.potted || areBiliardoBallsMoving()) return;

  if (bilBalls.filter((b) => b.num > 0 && !b.potted).length === 0) {
    resetBiliardoTable();
  }

  const clampedPct = Math.max(8, Math.min(100, powerPct));
  // Velocità calibrata realistica (da appoggio morbido 2.6 a spaccata potente 22.5 px/frame!)
  const speed = 2.4 + Math.pow(clampedPct / 100, 1.12) * 20.2;
  const dirX = Math.cos(bilAimAngle);
  const dirY = Math.sin(bilAimAngle);

  cue.vx = dirX * speed;
  cue.vy = dirY * speed;
  cue.potted = false;
  bilBallInHand = false;

  // Imposta rotazione longitudinale (Seguito o Retrocesso) che agisce al primo impatto!
  if (bilSpinMode === 'top') {
    cue.spinCarryX = dirX * speed * 0.34;
    cue.spinCarryY = dirY * speed * 0.34;
    cue.spinActive = true;
  } else if (bilSpinMode === 'back') {
    cue.spinCarryX = -dirX * speed * 0.42;
    cue.spinCarryY = -dirY * speed * 0.42;
    cue.spinActive = true;
  } else {
    cue.spinCarryX = 0;
    cue.spinCarryY = 0;
    cue.spinActive = false;
  }

  bilShotsTaken += 1;
  bilCuePull = 0;
  syncBiliardoPowerUI(0, clampedPct);
  updateBiliardoHUD();

  const cueVol = Math.min(1.0, 0.32 + (clampedPct / 100) * 0.68);
  const cuePitch = 1.08 - (clampedPct / 100) * 0.16;
  playSportSound('biliardo_cue', cueVol, cuePitch);
  ensureBiliardoLoop();
}

// Collisione cerchio-segmento contro sponde in gomma e ganasce angolate delle buche
function collideBallWithSegment(ball, x1, y1, x2, y2) {
  const sx = x2 - x1;
  const sy = y2 - y1;
  const segLenSq = sx * sx + sy * sy;
  if (segLenSq === 0) return false;

  let t = ((ball.x - x1) * sx + (ball.y - y1) * sy) / segLenSq;
  t = Math.max(0, Math.min(1, t));
  const closestX = x1 + t * sx;
  const closestY = y1 + t * sy;

  const dx = ball.x - closestX;
  const dy = ball.y - closestY;
  const dist = Math.hypot(dx, dy);

  if (dist > 0 && dist < BIL_BALL_R) {
    const nx = dx / dist;
    const ny = dy / dist;
    ball.x = closestX + nx * BIL_BALL_R;
    ball.y = closestY + ny * BIL_BALL_R;

    const vn = ball.vx * nx + ball.vy * ny;
    if (vn < 0) {
      // Restituzione sponda in gomma e=0.79
      ball.vx -= 1.79 * vn * nx;
      ball.vy -= 1.79 * vn * ny;
      // Leggero smorzamento tangenziale sul panno della sponda
      ball.vx *= 0.97;
      ball.vy *= 0.97;
      return Math.abs(vn);
    }
  }
  return 0;
}

function stepBiliardoPhysics() {
  const SUBSTEPS = 8;
  const dt = 1 / SUBSTEPS;
  let anyMoving = false;
  let pottedThisTurn = [];
  let scratchedCue = false;

  for (let sub = 0; sub < SUBSTEPS; sub++) {
    // 1. Integrazione moto + attrito reale da panno Simonis (drag + attrito volvente di Coulomb)
    for (let i = 0; i < bilBalls.length; i++) {
      const b = bilBalls[i];
      if (b.potted) continue;

      const spd = Math.hypot(b.vx, b.vy);
      if (spd > 0.001) {
        b.x += b.vx * dt;
        b.y += b.vy * dt;

        // Rotolamento visivo 3D della fascia/numero
        b.rollPhase = (b.rollPhase + (spd * dt) / BIL_BALL_R) % (Math.PI * 2);
        b.rollTilt = Math.atan2(b.vy, b.vx);

        // Attrito combinato: fluido ad alta velocità + arresto naturale preciso a bassa velocità
        const drag = Math.pow(0.992, dt);
        const coulombDecel = 0.036 * dt;
        const nextSpd = Math.max(0, spd * drag - coulombDecel);
        if (nextSpd < 0.028) {
          b.vx = 0;
          b.vy = 0;
          b.spinActive = false;
        } else {
          const ratio = nextSpd / spd;
          b.vx *= ratio;
          b.vy *= ratio;
          anyMoving = true;
        }
      }

      // 2. Attrazione gravitazionale del bordo buca + caduta in buca
      for (const pk of BIL_POCKETS) {
        const dPk = Math.hypot(b.x - pk.x, b.y - pk.y);
        if (dPk < BIL_POCKET_R + 4 && dPk >= BIL_POCKET_R - 4) {
          // Bordo inclinato della buca
          b.vx += ((pk.x - b.x) / dPk) * 0.14 * dt;
          b.vy += ((pk.y - b.y) / dPk) * 0.14 * dt;
        }
        if (dPk < BIL_POCKET_R - 2.5) {
          playSportSound('biliardo_pocket', 0.92, b.num === 0 ? 0.86 : 1.02);
          for (let k = 0; k < 10; k++) {
            const ang = (k / 10) * Math.PI * 2;
            bilParticles.push({
              x: pk.x,
              y: pk.y,
              vx: Math.cos(ang) * 2.6,
              vy: Math.sin(ang) * 2.6,
              color: b.color,
              life: 1.0
            });
          }

          b.vx = 0;
          b.vy = 0;
          b.potted = true;
          if (b.num === 0) {
            scratchedCue = true;
          } else {
            bilPottedOrder.push(b);
            pottedThisTurn.push(b);
          }
          break;
        }
      }
      if (b.potted) continue;

      // 3. Collisione contro tutti i 18 segmenti delle sponde e ganasce
      let maxBounceVn = 0;
      for (const [x1, y1, x2, y2] of BIL_CUSHION_SEGMENTS) {
        const bounceVn = collideBallWithSegment(b, x1, y1, x2, y2);
        if (bounceVn > maxBounceVn) maxBounceVn = bounceVn;
      }

      // Contenimento di sicurezza esterno per tiri fortissimi dentro il tunnel buca
      if (b.x < BIL_LEFT - 18 || b.x > BIL_RIGHT + 18 || b.y < BIL_TOP - 18 || b.y > BIL_BOTTOM + 18) {
        b.x = Math.max(BIL_LEFT + BIL_BALL_R, Math.min(BIL_RIGHT - BIL_BALL_R, b.x));
        b.y = Math.max(BIL_TOP + BIL_BALL_R, Math.min(BIL_BOTTOM - BIL_BALL_R, b.y));
        b.vx *= -0.5;
        b.vy *= -0.5;
      }

      const nowCush = performance.now();
      if (maxBounceVn > 1.2 && nowCush - bilLastCushionMs > 45) {
        bilLastCushionMs = nowCush;
        playSportSound('biliardo_cue', Math.min(0.42, maxBounceVn * 0.035), 0.72);
      }
    }

    // 4. Collisioni rigide sfera-sfera tra bilie in resina fenolica (restituzione e=0.95)
    for (let i = 0; i < bilBalls.length; i++) {
      const a = bilBalls[i];
      if (a.potted) continue;
      for (let j = i + 1; j < bilBalls.length; j++) {
        const b = bilBalls[j];
        if (b.potted) continue;

        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        const minDist = BIL_BALL_R * 2;

        if (dist > 0 && dist < minDist) {
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = (minDist - dist) * 0.505;
          a.x -= nx * overlap;
          a.y -= ny * overlap;
          b.x += nx * overlap;
          b.y += ny * overlap;

          const dvx = a.vx - b.vx;
          const dvy = a.vy - b.vy;
          const relVn = dvx * nx + dvy * ny;

          if (relVn > 0) {
            const impulse = relVn * 0.975; // (1 + e)/2 con e=0.95
            a.vx -= impulse * nx;
            a.vy -= impulse * ny;
            b.vx += impulse * nx;
            b.vy += impulse * ny;

            // Applica eventuale effetto Seguito o Retrocesso del pallino bianco al primo impatto!
            if (a.num === 0 && a.spinActive) {
              a.vx += a.spinCarryX;
              a.vy += a.spinCarryY;
              a.spinActive = false;
            } else if (b.num === 0 && b.spinActive) {
              b.vx += b.spinCarryX;
              b.vy += b.spinCarryY;
              b.spinActive = false;
            }

            anyMoving = true;
            const nowMs = performance.now();
            if (relVn > 0.35 && nowMs - bilLastClackMs > 24) {
              bilLastClackMs = nowMs;
              const vol = Math.min(1.0, 0.18 + relVn * 0.065);
              playSportSound('biliardo_clack', vol, 0.95 + Math.random() * 0.12);
            }
          }
        }
      }
    }
  }

  for (let i = bilParticles.length - 1; i >= 0; i--) {
    anyMoving = true;
    const p = bilParticles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.life -= 0.045;
    if (p.life <= 0) bilParticles.splice(i, 1);
  }

  if (pottedThisTurn.length > 0 || scratchedCue) {
    updateBiliardoHUD();
    renderBiliardoPottedTray();
  }

  if (pottedThisTurn.length > 0) {
    const lastB = pottedThisTurn[pottedThisTurn.length - 1];
    const fb = document.getElementById('biliardo-feedback-text');
    if (fb) {
      fb.innerHTML = `🎉 Grande tiro! Imbucata la bilia <strong>${lastB.name}</strong>!`;
    }
  }

  // Quando tutte le bilie si fermano, gestisci Pallino in Mano (se fallo) o Vittoria!
  if (!anyMoving) {
    const cue = bilBalls[0];
    if (cue.potted) {
      cue.potted = false;
      cue.x = BIL_LEFT + (BIL_RIGHT - BIL_LEFT) * 0.25;
      cue.y = (BIL_TOP + BIL_BOTTOM) / 2;
      cue.vx = 0;
      cue.vy = 0;
      bilBallInHand = true;
      const fb = document.getElementById('biliardo-feedback-text');
      if (fb) {
        fb.innerHTML =
          '⚪ <strong>Pallino in mano!</strong> Trascina la bilia bianca dove preferisci sul tavolo, poi mira e tira!';
      }
    }

    const remaining = bilBalls.filter((x) => x.num > 0 && !x.potted).length;
    if (remaining === 0) {
      addStar(2);
      const fb = document.getElementById('biliardo-feedback-text');
      if (fb) {
        fb.innerHTML = `🏆 <strong>Tavolo pulito in ${bilShotsTaken} tiri!</strong> Tutte le bilie imbucate!`;
      }
      speakItalian('Partita perfetta! Hai imbucato tutte le bilie del tavolo!');
      setTimeout(resetBiliardoTable, 2600);
    }
  }

  drawBiliardoScene();

  if (anyMoving) {
    bilRafId = requestAnimationFrame(stepBiliardoPhysics);
  } else {
    bilRafId = null;
  }
}

function ensureBiliardoLoop() {
  if (!bilRafId) {
    bilRafId = requestAnimationFrame(stepBiliardoPhysics);
  }
}

function drawRealisticPoolBall(ctx, b) {
  ctx.save();
  ctx.translate(b.x, b.y);

  // Ombra morbida direzionale sul panno
  ctx.fillStyle = 'rgba(0, 20, 8, 0.38)';
  ctx.beginPath();
  ctx.ellipse(2.6, 3.6, BIL_BALL_R * 1.02, BIL_BALL_R * 0.92, 0, 0, Math.PI * 2);
  ctx.fill();

  // Clipping sferico
  ctx.beginPath();
  ctx.arc(0, 0, BIL_BALL_R, 0, Math.PI * 2);
  ctx.save();
  ctx.clip();

  if (b.num === 0) {
    // Pallino Bianco Aramith con puntini rossi di rotazione!
    ctx.fillStyle = '#FAF8F2';
    ctx.fillRect(-BIL_BALL_R, -BIL_BALL_R, BIL_BALL_R * 2, BIL_BALL_R * 2);

    ctx.fillStyle = '#DC2626';
    const rx = Math.cos(b.rollPhase) * BIL_BALL_R * 0.52;
    const ry = Math.sin(b.rollPhase * 0.8) * BIL_BALL_R * 0.42;
    ctx.beginPath();
    ctx.arc(rx, ry, 2.3, 0, Math.PI * 2);
    ctx.arc(-rx * 0.7, -ry * 0.7, 2.1, 0, Math.PI * 2);
    ctx.fill();
  } else if (b.striped) {
    // Bilia Rigata (9..15): calotta avorio + fascia equatoriale colorata che ruota in 3D!
    ctx.fillStyle = '#FAF8F2';
    ctx.fillRect(-BIL_BALL_R, -BIL_BALL_R, BIL_BALL_R * 2, BIL_BALL_R * 2);

    ctx.save();
    ctx.rotate(b.rollTilt);
    const bandShift = Math.sin(b.rollPhase) * 3.2;
    ctx.fillStyle = b.color;
    ctx.fillRect(-BIL_BALL_R - 2, -6.8 + bandShift * 0.35, BIL_BALL_R * 2 + 4, 13.6);
    ctx.restore();
  } else {
    // Bilia Piena (1..8)
    ctx.fillStyle = b.color;
    ctx.fillRect(-BIL_BALL_R, -BIL_BALL_R, BIL_BALL_R * 2, BIL_BALL_R * 2);
  }

  // Bollino numerato (1..15) che oscilla leggermente col rotolamento
  if (b.num > 0) {
    const numOffX = Math.cos(b.rollTilt) * Math.sin(b.rollPhase) * 2.4;
    const numOffY = Math.sin(b.rollTilt) * Math.sin(b.rollPhase) * 2.4;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(numOffX, numOffY, 6.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0F172A';
    ctx.font = '700 8.5px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(b.num), numOffX, numOffY + 0.4);
  }

  // Ombreggiatura sferica 3D realistica (luce in alto a sinistra + bordo scuro in basso a destra)
  const shadeGrad = ctx.createRadialGradient(
    -BIL_BALL_R * 0.35,
    -BIL_BALL_R * 0.35,
    BIL_BALL_R * 0.1,
    0,
    0,
    BIL_BALL_R
  );
  shadeGrad.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
  shadeGrad.addColorStop(0.55, 'rgba(0, 0, 0, 0)');
  shadeGrad.addColorStop(1, 'rgba(0, 0, 0, 0.38)');
  ctx.fillStyle = shadeGrad;
  ctx.fillRect(-BIL_BALL_R, -BIL_BALL_R, BIL_BALL_R * 2, BIL_BALL_R * 2);

  // Punto luce speculare lucido da resina fenolica
  ctx.fillStyle = 'rgba(255, 255, 255, 0.68)';
  ctx.beginPath();
  ctx.ellipse(-4.4, -4.8, 3.8, 2.1, -0.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore(); // fine clip

  // Contorno nitido sottile
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(0, 0, BIL_BALL_R, 0, Math.PI * 2);
  ctx.stroke();

  // Alone azzurro se il Pallino Bianco è "in mano" e spostabile!
  if (b.num === 0 && bilBallInHand && !areBiliardoBallsMoving()) {
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.arc(0, 0, BIL_BALL_R + 5, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

function drawBiliardoScene() {
  if (!bilCtx) return;
  const ctx = bilCtx;
  ctx.clearRect(0, 0, BIL_W, BIL_H);

  // 1. Mobile esterno in mogano/noce scuro bisellato con riflessi legno
  const woodGrad = ctx.createLinearGradient(0, 0, BIL_W, BIL_H);
  woodGrad.addColorStop(0, '#5C3317');
  woodGrad.addColorStop(0.35, '#7F4F24');
  woodGrad.addColorStop(0.7, '#653A1A');
  woodGrad.addColorStop(1, '#43240F');
  ctx.fillStyle = woodGrad;
  ctx.beginPath();
  ctx.roundRect(0, 0, BIL_W, BIL_H, 26);
  ctx.fill();

  // Cornice interna lucida del legno
  ctx.strokeStyle = 'rgba(255, 220, 175, 0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(6, 6, BIL_W - 12, BIL_H - 12, 22);
  ctx.stroke();

  // Placca metallica ottonata agli angoli e al centro
  ctx.fillStyle = '#D4A359';
  [
    [24, 22], [BIL_MID_X, 16], [BIL_W - 24, 22],
    [24, BIL_H - 22], [BIL_MID_X, BIL_H - 16], [BIL_W - 24, BIL_H - 22]
  ].forEach(([px, py], i) => {
    ctx.beginPath();
    ctx.arc(px, py, i % 3 === 1 ? 24 : 26, 0, Math.PI * 2);
    ctx.fill();
  });

  // 2. Panno da torneo verde Simonis (con leggera vignettatura realistica sotto le sponde)
  const baizeGrad = ctx.createRadialGradient(BIL_MID_X, BIL_H / 2, 50, BIL_MID_X, BIL_H / 2, 460);
  baizeGrad.addColorStop(0, '#1E9E49');
  baizeGrad.addColorStop(0.75, '#168039');
  baizeGrad.addColorStop(1, '#0F5E29');
  ctx.fillStyle = baizeGrad;
  ctx.fillRect(BIL_LEFT - 14, BIL_TOP - 14, BIL_RIGHT - BIL_LEFT + 28, BIL_BOTTOM - BIL_TOP + 28);

  // 3. Disegna i 6 cuscinetti delle sponde in gomma rivestita con ganasce angolate!
  ctx.fillStyle = '#11692E';
  const drawRailPoly = (pts) => {
    ctx.beginPath();
    pts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0A471E';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  };

  // Sponda Top-SX & Top-DX
  drawRailPoly([[BIL_LEFT + 6, BIL_TOP - 14], [BIL_MID_X - 15, BIL_TOP - 14], [BIL_MID_X - BIL_SIDE_GAP, BIL_TOP], [BIL_LEFT + BIL_CORNER_GAP, BIL_TOP]]);
  drawRailPoly([[BIL_MID_X + 15, BIL_TOP - 14], [BIL_RIGHT - 6, BIL_TOP - 14], [BIL_RIGHT - BIL_CORNER_GAP, BIL_TOP], [BIL_MID_X + BIL_SIDE_GAP, BIL_TOP]]);
  // Sponda Bottom-SX & Bottom-DX
  drawRailPoly([[BIL_LEFT + BIL_CORNER_GAP, BIL_BOTTOM], [BIL_MID_X - BIL_SIDE_GAP, BIL_BOTTOM], [BIL_MID_X - 15, BIL_BOTTOM + 14], [BIL_LEFT + 6, BIL_BOTTOM + 14]]);
  drawRailPoly([[BIL_MID_X + BIL_SIDE_GAP, BIL_BOTTOM], [BIL_RIGHT - BIL_CORNER_GAP, BIL_BOTTOM], [BIL_RIGHT - 6, BIL_BOTTOM + 14], [BIL_MID_X + 15, BIL_BOTTOM + 14]]);
  // Sponda Left & Right
  drawRailPoly([[BIL_LEFT - 14, BIL_TOP + 6], [BIL_LEFT, BIL_TOP + BIL_CORNER_GAP], [BIL_LEFT, BIL_BOTTOM - BIL_CORNER_GAP], [BIL_LEFT - 14, BIL_BOTTOM - 6]]);
  drawRailPoly([[BIL_RIGHT, BIL_TOP + BIL_CORNER_GAP], [BIL_RIGHT + 14, BIL_TOP + 6], [BIL_RIGHT + 14, BIL_BOTTOM - 6], [BIL_RIGHT, BIL_BOTTOM - BIL_CORNER_GAP]]);

  // 4. 18 Diamantini madreperla regolamentari (a 1/8 della lunghezza tavolo!)
  const drawDiamond = (dx, dy) => {
    ctx.fillStyle = '#FFFDF5';
    ctx.beginPath();
    ctx.moveTo(dx, dy - 4);
    ctx.lineTo(dx + 4, dy);
    ctx.lineTo(dx, dy + 4);
    ctx.lineTo(dx - 4, dy);
    ctx.closePath();
    ctx.fill();
  };
  const bedW = BIL_RIGHT - BIL_LEFT;
  const bedH = BIL_TOP - BIL_BOTTOM;
  [1, 2, 3, 5, 6, 7].forEach((n) => {
    const x = BIL_LEFT + (n / 8) * bedW;
    drawDiamond(x, 18);
    drawDiamond(x, BIL_H - 18);
  });
  [1, 2, 3].forEach((n) => {
    const y = BIL_TOP + (n / 4) * (BIL_BOTTOM - BIL_TOP);
    drawDiamond(18, y);
    drawDiamond(BIL_W - 18, y);
  });

  // 5. Linea di battuta (Head String) + Bollino d'acchito (Foot Spot)
  const headX = BIL_LEFT + bedW * 0.25;
  const footX = BIL_LEFT + bedW * 0.74;
  const midY = (BIL_TOP + BIL_BOTTOM) / 2;

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.20)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(headX, BIL_TOP + 2);
  ctx.lineTo(headX, BIL_BOTTOM - 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
  [[headX, midY], [BIL_MID_X, midY], [footX, midY]].forEach(([sx, sy]) => {
    ctx.beginPath();
    ctx.arc(sx, sy, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  // 6. Pozzetti scuri profondi delle 6 Buche
  BIL_POCKETS.forEach((pk) => {
    const pGrad = ctx.createRadialGradient(pk.x, pk.y, 4, pk.x, pk.y, BIL_POCKET_R + 2);
    pGrad.addColorStop(0, '#05070A');
    pGrad.addColorStop(0.75, '#11161D');
    pGrad.addColorStop(1, '#261C14');
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.arc(pk.x, pk.y, BIL_POCKET_R, 0, Math.PI * 2);
    ctx.fill();
  });

  // 7. Mirino realistico stile 8 Ball Pool (Raggio + Ghost Ball + Linea Bilia Colpita + Deviazione Bianca + Stecca!)
  const cue = bilBalls[0];
  if (cue && !cue.potted && !areBiliardoBallsMoving()) {
    const ray = computeBiliardoAimRaycast(cue, bilAimAngle);

    // Linea principale dalla bilia bianca alla Ghost Ball
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(cue.x, cue.y);
    ctx.lineTo(ray.ghostX, ray.ghostY);
    ctx.stroke();

    // Cerchio Ghost Ball nel punto esatto di contatto!
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(ray.ghostX, ray.ghostY, BIL_BALL_R, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);

    // Vettore direzione della bilia bersaglio + vettore deviazione della bianca!
    if (ray.hitBall) {
      ctx.strokeStyle = '#FFE66D';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(ray.hitBall.x, ray.hitBall.y);
      ctx.lineTo(ray.hitBall.x + ray.objDirX * 88, ray.hitBall.y + ray.objDirY * 88);
      ctx.stroke();

      if (Math.hypot(ray.cueDeflectX, ray.cueDeflectY) > 0.1) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.lineWidth = 1.8;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(ray.ghostX, ray.ghostY);
        ctx.lineTo(ray.ghostX + ray.cueDeflectX * 48, ray.ghostY + ray.cueDeflectY * 48);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Stecca da torneo tornita in acero e palissandro!
    ctx.save();
    ctx.translate(cue.x, cue.y);
    ctx.rotate(bilAimAngle + Math.PI);
    const offset = BIL_BALL_R + 7 + bilCuePull;

    // Ombra stecca
    ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
    ctx.fillRect(offset + 2, 4, 220, 6);

    // Cuoietto blu (punta gessata) + ghiera bianca
    ctx.fillStyle = '#0284C7';
    ctx.fillRect(offset, -2.6, 5, 5.2);
    ctx.fillStyle = '#FAF8F2';
    ctx.fillRect(offset + 5, -2.8, 6, 5.6);

    // Puntale conico in acero canadese
    const shaftGrad = ctx.createLinearGradient(0, -5, 0, 5);
    shaftGrad.addColorStop(0, '#FDE6C4');
    shaftGrad.addColorStop(0.5, '#F3CFA4');
    shaftGrad.addColorStop(1, '#C99E67');
    ctx.fillStyle = shaftGrad;
    ctx.beginPath();
    ctx.moveTo(offset + 11, -2.8);
    ctx.lineTo(offset + 135, -5.2);
    ctx.lineTo(offset + 135, 5.2);
    ctx.lineTo(offset + 11, 2.8);
    ctx.closePath();
    ctx.fill();

    // Calcio intarsiato in ebano/mogano + anello dorato
    ctx.fillStyle = '#D4A359';
    ctx.fillRect(offset + 135, -5.3, 4, 10.6);
    ctx.fillStyle = '#29170B';
    ctx.beginPath();
    ctx.moveTo(offset + 139, -5.3);
    ctx.lineTo(offset + 228, -6.8);
    ctx.lineTo(offset + 228, 6.8);
    ctx.lineTo(offset + 139, 5.3);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  // 8. Disegna tutte le bilie in gioco con rendering 3D
  bilBalls.forEach((b) => {
    if (!b.potted) drawRealisticPoolBall(ctx, b);
  });

  // Indicatore visivo punto d'effetto sul pallino (Seguito / Retrocesso)
  if (cue && !cue.potted && !areBiliardoBallsMoving() && bilSpinMode !== 'flat') {
    ctx.save();
    ctx.fillStyle = bilSpinMode === 'top' ? '#22C55E' : '#EF4444';
    const dotY = bilSpinMode === 'top' ? cue.y - 6 : cue.y + 6;
    ctx.beginPath();
    ctx.arc(cue.x, dotY, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 9. Scintille imbucata
  bilParticles.forEach((p) => {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

function initCueAndBowlingGames() {
  preloadSportsSounds();

  bowlCanvas = document.getElementById('bowling-canvas');
  bilCanvas = document.getElementById('biliardo-canvas');
  if (!bowlCanvas || !bilCanvas) return;
  bowlCtx = bowlCanvas.getContext('2d');
  bilCtx = bilCanvas.getContext('2d');

  // Scelta palla da bowling in resina reattiva
  document.querySelectorAll('.sport-color-dot').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.sport-color-dot').forEach((b) => b.classList.remove('is-selected'));
      btn.classList.add('is-selected');
      bowlBallColor = btn.dataset.bowlCol || '#D93829';
      bowlBallCoreColor = btn.dataset.bowlCore || '#FF7A59';
      playSfxTone(659.25, 0, 0.12);
      drawBowlingScene();
    });
  });

  // Selettore Effetto Giro (Hook SX / Dritto / Hook DX) e Forza Lancio (22 / 27 / 33 km/h)
  const btnBowlSpin = document.getElementById('btn-bowl-spin');
  const btnBowlSpinFs = document.getElementById('btn-bowl-spin-fs');
  const btnBowlPower = document.getElementById('btn-bowl-power-cycle');
  const btnBowlResetFs = document.getElementById('btn-bowl-reset-fs');

  const cycleBowlingSpinMode = () => {
    bowlSpinIdx = (bowlSpinIdx + 1) % BOWL_SPIN_MODES.length;
    const mode = BOWL_SPIN_MODES[bowlSpinIdx];
    syncBowlingSpinButtonsUI();
    bowlBall.rollYaw = mode.hookVal * -0.35;
    playSfxTone(587.33, 0, 0.12);
    drawBowlingScene();
  };

  if (btnBowlSpin) btnBowlSpin.addEventListener('click', cycleBowlingSpinMode);
  if (btnBowlSpinFs) btnBowlSpinFs.addEventListener('click', cycleBowlingSpinMode);

  if (btnBowlPower) {
    btnBowlPower.addEventListener('click', () => {
      bowlPowerIdx = (bowlPowerIdx + 1) % BOWL_POWER_PRESETS.length;
      const preset = BOWL_POWER_PRESETS[bowlPowerIdx];
      btnBowlPower.textContent = preset.label;
      bowlLastShotKmh = preset.kmh;
      playSfxTone(698.46, 0, 0.12);
      updateBowlingHUD();
      drawBowlingScene();
    });
  }

  // Comandi di precisione Pedana (39 listelli), Angolo di Mira, Lancio e Nuova Partita
  const btnPosLeft = document.getElementById('btn-bowl-pos-left');
  const btnPosRight = document.getElementById('btn-bowl-pos-right');

  if (btnPosLeft) {
    btnPosLeft.addEventListener('click', () => {
      if (bowlPhase !== 'aim') return;
      bowlStartX = Math.max(-0.88, bowlStartX - 0.09);
      bowlBall.x = bowlStartX;
      playSfxTone(493.88, 0, 0.1);
      drawBowlingScene();
    });
  }
  if (btnPosRight) {
    btnPosRight.addEventListener('click', () => {
      if (bowlPhase !== 'aim') return;
      bowlStartX = Math.min(0.88, bowlStartX + 0.09);
      bowlBall.x = bowlStartX;
      playSfxTone(523.25, 0, 0.1);
      drawBowlingScene();
    });
  }

  document.getElementById('btn-bowl-aim-left').addEventListener('click', () => {
    if (bowlPhase !== 'aim') return;
    bowlAimSlope = Math.max(-0.085, bowlAimSlope - 0.0075);
    playSfxTone(554.37, 0, 0.1);
    drawBowlingScene();
  });
  document.getElementById('btn-bowl-aim-right').addEventListener('click', () => {
    if (bowlPhase !== 'aim') return;
    bowlAimSlope = Math.min(0.085, bowlAimSlope + 0.0075);
    playSfxTone(587.33, 0, 0.1);
    drawBowlingScene();
  });

  document.getElementById('btn-bowl-roll').addEventListener('click', () => launchBowlingBall(null));
  const triggerBowlReset = () => {
    playSfxTone(659.25, 0, 0.16);
    resetBowlingPins();
  };
  document.getElementById('btn-bowl-reset').addEventListener('click', triggerBowlReset);
  if (btnBowlResetFs) btnBowlResetFs.addEventListener('click', triggerBowlReset);

  // Controller Touch/Mouse Realistico sulla Pista (compatibile anche con rotazione Orizzontale 90°!):
  let bowlGesture = null;

  const getBowlCanvasCoords = (ev) => {
    const uv = getElementLocalUV(bowlCanvas, ev);
    return {
      cx: uv.u * BOWL_W,
      cy: uv.v * BOWL_H,
      t: performance.now()
    };
  };

  bowlCanvas.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    if (bowlPhase !== 'aim') return;
    try {
      bowlCanvas.setPointerCapture(ev.pointerId);
    } catch (_) {}

    const pt = getBowlCanvasCoords(ev);
    const mode = pt.cy >= 382 ? 'stance' : 'aim';
    bowlGesture = {
      mode,
      startX: pt.cx,
      startY: pt.cy,
      startT: pt.t,
      pts: [pt]
    };

    if (mode === 'stance') {
      const world = unprojectScreenToBowl(pt.cx, 456);
      bowlStartX = Math.max(-0.88, Math.min(0.88, world.x));
      bowlBall.x = bowlStartX;
    } else {
      const world = unprojectScreenToBowl(pt.cx, Math.max(166, pt.cy));
      const ds = Math.max(2.2, world.s - BOWL_STANCE_S);
      bowlAimSlope = Math.max(-0.09, Math.min(0.09, (world.x - bowlStartX) / ds));
    }
    drawBowlingScene();
  });

  bowlCanvas.addEventListener('pointermove', (ev) => {
    if (!bowlGesture || bowlPhase !== 'aim') return;
    ev.preventDefault();
    const pt = getBowlCanvasCoords(ev);
    bowlGesture.pts.push(pt);
    if (bowlGesture.pts.length > 18) bowlGesture.pts.shift();

    const dyFromStart = pt.cy - bowlGesture.startY;
    if (bowlGesture.mode === 'stance' && dyFromStart > -36) {
      // Spostamento fluido orizzontale sulla pedana
      const world = unprojectScreenToBowl(pt.cx, 456);
      bowlStartX = Math.max(-0.88, Math.min(0.88, world.x));
      bowlBall.x = bowlStartX;
      drawBowlingScene();
    } else if (bowlGesture.mode === 'aim' && dyFromStart > -42) {
      // Regolazione fine della mira sulle frecce/listelli
      const world = unprojectScreenToBowl(pt.cx, Math.max(166, pt.cy));
      const ds = Math.max(2.2, world.s - BOWL_STANCE_S);
      bowlAimSlope = Math.max(-0.09, Math.min(0.09, (world.x - bowlStartX) / ds));
      drawBowlingScene();
    }
  });

  const finishBowlGesture = (ev) => {
    if (!bowlGesture) return;
    try {
      bowlCanvas.releasePointerCapture(ev.pointerId);
    } catch (_) {}

    const endPt = getBowlCanvasCoords(ev);
    bowlGesture.pts.push(endPt);
    const totalDy = endPt.cy - bowlGesture.startY;
    const totalDt = Math.max(16, endPt.t - bowlGesture.startT);
    const recent = bowlGesture.pts[Math.max(0, bowlGesture.pts.length - 6)];
    const recentDy = endPt.cy - recent.cy;
    const recentDt = Math.max(14, endPt.t - recent.t);

    // Accetta sia un trascinamento deciso verso i birilli sia una mira seguita da uno slancio finale verso l'alto
    const isFullSwipe = totalDy < -36 && totalDt < 1800;
    const isRecentFlick = recentDy < -32 && recentDt < 460;

    if ((isFullSwipe || isRecentFlick) && bowlPhase === 'aim') {
      const flickDy = Math.max(20, -recentDy, -totalDy * 0.65);
      const flickDt = Math.max(14, isRecentFlick ? recentDt : totalDt * 0.6);
      const pxPerMs = flickDy / flickDt; // tipicamente ~0.35 .. 2.2 px/ms

      const normPower = Math.max(0, Math.min(1, (pxPerMs - 0.24) / 1.5));
      const vs = 0.124 + normPower * 0.076; // 21 km/h .. 34 km/h

      const refStart = isRecentFlick && !isFullSwipe ? recent : { cx: bowlGesture.startX, cy: bowlGesture.startY };
      const startWorld = unprojectScreenToBowl(refStart.cx, Math.min(485, refStart.cy));
      const endWorld = unprojectScreenToBowl(endPt.cx, Math.max(175, endPt.cy));
      const dsWorld = Math.max(2.4, endWorld.s - startWorld.s);
      const flickSlope = Math.max(-0.095, Math.min(0.095, (endWorld.x - bowlStartX) / dsWorld));

      // Quando è selezionato "⬆️ Giro: Dritto" (default), il tiro resta 100% dritto senza hook!
      let extraHook = 0;
      if (BOWL_SPIN_MODES[bowlSpinIdx].hookVal !== 0) {
        const midPt = bowlGesture.pts[Math.floor(bowlGesture.pts.length / 2)];
        const curveArchPx = endPt.cx - (2 * midPt.cx - bowlGesture.startX);
        extraHook = Math.max(-0.65, Math.min(0.65, (curveArchPx / 180) * 0.7));
      }

      bowlAimSlope = flickSlope;
      bowlGesture = null;
      launchBowlingBall({ vs, slope: flickSlope, extraHook });
      return;
    }

    bowlGesture = null;
    drawBowlingScene();
  };

  bowlCanvas.addEventListener('pointerup', finishBowlGesture);
  bowlCanvas.addEventListener('pointercancel', () => {
    bowlGesture = null;
  });

  // Opzioni Biliardo Realistico: 15 Bilie / 9 Bilie / Effetto sul Pallino / Reset
  const btnRack15 = document.getElementById('btn-bil-rack-15');
  const btnRack9 = document.getElementById('btn-bil-rack-9');
  const btnSpin = document.getElementById('btn-bil-spin-cycle');

  if (btnRack15 && btnRack9) {
    btnRack15.addEventListener('click', () => {
      bilRackMode = 15;
      btnRack15.classList.add('is-active');
      btnRack9.classList.remove('is-active');
      playSfxTone(659.25, 0, 0.14);
      resetBiliardoTable();
    });
    btnRack9.addEventListener('click', () => {
      bilRackMode = 9;
      btnRack9.classList.add('is-active');
      btnRack15.classList.remove('is-active');
      playSfxTone(659.25, 0, 0.14);
      resetBiliardoTable();
    });
  }

  const btnSpinFs = document.getElementById('btn-bil-spin-fs');
  const btnResetFs = document.getElementById('btn-bil-reset-fs');

  const cycleBilSpin = () => {
    const order = ['flat', 'top', 'back'];
    bilSpinMode = order[(order.indexOf(bilSpinMode) + 1) % order.length];
    const labels = {
      flat: '⚪ Effetto: Piatto',
      top: '⬆️ Effetto: Seguito',
      back: '⬇️ Effetto: Retrocesso'
    };
    const icons = { flat: '⚪', top: '⬆️', back: '⬇️' };
    if (btnSpin) {
      btnSpin.textContent = labels[bilSpinMode];
      btnSpin.classList.toggle('is-active', bilSpinMode !== 'flat');
    }
    if (btnSpinFs) {
      btnSpinFs.textContent = icons[bilSpinMode];
    }
    playSfxTone(740, 0, 0.12);
    drawBiliardoScene();
  };

  if (btnSpin) btnSpin.addEventListener('click', cycleBilSpin);
  if (btnSpinFs) btnSpinFs.addEventListener('click', cycleBilSpin);

  document.getElementById('btn-biliardo-shoot').addEventListener('click', () => {
    shootCueBallWithPct(bilPresetPowerPct);
  });

  const triggerBilReset = () => {
    playSfxTone(659.25, 0, 0.18);
    resetBiliardoTable();
  };
  document.getElementById('btn-biliardo-reset').addEventListener('click', triggerBilReset);
  if (btnResetFs) btnResetFs.addEventListener('click', triggerBilReset);

  // 1) MIRA SUL TAVOLO (compatibile anche con rotazione Orizzontale 90° CSS!)
  const getBilCoords = (ev) => {
    const uv = getElementLocalUV(bilCanvas, ev);
    return {
      x: uv.u * BIL_W,
      y: uv.v * BIL_H
    };
  };

  let bilTableTouchMode = null; // 'stick' | 'target' | 'place_cue'

  bilCanvas.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    if (areBiliardoBallsMoving()) return;
    try {
      bilCanvas.setPointerCapture(ev.pointerId);
    } catch (_) {}

    const pt = getBilCoords(ev);
    const cue = bilBalls[0];
    const dx = pt.x - cue.x;
    const dy = pt.y - cue.y;
    const dist = Math.hypot(dx, dy);

    // Se è Pallino in Mano e tocca la bilia bianca, permette di spostarla ovunque sul panno!
    if (bilBallInHand && dist <= BIL_BALL_R * 2.4) {
      bilDraggingCueBall = true;
      bilTableTouchMode = 'place_cue';
      return;
    }

    bilIsAimingTable = true;
    const stickDirX = -Math.cos(bilAimAngle);
    const stickDirY = -Math.sin(bilAimAngle);
    const alongStick = dx * stickDirX + dy * stickDirY;

    const touchedObjectBall = bilBalls.some(
      (b) => b.num > 0 && !b.potted && Math.hypot(pt.x - b.x, pt.y - b.y) <= BIL_BALL_R * 1.9
    );

    if (!touchedObjectBall && alongStick >= 0 && dist > 10) {
      // Ha toccato dal lato della stecca: la stecca resta esattamente sotto il dito!
      bilTableTouchMode = 'stick';
      bilAimAngle = Math.atan2(cue.y - pt.y, cue.x - pt.x);
    } else if (dist > 10) {
      // Ha toccato davanti (es. una bilia o una buca): il mirino punta lì!
      bilTableTouchMode = 'target';
      bilAimAngle = Math.atan2(dy, dx);
    }
    drawBiliardoScene();
  });

  bilCanvas.addEventListener('pointermove', (ev) => {
    if (!bilIsAimingTable && !bilDraggingCueBall) return;
    ev.preventDefault();
    const pt = getBilCoords(ev);
    const cue = bilBalls[0];

    if (bilDraggingCueBall && bilTableTouchMode === 'place_cue') {
      const candX = Math.max(BIL_LEFT + BIL_BALL_R + 4, Math.min(BIL_RIGHT - BIL_BALL_R - 4, pt.x));
      const candY = Math.max(BIL_TOP + BIL_BALL_R + 4, Math.min(BIL_BOTTOM - BIL_BALL_R - 4, pt.y));
      const overlapsOther = bilBalls.some(
        (b) => b.num > 0 && !b.potted && Math.hypot(candX - b.x, candY - b.y) < BIL_BALL_R * 2.15
      );
      if (!overlapsOther) {
        cue.x = candX;
        cue.y = candY;
      }
      drawBiliardoScene();
      return;
    }

    const dx = pt.x - cue.x;
    const dy = pt.y - cue.y;
    if (Math.hypot(dx, dy) > 10) {
      if (bilTableTouchMode === 'stick') {
        bilAimAngle = Math.atan2(cue.y - pt.y, cue.x - pt.x);
      } else {
        bilAimAngle = Math.atan2(dy, dx);
      }
      drawBiliardoScene();
    }
  });

  const finishTableAim = (ev) => {
    if (!bilIsAimingTable && !bilDraggingCueBall) return;
    bilIsAimingTable = false;
    bilDraggingCueBall = false;
    bilTableTouchMode = null;
    try {
      bilCanvas.releasePointerCapture(ev.pointerId);
    } catch (_) {}
    drawBiliardoScene();
  };
  bilCanvas.addEventListener('pointerup', finishTableAim);
  bilCanvas.addEventListener('pointercancel', finishTableAim);

  // 2) BARRA CALIBRATA DI TIRO DELLA STECCA (compatibile anche con rotazione Orizzontale 90° CSS!)
  const powerTrack = document.getElementById('bil-power-track');
  let pullingPowerBar = false;
  let currentPullPct = 0;

  const computePullPctFromEvent = (ev) => {
    const uv = getElementLocalUV(powerTrack, ev);
    const isHoriz = powerTrack.offsetWidth > powerTrack.offsetHeight * 1.4;
    const ratio = isHoriz ? uv.u : uv.v;
    return Math.max(0, Math.min(100, ratio * 100));
  };

  if (powerTrack) {
    powerTrack.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      if (areBiliardoBallsMoving()) return;
      try {
        powerTrack.setPointerCapture(ev.pointerId);
      } catch (_) {}
      pullingPowerBar = true;
      currentPullPct = Math.max(10, computePullPctFromEvent(ev));
      bilPresetPowerPct = Math.round(currentPullPct);
      bilCuePull = (currentPullPct / 100) * 62;
      syncBiliardoPowerUI(currentPullPct, currentPullPct);
      drawBiliardoScene();
    });

    powerTrack.addEventListener('pointermove', (ev) => {
      if (!pullingPowerBar) return;
      ev.preventDefault();
      currentPullPct = computePullPctFromEvent(ev);
      if (currentPullPct >= 6) bilPresetPowerPct = Math.round(currentPullPct);
      bilCuePull = (currentPullPct / 100) * 62;
      syncBiliardoPowerUI(currentPullPct, Math.max(6, currentPullPct));
      drawBiliardoScene();
    });

    const releasePowerBar = (ev) => {
      if (!pullingPowerBar) return;
      pullingPowerBar = false;
      try {
        powerTrack.releasePointerCapture(ev.pointerId);
      } catch (_) {}
      if (currentPullPct >= 6) {
        shootCueBallWithPct(currentPullPct);
      } else {
        // Annulla il tiro dolcemente se riporti la stecca fino a zero!
        bilCuePull = 0;
        syncBiliardoPowerUI(0, bilPresetPowerPct);
        drawBiliardoScene();
      }
      currentPullPct = 0;
    };
    powerTrack.addEventListener('pointerup', releasePowerBar);
    powerTrack.addEventListener('pointercancel', () => {
      pullingPowerBar = false;
      bilCuePull = 0;
      syncBiliardoPowerUI(0, bilPresetPowerPct);
      drawBiliardoScene();
    });
  }

  window.addEventListener('resize', () => {
    syncBiliardoPowerUI(0, bilPresetPowerPct);
  });

  resetBowlingPins();
  resetBiliardoTable();
}

/* ==========================================================================
   MODALITÀ SCHERMO INTERO UNIVERSALE (SOLO CAMPO + ESSENZIALI + ROTAZIONE ORIZZONTALE!)
   ========================================================================== */

let activeUniversalFsPanel = null;
let ufsWantLandscape = true;

function syncUniversalFullscreenOrientation() {
  const btnRotate = document.getElementById('btn-ufs-rotate');
  if (!activeUniversalFsPanel) {
    document.body.classList.remove('ufs-landscape-layout');
    return;
  }

  const vw = (window.visualViewport ? window.visualViewport.width : window.innerWidth) || 390;
  const vh = (window.visualViewport ? window.visualViewport.height : window.innerHeight) || 844;
  const isWideDesktop = vw >= 900 && vw > vh;
  if (btnRotate) btnRotate.hidden = isWideDesktop;

  const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
  const isNativeFullscreen = fsEl === activeUniversalFsPanel;

  if (ufsWantLandscape) {
    // In :fullscreen nativo su schermo verticale il top-layer ignora rotate(90deg):
    // applica la rotazione CSS 90° solo nel fallback (es. iPhone Safari), altrimenti resta verticale pulito!
    const canCssRotate90 = vh > vw && !isNativeFullscreen;
    const effectiveLandscape = vw > vh || canCssRotate90;
    document.body.classList.toggle('ufs-landscape-layout', effectiveLandscape);
    activeUniversalFsPanel.classList.toggle('is-css-landscape-90', canCssRotate90);
    if (btnRotate) btnRotate.textContent = effectiveLandscape ? '🔄 Verticale' : '🔄 Orizzontale';
  } else {
    activeUniversalFsPanel.classList.remove('is-css-landscape-90');
    document.body.classList.toggle('ufs-landscape-layout', vw > vh);
    if (btnRotate) btnRotate.textContent = '🔄 Orizzontale';
  }

  setTimeout(() => {
    syncBiliardoPowerUI(0, bilPresetPowerPct);
    drawBiliardoScene();
    drawBowlingScene();
    drawRigoriScene();
    drawRunnerSceneFrame();
    if (typeof drawPuzzleScene === 'function') drawPuzzleScene();
    if (typeof drawCanzoniStage === 'function') drawCanzoniStage();
  }, 40);
}

function openActiveGameFullscreen(specificPanelEl = null) {
  const panel =
    specificPanelEl || document.querySelector('.activity-panel.is-visible');
  if (!panel) return;

  // Mano Libera usa la sua tela immersiva dedicata senza bordi (con rotazione orizzontale!)
  if (panel.id === 'panel-libera') {
    enterFreehandFullscreen();
    return;
  }

  if (activeUniversalFsPanel && activeUniversalFsPanel !== panel) {
    exitUniversalGameFullscreen(false);
  }

  const isScrollableCardPanel = [
    'panel-cartoni',
    'panel-spidey',
    'panel-grafia',
    'panel-soundboard',
    'panel-sport-avatar',
    'panel-magneti',
    'panel-corpo',
    'panel-memory',
    'panel-mappamondo',
    'panel-citta',
    'panel-dinopark',
    'panel-animali',
    'panel-esplora',
    'panel-mescola',
    'panel-uova'
  ].includes(panel.id);

  activeUniversalFsPanel = panel;
  // I pannelli a schede (Cartoni, Spidey, Animali, Dinosauri) restano verticali su smartphone; i campi di gioco ruotano in orizzontale!
  ufsWantLandscape = !isScrollableCardPanel;
  document.body.classList.add('game-panel-fs-active');
  panel.classList.add('is-game-fullscreen');

  // Sposta #universal-fs-hud DENTRO il pannello così resta visibile sia col Fullscreen nativo sia ruotato a 90°!
  const hud = document.getElementById('universal-fs-hud');
  if (hud) {
    panel.prepend(hud);
    hud.hidden = false;
  }

  const isPortraitViewport = window.innerHeight > window.innerWidth;
  const preferCssLandscapeFs = panel.id === 'panel-pianoforte' && isPortraitViewport;
  const reqFs = preferCssLandscapeFs ? null : (panel.requestFullscreen || panel.webkitRequestFullscreen);
  if (reqFs) {
    try {
      const p = reqFs.call(panel, { navigationUI: 'hide' });
      if (p && typeof p.then === 'function') {
        p.then(() => {
          if (ufsWantLandscape && screen.orientation && typeof screen.orientation.lock === 'function') {
            screen.orientation.lock('landscape').catch(() => {});
          }
          syncUniversalFullscreenOrientation();
        }).catch(() => {});
      }
    } catch (_) {}
  } else if (ufsWantLandscape && screen.orientation && typeof screen.orientation.lock === 'function') {
    try {
      screen.orientation.lock('landscape').catch(() => {});
    } catch (_) {}
  }

  syncUniversalFullscreenOrientation();
  setTimeout(syncUniversalFullscreenOrientation, 160);
}

function exitUniversalGameFullscreen(exitNative = true) {
  const hud = document.getElementById('universal-fs-hud');
  if (hud) {
    hud.hidden = true;
    document.body.appendChild(hud);
  }

  document.body.classList.remove('game-panel-fs-active');
  document.body.classList.remove('ufs-landscape-layout');
  document.querySelectorAll('.activity-panel.is-game-fullscreen').forEach((p) => {
    p.classList.remove('is-game-fullscreen');
    p.classList.remove('is-css-landscape-90');
  });
  activeUniversalFsPanel = null;

  if (screen.orientation && typeof screen.orientation.unlock === 'function') {
    try {
      screen.orientation.unlock();
    } catch (_) {}
  }

  if (exitNative) {
    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    if (fsEl) {
      const exitFn = document.exitFullscreen || document.webkitExitFullscreen;
      if (exitFn) {
        try {
          const p = exitFn.call(document);
          if (p && typeof p.catch === 'function') p.catch(() => {});
        } catch (_) {}
      }
    }
  }

  setTimeout(() => {
    syncBiliardoPowerUI(0, bilPresetPowerPct);
    drawBiliardoScene();
    drawBowlingScene();
  }, 80);
}

function initUniversalGameFullscreen() {
  // Aggiunge il pulsante "⛶ Schermo Intero" in cima a OGNI singolo pannello di gioco!
  document.querySelectorAll('.activity-panel').forEach((panel) => {
    if (panel.id === 'panel-libera') return;
    const shell = panel.querySelector('.storybook-shell');
    if (!shell || shell.querySelector('.panel-fs-top-row')) return;

    const topRow = document.createElement('div');
    topRow.className = 'panel-fs-top-row';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'panel-fs-launch-btn';
    btn.innerHTML = '<span aria-hidden="true">⛶</span><span>Schermo Intero</span>';
    btn.addEventListener('click', () => openActiveGameFullscreen(panel));
    topRow.appendChild(btn);
    shell.prepend(topRow);
  });

  const submenuFsBtn = document.getElementById('btn-submenu-open-fullscreen');
  if (submenuFsBtn) {
    submenuFsBtn.addEventListener('click', () => openActiveGameFullscreen());
  }

  const btnExit = document.getElementById('btn-ufs-exit');
  const btnSfx = document.getElementById('btn-ufs-toggle-sfx');
  const btnRotate = document.getElementById('btn-ufs-rotate');

  if (btnExit) {
    btnExit.addEventListener('click', () => exitUniversalGameFullscreen(true));
  }
  if (btnSfx) {
    btnSfx.addEventListener('click', () => toggleSfxAudioChannel());
  }
  if (btnRotate) {
    btnRotate.addEventListener('click', () => {
      ufsWantLandscape = !ufsWantLandscape;
      if (screen.orientation && typeof screen.orientation.lock === 'function') {
        screen.orientation.lock(ufsWantLandscape ? 'landscape' : 'portrait').catch(() => {});
      }
      playSfxTone(659.25, 0, 0.12);
      syncUniversalFullscreenOrientation();
    });
  }

  const onViewportChange = () => {
    if (activeUniversalFsPanel) {
      syncUniversalFullscreenOrientation();
    }
  };
  window.addEventListener('resize', onViewportChange);
  window.addEventListener('orientationchange', onViewportChange);
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', onViewportChange);
  }

  const onFsChange = () => {
    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    if (!fsEl && activeUniversalFsPanel) {
      exitUniversalGameFullscreen(false);
    } else if (activeUniversalFsPanel) {
      syncUniversalFullscreenOrientation();
    }
  };
  document.addEventListener('fullscreenchange', onFsChange);
  document.addEventListener('webkitfullscreenchange', onFsChange);

  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && activeUniversalFsPanel) {
      exitUniversalGameFullscreen(true);
    }
  });
}

/* ==========================================================================
   GIOCO 10: CALCIO DI RIGORE CON VERI SUONI STADIO + GRANDE EFFETTO OLA!
   ========================================================================== */

const RIG_W = 760;
const RIG_H = 520;
const GOAL_LEFT = 190;
const GOAL_RIGHT = 570;
const GOAL_TOP = 156;
const GOAL_BOTTOM = 318;
const BALL_START_X = RIG_W / 2;
const BALL_START_Y = 462;

const FAN_SHIRT_COLORS = [
  '#E85349', '#F9C74F', '#43AA65', '#3298DC',
  '#F68B2C', '#9B5DE5', '#F472B6', '#00BBF9'
];

let rigCanvas = null;
let rigCtx = null;
let rigFans = [];
let rigGoalsCount = 0;
let rigOlaCount = 0;
let rigOlaWaveActive = false;
let rigOlaPhase = 0; // scorre da 0 a 1 durante i 2 giri di Ola sugli spalti!
let rigNetRipple = { active: false, x: RIG_W / 2, y: 230, t: 0 };
let rigBanner = { text: '', timer: 0, color: '#FFE66D' };
let rigConfetti = [];
let rigRafId = null;

let rigBall = {
  inFlight: false,
  t: 0,
  startX: BALL_START_X,
  startY: BALL_START_Y,
  targetX: RIG_W / 2,
  targetY: 220,
  x: BALL_START_X,
  y: BALL_START_Y,
  spin: 0,
  willScore: true
};

let rigGoalie = {
  x: RIG_W / 2,
  targetX: RIG_W / 2,
  diveYOffset: 0,
  tilt: 0
};

function buildStadiumFans() {
  rigFans = [];
  const rowYs = [62, 96, 130];
  rowYs.forEach((ry, rIdx) => {
    const count = 15;
    for (let i = 0; i < count; i++) {
      const fx = 34 + (i / (count - 1)) * (RIG_W - 68) + (rIdx % 2 === 1 ? 12 : -6);
      rigFans.push({
        x: fx,
        baseY: ry,
        xNorm: fx / RIG_W,
        shirt: FAN_SHIRT_COLORS[(i + rIdx * 3) % FAN_SHIRT_COLORS.length],
        scarf: FAN_SHIRT_COLORS[(i + rIdx * 5 + 2) % FAN_SHIRT_COLORS.length]
      });
    }
  });
}

function triggerStadiumOlaWave(playRoar = true, customBanner = '🌊 OLA DELLO STADIO! EVVIVA!') {
  rigOlaWaveActive = true;
  rigOlaPhase = 0;
  rigOlaCount += 1;
  const olaEl = document.getElementById('rigori-ola-count');
  if (olaEl) olaEl.textContent = String(rigOlaCount);

  if (customBanner) {
    rigBanner = { text: customBanner, timer: 1.0, color: '#FFE66D' };
  }

  // Coriandoli festosi dagli spalti!
  for (let i = 0; i < 28; i++) {
    rigConfetti.push({
      x: 40 + Math.random() * (RIG_W - 80),
      y: 45 + Math.random() * 75,
      vx: (Math.random() - 0.5) * 4,
      vy: 1.5 + Math.random() * 3.2,
      color: FAN_SHIRT_COLORS[i % FAN_SHIRT_COLORS.length],
      size: 6 + Math.random() * 5,
      life: 1.0
    });
  }

  if (playRoar) {
    playSportSound('calcio_goal_ola', 0.94, 1.0);
  }
  ensureRigoriLoop();
}

function shootPenaltyKickTo(targetX, targetY) {
  if (rigBall.inFlight) return;

  const clampedX = Math.max(GOAL_LEFT + 26, Math.min(GOAL_RIGHT - 26, targetX));
  const clampedY = Math.max(GOAL_TOP + 24, Math.min(GOAL_BOTTOM - 18, targetY));

  rigBall.inFlight = true;
  rigBall.t = 0;
  rigBall.startX = BALL_START_X;
  rigBall.startY = BALL_START_Y;
  rigBall.targetX = clampedX;
  rigBall.targetY = clampedY;

  // Il bimbo segna circa l'82% dei tiri (divertente, gratificante e mai frustrante!)
  const willScore = Math.random() < 0.82;
  rigBall.willScore = willScore;

  if (willScore) {
    // Dino-Portiere si tuffa con entusiasmo dall'altro lato!
    const side = clampedX >= RIG_W / 2 ? -1 : 1;
    rigGoalie.targetX = RIG_W / 2 + side * (95 + Math.random() * 45);
  } else {
    // Parata buffa e simpatica di Dino-Portiere!
    rigGoalie.targetX = clampedX;
  }

  playSportSound('calcio_kick', 0.95, 0.96 + Math.random() * 0.08);
  ensureRigoriLoop();
}

function resolvePenaltyKickOutcome() {
  rigBall.inFlight = false;

  if (rigBall.willScore) {
    rigGoalsCount += 1;
    const gEl = document.getElementById('rigori-goals-count');
    if (gEl) gEl.textContent = String(rigGoalsCount);
    if (rigGoalsCount % 3 === 0) addStar(1);

    rigNetRipple = { active: true, x: rigBall.targetX, y: rigBall.targetY, t: 1.0 };
    triggerStadiumOlaWave(true, '⚽ GOOOOL! 🌊 PARTE LA OLA!');
    speakItalian('Gooool! Guarda la Ola dei tifosi sugli spalti!');
  } else {
    playSportSound('calcio_save', 0.9, 1.0);
    rigBanner = {
      text: '🧤 Parata simpatica di Dino! Ritenta subito!',
      timer: 0.95,
      color: '#90E0EF'
    };
    speakItalian('Che parata simpatica di Dino! Tira ancora!');
  }

  // Riporta dolcemente pallone sul dischetto e portiere al centro
  setTimeout(() => {
    if (!rigBall.inFlight) {
      rigBall.x = BALL_START_X;
      rigBall.y = BALL_START_Y;
      rigGoalie.targetX = RIG_W / 2;
      ensureRigoriLoop();
    }
  }, 950);
}

function drawDinoGoalkeeper(ctx, gx, gy, tilt) {
  ctx.save();
  ctx.translate(gx, gy);
  ctx.rotate(tilt);

  // Ombra sulla linea di porta
  ctx.fillStyle = 'rgba(15, 40, 20, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 38, 38, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Maglietta arancione brillante da portiere
  ctx.fillStyle = '#F68B2C';
  ctx.strokeStyle = '#2D231E';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-24, -8, 48, 42, 14);
  ctx.fill();
  ctx.stroke();

  // Numero 1 sul petto
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 18px Fredoka, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('1', 0, 20);

  // Testa verde sorridente di Dino-Portiere
  ctx.fillStyle = '#43AA65';
  ctx.beginPath();
  ctx.arc(0, -26, 23, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Occhietti allegri e sorriso
  ctx.fillStyle = '#2D231E';
  ctx.beginPath();
  ctx.arc(-8, -30, 3.5, 0, Math.PI * 2);
  ctx.arc(8, -30, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -22, 9, 0.15, Math.PI - 0.15);
  ctx.stroke();

  // Grandi guantoni imbottiti gialli!
  ctx.fillStyle = '#FFE66D';
  [[-38, -6], [38, -6]].forEach(([hx, hy]) => {
    ctx.beginPath();
    ctx.arc(hx, hy, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  ctx.restore();
}

function drawSoccerBall(ctx, bx, by, radius, spinAngle) {
  ctx.save();
  ctx.translate(bx, by);

  // Ombra sull'erba
  ctx.fillStyle = 'rgba(10, 35, 15, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, radius * 0.92, radius * 0.9, radius * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(spinAngle);

  // Sfera bianca
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Pentagoni classici neri/blu scuro
  ctx.fillStyle = '#1E293B';
  drawStarShapeFh(ctx, 0, 0, 5, radius * 0.38, radius * 0.32, '#1E293B', 0);
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.arc(Math.cos(ang) * radius * 0.78, Math.sin(ang) * radius * 0.78, radius * 0.22, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawRigoriScene() {
  if (!rigCtx) return;
  const ctx = rigCtx;
  ctx.clearRect(0, 0, RIG_W, RIG_H);

  // Cielo da grande stadio illuminato + riflettori
  const skyGrad = ctx.createLinearGradient(0, 0, 0, 150);
  skyGrad.addColorStop(0, '#1D3557');
  skyGrad.addColorStop(1, '#2A4D7F');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, RIG_W, 155);

  // Fasci di luce morbidi dei riflettori dello stadio
  [90, RIG_W - 90].forEach((lx) => {
    const beam = ctx.createRadialGradient(lx, 12, 4, lx, 12, 160);
    beam.addColorStop(0, 'rgba(255, 250, 200, 0.65)');
    beam.addColorStop(1, 'rgba(255, 250, 200, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.arc(lx, 12, 160, 0, Math.PI * 2);
    ctx.fill();
  });

  // Gradinate dello Stadio (3 anelli pieni di tifosi colorati che fanno la OLA!)
  ctx.fillStyle = '#33415C';
  ctx.fillRect(0, 38, RIG_W, 118);

  rigFans.forEach((fan) => {
    // Calcolo onda Messicana (2 onde consecutive che attraversano gli spalti da sinistra a destra!)
    let olaLift = 0;
    let armsUp = false;
    if (rigOlaWaveActive) {
      const waveCenter1 = rigOlaPhase * 1.45 - 0.15;
      const waveCenter2 = rigOlaPhase * 1.45 - 0.75;
      const d1 = Math.abs(fan.xNorm - waveCenter1);
      const d2 = Math.abs(fan.xNorm - waveCenter2);
      const bestD = Math.min(d1, d2);
      if (bestD < 0.19) {
        const crest = Math.cos((bestD / 0.19) * (Math.PI / 2));
        olaLift = crest * 24;
        armsUp = crest > 0.32;
      }
    }

    const fy = fan.baseY - olaLift;
    ctx.save();
    ctx.translate(fan.x, fy);

    // Busto maglietta tifoso
    ctx.fillStyle = fan.shirt;
    ctx.beginPath();
    ctx.roundRect(-11, 0, 22, 18, 6);
    ctx.fill();

    // Testa sorridente
    ctx.fillStyle = '#FFE5D9';
    ctx.beginPath();
    ctx.arc(0, -7, 8, 0, Math.PI * 2);
    ctx.fill();

    // Braccia alzate al cielo + sciarpa colorata durante il passaggio della OLA!
    if (armsUp) {
      ctx.strokeStyle = fan.shirt;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-9, 3);
      ctx.lineTo(-16, -15);
      ctx.moveTo(9, 3);
      ctx.lineTo(16, -15);
      ctx.stroke();

      // Sciarpa/striscione arcobaleno tra le mani durante l'onda!
      ctx.strokeStyle = fan.scarf;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-15, -16);
      ctx.quadraticCurveTo(0, -22, 15, -16);
      ctx.stroke();
    }
    ctx.restore();
  });

  // Cartellone bordo campo colorato
  ctx.fillStyle = '#E85349';
  ctx.fillRect(0, 148, RIG_W, 14);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 11px Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('⚽ STADIO DINOCOLORI  •  EVVIVA LO SPORT AMICO!  •  🌊 OLA SUGLI SPALTI ⚽', RIG_W / 2, 159);

  // Prato verde a fasce da calcio
  for (let strip = 0; strip < 7; strip++) {
    const sy = 162 + strip * 52;
    ctx.fillStyle = strip % 2 === 0 ? '#40916C' : '#52B788';
    ctx.fillRect(0, sy, RIG_W, 54);
  }

  // Linee bianche dell'area di rigore in prospettiva
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(GOAL_LEFT - 70, GOAL_BOTTOM);
  ctx.lineTo(GOAL_RIGHT + 70, GOAL_BOTTOM);
  ctx.lineTo(RIG_W - 35, RIG_H);
  ctx.lineTo(35, RIG_H);
  ctx.closePath();
  ctx.stroke();

  // Dischetto bianco del rigore
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(BALL_START_X, BALL_START_Y + 22, 12, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Rete della porta (con rigonfiamento elastico quando entra il pallone!)
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.fillRect(GOAL_LEFT, GOAL_TOP, GOAL_RIGHT - GOAL_LEFT, GOAL_BOTTOM - GOAL_TOP);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 1.6;

  for (let gx = GOAL_LEFT; gx <= GOAL_RIGHT; gx += 22) {
    ctx.beginPath();
    for (let gy = GOAL_TOP; gy <= GOAL_BOTTOM; gy += 16) {
      let ox = 0;
      let oy = 0;
      if (rigNetRipple.active) {
        const d = Math.hypot(gx - rigNetRipple.x, gy - rigNetRipple.y);
        if (d < 90) {
          const push = (1 - d / 90) * Math.sin(rigNetRipple.t * Math.PI * 5) * 14 * rigNetRipple.t;
          ox = push * 0.4;
          oy = -Math.abs(push);
        }
      }
      if (gy === GOAL_TOP) ctx.moveTo(gx + ox, gy + oy);
      else ctx.lineTo(gx + ox, gy + oy);
    }
    ctx.stroke();
  }
  for (let gy = GOAL_TOP; gy <= GOAL_BOTTOM; gy += 20) {
    ctx.beginPath();
    ctx.moveTo(GOAL_LEFT, gy);
    ctx.lineTo(GOAL_RIGHT, gy);
    ctx.stroke();
  }
  ctx.restore();

  // Pali e traversa bianchi lucidi della porta
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 11;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(GOAL_LEFT, GOAL_BOTTOM);
  ctx.lineTo(GOAL_LEFT, GOAL_TOP);
  ctx.lineTo(GOAL_RIGHT, GOAL_TOP);
  ctx.lineTo(GOAL_RIGHT, GOAL_BOTTOM);
  ctx.stroke();

  // Mirini amichevoli negli angoli della porta quando il pallone è pronto sul dischetto
  if (!rigBall.inFlight) {
    const targets = [
      [GOAL_LEFT + 48, GOAL_TOP + 42],
      [GOAL_RIGHT - 48, GOAL_TOP + 42],
      [GOAL_LEFT + 48, GOAL_BOTTOM - 34],
      [GOAL_RIGHT - 48, GOAL_BOTTOM - 34]
    ];
    targets.forEach(([tx, ty]) => {
      ctx.strokeStyle = 'rgba(255, 230, 109, 0.78)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(tx, ty, 18, 0, Math.PI * 2);
      ctx.stroke();
    });
  }

  // Dino-Portiere sulla linea di porta
  drawDinoGoalkeeper(ctx, rigGoalie.x, GOAL_BOTTOM - 34 + rigGoalie.diveYOffset, rigGoalie.tilt);

  // Pallone da calcio (scala prospettica da r=30 sul dischetto a r=17 in porta)
  const scaleT = rigBall.inFlight ? rigBall.t : 0;
  const ballR = 30 - 13 * scaleT;
  drawSoccerBall(ctx, rigBall.x, rigBall.y, ballR, rigBall.spin);

  // Coriandoli festa/Ola
  rigConfetti.forEach((c) => {
    ctx.save();
    ctx.globalAlpha = Math.max(0, c.life);
    ctx.fillStyle = c.color;
    ctx.fillRect(c.x, c.y, c.size, c.size * 0.65);
    ctx.restore();
  });

  // Grande striscione "GOOOOL! PARTE LA OLA!"
  if (rigBanner.timer > 0 && rigBanner.text) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, rigBanner.timer * 1.8);
    ctx.fillStyle = 'rgba(22, 33, 62, 0.88)';
    ctx.beginPath();
    ctx.roundRect(RIG_W / 2 - 235, 344, 470, 52, 24);
    ctx.fill();
    ctx.fillStyle = rigBanner.color;
    ctx.font = '700 22px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(rigBanner.text, RIG_W / 2, 377);
    ctx.restore();
  }
}

function stepRigoriLoop() {
  let active = false;

  if (rigBall.inFlight) {
    active = true;
    rigBall.t = Math.min(1, rigBall.t + 0.042);
    const t = rigBall.t;
    // Parabola morbida in 3D verso l'incrocio dei pali!
    const arcLift = Math.sin(t * Math.PI) * 58;
    rigBall.x = rigBall.startX + (rigBall.targetX - rigBall.startX) * t;
    rigBall.y = rigBall.startY + (rigBall.targetY - rigBall.startY) * t - arcLift;
    rigBall.spin += 0.36;

    if (rigBall.t >= 1) {
      resolvePenaltyKickOutcome();
    }
  }

  // Movimento morbido di Dino-Portiere
  if (Math.abs(rigGoalie.targetX - rigGoalie.x) > 0.6) {
    active = true;
    const delta = rigGoalie.targetX - rigGoalie.x;
    rigGoalie.x += delta * 0.18;
    rigGoalie.tilt = Math.max(-0.55, Math.min(0.55, delta * 0.008));
    rigGoalie.diveYOffset = -Math.min(16, Math.abs(delta) * 0.15);
  } else {
    rigGoalie.tilt *= 0.82;
    rigGoalie.diveYOffset *= 0.82;
  }

  // Avanzamento della Grande OLA sugli spalti!
  if (rigOlaWaveActive) {
    active = true;
    rigOlaPhase += 0.011;
    if (rigOlaPhase >= 1.35) {
      rigOlaWaveActive = false;
      rigOlaPhase = 0;
    }
  }

  if (rigNetRipple.active) {
    active = true;
    rigNetRipple.t -= 0.03;
    if (rigNetRipple.t <= 0) rigNetRipple.active = false;
  }

  for (let i = rigConfetti.length - 1; i >= 0; i--) {
    active = true;
    const c = rigConfetti[i];
    c.x += c.vx;
    c.y += c.vy;
    c.life -= 0.018;
    if (c.life <= 0) rigConfetti.splice(i, 1);
  }

  if (rigBanner.timer > 0) {
    active = true;
    rigBanner.timer = Math.max(0, rigBanner.timer - 0.013);
  }

  drawRigoriScene();

  if (active) {
    rigRafId = requestAnimationFrame(stepRigoriLoop);
  } else {
    rigRafId = null;
  }
}

function ensureRigoriLoop() {
  if (!rigRafId) {
    rigRafId = requestAnimationFrame(stepRigoriLoop);
  }
}

function initPenaltyKickGame() {
  rigCanvas = document.getElementById('rigori-canvas');
  if (!rigCanvas) return;
  rigCtx = rigCanvas.getContext('2d');

  buildStadiumFans();

  // Fischio dell'arbitro + Pulsante dedicato OLA!
  document.getElementById('btn-rigori-whistle').addEventListener('click', () => {
    playSportSound('calcio_whistle', 0.92, 1.0);
    rigBanner = { text: '🏁 Fischio dell’Arbitro! Puoi tirare!', timer: 0.75, color: '#FFFFFF' };
    ensureRigoriLoop();
  });

  document.getElementById('btn-rigori-ola').addEventListener('click', () => {
    triggerStadiumOlaWave(true, '🌊 GRANDE OLA DELLO STADIO! 🙌');
  });

  // Tre grandi pulsanti tattili per i bimbi più piccoli
  document.getElementById('btn-kick-left').addEventListener('click', () => {
    shootPenaltyKickTo(GOAL_LEFT + 52, GOAL_TOP + 48 + Math.random() * 75);
  });
  document.getElementById('btn-kick-center').addEventListener('click', () => {
    shootPenaltyKickTo(RIG_W / 2 + (Math.random() - 0.5) * 60, GOAL_TOP + 46 + Math.random() * 60);
  });
  document.getElementById('btn-kick-right').addEventListener('click', () => {
    shootPenaltyKickTo(GOAL_RIGHT - 52, GOAL_TOP + 48 + Math.random() * 75);
  });

  // Tocco diretto sulla porta OPPURE swipe dal pallone verso la porta (compatibile anche con rotazione Orizzontale 90°!)
  let kickStartPt = null;
  const toRigCoords = (ev) => {
    const uv = getElementLocalUV(rigCanvas, ev);
    return {
      x: uv.u * RIG_W,
      y: uv.v * RIG_H
    };
  };

  rigCanvas.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    kickStartPt = toRigCoords(ev);
  });

  rigCanvas.addEventListener('pointerup', (ev) => {
    if (!kickStartPt) return;
    const endPt = toRigCoords(ev);
    const dragDist = Math.hypot(endPt.x - kickStartPt.x, endPt.y - kickStartPt.y);

    if (dragDist > 36 && endPt.y < kickStartPt.y) {
      // Swipe dal basso verso la porta!
      const projX = RIG_W / 2 + (endPt.x - kickStartPt.x) * 1.35;
      const projY = Math.max(GOAL_TOP + 28, Math.min(GOAL_BOTTOM - 24, endPt.y));
      shootPenaltyKickTo(projX, projY);
    } else if (kickStartPt.y < 145) {
      // Se il bimbo tocca direttamente gli spalti dei tifosi -> parte la OLA!
      triggerStadiumOlaWave(true, '🌊 EVVIVA! LA OLA DEI TIFOSI! 🙌');
    } else {
      // Tocco diretto nel punto della porta dove vuole calciare!
      shootPenaltyKickTo(endPt.x, endPt.y > GOAL_BOTTOM ? GOAL_TOP + 62 : endPt.y);
    }
    kickStartPt = null;
  });

  drawRigoriScene();
}

/* ==========================================================================
   GIOCO 11: PUZZLE MAGICO A MANO (6 • 12 • 24 • 36 Pezzi)
   Tagli: Incastro Classico (Jigsaw), Rettangolari/Quadrati, Triangolari, Poligoni
   Sagome: Forme Geometriche, Sagome Animali e Forme Varie per Bambini
   Spostamento diretto a mano con veri effetti sonori (.mp3) su canale sfxEnabled!
   ========================================================================== */

const PUZ_W = 920;
const PUZ_H = 540;
const PUZ_BOARD_CX = 278;
const PUZ_BOARD_CY = 270;
const PUZ_TRAY_X0 = 562;
const PUZ_TRAY_Y0 = 24;
const PUZ_TRAY_W = 336;
const PUZ_TRAY_H = 492;

const PUZZLE_SHAPES = [
  // 1. FORME GEOMETRICHE & CREATIVE (12)
  { id: 'rect_dino', cat: 'geom', icon: '🟦', label: 'Rettangolo Dino', isBox: true, bw: 456, bh: 342 },
  { id: 'square_space', cat: 'geom', icon: '🟩', label: 'Quadrato Spazio', isBox: true, bw: 404, bh: 404 },
  { id: 'tri_mountain', cat: 'geom', icon: '🔺', label: 'Triangolo Monti', isBox: false, bw: 444, bh: 408 },
  { id: 'hex_garden', cat: 'geom', icon: '⬢', label: 'Esagono Fiori', isBox: false, bw: 428, bh: 408 },
  { id: 'shape_circle_sun', cat: 'geom', silhouette: 'circle', icon: '☀️', label: 'Cerchio Sole', isBox: false, bw: 416, bh: 416 },
  { id: 'shape_diamond_gem', cat: 'geom', silhouette: 'diamond', icon: '💎', label: 'Rombo Gemma', isBox: false, bw: 424, bh: 424 },
  { id: 'shape_cloud_rainbow', cat: 'geom', silhouette: 'cloud', icon: '☁️', label: 'Nuvola Arcobaleno', isBox: false, bw: 456, bh: 356 },
  { id: 'shape_castle_magic', cat: 'geom', silhouette: 'castle', icon: '🏰', label: 'Castello Magico', isBox: false, bw: 436, bh: 424 },
  { id: 'shape_crown_king', cat: 'geom', silhouette: 'crown', icon: '👑', label: 'Corona Reale', isBox: false, bw: 444, bh: 368 },
  { id: 'shape_flower_spring', cat: 'geom', silhouette: 'flower', icon: '🌸', label: 'Fiore Primavera', isBox: false, bw: 424, bh: 424 },
  { id: 'shape_house_sweet', cat: 'geom', silhouette: 'house', icon: '🏠', label: 'Casetta Dolce', isBox: false, bw: 424, bh: 416 },
  { id: 'shape_moon_night', cat: 'geom', silhouette: 'circle', icon: '🌙', label: 'Luna & Stelle', isBox: false, bw: 416, bh: 416 },

  // 2. PERSONAGGI DISNEY (12 — Solo Sagoma Personaggio!)
  { id: 'disney_topolino', cat: 'disney', silhouette: 'char_mickey', icon: '🐭', label: 'Topolino', isBox: false, bw: 372, bh: 418, imgSrc: 'assets/cartoons/topolino.webp', isCutout: true },
  { id: 'disney_topolina', cat: 'disney', silhouette: 'char_minnie', icon: '🎀', label: 'Topolina', isBox: false, bw: 344, bh: 418, imgSrc: 'assets/cartoons/topolina.webp', isCutout: true },
  { id: 'disney_paperino', cat: 'disney', silhouette: 'char_duck', icon: '🦆', label: 'Paperino', isBox: false, bw: 332, bh: 418, imgSrc: 'assets/cartoons/paperino.webp', isCutout: true },
  { id: 'disney_paperina', cat: 'disney', silhouette: 'char_duck', icon: '🎀', label: 'Paperina', isBox: false, bw: 312, bh: 418, imgSrc: 'assets/cartoons/paperina.webp', isCutout: true },
  { id: 'disney_pippo', cat: 'disney', silhouette: 'char_goofy', icon: '🐶', label: 'Pippo', isBox: false, bw: 332, bh: 420, imgSrc: 'assets/cartoons/pippo.webp', isCutout: true },
  { id: 'disney_elsa', cat: 'disney', silhouette: 'char_princess', icon: '❄️', label: 'Elsa', isBox: false, bw: 356, bh: 420, imgSrc: 'assets/cartoons/elsa.webp' },
  { id: 'disney_anna', cat: 'disney', silhouette: 'char_princess', icon: '🌻', label: 'Anna', isBox: false, bw: 356, bh: 420, imgSrc: 'assets/cartoons/anna.webp' },
  { id: 'disney_olaf', cat: 'disney', silhouette: 'char_snowman', icon: '⛄', label: 'Olaf', isBox: false, bw: 352, bh: 420, imgSrc: 'assets/cartoons/olaf.webp' },
  { id: 'disney_simba', cat: 'disney', silhouette: 'char_lion', icon: '🦁', label: 'Simba', isBox: false, bw: 412, bh: 404, imgSrc: 'assets/cartoons/simba.webp' },
  { id: 'disney_aladdin', cat: 'disney', silhouette: 'char_hero', icon: '🪔', label: 'Aladdin', isBox: false, bw: 348, bh: 420, imgSrc: 'assets/cartoons/aladdin.webp' },
  { id: 'disney_ariel', cat: 'disney', silhouette: 'char_princess', icon: '🧜‍♀️', label: 'Ariel', isBox: false, bw: 364, bh: 420, imgSrc: 'assets/cartoons/ariel.webp' },
  { id: 'disney_mirabel', cat: 'disney', silhouette: 'char_princess', icon: '🦋', label: 'Mirabel', isBox: false, bw: 372, bh: 416, imgSrc: 'assets/cartoons/mirabel.webp' },

  // 3. PERSONAGGI MARVEL (10 — Solo Sagoma Personaggio!)
  { id: 'marvel_spidey', cat: 'marvel', silhouette: 'char_hero', icon: '🕷️', label: 'Spidey', isBox: false, bw: 336, bh: 420, imgSrc: 'assets/cartoons/spidey.webp' },
  { id: 'marvel_gwen', cat: 'marvel', silhouette: 'char_hero', icon: '🕸️', label: 'Ghost-Spider', isBox: false, bw: 336, bh: 420, imgSrc: 'assets/cartoons/gwen.webp' },
  { id: 'marvel_spin', cat: 'marvel', silhouette: 'char_hero', icon: '⚡', label: 'Spin', isBox: false, bw: 336, bh: 420, imgSrc: 'assets/cartoons/spin.webp' },
  { id: 'marvel_ironman', cat: 'marvel', silhouette: 'char_hero', icon: '🦾', label: 'Iron Man', isBox: false, bw: 344, bh: 420, imgSrc: 'assets/cartoons/ironman.webp' },
  { id: 'marvel_cap', cat: 'marvel', silhouette: 'char_hero', icon: '🛡️', label: 'Capitan America', isBox: false, bw: 344, bh: 420, imgSrc: 'assets/cartoons/cap.webp' },
  { id: 'marvel_hulk', cat: 'marvel', silhouette: 'char_hulk', icon: '💚', label: 'Hulk', isBox: false, bw: 412, bh: 412, imgSrc: 'assets/cartoons/hulk.webp' },
  { id: 'marvel_groot', cat: 'marvel', silhouette: 'char_hero', icon: '🌱', label: 'Groot', isBox: false, bw: 348, bh: 420, imgSrc: 'assets/cartoons/groot.webp' },
  { id: 'marvel_panther', cat: 'marvel', silhouette: 'char_hero', icon: '🐾', label: 'Black Panther', isBox: false, bw: 348, bh: 420, imgSrc: 'assets/cartoons/panther.webp' },
  { id: 'marvel_venom', cat: 'marvel', silhouette: 'char_hulk', icon: '🖤', label: 'Venom', isBox: false, bw: 416, bh: 386, imgSrc: 'assets/cartoons/venom.webp' },
  { id: 'marvel_goblin', cat: 'marvel', silhouette: 'char_hero', icon: '🎃', label: 'Green Goblin', isBox: false, bw: 376, bh: 416, imgSrc: 'assets/cartoons/goblin.webp' },

  // 4. SAGOME ANIMALI (4)
  { id: 'anim_dino', cat: 'animali', icon: '🦕', label: 'Brontosauro', isBox: false, bw: 446, bh: 416 },
  { id: 'anim_lion', cat: 'animali', icon: '🦁', label: 'Re Leone', isBox: false, bw: 432, bh: 420 },
  { id: 'anim_butterfly', cat: 'animali', icon: '🦋', label: 'Farfalla', isBox: false, bw: 452, bh: 404 },
  { id: 'anim_whale', cat: 'animali', icon: '🐳', label: 'Balena Felice', isBox: false, bw: 456, bh: 392 },

  // 5. FORME VARIE PER BAMBINI (4)
  { id: 'kid_heart', cat: 'bimbi', icon: '❤️', label: 'Grande Cuore', isBox: false, bw: 432, bh: 404 },
  { id: 'kid_star', cat: 'bimbi', icon: '⭐', label: 'Stella Magica', isBox: false, bw: 438, bh: 420 },
  { id: 'kid_rocket', cat: 'bimbi', icon: '🚀', label: 'Razzo Spazio', isBox: false, bw: 416, bh: 432 },
  { id: 'kid_car', cat: 'bimbi', icon: '🚗', label: 'Macchinina', isBox: false, bw: 460, bh: 368 }
];

const puzImgCache = {};
const PUZ_PIECE_COUNTS = [6, 12, 24, 36];

let puzCanvas = null;
let puzCtx = null;
let puzArtCanvas = null;
let puzBoardBgCanvas = null;

let puzCategoryFilter = 'tutti'; // 'tutti' | 'disney' | 'marvel' | 'geom' | 'animali' | 'bimbi'
let puzShapeId = 'rect_dino';
let puzPieceCount = 6;
let puzCutStyle = 'jigsaw'; // 'jigsaw' | 'rect' | 'tri' | 'poly'
let puzShowGuide = true;

let puzPieces = [];
let puzTopZ = 10;
let puzActiveDrag = null; // { piece, grabDx, grabDy, slideAcc, lastSlideMs, lastX, lastY }
let puzConfetti = [];
let puzSparks = [];
let puzWinBannerTimer = 0;
let puzRafId = null;
let puzCompletedOnce = false;

function getActivePuzzleShapeDef() {
  return PUZZLE_SHAPES.find((s) => s.id === puzShapeId) || PUZZLE_SHAPES[0];
}

// Traccia il contorno vettoriale morbido di ciascuna delle 42 Sagome
function tracePuzzleSilhouettePath(ctx, shapeDef) {
  const { id, bw, bh, silhouette } = shapeDef;
  const x0 = PUZ_BOARD_CX - bw / 2;
  const y0 = PUZ_BOARD_CY - bh / 2;
  const cx = PUZ_BOARD_CX;
  const cy = PUZ_BOARD_CY;

  ctx.beginPath();

  if (id === 'rect_dino' || id === 'square_space' || silhouette === 'rect') {
    ctx.roundRect(x0, y0, bw, bh, 18);
    return;
  }

  if (silhouette === 'char_mickey' || silhouette === 'char_minnie') {
    const w = bw * 0.48;
    const h = bh * 0.48;
    // Sagoma Topolino/Topolina: orecchie tonde + testa + braccia + corpo/scarpe
    ctx.moveTo(cx, cy - h * 0.56);
    ctx.bezierCurveTo(cx + w * 0.16, cy - h * 0.98, cx + w * 0.78, cy - h * 1.02, cx + w * 0.80, cy - h * 0.56);
    ctx.quadraticCurveTo(cx + w * 0.80, cy - h * 0.34, cx + w * 0.52, cy - h * 0.28);
    ctx.quadraticCurveTo(cx + w * 0.98, cy - h * 0.12, cx + w * 0.96, cy + h * 0.16);
    ctx.quadraticCurveTo(cx + w * 0.92, cy + h * 0.34, cx + w * 0.62, cy + h * 0.36);
    ctx.quadraticCurveTo(cx + w * 0.74, cy + h * 0.78, cx + w * 0.66, cy + h * 0.96);
    ctx.quadraticCurveTo(cx + w * 0.32, cy + h * 1.02, cx + w * 0.14, cy + h * 0.84);
    ctx.lineTo(cx, cy + h * 0.68);
    ctx.lineTo(cx - w * 0.14, cy + h * 0.84);
    ctx.quadraticCurveTo(cx - w * 0.32, cy + h * 1.02, cx - w * 0.66, cy + h * 0.96);
    ctx.quadraticCurveTo(cx - w * 0.74, cy + h * 0.78, cx - w * 0.62, cy + h * 0.36);
    ctx.quadraticCurveTo(cx - w * 0.92, cy + h * 0.34, cx - w * 0.96, cy + h * 0.16);
    ctx.quadraticCurveTo(cx - w * 0.98, cy - h * 0.12, cx - w * 0.52, cy - h * 0.28);
    ctx.quadraticCurveTo(cx - w * 0.80, cy - h * 0.34, cx - w * 0.80, cy - h * 0.56);
    ctx.bezierCurveTo(cx - w * 0.78, cy - h * 1.02, cx - w * 0.16, cy - h * 0.98, cx, cy - h * 0.56);
    ctx.closePath();
    return;
  }

  if (silhouette === 'char_duck' || silhouette === 'char_goofy') {
    const w = bw * 0.48;
    const h = bh * 0.48;
    // Sagoma Paperino / Paperina / Pippo: testa + cappello/fiocco + corpo slanciato
    ctx.moveTo(cx, cy - h * 0.98);
    ctx.bezierCurveTo(cx + w * 0.52, cy - h * 0.98, cx + w * 0.68, cy - h * 0.60, cx + w * 0.54, cy - h * 0.26);
    ctx.quadraticCurveTo(cx + w * 0.96, cy - h * 0.08, cx + w * 0.90, cy + h * 0.26);
    ctx.quadraticCurveTo(cx + w * 0.74, cy + h * 0.50, cx + w * 0.62, cy + h * 0.56);
    ctx.quadraticCurveTo(cx + w * 0.72, cy + h * 0.96, cx + w * 0.34, cy + h * 0.98);
    ctx.lineTo(cx, cy + h * 0.78);
    ctx.lineTo(cx - w * 0.34, cy + h * 0.98);
    ctx.quadraticCurveTo(cx - w * 0.72, cy + h * 0.96, cx - w * 0.62, cy + h * 0.56);
    ctx.quadraticCurveTo(cx - w * 0.74, cy + h * 0.50, cx - w * 0.90, cy + h * 0.26);
    ctx.quadraticCurveTo(cx - w * 0.96, cy - h * 0.08, cx - w * 0.54, cy - h * 0.26);
    ctx.bezierCurveTo(cx - w * 0.68, cy - h * 0.60, cx - w * 0.52, cy - h * 0.98, cx, cy - h * 0.98);
    ctx.closePath();
    return;
  }

  if (silhouette === 'char_princess') {
    const w = bw * 0.48;
    const h = bh * 0.48;
    // Sagoma Principessa: testa + chioma fluente + vita + abito svasato
    ctx.moveTo(cx, cy - h * 0.98);
    ctx.bezierCurveTo(cx + w * 0.56, cy - h * 0.96, cx + w * 0.70, cy - h * 0.52, cx + w * 0.56, cy - h * 0.16);
    ctx.quadraticCurveTo(cx + w * 0.74, cy + h * 0.04, cx + w * 0.64, cy + h * 0.26);
    ctx.bezierCurveTo(cx + w * 0.92, cy + h * 0.56, cx + w * 0.98, cy + h * 0.88, cx + w * 0.86, cy + h * 0.98);
    ctx.quadraticCurveTo(cx, cy + h * 1.04, cx - w * 0.86, cy + h * 0.98);
    ctx.bezierCurveTo(cx - w * 0.98, cy + h * 0.88, cx - w * 0.92, cy + h * 0.56, cx - w * 0.64, cy + h * 0.26);
    ctx.quadraticCurveTo(cx - w * 0.74, cy + h * 0.04, cx - w * 0.56, cy - h * 0.16);
    ctx.bezierCurveTo(cx - w * 0.70, cy - h * 0.52, cx - w * 0.56, cy - h * 0.96, cx, cy - h * 0.98);
    ctx.closePath();
    return;
  }

  if (silhouette === 'char_snowman') {
    const w = bw * 0.48;
    const h = bh * 0.48;
    // Sagoma Pupazzo di Neve (Olaf): testa + pancia media + base tonda
    ctx.moveTo(cx, cy - h * 0.98);
    ctx.bezierCurveTo(cx + w * 0.52, cy - h * 0.96, cx + w * 0.56, cy - h * 0.46, cx + w * 0.34, cy - h * 0.26);
    ctx.bezierCurveTo(cx + w * 0.86, cy - h * 0.16, cx + w * 0.90, cy + h * 0.22, cx + w * 0.56, cy + h * 0.32);
    ctx.bezierCurveTo(cx + w * 0.88, cy + h * 0.52, cx + w * 0.86, cy + h * 0.98, cx, cy + h * 0.98);
    ctx.bezierCurveTo(cx - w * 0.86, cy + h * 0.98, cx - w * 0.88, cy + h * 0.52, cx - w * 0.56, cy + h * 0.32);
    ctx.bezierCurveTo(cx - w * 0.90, cy + h * 0.22, cx - w * 0.86, cy - h * 0.16, cx - w * 0.34, cy - h * 0.26);
    ctx.bezierCurveTo(cx - w * 0.56, cy - h * 0.46, cx - w * 0.52, cy - h * 0.96, cx, cy - h * 0.98);
    ctx.closePath();
    return;
  }

  if (silhouette === 'char_lion') {
    const w = bw * 0.48;
    const h = bh * 0.48;
    // Sagoma Simba: orecchie tonde + testa leonina + corpo fiero
    ctx.moveTo(cx, cy - h * 0.86);
    ctx.quadraticCurveTo(cx + w * 0.36, cy - h * 1.02, cx + w * 0.60, cy - h * 0.74);
    ctx.quadraticCurveTo(cx + w * 0.88, cy - h * 0.48, cx + w * 0.78, cy - h * 0.08);
    ctx.quadraticCurveTo(cx + w * 0.96, cy + h * 0.28, cx + w * 0.84, cy + h * 0.88);
    ctx.quadraticCurveTo(cx + w * 0.46, cy + h * 1.02, cx, cy + h * 0.94);
    ctx.quadraticCurveTo(cx - w * 0.46, cy + h * 1.02, cx - w * 0.84, cy + h * 0.88);
    ctx.quadraticCurveTo(cx - w * 0.96, cy + h * 0.28, cx - w * 0.78, cy - h * 0.08);
    ctx.quadraticCurveTo(cx - w * 0.88, cy - h * 0.48, cx - w * 0.60, cy - h * 0.74);
    ctx.quadraticCurveTo(cx - w * 0.36, cy - h * 1.02, cx, cy - h * 0.86);
    ctx.closePath();
    return;
  }

  if (silhouette === 'char_hero' || silhouette === 'char_hulk') {
    const w = bw * 0.48;
    const h = bh * 0.48;
    const shoulder = silhouette === 'char_hulk' ? 0.98 : 0.88;
    // Sagoma Super Eroe: testa + spalle larghe + braccia + gambe
    ctx.moveTo(cx, cy - h * 0.98);
    ctx.bezierCurveTo(cx + w * 0.44, cy - h * 0.98, cx + w * 0.48, cy - h * 0.56, cx + w * 0.34, cy - h * 0.36);
    ctx.quadraticCurveTo(cx + w * shoulder, cy - h * 0.28, cx + w * shoulder, cy + h * 0.14);
    ctx.quadraticCurveTo(cx + w * 0.84, cy + h * 0.38, cx + w * 0.60, cy + h * 0.42);
    ctx.lineTo(cx + w * 0.66, cy + h * 0.96);
    ctx.quadraticCurveTo(cx + w * 0.32, cy + h * 1.02, cx + w * 0.14, cy + h * 0.90);
    ctx.lineTo(cx, cy + h * 0.58);
    ctx.lineTo(cx - w * 0.14, cy + h * 0.90);
    ctx.quadraticCurveTo(cx - w * 0.32, cy + h * 1.02, cx - w * 0.66, cy + h * 0.96);
    ctx.lineTo(cx - w * 0.60, cy + h * 0.42);
    ctx.quadraticCurveTo(cx - w * 0.84, cy + h * 0.38, cx - w * shoulder, cy + h * 0.14);
    ctx.quadraticCurveTo(cx - w * shoulder, cy - h * 0.28, cx - w * 0.34, cy - h * 0.36);
    ctx.bezierCurveTo(cx - w * 0.48, cy - h * 0.56, cx - w * 0.44, cy - h * 0.98, cx, cy - h * 0.98);
    ctx.closePath();
    return;
  }

  if (silhouette === 'circle') {
    ctx.arc(cx, cy, Math.min(bw, bh) * 0.48, 0, Math.PI * 2);
    ctx.closePath();
    return;
  }

  if (silhouette === 'oval') {
    ctx.ellipse(cx, cy, bw * 0.48, bh * 0.46, 0, 0, Math.PI * 2);
    ctx.closePath();
    return;
  }

  if (silhouette === 'diamond') {
    const rx = bw * 0.48;
    const ry = bh * 0.48;
    ctx.moveTo(cx, cy - ry);
    ctx.lineTo(cx + rx, cy);
    ctx.lineTo(cx, cy + ry);
    ctx.lineTo(cx - rx, cy);
    ctx.closePath();
    return;
  }

  if (silhouette === 'shield') {
    const w = bw * 0.47;
    const h = bh * 0.48;
    ctx.moveTo(cx, cy - h);
    ctx.quadraticCurveTo(cx + w * 0.65, cy - h * 0.92, cx + w, cy - h * 0.62);
    ctx.quadraticCurveTo(cx + w * 0.98, cy + h * 0.32, cx, cy + h);
    ctx.quadraticCurveTo(cx - w * 0.98, cy + h * 0.32, cx - w, cy - h * 0.62);
    ctx.quadraticCurveTo(cx - w * 0.65, cy - h * 0.92, cx, cy - h);
    ctx.closePath();
    return;
  }

  if (silhouette === 'cloud') {
    const w = bw * 0.46;
    const h = bh * 0.44;
    ctx.moveTo(cx - w * 0.72, cy + h * 0.68);
    ctx.bezierCurveTo(cx - w * 1.06, cy + h * 0.68, cx - w * 1.08, cy - h * 0.14, cx - w * 0.62, cy - h * 0.24);
    ctx.bezierCurveTo(cx - w * 0.62, cy - h * 0.86, cx - w * 0.04, cy - h * 1.0, cx + w * 0.16, cy - h * 0.56);
    ctx.bezierCurveTo(cx + w * 0.54, cy - h * 0.92, cx + w * 0.98, cy - h * 0.46, cx + w * 0.82, cy - h * 0.06);
    ctx.bezierCurveTo(cx + w * 1.1, cy + h * 0.16, cx + w * 0.98, cy + h * 0.68, cx + w * 0.68, cy + h * 0.68);
    ctx.closePath();
    return;
  }

  if (silhouette === 'castle') {
    const w = bw * 0.46;
    const h = bh * 0.47;
    ctx.moveTo(cx - w, cy + h);
    ctx.lineTo(cx - w, cy - h * 0.52);
    ctx.lineTo(cx - w * 0.74, cy - h * 0.98);
    ctx.lineTo(cx - w * 0.48, cy - h * 0.52);
    ctx.lineTo(cx - w * 0.26, cy - h * 0.52);
    ctx.lineTo(cx, cy - h);
    ctx.lineTo(cx + w * 0.26, cy - h * 0.52);
    ctx.lineTo(cx + w * 0.48, cy - h * 0.52);
    ctx.lineTo(cx + w * 0.74, cy - h * 0.98);
    ctx.lineTo(cx + w, cy - h * 0.52);
    ctx.lineTo(cx + w, cy + h);
    ctx.closePath();
    return;
  }

  if (silhouette === 'crown') {
    const w = bw * 0.48;
    const h = bh * 0.46;
    ctx.moveTo(cx - w * 0.82, cy + h * 0.86);
    ctx.lineTo(cx - w, cy - h * 0.42);
    ctx.lineTo(cx - w * 0.42, cy + h * 0.06);
    ctx.lineTo(cx, cy - h * 0.92);
    ctx.lineTo(cx + w * 0.42, cy + h * 0.06);
    ctx.lineTo(cx + w, cy - h * 0.42);
    ctx.lineTo(cx + w * 0.82, cy + h * 0.86);
    ctx.closePath();
    return;
  }

  if (silhouette === 'flower') {
    const R = Math.min(bw, bh) * 0.47;
    const petals = 6;
    for (let i = 0; i < petals; i++) {
      const a0 = (i / petals) * Math.PI * 2 - Math.PI / 2;
      const aMid = ((i + 0.5) / petals) * Math.PI * 2 - Math.PI / 2;
      const a1 = ((i + 1) / petals) * Math.PI * 2 - Math.PI / 2;
      const sx = cx + Math.cos(a0) * R * 0.56;
      const sy = cy + Math.sin(a0) * R * 0.56;
      const cpX = cx + Math.cos(aMid) * R * 1.18;
      const cpY = cy + Math.sin(aMid) * R * 1.18;
      const ex = cx + Math.cos(a1) * R * 0.56;
      const ey = cy + Math.sin(a1) * R * 0.56;
      if (i === 0) ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(cpX, cpY, ex, ey);
    }
    ctx.closePath();
    return;
  }

  if (silhouette === 'house') {
    const w = bw * 0.46;
    const h = bh * 0.47;
    ctx.moveTo(cx, cy - h);
    ctx.lineTo(cx + w, cy - h * 0.08);
    ctx.lineTo(cx + w * 0.84, cy - h * 0.08);
    ctx.lineTo(cx + w * 0.84, cy + h);
    ctx.lineTo(cx - w * 0.84, cy + h);
    ctx.lineTo(cx - w * 0.84, cy - h * 0.08);
    ctx.lineTo(cx - w, cy - h * 0.08);
    ctx.closePath();
    return;
  }

  if (silhouette === 'hex') {
    const R = Math.min(bw, bh) * 0.48;
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      const px = cx + Math.cos(a) * R;
      const py = cy + Math.sin(a) * R;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    return;
  }

  if (silhouette === 'heart') {
    const w = bw * 0.48;
    const h = bh * 0.46;
    ctx.moveTo(cx, cy + h * 0.94);
    ctx.bezierCurveTo(cx - w * 1.18, cy + h * 0.16, cx - w * 0.96, cy - h * 0.92, cx, cy - h * 0.34);
    ctx.bezierCurveTo(cx + w * 0.96, cy - h * 0.92, cx + w * 1.18, cy + h * 0.16, cx, cy + h * 0.94);
    ctx.closePath();
    return;
  }

  if (silhouette === 'star') {
    const outerR = Math.min(bw, bh) * 0.48;
    const innerR = outerR * 0.48;
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const r = i % 2 === 0 ? outerR : innerR;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    return;
  }

  if (id === 'tri_mountain') {
    // Grande triangolo con angoli dolcemente smussati adatto ai bimbi
    const topX = cx;
    const topY = y0 + 10;
    const brX = x0 + bw - 10;
    const brY = y0 + bh - 12;
    const blX = x0 + 10;
    const blY = y0 + bh - 12;
    ctx.moveTo(topX, topY);
    ctx.lineTo(brX, brY);
    ctx.lineTo(blX, blY);
    ctx.closePath();
    return;
  }

  if (id === 'hex_garden') {
    const rx = bw * 0.48;
    const ry = bh * 0.48;
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI) / 3 - Math.PI / 6;
      const px = cx + Math.cos(ang) * rx;
      const py = cy + Math.sin(ang) * ry;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    return;
  }

  if (id === 'kid_heart') {
    const w = bw * 0.48;
    const h = bh * 0.46;
    ctx.moveTo(cx, cy + h * 0.95);
    ctx.bezierCurveTo(cx - w * 1.12, cy + h * 0.28, cx - w * 1.08, cy - h * 0.85, cx - w * 0.48, cy - h * 0.88);
    ctx.bezierCurveTo(cx - w * 0.14, cy - h * 0.90, cx, cy - h * 0.52, cx, cy - h * 0.42);
    ctx.bezierCurveTo(cx, cy - h * 0.52, cx + w * 0.14, cy - h * 0.90, cx + w * 0.48, cy - h * 0.88);
    ctx.bezierCurveTo(cx + w * 1.08, cy - h * 0.85, cx + w * 1.12, cy + h * 0.28, cx, cy + h * 0.95);
    ctx.closePath();
    return;
  }

  if (id === 'kid_star') {
    const outerR = Math.min(bw, bh) * 0.49;
    const innerR = outerR * 0.52; // Stella cicciotta a misura di bimbo!
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const ang = (i * Math.PI) / 5 - Math.PI / 2;
      const px = cx + Math.cos(ang) * r;
      const py = cy + Math.sin(ang) * r + 8;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    return;
  }

  if (id === 'anim_butterfly') {
    const w = bw * 0.48;
    const h = bh * 0.47;
    ctx.moveTo(cx, cy - h * 0.52);
    // Ala superiore e inferiore destra
    ctx.bezierCurveTo(cx + w * 0.35, cy - h * 1.05, cx + w * 1.08, cy - h * 0.92, cx + w * 0.98, cy - h * 0.12);
    ctx.bezierCurveTo(cx + w * 0.92, cy + h * 0.06, cx + w * 0.68, cy + h * 0.08, cx + w * 0.78, cy + h * 0.24);
    ctx.bezierCurveTo(cx + w * 0.96, cy + h * 0.68, cx + w * 0.48, cy + h * 1.04, cx + w * 0.12, cy + h * 0.66);
    // Coda corpo centrale
    ctx.quadraticCurveTo(cx, cy + h * 0.82, cx - w * 0.12, cy + h * 0.66);
    // Ala inferiore e superiore sinistra
    ctx.bezierCurveTo(cx - w * 0.48, cy + h * 1.04, cx - w * 0.96, cy + h * 0.68, cx - w * 0.78, cy + h * 0.24);
    ctx.bezierCurveTo(cx - w * 0.68, cy + h * 0.08, cx - w * 0.92, cy + h * 0.06, cx - w * 0.98, cy - h * 0.12);
    ctx.bezierCurveTo(cx - w * 1.08, cy - h * 0.92, cx - w * 0.35, cy - h * 1.05, cx, cy - h * 0.52);
    ctx.closePath();
    return;
  }

  if (id === 'anim_lion') {
    // Grande sagoma di Re Leone con criniera a petali morbidi tutto intorno!
    const lobes = 14;
    const baseR = Math.min(bw, bh) * 0.43;
    for (let i = 0; i < lobes; i++) {
      const a0 = (i / lobes) * Math.PI * 2;
      const aMid = ((i + 0.5) / lobes) * Math.PI * 2;
      const a1 = ((i + 1) / lobes) * Math.PI * 2;
      const rIn = baseR * 0.88;
      const rOut = baseR * 1.12;
      const p0x = cx + Math.cos(a0) * rIn;
      const p0y = cy + Math.sin(a0) * rIn;
      const pmx = cx + Math.cos(aMid) * rOut;
      const pmy = cy + Math.sin(aMid) * rOut;
      const p1x = cx + Math.cos(a1) * rIn;
      const p1y = cy + Math.sin(a1) * rIn;
      if (i === 0) ctx.moveTo(p0x, p0y);
      ctx.quadraticCurveTo(pmx, pmy, p1x, p1y);
    }
    ctx.closePath();
    return;
  }

  if (id === 'anim_whale') {
    const w = bw * 0.48;
    const h = bh * 0.46;
    // Sagoma paffuta di Balena con grande coda sollevata a destra!
    ctx.moveTo(cx - w * 0.95, cy + h * 0.22);
    ctx.bezierCurveTo(cx - w * 1.02, cy - h * 0.72, cx - w * 0.15, cy - h * 0.92, cx + w * 0.35, cy - h * 0.38);
    ctx.quadraticCurveTo(cx + w * 0.58, cy - h * 0.16, cx + w * 0.68, cy - h * 0.55);
    ctx.quadraticCurveTo(cx + w * 0.85, cy - h * 0.88, cx + w * 0.98, cy - h * 0.62);
    ctx.quadraticCurveTo(cx + w * 0.88, cy - h * 0.22, cx + w * 0.98, cy + h * 0.08);
    ctx.quadraticCurveTo(cx + w * 0.80, cy + h * 0.22, cx + w * 0.62, cy + h * 0.14);
    ctx.bezierCurveTo(cx + w * 0.35, cy + h * 0.78, cx - w * 0.78, cy + h * 0.85, cx - w * 0.95, cy + h * 0.22);
    ctx.closePath();
    return;
  }

  if (id === 'anim_dino') {
    const w = bw * 0.47;
    const h = bh * 0.47;
    // Sagoma morbida di cucciolo Brontosauro (testa in alto a sinistra, schiena tonda, coda a destra, zampe)
    ctx.moveTo(cx - w * 0.86, cy - h * 0.48);
    ctx.bezierCurveTo(cx - w * 0.92, cy - h * 0.92, cx - w * 0.32, cy - h * 0.96, cx - w * 0.26, cy - h * 0.56);
    ctx.quadraticCurveTo(cx - w * 0.22, cy - h * 0.18, cx + w * 0.08, cy - h * 0.24);
    ctx.bezierCurveTo(cx + w * 0.52, cy - h * 0.32, cx + w * 0.85, cy - h * 0.02, cx + w * 0.96, cy + h * 0.32);
    ctx.quadraticCurveTo(cx + w * 0.98, cy + h * 0.62, cx + w * 0.58, cy + h * 0.78);
    ctx.lineTo(cx - w * 0.56, cy + h * 0.78);
    ctx.quadraticCurveTo(cx - w * 0.76, cy + h * 0.78, cx - w * 0.68, cy + h * 0.20);
    ctx.quadraticCurveTo(cx - w * 0.84, cy - h * 0.16, cx - w * 0.86, cy - h * 0.48);
    ctx.closePath();
    return;
  }

  if (id === 'kid_rocket') {
    const w = bw * 0.46;
    const h = bh * 0.48;
    // Razzo spaziale paffuto con alette laterali e fiamma inferiore!
    ctx.moveTo(cx, cy - h * 0.96);
    ctx.bezierCurveTo(cx + w * 0.62, cy - h * 0.52, cx + w * 0.62, cy + h * 0.08, cx + w * 0.56, cy + h * 0.25);
    ctx.lineTo(cx + w * 0.92, cy + h * 0.62);
    ctx.quadraticCurveTo(cx + w * 0.85, cy + h * 0.84, cx + w * 0.42, cy + h * 0.72);
    ctx.quadraticCurveTo(cx, cy + h * 1.02, cx - w * 0.42, cy + h * 0.72);
    ctx.quadraticCurveTo(cx - w * 0.85, cy + h * 0.84, cx - w * 0.92, cy + h * 0.62);
    ctx.lineTo(cx - w * 0.56, cy + h * 0.25);
    ctx.bezierCurveTo(cx - w * 0.62, cy + h * 0.08, cx - w * 0.62, cy - h * 0.52, cx, cy - h * 0.96);
    ctx.closePath();
    return;
  }

  // Default: kid_car (Macchinina allegra con ruote tonde sporgenti!)
  const w = bw * 0.48;
  const h = bh * 0.46;
  ctx.moveTo(cx - w * 0.94, cy + h * 0.18);
  ctx.quadraticCurveTo(cx - w * 0.96, cy - h * 0.22, cx - w * 0.58, cy - h * 0.26);
  ctx.bezierCurveTo(cx - w * 0.42, cy - h * 0.88, cx + w * 0.34, cy - h * 0.88, cx + w * 0.54, cy - h * 0.24);
  ctx.quadraticCurveTo(cx + w * 0.96, cy - h * 0.18, cx + w * 0.94, cy + h * 0.28);
  ctx.quadraticCurveTo(cx + w * 0.94, cy + h * 0.66, cx + w * 0.68, cy + h * 0.72);
  ctx.quadraticCurveTo(cx + w * 0.45, cy + h * 0.96, cx + w * 0.22, cy + h * 0.72);
  ctx.lineTo(cx - w * 0.22, cy + h * 0.72);
  ctx.quadraticCurveTo(cx - w * 0.45, cy + h * 0.96, cx - w * 0.68, cy + h * 0.72);
  ctx.quadraticCurveTo(cx - w * 0.94, cy + h * 0.66, cx - w * 0.94, cy + h * 0.18);
  ctx.closePath();
}

// Disegna l'illustrazione colorata ad alta riconoscibilità dentro la sagoma attiva!
function renderPuzzleArtworkToCanvas(shapeDef) {
  if (!puzArtCanvas) {
    puzArtCanvas = document.createElement('canvas');
    puzArtCanvas.width = PUZ_W;
    puzArtCanvas.height = PUZ_H;
  }
  const ctx = puzArtCanvas.getContext('2d');
  ctx.clearRect(0, 0, PUZ_W, PUZ_H);

  const { id, bw, bh } = shapeDef;
  const x0 = PUZ_BOARD_CX - bw / 2;
  const y0 = PUZ_BOARD_CY - bh / 2;
  const cx = PUZ_BOARD_CX;
  const cy = PUZ_BOARD_CY;

  ctx.save();
  tracePuzzleSilhouettePath(ctx, shapeDef);
  ctx.clip();

  if (shapeDef.imgSrc) {
    // SOLO la sagoma del personaggio — nessuno sfondo decorativo, raggi o cornice!
    let cached = puzImgCache[shapeDef.imgSrc];
    if (!cached) {
      cached = new Image();
      cached.decoding = 'async';
      puzImgCache[shapeDef.imgSrc] = cached;
      cached.onload = () => {
        if (puzShapeId === shapeDef.id && puzCanvas) {
          rebuildActivePuzzle();
        }
      };
      cached.onerror = () => {
        delete puzImgCache[shapeDef.imgSrc];
      };
      cached.src = shapeDef.imgSrc;
    }

    if (cached.complete && cached.naturalWidth > 0) {
      // Base neutra leggera solo per eventuali aree trasparenti interne alla sagoma
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x0 - 10, y0 - 10, bw + 20, bh + 20);
      const scale = shapeDef.isCutout
        ? Math.min(bw / cached.naturalWidth, bh / cached.naturalHeight)
        : Math.max(bw / cached.naturalWidth, bh / cached.naturalHeight);
      const drawW = cached.naturalWidth * scale;
      const drawH = cached.naturalHeight * scale;
      const drawY = shapeDef.isCutout
        ? cy - drawH / 2
        : y0 + (bh - drawH) * 0.25;
      ctx.drawImage(cached, cx - drawW / 2, drawY, drawW, drawH);
    } else {
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(x0 - 10, y0 - 10, bw + 20, bh + 20);
      ctx.font = 'bold 92px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(shapeDef.icon || '✨', cx, cy);
    }
  } else if (id === 'shape_circle_sun') {
    const g = ctx.createRadialGradient(cx, cy, 30, cx, cy, bw * 0.55);
    g.addColorStop(0, '#FEF08A');
    g.addColorStop(0.55, '#FACC15');
    g.addColorStop(1, '#F97316');
    ctx.fillStyle = g;
    ctx.fillRect(x0 - 20, y0 - 20, bw + 40, bh + 40);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.fillStyle = i % 2 === 0 ? '#FDE047' : '#FB923C';
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 115, cy + Math.sin(a) * 115);
      ctx.lineTo(cx + Math.cos(a + 0.14) * 195, cy + Math.sin(a + 0.14) * 195);
      ctx.lineTo(cx + Math.cos(a + 0.28) * 115, cy + Math.sin(a + 0.28) * 115);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#FEF08A';
    ctx.strokeStyle = '#EA580C';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, 118, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(cx - 38, cy - 18, 12, 0, Math.PI * 2);
    ctx.arc(cx + 38, cy - 18, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FB7185';
    ctx.beginPath();
    ctx.arc(cx - 64, cy + 10, 14, 0, Math.PI * 2);
    ctx.arc(cx + 64, cy + 10, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy + 8, 42, 0.2, Math.PI - 0.2);
    ctx.stroke();
  } else if (id === 'shape_diamond_gem') {
    const g = ctx.createLinearGradient(x0, y0, x0 + bw, y0 + bh);
    g.addColorStop(0, '#67E8F9');
    g.addColorStop(0.5, '#38BDF8');
    g.addColorStop(1, '#6366F1');
    ctx.fillStyle = g;
    ctx.fillRect(x0 - 20, y0 - 20, bw + 40, bh + 40);
    const facets = [
      { pts: [[cx, y0 + 18], [cx + 85, cy - 20], [cx, cy - 20]], col: '#CFFAFE' },
      { pts: [[cx, y0 + 18], [cx - 85, cy - 20], [cx, cy - 20]], col: '#A5F3FC' },
      { pts: [[cx, cy - 20], [cx + 85, cy - 20], [cx, y0 + bh - 18]], col: '#0284C7' },
      { pts: [[cx, cy - 20], [cx - 85, cy - 20], [cx, y0 + bh - 18]], col: '#38BDF8' }
    ];
    facets.forEach((f) => {
      ctx.fillStyle = f.col;
      ctx.beginPath();
      f.pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt[0], pt[1]) : ctx.lineTo(pt[0], pt[1])));
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.stroke();
    });
  } else if (id === 'shape_cloud_rainbow') {
    const sky = ctx.createLinearGradient(0, y0, 0, y0 + bh);
    sky.addColorStop(0, '#E0F2FE');
    sky.addColorStop(1, '#FFFFFF');
    ctx.fillStyle = sky;
    ctx.fillRect(x0 - 20, y0 - 20, bw + 40, bh + 40);
    ['#EF4444', '#F97316', '#FACC15', '#22C55E', '#3B82F6', '#A855F7'].forEach((col, i) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.arc(cx, y0 + bh * 0.92, 220 - i * 16, Math.PI, 0);
      ctx.stroke();
    });
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(cx - 42, cy + 16, 10, 0, Math.PI * 2);
    ctx.arc(cx + 42, cy + 16, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#EC4899';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy + 28, 28, 0.15, Math.PI - 0.15);
    ctx.stroke();
  } else if (id === 'shape_castle_magic') {
    const g = ctx.createLinearGradient(0, y0, 0, y0 + bh);
    g.addColorStop(0, '#A78BFA');
    g.addColorStop(0.55, '#F472B6');
    g.addColorStop(1, '#FDE68A');
    ctx.fillStyle = g;
    ctx.fillRect(x0 - 20, y0 - 20, bw + 40, bh + 40);
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(cx - 170, cy - 70, 340, 260);
    ctx.fillStyle = '#3B82F6';
    [cx - 140, cx, cx + 140].forEach((tx, idx) => {
      const topY = idx === 1 ? y0 + 18 : y0 + 48;
      ctx.beginPath();
      ctx.moveTo(tx, topY);
      ctx.lineTo(tx - 54, topY + 100);
      ctx.lineTo(tx + 54, topY + 100);
      ctx.closePath();
      ctx.fill();
    });
    ctx.fillStyle = '#78350F';
    ctx.beginPath();
    ctx.arc(cx, y0 + bh - 45, 52, Math.PI, 0);
    ctx.lineTo(cx + 52, y0 + bh + 10);
    ctx.lineTo(cx - 52, y0 + bh + 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FACC15';
    [cx - 115, cx, cx + 115].forEach((wx) => {
      ctx.beginPath();
      ctx.arc(wx, cy - 10, 22, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (id === 'shape_crown_king') {
    const g = ctx.createLinearGradient(0, y0, 0, y0 + bh);
    g.addColorStop(0, '#FEF08A');
    g.addColorStop(0.55, '#FACC15');
    g.addColorStop(1, '#D97706');
    ctx.fillStyle = g;
    ctx.fillRect(x0 - 20, y0 - 20, bw + 40, bh + 40);
    ctx.fillStyle = '#B45309';
    ctx.fillRect(x0, y0 + bh - 86, bw, 30);
    const jewels = [
      { x: cx - 115, y: cy + 32, col: '#EF4444' },
      { x: cx, y: cy + 16, col: '#3B82F6' },
      { x: cx + 115, y: cy + 32, col: '#22C55E' }
    ];
    jewels.forEach((j) => {
      ctx.fillStyle = j.col;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(j.x, j.y, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  } else if (id === 'shape_flower_spring') {
    const g = ctx.createRadialGradient(cx, cy, 40, cx, cy, bw * 0.55);
    g.addColorStop(0, '#FEF08A');
    g.addColorStop(0.42, '#F472B6');
    g.addColorStop(1, '#EC4899');
    ctx.fillStyle = g;
    ctx.fillRect(x0 - 20, y0 - 20, bw + 40, bh + 40);
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = '#EA580C';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx, cy, 78, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(cx - 24, cy - 12, 9, 0, Math.PI * 2);
    ctx.arc(cx + 24, cy - 12, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy + 6, 26, 0.2, Math.PI - 0.2);
    ctx.stroke();
  } else if (id === 'shape_house_sweet') {
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(x0 - 20, y0 - 20, bw + 40, bh + 40);
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.moveTo(cx, y0 - 10);
    ctx.lineTo(x0 + bw + 20, cy - 14);
    ctx.lineTo(x0 - 20, cy - 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#92400E';
    ctx.beginPath();
    ctx.roundRect(cx - 44, y0 + bh - 135, 88, 145, 16);
    ctx.fill();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(cx + 24, y0 + bh - 68, 8, 0, Math.PI * 2);
    ctx.fill();
    [cx - 115, cx + 115].forEach((wx) => {
      ctx.fillStyle = '#38BDF8';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(wx - 36, cy + 18, 72, 72, 12);
      ctx.fill();
      ctx.stroke();
    });
  } else if (id === 'shape_moon_night') {
    const sky = ctx.createLinearGradient(0, y0, 0, y0 + bh);
    sky.addColorStop(0, '#0F172A');
    sky.addColorStop(0.55, '#1E3A8A');
    sky.addColorStop(1, '#4C1D95');
    ctx.fillStyle = sky;
    ctx.fillRect(x0 - 20, y0 - 20, bw + 40, bh + 40);
    ctx.fillStyle = '#FEF08A';
    for (let s = 0; s < 18; s++) {
      const sx = x0 + 35 + ((s * 97) % (bw - 70));
      const sy = y0 + 35 + ((s * 67) % (bh - 70));
      ctx.beginPath();
      ctx.arc(sx, sy, 4 + (s % 3) * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(cx - 10, cy, 108, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1E3A8A';
    ctx.beginPath();
    ctx.arc(cx + 42, cy - 22, 90, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'rect_dino' || id === 'anim_dino') {
    // Cielo soleggiato + Arcobaleno + Colline verdi + Brontosauro sorridente!
    const sky = ctx.createLinearGradient(0, y0, 0, y0 + bh);
    sky.addColorStop(0, '#38BDF8');
    sky.addColorStop(0.62, '#BAE6FD');
    sky.addColorStop(1, '#4ADE80');
    ctx.fillStyle = sky;
    ctx.fillRect(x0 - 20, y0 - 20, bw + 40, bh + 40);

    // Arcobaleno allegro
    ['#EF4444', '#F97316', '#FACC15', '#22C55E', '#3B82F6', '#A855F7'].forEach((col, idx) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.arc(cx + 30, y0 + bh * 0.72, 165 - idx * 11, Math.PI, 0);
      ctx.stroke();
    });

    // Sole sorridente in alto a destra
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(x0 + bw * 0.80, y0 + bh * 0.22, 38, 0, Math.PI * 2);
    ctx.fill();

    // Colline morbide
    ctx.fillStyle = '#22C55E';
    ctx.beginPath();
    ctx.ellipse(cx - 80, y0 + bh * 0.88, 220, 95, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 120, y0 + bh * 0.92, 210, 88, 0, 0, Math.PI * 2);
    ctx.fill();

    // Grande Dinosauro Verde Amico con pois gialli/arancioni!
    ctx.fillStyle = '#16A34A';
    ctx.strokeStyle = '#14532D';
    ctx.lineWidth = 5;
    // Corpo e coda
    ctx.beginPath();
    ctx.ellipse(cx + 18, cy + 52, 118, 72, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Collo e testa
    ctx.beginPath();
    ctx.roundRect(cx - 115, cy - 115, 58, 155, 28);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx - 96, cy - 118, 56, 42, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pois colorati sulla schiena (ottimi riferimenti visivi per i bimbi mentre incastrano i pezzi!)
    [
      [cx - 10, cy + 28, 18, '#FACC15'],
      [cx + 38, cy + 22, 22, '#FB923C'],
      [cx + 78, cy + 46, 16, '#F472B6'],
      [cx - 42, cy + 62, 15, '#38BDF8']
    ].forEach(([px, py, pr, pcol]) => {
      ctx.fillStyle = pcol;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    });

    // Zampe
    ctx.fillStyle = '#15803D';
    [-55, -5, 48, 92].forEach((lx) => {
      ctx.beginPath();
      ctx.roundRect(cx + lx, cy + 98, 32, 58, 12);
      ctx.fill();
      ctx.stroke();
    });

    // Occhietto e sorriso del Dino
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx - 112, cy - 126, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(cx - 115, cy - 126, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#14532D';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx - 116, cy - 106, 18, 0.15, Math.PI * 0.78);
    ctx.stroke();
  } else if (id === 'square_space' || id === 'kid_rocket' || id === 'kid_star') {
    // Cosmo colorato: Sole, Pianeta Saturno con anelli, Terra, Luna e Razzo/Stelle!
    const spaceGrad = ctx.createRadialGradient(cx, cy, 20, cx, cy, 280);
    spaceGrad.addColorStop(0, '#312E81');
    spaceGrad.addColorStop(0.6, '#1E1B4B');
    spaceGrad.addColorStop(1, '#0F172A');
    ctx.fillStyle = spaceGrad;
    ctx.fillRect(x0 - 20, y0 - 20, bw + 40, bh + 40);

    // Stelle brillanti sparse
    for (let i = 0; i < 28; i++) {
      const sx = x0 + ((i * 73) % bw);
      const sy = y0 + ((i * 59) % bh);
      ctx.fillStyle = i % 2 === 0 ? '#FEF08A' : '#BAE6FD';
      ctx.beginPath();
      ctx.arc(sx, sy, (i % 3) + 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    if (id === 'kid_star') {
      const stGrad = ctx.createRadialGradient(cx - 25, cy - 25, 15, cx, cy, 210);
      stGrad.addColorStop(0, '#FEF08A');
      stGrad.addColorStop(0.55, '#FACC15');
      stGrad.addColorStop(1, '#F97316');
      ctx.fillStyle = stGrad;
      ctx.fillRect(x0, y0, bw, bh);

      // Faccina super felice al centro della Stella + Pianetini colorati sulle punte!
      [
        [cx, cy - 125, 22, '#38BDF8'],
        [cx + 125, cy - 30, 22, '#A855F7'],
        [cx - 125, cy - 30, 22, '#4ADE80'],
        [cx + 80, cy + 115, 22, '#FB7185'],
        [cx - 80, cy + 115, 22, '#60A5FA']
      ].forEach(([px, py, pr, c]) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.arc(cx - 34, cy - 12, 12, 0, Math.PI * 2);
      ctx.arc(cx + 34, cy - 12, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FB7185';
      ctx.beginPath();
      ctx.arc(cx - 56, cy + 12, 14, 0, Math.PI * 2);
      ctx.arc(cx + 56, cy + 12, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, cy + 6, 32, 0.15, Math.PI - 0.15);
      ctx.stroke();
    } else if (id === 'kid_rocket') {
      // Corpo Razzo Bianco/Rosso + Oblò Azzurro + Fiamma Gialla/Arancione!
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(cx - 115, y0, 230, bh * 0.76);
      // Punta rossa
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(cx - 130, y0, 260, bh * 0.26);
      // Alette rosse e blu
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(x0, cy + 10, bw, bh * 0.34);
      // Fiamma inferiore
      ctx.fillStyle = '#F97316';
      ctx.beginPath();
      ctx.ellipse(cx, y0 + bh * 0.85, 90, 62, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FDE047';
      ctx.beginPath();
      ctx.ellipse(cx, y0 + bh * 0.82, 52, 40, 0, 0, Math.PI * 2);
      ctx.fill();
      // Grande oblò azzurro con Dino-Astronauta!
      ctx.fillStyle = '#38BDF8';
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(cx, cy - 28, 56, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#22C55E';
      ctx.beginPath();
      ctx.arc(cx, cy - 18, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(cx - 10, cy - 24, 4.5, 0, Math.PI * 2);
      ctx.arc(cx + 10, cy - 24, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Quadrato Sistema Solare: Sole, Saturno, Terra, Luna e Razzo!
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(x0 + 92, y0 + 92, 56, 0, Math.PI * 2);
      ctx.fill();
      // Saturno con anello
      ctx.strokeStyle = '#FDBA74';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.ellipse(x0 + bw - 108, y0 + 112, 76, 22, -0.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#FB923C';
      ctx.beginPath();
      ctx.arc(x0 + bw - 108, y0 + 112, 40, 0, Math.PI * 2);
      ctx.fill();
      // Pianeta Terra verde/azzurro
      ctx.fillStyle = '#0EA5E9';
      ctx.beginPath();
      ctx.arc(x0 + 110, y0 + bh - 102, 50, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#22C55E';
      ctx.beginPath();
      ctx.arc(x0 + 98, y0 + bh - 112, 22, 0, Math.PI * 2);
      ctx.arc(x0 + 128, y0 + bh - 88, 18, 0, Math.PI * 2);
      ctx.fill();
      // Luna e Cometa
      ctx.fillStyle = '#E2E8F0';
      ctx.beginPath();
      ctx.arc(x0 + bw - 95, y0 + bh - 95, 38, 0, Math.PI * 2);
      ctx.fill();
      // Razzo centrale allegro
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 38, 72, 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#BAE6FD';
      ctx.beginPath();
      ctx.arc(cx + 8, cy - 14, 18, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'anim_lion') {
    // Re Leone: Criniera arancione calda + Muso dorato + Corona reale!
    ctx.fillStyle = '#EA580C';
    ctx.fillRect(x0 - 10, y0 - 10, bw + 20, bh + 20);
    // Raggi bicolori nella criniera per facilitare l'orientamento dei pezzi!
    for (let k = 0; k < 14; k++) {
      ctx.fillStyle = k % 2 === 0 ? '#D97706' : '#C2410C';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, 240, (k * Math.PI * 2) / 14, ((k + 1) * Math.PI * 2) / 14);
      ctx.closePath();
      ctx.fill();
    }
    // Orecchie tonde
    ctx.fillStyle = '#FBBF24';
    ctx.strokeStyle = '#7C2D12';
    ctx.lineWidth = 5;
    [-82, 82].forEach((ex) => {
      ctx.beginPath();
      ctx.arc(cx + ex, cy - 82, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FB7185';
      ctx.beginPath();
      ctx.arc(cx + ex, cy - 82, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FBBF24';
    });
    // Faccia tonda dorata del Leone
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(cx, cy + 6, 112, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Corona azzurra/oro in testa!
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.moveTo(cx - 42, cy - 96);
    ctx.lineTo(cx - 32, cy - 142);
    ctx.lineTo(cx, cy - 116);
    ctx.lineTo(cx + 32, cy - 142);
    ctx.lineTo(cx + 42, cy - 96);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Occhi, nasino a cuore marrone e baffi!
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(cx - 38, cy - 14, 11, 0, Math.PI * 2);
    ctx.arc(cx + 38, cy - 14, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9A3412';
    ctx.beginPath();
    ctx.moveTo(cx, cy + 28);
    ctx.lineTo(cx - 22, cy + 6);
    ctx.lineTo(cx + 22, cy + 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#7C2D12';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx - 18, cy + 34, 18, 0, Math.PI * 0.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 18, cy + 34, 18, Math.PI * 0.15, Math.PI);
    ctx.stroke();
  } else if (id === 'anim_butterfly') {
    // Farfalla Arcobaleno simmetrica vivacissima!
    const bfGrad = ctx.createLinearGradient(x0, y0, x0 + bw, y0 + bh);
    bfGrad.addColorStop(0, '#EC4899');
    bfGrad.addColorStop(0.35, '#A855F7');
    bfGrad.addColorStop(0.68, '#38BDF8');
    bfGrad.addColorStop(1, '#FACC15');
    ctx.fillStyle = bfGrad;
    ctx.fillRect(x0, y0, bw, bh);

    // Grandi cerchi decorativi sulle 4 ali
    [-1, 1].forEach((side) => {
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(cx + side * 118, cy - 64, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#06B6D4';
      ctx.beginPath();
      ctx.arc(cx + side * 118, cy - 64, 26, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#4ADE80';
      ctx.beginPath();
      ctx.arc(cx + side * 92, cy + 78, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F97316';
      ctx.beginPath();
      ctx.arc(cx + side * 92, cy + 78, 18, 0, Math.PI * 2);
      ctx.fill();
    });

    // Corpo centrale sorridente della farfalla
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.roundRect(cx - 22, cy - 95, 44, 210, 22);
    ctx.fill();
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(cx, cy - 92, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(cx - 9, cy - 96, 4.5, 0, Math.PI * 2);
    ctx.arc(cx + 9, cy - 96, 4.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'anim_whale') {
    // Balena Azzurra con pancia a righe crema, guancia rosa e stelline marine!
    const sea = ctx.createLinearGradient(0, y0, 0, y0 + bh);
    sea.addColorStop(0, '#38BDF8');
    sea.addColorStop(0.62, '#0284C7');
    sea.addColorStop(1, '#0369A1');
    ctx.fillStyle = sea;
    ctx.fillRect(x0, y0, bw, bh);

    // Pancia chiara a righe
    ctx.fillStyle = '#E0F2FE';
    ctx.beginPath();
    ctx.ellipse(cx - 45, cy + 88, 155, 68, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7DD3FC';
    ctx.lineWidth = 4;
    for (let sx = -160; sx <= 60; sx += 28) {
      ctx.beginPath();
      ctx.moveTo(cx + sx, cy + 32);
      ctx.lineTo(cx + sx + 12, cy + 145);
      ctx.stroke();
    }

    // Occhio grande allegro, guancia corallo e bollicine!
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx - 115, cy - 12, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(cx - 118, cy - 12, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FB7185';
    ctx.beginPath();
    ctx.arc(cx - 86, cy + 14, 16, 0, Math.PI * 2);
    ctx.fill();

    // Stelline e bolle dorate sulla schiena
    [
      [cx - 20, cy - 58, 16, '#FDE047'],
      [cx + 35, cy - 35, 13, '#FDBA74'],
      [cx + 135, cy - 82, 18, '#F472B6']
    ].forEach(([bx, by, br, bc]) => {
      ctx.fillStyle = bc;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (id === 'kid_car') {
    // Macchinina da Corsa Rossa fiammante con Numero 1, finestrini azzurri e ruote!
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(x0, y0, bw, bh);
    // Tetto e finestrini azzurri con pilota Dino!
    ctx.fillStyle = '#BAE6FD';
    ctx.beginPath();
    ctx.roundRect(cx - 110, cy - 128, 210, 96, 28);
    ctx.fill();
    ctx.fillStyle = '#22C55E';
    ctx.beginPath();
    ctx.arc(cx - 32, cy - 68, 28, 0, Math.PI * 2);
    ctx.fill();
    // Striscia da corsa gialla + Bollo Bianco Numero 1
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(x0, cy + 4, bw, 22);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx + 8, cy + 32, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1E293B';
    ctx.font = '700 48px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('1', cx + 8, cy + 49);
    // Fanali e Ruote
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(x0 + 38, cy + 16, 22, 0, Math.PI * 2);
    ctx.fill();
    [-102, 102].forEach((wx) => {
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.arc(cx + wx, cy + 115, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#94A3B8';
      ctx.beginPath();
      ctx.arc(cx + wx, cy + 115, 22, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (id === 'kid_heart') {
    // Grande Cuore Arcobaleno con Nuvoletta e Stelline!
    const bands = ['#EF4444', '#F97316', '#FACC15', '#22C55E', '#38BDF8', '#A855F7'];
    bands.forEach((c, idx) => {
      ctx.fillStyle = c;
      ctx.fillRect(x0, y0 + (idx * bh) / bands.length, bw, bh / bands.length + 2);
    });
    // Sole/Nuvoletta sorridente al centro
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx, cy - 10, 56, 0, Math.PI * 2);
    ctx.arc(cx - 46, cy + 4, 38, 0, Math.PI * 2);
    ctx.arc(cx + 46, cy + 4, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(cx - 20, cy - 12, 7, 0, Math.PI * 2);
    ctx.arc(cx + 20, cy - 12, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#EC4899';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy - 2, 22, 0.15, Math.PI - 0.15);
    ctx.stroke();
  } else if (id === 'hex_garden') {
    // Esagono Giardino: Prato verde + Grande Fiore a 6 petali multicolori + Coccinella!
    ctx.fillStyle = '#86EFAC';
    ctx.fillRect(x0, y0, bw, bh);
    const petalCols = ['#FB7185', '#FDBA74', '#FEF08A', '#60A5FA', '#C084FC', '#F472B6'];
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.fillStyle = petalCols[i];
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * 92, cy + Math.sin(a) * 92, 58, 42, a, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#14532D';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(cx, cy, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(cx - 16, cy - 8, 6.5, 0, Math.PI * 2);
    ctx.arc(cx + 16, cy - 8, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy + 4, 20, 0.15, Math.PI - 0.15);
    ctx.stroke();
  } else {
    // tri_mountain: Montagna innevata + Sole + Pini verdi + Fiume azzurro!
    const mGrad = ctx.createLinearGradient(0, y0, 0, y0 + bh);
    mGrad.addColorStop(0, '#38BDF8');
    mGrad.addColorStop(0.55, '#BAE6FD');
    mGrad.addColorStop(1, '#22C55E');
    ctx.fillStyle = mGrad;
    ctx.fillRect(x0, y0, bw, bh);
    // Vetta rocciosa e neve bianca
    ctx.fillStyle = '#64748B';
    ctx.beginPath();
    ctx.moveTo(cx, y0 + 24);
    ctx.lineTo(x0 + bw - 35, y0 + bh - 65);
    ctx.lineTo(x0 + 35, y0 + bh - 65);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(cx, y0 + 24);
    ctx.lineTo(cx + 72, y0 + 168);
    ctx.lineTo(cx, y0 + 148);
    ctx.lineTo(cx - 72, y0 + 168);
    ctx.closePath();
    ctx.fill();
    // Fiume azzurro e pini verdi alla base
    ctx.fillStyle = '#0EA5E9';
    ctx.beginPath();
    ctx.moveTo(cx - 12, y0 + 165);
    ctx.quadraticCurveTo(cx + 45, y0 + 280, cx - 25, y0 + bh);
    ctx.lineTo(cx + 45, y0 + bh);
    ctx.quadraticCurveTo(cx + 95, y0 + 280, cx + 14, y0 + 165);
    ctx.closePath();
    ctx.fill();
    [-125, -75, 95, 140].forEach((tx) => {
      ctx.fillStyle = '#15803D';
      ctx.beginPath();
      ctx.moveTo(cx + tx, y0 + bh - 115);
      ctx.lineTo(cx + tx + 32, y0 + bh - 24);
      ctx.lineTo(cx + tx - 32, y0 + bh - 24);
      ctx.closePath();
      ctx.fill();
    });
  }

  ctx.restore();
}

// Traccia un lato tra (x1,y1) e (x2,y2) con linguetta/incastro classico Jigsaw (tabSign = +1, -1 o 0)
function traceJigsawEdge(ctx, x1, y1, x2, y2, tabSign) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (!tabSign || len < 26) {
    ctx.lineTo(x2, y2);
    return;
  }
  // Normale orientata in modo univoco
  const nx = (-dy / len) * tabSign;
  const ny = (dx / len) * tabSign;
  const tabH = Math.min(20, len * 0.23);

  const pt = (along, perp) => ({
    x: x1 + dx * along + nx * perp,
    y: y1 + dy * along + ny * perp
  });

  const p1 = pt(0.35, 0);
  const c1 = pt(0.38, -tabH * 0.16);
  const c2 = pt(0.30, tabH * 0.85);
  const top = pt(0.50, tabH);
  const c3 = pt(0.70, tabH * 0.85);
  const c4 = pt(0.62, -tabH * 0.16);
  const p2 = pt(0.65, 0);

  ctx.lineTo(p1.x, p1.y);
  ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, top.x, top.y);
  ctx.bezierCurveTo(c3.x, c3.y, c4.x, c4.y, p2.x, p2.y);
  ctx.lineTo(x2, y2);
}

// Clipping di Sutherland-Hodgman di un poligono rispetto al semipiano dei punti più vicini a seed A che a seed B
function clipPolygonBisector(verts, ax, ay, bx, by, neighborIdx) {
  if (verts.length === 0) return verts;
  const mx = (ax + bx) * 0.5;
  const my = (ay + by) * 0.5;
  const nx = bx - ax;
  const ny = by - ay;
  const inside = (p) => (p.x - mx) * nx + (p.y - my) * ny <= 0.0001;
  const intersect = (p1, p2) => {
    const d1 = (p1.x - mx) * nx + (p1.y - my) * ny;
    const d2 = (p2.x - mx) * nx + (p2.y - my) * ny;
    const t = d1 / (d1 - d2 || 1e-9);
    return {
      x: p1.x + (p2.x - p1.x) * t,
      y: p1.y + (p2.y - p1.y) * t,
      nb: neighborIdx
    };
  };

  const out = [];
  for (let i = 0; i < verts.length; i++) {
    const cur = verts[i];
    const prev = verts[(i + verts.length - 1) % verts.length];
    const curIn = inside(cur);
    const prevIn = inside(prev);
    if (curIn) {
      if (!prevIn) {
        out.push(intersect(prev, cur));
      }
      out.push({ x: cur.x, y: cur.y, nb: prevIn ? cur.nb : neighborIdx });
    } else if (prevIn) {
      const ip = intersect(prev, cur);
      ip.nb = cur.nb;
      out.push(ip);
    }
  }
  return out;
}

function getGridDimsForCount(count) {
  if (count === 6) return { cols: 3, rows: 2 };
  if (count === 12) return { cols: 4, rows: 3 };
  if (count === 24) return { cols: 6, rows: 4 };
  return { cols: 6, rows: 6 };
}

// Campiona una maschera veloce dei punti interni della sagoma attiva (garantisce pezzi mai vuoti!)
function sampleSilhouetteInteriorPoints(shapeDef) {
  const { bw, bh } = shapeDef;
  const x0 = PUZ_BOARD_CX - bw / 2;
  const y0 = PUZ_BOARD_CY - bh / 2;
  const tmp = document.createElement('canvas');
  tmp.width = PUZ_W;
  tmp.height = PUZ_H;
  const tctx = tmp.getContext('2d');
  tracePuzzleSilhouettePath(tctx, shapeDef);

  const pts = [];
  const step = 4;
  for (let y = y0 + 2; y <= y0 + bh - 2; y += step) {
    for (let x = x0 + 2; x <= x0 + bw - 2; x += step) {
      if (tctx.isPointInPath(x, y)) {
        pts.push({ x, y });
      }
    }
  }
  return pts;
}

// Costruisce ESATTAMENTE N celle (6, 12, 24 o 36) secondo Sagoma + Stile di Taglio!
function buildPuzzleCellDefinitions(shapeDef, count, cutStyle) {
  const { bw, bh, isBox } = shapeDef;
  const x0 = PUZ_BOARD_CX - bw / 2;
  const y0 = PUZ_BOARD_CY - bh / 2;
  const x1 = x0 + bw;
  const y1 = y0 + bh;

  // 1) MODALITÀ RETTANGOLARE / QUADRATA O JIGSAW A GRIGLIA SU BOX
  if (isBox && (cutStyle === 'rect' || cutStyle === 'jigsaw')) {
    const { cols, rows } = getGridDimsForCount(count);
    const cw = bw / cols;
    const ch = bh / rows;

    // Segni deterministici per le linguette interne orizzontali e verticali
    const hTabs = Array.from({ length: rows + 1 }, (_, r) =>
      Array.from({ length: cols }, (__, c) => ((r * 11 + c * 7) % 2 === 0 ? 1 : -1))
    );
    const vTabs = Array.from({ length: rows }, (_, r) =>
      Array.from({ length: cols + 1 }, (__, c) => ((r * 5 + c * 13) % 2 === 0 ? 1 : -1))
    );

    const cells = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx0 = x0 + c * cw;
        const cy0 = y0 + r * ch;
        const cx1 = cx0 + cw;
        const cy1 = cy0 + ch;
        const useTab = cutStyle === 'jigsaw';
        const topSign = useTab && r > 0 ? hTabs[r][c] : 0;
        const rightSign = useTab && c < cols - 1 ? vTabs[r][c + 1] : 0;
        const botSign = useTab && r < rows - 1 ? -hTabs[r + 1][c] : 0;
        const leftSign = useTab && c > 0 ? -vTabs[r][c] : 0;

        cells.push({
          trace(ctx) {
            ctx.beginPath();
            ctx.moveTo(cx0, cy0);
            traceJigsawEdge(ctx, cx0, cy0, cx1, cy0, topSign);
            traceJigsawEdge(ctx, cx1, cy0, cx1, cy1, rightSign);
            traceJigsawEdge(ctx, cx1, cy1, cx0, cy1, botSign);
            traceJigsawEdge(ctx, cx0, cy1, cx0, cy0, leftSign);
            ctx.closePath();
          },
          padBBox: {
            x: cx0 - 24,
            y: cy0 - 24,
            w: cw + 48,
            h: ch + 48
          }
        });
      }
    }
    return cells;
  }

  // 2) MODALITÀ TRIANGOLI SU BOX RETTANGOLARE/QUADRATO
  if (isBox && cutStyle === 'tri') {
    const tris = [];
    if (count === 6) {
      const mx = (x0 + x1) * 0.5;
      const my = (y0 + y1) * 0.5;
      const ring = [
        { x: x0, y: y0 },
        { x: mx, y: y0 },
        { x: x1, y: y0 },
        { x: x1, y: y1 },
        { x: mx, y: y1 },
        { x: x0, y: y1 }
      ];
      for (let i = 0; i < 6; i++) {
        const a = ring[i];
        const b = ring[(i + 1) % 6];
        tris.push([a, b, { x: mx, y: my }]);
      }
    } else {
      const dims = count === 12 ? { cols: 3, rows: 2 } : count === 24 ? { cols: 4, rows: 3 } : { cols: 6, rows: 3 };
      const cw = bw / dims.cols;
      const ch = bh / dims.rows;
      for (let r = 0; r < dims.rows; r++) {
        for (let c = 0; c < dims.cols; c++) {
          const ax = x0 + c * cw;
          const ay = y0 + r * ch;
          const bx = ax + cw;
          const by = ay + ch;
          if ((r + c) % 2 === 0) {
            tris.push([{ x: ax, y: ay }, { x: bx, y: ay }, { x: bx, y: by }]);
            tris.push([{ x: ax, y: ay }, { x: bx, y: by }, { x: ax, y: by }]);
          } else {
            tris.push([{ x: ax, y: ay }, { x: bx, y: ay }, { x: ax, y: by }]);
            tris.push([{ x: bx, y: ay }, { x: bx, y: by }, { x: ax, y: by }]);
          }
        }
      }
    }
    return tris.map((pts) => {
      const xs = pts.map((p) => p.x);
      const ys = pts.map((p) => p.y);
      const minX = Math.min(...xs);
      const minY = Math.min(...ys);
      return {
        trace(ctx) {
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          ctx.lineTo(pts[1].x, pts[1].y);
          ctx.lineTo(pts[2].x, pts[2].y);
          ctx.closePath();
        },
        padBBox: {
          x: minX - 6,
          y: minY - 6,
          w: Math.max(...xs) - minX + 12,
          h: Math.max(...ys) - minY + 12
        }
      };
    });
  }

  // Campionamento punti interni per tutte le sagome sagomate (Animali, Stelle, Cuori, Triangoli, Esagoni) e Poligoni!
  const insidePts = sampleSilhouetteInteriorPoints(shapeDef);

  // 3) RETTANGOLI / QUADRATI AD AREA EQUA SU SAGOMA SAGOMATA
  if (!isBox && cutStyle === 'rect') {
    const { cols, rows } = getGridDimsForCount(count);
    const byY = [...insidePts].sort((a, b) => a.y - b.y);
    const cells = [];
    let prevY = y0 - 8;

    for (let r = 0; r < rows; r++) {
      const iStart = Math.floor((r * byY.length) / rows);
      const iEnd = Math.floor(((r + 1) * byY.length) / rows);
      const rowSlice = byY.slice(iStart, iEnd).sort((a, b) => a.x - b.x);
      const nextY = r === rows - 1 ? y1 + 8 : (byY[iEnd - 1].y + byY[iEnd].y) * 0.5;

      let prevX = x0 - 8;
      for (let c = 0; c < cols; c++) {
        const jEnd = Math.floor(((c + 1) * rowSlice.length) / cols);
        const nextX =
          c === cols - 1 ? x1 + 8 : (rowSlice[jEnd - 1].x + rowSlice[jEnd].x) * 0.5;
        const rx0 = prevX;
        const ry0 = prevY;
        const rw = nextX - prevX;
        const rh = nextY - prevY;
        cells.push({
          trace(ctx) {
            ctx.beginPath();
            ctx.rect(rx0, ry0, rw, rh);
            ctx.closePath();
          },
          padBBox: { x: rx0 - 4, y: ry0 - 4, w: rw + 8, h: rh + 8 }
        });
        prevX = nextX;
      }
      prevY = nextY;
    }
    return cells;
  }

  // 4) TRIANGOLI AD AREA EQUA SU SAGOMA SAGOMATA
  if (!isBox && cutStyle === 'tri') {
    if (count === 6) {
      let mcx = 0;
      let mcy = 0;
      insidePts.forEach((p) => {
        mcx += p.x;
        mcy += p.y;
      });
      mcx /= insidePts.length || 1;
      mcy /= insidePts.length || 1;

      const withAng = insidePts
        .map((p) => ({ ...p, ang: Math.atan2(p.y - mcy, p.x - mcx) }))
        .sort((a, b) => a.ang - b.ang);
      const angles = [];
      for (let k = 0; k < 6; k++) {
        const idx = Math.floor((k * withAng.length) / 6);
        angles.push(withAng[idx].ang);
      }
      const R = Math.hypot(bw, bh) * 0.85;
      return angles.map((a0, k) => {
        let a1 = angles[(k + 1) % 6];
        if (a1 <= a0) a1 += Math.PI * 2;
        const aMid = (a0 + a1) * 0.5;
        const p1 = { x: mcx + Math.cos(a0) * R, y: mcy + Math.sin(a0) * R };
        const pm = { x: mcx + Math.cos(aMid) * R, y: mcy + Math.sin(aMid) * R };
        const p2 = { x: mcx + Math.cos(a1) * R, y: mcy + Math.sin(a1) * R };
        return {
          trace(ctx) {
            ctx.beginPath();
            ctx.moveTo(mcx, mcy);
            ctx.lineTo(p1.x, p1.y);
            ctx.lineTo(pm.x, pm.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.closePath();
          },
          padBBox: { x: x0 - 6, y: y0 - 6, w: bw + 12, h: bh + 12 }
        };
      });
    }

    // Per 12, 24, 36 su sagoma: celle ad area equa divise lungo la mediana angolare da un vertice!
    const dims = count === 12 ? { cols: 3, rows: 2 } : count === 24 ? { cols: 4, rows: 3 } : { cols: 6, rows: 3 };
    const byY = [...insidePts].sort((a, b) => a.y - b.y);
    const triCells = [];
    let prevY = y0 - 8;

    for (let r = 0; r < dims.rows; r++) {
      const iStart = Math.floor((r * byY.length) / dims.rows);
      const iEnd = Math.floor(((r + 1) * byY.length) / dims.rows);
      const rowSlice = byY.slice(iStart, iEnd).sort((a, b) => a.x - b.x);
      const nextY = r === dims.rows - 1 ? y1 + 8 : (byY[iEnd - 1].y + byY[iEnd].y) * 0.5;

      let prevX = x0 - 8;
      for (let c = 0; c < dims.cols; c++) {
        const jStart = Math.floor((c * rowSlice.length) / dims.cols);
        const jEnd = Math.floor(((c + 1) * rowSlice.length) / dims.cols);
        const cellPts = rowSlice.slice(jStart, jEnd);
        const nextX =
          c === dims.cols - 1 ? x1 + 8 : (rowSlice[jEnd - 1].x + rowSlice[jEnd].x) * 0.5;

        const cx0 = prevX;
        const cy0 = prevY;
        const cx1 = nextX;
        const cy1 = nextY;

        // Scegli l'angolo pivot e dividi esattamente a metà i punti interni della cella!
        const pivot = { x: cx0, y: cy0 };
        const sortedAng = cellPts
          .map((p) => Math.atan2(p.y - pivot.y, p.x - pivot.x))
          .sort((a, b) => a - b);
        const medAng = sortedAng[Math.floor(sortedAng.length / 2)] ?? Math.atan2(cy1 - cy0, cx1 - cx0);
        const rayLen = Math.hypot(cx1 - cx0, cy1 - cy0) * 2.2;
        const splitFar = {
          x: pivot.x + Math.cos(medAng) * rayLen,
          y: pivot.y + Math.sin(medAng) * rayLen
        };

        // Semipiano superiore-destro e inferiore-sinistro dentro il rettangolo [cx0..cx1, cy0..cy1]
        const rectPoly = [
          { x: cx0, y: cy0, nb: -1 },
          { x: cx1, y: cy0, nb: -1 },
          { x: cx1, y: cy1, nb: -1 },
          { x: cx0, y: cy1, nb: -1 }
        ];
        const nrmX = -(splitFar.y - pivot.y);
        const nrmY = splitFar.x - pivot.x;
        const halfA = clipPolygonBisector(
          rectPoly,
          pivot.x - nrmX * 0.01,
          pivot.y - nrmY * 0.01,
          pivot.x + nrmX * 0.01,
          pivot.y + nrmY * 0.01,
          -1
        );
        const halfB = clipPolygonBisector(
          rectPoly,
          pivot.x + nrmX * 0.01,
          pivot.y + nrmY * 0.01,
          pivot.x - nrmX * 0.01,
          pivot.y - nrmY * 0.01,
          -1
        );

        [halfA, halfB].forEach((poly) => {
          triCells.push({
            trace(ctx) {
              ctx.beginPath();
              poly.forEach((v, idx) => (idx === 0 ? ctx.moveTo(v.x, v.y) : ctx.lineTo(v.x, v.y)));
              ctx.closePath();
            },
            padBBox: { x: cx0 - 6, y: cy0 - 6, w: cx1 - cx0 + 12, h: cy1 - cy0 + 12 }
          });
        });

        prevX = nextX;
      }
      prevY = nextY;
    }
    return triCells;
  }

  // 5) POLIGONI GEOMETRICI (Voronoi / Nido d'Ape) & JIGSAW SU SAGOME SAGOMATE!
  // Seleziona esattamente N semi stratificati dentro la sagoma + 6 passate di rilassamento di Lloyd!
  const { cols } = getGridDimsForCount(count);
  const rows = count / cols;
  const sortedByY = [...insidePts].sort((a, b) => a.y - b.y);
  const seeds = [];
  for (let r = 0; r < rows; r++) {
    const s0 = Math.floor((r * sortedByY.length) / rows);
    const s1 = Math.floor(((r + 1) * sortedByY.length) / rows);
    const band = sortedByY.slice(s0, s1).sort((a, b) => a.x - b.x);
    for (let c = 0; c < cols; c++) {
      const idx = Math.min(
        band.length - 1,
        Math.floor(((c + 0.5) * band.length) / cols)
      );
      seeds.push({ x: band[idx].x, y: band[idx].y });
    }
  }

  for (let iter = 0; iter < 6; iter++) {
    const sumX = new Float64Array(count);
    const sumY = new Float64Array(count);
    const cnt = new Int32Array(count);
    for (let p = 0; p < insidePts.length; p++) {
      const pt = insidePts[p];
      let bestI = 0;
      let bestD = Infinity;
      for (let i = 0; i < count; i++) {
        const dx = pt.x - seeds[i].x;
        const dy = pt.y - seeds[i].y;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestD) {
          bestD = d2;
          bestI = i;
        }
      }
      sumX[bestI] += pt.x;
      sumY[bestI] += pt.y;
      cnt[bestI] += 1;
    }
    for (let i = 0; i < count; i++) {
      if (cnt[i] > 0) {
        seeds[i].x = sumX[i] / cnt[i];
        seeds[i].y = sumY[i] / cnt[i];
      }
    }
  }

  const baseBox = [
    { x: x0 - 14, y: y0 - 14, nb: -1 },
    { x: x1 + 14, y: y0 - 14, nb: -1 },
    { x: x1 + 14, y: y1 + 14, nb: -1 },
    { x: x0 - 14, y: y1 + 14, nb: -1 }
  ];

  const useJigsawTabs = cutStyle === 'jigsaw';

  return seeds.map((sd, i) => {
    let poly = baseBox.map((v) => ({ ...v }));
    for (let j = 0; j < count; j++) {
      if (i === j) continue;
      poly = clipPolygonBisector(poly, sd.x, sd.y, seeds[j].x, seeds[j].y, j);
    }

    // Identifica con precisione geometrica il vicino esatto di ogni lato tramite equidistanza dal punto medio!
    const edgePartners = poly.map((vA, k) => {
      const vB = poly[(k + 1) % poly.length];
      const midX = (vA.x + vB.x) * 0.5;
      const midY = (vA.y + vB.y) * 0.5;
      const distI = Math.hypot(midX - sd.x, midY - sd.y);
      let partner = -1;
      for (let j = 0; j < count; j++) {
        if (j === i) continue;
        if (Math.abs(Math.hypot(midX - seeds[j].x, midY - seeds[j].y) - distI) < 0.08) {
          partner = j;
          break;
        }
      }
      return partner;
    });

    const xs = poly.map((v) => v.x);
    const ys = poly.map((v) => v.y);
    const minX = Math.min(...xs);
    const minY = Math.min(...ys);
    const margin = useJigsawTabs ? 24 : 8;

    return {
      trace(ctx) {
        if (poly.length === 0) return;
        ctx.beginPath();
        ctx.moveTo(poly[0].x, poly[0].y);
        for (let k = 0; k < poly.length; k++) {
          const vA = poly[k];
          const vB = poly[(k + 1) % poly.length];
          const sharedNb = edgePartners[k];
          if (useJigsawTabs && sharedNb >= 0) {
            const lo = Math.min(i, sharedNb);
            const hi = Math.max(i, sharedNb);
            const baseSign = (lo * 13 + hi * 7) % 2 === 0 ? 1 : -1;
            const tabSign = i < sharedNb ? baseSign : -baseSign;
            traceJigsawEdge(ctx, vA.x, vA.y, vB.x, vB.y, tabSign);
          } else {
            ctx.lineTo(vB.x, vB.y);
          }
        }
        ctx.closePath();
      },
      padBBox: {
        x: minX - margin,
        y: minY - margin,
        w: Math.max(...xs) - minX + margin * 2,
        h: Math.max(...ys) - minY + margin * 2
      }
    };
  });
}

// Genera gli sprite ritagliati dei singoli pezzi e li distribuisce ordinatamente nel vassoio a destra!
function rebuildActivePuzzle() {
  if (!puzCanvas) return;
  const shapeDef = getActivePuzzleShapeDef();
  renderPuzzleArtworkToCanvas(shapeDef);

  const cellDefs = buildPuzzleCellDefinitions(shapeDef, puzPieceCount, puzCutStyle);

  // Costruisci anche il canvas statico della tavola in legno incassata (per rendering a 60fps!)
  if (!puzBoardBgCanvas) {
    puzBoardBgCanvas = document.createElement('canvas');
    puzBoardBgCanvas.width = PUZ_W;
    puzBoardBgCanvas.height = PUZ_H;
  }
  rebuildBoardBackgroundCache(shapeDef, cellDefs);

  puzPieces = [];
  puzTopZ = 10;
  puzCompletedOnce = false;
  puzWinBannerTimer = 0;

  cellDefs.forEach((cell, idx) => {
    const bx = Math.max(0, Math.floor(cell.padBBox.x));
    const by = Math.max(0, Math.floor(cell.padBBox.y));
    const bw = Math.min(PUZ_W - bx, Math.ceil(cell.padBBox.w));
    const bh = Math.min(PUZ_H - by, Math.ceil(cell.padBBox.h));

    const sp = document.createElement('canvas');
    sp.width = Math.max(8, bw);
    sp.height = Math.max(8, bh);
    const sctx = sp.getContext('2d');

    sctx.save();
    sctx.translate(-bx, -by);

    // Intersezione esatta tra la Sagoma Esterna e la Cella del Tassello!
    tracePuzzleSilhouettePath(sctx, shapeDef);
    sctx.clip();
    cell.trace(sctx);
    sctx.clip();

    sctx.drawImage(puzArtCanvas, 0, 0);

    // Effetto smusso 3D in legno sul bordo del singolo pezzo
    sctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
    sctx.lineWidth = 3.2;
    cell.trace(sctx);
    sctx.stroke();

    sctx.strokeStyle = 'rgba(30, 20, 12, 0.78)';
    sctx.lineWidth = 2.0;
    cell.trace(sctx);
    sctx.stroke();
    tracePuzzleSilhouettePath(sctx, shapeDef);
    sctx.stroke();

    sctx.restore();

    // Calcola il bounding box effettivo dei pixel non trasparenti per un centraggio perfetto nel vassoio!
    const imgData = sctx.getImageData(0, 0, sp.width, sp.height).data;
    let minPxX = sp.width;
    let minPxY = sp.height;
    let maxPxX = 0;
    let maxPxY = 0;
    let foundOpaque = false;

    for (let py = 0; py < sp.height; py += 2) {
      for (let px = 0; px < sp.width; px += 2) {
        if (imgData[(py * sp.width + px) * 4 + 3] > 24) {
          foundOpaque = true;
          if (px < minPxX) minPxX = px;
          if (px > maxPxX) maxPxX = px;
          if (py < minPxY) minPxY = py;
          if (py > maxPxY) maxPxY = py;
        }
      }
    }

    const trimX = foundOpaque ? Math.max(0, minPxX - 3) : 0;
    const trimY = foundOpaque ? Math.max(0, minPxY - 3) : 0;
    const trimW = foundOpaque ? Math.min(sp.width - trimX, maxPxX - minPxX + 7) : sp.width;
    const trimH = foundOpaque ? Math.min(sp.height - trimY, maxPxY - minPxY + 7) : sp.height;

    const tightSprite = document.createElement('canvas');
    tightSprite.width = Math.max(8, trimW);
    tightSprite.height = Math.max(8, trimH);
    const tctx = tightSprite.getContext('2d');
    tctx.drawImage(sp, trimX, trimY, trimW, trimH, 0, 0, trimW, trimH);

    const homeLeft = bx + trimX;
    const homeTop = by + trimY;

    puzPieces.push({
      id: idx,
      sprite: tightSprite,
      spriteCtx: tctx,
      sw: tightSprite.width,
      sh: tightSprite.height,
      homeCx: homeLeft + tightSprite.width * 0.5,
      homeCy: homeTop + tightSprite.height * 0.5,
      cx: 720,
      cy: 270,
      tilt: 0,
      placed: false,
      zOrder: idx + 1,
      flashAnim: 0
    });
  });

  scatterUnplacedPuzzlePieces(false);
  updatePuzzleHUD();
  drawPuzzleScene();
}

function rebuildBoardBackgroundCache(shapeDef, cellDefs) {
  const ctx = puzBoardBgCanvas.getContext('2d');
  ctx.clearRect(0, 0, PUZ_W, PUZ_H);

  // 1. Piano del tavolo in legno caldo levigato
  const woodGrad = ctx.createLinearGradient(0, 0, PUZ_W, PUZ_H);
  woodGrad.addColorStop(0, '#8B5A2B');
  woodGrad.addColorStop(0.5, '#A06B3B');
  woodGrad.addColorStop(1, '#754922');
  ctx.fillStyle = woodGrad;
  ctx.fillRect(0, 0, PUZ_W, PUZ_H);

  // Venature leggere del tavolo
  ctx.strokeStyle = 'rgba(60, 32, 12, 0.14)';
  ctx.lineWidth = 2;
  for (let y = 18; y < PUZ_H; y += 28) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(PUZ_W * 0.33, y + 6, PUZ_W * 0.66, y - 6, PUZ_W, y + 3);
    ctx.stroke();
  }

  // 2. Cornice Tavola d'Incastro a sinistra
  ctx.fillStyle = '#EBD5B3';
  ctx.strokeStyle = '#5C3A21';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(18, 18, 520, PUZ_H - 36, 22);
  ctx.fill();
  ctx.stroke();

  // 3. Incavo scuro della Sagoma + Immagine Guida opzionale + Traccia dei tasselli!
  ctx.save();
  tracePuzzleSilhouettePath(ctx, shapeDef);
  ctx.fillStyle = '#C8AE85';
  ctx.fill();
  ctx.clip();

  if (puzShowGuide && puzArtCanvas) {
    ctx.globalAlpha = 0.28;
    ctx.drawImage(puzArtCanvas, 0, 0);
    ctx.globalAlpha = 1.0;
  }

  // Linee guida leggere delle fessure interne dei pezzi
  ctx.strokeStyle = 'rgba(92, 58, 33, 0.34)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 4]);
  cellDefs.forEach((c) => {
    c.trace(ctx);
    ctx.stroke();
  });
  ctx.setLineDash([]);
  ctx.restore();

  // Bordo incassato della sagoma
  ctx.save();
  tracePuzzleSilhouettePath(ctx, shapeDef);
  ctx.strokeStyle = '#5C3A21';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  // 4. Vassoio in velluto verde/blu scuro a destra per raccogliere i pezzi da spostare a mano!
  const trayGrad = ctx.createLinearGradient(PUZ_TRAY_X0, 0, PUZ_TRAY_X0 + PUZ_TRAY_W, 0);
  trayGrad.addColorStop(0, '#1E293B');
  trayGrad.addColorStop(1, '#0F172A');
  ctx.fillStyle = trayGrad;
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(PUZ_TRAY_X0, PUZ_TRAY_Y0, PUZ_TRAY_W, PUZ_TRAY_H, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(248, 250, 252, 0.45)';
  ctx.font = '700 13px Fredoka, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✋ PRENDI E TRASCINA I PEZZI', PUZ_TRAY_X0 + PUZ_TRAY_W / 2, PUZ_TRAY_Y0 + 22);
}

function scatterUnplacedPuzzlePieces(playSound = true) {
  const unplaced = puzPieces.filter((p) => !p.placed);
  // Mescola l'ordine con Fisher-Yates
  for (let i = unplaced.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [unplaced[i], unplaced[j]] = [unplaced[j], unplaced[i]];
  }

  const n = unplaced.length;
  const cols = n <= 6 ? 2 : n <= 12 ? 3 : 4;
  const rows = Math.max(1, Math.ceil(n / cols));
  const padX = 38;
  const padTop = 52;
  const padBot = 36;
  const usableW = PUZ_TRAY_W - padX * 2;
  const usableH = PUZ_TRAY_H - padTop - padBot;

  unplaced.forEach((p, k) => {
    const c = k % cols;
    const r = Math.floor(k / cols);
    const slotX = PUZ_TRAY_X0 + padX + (cols === 1 ? usableW / 2 : (c / (cols - 1)) * usableW);
    const slotY = PUZ_TRAY_Y0 + padTop + (rows === 1 ? usableH / 2 : (r / (rows - 1)) * usableH);
    const jitterX = (Math.random() - 0.5) * 14;
    const jitterY = (Math.random() - 0.5) * 12;

    p.cx = Math.max(PUZ_TRAY_X0 + 36, Math.min(PUZ_TRAY_X0 + PUZ_TRAY_W - 36, slotX + jitterX));
    p.cy = Math.max(PUZ_TRAY_Y0 + 44, Math.min(PUZ_TRAY_Y0 + PUZ_TRAY_H - 34, slotY + jitterY));
    p.tilt = (Math.random() - 0.5) * 0.14;
    p.zOrder = ++puzTopZ;
  });

  if (playSound) {
    playSportSound('puzzle_pickup', 0.78, 0.92);
    setTimeout(() => playSportSound('puzzle_drop', 0.72, 1.06), 75);
  }
}

function updatePuzzleHUD() {
  const placedCount = puzPieces.filter((p) => p.placed).length;
  const scoreEl = document.getElementById('puzzle-placed-score');
  if (scoreEl) {
    scoreEl.textContent = `${placedCount} / ${puzPieces.length}`;
  }
  const countFsLabel = document.getElementById('puzzle-count-fs-label');
  if (countFsLabel) {
    countFsLabel.textContent = `${puzPieceCount} pz`;
  }
}

function spawnPuzzleSnapSparks(x, y, count = 14) {
  const cols = ['#FDE047', '#4ADE80', '#38BDF8', '#FB7185', '#FFFFFF'];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + Math.random() * 0.3;
    const spd = 1.8 + Math.random() * 3.8;
    puzSparks.push({
      x,
      y,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd - 0.8,
      color: cols[i % cols.length],
      r: 3.5 + Math.random() * 3,
      life: 1.0
    });
  }
  ensurePuzzleLoop();
}

function celebrateCompletedPuzzle() {
  if (puzCompletedOnce) return;
  puzCompletedOnce = true;
  puzWinBannerTimer = 1.65;

  const starReward = puzPieceCount >= 36 ? 4 : puzPieceCount >= 24 ? 3 : puzPieceCount >= 12 ? 2 : 1;
  addStar(starReward);
  playSportSound('puzzle_win', 0.92, 1.0);

  const shapeDef = getActivePuzzleShapeDef();
  speakItalian(`Bravissimo! Hai completato il puzzle ${shapeDef.label} da ${puzPieceCount} pezzi!`);

  const confCols = ['#EF4444', '#FACC15', '#22C55E', '#38BDF8', '#A855F7', '#F472B6'];
  for (let i = 0; i < 65; i++) {
    puzConfetti.push({
      x: 60 + Math.random() * 450,
      y: -10 - Math.random() * 120,
      vx: (Math.random() - 0.5) * 3.2,
      vy: 2.2 + Math.random() * 3.8,
      color: confCols[i % confCols.length],
      w: 8 + Math.random() * 6,
      h: 5 + Math.random() * 5,
      rot: Math.random() * Math.PI,
      vRot: (Math.random() - 0.5) * 0.2,
      life: 1.35
    });
  }
  ensurePuzzleLoop();
  scheduleContinuousAdvance('puzzle', 2600, () => {
    if (!puzCompletedOnce) return;
    const curIdx = PUZZLE_SHAPES.findIndex((s) => s.id === puzShapeId);
    puzShapeId = PUZZLE_SHAPES[(curIdx + 1) % PUZZLE_SHAPES.length].id;
    renderPuzzleShapesStripDOM();
    rebuildActivePuzzle();
  });
}

function getPuzzleMagnetMetrics(p) {
  const diag = Math.hypot(p.sw, p.sh);
  // Zona di aggancio ampia (circa 2.6x il raggio precedente = >6x di area!), ideale per le mani dei bambini
  const snapRadius = Math.max(84, Math.min(146, diag * 0.66));
  // Campo di attrazione semi-magnetica progressiva intorno alla casella giusta
  const magnetFieldRadius = Math.min(212, snapRadius * 1.45);
  return { snapRadius, magnetFieldRadius };
}

function drawPuzzleScene() {
  if (!puzCtx || !puzBoardBgCanvas) return;
  const ctx = puzCtx;
  ctx.clearRect(0, 0, PUZ_W, PUZ_H);

  // 1. Disegna il tavolo in legno + incavo sagoma + vassoio statico
  ctx.drawImage(puzBoardBgCanvas, 0, 0);

  // 2. Disegna tutti i pezzi incastrati (incluso lo scivolamento magnetico morbido negli ultimi millisecondi!)
  for (let i = 0; i < puzPieces.length; i++) {
    const p = puzPieces[i];
    if (!p.placed) continue;

    let drawCx = p.homeCx;
    let drawCy = p.homeCy;
    if (p.snapSlide && p.snapSlide > 0) {
      // Ease-out cubico: il pezzo scivola calamitato esattamente al suo posto!
      const k = p.snapSlide * p.snapSlide * p.snapSlide;
      drawCx = p.homeCx + ((p.snapStartX ?? p.homeCx) - p.homeCx) * k;
      drawCy = p.homeCy + ((p.snapStartY ?? p.homeCy) - p.homeCy) * k;
    }

    ctx.save();
    ctx.drawImage(p.sprite, drawCx - p.sw * 0.5, drawCy - p.sh * 0.5);
    if (p.flashAnim > 0) {
      ctx.globalAlpha = p.flashAnim * 0.6;
      ctx.strokeStyle = '#4ADE80';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(p.homeCx, p.homeCy, Math.max(22, Math.min(p.sw, p.sh) * 0.42), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 3. Feedback visivo del Campo Semi-Magnetico quando il pezzo si avvicina alla sua sede!
  if (puzActiveDrag && puzActiveDrag.piece) {
    const dp = puzActiveDrag.piece;
    const { snapRadius, magnetFieldRadius } = getPuzzleMagnetMetrics(dp);
    const rawX = puzActiveDrag.rawX ?? dp.cx;
    const rawY = puzActiveDrag.rawY ?? dp.cy;
    const rawDist = Math.hypot(rawX - dp.homeCx, rawY - dp.homeCy);

    if (rawX < PUZ_TRAY_X0 - 8 && rawDist <= magnetFieldRadius) {
      const prox = Math.max(0, Math.min(1, 1 - rawDist / magnetFieldRadius));
      const inSnap = rawDist <= snapRadius || Math.hypot(dp.cx - dp.homeCx, dp.cy - dp.homeCy) <= snapRadius;

      ctx.save();
      // Alone luminoso della zona magnetica di attacco
      const haloGrad = ctx.createRadialGradient(
        dp.homeCx, dp.homeCy, 6,
        dp.homeCx, dp.homeCy, Math.max(38, Math.min(dp.sw, dp.sh) * 0.68)
      );
      if (inSnap) {
        haloGrad.addColorStop(0, 'rgba(74, 222, 128, 0.52)');
        haloGrad.addColorStop(0.65, 'rgba(250, 204, 21, 0.30)');
        haloGrad.addColorStop(1, 'rgba(74, 222, 128, 0)');
      } else {
        haloGrad.addColorStop(0, `rgba(250, 204, 21, ${(0.22 + prox * 0.25).toFixed(2)})`);
        haloGrad.addColorStop(1, 'rgba(250, 204, 21, 0)');
      }
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(dp.homeCx, dp.homeCy, Math.max(42, Math.min(dp.sw, dp.sh) * 0.72), 0, Math.PI * 2);
      ctx.fill();

      // Sagoma fantasma illuminata nella casella bersaglio
      ctx.globalAlpha = inSnap ? 0.58 : 0.22 + prox * 0.28;
      ctx.shadowColor = inSnap ? '#4ADE80' : '#FACC15';
      ctx.shadowBlur = inSnap ? 18 : 10;
      ctx.drawImage(dp.sprite, dp.homeCx - dp.sw * 0.5, dp.homeCy - dp.sh * 0.5);
      ctx.restore();
    }
  }

  // 4. Disegna i pezzi liberi ordinati per zOrder (il pezzo impugnato a mano sta in cima con ombra 3D!)
  const loosePieces = puzPieces
    .filter((p) => !p.placed)
    .sort((a, b) => a.zOrder - b.zOrder);

  loosePieces.forEach((p) => {
    const isGrabbed = Boolean(puzActiveDrag && puzActiveDrag.piece === p);
    const inTray = !isGrabbed && p.cx > PUZ_TRAY_X0 - 10;
    const maxTrayDim = puzPieceCount <= 6 ? 128 : puzPieceCount <= 12 ? 96 : 74;
    const bigDim = Math.max(p.sw, p.sh);
    const trayScale = inTray && bigDim > maxTrayDim ? maxTrayDim / bigDim : 1.0;
    const magPull = isGrabbed ? (puzActiveDrag.magnetPull || 0) : 0;
    const drawScale = isGrabbed ? 1.05 - magPull * 0.05 : trayScale;

    ctx.save();
    ctx.translate(p.cx, p.cy);
    ctx.rotate(isGrabbed ? 0 : p.tilt);
    ctx.scale(drawScale, drawScale);

    const shadowLift = isGrabbed ? 1 - magPull * 0.65 : 1;
    ctx.shadowColor = isGrabbed
      ? magPull > 0.35
        ? 'rgba(34, 197, 94, 0.55)'
        : 'rgba(0, 0, 0, 0.48)'
      : 'rgba(0, 0, 0, 0.30)';
    ctx.shadowBlur = isGrabbed ? 8 + 10 * shadowLift : 7;
    ctx.shadowOffsetX = isGrabbed ? 6 * shadowLift : 2;
    ctx.shadowOffsetY = isGrabbed ? 10 * shadowLift : 4;

    ctx.drawImage(p.sprite, -p.sw * 0.5, -p.sh * 0.5);
    ctx.restore();
  });

  // 5. Scintille di incastro e Coriandoli di vittoria!
  puzSparks.forEach((s) => {
    ctx.save();
    ctx.globalAlpha = Math.max(0, s.life);
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  puzConfetti.forEach((c) => {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, c.life));
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.fillStyle = c.color;
    ctx.fillRect(-c.w * 0.5, -c.h * 0.5, c.w, c.h);
    ctx.restore();
  });

  if (puzWinBannerTimer > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, puzWinBannerTimer * 1.5);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(PUZ_BOARD_CX - 210, PUZ_H - 76, 420, 52, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FDE047';
    ctx.font = '700 21px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`🎉 PUZZLE ${puzPieceCount} PEZZI COMPLETATO! ⭐`, PUZ_BOARD_CX, PUZ_H - 43);
    ctx.restore();
  }
}

function stepPuzzleAnimLoop() {
  let active = false;

  puzPieces.forEach((p) => {
    if (p.snapSlide && p.snapSlide > 0) {
      active = true;
      p.snapSlide = Math.max(0, p.snapSlide - 0.14);
    }
    if (p.flashAnim > 0) {
      active = true;
      p.flashAnim = Math.max(0, p.flashAnim - 0.045);
    }
  });

  for (let i = puzSparks.length - 1; i >= 0; i--) {
    active = true;
    const s = puzSparks[i];
    s.x += s.vx;
    s.y += s.vy;
    s.vy += 0.12;
    s.life -= 0.045;
    if (s.life <= 0) puzSparks.splice(i, 1);
  }

  for (let i = puzConfetti.length - 1; i >= 0; i--) {
    active = true;
    const c = puzConfetti[i];
    c.x += c.vx;
    c.y += c.vy;
    c.rot += c.vRot;
    c.life -= 0.014;
    if (c.life <= 0 || c.y > PUZ_H + 20) puzConfetti.splice(i, 1);
  }

  if (puzWinBannerTimer > 0) {
    active = true;
    puzWinBannerTimer = Math.max(0, puzWinBannerTimer - 0.012);
  }

  drawPuzzleScene();

  if (active) {
    puzRafId = requestAnimationFrame(stepPuzzleAnimLoop);
  } else {
    puzRafId = null;
  }
}

function ensurePuzzleLoop() {
  if (!puzRafId) {
    puzRafId = requestAnimationFrame(stepPuzzleAnimLoop);
  }
}

function renderPuzzleShapesStripDOM() {
  const strip = document.getElementById('puzzle-shapes-strip');
  if (!strip) return;

  const visibleShapes =
    puzCategoryFilter === 'tutti'
      ? PUZZLE_SHAPES
      : PUZZLE_SHAPES.filter((s) => s.cat === puzCategoryFilter);

  strip.innerHTML = '';
  visibleShapes.forEach((sh) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `puzzle-shape-chip${sh.id === puzShapeId ? ' is-active' : ''}`;
    btn.innerHTML = `<span>${sh.icon}</span><span>${sh.label}</span>`;
    btn.addEventListener('click', () => {
      puzShapeId = sh.id;
      playSportSound('puzzle_pickup', 0.75, 1.05);
      renderPuzzleShapesStripDOM();
      rebuildActivePuzzle();
    });
    strip.appendChild(btn);
  });
}

function applyPuzzleCategoryFromSubmenu(catKey, announce = true) {
  puzCategoryFilter = catKey || 'tutti';
  document.querySelectorAll('[data-puz-cat]').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.puzCat === puzCategoryFilter);
  });
  const matching =
    puzCategoryFilter === 'tutti'
      ? PUZZLE_SHAPES
      : PUZZLE_SHAPES.filter((s) => s.cat === puzCategoryFilter);

  if (matching.length > 0 && !matching.some((s) => s.id === puzShapeId)) {
    puzShapeId = matching[0].id;
  }

  renderPuzzleShapesStripDOM();
  rebuildActivePuzzle();

  if (announce) {
    const names = {
      tutti: 'Puzzle Magico! 42 forme, animali, Disney e Marvel da completare!',
      disney: 'Puzzle dei Personaggi Disney: Topolino, Elsa, Simba, Aladdin, Ariel e Mirabel!',
      marvel: 'Puzzle dei Super Eroi Marvel: Spidey, Iron Man, Capitan America, Hulk e Groot!',
      geom: 'Puzzle delle Forme Creative e Geometriche: sole, castello, corona, fiore e casetta!',
      animali: 'Puzzle con le Sagome degli Animali: dinosauro, leone, farfalla e balena!',
      bimbi: 'Puzzle con le Forme per Bambini: cuore, stella, razzo e macchinina!'
    };
    speakItalian(names[puzCategoryFilter] || names.tutti);
  }
}

function setPuzzlePieceCount(count, playSnd = true) {
  if (!PUZ_PIECE_COUNTS.includes(count)) return;
  puzPieceCount = count;
  document.querySelectorAll('[data-puz-count]').forEach((b) => {
    b.classList.toggle('is-active', Number(b.dataset.puzCount) === count);
  });
  if (playSnd) playSportSound('puzzle_pickup', 0.8, 1.0);
  rebuildActivePuzzle();
}

function setPuzzleCutStyle(cutKey, playSnd = true) {
  puzCutStyle = cutKey;
  document.querySelectorAll('[data-puz-cut]').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.puzCut === cutKey);
  });
  if (playSnd) playSportSound('puzzle_pickup', 0.8, 1.08);
  rebuildActivePuzzle();
}

function findTopLoosePieceAt(px, py) {
  const loose = puzPieces
    .filter((p) => !p.placed)
    .sort((a, b) => b.zOrder - a.zOrder);

  // Prima passata precisa sul pixel opaco dello sprite (tenendo conto della scala vassoio!)
  for (const p of loose) {
    const inTray = p.cx > PUZ_TRAY_X0 - 10;
    const maxTrayDim = puzPieceCount <= 6 ? 128 : puzPieceCount <= 12 ? 96 : 74;
    const bigDim = Math.max(p.sw, p.sh);
    const scale = inTray && bigDim > maxTrayDim ? maxTrayDim / bigDim : 1.0;

    const dx = (px - p.cx) / scale;
    const dy = (py - p.cy) / scale;
    const cos = Math.cos(-p.tilt);
    const sin = Math.sin(-p.tilt);
    const lx = dx * cos - dy * sin + p.sw * 0.5;
    const ly = dx * sin + dy * cos + p.sh * 0.5;

    if (lx >= -8 && lx <= p.sw + 8 && ly >= -8 && ly <= p.sh + 8) {
      const ix = Math.max(0, Math.min(p.sw - 1, Math.round(lx)));
      const iy = Math.max(0, Math.min(p.sh - 1, Math.round(ly)));
      const alpha = p.spriteCtx.getImageData(ix, iy, 1, 1).data[3];
      if (alpha > 15) return p;
    }
  }

  // Seconda passata morbida di tolleranza tattile ampia per le dita dei bimbi
  let bestPiece = null;
  let bestDist = 44;
  for (const p of loose) {
    const d = Math.hypot(px - p.cx, py - p.cy);
    if (d <= bestDist) {
      bestDist = d;
      bestPiece = p;
    }
  }
  return bestPiece;
}

function initMagicPuzzleGame() {
  puzCanvas = document.getElementById('puzzle-canvas');
  if (!puzCanvas) return;
  puzCtx = puzCanvas.getContext('2d');

  // Pulsanti numero pezzi: 6, 12, 24, 36
  document.querySelectorAll('[data-puz-count]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setPuzzlePieceCount(Number(btn.dataset.puzCount), true);
    });
  });

  // Pulsanti forma di taglio: Incastro, Rettangoli/Quadrati, Triangoli, Poligoni Geometrici
  document.querySelectorAll('[data-puz-cut]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setPuzzleCutStyle(btn.dataset.puzCut, true);
    });
  });

  // Pulsanti categoria tema: Tutti, Disney, Marvel, Forme, Animali, Bimbi
  document.querySelectorAll('[data-puz-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playSportSound('puzzle_pickup', 0.78, 1.05);
      applyPuzzleCategoryFromSubmenu(btn.dataset.puzCat, false);
    });
  });

  // Pulsanti essenziali: Guida, Aiutino, Mescola + controlli rapidi Schermo Intero!
  const btnGuide = document.getElementById('btn-puzzle-guide');
  const guideLabel = document.getElementById('puzzle-guide-label');
  if (btnGuide) {
    btnGuide.addEventListener('click', () => {
      puzShowGuide = !puzShowGuide;
      btnGuide.setAttribute('aria-pressed', String(puzShowGuide));
      if (guideLabel) guideLabel.textContent = puzShowGuide ? 'Guida ON' : 'Guida OFF';
      playSportSound('puzzle_pickup', 0.72, 1.1);
      const shapeDef = getActivePuzzleShapeDef();
      const cellDefs = buildPuzzleCellDefinitions(shapeDef, puzPieceCount, puzCutStyle);
      rebuildBoardBackgroundCache(shapeDef, cellDefs);
      drawPuzzleScene();
    });
  }

  const btnHint = document.getElementById('btn-puzzle-hint');
  if (btnHint) {
    btnHint.addEventListener('click', () => {
      const remaining = puzPieces.filter((p) => !p.placed);
      if (remaining.length === 0) return;
      const target = remaining[Math.floor(Math.random() * remaining.length)];
      target.snapStartX = target.cx;
      target.snapStartY = target.cy;
      target.snapSlide = 1.0;
      target.cx = target.homeCx;
      target.cy = target.homeCy;
      target.tilt = 0;
      target.placed = true;
      target.flashAnim = 1.0;
      playSportSound('puzzle_snap', 0.94, 1.04);
      spawnPuzzleSnapSparks(target.homeCx, target.homeCy, 14);
      updatePuzzleHUD();
      if (puzPieces.every((p) => p.placed)) {
        celebrateCompletedPuzzle();
      } else {
        ensurePuzzleLoop();
      }
    });
  }

  const btnShuffle = document.getElementById('btn-puzzle-shuffle');
  if (btnShuffle) {
    btnShuffle.addEventListener('click', () => {
      if (puzPieces.every((p) => p.placed)) {
        rebuildActivePuzzle();
        playSportSound('puzzle_pickup', 0.85, 0.95);
      } else {
        scatterUnplacedPuzzlePieces(true);
        drawPuzzleScene();
      }
    });
  }

  const btnCountFs = document.getElementById('btn-puzzle-count-fs');
  if (btnCountFs) {
    btnCountFs.addEventListener('click', () => {
      const nextIdx = (PUZ_PIECE_COUNTS.indexOf(puzPieceCount) + 1) % PUZ_PIECE_COUNTS.length;
      setPuzzlePieceCount(PUZ_PIECE_COUNTS[nextIdx], true);
    });
  }

  const btnNextFs = document.getElementById('btn-puzzle-next-fs');
  if (btnNextFs) {
    btnNextFs.addEventListener('click', () => {
      const curIdx = PUZZLE_SHAPES.findIndex((s) => s.id === puzShapeId);
      puzShapeId = PUZZLE_SHAPES[(curIdx + 1) % PUZZLE_SHAPES.length].id;
      playSportSound('puzzle_pickup', 0.82, 1.06);
      renderPuzzleShapesStripDOM();
      rebuildActivePuzzle();
    });
  }

  // SPOSTAMENTO A MANO + EFFETTO SEMI-MAGNETICO CALIBRATO (compatibile anche a 90° Orizzontale!)
  const getPuzCoords = (ev) => {
    const uv = getElementLocalUV(puzCanvas, ev);
    return {
      x: uv.u * PUZ_W,
      y: uv.v * PUZ_H
    };
  };

  puzCanvas.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    const pt = getPuzCoords(ev);
    const picked = findTopLoosePieceAt(pt.x, pt.y);
    if (!picked) return;

    try {
      puzCanvas.setPointerCapture(ev.pointerId);
    } catch (_) {}

    // Se preso dal vassoio laterale, centra dolcemente il pezzo sotto il dito quando si ingrandisce a scala 1x!
    const wasInTray = picked.cx > PUZ_TRAY_X0 - 10;
    const grabFactor = wasInTray ? 0.52 : 0.85;
    const grabDx = (picked.cx - pt.x) * grabFactor;
    const grabDy = (picked.cy - pt.y) * grabFactor;
    picked.cx = Math.max(28, Math.min(PUZ_W - 28, pt.x + grabDx));
    picked.cy = Math.max(28, Math.min(PUZ_H - 28, pt.y + grabDy));

    picked.zOrder = ++puzTopZ;
    puzActiveDrag = {
      pointerId: ev.pointerId,
      piece: picked,
      grabDx,
      grabDy,
      rawX: picked.cx,
      rawY: picked.cy,
      magnetPull: 0,
      wasInSnapZone: false,
      lastX: pt.x,
      lastY: pt.y,
      slideAcc: 0,
      lastSlideMs: performance.now()
    };

    // Suono reale tattile di presa in mano del tassello!
    playSportSound('puzzle_pickup', 0.88, 0.95 + Math.random() * 0.12);
    drawPuzzleScene();
  });

  puzCanvas.addEventListener('pointermove', (ev) => {
    if (!puzActiveDrag || ev.pointerId !== puzActiveDrag.pointerId) return;
    ev.preventDefault();
    const pt = getPuzCoords(ev);
    const p = puzActiveDrag.piece;

    const stepDist = Math.hypot(pt.x - puzActiveDrag.lastX, pt.y - puzActiveDrag.lastY);
    puzActiveDrag.slideAcc += stepDist;
    puzActiveDrag.lastX = pt.x;
    puzActiveDrag.lastY = pt.y;

    // Posizione naturale della mano
    const rawX = Math.max(28, Math.min(PUZ_W - 28, pt.x + puzActiveDrag.grabDx));
    const rawY = Math.max(28, Math.min(PUZ_H - 28, pt.y + puzActiveDrag.grabDy));
    puzActiveDrag.rawX = rawX;
    puzActiveDrag.rawY = rawY;

    // ATTRAZIONE SEMI-MAGNETICA: attira dolcemente il pezzo verso la sua casella quando ci passa vicino,
    // ma lascia sempre libertà alla mano di allontanarlo se vuole continuare a muoverlo!
    const { snapRadius, magnetFieldRadius } = getPuzzleMagnetMetrics(p);
    const rawDist = Math.hypot(rawX - p.homeCx, rawY - p.homeCy);

    if (rawX < PUZ_TRAY_X0 - 10 && rawDist < magnetFieldRadius) {
      const t = 1 - rawDist / magnetFieldRadius; // 0 al bordo esterno -> 1 al centro esatto
      const pull =
        rawDist < snapRadius * 0.45
          ? 0.90
          : Math.min(0.86, 0.26 * t + 0.64 * t * t);

      p.cx = rawX + (p.homeCx - rawX) * pull;
      p.cy = rawY + (p.homeCy - rawY) * pull;
      puzActiveDrag.magnetPull = pull;

      const nowInSnap = rawDist <= snapRadius;
      if (nowInSnap && !puzActiveDrag.wasInSnapZone) {
        // Leggero tic magnetico appena entra nella zona di aggancio!
        playSfxTone(783.99, 0, 0.055);
      }
      puzActiveDrag.wasInSnapZone = nowInSnap;
    } else {
      p.cx = rawX;
      p.cy = rawY;
      puzActiveDrag.magnetPull = 0;
      puzActiveDrag.wasInSnapZone = false;
    }

    // Suono vellutato di scorrimento a mano sul legno durante il trascinamento!
    const now = performance.now();
    if (puzActiveDrag.slideAcc >= 92 && now - puzActiveDrag.lastSlideMs >= 135) {
      puzActiveDrag.slideAcc = 0;
      puzActiveDrag.lastSlideMs = now;
      playSportSound('puzzle_slide', 0.68, 0.90 + Math.random() * 0.18);
    }

    drawPuzzleScene();
  });

  const endPuzzleDrag = (ev) => {
    if (!puzActiveDrag || ev.pointerId !== puzActiveDrag.pointerId) return;
    try {
      puzCanvas.releasePointerCapture(ev.pointerId);
    } catch (_) {}

    const dragState = puzActiveDrag;
    const p = dragState.piece;
    puzActiveDrag = null;

    const { snapRadius } = getPuzzleMagnetMetrics(p);
    const rawX = dragState.rawX ?? p.cx;
    const rawY = dragState.rawY ?? p.cy;
    const rawDist = Math.hypot(rawX - p.homeCx, rawY - p.homeCy);
    const distToHome = Math.hypot(p.cx - p.homeCx, p.cy - p.homeCy);

    if (rawX < PUZ_TRAY_X0 - 6 && (rawDist <= snapRadius || distToHome <= snapRadius)) {
      // INCASTRO SEMI-MAGNETICO! Scivola dolcemente fino al millimetro esatto con "Clack-Snap!"
      p.snapStartX = p.cx;
      p.snapStartY = p.cy;
      p.snapSlide = distToHome > 2 ? 1.0 : 0;
      p.cx = p.homeCx;
      p.cy = p.homeCy;
      p.tilt = 0;
      p.placed = true;
      p.flashAnim = 1.0;

      playSportSound('puzzle_snap', 0.96, 0.96 + Math.random() * 0.10);
      spawnPuzzleSnapSparks(p.homeCx, p.homeCy, 15);
      updatePuzzleHUD();

      if (puzPieces.every((item) => item.placed)) {
        celebrateCompletedPuzzle();
      } else {
        ensurePuzzleLoop();
        drawPuzzleScene();
      }
    } else {
      // Appoggiato sul tavolo o rimesso nel vassoio: suono morbido di appoggio sul legno!
      p.tilt = (Math.random() - 0.5) * 0.10;
      playSportSound('puzzle_drop', 0.78, 0.94 + Math.random() * 0.12);
      drawPuzzleScene();
    }
  };

  puzCanvas.addEventListener('pointerup', endPuzzleDrag);
  puzCanvas.addEventListener('pointercancel', endPuzzleDrag);

  renderPuzzleShapesStripDOM();
  rebuildActivePuzzle();
}

/* ==========================================================================
   ATTIVITÀ 12: CANZONI DEI BAMBINI — JUKEBOX "CLIC & PLAY" + KARAOKE ANIMATO
   12 Canzoncine Classiche Italiane (.mp3 multi-strumento + effetti reali)
   Funziona subito al primo tocco ("Clic & Play") anche con App Muta all'avvio!
   ========================================================================== */

const SONG_STAGE_W = 860;
const SONG_STAGE_H = 270;

const KIDS_SONGS_DATA = [
  {
    id: 'fattoria',
    cat: 'fattoria',
    emoji: '🏡',
    bg: 'linear-gradient(135deg, #DCFCE7, #BBF7D0)',
    stageSky: ['#38BDF8', '#86EFAC'],
    dancers: ['🐄', '🐑', '🐶', '🦆'],
    title: 'Nella Vecchia Fattoria',
    subtitle: 'Ia-ia-oh! Con la mucca e la pecora!',
    src: 'sounds/song_fattoria.mp3',
    durationEst: 32,
    lyrics: [
      [0.0, '🏡 Nella vecchia fattoria, ia-ia-oh!'],
      [7.6, '👨‍🌾 Quante bestie ha zio Tobia, ia-ia-oh!'],
      [15.2, '🐄 C’è la mucca... MUUU! Muu-muu qui, muu-muu là!'],
      [20.5, '🐑 C’è la pecora... BEEE! Tutti insieme a cantar!'],
      [24.4, '🎶 Nella vecchia fattoria, ia-ia-oh!']
    ]
  },
  {
    id: 'cocomero',
    cat: 'allegre',
    emoji: '🍉',
    bg: 'linear-gradient(135deg, #FFE4E6, #BBF7D0)',
    stageSky: ['#FDE047', '#4ADE80'],
    dancers: ['🍉', '🎤', '🍕', '⛷️'],
    title: 'Un Cocomero Tondo Tondo',
    subtitle: 'Si mise a cantare, mangiare, nuotare, sciare...!',
    src: 'sounds/song_cocomero.mp3?v=3',
    durationEst: 138,
    lyrics: [
      // Intro Ragtime Walkdown (Sol-Fa-Mi-Re!)
      [0.0, '🎹 Pa-pa, pa-pa, pa-pa, PAM! 🍉'],
      // Strofa 1: CANTARE
      [1.85, '🍉 Un cocomero tondo, tondo...'],
      [5.80, '💪 Che voleva essere il più forte del mondo!'],
      [9.80, '🏆 Che voleva tutti quanti superare...'],
      [13.80, '🎤 Un bel giorno si mise a... CANTARE!'],
      [20.00, '🎶 LA LA, si mise a cantare!'],
      // Strofa 2: MANGIARE + CANTARE
      [23.85, '🍉 Un cocomero tondo, tondo...'],
      [27.80, '💪 Che voleva essere il più forte del mondo!'],
      [31.80, '🏆 Che voleva tutti quanti superare...'],
      [35.80, '😋 Un bel giorno si mise a... MANGIARE!'],
      [42.00, '🍕 GNAM GNAM, si mise a mangiare!'],
      [46.00, '🎶 LA LA, si mise a cantare!'],
      // Strofa 3: NUOTARE + MANGIARE + CANTARE
      [49.85, '🍉 Un cocomero tondo, tondo...'],
      [53.80, '💪 Che voleva essere il più forte del mondo!'],
      [57.80, '🏆 Che voleva tutti quanti superare...'],
      [61.80, '🏊 Un bel giorno si mise a... NUOTARE!'],
      [68.00, '💦 SPLASH SPLASH, si mise a nuotare!'],
      [72.00, '🍕 GNAM GNAM, si mise a mangiare!'],
      [76.00, '🎶 LA LA, si mise a cantare!'],
      // Strofa 4: SCIARE + NUOTARE + MANGIARE + CANTARE
      [79.85, '🍉 Un cocomero tondo, tondo...'],
      [83.80, '💪 Che voleva essere il più forte del mondo!'],
      [87.80, '🏆 Che voleva tutti quanti superare...'],
      [91.80, '⛷️ Un bel giorno si mise a... SCIARE!'],
      [98.00, '❄️ SCII SCII, si mise a sciare!'],
      [102.00, '💦 SPLASH SPLASH, si mise a nuotare!'],
      [106.00, '🍕 GNAM GNAM, si mise a mangiare!'],
      [110.00, '🎶 LA LA, si mise a cantare!'],
      // Strofa 5: GRAN FINALE AD APPLAUDIRE!
      [113.85, '🍉 Un cocomero tondo, tondo...'],
      [117.80, '💪 Che voleva essere il più forte del mondo!'],
      [121.80, '🏆 Che voleva tutti quanti superare...'],
      [125.80, '👏 Un bel giorno si mise ad... APPLAUDIRE!'],
      [132.00, '🎉 CLAP CLAP, tutti insieme ad applaudire! 👏']
    ]
  },
  {
    id: 'framartino',
    cat: 'dolci',
    emoji: '🔔',
    bg: 'linear-gradient(135deg, #FEF9C3, #FDE68A)',
    stageSky: ['#60A5FA', '#FDE68A'],
    dancers: ['🔔', '⛪', '🎵', '🔔'],
    title: 'Fra Martino Campanaro',
    subtitle: 'Dormi tu? Suona le campane: Din Don Dan!',
    src: 'sounds/song_framartino.mp3',
    durationEst: 18,
    lyrics: [
      [0.0, '🔔 Fra Martino campanaro, Fra Martino campanaro...'],
      [4.1, '😴 Dormi tu? Dormi tu?'],
      [8.2, '🎶 Suona le campane! Suona le campane!'],
      [12.4, '🔔 Din don dan! Din don dan!']
    ]
  },
  {
    id: 'stellina',
    cat: 'dolci',
    emoji: '⭐',
    bg: 'linear-gradient(135deg, #E0E7FF, #FEF08A)',
    stageSky: ['#1E1B4B', '#312E81'],
    dancers: ['⭐', '🌙', '✨', '🪐'],
    title: 'Brilla Brilla la Stellina',
    subtitle: 'Lassù in mezzo al ciel blu!',
    src: 'sounds/song_stellina.mp3',
    durationEst: 28,
    lyrics: [
      [0.0, '⭐ Brilla, brilla la stellina...'],
      [4.5, '🌌 Lassù in alto nel ciel blu!'],
      [9.0, '💎 Come un piccolo diamante...'],
      [13.6, '✨ Fai la luce a chi va giù!'],
      [18.2, '⭐ Brilla, brilla la stellina, tutta la notte insieme a te!']
    ]
  },
  {
    id: 'ruotebus',
    cat: 'allegre',
    emoji: '🚌',
    bg: 'linear-gradient(135deg, #FEF08A, #BAE6FD)',
    stageSky: ['#38BDF8', '#93C5FD'],
    dancers: ['🚌', '🛞', '📯', '🚦'],
    title: 'Le Ruote del Bus',
    subtitle: 'Che girano, girano + vero clacson!',
    src: 'sounds/song_ruotebus.mp3',
    durationEst: 16,
    lyrics: [
      [0.0, '🚌 Le ruote del bus che girano, girano, girano!'],
      [4.4, '🛣️ Per tutta la città!'],
      [7.4, '📯 Il clacson del bus fa BIP BIP BIP!'],
      [11.5, '😄 Tutti in gita per la città!']
    ]
  },
  {
    id: 'ragnetto',
    cat: 'fattoria',
    emoji: '🕷️',
    bg: 'linear-gradient(135deg, #E0F2FE, #DDD6FE)',
    stageSky: ['#60A5FA', '#C4B5FD'],
    dancers: ['🕷️', '🕸️', '🌧️', '☀️'],
    title: 'Un Piccolo Ragnetto',
    subtitle: 'Salì sulla grondaia... e tornò il sole!',
    src: 'sounds/song_ragnetto.mp3',
    durationEst: 20,
    lyrics: [
      [0.0, '🕷️ Un piccolo ragnetto salì sulla grondaia...'],
      [5.0, '🌧️ Venne giù la pioggia e lo portò via!'],
      [9.8, '☀️ Poi spuntò il bel sole e asciugò tutta l’acqua...'],
      [14.8, '🕸️ E il piccolo ragnetto felice risalì!']
    ]
  },
  {
    id: 'squalo',
    cat: 'fattoria',
    emoji: '🦈',
    bg: 'linear-gradient(135deg, #CFFAFE, #BAE6FD)',
    stageSky: ['#0284C7', '#06B6D4'],
    dancers: ['🦈', '🐠', '🐙', '🫧'],
    title: 'Squalo Bebè',
    subtitle: 'Du du du du du du in fondo al mar!',
    src: 'sounds/song_squalo.mp3',
    durationEst: 14,
    lyrics: [
      [0.0, '🦈 Squalo bebè, du du du du du du!'],
      [3.6, '🌊 Nuota allegro tra le bolle blu!'],
      [7.2, '🐠 Mamma squalo e papà squalo, du du du!'],
      [10.8, '🎉 Festa allegra in fondo al mar!']
    ]
  },
  {
    id: 'elefante',
    cat: 'fattoria',
    emoji: '🐘',
    bg: 'linear-gradient(135deg, #F3E8FF, #E0F2FE)',
    stageSky: ['#7DD3FC', '#DDD6FE'],
    dancers: ['🐘', '🕸️', '🐘', '🎈'],
    title: 'Un Elefante si Dondolava',
    subtitle: 'Sopra il filo di una ragnatela!',
    src: 'sounds/song_elefante.mp3',
    durationEst: 18,
    lyrics: [
      [0.0, '🐘 Un elefante si dondolava...'],
      [4.2, '🕸️ Sopra il filo di una ragnatela!'],
      [8.6, '🤩 E ritenendo la cosa interessante...'],
      [13.0, '🐘🐘 Andò a chiamare un altro elefante!']
    ]
  },
  {
    id: 'felice',
    cat: 'allegre',
    emoji: '👏',
    bg: 'linear-gradient(135deg, #FEF3C7, #FBCFE8)',
    stageSky: ['#FB923C', '#FDE047'],
    dancers: ['👏', '😄', '🎉', '👏'],
    title: 'Se Sei Felice Batti le Mani',
    subtitle: 'Batti le mani a tempo: CLAP CLAP!',
    src: 'sounds/song_felice.mp3',
    durationEst: 16,
    lyrics: [
      [0.0, '😄 Se sei felice tu lo sai batti le mani! 👏👏'],
      [4.2, '🎶 Se sei felice tu lo sai batti le mani! 👏👏'],
      [8.4, '🌟 Se sei felice tu lo sai e mostrarlo tu vorrai...'],
      [12.2, '👏 Se sei felice tu lo sai batti le mani! 👏👏']
    ]
  },
  {
    id: 'paperelle',
    cat: 'fattoria',
    emoji: '🦆',
    bg: 'linear-gradient(135deg, #FEF9C3, #BAE6FD)',
    stageSky: ['#38BDF8', '#A7F3D0'],
    dancers: ['🦆', '🐤', '🐤', '🌊'],
    title: 'Cinque Paperelle',
    subtitle: 'Se ne vanno a passeggiar: Qua Qua Qua!',
    src: 'sounds/song_paperelle.mp3',
    durationEst: 17,
    lyrics: [
      [0.0, '🐤 Cinque paperelle se ne vanno a passeggiar...'],
      [4.2, '⛰️ Oltre la collina e lontano fino al mar!'],
      [8.4, '🦆 Mamma papera fa: QUA QUA QUA!'],
      [12.6, '💛 E tutte le paperelle tornano da mammà!']
    ]
  },
  {
    id: 'girotondo',
    cat: 'allegre',
    emoji: '🕺',
    bg: 'linear-gradient(135deg, #DCFCE7, #FEF08A)',
    stageSky: ['#60A5FA', '#86EFAC'],
    dancers: ['🧒', '👧', '🦕', '🎈'],
    title: 'Giro Giro Tondo',
    subtitle: 'Casca il mondo, tutti giù per terra!',
    src: 'sounds/song_girotondo.mp3',
    durationEst: 16,
    lyrics: [
      [0.0, '🕺 Giro giro tondo, casca il mondo!'],
      [4.0, '🌍 Casca la terra...'],
      [8.0, '🙌 Tutti per mano in allegria...'],
      [11.8, '😄 Tutti giù per terra! Ops! 🎉']
    ]
  },
  {
    id: 'ninnananna',
    cat: 'dolci',
    emoji: '🌙',
    bg: 'linear-gradient(135deg, #E0E7FF, #F3E8FF)',
    stageSky: ['#0F172A', '#312E81'],
    dancers: ['🌙', '💤', '🧸', '⭐'],
    title: 'Ninna Nanna Ninna Oh',
    subtitle: 'Dolce carillon della buonanotte!',
    src: 'sounds/song_ninnananna.mp3',
    durationEst: 26,
    lyrics: [
      [0.0, '🌙 Ninna nanna, ninna oh...'],
      [6.2, '🧸 Questo bimbo a chi lo do?'],
      [12.5, '💖 Lo darò alla sua mammina...'],
      [18.8, '⭐ Sogni d’oro fino a domattina! 💤']
    ]
  }
];

let songAudioEl = null;
let songCanvas = null;
let songCtx = null;
let songActiveCategory = 'tutte';
let songCurrentId = 'fattoria';
let songIsPlaying = false;
let songLoopEnabled = true;
let songRafId = null;
let songFloatingNotes = [];

function getKidsSongById(id) {
  return KIDS_SONGS_DATA.find((s) => s.id === id) || KIDS_SONGS_DATA[0];
}

function formatSongSeconds(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const s = Math.floor(sec);
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem < 10 ? '0' : ''}${rem}`;
}

function syncKidsSongUICardsAndTransport() {
  const curSong = getKidsSongById(songCurrentId);
  const titleEl = document.getElementById('canzoni-now-title');
  const playIcon = document.getElementById('song-play-icon');
  const playLabel = document.getElementById('song-play-label');
  const timeCur = document.getElementById('canzoni-time-cur');
  const timeTot = document.getElementById('canzoni-time-tot');
  const fillEl = document.getElementById('canzoni-progress-fill');
  const trackEl = document.getElementById('canzoni-progress-track');

  if (titleEl) titleEl.textContent = `${curSong.emoji} ${curSong.title}`;
  if (playIcon) playIcon.textContent = songIsPlaying ? '⏸️' : '▶️';
  if (playLabel) playLabel.textContent = songIsPlaying ? 'Pausa' : 'Play';

  const curTime = songAudioEl ? songAudioEl.currentTime || 0 : 0;
  const dur =
    songAudioEl && Number.isFinite(songAudioEl.duration) && songAudioEl.duration > 0
      ? songAudioEl.duration
      : curSong.durationEst;
  const pct = dur > 0 ? Math.min(100, (curTime / dur) * 100) : 0;

  if (timeCur) timeCur.textContent = formatSongSeconds(curTime);
  if (timeTot) timeTot.textContent = formatSongSeconds(dur);
  if (fillEl) fillEl.style.width = `${pct}%`;
  if (trackEl) trackEl.setAttribute('aria-valuenow', String(Math.round(pct)));

  // Aggiorna testo Karaoke sincronizzato al secondo corrente!
  const lyrCur = document.getElementById('canzoni-lyric-current');
  const lyrNext = document.getElementById('canzoni-lyric-next');
  if (lyrCur && lyrNext) {
    let activeIdx = 0;
    for (let i = 0; i < curSong.lyrics.length; i++) {
      if (curTime >= curSong.lyrics[i][0]) activeIdx = i;
    }
    lyrCur.textContent = curSong.lyrics[activeIdx][1];
    lyrNext.textContent =
      curSong.lyrics[activeIdx + 1]?.[1] || '🎶 Canta e batti le mani a tempo!';
  }

  // Aggiorna badge "Clic & Play" sulle schede
  document.querySelectorAll('.song-card-btn').forEach((card) => {
    const isThis = card.dataset.songId === songCurrentId;
    const isThisPlaying = isThis && songIsPlaying;
    card.classList.toggle('is-playing', isThis);
    const pill = card.querySelector('.song-card-play-pill');
    if (pill) {
      pill.textContent = isThisPlaying ? '⏸️ Suona!' : isThis ? '▶️ Riprendi' : '▶️ Play';
    }
  });
}

// Vera azione "Clic & Play": 1 clic avvia immediatamente il brano (o mette in pausa se era già in corso!)
function clickAndPlayKidsSong(songId, forceRestart = false) {
  if (!songAudioEl) return;
  const song = getKidsSongById(songId);

  // Se l'utente clicca intenzionalmente una canzone, riattiva sfxEnabled se era spento per far sentire subito il brano!
  if (!sfxEnabled) {
    sfxEnabled = true;
    syncAudioControlsUI();
  }

  if (songCurrentId === song.id && !forceRestart) {
    if (songIsPlaying) {
      pauseKidsSongPlayback();
      return;
    }
  } else {
    songCurrentId = song.id;
    songAudioEl.src = song.src;
    songAudioEl.currentTime = 0;
  }

  songAudioEl.loop = songLoopEnabled;
  const p = songAudioEl.play();
  songIsPlaying = true;
  if (p && typeof p.catch === 'function') {
    p.catch(() => {
      songIsPlaying = false;
      syncKidsSongUICardsAndTransport();
    });
  }

  syncKidsSongUICardsAndTransport();
  ensureCanzoniStageLoop();
}

function pauseKidsSongPlayback() {
  if (songAudioEl && !songAudioEl.paused) {
    try {
      songAudioEl.pause();
    } catch (_) {}
  }
  songIsPlaying = false;
  syncKidsSongUICardsAndTransport();
  drawCanzoniStage();
}

function stopKidsSongPlayback() {
  if (songAudioEl) {
    try {
      songAudioEl.pause();
      songAudioEl.currentTime = 0;
    } catch (_) {}
  }
  songIsPlaying = false;
  syncKidsSongUICardsAndTransport();
  drawCanzoniStage();
}

function stepAdjacentKidsSong(dir = 1) {
  const visible =
    songActiveCategory === 'tutte'
      ? KIDS_SONGS_DATA
      : KIDS_SONGS_DATA.filter((s) => s.cat === songActiveCategory);
  if (visible.length === 0) return;
  const curIdx = Math.max(0, visible.findIndex((s) => s.id === songCurrentId));
  const nextSong = visible[(curIdx + dir + visible.length) % visible.length];
  clickAndPlayKidsSong(nextSong.id, true);
}

function renderKidsSongsGridDOM() {
  const grid = document.getElementById('canzoni-cards-grid');
  if (!grid) return;

  const list =
    songActiveCategory === 'tutte'
      ? KIDS_SONGS_DATA
      : KIDS_SONGS_DATA.filter((s) => s.cat === songActiveCategory);

  grid.innerHTML = '';
  list.forEach((song) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `song-card-btn${song.id === songCurrentId ? ' is-playing' : ''}`;
    btn.dataset.songId = song.id;
    btn.innerHTML = `
      <div class="song-card-emoji" style="background:${song.bg};" aria-hidden="true">${song.emoji}</div>
      <div class="song-card-info">
        <span class="song-card-title">${song.title}</span>
        <span class="song-card-sub">${song.subtitle}</span>
      </div>
      <span class="song-card-play-pill">${song.id === songCurrentId && songIsPlaying ? '⏸️ Suona!' : '▶️ Play'}</span>
    `;
    btn.addEventListener('click', () => clickAndPlayKidsSong(song.id, false));
    grid.appendChild(btn);
  });
}

function applyKidsSongsCategory(catKey, announce = true) {
  songActiveCategory = catKey || 'tutte';
  renderKidsSongsGridDOM();
  syncKidsSongUICardsAndTransport();
  drawCanzoniStage();

  if (announce) {
    speakItalian('Canzoncine dei bambini! Tocca una scheda per ascoltare subito la musica!');
  }
}

function drawCanzoniStage() {
  if (!songCtx) return;
  const ctx = songCtx;
  const song = getKidsSongById(songCurrentId);
  const t = performance.now() * 0.001;
  const beatPhase = songIsPlaying ? t * 4.2 : 0;

  ctx.clearRect(0, 0, SONG_STAGE_W, SONG_STAGE_H);

  // 1. Sfondo tematico della canzone attiva
  const bg = ctx.createLinearGradient(0, 0, 0, SONG_STAGE_H);
  bg.addColorStop(0, song.stageSky[0]);
  bg.addColorStop(1, song.stageSky[1]);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, SONG_STAGE_W, SONG_STAGE_H);

  // Palcoscenico morbido inferiore
  ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
  ctx.beginPath();
  ctx.ellipse(SONG_STAGE_W / 2, SONG_STAGE_H + 10, SONG_STAGE_W * 0.58, 72, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Barre Equalizzatore Arcobaleno che ballano a tempo quando la canzone suona!
  const barCols = ['#EC4899', '#F97316', '#FACC15', '#22C55E', '#38BDF8', '#A855F7'];
  const numBars = 24;
  const barW = 18;
  const gap = 10;
  const startX = (SONG_STAGE_W - (numBars * (barW + gap) - gap)) / 2;

  for (let i = 0; i < numBars; i++) {
    const wave = songIsPlaying
      ? 0.35 + 0.65 * Math.abs(Math.sin(beatPhase + i * 0.48) * Math.cos(beatPhase * 0.6 - i * 0.22))
      : 0.14;
    const bh = 16 + wave * 68;
    ctx.fillStyle = barCols[i % barCols.length];
    ctx.globalAlpha = 0.52;
    ctx.beginPath();
    ctx.roundRect(startX + i * (barW + gap), SONG_STAGE_H - bh - 12, barW, bh, 8);
    ctx.fill();
  }
  ctx.globalAlpha = 1.0;

  // 3. I 4 Personaggi della canzone che saltellano e dondolano a tempo di musica!
  let activeDancers = song.dancers;
  if (song.id === 'cocomero' && songAudioEl && Array.isArray(song.lyrics)) {
    const ct = songAudioEl.currentTime || 0;
    let curLine = '';
    for (let li = 0; li < song.lyrics.length; li++) {
      if (ct >= song.lyrics[li][0]) curLine = song.lyrics[li][1];
      else break;
    }
    const low = curLine.toLowerCase();
    if (low.includes('cantare')) {
      activeDancers = ['🍉', '🎤', '🎶', '🍉'];
    } else if (low.includes('mangiare')) {
      activeDancers = ['🍉', '😋', '🍕', '🍉'];
    } else if (low.includes('nuotare')) {
      activeDancers = ['🍉', '🏊', '💦', '🍉'];
    } else if (low.includes('sciare')) {
      activeDancers = ['🍉', '⛷️', '❄️', '🍉'];
    } else if (low.includes('applaudire')) {
      activeDancers = ['🍉', '👏', '🎉', '🍉'];
    }
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  activeDancers.forEach((em, idx) => {
    const dx = SONG_STAGE_W * (0.20 + idx * 0.20);
    const bounce = songIsPlaying ? Math.abs(Math.sin(beatPhase + idx * 0.85)) * 26 : 0;
    const sway = songIsPlaying ? Math.sin(beatPhase * 0.5 + idx) * 0.16 : 0;

    ctx.save();
    ctx.translate(dx, 146 - bounce);
    ctx.rotate(sway);
    ctx.font = idx === 0 || idx === 3 ? '64px sans-serif' : '74px sans-serif';
    ctx.fillText(em, 0, 0);
    ctx.restore();
  });

  // 4. Note musicali colorate fluttuanti
  songFloatingNotes.forEach((n) => {
    ctx.save();
    ctx.globalAlpha = Math.max(0, n.life);
    ctx.fillStyle = n.color;
    ctx.font = `700 ${n.size}px Fredoka, sans-serif`;
    ctx.fillText(n.sym, n.x, n.y);
    ctx.restore();
  });

  // 5. Titolo e indicatore "TOCCA PER PLAY / PAUSA" in alto sul palco
  ctx.fillStyle = 'rgba(15, 23, 42, 0.68)';
  ctx.beginPath();
  ctx.roundRect(SONG_STAGE_W / 2 - 205, 14, 410, 38, 19);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 17px Fredoka, sans-serif';
  ctx.fillText(
    songIsPlaying ? `🎶 ${song.title} • IN ONDA!` : `▶️ Tocca una canzone per ascoltarla!`,
    SONG_STAGE_W / 2,
    34
  );
}

function stepCanzoniStageLoop() {
  if (songIsPlaying) {
    if (Math.random() < 0.22) {
      const syms = ['♪', '♫', '♬', '✨'];
      const cols = ['#FEF08A', '#F472B6', '#60A5FA', '#4ADE80', '#FFFFFF'];
      songFloatingNotes.push({
        x: 90 + Math.random() * (SONG_STAGE_W - 180),
        y: 175,
        vx: (Math.random() - 0.5) * 1.4,
        vy: -1.4 - Math.random() * 1.6,
        sym: syms[Math.floor(Math.random() * syms.length)],
        color: cols[Math.floor(Math.random() * cols.length)],
        size: 22 + Math.floor(Math.random() * 12),
        life: 1.0
      });
    }
  }

  for (let i = songFloatingNotes.length - 1; i >= 0; i--) {
    const n = songFloatingNotes[i];
    n.x += n.vx;
    n.y += n.vy;
    n.life -= 0.018;
    if (n.life <= 0) songFloatingNotes.splice(i, 1);
  }

  syncKidsSongUICardsAndTransport();
  drawCanzoniStage();

  if (songIsPlaying || songFloatingNotes.length > 0) {
    songRafId = requestAnimationFrame(stepCanzoniStageLoop);
  } else {
    songRafId = null;
  }
}

function ensureCanzoniStageLoop() {
  if (!songRafId) {
    songRafId = requestAnimationFrame(stepCanzoniStageLoop);
  }
}

function initKidsSongsJukebox() {
  songCanvas = document.getElementById('canzoni-canvas');
  if (!songCanvas) return;
  songCtx = songCanvas.getContext('2d');

  songAudioEl = new Audio();
  songAudioEl.preload = 'auto';
  songAudioEl.src = KIDS_SONGS_DATA[0].src;
  songAudioEl.loop = songLoopEnabled;

  songAudioEl.addEventListener('ended', () => {
    if (!songLoopEnabled) {
      // Modalità Playlist continua: passa automaticamente alla canzoncina successiva!
      stepAdjacentKidsSong(1);
    }
  });

  songAudioEl.addEventListener('pause', () => {
    if (songAudioEl.ended) return;
    songIsPlaying = false;
    syncKidsSongUICardsAndTransport();
  });

  songAudioEl.addEventListener('play', () => {
    songIsPlaying = true;
    syncKidsSongUICardsAndTransport();
    ensureCanzoniStageLoop();
  });

  // Tocco sul palco animato = Play / Pausa immediato!
  songCanvas.addEventListener('click', () => {
    clickAndPlayKidsSong(songCurrentId, false);
  });

  // Controlli trasporto
  document.getElementById('btn-song-play-pause').addEventListener('click', () => {
    clickAndPlayKidsSong(songCurrentId, false);
  });
  document.getElementById('btn-song-stop').addEventListener('click', () => {
    stopKidsSongPlayback();
  });
  document.getElementById('btn-song-prev').addEventListener('click', () => {
    stepAdjacentKidsSong(-1);
  });
  document.getElementById('btn-song-next').addEventListener('click', () => {
    stepAdjacentKidsSong(1);
  });

  const btnLoop = document.getElementById('btn-song-loop');
  if (btnLoop) {
    btnLoop.addEventListener('click', () => {
      songLoopEnabled = !songLoopEnabled;
      songAudioEl.loop = songLoopEnabled;
      btnLoop.classList.toggle('is-active', songLoopEnabled);
      btnLoop.setAttribute('aria-pressed', String(songLoopEnabled));
      btnLoop.textContent = songLoopEnabled ? '🔁 Ripeti' : '➡️ Playlist';
      playSfxTone(659.25, 0, 0.12);
    });
  }

  // Barra di avanzamento cliccabile (compatibile anche con rotazione Orizzontale 90°!)
  const progTrack = document.getElementById('canzoni-progress-track');
  if (progTrack) {
    progTrack.addEventListener('pointerdown', (ev) => {
      if (!songAudioEl) return;
      const uv = getElementLocalUV(progTrack, ev);
      const curSong = getKidsSongById(songCurrentId);
      const dur =
        Number.isFinite(songAudioEl.duration) && songAudioEl.duration > 0
          ? songAudioEl.duration
          : curSong.durationEst;
      songAudioEl.currentTime = Math.max(0, Math.min(dur - 0.1, uv.u * dur));
      if (!songIsPlaying) {
        clickAndPlayKidsSong(songCurrentId, false);
      } else {
        syncKidsSongUICardsAndTransport();
      }
    });
  }

  renderKidsSongsGridDOM();
  syncKidsSongUICardsAndTransport();
  drawCanzoniStage();
}

/* ==========================================================================
   ATTIVITÀ 7B: Prima Grafia — Ricalca le Lettere dell'Alfabeto (A–Z)
   Quaderno guidato con tratti morbidi, colori pastello/arcobaleno e suoni dolci
   ========================================================================== */

const GRAFIA_COLORS = [
  { id: 'fragola', name: 'Rosso Fragola', hex: '#E85349', rainbow: false },
  { id: 'arancia', name: 'Arancione Sole', hex: '#F68B2C', rainbow: false },
  { id: 'miele', name: 'Giallo Miele', hex: '#EAB308', rainbow: false },
  { id: 'prato', name: 'Verde Prato', hex: '#43AA65', rainbow: false },
  { id: 'cielo', name: 'Blu Cielo', hex: '#3298DC', rainbow: false },
  { id: 'lavanda', name: 'Viola Lavanda', hex: '#9B5DE5', rainbow: false },
  { id: 'arcobaleno', name: 'Arcobaleno Magico', hex: 'linear-gradient(135deg,#E85349,#F9C74F,#43AA65,#3298DC,#9B5DE5)', rainbow: true }
];

const GRAFIA_PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

function grafiaArc(cx, cy, rx, ry, startDeg, endDeg, steps = 18) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const rad = ((startDeg + (endDeg - startDeg) * t) * Math.PI) / 180;
    pts.push([cx + Math.cos(rad) * rx, cy + Math.sin(rad) * ry]);
  }
  return pts;
}

function grafiaSamplePolyline(rawPts, spacing = 0.032) {
  if (!rawPts || rawPts.length < 2) return rawPts || [];
  const out = [rawPts[0]];
  for (let i = 1; i < rawPts.length; i++) {
    const [x0, y0] = rawPts[i - 1];
    const [x1, y1] = rawPts[i];
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const segs = Math.max(1, Math.ceil(dist / spacing));
    for (let s = 1; s <= segs; s++) {
      const t = s / segs;
      out.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]);
    }
  }
  return out;
}

const GRAFIA_ALPHABET = [
  {
    ch: 'A', word: 'Ape', emoji: '🐝',
    strokes: [
      [[0.50, 0.08], [0.16, 0.92]],
      [[0.50, 0.08], [0.84, 0.92]],
      [[0.29, 0.62], [0.71, 0.62]]
    ]
  },
  {
    ch: 'B', word: 'Balena', emoji: '🐳',
    strokes: [
      [[0.24, 0.08], [0.24, 0.92]],
      [[0.24, 0.08], [0.54, 0.08], ...grafiaArc(0.54, 0.28, 0.24, 0.20, -90, 90, 14), [0.24, 0.48]],
      [[0.24, 0.48], [0.56, 0.48], ...grafiaArc(0.56, 0.70, 0.26, 0.22, -90, 90, 14), [0.24, 0.92]]
    ]
  },
  {
    ch: 'C', word: 'Cane', emoji: '🐶',
    strokes: [
      grafiaArc(0.54, 0.50, 0.34, 0.42, -45, -315, 28)
    ]
  },
  {
    ch: 'D', word: 'Dinosauro', emoji: '🦕',
    strokes: [
      [[0.24, 0.08], [0.24, 0.92]],
      [[0.24, 0.08], [0.46, 0.08], ...grafiaArc(0.46, 0.50, 0.36, 0.42, -90, 90, 22), [0.24, 0.92]]
    ]
  },
  {
    ch: 'E', word: 'Elefante', emoji: '🐘',
    strokes: [
      [[0.26, 0.08], [0.26, 0.92]],
      [[0.26, 0.08], [0.78, 0.08]],
      [[0.26, 0.50], [0.70, 0.50]],
      [[0.26, 0.92], [0.78, 0.92]]
    ]
  },
  {
    ch: 'F', word: 'Fiore', emoji: '🌸',
    strokes: [
      [[0.28, 0.08], [0.28, 0.92]],
      [[0.28, 0.08], [0.78, 0.08]],
      [[0.28, 0.50], [0.68, 0.50]]
    ]
  },
  {
    ch: 'G', word: 'Gatto', emoji: '🐱',
    strokes: [
      [...grafiaArc(0.52, 0.50, 0.34, 0.42, -40, -345, 28)],
      [[0.56, 0.54], [0.85, 0.54], [0.85, 0.88]]
    ]
  },
  {
    ch: 'H', word: 'Hotel', emoji: '🏨',
    strokes: [
      [[0.22, 0.08], [0.22, 0.92]],
      [[0.78, 0.08], [0.78, 0.92]],
      [[0.22, 0.50], [0.78, 0.50]]
    ]
  },
  {
    ch: 'I', word: 'Isola', emoji: '🏝️',
    strokes: [
      [[0.50, 0.08], [0.50, 0.92]],
      [[0.30, 0.08], [0.70, 0.08]],
      [[0.30, 0.92], [0.70, 0.92]]
    ]
  },
  {
    ch: 'J', word: 'Jeep', emoji: '🚙',
    strokes: [
      [[0.66, 0.08], [0.66, 0.68], ...grafiaArc(0.44, 0.68, 0.22, 0.24, 0, 175, 16)],
      [[0.44, 0.08], [0.82, 0.08]]
    ]
  },
  {
    ch: 'K', word: 'Koala', emoji: '🐨',
    strokes: [
      [[0.24, 0.08], [0.24, 0.92]],
      [[0.78, 0.08], [0.26, 0.52]],
      [[0.38, 0.43], [0.80, 0.92]]
    ]
  },
  {
    ch: 'L', word: 'Leone', emoji: '🦁',
    strokes: [
      [[0.26, 0.08], [0.26, 0.92]],
      [[0.26, 0.92], [0.78, 0.92]]
    ]
  },
  {
    ch: 'M', word: 'Mela', emoji: '🍎',
    strokes: [
      [[0.16, 0.92], [0.16, 0.08]],
      [[0.16, 0.08], [0.50, 0.60]],
      [[0.50, 0.60], [0.84, 0.08]],
      [[0.84, 0.08], [0.84, 0.92]]
    ]
  },
  {
    ch: 'N', word: 'Nuvola', emoji: '☁️',
    strokes: [
      [[0.22, 0.92], [0.22, 0.08]],
      [[0.22, 0.08], [0.78, 0.92]],
      [[0.78, 0.92], [0.78, 0.08]]
    ]
  },
  {
    ch: 'O', word: 'Orso', emoji: '🐻',
    strokes: [
      grafiaArc(0.50, 0.50, 0.34, 0.42, -90, 270, 32)
    ]
  },
  {
    ch: 'P', word: 'Pesce', emoji: '🐟',
    strokes: [
      [[0.26, 0.08], [0.26, 0.92]],
      [[0.26, 0.08], [0.54, 0.08], ...grafiaArc(0.54, 0.31, 0.25, 0.23, -90, 90, 16), [0.26, 0.54]]
    ]
  },
  {
    ch: 'Q', word: 'Quadro', emoji: '🖼️',
    strokes: [
      grafiaArc(0.50, 0.48, 0.33, 0.40, -90, 270, 32),
      [[0.58, 0.68], [0.86, 0.94]]
    ]
  },
  {
    ch: 'R', word: 'Rana', emoji: '🐸',
    strokes: [
      [[0.25, 0.08], [0.25, 0.92]],
      [[0.25, 0.08], [0.54, 0.08], ...grafiaArc(0.54, 0.30, 0.24, 0.22, -90, 90, 16), [0.25, 0.52]],
      [[0.50, 0.52], [0.80, 0.92]]
    ]
  },
  {
    ch: 'S', word: 'Sole', emoji: '☀️',
    strokes: [
      [
        ...grafiaArc(0.50, 0.28, 0.25, 0.20, -35, -270, 16),
        ...grafiaArc(0.50, 0.70, 0.27, 0.22, -90, 155, 18)
      ]
    ]
  },
  {
    ch: 'T', word: 'Tartaruga', emoji: '🐢',
    strokes: [
      [[0.16, 0.10], [0.84, 0.10]],
      [[0.50, 0.10], [0.50, 0.92]]
    ]
  },
  {
    ch: 'U', word: 'Uva', emoji: '🍇',
    strokes: [
      [[0.22, 0.08], [0.22, 0.62], ...grafiaArc(0.50, 0.62, 0.28, 0.30, 180, 0, 18), [0.78, 0.08]]
    ]
  },
  {
    ch: 'V', word: 'Vela', emoji: '⛵',
    strokes: [
      [[0.18, 0.08], [0.50, 0.92]],
      [[0.50, 0.92], [0.82, 0.08]]
    ]
  },
  {
    ch: 'W', word: 'Waffle', emoji: '🧇',
    strokes: [
      [[0.12, 0.08], [0.30, 0.92]],
      [[0.30, 0.92], [0.50, 0.38]],
      [[0.50, 0.38], [0.70, 0.92]],
      [[0.70, 0.92], [0.88, 0.08]]
    ]
  },
  {
    ch: 'X', word: 'Xilofono', emoji: '🎹',
    strokes: [
      [[0.20, 0.08], [0.80, 0.92]],
      [[0.80, 0.08], [0.20, 0.92]]
    ]
  },
  {
    ch: 'Y', word: 'Yo-Yo', emoji: '🪀',
    strokes: [
      [[0.18, 0.08], [0.50, 0.50]],
      [[0.82, 0.08], [0.50, 0.50]],
      [[0.50, 0.50], [0.50, 0.92]]
    ]
  },
  {
    ch: 'Z', word: 'Zebra', emoji: '🦓',
    strokes: [
      [[0.20, 0.10], [0.80, 0.10]],
      [[0.80, 0.10], [0.20, 0.90]],
      [[0.20, 0.90], [0.80, 0.90]]
    ]
  }
];

const GRAFIA_NUMBERS = [
  {
    ch: '0', word: 'Zero', emoji: '🫧',
    strokes: [
      grafiaArc(0.50, 0.50, 0.30, 0.42, -90, 270, 32)
    ]
  },
  {
    ch: '1', word: 'Uno', emoji: '☀️',
    strokes: [
      [[0.30, 0.25], [0.52, 0.08], [0.52, 0.92]],
      [[0.30, 0.92], [0.74, 0.92]]
    ]
  },
  {
    ch: '2', word: 'Due', emoji: '🍒',
    strokes: [
      [...grafiaArc(0.50, 0.30, 0.28, 0.22, -165, 25, 20), [0.22, 0.92], [0.80, 0.92]]
    ]
  },
  {
    ch: '3', word: 'Tre', emoji: '🎈',
    strokes: [
      [
        ...grafiaArc(0.48, 0.29, 0.26, 0.21, -145, 90, 18),
        ...grafiaArc(0.50, 0.71, 0.28, 0.21, -90, 155, 18)
      ]
    ]
  },
  {
    ch: '4', word: 'Quattro', emoji: '🍀',
    strokes: [
      [[0.58, 0.08], [0.18, 0.64], [0.82, 0.64]],
      [[0.62, 0.08], [0.62, 0.92]]
    ]
  },
  {
    ch: '5', word: 'Cinque', emoji: '⭐',
    strokes: [
      [[0.74, 0.08], [0.28, 0.08]],
      [[0.28, 0.08], [0.26, 0.48], ...grafiaArc(0.50, 0.68, 0.28, 0.24, -125, 165, 22)]
    ]
  },
  {
    ch: '6', word: 'Sei', emoji: '🐞',
    strokes: [
      [
        ...grafiaArc(0.54, 0.48, 0.30, 0.40, -55, -235, 20),
        ...grafiaArc(0.50, 0.68, 0.26, 0.24, 180, -170, 22)
      ]
    ]
  },
  {
    ch: '7', word: 'Sette', emoji: '🌈',
    strokes: [
      [[0.22, 0.10], [0.78, 0.10], [0.36, 0.92]]
    ]
  },
  {
    ch: '8', word: 'Otto', emoji: '🐙',
    strokes: [
      grafiaArc(0.50, 0.29, 0.24, 0.21, -90, 270, 24),
      grafiaArc(0.50, 0.71, 0.27, 0.21, -90, 270, 24)
    ]
  },
  {
    ch: '9', word: 'Nove', emoji: '🧁',
    strokes: [
      grafiaArc(0.50, 0.31, 0.26, 0.23, 0, -360, 24),
      [[0.76, 0.31], [0.74, 0.68], ...grafiaArc(0.48, 0.70, 0.26, 0.22, 0, 145, 14)]
    ]
  }
];

let grafiaMode = 'letters'; // 'letters' | 'numbers'
let grafiaCurrentIdx = 0;
let grafiaColorId = 'arcobaleno';
let grafiaSampledStrokes = [];
let grafiaActiveStrokeIdx = 0;
let grafiaActiveProgress = 0; // ultimo punto raggiunto nello stroke corrente
let grafiaIsDrawing = false;
let grafiaLetterDone = false;
let grafiaLastChimeIdx = -1;
let grafiaSparkles = [];
let grafiaDemoActive = false;
let grafiaDemoRaf = null;
let grafiaDemoStrokeIdx = 0;
let grafiaDemoProgress = 0;
let grafiaPulseRaf = null;

function getActiveGrafiaList() {
  return grafiaMode === 'numbers' ? GRAFIA_NUMBERS : GRAFIA_ALPHABET;
}

function setGrafiaMode(mode, announce = true) {
  grafiaMode = mode === 'numbers' ? 'numbers' : 'letters';
  const btnLetters = document.getElementById('btn-grafia-mode-letters');
  const btnNumbers = document.getElementById('btn-grafia-mode-numbers');
  if (btnLetters) btnLetters.classList.toggle('is-active', grafiaMode === 'letters');
  if (btnNumbers) btnNumbers.classList.toggle('is-active', grafiaMode === 'numbers');
  selectGrafiaLetter(0, announce);
}

function getGrafiaLetterBounds(w, h) {
  const boxH = h * 0.74;
  const boxW = Math.min(w * 0.52, boxH * 0.88);
  const left = (w - boxW) / 2;
  const top = (h - boxH) / 2;
  return { left, top, width: boxW, height: boxH };
}

function grafiaPtToCanvas(pt, bounds) {
  return [bounds.left + pt[0] * bounds.width, bounds.top + pt[1] * bounds.height];
}

function getGrafiaStrokeColor(stepIdx, totalSteps) {
  const colorObj = GRAFIA_COLORS.find((c) => c.id === grafiaColorId) || GRAFIA_COLORS[0];
  if (!colorObj.rainbow) return colorObj.hex;
  const hue = Math.round(((stepIdx / Math.max(1, totalSteps)) * 310 + grafiaCurrentIdx * 28) % 360);
  return `hsl(${hue}, 88%, 54%)`;
}

function speakCurrentGrafiaLetter() {
  const list = getActiveGrafiaList();
  const item = list[grafiaCurrentIdx];
  if (!item) return;
  if (grafiaMode === 'numbers') {
    speakItalian(`Numero ${item.ch}, ${item.word}! Segui la stellina per ricalcare il numero ${item.ch}!`);
  } else {
    speakItalian(`${item.ch} come ${item.word}! Segui la stellina per ricalcare la lettera ${item.ch}!`);
  }
}

function renderGrafiaLettersBar() {
  const bar = document.getElementById('grafia-letters-bar');
  if (!bar) return;
  bar.innerHTML = '';

  const list = getActiveGrafiaList();
  let doneInMode = 0;

  list.forEach((item, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    const isAct = idx === grafiaCurrentIdx;
    const isDone = grafiaCompletedLetters.has(item.ch);
    if (isDone) doneInMode += 1;
    btn.className = `grafia-letter-pill${isAct ? ' is-active' : ''}${isDone ? ' is-done' : ''}`;
    btn.id = `grafia-pill-${item.ch}`;
    btn.textContent = item.ch;
    btn.setAttribute(
      'aria-label',
      grafiaMode === 'numbers' ? `Numero ${item.ch}, ${item.word}` : `Lettera ${item.ch} come ${item.word}`
    );
    btn.addEventListener('click', () => selectGrafiaLetter(idx, true));
    bar.appendChild(btn);
  });

  const labelEl = document.getElementById('grafia-progress-label');
  const countEl = document.getElementById('grafia-completed-count');
  const totalEl = document.getElementById('grafia-progress-total');
  if (labelEl) labelEl.textContent = grafiaMode === 'numbers' ? '🔢 Numeri:' : '✍️ Lettere:';
  if (countEl) countEl.textContent = String(doneInMode);
  if (totalEl) totalEl.textContent = `/ ${list.length}`;
}

function renderGrafiaColorsGrid() {
  const grid = document.getElementById('grafia-colors-grid');
  if (!grid) return;
  grid.innerHTML = '';

  GRAFIA_COLORS.forEach((c) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `grafia-color-btn${c.id === grafiaColorId ? ' is-active' : ''}`;
    btn.id = `grafia-color-${c.id}`;
    btn.style.background = c.hex;
    btn.title = c.name;
    btn.setAttribute('aria-label', c.name);
    if (c.rainbow) btn.textContent = '🌈';
    btn.addEventListener('click', () => {
      grafiaColorId = c.id;
      document.querySelectorAll('.grafia-color-btn').forEach((b) => {
        b.classList.toggle('is-active', b.id === `grafia-color-${c.id}`);
      });
      playSfxTone(659.25, 0, 0.16);
      drawGrafiaScene();
    });
    grid.appendChild(btn);
  });
}

function selectGrafiaLetter(idx, announce = true) {
  stopGrafiaDemo();
  const list = getActiveGrafiaList();
  grafiaCurrentIdx = ((idx % list.length) + list.length) % list.length;
  const item = list[grafiaCurrentIdx];

  grafiaSampledStrokes = item.strokes.map((st) => grafiaSamplePolyline(st, 0.028));
  grafiaActiveStrokeIdx = 0;
  grafiaActiveProgress = 0;
  grafiaIsDrawing = false;
  grafiaLetterDone = false;
  grafiaLastChimeIdx = -1;
  grafiaSparkles = [];

  const emojiEl = document.getElementById('grafia-word-emoji');
  const textEl = document.getElementById('grafia-word-text');
  if (emojiEl) emojiEl.textContent = item.emoji;
  if (textEl) {
    textEl.innerHTML =
      grafiaMode === 'numbers'
        ? `<strong>${item.ch}</strong> — ${item.word}`
        : `<strong>${item.ch}</strong> come ${item.word}`;
  }

  const feedbackEl = document.getElementById('grafia-feedback-banner');
  if (feedbackEl) {
    feedbackEl.classList.remove('is-success');
    feedbackEl.textContent =
      grafiaMode === 'numbers'
        ? `⭐ Parti dalla stellina 1 e segui le frecce per scrivere il numero ${item.ch}!`
        : `⭐ Parti dalla stellina 1 e segui le frecce per scrivere la lettera ${item.ch}!`;
  }

  const nextBtn = document.getElementById('btn-grafia-next');
  if (nextBtn) nextBtn.classList.remove('cta-next-pulse');

  renderGrafiaLettersBar();
  const activePill = document.getElementById(`grafia-pill-${item.ch}`);
  if (activePill && announce && typeof activePill.scrollIntoView === 'function') {
    activePill.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }

  drawGrafiaScene();

  if (announce) {
    playSfxTone(523.25, 0, 0.16);
    speakCurrentGrafiaLetter();
  }
}

function stopGrafiaDemo() {
  grafiaDemoActive = false;
  if (grafiaDemoRaf) {
    cancelAnimationFrame(grafiaDemoRaf);
    grafiaDemoRaf = null;
  }
}

function startGrafiaDemo() {
  stopGrafiaDemo();
  grafiaDemoActive = true;
  grafiaDemoStrokeIdx = 0;
  grafiaDemoProgress = 0;
  playSfxTone(587.33, 0, 0.15);

  const stepDemo = () => {
    if (!grafiaDemoActive) return;
    const curStroke = grafiaSampledStrokes[grafiaDemoStrokeIdx];
    if (!curStroke) {
      grafiaDemoActive = false;
      drawGrafiaScene();
      return;
    }
    grafiaDemoProgress += 0.65;
    if (grafiaDemoProgress >= curStroke.length - 1) {
      playSfxTone(GRAFIA_PENTATONIC[grafiaDemoStrokeIdx % GRAFIA_PENTATONIC.length], 0, 0.16);
      grafiaDemoStrokeIdx += 1;
      grafiaDemoProgress = 0;
      if (grafiaDemoStrokeIdx >= grafiaSampledStrokes.length) {
        grafiaDemoActive = false;
        drawGrafiaScene();
        return;
      }
    }
    drawGrafiaScene();
    grafiaDemoRaf = requestAnimationFrame(stepDemo);
  };
  grafiaDemoRaf = requestAnimationFrame(stepDemo);
}

function drawGrafiaStrokePath(ctx, pts, bounds, maxIdx = pts.length - 1) {
  if (!pts || pts.length < 2 || maxIdx < 1) return;
  const end = Math.min(pts.length - 1, Math.floor(maxIdx));
  ctx.beginPath();
  const [sx, sy] = grafiaPtToCanvas(pts[0], bounds);
  ctx.moveTo(sx, sy);
  for (let i = 1; i <= end; i++) {
    const [px, py] = grafiaPtToCanvas(pts[i], bounds);
    ctx.lineTo(px, py);
  }
  ctx.stroke();
}

function drawGrafiaRainbowStroke(ctx, pts, bounds, maxIdx, lineWidth) {
  const end = Math.min(pts.length - 1, Math.floor(maxIdx));
  if (end < 1) return;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = lineWidth;
  for (let i = 1; i <= end; i++) {
    const [x0, y0] = grafiaPtToCanvas(pts[i - 1], bounds);
    const [x1, y1] = grafiaPtToCanvas(pts[i], bounds);
    ctx.strokeStyle = getGrafiaStrokeColor(i, pts.length);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  }
}

function drawGrafiaScene() {
  const canvas = document.getElementById('grafia-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  const bounds = getGrafiaLetterBounds(w, h);
  const trackWidth = Math.max(36, Math.round(bounds.height * 0.135));

  // 1. Sfondo foglio da quaderno caldo e accogliente
  ctx.fillStyle = '#FFFDF7';
  ctx.fillRect(0, 0, w, h);

  // Margine verticale rosso pastello da quaderno scuola
  ctx.strokeStyle = 'rgba(244, 114, 182, 0.22)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(56, 0);
  ctx.lineTo(56, h);
  ctx.stroke();

  // Righe guida celesti (top, base, mediana tratteggiata)
  const topY = bounds.top + 0.08 * bounds.height;
  const midY = bounds.top + 0.50 * bounds.height;
  const botY = bounds.top + 0.92 * bounds.height;

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.34)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(20, topY);
  ctx.lineTo(w - 20, topY);
  ctx.moveTo(20, botY);
  ctx.lineTo(w - 20, botY);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
  ctx.setLineDash([10, 10]);
  ctx.beginPath();
  ctx.moveTo(20, midY);
  ctx.lineTo(w - 20, midY);
  ctx.stroke();
  ctx.setLineDash([]);

  // Emoji decorativa leggera nell'angolo in alto a destra
  const item = getActiveGrafiaList()[grafiaCurrentIdx];
  if (item) {
    ctx.save();
    ctx.font = '52px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.globalAlpha = 0.88;
    ctx.fillText(item.emoji, w - 58, 54);
    ctx.restore();
  }

  // 2. Binario guida morbido per TUTTI i tratti della lettera
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  grafiaSampledStrokes.forEach((pts, idx) => {
    // Alone esterno
    ctx.strokeStyle = idx === grafiaActiveStrokeIdx && !grafiaLetterDone
      ? 'rgba(251, 191, 36, 0.35)'
      : 'rgba(203, 213, 225, 0.55)';
    ctx.lineWidth = trackWidth + 10;
    drawGrafiaStrokePath(ctx, pts, bounds);

    // Binario interno chiaro
    ctx.strokeStyle = '#F3EFE6';
    ctx.lineWidth = trackWidth;
    drawGrafiaStrokePath(ctx, pts, bounds);

    // Linea centrale tratteggiata
    ctx.strokeStyle = idx === grafiaActiveStrokeIdx && !grafiaLetterDone
      ? 'rgba(246, 139, 44, 0.65)'
      : 'rgba(148, 163, 184, 0.55)';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([8, 10]);
    drawGrafiaStrokePath(ctx, pts, bounds);
    ctx.setLineDash([]);
  });
  ctx.restore();

  // 3. Frecce direzionali grandi e ben visibili sul tratto attivo + traguardo stellina finale
  if (!grafiaLetterDone && grafiaSampledStrokes[grafiaActiveStrokeIdx]) {
    const activePts = grafiaSampledStrokes[grafiaActiveStrokeIdx];
    const step = Math.max(5, Math.floor(activePts.length / 4));
    ctx.save();
    for (let i = Math.max(3, grafiaActiveProgress + 4); i < activePts.length - 3; i += step) {
      const [x0, y0] = grafiaPtToCanvas(activePts[i - 1], bounds);
      const [x1, y1] = grafiaPtToCanvas(activePts[i + 1], bounds);
      const angle = Math.atan2(y1 - y0, x1 - x0);
      ctx.save();
      ctx.translate(x0, y0);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(15, 0);
      ctx.lineTo(-9, -10);
      ctx.lineTo(-4, 0);
      ctx.lineTo(-9, 10);
      ctx.closePath();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();
      ctx.fillStyle = '#EA580C';
      ctx.fill();
      ctx.restore();
    }

    // Traguardo stellina alla fine del tratto attivo
    const endPt = activePts[activePts.length - 1];
    const [ex, ey] = grafiaPtToCanvas(endPt, bounds);
    ctx.beginPath();
    ctx.arc(ex, ey, 14, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(254, 240, 138, 0.9)';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#F59E0B';
    ctx.stroke();
    ctx.font = '18px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⭐', ex, ey + 1);
    ctx.restore();
  }

  // 4. Tratti già colorati dal bambino (completati + tratto in corso)
  const colorObj = GRAFIA_COLORS.find((c) => c.id === grafiaColorId) || GRAFIA_COLORS[0];
  const paintWidth = trackWidth - 4;

  grafiaSampledStrokes.forEach((pts, idx) => {
    const isCompletedStroke = grafiaLetterDone || idx < grafiaActiveStrokeIdx;
    const drawUpTo = isCompletedStroke
      ? pts.length - 1
      : idx === grafiaActiveStrokeIdx
        ? grafiaActiveProgress
        : 0;

    if (drawUpTo >= 1) {
      ctx.save();
      if (colorObj.rainbow) {
        drawGrafiaRainbowStroke(ctx, pts, bounds, drawUpTo, paintWidth);
      } else {
        ctx.strokeStyle = colorObj.hex;
        ctx.lineWidth = paintWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        drawGrafiaStrokePath(ctx, pts, bounds, drawUpTo);
      }
      // Riflesso lucido pastello
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = Math.max(6, paintWidth * 0.22);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      drawGrafiaStrokePath(ctx, pts, bounds, drawUpTo);
      ctx.restore();
    }
  });

  // 5. Indicatore numero dello step GRANDE con effetto Zoom In / Zoom Out continuo
  if (!grafiaLetterDone && grafiaSampledStrokes[grafiaActiveStrokeIdx]) {
    const activePts = grafiaSampledStrokes[grafiaActiveStrokeIdx];
    const targetPt = activePts[Math.min(activePts.length - 1, grafiaActiveProgress)];
    const [tx, ty] = grafiaPtToCanvas(targetPt, bounds);
    const nowMs = Date.now();
    const zoomScale = 1.07 + 0.21 * Math.sin(nowMs * 0.0065); // oscilla dolcemente tra 0.86x e 1.28x
    const ripple = (nowMs % 1400) / 1400; // onda esterna morbida 0..1

    ctx.save();
    ctx.translate(tx, ty);

    // Onda luminosa espansiva per attirare lo sguardo del bimbo
    ctx.beginPath();
    ctx.arc(0, 0, 26 + ripple * 24, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(245, 158, 11, ${(1 - ripple) * 0.58})`;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Cerchio + numero dello step con Zoom In / Zoom Out
    ctx.scale(zoomScale, zoomScale);

    ctx.beginPath();
    ctx.arc(0, 0, 31, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(251, 191, 36, 0.34)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, 25, 0, Math.PI * 2);
    ctx.fillStyle = '#F97316';
    ctx.fill();
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 27px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(grafiaActiveStrokeIdx + 1), 0, 1);
    ctx.restore();
  }

  // 6. Demo animata ("Mostra come si fa")
  if (grafiaDemoActive && grafiaSampledStrokes[grafiaDemoStrokeIdx]) {
    const demoPts = grafiaSampledStrokes[grafiaDemoStrokeIdx];
    const dIdx = Math.min(demoPts.length - 1, Math.floor(grafiaDemoProgress));
    const [dx, dy] = grafiaPtToCanvas(demoPts[dIdx], bounds);
    ctx.save();
    ctx.beginPath();
    ctx.arc(dx, dy, 22, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(155, 93, 229, 0.32)';
    ctx.fill();
    ctx.font = '30px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✨', dx, dy);
    ctx.restore();
  }

  // 7. Particelle stelline durante il tracciamento
  if (grafiaSparkles.length > 0) {
    grafiaSparkles = grafiaSparkles.filter((sp) => sp.life > 0);
    grafiaSparkles.forEach((sp) => {
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.life -= 0.04;
      ctx.save();
      ctx.globalAlpha = Math.max(0, sp.life);
      ctx.font = `${sp.size}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(sp.symbol, sp.x, sp.y);
      ctx.restore();
    });
  }
}

function handleGrafiaPointer(ev, isStart) {
  const canvas = document.getElementById('grafia-canvas');
  if (!canvas || grafiaLetterDone) return;
  if (grafiaDemoActive) stopGrafiaDemo();

  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const cx = ((ev.clientX - rect.left) / rect.width) * canvas.width;
  const cy = ((ev.clientY - rect.top) / rect.height) * canvas.height;

  const bounds = getGrafiaLetterBounds(canvas.width, canvas.height);
  const activePts = grafiaSampledStrokes[grafiaActiveStrokeIdx];
  if (!activePts) return;

  // Raggio generoso e accogliente per manine dei bimbi
  const hitRadius = Math.max(46, bounds.height * 0.145);

  if (isStart) {
    const startPt = activePts[Math.min(activePts.length - 1, grafiaActiveProgress)];
    const [sx, sy] = grafiaPtToCanvas(startPt, bounds);
    if (Math.hypot(cx - sx, cy - sy) <= hitRadius * 1.35) {
      grafiaIsDrawing = true;
      playSfxTone(GRAFIA_PENTATONIC[0], 0, 0.14);
    } else {
      return;
    }
  }

  if (!grafiaIsDrawing) return;

  // Avanza dolcemente lungo i punti del tratto attivo
  let advanced = false;
  const lookAhead = 12;
  const maxCheck = Math.min(activePts.length - 1, grafiaActiveProgress + lookAhead);
  for (let i = grafiaActiveProgress + 1; i <= maxCheck; i++) {
    const [px, py] = grafiaPtToCanvas(activePts[i], bounds);
    if (Math.hypot(cx - px, cy - py) <= hitRadius) {
      grafiaActiveProgress = i;
      advanced = true;
    }
  }

  if (advanced) {
    // Suono dolcissimo pentatonico ogni 4 punti avanzati
    const chimeStep = Math.floor(grafiaActiveProgress / 4);
    if (chimeStep !== grafiaLastChimeIdx) {
      grafiaLastChimeIdx = chimeStep;
      const note = GRAFIA_PENTATONIC[chimeStep % GRAFIA_PENTATONIC.length];
      playSfxTone(note, 0, 0.18);

      const curPt = activePts[grafiaActiveProgress];
      const [px, py] = grafiaPtToCanvas(curPt, bounds);
      grafiaSparkles.push({
        x: px + (Math.random() - 0.5) * 18,
        y: py + (Math.random() - 0.5) * 18,
        vx: (Math.random() - 0.5) * 1.6,
        vy: -1.2 - Math.random() * 1.2,
        size: 18 + Math.random() * 8,
        symbol: Math.random() > 0.4 ? '✨' : '⭐',
        life: 1
      });
    }

    // Tratto completato?
    if (grafiaActiveProgress >= activePts.length - 2) {
      grafiaActiveProgress = activePts.length - 1;
      grafiaIsDrawing = false;
      grafiaActiveStrokeIdx += 1;
      grafiaActiveProgress = 0;
      grafiaLastChimeIdx = -1;

      if (grafiaActiveStrokeIdx >= grafiaSampledStrokes.length) {
        // LETTERA O NUMERO COMPLETATO!
        grafiaLetterDone = true;
        const item = getActiveGrafiaList()[grafiaCurrentIdx];
        const isFirstTime = !grafiaCompletedLetters.has(item.ch);
        grafiaCompletedLetters.add(item.ch);
        saveAppProgress();
        renderGrafiaLettersBar();

        const feedbackEl = document.getElementById('grafia-feedback-banner');
        const isNum = grafiaMode === 'numbers';
        if (feedbackEl) {
          feedbackEl.classList.add('is-success');
          feedbackEl.textContent = isNum
            ? `🎉 Bravissimo! Hai scritto il numero ${item.ch} (${item.word}) ${item.emoji}!`
            : `🎉 Bravissimo! Hai scritto la lettera ${item.ch} come ${item.word} ${item.emoji}!`;
        }
        const nextBtn = document.getElementById('btn-grafia-next');
        if (nextBtn) nextBtn.classList.add('cta-next-pulse');

        playMelody([523.25, 659.25, 783.99, 1046.5]);
        playSfxTone(1046.5, 0.24, 0.32);
        speakItalian(
          isNum
            ? `Bravissimo! Hai scritto il numero ${item.ch}, ${item.word}!`
            : `Bravissimo! Hai scritto la lettera ${item.ch} come ${item.word}!`
        );

        spawnSparkle(ev.clientX, ev.clientY, item.emoji);
        spawnSparkle(ev.clientX - 36, ev.clientY - 24, '⭐');
        spawnSparkle(ev.clientX + 36, ev.clientY - 24, '✨');
        if (isFirstTime) {
          addStar(1);
        }
        // Continuous Game: dopo i festeggiamenti passa automaticamente alla lettera o numero successivo!
        const completedIdx = grafiaCurrentIdx;
        scheduleContinuousAdvance('grafia', 1800, () => {
          if (grafiaLetterDone && grafiaCurrentIdx === completedIdx) {
            selectGrafiaLetter(grafiaCurrentIdx + 1, true);
          }
        });
      } else {
        // Passa al tratto successivo con un trillo incoraggiante
        playSfxTone(783.99, 0, 0.2);
        const feedbackEl = document.getElementById('grafia-feedback-banner');
        if (feedbackEl) {
          feedbackEl.textContent = `👏 Benissimo! Ora segui la stellina ${grafiaActiveStrokeIdx + 1}!`;
        }
      }
    }

    drawGrafiaScene();
  }
}

function initPrimaGrafiaGame() {
  const canvas = document.getElementById('grafia-canvas');
  if (!canvas) return;

  renderGrafiaColorsGrid();
  selectGrafiaLetter(0, false);

  canvas.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    if (canvas.setPointerCapture) {
      try { canvas.setPointerCapture(ev.pointerId); } catch (_) {}
    }
    handleGrafiaPointer(ev, true);
  });

  canvas.addEventListener('pointermove', (ev) => {
    if (!grafiaIsDrawing) return;
    ev.preventDefault();
    handleGrafiaPointer(ev, false);
  });

  const endDraw = () => {
    grafiaIsDrawing = false;
  };
  canvas.addEventListener('pointerup', endDraw);
  canvas.addEventListener('pointercancel', endDraw);

  const btnModeLetters = document.getElementById('btn-grafia-mode-letters');
  const btnModeNumbers = document.getElementById('btn-grafia-mode-numbers');
  if (btnModeLetters) btnModeLetters.addEventListener('click', () => setGrafiaMode('letters', true));
  if (btnModeNumbers) btnModeNumbers.addEventListener('click', () => setGrafiaMode('numbers', true));

  const barEl = document.getElementById('grafia-letters-bar');
  const btnScrollPrev = document.getElementById('btn-grafia-scroll-prev');
  const btnScrollNext = document.getElementById('btn-grafia-scroll-next');
  if (btnScrollPrev && barEl) {
    btnScrollPrev.addEventListener('click', () => barEl.scrollBy({ left: -280, behavior: 'smooth' }));
  }
  if (btnScrollNext && barEl) {
    btnScrollNext.addEventListener('click', () => barEl.scrollBy({ left: 280, behavior: 'smooth' }));
  }

  const btnDemo = document.getElementById('btn-grafia-demo');
  const btnSpeak = document.getElementById('btn-grafia-speak');
  const btnReset = document.getElementById('btn-grafia-reset');
  const btnPrev = document.getElementById('btn-grafia-prev');
  const btnNext = document.getElementById('btn-grafia-next');

  if (btnDemo) btnDemo.addEventListener('click', startGrafiaDemo);
  if (btnSpeak) {
    btnSpeak.addEventListener('click', () => {
      playSfxTone(659.25, 0, 0.16);
      speakCurrentGrafiaLetter();
    });
  }
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      playSfxTone(523.25, 0, 0.15);
      selectGrafiaLetter(grafiaCurrentIdx, false);
    });
  }
  if (btnPrev) btnPrev.addEventListener('click', () => selectGrafiaLetter(grafiaCurrentIdx - 1, true));
  if (btnNext) btnNext.addEventListener('click', () => selectGrafiaLetter(grafiaCurrentIdx + 1, true));

  // Animazione leggera della stellina guida solo quando #panel-grafia è visibile
  const pulseTick = () => {
    const panel = document.getElementById('panel-grafia');
    if (panel && panel.classList.contains('is-visible') && !grafiaDemoActive) {
      drawGrafiaScene();
    }
    grafiaPulseRaf = requestAnimationFrame(pulseTick);
  };
  if (!grafiaPulseRaf) {
    grafiaPulseRaf = requestAnimationFrame(pulseTick);
  }
}

/* ==========================================================================
   ATTIVITÀ 13: Pulsantiera Sonora DJ — 32 Suoni Cliccabili + 5 Beat Musicali
   Motore WebAudio 16-step (Hip-Hop, Rap Trap, Funky Disco, Reggaeton, Electro)
   ========================================================================== */

const SOUNDBOARD_BEATS = [
  {
    id: 'hiphop',
    emoji: '🎤',
    name: 'Hip-Hop',
    subtitle: 'Boom Bap',
    bpm: 92,
    kick:  [1,0,0,0, 0,0,0,1, 0,0,1,0, 0,0,0,0],
    snare: [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
    hat:   [1,0,1,0, 1,0,1,1, 1,0,1,0, 1,0,1,0],
    bass:  [110,0,0,0, 0,0,130.8,0, 98,0,0,0, 0,0,146.8,0],
    synth: [0,0,440,0, 0,0,0,0, 0,0,392,0, 0,0,0,0]
  },
  {
    id: 'rap',
    emoji: '🔥',
    name: 'Rap Trap',
    subtitle: '808 Groove',
    bpm: 128,
    kick:  [1,0,0,0, 0,0,1,0, 0,0,1,0, 0,0,0,1],
    snare: [0,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0],
    hat:   [1,1,1,1, 1,0,1,1, 1,1,1,1, 1,1,1,0],
    bass:  [65.4,0,0,0, 0,0,65.4,0, 77.8,0,0,0, 0,0,73.4,0],
    synth: [261.6,0,0,311.1, 0,0,392,0, 0,0,311.1,0, 293.7,0,0,0]
  },
  {
    id: 'funky',
    emoji: '🕺',
    name: 'Funky Disco',
    subtitle: 'Dance',
    bpm: 116,
    kick:  [1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,0,0],
    snare: [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,1],
    hat:   [0,0,1,0, 0,0,1,0, 0,0,1,0, 0,0,1,1],
    bass:  [130.8,0,130.8,0, 146.8,0,164.8,0, 130.8,0,196,0, 164.8,0,146.8,0],
    synth: [0,0,523.3,0, 0,0,659.3,0, 0,0,587.3,0, 0,0,784,0]
  },
  {
    id: 'reggaeton',
    emoji: '🌴',
    name: 'Reggaeton',
    subtitle: 'Festa',
    bpm: 98,
    kick:  [1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,0,0],
    snare: [0,0,0,1, 0,0,1,0, 0,0,0,1, 0,0,1,0],
    hat:   [1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,0],
    bass:  [98,0,0,98, 0,0,130.8,0, 110,0,0,110, 0,0,146.8,0],
    synth: [392,0,0,493.9, 0,0,587.3,0, 440,0,0,523.3, 0,0,587.3,0]
  },
  {
    id: 'electro',
    emoji: '⚡',
    name: 'Electro Pop',
    subtitle: 'DJ Party',
    bpm: 122,
    kick:  [1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,1,0],
    snare: [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
    hat:   [1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1],
    bass:  [146.8,0,146.8,0, 174.6,0,174.6,0, 196,0,196,0, 164.8,0,130.8,0],
    synth: [587.3,0,659.3,0, 784,0,659.3,0, 880,0,784,0, 659.3,0,587.3,0]
  }
];

const SOUNDBOARD_PADS = [
  // Fila 1: Batteria & DJ (8)
  { id: 'kick',     emoji: '🥁', label: 'Grancassa',   bg: '#EF4444', shadow: '#B91C1C' },
  { id: 'snare',    emoji: '🪘', label: 'Rullante',    bg: '#F97316', shadow: '#C2410C' },
  { id: 'clap',     emoji: '👏', label: 'Applauso',    bg: '#F59E0B', shadow: '#B45309' },
  { id: 'hihat',    emoji: '🎩', label: 'Hi-Hat',      bg: '#EAB308', shadow: '#A16207' },
  { id: 'crash',    emoji: '💥', label: 'Piatto',      bg: '#EC4899', shadow: '#BE185D' },
  { id: 'scratch',  emoji: '💿', label: 'Scratch DJ',  bg: '#8B5CF6', shadow: '#6D28D9' },
  { id: 'airhorn',  emoji: '📯', label: 'Airhorn DJ',  bg: '#E11D48', shadow: '#9F1239' },
  { id: 'subbass',  emoji: '🔊', label: 'Sub Bass',    bg: '#4F46E5', shadow: '#3730A3' },

  // Fila 2: Melodie & Strumenti (8)
  { id: 'note_c',   emoji: '🎹', label: 'Do',          bg: '#3B82F6', shadow: '#1D4ED8' },
  { id: 'note_d',   emoji: '🎹', label: 'Re',          bg: '#0EA5E9', shadow: '#0369A1' },
  { id: 'note_e',   emoji: '🎹', label: 'Mi',          bg: '#06B6D4', shadow: '#0E7490' },
  { id: 'note_g',   emoji: '🎹', label: 'Sol',         bg: '#14B8A6', shadow: '#0F766E' },
  { id: 'note_a',   emoji: '🎹', label: 'La',          bg: '#10B981', shadow: '#047857' },
  { id: 'note_c2',  emoji: '🎹', label: 'Do Alto',     bg: '#22C55E', shadow: '#15803D' },
  { id: 'guitar',   emoji: '🎸', label: 'Chitarra',    bg: '#84CC16', shadow: '#4D7C0F' },
  { id: 'trumpet',  emoji: '🎺', label: 'Tromba',      bg: '#D97706', shadow: '#92400E' },

  // Fila 3: Effetti Buffi & Cartoon (8)
  { id: 'boing',    emoji: '🦘', label: 'Boing!',      bg: '#A855F7', shadow: '#7E22CE' },
  { id: 'rocket',   emoji: '🚀', label: 'Razzo',       bg: '#6366F1', shadow: '#4338CA' },
  { id: 'laser',    emoji: '🛸', label: 'Laser',       bg: '#0284C7', shadow: '#075985' },
  { id: 'bubble',   emoji: '🫧', label: 'Bolla Pop',   bg: '#0891B2', shadow: '#155E75' },
  { id: 'bell',     emoji: '🔔', label: 'Campanello',  bg: '#F59E0B', shadow: '#B45309' },
  { id: 'honk',     emoji: '🚗', label: 'Clacson',     bg: '#EA580C', shadow: '#9A3412' },
  { id: 'magic',    emoji: '🪄', label: 'Magia',       bg: '#C026D3', shadow: '#86198F' },
  { id: 'party',    emoji: '🎉', label: 'Festa!',      bg: '#DB2777', shadow: '#9D174D' },

  // Fila 4: Animali & Suoni Simpatici (8)
  { id: 'dog',      emoji: '🐶', label: 'Bau!',        bg: '#D97706', shadow: '#92400E' },
  { id: 'cat',      emoji: '🐱', label: 'Miao!',       bg: '#EC4899', shadow: '#9D174D' },
  { id: 'frog',     emoji: '🐸', label: 'Cra-Cra!',    bg: '#16A34A', shadow: '#166534' },
  { id: 'duck',     emoji: '🦆', label: 'Qua-Qua!',    bg: '#CA8A04', shadow: '#854D0E' },
  { id: 'cow',      emoji: '🐄', label: 'Muuu!',       bg: '#475569', shadow: '#1E293B' },
  { id: 'lion',     emoji: '🦁', label: 'Roar!',       bg: '#B45309', shadow: '#78350F' },
  { id: 'robot',    emoji: '🤖', label: 'Robot',       bg: '#2563EB', shadow: '#1E40AF' },
  { id: 'powerup',  emoji: '⭐', label: 'Super!',      bg: '#7C3AED', shadow: '#5B21B6' }
];

let sbActiveBeatId = null;
let sbStepTimer = null;
let sbCurrentStep = 0;
let sbNoiseBuffer = null;

function getSbNoiseBuffer(ctx) {
  if (sbNoiseBuffer && sbNoiseBuffer.sampleRate === ctx.sampleRate) return sbNoiseBuffer;
  const len = Math.floor(ctx.sampleRate * 0.4);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  sbNoiseBuffer = buf;
  return buf;
}

function sbPlayKick(ctx, t, vol = 0.65, pitch = 150) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(pitch, t);
  osc.frequency.exponentialRampToValueAtTime(42, t + 0.14);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.25);
}

function sbPlaySnare(ctx, t, vol = 0.42) {
  const src = ctx.createBufferSource();
  src.buffer = getSbNoiseBuffer(ctx);
  const flt = ctx.createBiquadFilter();
  flt.type = 'highpass';
  flt.frequency.value = 1100;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
  src.connect(flt).connect(gain).connect(ctx.destination);
  src.start(t);
  src.stop(t + 0.17);

  const osc = ctx.createOscillator();
  const og = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(190, t);
  osc.frequency.exponentialRampToValueAtTime(95, t + 0.08);
  og.gain.setValueAtTime(vol * 0.6, t);
  og.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
  osc.connect(og).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.11);
}

function sbPlayHiHat(ctx, t, vol = 0.22, dur = 0.06) {
  const src = ctx.createBufferSource();
  src.buffer = getSbNoiseBuffer(ctx);
  const flt = ctx.createBiquadFilter();
  flt.type = 'highpass';
  flt.frequency.value = 6500;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(flt).connect(gain).connect(ctx.destination);
  src.start(t);
  src.stop(t + dur + 0.01);
}

function sbPlayBassNote(ctx, t, freq, dur = 0.22, vol = 0.26) {
  const osc = ctx.createOscillator();
  const flt = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, t);
  flt.type = 'lowpass';
  flt.frequency.value = 420;
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(flt).connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function sbPlaySynthNote(ctx, t, freq, dur = 0.16, vol = 0.14, type = 'sine') {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function playSoundboardPadSound(padId) {
  if (!sfxEnabled) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;
  const t = ctx.currentTime;

  switch (padId) {
    case 'kick':
      sbPlayKick(ctx, t, 0.8, 160);
      break;
    case 'snare':
      sbPlaySnare(ctx, t, 0.55);
      break;
    case 'clap':
      [0, 0.018, 0.036].forEach((off) => sbPlaySnare(ctx, t + off, 0.34));
      break;
    case 'hihat':
      sbPlayHiHat(ctx, t, 0.35, 0.07);
      break;
    case 'crash':
      sbPlayHiHat(ctx, t, 0.45, 0.38);
      break;
    case 'scratch': {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, t);
      osc.frequency.exponentialRampToValueAtTime(760, t + 0.08);
      osc.frequency.exponentialRampToValueAtTime(180, t + 0.18);
      osc.frequency.exponentialRampToValueAtTime(520, t + 0.26);
      gain.gain.setValueAtTime(0.24, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.3);
      break;
    }
    case 'airhorn':
      [392, 493.88, 587.33].forEach((f) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f * 0.94, t);
        osc.frequency.linearRampToValueAtTime(f, t + 0.05);
        g.gain.setValueAtTime(0.14, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
        osc.connect(g).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.44);
      });
      break;
    case 'subbass':
      sbPlayKick(ctx, t, 0.8, 95);
      sbPlayBassNote(ctx, t, 55, 0.45, 0.5);
      break;
    case 'note_c':  sbPlaySynthNote(ctx, t, 523.25, 0.36, 0.34, 'triangle'); break;
    case 'note_d':  sbPlaySynthNote(ctx, t, 587.33, 0.36, 0.34, 'triangle'); break;
    case 'note_e':  sbPlaySynthNote(ctx, t, 659.25, 0.36, 0.34, 'triangle'); break;
    case 'note_g':  sbPlaySynthNote(ctx, t, 783.99, 0.36, 0.34, 'triangle'); break;
    case 'note_a':  sbPlaySynthNote(ctx, t, 880.00, 0.36, 0.34, 'triangle'); break;
    case 'note_c2': sbPlaySynthNote(ctx, t, 1046.5, 0.38, 0.34, 'triangle'); break;
    case 'guitar':
      [261.63, 329.63, 392.0, 523.25].forEach((f, i) => sbPlaySynthNote(ctx, t + i * 0.02, f, 0.32, 0.14, 'sawtooth'));
      break;
    case 'trumpet':
      [523.25, 659.25, 783.99].forEach((f, i) => sbPlaySynthNote(ctx, t + i * 0.07, f, 0.22, 0.18, 'sawtooth'));
      break;
    case 'boing': {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(160, t);
      osc.frequency.exponentialRampToValueAtTime(640, t + 0.12);
      osc.frequency.exponentialRampToValueAtTime(260, t + 0.24);
      osc.frequency.exponentialRampToValueAtTime(480, t + 0.34);
      g.gain.setValueAtTime(0.36, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.42);
      break;
    }
    case 'rocket': {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(180, t);
      osc.frequency.exponentialRampToValueAtTime(1400, t + 0.42);
      g.gain.setValueAtTime(0.32, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.46);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.48);
      break;
    }
    case 'laser': {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1280, t);
      osc.frequency.exponentialRampToValueAtTime(180, t + 0.18);
      g.gain.setValueAtTime(0.24, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.22);
      break;
    }
    case 'bubble': {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, t);
      osc.frequency.exponentialRampToValueAtTime(980, t + 0.1);
      g.gain.setValueAtTime(0.35, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.14);
      break;
    }
    case 'bell':
      sbPlaySynthNote(ctx, t, 880, 0.35, 0.3, 'sine');
      sbPlaySynthNote(ctx, t + 0.14, 659.25, 0.45, 0.28, 'sine');
      break;
    case 'honk':
      [330, 415.3].forEach((f) => {
        sbPlaySynthNote(ctx, t, f, 0.14, 0.2, 'sawtooth');
        sbPlaySynthNote(ctx, t + 0.18, f, 0.18, 0.2, 'sawtooth');
      });
      break;
    case 'magic':
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => sbPlaySynthNote(ctx, t + i * 0.055, f, 0.25, 0.22, 'sine'));
      break;
    case 'party':
      sbPlaySnare(ctx, t, 0.36);
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => sbPlaySynthNote(ctx, t + 0.05 + i * 0.06, f, 0.22, 0.22, 'triangle'));
      break;
    case 'dog': {
      [0, 0.18].forEach((off) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(290, t + off);
        osc.frequency.exponentialRampToValueAtTime(140, t + off + 0.11);
        g.gain.setValueAtTime(0.24, t + off);
        g.gain.exponentialRampToValueAtTime(0.001, t + off + 0.13);
        osc.connect(g).connect(ctx.destination);
        osc.start(t + off);
        osc.stop(t + off + 0.14);
      });
      break;
    }
    case 'cat': {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, t);
      osc.frequency.exponentialRampToValueAtTime(860, t + 0.14);
      osc.frequency.exponentialRampToValueAtTime(460, t + 0.36);
      g.gain.setValueAtTime(0.28, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.4);
      break;
    }
    case 'frog':
      [0, 0.17].forEach((off) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(140, t + off);
        osc.frequency.exponentialRampToValueAtTime(340, t + off + 0.09);
        g.gain.setValueAtTime(0.18, t + off);
        g.gain.exponentialRampToValueAtTime(0.001, t + off + 0.12);
        osc.connect(g).connect(ctx.destination);
        osc.start(t + off);
        osc.stop(t + off + 0.13);
      });
      break;
    case 'duck':
      [0, 0.18].forEach((off) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(420, t + off);
        osc.frequency.exponentialRampToValueAtTime(310, t + off + 0.1);
        g.gain.setValueAtTime(0.22, t + off);
        g.gain.exponentialRampToValueAtTime(0.001, t + off + 0.12);
        osc.connect(g).connect(ctx.destination);
        osc.start(t + off);
        osc.stop(t + off + 0.13);
      });
      break;
    case 'cow': {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(155, t);
      osc.frequency.linearRampToValueAtTime(125, t + 0.45);
      g.gain.setValueAtTime(0.22, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.48);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.5);
      break;
    }
    case 'lion': {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(210, t);
      osc.frequency.exponentialRampToValueAtTime(85, t + 0.42);
      g.gain.setValueAtTime(0.28, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.48);
      break;
    }
    case 'robot':
      [440, 620, 360, 740].forEach((f, i) => sbPlaySynthNote(ctx, t + i * 0.06, f, 0.055, 0.2, 'square'));
      break;
    case 'powerup':
      [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => sbPlaySynthNote(ctx, t + i * 0.05, f, 0.16, 0.2, 'square'));
      break;
    default:
      sbPlaySynthNote(ctx, t, 587.33, 0.22, 0.25, 'triangle');
  }
}

const SB_LOOP_STEPS = 16;
const SB_DEFAULT_LOOP_BPM = 104;

const sbLoops = [
  { id: 0, name: 'Loop 1', emoji: '🔴', color: '#EF4444', glow: 'rgba(239, 68, 68, 0.45)', steps: Array.from({ length: SB_LOOP_STEPS }, () => []), enabled: false },
  { id: 1, name: 'Loop 2', emoji: '🟠', color: '#F97316', glow: 'rgba(249, 115, 22, 0.45)', steps: Array.from({ length: SB_LOOP_STEPS }, () => []), enabled: false },
  { id: 2, name: 'Loop 3', emoji: '🟢', color: '#22C55E', glow: 'rgba(34, 197, 94, 0.45)',  steps: Array.from({ length: SB_LOOP_STEPS }, () => []), enabled: false },
  { id: 3, name: 'Loop 4', emoji: '🔵', color: '#38BDF8', glow: 'rgba(56, 189, 248, 0.45)', steps: Array.from({ length: SB_LOOP_STEPS }, () => []), enabled: false },
  { id: 4, name: 'Loop 5', emoji: '🟣', color: '#A855F7', glow: 'rgba(168, 85, 247, 0.45)', steps: Array.from({ length: SB_LOOP_STEPS }, () => []), enabled: false }
];

let sbLoopsPlaying = false;
let sbRecordingLoopIndex = null;
let sbRecStepsRemaining = 0;
let sbLastExecutedStep = 0;
let sbClockBpm = SB_DEFAULT_LOOP_BPM;

function getSoundboardLoopHitCount(loop) {
  return loop.steps.reduce((acc, arr) => acc + arr.length, 0);
}

function anySoundboardLoopEnabledWithData() {
  return sbLoops.some((l) => l.enabled && getSoundboardLoopHitCount(l) > 0);
}

function anySoundboardLoopHasData() {
  return sbLoops.some((l) => getSoundboardLoopHitCount(l) > 0);
}

function getSoundboardActiveBpm() {
  const beat = SOUNDBOARD_BEATS.find((b) => b.id === sbActiveBeatId);
  return beat ? beat.bpm : SB_DEFAULT_LOOP_BPM;
}

function updateSoundboardBeatUI() {
  document.querySelectorAll('.sb-beat-btn').forEach((btn) => {
    const isPlaying = btn.dataset.beatId === sbActiveBeatId;
    btn.classList.toggle('is-playing', isPlaying);
    btn.setAttribute('aria-pressed', isPlaying ? 'true' : 'false');
  });

  const statusEl = document.getElementById('soundboard-now-playing');
  if (statusEl) {
    const beat = SOUNDBOARD_BEATS.find((b) => b.id === sbActiveBeatId);
    if (beat) {
      statusEl.textContent = `🎶 In onda: ${beat.emoji} ${beat.name} (${beat.bpm} BPM)`;
    } else if (sbRecordingLoopIndex !== null) {
      const recLoop = sbLoops[sbRecordingLoopIndex];
      statusEl.textContent = `🔴 Registrazione ${recLoop.emoji} ${recLoop.name} (${SB_DEFAULT_LOOP_BPM} BPM)`;
    } else if (sbLoopsPlaying && anySoundboardLoopEnabledWithData()) {
      statusEl.textContent = `🔁 Loop DJ attivi (${SB_DEFAULT_LOOP_BPM} BPM)`;
    } else {
      statusEl.textContent = '🎧 Scegli un Beat o registra i tuoi 5 Loop!';
    }
  }

  if (!sbStepTimer) {
    document.querySelectorAll('#soundboard-beat-leds .sb-led').forEach((led) => led.classList.remove('is-lit'));
    document.querySelectorAll('.sb-loop-dot.is-playhead').forEach((dot) => dot.classList.remove('is-playhead'));
  }
}

function updateSoundboardLoopsUI() {
  const statusEl = document.getElementById('soundboard-looper-status');
  const toggleBtn = document.getElementById('btn-sb-loops-toggle');
  const activeCount = sbLoops.filter((l) => l.enabled && getSoundboardLoopHitCount(l) > 0).length;

  if (statusEl) {
    if (sbRecordingLoopIndex !== null) {
      const recLoop = sbLoops[sbRecordingLoopIndex];
      statusEl.classList.add('is-recording');
      statusEl.innerHTML = `🔴 <strong>REC ${recLoop.name}</strong> — Tocca i 32 pulsanti a tempo! (${sbRecStepsRemaining} step)`;
    } else {
      statusEl.classList.remove('is-recording');
      if (sbLoopsPlaying && activeCount > 0) {
        statusEl.innerHTML = `🔁 <strong>${activeCount} Loop incastrati a tempo!</strong> Premi REC su un altro slot per aggiungere livelli!`;
      } else if (anySoundboardLoopHasData()) {
        statusEl.innerHTML = `🔁 <strong>Loop pronti!</strong> Premi <strong>Play Loop</strong> o attiva/disattiva ogni traccia.`;
      } else {
        statusEl.innerHTML = `🔁 <strong>5 Loop DJ</strong> — Premi <strong>REC</strong> su un loop e tocca i pulsanti per incastrarli a tempo!`;
      }
    }
  }

  if (toggleBtn) {
    const isRunning = sbLoopsPlaying && (activeCount > 0 || sbRecordingLoopIndex !== null);
    toggleBtn.innerHTML = isRunning
      ? '<span aria-hidden="true">⏹️</span><span>Stop Loop</span>'
      : '<span aria-hidden="true">▶️</span><span>Play Loop</span>';
    toggleBtn.classList.toggle('primary-orange', isRunning);
    toggleBtn.classList.toggle('primary-green', !isRunning);
  }

  sbLoops.forEach((loop, idx) => {
    const card = document.getElementById(`sb-loop-card-${idx}`);
    if (!card) return;
    const hitCount = getSoundboardLoopHitCount(loop);
    const isRec = sbRecordingLoopIndex === idx;
    const isActive = sbLoopsPlaying && loop.enabled && hitCount > 0;

    card.classList.toggle('is-recording', isRec);
    card.classList.toggle('is-has-data', hitCount > 0);
    card.classList.toggle('is-active', isActive);

    const countEl = card.querySelector('.sb-loop-count');
    if (countEl) {
      countEl.textContent = isRec ? 'REC...' : `${hitCount} 🎵`;
    }

    const recBtn = card.querySelector('.sb-loop-rec-btn');
    if (recBtn) {
      recBtn.classList.toggle('is-recording', isRec);
      recBtn.textContent = isRec ? '⏹️ Fine' : '● REC';
      recBtn.setAttribute('aria-pressed', isRec ? 'true' : 'false');
    }

    const playBtn = card.querySelector('.sb-loop-play-btn');
    if (playBtn) {
      playBtn.disabled = hitCount === 0 && !isRec;
      playBtn.classList.toggle('is-on', loop.enabled && hitCount > 0);
      playBtn.textContent = loop.enabled && hitCount > 0 ? '🔊 ON' : '🔇 OFF';
      playBtn.setAttribute('aria-pressed', loop.enabled && hitCount > 0 ? 'true' : 'false');
    }

    card.querySelectorAll('.sb-loop-dot').forEach((dot, sIdx) => {
      dot.classList.toggle('is-filled', loop.steps[sIdx].length > 0);
    });
  });
}

function finishSoundboardLoopRecord() {
  if (sbRecordingLoopIndex === null) return;
  const loop = sbLoops[sbRecordingLoopIndex];
  sbRecordingLoopIndex = null;
  sbRecStepsRemaining = 0;

  if (loop && getSoundboardLoopHitCount(loop) > 0) {
    loop.enabled = true;
    sbLoopsPlaying = true;
  }
  syncSoundboardMasterClock();
  updateSoundboardLoopsUI();
  updateSoundboardBeatUI();
}

function runSoundboardMasterTick() {
  const ctx = ensureAudioContext();
  if (!ctx) return;

  const step = sbCurrentStep % SB_LOOP_STEPS;
  sbLastExecutedStep = step;
  const now = ctx.currentTime;
  const stepMs = Math.round((60 / sbClockBpm / 4) * 1000);

  // 1) Aggiorna i 4 LED a tempo sui 4 quarti + playhead nei 5 loop
  if (step % 4 === 0) {
    const q = Math.floor(step / 4);
    document.querySelectorAll('#soundboard-beat-leds .sb-led').forEach((led) => {
      led.classList.toggle('is-lit', Number(led.dataset.led) === q);
    });
  }
  document.querySelectorAll('.sb-loop-dot').forEach((dot) => {
    dot.classList.toggle('is-playhead', Number(dot.dataset.step) === step);
  });

  // 2) Riproduci il Beat attivo (se selezionato)
  if (sbActiveBeatId && sfxEnabled) {
    const beat = SOUNDBOARD_BEATS.find((b) => b.id === sbActiveBeatId);
    if (beat) {
      if (beat.kick[step]) sbPlayKick(ctx, now, 0.56, beat.id === 'rap' ? 115 : 150);
      if (beat.snare[step]) sbPlaySnare(ctx, now, 0.36);
      if (beat.hat[step]) sbPlayHiHat(ctx, now, 0.16, 0.045);
      if (beat.bass[step]) sbPlayBassNote(ctx, now, beat.bass[step], (stepMs * 2) / 1000, 0.24);
      if (beat.synth[step]) sbPlaySynthNote(ctx, now, beat.synth[step], (stepMs * 1.6) / 1000, 0.11, 'triangle');
    }
  } else if (sbRecordingLoopIndex !== null && !sbActiveBeatId && sfxEnabled && step % 4 === 0) {
    // Leggero metronomo hi-hat per tenere il tempo durante la registrazione senza beat
    sbPlayHiHat(ctx, now, step === 0 ? 0.18 : 0.1, 0.035);
  }

  // 3) Riproduci tutti i Loop attivi sincronizzati sullo stesso step!
  if (sbLoopsPlaying) {
    sbLoops.forEach((loop, idx) => {
      if (!loop.enabled || idx === sbRecordingLoopIndex) return;
      const padsAtStep = loop.steps[step];
      if (!padsAtStep || !padsAtStep.length) return;
      padsAtStep.forEach((padId) => {
        playSoundboardPadSound(padId);
        const padBtn = document.getElementById(`sb-pad-${padId}`);
        if (padBtn) {
          padBtn.classList.add('is-loop-hit');
          setTimeout(() => padBtn.classList.remove('is-loop-hit'), 130);
        }
      });
    });
  }

  // 4) Avanzamento registrazione di 1 giro completo (16 step)
  if (sbRecordingLoopIndex !== null) {
    sbRecStepsRemaining -= 1;
    if (sbRecStepsRemaining <= 0) {
      finishSoundboardLoopRecord();
    } else {
      const statusEl = document.getElementById('soundboard-looper-status');
      const recLoop = sbLoops[sbRecordingLoopIndex];
      if (statusEl && recLoop) {
        statusEl.innerHTML = `🔴 <strong>REC ${recLoop.name}</strong> — Tocca i 32 pulsanti a tempo! (${sbRecStepsRemaining} step)`;
      }
    }
  }

  sbCurrentStep += 1;
}

function syncSoundboardMasterClock() {
  const shouldRun = Boolean(
    sbActiveBeatId ||
    sbRecordingLoopIndex !== null ||
    (sbLoopsPlaying && anySoundboardLoopEnabledWithData())
  );

  if (!shouldRun) {
    if (sbStepTimer) {
      clearInterval(sbStepTimer);
      sbStepTimer = null;
    }
    sbCurrentStep = 0;
    sbLastExecutedStep = 0;
    updateSoundboardBeatUI();
    updateSoundboardLoopsUI();
    return;
  }

  const targetBpm = getSoundboardActiveBpm();
  const targetStepMs = Math.round((60 / targetBpm / 4) * 1000);

  if (!sbStepTimer) {
    sbClockBpm = targetBpm;
    sbCurrentStep = 0;
    runSoundboardMasterTick();
    sbStepTimer = setInterval(runSoundboardMasterTick, targetStepMs);
  } else if (sbClockBpm !== targetBpm) {
    // Cambia tempo al volo mantenendo la stessa fase tra beat e loop!
    clearInterval(sbStepTimer);
    sbClockBpm = targetBpm;
    sbStepTimer = setInterval(runSoundboardMasterTick, targetStepMs);
  }

  updateSoundboardBeatUI();
  updateSoundboardLoopsUI();
}

function stopSoundboardBeat(stopLoopsToo = false) {
  sbActiveBeatId = null;
  if (stopLoopsToo) {
    sbLoopsPlaying = false;
    sbRecordingLoopIndex = null;
    sbRecStepsRemaining = 0;
  }
  syncSoundboardMasterClock();
}

function startSoundboardBeat(beatId) {
  const beat = SOUNDBOARD_BEATS.find((b) => b.id === beatId);
  if (!beat) return;

  // Toggle: se tocchi lo stesso beat già attivo, lo ferma!
  if (sbActiveBeatId === beat.id) {
    stopSoundboardBeat(false);
    return;
  }

  if (typeof pauseKidsSongPlayback === 'function') {
    pauseKidsSongPlayback();
  }

  const ctx = ensureAudioContext();
  if (!ctx) return;

  sbActiveBeatId = beat.id;
  syncSoundboardMasterClock();
}

function toggleSoundboardLoopRecord(loopIdx) {
  const loop = sbLoops[loopIdx];
  if (!loop) return;

  if (sbRecordingLoopIndex === loopIdx) {
    finishSoundboardLoopRecord();
    return;
  }

  if (typeof pauseKidsSongPlayback === 'function') {
    pauseKidsSongPlayback();
  }
  ensureAudioContext();

  // Se si stava registrando un altro loop, finalizzalo prima
  if (sbRecordingLoopIndex !== null) {
    finishSoundboardLoopRecord();
  }

  sbRecordingLoopIndex = loopIdx;
  sbRecStepsRemaining = SB_LOOP_STEPS;
  sbLoopsPlaying = true;
  syncSoundboardMasterClock();
  updateSoundboardLoopsUI();
}

function toggleSoundboardLoopEnable(loopIdx) {
  const loop = sbLoops[loopIdx];
  if (!loop || getSoundboardLoopHitCount(loop) === 0) return;
  ensureAudioContext();
  loop.enabled = !loop.enabled;
  if (loop.enabled) {
    sbLoopsPlaying = true;
  } else if (!anySoundboardLoopEnabledWithData() && sbRecordingLoopIndex === null) {
    sbLoopsPlaying = false;
  }
  syncSoundboardMasterClock();
  updateSoundboardLoopsUI();
}

function clearSoundboardLoop(loopIdx) {
  const loop = sbLoops[loopIdx];
  if (!loop) return;
  loop.steps = Array.from({ length: SB_LOOP_STEPS }, () => []);
  loop.enabled = false;
  if (sbRecordingLoopIndex === loopIdx) {
    sbRecordingLoopIndex = null;
    sbRecStepsRemaining = 0;
  }
  if (!anySoundboardLoopEnabledWithData() && sbRecordingLoopIndex === null) {
    sbLoopsPlaying = false;
  }
  syncSoundboardMasterClock();
  updateSoundboardLoopsUI();
}

function recordPadHitIntoActiveLoop(padId) {
  if (sbRecordingLoopIndex === null) return;
  const loop = sbLoops[sbRecordingLoopIndex];
  if (!loop) return;
  const step = sbLastExecutedStep % SB_LOOP_STEPS;
  if (!loop.steps[step].includes(padId)) {
    loop.steps[step].push(padId);
  }
  updateSoundboardLoopsUI();
}

function renderSoundboardLoopSlots() {
  const grid = document.getElementById('soundboard-loops-grid');
  if (!grid) return;
  grid.innerHTML = '';

  sbLoops.forEach((loop, idx) => {
    const card = document.createElement('div');
    card.className = 'sb-loop-card';
    card.id = `sb-loop-card-${idx}`;
    card.style.setProperty('--loop-color', loop.color);
    card.style.setProperty('--loop-glow', loop.glow);

    const dotsHtml = Array.from({ length: SB_LOOP_STEPS }, (_, s) =>
      `<span class="sb-loop-dot" data-step="${s}"></span>`
    ).join('');

    card.innerHTML = `
      <div class="sb-loop-head">
        <span class="sb-loop-title">${loop.emoji} ${loop.name}</span>
        <span class="sb-loop-count">0 🎵</span>
      </div>
      <div class="sb-loop-steps" aria-hidden="true">${dotsHtml}</div>
      <div class="sb-loop-actions">
        <button type="button" class="sb-loop-mini-btn sb-loop-rec-btn" id="btn-sb-loop-rec-${idx}" aria-pressed="false">● REC</button>
        <button type="button" class="sb-loop-mini-btn sb-loop-play-btn" id="btn-sb-loop-play-${idx}" aria-pressed="false" disabled>🔇 OFF</button>
        <button type="button" class="sb-loop-mini-btn sb-loop-clear-btn" id="btn-sb-loop-clear-${idx}" title="Svuota ${loop.name}" aria-label="Svuota ${loop.name}">🗑️</button>
      </div>
    `;

    card.querySelector(`#btn-sb-loop-rec-${idx}`).addEventListener('click', () => toggleSoundboardLoopRecord(idx));
    card.querySelector(`#btn-sb-loop-play-${idx}`).addEventListener('click', () => toggleSoundboardLoopEnable(idx));
    card.querySelector(`#btn-sb-loop-clear-${idx}`).addEventListener('click', () => clearSoundboardLoop(idx));

    grid.appendChild(card);
  });

  updateSoundboardLoopsUI();
}

function initSoundboardGame() {
  const beatsWrap = document.getElementById('soundboard-beats-pills');
  const padsWrap = document.getElementById('soundboard-pads-grid');
  if (!beatsWrap || !padsWrap) return;

  beatsWrap.innerHTML = '';
  SOUNDBOARD_BEATS.forEach((beat) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sb-beat-btn';
    btn.id = `sb-beat-${beat.id}`;
    btn.dataset.beatId = beat.id;
    btn.setAttribute('aria-pressed', 'false');
    btn.innerHTML = `
      <span>${beat.emoji} ${beat.name}</span>
      <span class="sb-beat-bpm">${beat.subtitle} • ${beat.bpm} BPM</span>
    `;
    btn.addEventListener('click', () => startSoundboardBeat(beat.id));
    beatsWrap.appendChild(btn);
  });

  renderSoundboardLoopSlots();

  padsWrap.innerHTML = '';
  SOUNDBOARD_PADS.forEach((pad) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sb-pad-btn';
    btn.id = `sb-pad-${pad.id}`;
    btn.dataset.padId = pad.id;
    btn.style.setProperty('--pad-bg', pad.bg);
    btn.style.setProperty('--pad-shadow', pad.shadow);
    btn.innerHTML = `
      <span class="sb-pad-emoji" aria-hidden="true">${pad.emoji}</span>
      <span class="sb-pad-label">${pad.label}</span>
    `;
    const firePad = (ev) => {
      playSoundboardPadSound(pad.id);
      recordPadHitIntoActiveLoop(pad.id);
      btn.classList.remove('is-hit');
      void btn.offsetWidth;
      btn.classList.add('is-hit');
      setTimeout(() => btn.classList.remove('is-hit'), 150);
      const rect = btn.getBoundingClientRect();
      spawnSparkle(
        (ev && ev.clientX) || rect.left + rect.width / 2,
        (ev && ev.clientY) || rect.top + rect.height / 2,
        pad.emoji
      );
    };
    btn.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      firePad(ev);
    });
    btn.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        firePad(null);
      }
    });
    padsWrap.appendChild(btn);
  });

  const stopBtn = document.getElementById('btn-sb-stop-beat');
  if (stopBtn) stopBtn.addEventListener('click', () => stopSoundboardBeat(false));

  const loopsToggleBtn = document.getElementById('btn-sb-loops-toggle');
  if (loopsToggleBtn) {
    loopsToggleBtn.addEventListener('click', () => {
      ensureAudioContext();
      if (sbRecordingLoopIndex !== null) {
        finishSoundboardLoopRecord();
        return;
      }
      if (sbLoopsPlaying && anySoundboardLoopEnabledWithData()) {
        sbLoopsPlaying = false;
      } else {
        if (!anySoundboardLoopHasData()) {
          toggleSoundboardLoopRecord(0);
          return;
        }
        if (!anySoundboardLoopEnabledWithData()) {
          sbLoops.forEach((l) => {
            if (getSoundboardLoopHitCount(l) > 0) l.enabled = true;
          });
        }
        sbLoopsPlaying = true;
      }
      syncSoundboardMasterClock();
      updateSoundboardLoopsUI();
    });
  }

  const loopsClearBtn = document.getElementById('btn-sb-loops-clear');
  if (loopsClearBtn) {
    loopsClearBtn.addEventListener('click', () => {
      sbLoops.forEach((l) => {
        l.steps = Array.from({ length: SB_LOOP_STEPS }, () => []);
        l.enabled = false;
      });
      sbRecordingLoopIndex = null;
      sbRecStepsRemaining = 0;
      sbLoopsPlaying = false;
      syncSoundboardMasterClock();
      updateSoundboardLoopsUI();
    });
  }
}

/* ==========================================================================
   BLOCCO ZOOM WEB (Pinch, Doppio Tocco, Ctrl+Rotella, Ctrl +/-)
   ========================================================================== */
function initAntiZoomGuard() {
  // Blocca pinch-to-zoom Safari iOS
  ['gesturestart', 'gesturechange', 'gestureend'].forEach((evtName) => {
    document.addEventListener(evtName, (e) => {
      e.preventDefault();
    }, { passive: false });
  });

  // Blocca pinch multi-touch su dispositivi mobili
  document.addEventListener('touchstart', (e) => {
    if (e.touches && e.touches.length > 1) {
      e.preventDefault();
    }
  }, { passive: false });

  document.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches.length > 1) {
      e.preventDefault();
    }
  }, { passive: false });

  // Blocca zoom da doppio tocco rapido su aree non interattive (mantiene reattivi tap rapidi su pulsanti/pad/canvas)
  let lastTouchEndAt = 0;
  document.addEventListener('touchend', (e) => {
    const now = Date.now();
    const target = e.target;
    const isInteractive = target && typeof target.closest === 'function' && target.closest('button, a, input, textarea, select, canvas, [role="button"]');
    if (!isInteractive && now - lastTouchEndAt <= 300) {
      e.preventDefault();
    }
    lastTouchEndAt = now;
  }, { passive: false });

  // Blocca zoom desktop Ctrl/Cmd + rotella del mouse
  window.addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
    }
  }, { passive: false });

  // Blocca zoom desktop da tastiera (Ctrl/Cmd + +, -, =, 0)
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && ['+', '-', '=', '_', '0', 'Add', 'Subtract'].includes(e.key)) {
      e.preventDefault();
    }
  });
}

/* ==========================================================================
   ATTIVITÀ 10B: Crea il Tuo Campione Sportivo (Calcio, Basket, Pallavolo)
   6 Squadre per sport • Bambino/Bambina configurabile • Testo Grande • PNG HD
   ========================================================================== */

const SPORT_AVATAR_TEAMS = {
  calcio: [
    { id: 'italia',     name: 'Italia',       emoji: '🇮🇹', p: '#1D4ED8', s: '#FFFFFF', accent: '#FACC15', shorts: '#FFFFFF', pattern: 'solid',    numColor: '#FFFFFF' },
    { id: 'nerazzurri', name: 'Nerazzurri',   emoji: '⚫',  p: '#1D4ED8', s: '#0F172A', accent: '#FACC15', shorts: '#0F172A', pattern: 'vstripes', numColor: '#FACC15' },
    { id: 'rossoneri',  name: 'Rossoneri',    emoji: '🔴',  p: '#DC2626', s: '#0F172A', accent: '#FFFFFF', shorts: '#0F172A', pattern: 'vstripes', numColor: '#FFFFFF' },
    { id: 'bianconeri', name: 'Bianconeri',   emoji: '⚪',  p: '#F8FAFC', s: '#0F172A', accent: '#FACC15', shorts: '#0F172A', pattern: 'vstripes', numColor: '#F59E0B' },
    { id: 'giallorossi',name: 'Giallorossi',  emoji: '🟡',  p: '#991B1B', s: '#FACC15', accent: '#FACC15', shorts: '#991B1B', pattern: 'sleeves',  numColor: '#FACC15' },
    { id: 'azzurri',    name: 'Azzurri Sud',  emoji: '🩵',  p: '#0EA5E9', s: '#FFFFFF', accent: '#FFFFFF', shorts: '#FFFFFF', pattern: 'solid',    numColor: '#FFFFFF' }
  ],
  basket: [
    { id: 'gialloviola',name: 'Gialloviola',  emoji: '🟣',  p: '#FACC15', s: '#7C3AED', accent: '#7C3AED', shorts: '#FACC15', pattern: 'hstripe',  numColor: '#7C3AED' },
    { id: 'tori',       name: 'Tori Rossi',   emoji: '🐂',  p: '#DC2626', s: '#0F172A', accent: '#FFFFFF', shorts: '#DC2626', pattern: 'solid',    numColor: '#FFFFFF' },
    { id: 'trifogli',   name: 'Trifogli',     emoji: '🍀',  p: '#16A34A', s: '#FFFFFF', accent: '#FACC15', shorts: '#16A34A', pattern: 'solid',    numColor: '#FFFFFF' },
    { id: 'guerrieri',  name: 'Guerrieri Blu',emoji: '⚡',  p: '#2563EB', s: '#FACC15', accent: '#FACC15', shorts: '#2563EB', pattern: 'hstripe',  numColor: '#FACC15' },
    { id: 'stelle',     name: 'Stelle Arancio',emoji: '🌟', p: '#EA580C', s: '#1D4ED8', accent: '#FFFFFF', shorts: '#1D4ED8', pattern: 'sash',     numColor: '#FFFFFF' },
    { id: 'italbasket', name: 'Italbasket',   emoji: '🇮🇹', p: '#0284C7', s: '#FFFFFF', accent: '#22C55E', shorts: '#0284C7', pattern: 'solid',    numColor: '#FFFFFF' }
  ],
  volley: [
    { id: 'italvolley', name: 'Italvolley',   emoji: '🇮🇹', p: '#1D4ED8', s: '#FFFFFF', accent: '#FACC15', shorts: '#1E3A8A', pattern: 'sash',     numColor: '#FFFFFF' },
    { id: 'pantere',    name: 'Pantere',      emoji: '🐆',  p: '#FACC15', s: '#1D4ED8', accent: '#1D4ED8', shorts: '#1D4ED8', pattern: 'sleeves',  numColor: '#1E3A8A' },
    { id: 'diavoli',    name: 'Fiamme Rosse', emoji: '🔥',  p: '#EF4444', s: '#FFFFFF', accent: '#FACC15', shorts: '#991B1B', pattern: 'sleeves',  numColor: '#FFFFFF' },
    { id: 'lupi',       name: 'Lupi Verdi',   emoji: '🐺',  p: '#16A34A', s: '#FFFFFF', accent: '#FDE047', shorts: '#14532D', pattern: 'hstripe',  numColor: '#FFFFFF' },
    { id: 'sirene',     name: 'Stelle Viola', emoji: '💜',  p: '#7C3AED', s: '#F472B6', accent: '#FFFFFF', shorts: '#4C1D95', pattern: 'sash',     numColor: '#FFFFFF' },
    { id: 'tigri',      name: 'Tigri Arancio',emoji: '🐯',  p: '#F97316', s: '#0F172A', accent: '#FFFFFF', shorts: '#0F172A', pattern: 'vstripes', numColor: '#FFFFFF' }
  ]
};

const sportAvatarState = {
  sport: 'calcio',
  teamIdx: 0,
  gender: 'boy',
  hairStyle: 'corti',
  hairColor: '#6B3E26',
  faceShape: 'rotondo',
  skinColor: '#FDE2C4',
  eyeStyle: 'dolci',
  eyeColor: '#451A03',
  mouthStyle: 'sorriso',
  customText: 'FORZA CAMPIONE!',
  jerseyNum: '10'
};

function escapeSvgText(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildSportAvatarSvg(st) {
  const teams = SPORT_AVATAR_TEAMS[st.sport] || SPORT_AVATAR_TEAMS.calcio;
  const team = teams[st.teamIdx] || teams[0];
  const isBasket = st.sport === 'basket';
  const ballEmoji = st.sport === 'basket' ? '🏀' : st.sport === 'volley' ? '🏐' : '⚽';

  // 1. Sfondo campo/palazzetto sportivo
  let bgSvg = '';
  if (st.sport === 'calcio') {
    bgSvg = `
      <defs>
        <linearGradient id="avBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#38BDF8"/>
          <stop offset="56%" stop-color="#BAE6FD"/>
          <stop offset="56%" stop-color="#22C55E"/>
          <stop offset="100%" stop-color="#15803D"/>
        </linearGradient>
      </defs>
      <rect width="450" height="550" fill="url(#avBg)"/>
      <circle cx="75" cy="95" r="24" fill="rgba(255,255,255,0.45)"/>
      <circle cx="375" cy="95" r="24" fill="rgba(255,255,255,0.45)"/>
      <line x1="0" y1="312" x2="450" y2="312" stroke="rgba(255,255,255,0.7)" stroke-width="4"/>
      <ellipse cx="225" cy="455" rx="140" ry="38" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="4"/>
    `;
  } else if (st.sport === 'basket') {
    bgSvg = `
      <defs>
        <linearGradient id="avBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1E1B4B"/>
          <stop offset="56%" stop-color="#4338CA"/>
          <stop offset="56%" stop-color="#F59E0B"/>
          <stop offset="100%" stop-color="#B45309"/>
        </linearGradient>
      </defs>
      <rect width="450" height="550" fill="url(#avBg)"/>
      <circle cx="225" cy="210" r="145" fill="rgba(253,224,71,0.14)"/>
      <line x1="0" y1="312" x2="450" y2="312" stroke="rgba(255,255,255,0.75)" stroke-width="4"/>
      <path d="M90 550 A140 120 0 0 1 360 550" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="4"/>
    `;
  } else {
    bgSvg = `
      <defs>
        <linearGradient id="avBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0284C7"/>
          <stop offset="56%" stop-color="#7DD3FC"/>
          <stop offset="56%" stop-color="#FB923C"/>
          <stop offset="100%" stop-color="#C2410C"/>
        </linearGradient>
      </defs>
      <rect width="450" height="550" fill="url(#avBg)"/>
      <rect x="0" y="250" width="450" height="62" fill="rgba(255,255,255,0.18)"/>
      <line x1="0" y1="250" x2="450" y2="250" stroke="#FFFFFF" stroke-width="5"/>
      <line x1="0" y1="280" x2="450" y2="280" stroke="rgba(255,255,255,0.45)" stroke-width="2"/>
      <line x1="0" y1="312" x2="450" y2="312" stroke="#FFFFFF" stroke-width="4"/>
    `;
  }

  // 2. Capelli posteriori (per capelli medi, lunghi, codini, ricci)
  let hairBack = '';
  if (st.hairStyle === 'medi') {
    hairBack = `<path d="M138 195 Q130 278 162 292 L288 292 Q320 278 312 195 Z" fill="${st.hairColor}" stroke="#2B2118" stroke-width="5"/>`;
  } else if (st.hairStyle === 'lunghi') {
    hairBack = `<path d="M132 190 Q118 318 152 346 L298 346 Q332 318 318 190 Z" fill="${st.hairColor}" stroke="#2B2118" stroke-width="5"/>`;
  } else if (st.hairStyle === 'codini') {
    hairBack = `
      <circle cx="122" cy="212" r="34" fill="${st.hairColor}" stroke="#2B2118" stroke-width="5"/>
      <circle cx="328" cy="212" r="34" fill="${st.hairColor}" stroke="#2B2118" stroke-width="5"/>
      <circle cx="145" cy="202" r="8" fill="${team.p}" stroke="#2B2118" stroke-width="3"/>
      <circle cx="305" cy="202" r="8" fill="${team.p}" stroke="#2B2118" stroke-width="3"/>
    `;
  } else if (st.hairStyle === 'ricci') {
    hairBack = `
      <circle cx="142" cy="182" r="28" fill="${st.hairColor}" stroke="#2B2118" stroke-width="5"/>
      <circle cx="308" cy="182" r="28" fill="${st.hairColor}" stroke="#2B2118" stroke-width="5"/>
      <circle cx="136" cy="226" r="26" fill="${st.hairColor}" stroke="#2B2118" stroke-width="5"/>
      <circle cx="314" cy="226" r="26" fill="${st.hairColor}" stroke="#2B2118" stroke-width="5"/>
    `;
  }

  // 3. Forma del viso
  let faceSvg = '';
  if (st.faceShape === 'ovale') {
    faceSvg = `<ellipse cx="225" cy="215" rx="68" ry="80" fill="${st.skinColor}" stroke="#2B2118" stroke-width="5"/>`;
  } else if (st.faceShape === 'cuore') {
    faceSvg = `<path d="M154 204 C154 150 296 150 296 204 C296 254 256 292 225 296 C194 292 154 254 154 204 Z" fill="${st.skinColor}" stroke="#2B2118" stroke-width="5"/>`;
  } else if (st.faceShape === 'squadrato') {
    faceSvg = `<rect x="155" y="142" width="140" height="148" rx="42" fill="${st.skinColor}" stroke="#2B2118" stroke-width="5"/>`;
  } else {
    faceSvg = `<circle cx="225" cy="216" r="74" fill="${st.skinColor}" stroke="#2B2118" stroke-width="5"/>`;
  }

  // 4. Capelli frontali / ciuffo
  let hairFront = '';
  if (st.hairStyle === 'ricci') {
    hairFront = `
      <circle cx="170" cy="148" r="24" fill="${st.hairColor}" stroke="#2B2118" stroke-width="4.5"/>
      <circle cx="206" cy="136" r="26" fill="${st.hairColor}" stroke="#2B2118" stroke-width="4.5"/>
      <circle cx="246" cy="136" r="26" fill="${st.hairColor}" stroke="#2B2118" stroke-width="4.5"/>
      <circle cx="282" cy="148" r="24" fill="${st.hairColor}" stroke="#2B2118" stroke-width="4.5"/>
    `;
  } else if (st.hairStyle === 'lunghi' || st.hairStyle === 'codini') {
    hairFront = `<path d="M148 198 C148 126 302 126 302 198 C280 166 250 174 225 162 C200 174 170 166 148 198 Z" fill="${st.hairColor}" stroke="#2B2118" stroke-width="5" stroke-linejoin="round"/>`;
  } else if (st.hairStyle === 'medi') {
    hairFront = `<path d="M148 196 C148 124 302 124 302 196 C276 164 236 160 212 174 C186 164 166 172 148 196 Z" fill="${st.hairColor}" stroke="#2B2118" stroke-width="5" stroke-linejoin="round"/>`;
  } else {
    // Corti sportivi con ciuffo allegro
    hairFront = `<path d="M150 192 C148 128 298 122 300 192 C282 166 252 156 226 160 C216 144 198 148 194 162 C176 162 162 172 150 192 Z" fill="${st.hairColor}" stroke="#2B2118" stroke-width="5" stroke-linejoin="round"/>`;
  }

  // 5. Occhi (+ ciglia opzionali per Bambina)
  const lashes = st.gender === 'girl'
    ? `<path d="M174 206 L166 199 M182 201 L177 194 M276 206 L284 199 M268 201 L273 194" stroke="#2B2118" stroke-width="3.5" stroke-linecap="round"/>`
    : '';
  let eyesSvg = '';
  if (st.eyeStyle === 'allegri') {
    eyesSvg = `
      <path d="M178 218 Q194 200 210 218" fill="none" stroke="#2B2118" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M240 218 Q256 200 272 218" fill="none" stroke="#2B2118" stroke-width="5.5" stroke-linecap="round"/>
      ${lashes}
    `;
  } else if (st.eyeStyle === 'stelle') {
    eyesSvg = `
      <circle cx="194" cy="214" r="14" fill="#FFFFFF" stroke="#2B2118" stroke-width="3.5"/>
      <circle cx="194" cy="214" r="9" fill="${st.eyeColor}"/>
      <text x="194" y="219" text-anchor="middle" font-size="13">⭐</text>
      <circle cx="256" cy="214" r="14" fill="#FFFFFF" stroke="#2B2118" stroke-width="3.5"/>
      <circle cx="256" cy="214" r="9" fill="${st.eyeColor}"/>
      <text x="256" y="219" text-anchor="middle" font-size="13">⭐</text>
      ${lashes}
    `;
  } else {
    const glasses = st.eyeStyle === 'occhiali'
      ? `<rect x="171" y="197" width="46" height="34" rx="12" fill="rgba(56,189,248,0.18)" stroke="#1E293B" stroke-width="4.5"/>
         <rect x="233" y="197" width="46" height="34" rx="12" fill="rgba(56,189,248,0.18)" stroke="#1E293B" stroke-width="4.5"/>
         <line x1="217" y1="212" x2="233" y2="212" stroke="#1E293B" stroke-width="4.5"/>`
      : '';
    eyesSvg = `
      <circle cx="194" cy="214" r="14" fill="#FFFFFF" stroke="#2B2118" stroke-width="3.5"/>
      <circle cx="196" cy="214" r="8.5" fill="${st.eyeColor}"/>
      <circle cx="198" cy="210" r="3" fill="#FFFFFF"/>
      <circle cx="256" cy="214" r="14" fill="#FFFFFF" stroke="#2B2118" stroke-width="3.5"/>
      <circle cx="254" cy="214" r="8.5" fill="${st.eyeColor}"/>
      <circle cx="256" cy="210" r="3" fill="#FFFFFF"/>
      ${lashes}
      ${glasses}
    `;
  }

  // 6. Bocca
  let mouthSvg = '';
  if (st.mouthStyle === 'denti') {
    mouthSvg = `<path d="M198 248 Q225 276 252 248 Z" fill="#FFFFFF" stroke="#2B2118" stroke-width="4" stroke-linejoin="round"/>`;
  } else if (st.mouthStyle === 'allegra') {
    mouthSvg = `
      <path d="M200 246 Q225 282 250 246 Z" fill="#E11D48" stroke="#2B2118" stroke-width="4" stroke-linejoin="round"/>
      <path d="M212 264 Q225 274 238 264" fill="#FB7185"/>
    `;
  } else if (st.mouthStyle === 'linguetta') {
    mouthSvg = `
      <path d="M200 250 Q225 268 250 250" fill="none" stroke="#2B2118" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M226 258 Q236 278 246 256 Z" fill="#FB7185" stroke="#2B2118" stroke-width="3.5"/>
    `;
  } else if (st.mouthStyle === 'fiera') {
    mouthSvg = `<path d="M204 256 Q228 260 250 246" fill="none" stroke="#2B2118" stroke-width="4.5" stroke-linecap="round"/>`;
  } else {
    mouthSvg = `<path d="M198 248 Q225 272 252 248" fill="none" stroke="#2B2118" stroke-width="4.8" stroke-linecap="round"/>`;
  }

  // 7. Divisa della squadra scelta (pattern + maniche o canotta basket + pantaloncini + numero)
  let jerseyPattern = '';
  if (team.pattern === 'vstripes') {
    jerseyPattern = `
      <rect x="172" y="302" width="22" height="148" fill="${team.s}"/>
      <rect x="214" y="302" width="22" height="148" fill="${team.s}"/>
      <rect x="256" y="302" width="22" height="148" fill="${team.s}"/>
    `;
  } else if (team.pattern === 'hstripe') {
    jerseyPattern = `<rect x="148" y="352" width="154" height="32" fill="${team.s}"/>`;
  } else if (team.pattern === 'sash') {
    jerseyPattern = `<polygon points="154,306 196,306 296,446 254,446" fill="${team.s}"/>`;
  }

  const sleeveColor = team.pattern === 'sleeves' ? team.s : team.p;
  const sleevesSvg = isBasket
    ? `
      <!-- Braccia scoperte da Basket -->
      <path d="M158 318 Q122 365 130 426" fill="none" stroke="${st.skinColor}" stroke-width="28" stroke-linecap="round"/>
      <path d="M158 318 Q122 365 130 426" fill="none" stroke="#2B2118" stroke-width="34" stroke-linecap="round" opacity="0.12"/>
      <path d="M292 318 Q328 365 320 426" fill="none" stroke="${st.skinColor}" stroke-width="28" stroke-linecap="round"/>
    `
    : `
      <!-- Braccia + Maniche corte Calcio / Pallavolo -->
      <path d="M152 332 Q120 375 128 426" fill="none" stroke="${st.skinColor}" stroke-width="26" stroke-linecap="round"/>
      <path d="M298 332 Q330 375 322 426" fill="none" stroke="${st.skinColor}" stroke-width="26" stroke-linecap="round"/>
      <path d="M158 308 L118 352 L146 376 L166 346 Z" fill="${sleeveColor}" stroke="#2B2118" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M292 308 L332 352 L304 376 L284 346 Z" fill="${sleeveColor}" stroke="#2B2118" stroke-width="4.5" stroke-linejoin="round"/>
    `;

  const safeNum = escapeSvgText((st.jerseyNum || '10').trim().slice(0, 2) || '10');
  const safeText = escapeSvgText((st.customText || '').trim().slice(0, 28));
  const textFontSize = safeText.length > 18 ? 28 : safeText.length > 12 ? 34 : 40;

  const topBannerSvg = safeText
    ? `
      <rect x="20" y="18" width="410" height="68" rx="22" fill="rgba(15,23,42,0.78)" stroke="#FACC15" stroke-width="4"/>
      <text x="225" y="64" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-weight="800" font-size="${textFontSize}" fill="#FFFFFF" stroke="#0F172A" stroke-width="5" paint-order="stroke">${safeText}</text>
    `
    : '';

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 450 550" width="450" height="550" role="img" aria-label="Poster Campione ${escapeSvgText(team.name)}">
      ${bgSvg}
      <!-- Capelli dietro -->
      ${hairBack}
      <!-- Gambe & Pantaloncini -->
      <rect x="168" y="458" width="38" height="86" rx="14" fill="${st.skinColor}" stroke="#2B2118" stroke-width="4.5"/>
      <rect x="244" y="458" width="38" height="86" rx="14" fill="${st.skinColor}" stroke="#2B2118" stroke-width="4.5"/>
      <path d="M158 438 L292 438 L300 494 L236 494 L225 470 L214 494 L150 494 Z" fill="${team.shorts}" stroke="#2B2118" stroke-width="5" stroke-linejoin="round"/>
      <!-- Maniche / Braccia -->
      ${sleevesSvg}
      <!-- Maglia della Squadra -->
      <defs>
        <clipPath id="jerseyClip">
          <path d="M158 306 Q225 294 292 306 L296 446 L154 446 Z"/>
        </clipPath>
      </defs>
      <path d="M158 306 Q225 294 292 306 L296 446 L154 446 Z" fill="${team.p}"/>
      <g clip-path="url(#jerseyClip)">
        ${jerseyPattern}
      </g>
      <path d="M158 306 Q225 294 292 306 L296 446 L154 446 Z" fill="none" stroke="#2B2118" stroke-width="5" stroke-linejoin="round"/>
      <!-- Colletto & Stemma + Numero -->
      <path d="M196 302 Q225 328 254 302" fill="none" stroke="${team.accent}" stroke-width="7" stroke-linecap="round"/>
      <circle cx="264" cy="340" r="14" fill="#FFFFFF" stroke="#2B2118" stroke-width="3"/>
      <text x="264" y="345" text-anchor="middle" font-size="14">${team.emoji}</text>
      <text x="225" y="410" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="800" font-size="52" fill="${team.numColor}" stroke="#0F172A" stroke-width="4" paint-order="stroke">${safeNum}</text>
      <!-- Collo -->
      <rect x="206" y="274" width="38" height="36" rx="14" fill="${st.skinColor}" stroke="#2B2118" stroke-width="4.5"/>
      <!-- Orecchie -->
      <circle cx="152" cy="218" r="15" fill="${st.skinColor}" stroke="#2B2118" stroke-width="4.5"/>
      <circle cx="298" cy="218" r="15" fill="${st.skinColor}" stroke="#2B2118" stroke-width="4.5"/>
      <!-- Viso -->
      ${faceSvg}
      <!-- Guanciotte rosa -->
      <ellipse cx="176" cy="238" rx="11" ry="6" fill="rgba(244,114,182,0.38)"/>
      <ellipse cx="274" cy="238" rx="11" ry="6" fill="rgba(244,114,182,0.38)"/>
      <!-- Sopracciglia, Occhi, Nasino, Bocca -->
      <path d="M178 192 Q194 184 210 191 M240 191 Q256 184 272 192" fill="none" stroke="${st.hairColor}" stroke-width="4.5" stroke-linecap="round"/>
      ${eyesSvg}
      <circle cx="225" cy="232" r="4" fill="rgba(180,83,9,0.28)"/>
      ${mouthSvg}
      <!-- Capelli davanti -->
      ${hairFront}
      <!-- Pallone dello Sport scelto -->
      <circle cx="334" cy="434" r="36" fill="rgba(255,255,255,0.28)"/>
      <text x="334" y="448" text-anchor="middle" font-size="56">${ballEmoji}</text>
      <!-- Targhetta Squadra in basso -->
      <rect x="115" y="504" width="220" height="32" rx="16" fill="rgba(15,23,42,0.78)" stroke="#FFFFFF" stroke-width="2.5"/>
      <text x="225" y="525" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="16" fill="#FFFFFF">${team.emoji} ${escapeSvgText(team.name.toUpperCase())}</text>
      <!-- Scritta grande personalizzata in alto -->
      ${topBannerSvg}
    </svg>
  `;
}

function renderSportAvatarTeams() {
  const grid = document.getElementById('sport-avatar-teams-grid');
  if (!grid) return;
  grid.innerHTML = '';

  const teams = SPORT_AVATAR_TEAMS[sportAvatarState.sport] || SPORT_AVATAR_TEAMS.calcio;
  teams.forEach((t, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `av-team-btn${idx === sportAvatarState.teamIdx ? ' is-active' : ''}`;
    btn.id = `av-team-${t.id}`;
    btn.innerHTML = `
      <span class="av-team-dots" aria-hidden="true">
        <span style="background:${t.p}"></span>
        <span style="background:${t.s}"></span>
      </span>
      <span>${t.emoji} ${t.name}</span>
    `;
    btn.addEventListener('click', () => {
      sportAvatarState.teamIdx = idx;
      playSfxTone(659.25, 0, 0.14);
      renderSportAvatarTeams();
      renderSportAvatarPreview();
    });
    grid.appendChild(btn);
  });
}

function renderSportAvatarPreview() {
  const stage = document.getElementById('sport-avatar-stage');
  if (!stage) return;
  stage.innerHTML = buildSportAvatarSvg(sportAvatarState);
}

function syncSportAvatarOptionPills() {
  document.querySelectorAll('#panel-sport-avatar [data-av-key]').forEach((btn) => {
    const k = btn.dataset.avKey;
    const v = btn.dataset.avVal;
    btn.classList.toggle('is-active', String(sportAvatarState[k]) === String(v));
  });
  document.querySelectorAll('#panel-sport-avatar [data-av-sport]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.avSport === sportAvatarState.sport);
  });
}

function downloadSportAvatarPng() {
  const svgMarkup = buildSportAvatarSvg(sportAvatarState);
  const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);
  const img = new Image();

  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 1100;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(img, 0, 0, 900, 1100);
      const pngUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      const team = (SPORT_AVATAR_TEAMS[sportAvatarState.sport] || [])[sportAvatarState.teamIdx];
      const slug = team ? team.id : 'campione';
      link.download = `dinocolori-campione-${sportAvatarState.sport}-${slug}.png`;
      link.href = pngUrl;
      document.body.appendChild(link);
      link.click();
      link.remove();
    }
    URL.revokeObjectURL(url);
    playMelody([523.25, 659.25, 783.99, 1046.5]);
    showDinoToast('💾 Poster del Campione scaricato in PNG!');
  };

  img.onerror = () => {
    URL.revokeObjectURL(url);
    showDinoToast('⚠️ Riprova a scaricare il poster!');
  };

  img.src = url;
}

function initSportAvatarCreator() {
  if (!document.getElementById('panel-sport-avatar')) return;

  document.querySelectorAll('#panel-sport-avatar [data-av-sport]').forEach((btn) => {
    btn.addEventListener('click', () => {
      sportAvatarState.sport = btn.dataset.avSport;
      sportAvatarState.teamIdx = 0;
      playSfxTone(587.33, 0, 0.14);
      syncSportAvatarOptionPills();
      renderSportAvatarTeams();
      renderSportAvatarPreview();
    });
  });

  document.querySelectorAll('#panel-sport-avatar [data-av-key]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.avKey;
      const v = btn.dataset.avVal;
      if (!k) return;
      sportAvatarState[k] = v;
      playSfxTone(659.25, 0, 0.12);
      syncSportAvatarOptionPills();
      renderSportAvatarPreview();
    });
  });

  const textInput = document.getElementById('avatar-custom-text');
  if (textInput) {
    textInput.addEventListener('input', () => {
      sportAvatarState.customText = textInput.value;
      renderSportAvatarPreview();
    });
  }

  const numInput = document.getElementById('avatar-jersey-num');
  if (numInput) {
    numInput.addEventListener('input', () => {
      sportAvatarState.jerseyNum = numInput.value.replace(/[^0-9A-Za-z]/g, '').slice(0, 2);
      renderSportAvatarPreview();
    });
  }

  const dlBtn = document.getElementById('btn-avatar-download');
  if (dlBtn) dlBtn.addEventListener('click', downloadSportAvatarPng);

  const rndBtn = document.getElementById('btn-avatar-random');
  if (rndBtn) {
    rndBtn.addEventListener('click', () => {
      const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
      sportAvatarState.teamIdx = Math.floor(Math.random() * 6);
      sportAvatarState.gender = pick(['boy', 'girl']);
      sportAvatarState.hairStyle = pick(['corti', 'medi', 'lunghi', 'codini', 'ricci']);
      sportAvatarState.hairColor = pick(['#1E293B', '#6B3E26', '#A16207', '#FACC15', '#EA580C', '#7C3AED']);
      sportAvatarState.faceShape = pick(['rotondo', 'ovale', 'cuore', 'squadrato']);
      sportAvatarState.skinColor = pick(['#FDE2C4', '#F4C79B', '#D99B66', '#A4683E', '#6E4125']);
      sportAvatarState.eyeStyle = pick(['dolci', 'allegri', 'stelle', 'occhiali']);
      sportAvatarState.eyeColor = pick(['#451A03', '#2563EB', '#16A34A', '#B45309']);
      sportAvatarState.mouthStyle = pick(['sorriso', 'denti', 'allegra', 'linguetta', 'fiera']);
      playMelody([523.25, 659.25, 783.99]);
      syncSportAvatarOptionPills();
      renderSportAvatarTeams();
      renderSportAvatarPreview();
    });
  }

  syncSportAvatarOptionPills();
  renderSportAvatarTeams();
  renderSportAvatarPreview();
}

/* ==========================================================================
   ATTIVITÀ 15: 🧲 Lavagna Magnetica — 30 Pezzi Colorati con Effetti Clic!
   ========================================================================== */

const MAGNET_PIECES = [
  // 12 forme geometriche stile Magna-Tiles (12 colori diversi)
  { id: 'quadrato',    name: 'Quadrato',   emoji: '🟥', shape: 'square',     color: '#EF4444', border: '#B91C1C', w: 78, h: 78 },
  { id: 'triangolo',   name: 'Triangolo',  emoji: '🔺', shape: 'triangle',   color: '#F97316', border: '#C2410C', w: 82, h: 74 },
  { id: 'rettangolo',  name: 'Rettangolo', emoji: '🟦', shape: 'rect',       color: '#2563EB', border: '#1D4ED8', w: 108, h: 58 },
  { id: 'cerchio',     name: 'Cerchio',    emoji: '🟡', shape: 'circle',     color: '#FACC15', border: '#CA8A04', w: 76, h: 76 },
  { id: 'stella',      name: 'Stella',     emoji: '⭐', shape: 'star5',      color: '#F59E0B', border: '#B45309', w: 84, h: 84 },
  { id: 'cuore',       name: 'Cuore',      emoji: '💖', shape: 'heart',      color: '#EC4899', border: '#BE185D', w: 80, h: 76 },
  { id: 'diamante',    name: 'Diamante',   emoji: '💠', shape: 'diamond',    color: '#06B6D4', border: '#0E7490', w: 76, h: 84 },
  { id: 'esagono',     name: 'Esagono',    emoji: '🟣', shape: 'hexagon',    color: '#8B5CF6', border: '#6D28D9', w: 82, h: 78 },
  { id: 'semicerchio', name: 'Mezzaluna',  emoji: '🌈', shape: 'semicircle', color: '#10B981', border: '#047857', w: 92, h: 54 },
  { id: 'trapezio',    name: 'Trapezio',   emoji: '🔶', shape: 'trapezoid',  color: '#FB7185', border: '#E11D48', w: 98, h: 60 },
  { id: 'ottagono',    name: 'Scudo',      emoji: '🛡️', shape: 'octagon',    color: '#6366F1', border: '#4338CA', w: 78, h: 78 },
  { id: 'ovale',       name: 'Ovale',      emoji: '🥚', shape: 'oval',       color: '#84CC16', border: '#4D7C0F', w: 92, h: 64 },

  // 8 pezzi architettura & costruzioni (8 colori diversi)
  { id: 'tetto',       name: 'Tetto',      emoji: '🏠', shape: 'roof',       color: '#DC2626', border: '#991B1B', w: 108, h: 64 },
  { id: 'finestra',    name: 'Finestra',   emoji: '🪟', shape: 'window',     color: '#38BDF8', border: '#0284C7', w: 72, h: 72 },
  { id: 'porta',       name: 'Porta',      emoji: '🚪', shape: 'door',       color: '#B45309', border: '#78350F', w: 62, h: 92 },
  { id: 'arco',        name: 'Arco',       emoji: '🌉', shape: 'arch',       color: '#D946EF', border: '#A21CAF', w: 96, h: 72 },
  { id: 'torre',       name: 'Torre',      emoji: '🏰', shape: 'tower',      color: '#7C3AED', border: '#5B21B6', w: 64, h: 100 },
  { id: 'ponte',       name: 'Ponte',      emoji: '🧱', shape: 'bridge',     color: '#EA580C', border: '#9A3412', w: 112, h: 52 },
  { id: 'ruota',       name: 'Ruota',      emoji: '🛞', shape: 'wheel',      color: '#334155', border: '#0F172A', w: 74, h: 74 },
  { id: 'bandiera',    name: 'Bandiera',   emoji: '🚩', shape: 'flag',       color: '#14B8A6', border: '#0F766E', w: 72, h: 82 },

  // 10 magneti natura, spazio & amici (10 colori diversi)
  { id: 'sole',        name: 'Sole',       emoji: '☀️', shape: 'badge',      color: '#FBBF24', border: '#D97706', w: 78, h: 78 },
  { id: 'nuvola',      name: 'Nuvola',     emoji: '☁️', shape: 'badge',      color: '#60A5FA', border: '#2563EB', w: 84, h: 68 },
  { id: 'albero',      name: 'Albero',     emoji: '🌳', shape: 'badge',      color: '#22C55E', border: '#15803D', w: 78, h: 82 },
  { id: 'fiore',       name: 'Fiore',      emoji: '🌸', shape: 'badge',      color: '#F472B6', border: '#DB2777', w: 76, h: 76 },
  { id: 'arcobaleno',  name: 'Arcobaleno', emoji: '🌈', shape: 'badge',      color: '#A855F7', border: '#7E22CE', w: 86, h: 70 },
  { id: 'razzo',       name: 'Razzo',      emoji: '🚀', shape: 'badge',      color: '#F43F5E', border: '#BE123C', w: 78, h: 84 },
  { id: 'luna',        name: 'Luna',       emoji: '🌙', shape: 'badge',      color: '#4F46E5', border: '#312E81', w: 76, h: 76 },
  { id: 'dino',        name: 'Dino',       emoji: '🦕', shape: 'badge',      color: '#16A34A', border: '#166534', w: 82, h: 78 },
  { id: 'farfalla',    name: 'Farfalla',   emoji: '🦋', shape: 'badge',      color: '#0EA5E9', border: '#0369A1', w: 80, h: 74 },
  { id: 'corona',      name: 'Corona',     emoji: '👑', shape: 'badge',      color: '#EAB308', border: '#A16207', w: 82, h: 72 }
];

const magnetiState = {
  bg: 'frigo',
  pieces: [],
  selectedUid: null,
  nextUid: 1,
  draggingUid: null,
  dragOffsetX: 0,
  dragOffsetY: 0,
  lastSnapKey: '',
  sparks: [],
  rafId: null,
  lastTapTime: 0,
  lastTapUid: null
};

function playMagnetClickSfx(kind = 'add') {
  if (!sfxEnabled) return;
  try {
    const ctx = ensureAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    const playTransientClick = (time, freqHz, qVal, dur, gainPeak) => {
      const sampleLen = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, sampleLen, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < sampleLen; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleLen * 0.28));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(freqHz, time);
      filter.Q.setValueAtTime(qVal, time);

      const g = ctx.createGain();
      g.gain.setValueAtTime(gainPeak, time);
      g.gain.exponentialRampToValueAtTime(0.0008, time + dur);

      noise.connect(filter);
      filter.connect(g);
      g.connect(ctx.destination);
      noise.start(time);
      noise.stop(time + dur + 0.01);
    };

    const playToneClick = (time, fStart, fEnd, dur, type, gainPeak) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(fStart, time);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, fEnd), time + dur);
      g.gain.setValueAtTime(gainPeak, time);
      g.gain.exponentialRampToValueAtTime(0.0008, time + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(time);
      osc.stop(time + dur + 0.01);
    };

    if (kind === 'snap') {
      // Doppio CLIK-CLAK magnetico super soddisfacente!
      playTransientClick(now, 3600, 2.2, 0.018, 0.28);
      playToneClick(now, 1320, 560, 0.032, 'triangle', 0.16);
      playTransientClick(now + 0.026, 4600, 2.6, 0.02, 0.34);
      playToneClick(now + 0.026, 1860, 880, 0.045, 'sine', 0.18);
    } else if (kind === 'pick') {
      playTransientClick(now, 2600, 1.8, 0.014, 0.18);
      playToneClick(now, 640, 980, 0.04, 'sine', 0.12);
    } else if (kind === 'rotate') {
      playTransientClick(now, 4100, 3.0, 0.015, 0.24);
      playToneClick(now, 1480, 960, 0.035, 'triangle', 0.14);
    } else if (kind === 'delete') {
      playToneClick(now, 540, 220, 0.085, 'sine', 0.15);
      playTransientClick(now, 1800, 1.5, 0.02, 0.12);
    } else if (kind === 'drop') {
      playTransientClick(now, 3000, 2.0, 0.016, 0.22);
      playToneClick(now, 880, 380, 0.04, 'triangle', 0.15);
    } else {
      // 'add': CLAC magnetico nitido sulla lavagna
      playTransientClick(now, 3500, 2.4, 0.02, 0.3);
      playToneClick(now, 1180, 440, 0.045, 'triangle', 0.18);
      playToneClick(now + 0.012, 1680, 1240, 0.055, 'sine', 0.1);
    }
  } catch (_) {}
}

function updateMagnetiCountBadge() {
  const el = document.getElementById('magneti-placed-count');
  if (el) el.textContent = String(magnetiState.pieces.length);
}

function addMagnetSpark(x, y, color = '#FBBF24') {
  magnetiState.sparks.push({ x, y, color, t: 0, maxT: 18 });
  if (!magnetiState.rafId) {
    const tick = () => {
      magnetiState.sparks.forEach((s) => { s.t += 1; });
      magnetiState.sparks = magnetiState.sparks.filter((s) => s.t < s.maxT);
      drawMagnetiBoard();
      if (magnetiState.sparks.length > 0) {
        magnetiState.rafId = requestAnimationFrame(tick);
      } else {
        magnetiState.rafId = null;
      }
    };
    magnetiState.rafId = requestAnimationFrame(tick);
  }
}

function drawMagnetiBackground(ctx, w, h) {
  if (magnetiState.bg === 'prato') {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#BAE6FD');
    sky.addColorStop(0.68, '#E0F2FE');
    sky.addColorStop(1, '#DCFCE7');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Nuvole morbide sullo sfondo
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    const clouds = [
      [150, 74, 34], [182, 66, 42], [216, 76, 30],
      [680, 86, 30], [712, 78, 38], [744, 88, 28]
    ];
    clouds.forEach(([cx, cy, r]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Collina verde
    ctx.fillStyle = '#86EFAC';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.76);
    ctx.quadraticCurveTo(w * 0.28, h * 0.66, w * 0.56, h * 0.74);
    ctx.quadraticCurveTo(w * 0.82, h * 0.81, w, h * 0.7);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#4ADE80';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.84);
    ctx.quadraticCurveTo(w * 0.45, h * 0.75, w, h * 0.86);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
  } else if (magnetiState.bg === 'notte') {
    const space = ctx.createLinearGradient(0, 0, w, h);
    space.addColorStop(0, '#0F172A');
    space.addColorStop(0.55, '#1E1B4B');
    space.addColorStop(1, '#312E81');
    ctx.fillStyle = space;
    ctx.fillRect(0, 0, w, h);

    // Stelline fisse
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    for (let i = 0; i < 42; i++) {
      const sx = ((i * 197 + 43) % (w - 40)) + 20;
      const sy = ((i * 113 + 29) % (h - 40)) + 20;
      const sr = (i % 3 === 0) ? 2.4 : 1.4;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Pianeta lontano decorativo
    ctx.fillStyle = 'rgba(167, 139, 250, 0.28)';
    ctx.beginPath();
    ctx.arc(w - 110, 92, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.35)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(w - 110, 92, 54, 13, -0.22, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Lavagna magnetica bianca stile frigo con puntini magnetici sottili
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#FFFFFF');
    bg.addColorStop(1, '#F1F5F9');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(148, 163, 184, 0.32)';
    for (let gx = 40; gx < w; gx += 40) {
      for (let gy = 40; gy < h; gy += 40) {
        ctx.beginPath();
        ctx.arc(gx, gy, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawMagnetRivet(ctx, x, y) {
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.25)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(x, y, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawSingleMagnetPiece(ctx, placed, isSelected) {
  const def = MAGNET_PIECES.find((p) => p.id === placed.pieceId);
  if (!def) return;

  const hw = def.w / 2;
  const hh = def.h / 2;

  ctx.save();
  ctx.translate(placed.x, placed.y);
  ctx.rotate((placed.rot * Math.PI) / 180);

  // Ombra magnetica 3D
  ctx.shadowColor = 'rgba(15, 23, 42, 0.24)';
  ctx.shadowBlur = isSelected ? 16 : 9;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = isSelected ? 6 : 4;

  const fillGrad = ctx.createLinearGradient(-hw, -hh, hw, hh);
  fillGrad.addColorStop(0, def.color);
  fillGrad.addColorStop(1, def.border);

  ctx.fillStyle = fillGrad;
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 4;
  ctx.lineJoin = 'round';

  const s = def.shape;

  if (s === 'square' || s === 'rect') {
    drawRoundedRectPath(ctx, -hw, -hh, def.w, def.h, 12);
    ctx.fill();
    ctx.stroke();
    ctx.shadowColor = 'transparent';
    // Cornice interna stile Magna-Tile
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 2.5;
    drawRoundedRectPath(ctx, -hw + 9, -hh + 9, def.w - 18, def.h - 18, 6);
    ctx.stroke();
    drawMagnetRivet(ctx, -hw + 12, -hh + 12);
    drawMagnetRivet(ctx, hw - 12, -hh + 12);
    drawMagnetRivet(ctx, -hw + 12, hh - 12);
    drawMagnetRivet(ctx, hw - 12, hh - 12);
  } else if (s === 'triangle' || s === 'roof') {
    ctx.beginPath();
    ctx.moveTo(0, -hh);
    ctx.lineTo(hw, hh);
    ctx.lineTo(-hw, hh);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(255,255,255,0.42)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, -hh + 14);
    ctx.lineTo(hw - 14, hh - 9);
    ctx.lineTo(-hw + 14, hh - 9);
    ctx.closePath();
    ctx.stroke();
    drawMagnetRivet(ctx, 0, -hh + 14);
    drawMagnetRivet(ctx, hw - 16, hh - 10);
    drawMagnetRivet(ctx, -hw + 16, hh - 10);
  } else if (s === 'circle') {
    ctx.beginPath();
    ctx.arc(0, 0, hw, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, hw - 10, 0, Math.PI * 2);
    ctx.stroke();
    drawMagnetRivet(ctx, 0, -hw + 10);
    drawMagnetRivet(ctx, 0, hw - 10);
  } else if (s === 'oval') {
    ctx.beginPath();
    ctx.ellipse(0, 0, hw, hh, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, hw - 10, hh - 9, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (s === 'star5') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = (i * Math.PI) / 5 - Math.PI / 2;
      const r = i % 2 === 0 ? hw : hw * 0.44;
      const px = Math.cos(ang) * r;
      const py = Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowColor = 'transparent';
    drawMagnetRivet(ctx, 0, 0);
  } else if (s === 'heart') {
    ctx.beginPath();
    ctx.moveTo(0, hh * 0.85);
    ctx.bezierCurveTo(-hw * 1.15, hh * 0.15, -hw * 1.0, -hh * 0.95, 0, -hh * 0.35);
    ctx.bezierCurveTo(hw * 1.0, -hh * 0.95, hw * 1.15, hh * 0.15, 0, hh * 0.85);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (s === 'diamond') {
    ctx.beginPath();
    ctx.moveTo(0, -hh);
    ctx.lineTo(hw, 0);
    ctx.lineTo(0, hh);
    ctx.lineTo(-hw, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowColor = 'transparent';
    drawMagnetRivet(ctx, 0, -hh + 13);
    drawMagnetRivet(ctx, 0, hh - 13);
  } else if (s === 'hexagon' || s === 'octagon') {
    const sides = s === 'hexagon' ? 6 : 8;
    ctx.beginPath();
    for (let i = 0; i < sides; i++) {
      const ang = (i * Math.PI * 2) / sides - Math.PI / 2;
      const px = Math.cos(ang) * hw;
      const py = Math.sin(ang) * hh;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowColor = 'transparent';
    drawMagnetRivet(ctx, 0, 0);
  } else if (s === 'semicircle') {
    ctx.beginPath();
    ctx.arc(0, hh * 0.72, hw, Math.PI, 0, false);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (s === 'trapezoid') {
    ctx.beginPath();
    ctx.moveTo(-hw * 0.62, -hh);
    ctx.lineTo(hw * 0.62, -hh);
    ctx.lineTo(hw, hh);
    ctx.lineTo(-hw, hh);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (s === 'window') {
    drawRoundedRectPath(ctx, -hw, -hh, def.w, def.h, 10);
    ctx.fill();
    ctx.stroke();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = 'rgba(255,255,255,0.62)';
    const gap = 8;
    const pw = (def.w - gap * 3) / 2;
    const ph = (def.h - gap * 3) / 2;
    ctx.fillRect(-hw + gap, -hh + gap, pw, ph);
    ctx.fillRect(gap / 2, -hh + gap, pw, ph);
    ctx.fillRect(-hw + gap, gap / 2, pw, ph);
    ctx.fillRect(gap / 2, gap / 2, pw, ph);
  } else if (s === 'door') {
    ctx.beginPath();
    ctx.moveTo(-hw, hh);
    ctx.lineTo(-hw, -hh + 24);
    ctx.arc(0, -hh + 24, hw, Math.PI, 0, false);
    ctx.lineTo(hw, hh);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(hw - 14, 6, 5.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (s === 'arch') {
    ctx.beginPath();
    ctx.moveTo(-hw, hh);
    ctx.lineTo(-hw, -hh + 14);
    ctx.lineTo(hw, -hh + 14);
    ctx.lineTo(hw, hh);
    ctx.lineTo(hw * 0.48, hh);
    ctx.arc(0, hh, hw * 0.48, 0, Math.PI, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (s === 'tower') {
    ctx.beginPath();
    ctx.moveTo(-hw, hh);
    ctx.lineTo(-hw, -hh + 12);
    ctx.lineTo(-hw + 14, -hh + 12);
    ctx.lineTo(-hw + 14, -hh);
    ctx.lineTo(-hw + 26, -hh);
    ctx.lineTo(-hw + 26, -hh + 12);
    ctx.lineTo(hw - 26, -hh + 12);
    ctx.lineTo(hw - 26, -hh);
    ctx.lineTo(hw - 14, -hh);
    ctx.lineTo(hw - 14, -hh + 12);
    ctx.lineTo(hw, -hh + 12);
    ctx.lineTo(hw, hh);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.beginPath();
    ctx.arc(0, -4, 10, Math.PI, 0);
    ctx.lineTo(10, 14);
    ctx.lineTo(-10, 14);
    ctx.closePath();
    ctx.fill();
  } else if (s === 'bridge') {
    drawRoundedRectPath(ctx, -hw, -hh, def.w, def.h, 10);
    ctx.fill();
    ctx.stroke();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-hw + 6, 0);
    ctx.lineTo(hw - 6, 0);
    ctx.moveTo(-hw * 0.35, -hh + 4);
    ctx.lineTo(-hw * 0.35, 0);
    ctx.moveTo(hw * 0.35, -hh + 4);
    ctx.lineTo(hw * 0.35, 0);
    ctx.moveTo(0, 0);
    ctx.lineTo(0, hh - 4);
    ctx.stroke();
  } else if (s === 'wheel') {
    ctx.beginPath();
    ctx.arc(0, 0, hw, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.arc(0, 0, hw * 0.56, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#64748B';
    ctx.beginPath();
    ctx.arc(0, 0, hw * 0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (s === 'flag') {
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-hw + 14, -hh + 6);
    ctx.lineTo(-hw + 14, hh - 4);
    ctx.stroke();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = fillGrad;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-hw + 16, -hh + 6);
    ctx.lineTo(hw - 6, -hh + 22);
    ctx.lineTo(-hw + 16, -hh + 40);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // 'badge': magnete figurina lucido con emoji grande e ben leggibile
    drawRoundedRectPath(ctx, -hw, -hh, def.w, def.h, 22);
    ctx.fill();
    ctx.stroke();
    ctx.shadowColor = 'transparent';
    // Riflesso lucido in alto
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    drawRoundedRectPath(ctx, -hw + 8, -hh + 6, def.w - 16, def.h * 0.42, 14);
    ctx.fill();
    ctx.font = '38px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(def.emoji, 0, 2);
  }

  // Evidenziazione magnete selezionato
  if (isSelected) {
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([7, 5]);
    drawRoundedRectPath(ctx, -hw - 8, -hh - 8, def.w + 16, def.h + 16, 16);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.restore();
}

function drawMagnetiBoard() {
  const canvas = document.getElementById('magneti-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  drawMagnetiBackground(ctx, w, h);

  // Disegna tutti i magneti in ordine di pila
  magnetiState.pieces.forEach((placed) => {
    drawSingleMagnetPiece(ctx, placed, placed.uid === magnetiState.selectedUid);
  });

  // Scintille magnetiche di aggancio (CLIC!)
  magnetiState.sparks.forEach((s) => {
    const p = s.t / s.maxT;
    ctx.save();
    ctx.strokeStyle = s.color;
    ctx.globalAlpha = Math.max(0, 1 - p);
    ctx.lineWidth = 4 * (1 - p * 0.6);
    ctx.beginPath();
    ctx.arc(s.x, s.y, 16 + p * 36, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  });
}

function addMagnetPieceToBoard(pieceId, customX = null, customY = null, silent = false) {
  const def = MAGNET_PIECES.find((p) => p.id === pieceId);
  if (!def) return null;
  const canvas = document.getElementById('magneti-canvas');
  const w = canvas ? canvas.width : 920;
  const h = canvas ? canvas.height : 460;

  // Posizione piacevole evitando sovrapposizione totale
  const offsetIndex = magnetiState.pieces.length % 9;
  const x = customX !== null ? customX : Math.round(w * 0.25 + (offsetIndex % 5) * 108 + (Math.random() * 20 - 10));
  const y = customY !== null ? customY : Math.round(h * 0.36 + Math.floor(offsetIndex / 5) * 110 + (Math.random() * 20 - 10));

  const placed = {
    uid: magnetiState.nextUid++,
    pieceId: def.id,
    x: Math.max(60, Math.min(w - 60, x)),
    y: Math.max(60, Math.min(h - 60, y)),
    rot: 0
  };
  magnetiState.pieces.push(placed);
  magnetiState.selectedUid = placed.uid;
  updateMagnetiCountBadge();
  if (!silent) {
    playMagnetClickSfx('add');
    addMagnetSpark(placed.x, placed.y, def.color);
  }
  drawMagnetiBoard();
  return placed;
}

function getMagnetiCanvasPoint(e, canvas) {
  if (typeof getElementLocalUV === 'function') {
    const { u, v } = getElementLocalUV(canvas, e);
    return { x: u * canvas.width, y: v * canvas.height };
  }
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * canvas.width,
    y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * canvas.height
  };
}

function hitTestMagnetPiece(x, y) {
  for (let i = magnetiState.pieces.length - 1; i >= 0; i--) {
    const p = magnetiState.pieces[i];
    const def = MAGNET_PIECES.find((d) => d.id === p.pieceId);
    if (!def) continue;
    const rad = (-p.rot * Math.PI) / 180;
    const dx = x - p.x;
    const dy = y - p.y;
    const lx = dx * Math.cos(rad) - dy * Math.sin(rad);
    const ly = dx * Math.sin(rad) + dy * Math.cos(rad);
    if (Math.abs(lx) <= def.w / 2 + 8 && Math.abs(ly) <= def.h / 2 + 8) {
      return p;
    }
  }
  return null;
}

function applyMagneticSnap(placed, nx, ny) {
  const def = MAGNET_PIECES.find((d) => d.id === placed.pieceId);
  if (!def) return { x: nx, y: ny, snapped: false, snapKey: '' };

  let sx = nx;
  let sy = ny;
  let snapped = false;
  let snapKey = '';

  // 1) Aggancio magnetico ai bordi dei magneti vicini
  for (const other of magnetiState.pieces) {
    if (other.uid === placed.uid) continue;
    const oDef = MAGNET_PIECES.find((d) => d.id === other.pieceId);
    if (!oDef) continue;
    const dx = nx - other.x;
    const dy = ny - other.y;
    const touchX = (def.w + oDef.w) / 2;
    const touchY = (def.h + oDef.h) / 2;

    if (Math.abs(dy) < Math.max(def.h, oDef.h) * 0.65 && Math.abs(Math.abs(dx) - touchX) < 18) {
      sx = other.x + Math.sign(dx || 1) * touchX;
      if (Math.abs(dy) < 18) sy = other.y;
      snapped = true;
      snapKey = `edge-x-${other.uid}-${Math.sign(dx || 1)}`;
      break;
    }
    if (Math.abs(dx) < Math.max(def.w, oDef.w) * 0.65 && Math.abs(Math.abs(dy) - touchY) < 18) {
      sy = other.y + Math.sign(dy || 1) * touchY;
      if (Math.abs(dx) < 18) sx = other.x;
      snapped = true;
      snapKey = `edge-y-${other.uid}-${Math.sign(dy || 1)}`;
      break;
    }
  }

  // 2) Altrimenti leggero aggancio alla griglia magnetica da 40px
  if (!snapped) {
    const gx = Math.round(nx / 40) * 40;
    const gy = Math.round(ny / 40) * 40;
    if (Math.abs(nx - gx) < 9 && Math.abs(ny - gy) < 9) {
      sx = gx;
      sy = gy;
      snapped = true;
      snapKey = `grid-${gx}-${gy}`;
    }
  }

  return { x: sx, y: sy, snapped, snapKey };
}

function renderMagnetiTray() {
  const grid = document.getElementById('magneti-tray-grid');
  if (!grid) return;
  grid.innerHTML = '';

  MAGNET_PIECES.forEach((piece) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'magnet-piece-btn';
    btn.dataset.magnetId = piece.id;
    btn.style.background = `linear-gradient(145deg, ${piece.color}, ${piece.border})`;
    btn.style.borderColor = '#FFFFFF';
    btn.title = `Aggiungi magnete ${piece.name}`;
    btn.setAttribute('aria-label', `Magnete ${piece.name}`);
    btn.innerHTML = `<span class="magnet-piece-icon" aria-hidden="true">${piece.emoji}</span><span class="magnet-piece-label">${piece.name}</span>`;
    btn.addEventListener('click', () => {
      addMagnetPieceToBoard(piece.id);
    });
    grid.appendChild(btn);
  });
}

function initMagnetiBoardGame() {
  const canvas = document.getElementById('magneti-canvas');
  if (!canvas) return;

  renderMagnetiTray();

  // 3 magneti iniziali per rendere la lavagna subito viva e invitante
  if (magnetiState.pieces.length === 0) {
    addMagnetPieceToBoard('quadrato', 340, 290, true);
    addMagnetPieceToBoard('tetto', 340, 219, true);
    addMagnetPieceToBoard('sole', 640, 120, true);
    magnetiState.selectedUid = magnetiState.pieces[0].uid;
  }

  // Sfondi lavagna
  document.querySelectorAll('[data-mag-bg]').forEach((btn) => {
    btn.addEventListener('click', () => {
      magnetiState.bg = btn.dataset.magBg || 'frigo';
      document.querySelectorAll('[data-mag-bg]').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
      playMagnetClickSfx('pick');
      drawMagnetiBoard();
    });
  });

  // Ruota di 45°
  const rotateBtn = document.getElementById('btn-mag-rotate');
  if (rotateBtn) {
    rotateBtn.addEventListener('click', () => {
      const sel = magnetiState.pieces.find((p) => p.uid === magnetiState.selectedUid) || magnetiState.pieces[magnetiState.pieces.length - 1];
      if (!sel) return;
      magnetiState.selectedUid = sel.uid;
      sel.rot = (sel.rot + 45) % 360;
      playMagnetClickSfx('rotate');
      addMagnetSpark(sel.x, sel.y, '#38BDF8');
      drawMagnetiBoard();
    });
  }

  // Togli magnete selezionato
  const deleteBtn = document.getElementById('btn-mag-delete');
  if (deleteBtn) {
    deleteBtn.addEventListener('click', () => {
      if (!magnetiState.pieces.length) return;
      const targetUid = magnetiState.selectedUid || magnetiState.pieces[magnetiState.pieces.length - 1].uid;
      const idx = magnetiState.pieces.findIndex((p) => p.uid === targetUid);
      if (idx >= 0) {
        magnetiState.pieces.splice(idx, 1);
        magnetiState.selectedUid = magnetiState.pieces.length ? magnetiState.pieces[magnetiState.pieces.length - 1].uid : null;
        playMagnetClickSfx('delete');
        updateMagnetiCountBadge();
        drawMagnetiBoard();
      }
    });
  }

  // Svuota tutta la lavagna
  const clearBtn = document.getElementById('btn-mag-clear');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      magnetiState.pieces = [];
      magnetiState.selectedUid = null;
      playMagnetClickSfx('delete');
      updateMagnetiCountBadge();
      drawMagnetiBoard();
    });
  }

  // Salva PNG
  const saveBtn = document.getElementById('btn-mag-save');
  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      const prevSel = magnetiState.selectedUid;
      magnetiState.selectedUid = null;
      drawMagnetiBoard();
      const link = document.createElement('a');
      link.download = 'lavagna-magnetica-dinocolori.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
      magnetiState.selectedUid = prevSel;
      drawMagnetiBoard();
      playMelody([523.25, 659.25, 783.99, 1046.5]);
      speakItalian('Fantastico! Il tuo quadro magnetico è stato salvato!');
    });
  }

  // Drag & Drop magnetico sul canvas
  canvas.addEventListener('pointerdown', (e) => {
    const pt = getMagnetiCanvasPoint(e, canvas);
    const hit = hitTestMagnetPiece(pt.x, pt.y);
    if (!hit) {
      magnetiState.selectedUid = null;
      drawMagnetiBoard();
      return;
    }

    // Porta il magnete in primo piano
    const idx = magnetiState.pieces.indexOf(hit);
    if (idx >= 0) {
      magnetiState.pieces.splice(idx, 1);
      magnetiState.pieces.push(hit);
    }

    // Doppio tocco rapido = ruota 45°!
    const nowMs = Date.now();
    if (magnetiState.lastTapUid === hit.uid && nowMs - magnetiState.lastTapTime < 340) {
      hit.rot = (hit.rot + 45) % 360;
      magnetiState.lastTapTime = 0;
      magnetiState.lastTapUid = null;
      playMagnetClickSfx('rotate');
      addMagnetSpark(hit.x, hit.y, '#38BDF8');
      drawMagnetiBoard();
      return;
    }
    magnetiState.lastTapTime = nowMs;
    magnetiState.lastTapUid = hit.uid;

    magnetiState.selectedUid = hit.uid;
    magnetiState.draggingUid = hit.uid;
    magnetiState.dragOffsetX = hit.x - pt.x;
    magnetiState.dragOffsetY = hit.y - pt.y;
    magnetiState.lastSnapKey = '';
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    playMagnetClickSfx('pick');
    drawMagnetiBoard();
  });

  canvas.addEventListener('pointermove', (e) => {
    if (magnetiState.draggingUid === null) return;
    const placed = magnetiState.pieces.find((p) => p.uid === magnetiState.draggingUid);
    if (!placed) return;
    const pt = getMagnetiCanvasPoint(e, canvas);
    const rawX = Math.max(42, Math.min(canvas.width - 42, pt.x + magnetiState.dragOffsetX));
    const rawY = Math.max(42, Math.min(canvas.height - 42, pt.y + magnetiState.dragOffsetY));
    const snap = applyMagneticSnap(placed, rawX, rawY);
    placed.x = snap.x;
    placed.y = snap.y;

    if (snap.snapped && snap.snapKey !== magnetiState.lastSnapKey) {
      magnetiState.lastSnapKey = snap.snapKey;
      playMagnetClickSfx('snap');
      addMagnetSpark(placed.x, placed.y, '#FBBF24');
    } else if (!snap.snapped) {
      magnetiState.lastSnapKey = '';
    }
    drawMagnetiBoard();
  });

  const endDrag = (e) => {
    if (magnetiState.draggingUid === null) return;
    const placed = magnetiState.pieces.find((p) => p.uid === magnetiState.draggingUid);
    magnetiState.draggingUid = null;
    try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
    if (placed && !magnetiState.lastSnapKey) {
      playMagnetClickSfx('drop');
    }
    magnetiState.lastSnapKey = '';
    drawMagnetiBoard();
  };

  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  updateMagnetiCountBadge();
  drawMagnetiBoard();
}

/* ==========================================================================
   ATTIVITÀ 16: 🎹 Solo Pianoforte Reale (37 Tasti + Interpolazione 10 Effetti)
   ========================================================================== */

const PIANO_FX_LIST = [
  { id: 'piano',     name: 'Pianoforte', emoji: '🎹', color: '#38BDF8', glow: 'rgba(56, 189, 248, 0.42)',  defaultVal: 85 },
  { id: 'arpa',      name: 'Arpa',       emoji: '🎸', color: '#FBBF24', glow: 'rgba(251, 191, 36, 0.42)',  defaultVal: 0  },
  { id: 'organo',    name: 'Organo',     emoji: '🎺', color: '#FB923C', glow: 'rgba(251, 146, 60, 0.42)',  defaultVal: 0  },
  { id: 'carillon',  name: 'Carillon',   emoji: '🔔', color: '#F472B6', glow: 'rgba(244, 114, 182, 0.42)', defaultVal: 0  },
  { id: 'synth',     name: 'Synth',      emoji: '🚀', color: '#A855F7', glow: 'rgba(168, 85, 247, 0.42)',  defaultVal: 0  },
  { id: 'eco',       name: 'Eco Delay',  emoji: '🌊', color: '#22D3EE', glow: 'rgba(34, 211, 238, 0.42)',  defaultVal: 0  },
  { id: 'riverbero', name: 'Riverbero',  emoji: '🏛️', color: '#818CF8', glow: 'rgba(129, 140, 248, 0.42)', defaultVal: 0  },
  { id: 'chorus',    name: 'Chorus',     emoji: '✨', color: '#34D399', glow: 'rgba(52, 211, 153, 0.42)',  defaultVal: 0  },
  { id: 'vibrato',   name: 'Vibrato',    emoji: '🌀', color: '#F43F5E', glow: 'rgba(244, 63, 94, 0.42)',   defaultVal: 0  },
  { id: 'brillo',    name: 'Brillo Wah', emoji: '⚡', color: '#FACC15', glow: 'rgba(250, 204, 21, 0.42)',  defaultVal: 0  }
];

const PIANO_PRESETS = {
  pure:  { piano: 90, arpa: 0,  organo: 0,  carillon: 0,  synth: 0,  eco: 0,  riverbero: 0,  chorus: 0,  vibrato: 0,  brillo: 0  },
  magic: { piano: 70, arpa: 55, organo: 0,  carillon: 60, synth: 0,  eco: 0,  riverbero: 55, chorus: 0,  vibrato: 0,  brillo: 0  },
  space: { piano: 45, arpa: 0,  organo: 40, carillon: 50, synth: 65, eco: 65, riverbero: 70, chorus: 55, vibrato: 45, brillo: 0  },
  all10: { piano: 75, arpa: 50, organo: 45, carillon: 55, synth: 50, eco: 55, riverbero: 65, chorus: 60, vibrato: 40, brillo: 70 }
};

const PIANO_NOTE_NAMES_IT = ['Do', 'Do#', 'Re', 'Re#', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'La#', 'Si'];
const PIANO_BLACK_SEMIS = new Set([1, 3, 6, 8, 10]);

// Mappa tastiera PC (2 ottave centrali Do4..Mi5)
const PIANO_PC_KEYMAP = {
  a: 60, w: 61, s: 62, e: 63, d: 64, f: 65, t: 66, g: 67, y: 68, h: 69, u: 70, j: 71,
  k: 72, o: 73, l: 74, p: 75, ';': 76
};

const pianoState = {
  keys: [], // 37 tasti reali: MIDI 48 (Do3) .. 84 (Do6)
  fx: Object.fromEntries(PIANO_FX_LIST.map((f) => [f.id, f.defaultVal])),
  morph: 0,
  busReady: false,
  masterComp: null,
  delayNode: null,
  delayFeedback: null,
  delayWet: null,
  reverbNode: null,
  reverbWet: null,
  pointerDown: false,
  lastGlissMidi: null
};

function buildPiano37Keys() {
  const keys = [];
  let whiteIdx = 0;
  for (let midi = 48; midi <= 84; midi++) {
    const semi = midi % 12;
    const oct = Math.floor(midi / 12) - 1;
    const isBlack = PIANO_BLACK_SEMIS.has(semi);
    const label = `${PIANO_NOTE_NAMES_IT[semi]}${oct}`;
    const freq = 440 * Math.pow(2, (midi - 69) / 12);
    const pcKey = Object.keys(PIANO_PC_KEYMAP).find((k) => PIANO_PC_KEYMAP[k] === midi) || '';
    keys.push({
      midi,
      semi,
      oct,
      isBlack,
      label,
      freq,
      whiteIdx,
      pcKey: pcKey ? pcKey.toUpperCase() : ''
    });
    if (!isBlack) whiteIdx += 1;
  }
  return keys; // 22 bianchi + 15 neri = 37 tasti reali
}

function ensurePianoAudioBus(ctx) {
  if (pianoState.busReady && pianoState.masterComp && pianoState.masterComp.context === ctx) {
    return;
  }
  try {
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.setValueAtTime(-14, ctx.currentTime);
    comp.knee.setValueAtTime(18, ctx.currentTime);
    comp.ratio.setValueAtTime(6, ctx.currentTime);
    comp.attack.setValueAtTime(0.005, ctx.currentTime);
    comp.release.setValueAtTime(0.18, ctx.currentTime);
    comp.connect(ctx.destination);

    // Delay / Eco stereo-like feedback bus
    const delay = ctx.createDelay(1.2);
    delay.delayTime.setValueAtTime(0.28, ctx.currentTime);
    const fb = ctx.createGain();
    fb.gain.setValueAtTime(0.36, ctx.currentTime);
    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.setValueAtTime(2800, ctx.currentTime);
    const delayWet = ctx.createGain();
    delayWet.gain.setValueAtTime(0, ctx.currentTime);

    delay.connect(delayFilter);
    delayFilter.connect(fb);
    fb.connect(delay);
    delayFilter.connect(delayWet);
    delayWet.connect(comp);

    // Riverbero sala (Convolver con impulso sintetico caldo)
    const revLen = Math.floor(ctx.sampleRate * 1.6);
    const revBuf = ctx.createBuffer(2, revLen, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = revBuf.getChannelData(ch);
      for (let i = 0; i < revLen; i++) {
        const decay = Math.pow(1 - i / revLen, 2.7);
        data[i] = (Math.random() * 2 - 1) * decay * 0.45;
      }
    }
    const conv = ctx.createConvolver();
    conv.buffer = revBuf;
    const revWet = ctx.createGain();
    revWet.gain.setValueAtTime(0, ctx.currentTime);
    conv.connect(revWet);
    revWet.connect(comp);

    pianoState.masterComp = comp;
    pianoState.delayNode = delay;
    pianoState.delayFeedback = fb;
    pianoState.delayWet = delayWet;
    pianoState.reverbNode = conv;
    pianoState.reverbWet = revWet;
    pianoState.busReady = true;
    syncPianoAuxBusGains(ctx);
  } catch (_) {}
}

function syncPianoAuxBusGains(ctx) {
  if (!pianoState.busReady || !ctx) return;
  const now = ctx.currentTime;
  const ecoAmt = (pianoState.fx.eco || 0) / 100;
  const revAmt = (pianoState.fx.riverbero || 0) / 100;
  if (pianoState.delayWet) {
    pianoState.delayWet.gain.setTargetAtTime(ecoAmt * 0.52, now, 0.03);
  }
  if (pianoState.delayFeedback) {
    pianoState.delayFeedback.gain.setTargetAtTime(0.18 + ecoAmt * 0.36, now, 0.03);
  }
  if (pianoState.reverbWet) {
    pianoState.reverbWet.gain.setTargetAtTime(revAmt * 0.65, now, 0.03);
  }
}

function playPianoRealNote(keyObj) {
  if (!keyObj) return;

  const displayEl = document.getElementById('piano-note-display');
  if (displayEl) {
    displayEl.textContent = `🎵 Nota: ${keyObj.label} (${Math.round(keyObj.freq)} Hz)`;
  }

  if (!sfxEnabled) return;
  try {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    ensurePianoAudioBus(ctx);
    syncPianoAuxBusGains(ctx);

    const now = ctx.currentTime;
    const fx = pianoState.fx;

    // Pesi normalizzati dei 5 timbri (se tutti a 0, fallback delicato su piano)
    let wPiano = (fx.piano || 0) / 100;
    const wArpa = (fx.arpa || 0) / 100;
    const wOrgano = (fx.organo || 0) / 100;
    const wCarillon = (fx.carillon || 0) / 100;
    const wSynth = (fx.synth || 0) / 100;
    const totalTimbre = wPiano + wArpa + wOrgano + wCarillon + wSynth;
    if (totalTimbre < 0.05) wPiano = 0.7;
    const norm = Math.max(1, totalTimbre * 0.72);

    const chorusAmt = (fx.chorus || 0) / 100;
    const vibratoAmt = (fx.vibrato || 0) / 100;
    const brilloAmt = (fx.brillo || 0) / 100;

    // Nodo filtro + uscita voce
    const voiceFilter = ctx.createBiquadFilter();
    voiceFilter.type = 'lowpass';
    const baseCut = Math.min(14000, keyObj.freq * (4.5 + brilloAmt * 11));
    voiceFilter.frequency.setValueAtTime(baseCut, now);
    if (brilloAmt > 0.05) {
      voiceFilter.Q.setValueAtTime(1.2 + brilloAmt * 7.5, now);
      voiceFilter.frequency.exponentialRampToValueAtTime(Math.max(420, keyObj.freq * 2.1), now + 0.55);
    } else {
      voiceFilter.Q.setValueAtTime(0.8, now);
    }

    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(0.001, now);
    voiceGain.gain.linearRampToValueAtTime(0.42 / norm, now + 0.012);
    const dur = 1.05 + wOrgano * 0.45 + wCarillon * 0.35;
    voiceGain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    voiceFilter.connect(voiceGain);
    voiceGain.connect(pianoState.masterComp || ctx.destination);
    if (pianoState.delayNode && (fx.eco || 0) > 0) voiceGain.connect(pianoState.delayNode);
    if (pianoState.reverbNode && (fx.riverbero || 0) > 0) voiceGain.connect(pianoState.reverbNode);

    // LFO Vibrato condiviso sulla nota (se attivo)
    let vibOsc = null;
    let vibGain = null;
    if (vibratoAmt > 0.04) {
      vibOsc = ctx.createOscillator();
      vibGain = ctx.createGain();
      vibOsc.type = 'sine';
      vibOsc.frequency.setValueAtTime(5.2 + vibratoAmt * 2.4, now);
      vibGain.gain.setValueAtTime(keyObj.freq * 0.018 * vibratoAmt, now);
      vibOsc.connect(vibGain);
      vibOsc.start(now);
      vibOsc.stop(now + dur + 0.05);
    }

    const addLayer = (type, freqMult, detuneCents, gainAmp, layerDur) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(keyObj.freq * freqMult, now);
      if (detuneCents) osc.detune.setValueAtTime(detuneCents, now);
      if (vibGain) vibGain.connect(osc.frequency);

      g.gain.setValueAtTime(gainAmp, now);
      g.gain.exponentialRampToValueAtTime(0.0008, now + layerDur);
      osc.connect(g);
      g.connect(voiceFilter);
      osc.start(now);
      osc.stop(now + layerDur + 0.04);
    };

    // 1) Pianoforte Gran Coda caldo
    if (wPiano > 0.02) {
      addLayer('triangle', 1, 0, 0.58 * wPiano, 0.95);
      addLayer('sine', 2, 1.5, 0.22 * wPiano, 0.52);
      addLayer('sine', 3, -1.5, 0.09 * wPiano, 0.28);
    }
    // 2) Arpa pizzicata brillante
    if (wArpa > 0.02) {
      addLayer('sawtooth', 1, 0, 0.34 * wArpa, 0.42);
      addLayer('triangle', 2, 3, 0.28 * wArpa, 0.26);
    }
    // 3) Organo magico (armoniche ricche)
    if (wOrgano > 0.02) {
      addLayer('sine', 1, 0, 0.36 * wOrgano, 1.35);
      addLayer('sine', 2, 0, 0.26 * wOrgano, 1.25);
      addLayer('square', 0.5, 0, 0.12 * wOrgano, 1.15);
    }
    // 4) Carillon / Campane cristalline
    if (wCarillon > 0.02) {
      addLayer('sine', 2, 0, 0.32 * wCarillon, 1.1);
      addLayer('sine', 3.98, 4, 0.18 * wCarillon, 0.72);
    }
    // 5) Synth Spaziale
    if (wSynth > 0.02) {
      addLayer('sawtooth', 1, -7, 0.26 * wSynth, 0.85);
      addLayer('sawtooth', 1, 7, 0.26 * wSynth, 0.85);
    }
    // 8) Chorus (raddoppio detunato morbido)
    if (chorusAmt > 0.04) {
      addLayer('triangle', 1, -13 * chorusAmt, 0.24 * chorusAmt, 0.95);
      addLayer('triangle', 1, 13 * chorusAmt, 0.24 * chorusAmt, 0.95);
    }
  } catch (_) {}
}

function updatePianoFxUI() {
  let activeCount = 0;
  PIANO_FX_LIST.forEach((fx) => {
    const val = Math.round(pianoState.fx[fx.id] || 0);
    if (val > 0) activeCount += 1;
    const card = document.getElementById(`piano-fx-card-${fx.id}`);
    if (!card) return;
    card.classList.toggle('is-on', val > 0);
    const pctEl = card.querySelector('.piano-fx-pct');
    if (pctEl) pctEl.textContent = `${val}%`;
    const rangeEl = card.querySelector('.piano-fx-range');
    if (rangeEl && Number(rangeEl.value) !== val) rangeEl.value = String(val);
    const toggleBtn = card.querySelector('.piano-fx-toggle');
    if (toggleBtn) toggleBtn.setAttribute('aria-pressed', val > 0 ? 'true' : 'false');
  });

  const badge = document.getElementById('piano-fx-active-badge');
  if (badge) {
    badge.innerHTML = `Effetti attivi: <strong>${activeCount} / 10</strong>`;
  }
}

function applyPianoPreset(presetKey) {
  const preset = PIANO_PRESETS[presetKey];
  if (!preset) return;
  PIANO_FX_LIST.forEach((fx) => {
    pianoState.fx[fx.id] = preset[fx.id] ?? 0;
  });
  document.querySelectorAll('[data-piano-preset]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.pianoPreset === presetKey);
  });
  const morphVal = presetKey === 'pure' ? 0 : presetKey === 'magic' ? 35 : presetKey === 'space' ? 70 : 100;
  pianoState.morph = morphVal;
  const slider = document.getElementById('piano-morph-slider');
  const valEl = document.getElementById('piano-morph-value');
  if (slider) slider.value = String(morphVal);
  if (valEl) valEl.textContent = `${morphVal}%`;
  updatePianoFxUI();
}

function applyPianoMorphInterpolation(pct) {
  const t = Math.max(0, Math.min(1, pct / 100));
  pianoState.morph = Math.round(pct);
  const valEl = document.getElementById('piano-morph-value');
  if (valEl) valEl.textContent = `${pianoState.morph}%`;

  // Interpolazione continua a 3 tappe: Pure (0) -> Magic (0.35) -> Space (0.70) -> All 10 FX (1.0)
  let a, b, localT;
  if (t <= 0.35) {
    a = PIANO_PRESETS.pure; b = PIANO_PRESETS.magic; localT = t / 0.35;
  } else if (t <= 0.7) {
    a = PIANO_PRESETS.magic; b = PIANO_PRESETS.space; localT = (t - 0.35) / 0.35;
  } else {
    a = PIANO_PRESETS.space; b = PIANO_PRESETS.all10; localT = (t - 0.7) / 0.3;
  }

  PIANO_FX_LIST.forEach((fx) => {
    const va = a[fx.id] || 0;
    const vb = b[fx.id] || 0;
    pianoState.fx[fx.id] = Math.round(va + (vb - va) * localT);
  });

  document.querySelectorAll('[data-piano-preset]').forEach((btn) => btn.classList.remove('is-active'));
  updatePianoFxUI();
}

function scrollPianoToOctave(pos = 'mid') {
  const scrollEl = document.getElementById('piano-keyboard-scroll');
  if (!scrollEl) return;
  const maxScroll = Math.max(0, scrollEl.scrollWidth - scrollEl.clientWidth);
  if (pos === 'low') scrollEl.scrollTo({ left: 0, behavior: 'smooth' });
  else if (pos === 'high') scrollEl.scrollTo({ left: maxScroll, behavior: 'smooth' });
  else scrollEl.scrollTo({ left: Math.round(maxScroll * 0.45), behavior: 'smooth' });

  ['low', 'mid', 'high'].forEach((k) => {
    const btn = document.getElementById(`btn-piano-oct-${k}`);
    if (btn) btn.classList.toggle('is-active', k === pos);
  });
}

function triggerPianoKeyElement(keyEl, keyObj) {
  if (!keyEl || !keyObj) return;
  keyEl.classList.add('is-pressed');
  playPianoRealNote(keyObj);
  setTimeout(() => keyEl.classList.remove('is-pressed'), 210);
}

function renderPianoFxRack() {
  const grid = document.getElementById('piano-fx-grid');
  if (!grid) return;
  grid.innerHTML = '';

  PIANO_FX_LIST.forEach((fx) => {
    const card = document.createElement('div');
    card.className = 'piano-fx-card';
    card.id = `piano-fx-card-${fx.id}`;
    card.style.setProperty('--fx-color', fx.color);
    card.style.setProperty('--fx-glow', fx.glow);

    card.innerHTML = `
      <button type="button" class="piano-fx-toggle" id="btn-piano-fx-${fx.id}" aria-pressed="${fx.defaultVal > 0 ? 'true' : 'false'}">
        <span class="piano-fx-name">${fx.emoji} ${fx.name}</span>
        <span class="piano-fx-pct">${fx.defaultVal}%</span>
      </button>
      <input
        type="range"
        class="piano-fx-range"
        id="range-piano-fx-${fx.id}"
        min="0"
        max="100"
        value="${fx.defaultVal}"
        aria-label="Intensità effetto ${fx.name}"
      />
    `;

    card.querySelector(`#btn-piano-fx-${fx.id}`).addEventListener('click', () => {
      pianoState.fx[fx.id] = (pianoState.fx[fx.id] || 0) > 0 ? 0 : 70;
      document.querySelectorAll('[data-piano-preset]').forEach((b) => b.classList.remove('is-active'));
      updatePianoFxUI();
    });

    card.querySelector(`#range-piano-fx-${fx.id}`).addEventListener('input', (e) => {
      pianoState.fx[fx.id] = Number(e.target.value);
      document.querySelectorAll('[data-piano-preset]').forEach((b) => b.classList.remove('is-active'));
      updatePianoFxUI();
    });

    grid.appendChild(card);
  });

  updatePianoFxUI();
}

function renderPianoKeyboard() {
  const kb = document.getElementById('piano-keyboard');
  if (!kb) return;
  kb.innerHTML = '';

  pianoState.keys = buildPiano37Keys();
  const whiteCount = pianoState.keys.filter((k) => !k.isBlack).length; // 22

  // 1) Prima i 22 tasti bianchi
  pianoState.keys.filter((k) => !k.isBlack).forEach((k) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `piano-key-white${k.semi === 0 ? ' is-c-note' : ''}`;
    btn.id = `piano-key-${k.midi}`;
    btn.dataset.midi = String(k.midi);
    btn.setAttribute('aria-label', `Tasto ${k.label}`);
    btn.innerHTML = `<span class="piano-key-label">${k.label}</span>${k.pcKey ? `<span class="piano-key-hint">${k.pcKey}</span>` : ''}`;
    kb.appendChild(btn);
  });

  // 2) Poi i 15 tasti neri posizionati esattamente tra i tasti bianchi
  pianoState.keys.filter((k) => k.isBlack).forEach((k) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'piano-key-black';
    btn.id = `piano-key-${k.midi}`;
    btn.dataset.midi = String(k.midi);
    btn.style.left = `calc((${k.whiteIdx} * (100% / ${whiteCount})) - ((100% / ${whiteCount}) * 0.32))`;
    btn.setAttribute('aria-label', `Tasto ${k.label}`);
    btn.innerHTML = `<span class="piano-key-label">${k.label.replace(/\d+$/, '')}</span>`;
    kb.appendChild(btn);
  });

  // Gestione polyphonic touch + glissando fluida su tutti i 37 tasti
  const getKeyFromPoint = (clientX, clientY) => {
    const el = document.elementFromPoint(clientX, clientY);
    if (!el) return null;
    const keyBtn = el.closest('.piano-key-black, .piano-key-white');
    if (!keyBtn || !kb.contains(keyBtn)) return null;
    const midi = Number(keyBtn.dataset.midi);
    const keyObj = pianoState.keys.find((k) => k.midi === midi);
    return keyObj ? { keyBtn, keyObj } : null;
  };

  kb.addEventListener('pointerdown', (e) => {
    const found = getKeyFromPoint(e.clientX, e.clientY);
    if (!found) return;
    e.preventDefault();
    pianoState.pointerDown = true;
    pianoState.lastGlissMidi = found.keyObj.midi;
    triggerPianoKeyElement(found.keyBtn, found.keyObj);
  });

  kb.addEventListener('pointermove', (e) => {
    if (!pianoState.pointerDown) return;
    const found = getKeyFromPoint(e.clientX, e.clientY);
    if (!found || found.keyObj.midi === pianoState.lastGlissMidi) return;
    pianoState.lastGlissMidi = found.keyObj.midi;
    triggerPianoKeyElement(found.keyBtn, found.keyObj);
  });

  const endPianoPointer = () => {
    pianoState.pointerDown = false;
    pianoState.lastGlissMidi = null;
  };
  window.addEventListener('pointerup', endPianoPointer);
  window.addEventListener('pointercancel', endPianoPointer);
}

function initSoloPianoGame() {
  if (!document.getElementById('piano-keyboard')) return;

  renderPianoFxRack();
  renderPianoKeyboard();

  // Preset rapidi
  document.querySelectorAll('[data-piano-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyPianoPreset(btn.dataset.pianoPreset);
    });
  });

  // Slider Morph Globale
  const morphSlider = document.getElementById('piano-morph-slider');
  if (morphSlider) {
    morphSlider.addEventListener('input', (e) => {
      applyPianoMorphInterpolation(Number(e.target.value));
    });
  }

  // Mix Casuale fino a 10 effetti
  const rndBtn = document.getElementById('btn-piano-fx-random');
  if (rndBtn) {
    rndBtn.addEventListener('click', () => {
      PIANO_FX_LIST.forEach((fx) => {
        const active = Math.random() < 0.7;
        pianoState.fx[fx.id] = active ? Math.round(25 + Math.random() * 70) : 0;
      });
      // Garantisci almeno 2 effetti attivi
      if (PIANO_FX_LIST.filter((f) => pianoState.fx[f.id] > 0).length < 2) {
        pianoState.fx.piano = 75;
        pianoState.fx.riverbero = 55;
      }
      document.querySelectorAll('[data-piano-preset]').forEach((b) => b.classList.remove('is-active'));
      updatePianoFxUI();
      // Suona una nota di anteprima (Do4)
      const c4 = pianoState.keys.find((k) => k.midi === 60);
      if (c4) triggerPianoKeyElement(document.getElementById('piano-key-60'), c4);
    });
  }

  // Pulsanti ottava rapida (mobile)
  const lowBtn = document.getElementById('btn-piano-oct-low');
  const midBtn = document.getElementById('btn-piano-oct-mid');
  const highBtn = document.getElementById('btn-piano-oct-high');
  if (lowBtn) lowBtn.addEventListener('click', () => scrollPianoToOctave('low'));
  if (midBtn) midBtn.addEventListener('click', () => scrollPianoToOctave('mid'));
  if (highBtn) highBtn.addEventListener('click', () => scrollPianoToOctave('high'));

  // Suono da tastiera PC quando il pannello pianoforte è visibile
  window.addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const panel = document.getElementById('panel-pianoforte');
    if (!panel || !panel.classList.contains('is-visible')) return;
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    const midi = PIANO_PC_KEYMAP[e.key.toLowerCase()];
    if (!midi) return;
    const keyObj = pianoState.keys.find((k) => k.midi === midi);
    if (keyObj) {
      triggerPianoKeyElement(document.getElementById(`piano-key-${midi}`), keyObj);
    }
  });
}

/* ==========================================================================
   ATTIVITÀ 17: 🧍 Il Corpo Umano (14 Parti, Raggi-X Organi & Quiz!)
   ========================================================================== */

const CORPO_PARTS = [
  { id: 'testa',    name: 'La Testa',     short: 'Testa',    emoji: '😊', organ: false, sfx: 'pop',   desc: 'La testa sta in cima al corpo e protegge il nostro super cervello! Ci aiuta a guardare intorno e annuire.' },
  { id: 'cervello', name: 'Il Cervello',  short: 'Cervello', emoji: '🧠', organ: true,  sfx: 'magic', desc: 'Dentro la testa c’è il cervello: è il capitano del corpo! Ci fa pensare, sognare, ricordare e imparare cose nuove.' },
  { id: 'occhi',    name: 'Gli Occhi',    short: 'Occhi',    emoji: '👀', organ: false, sfx: 'blink', desc: 'Con i due occhi vediamo tutti i colori dell’arcobaleno, i dinosauri, mamma, papà e le stelle nel cielo!' },
  { id: 'orecchie', name: 'Le Orecchie',  short: 'Orecchie', emoji: '👂', organ: false, sfx: 'chime', desc: 'Le orecchie ascoltano la musica, il canto degli uccellini, le favole della buonanotte e le risate!' },
  { id: 'naso',     name: 'Il Naso',      short: 'Naso',     emoji: '👃', organ: false, sfx: 'pop',   desc: 'Con il naso sentiamo il profumo dei fiori e della pizza calda, e facciamo entrare aria pulita!' },
  { id: 'bocca',    name: 'La Bocca',     short: 'Bocca',    emoji: '👄', organ: false, sfx: 'chime', desc: 'La bocca serve per sorridere, cantare canzoncine, parlare, mandare baci e gustare i cibi buoni!' },
  { id: 'spalle',   name: 'Le Spalle',    short: 'Spalle',   emoji: '💪', organ: false, sfx: 'pop',   desc: 'Le spalle collegano le braccia al corpo e ci danno forza per sollevare lo zainetto e fare grandi abbracci!' },
  { id: 'cuore',    name: 'Il Cuore',     short: 'Cuore',    emoji: '❤️', organ: true,  sfx: 'heart', desc: 'Tu-tum, tu-tum! Il cuore batte giorno e notte dentro il petto e manda energia a tutto il corpo!' },
  { id: 'polmoni',  name: 'I Polmoni',    short: 'Polmoni',  emoji: '🫁', organ: true,  sfx: 'breath',desc: 'I polmoni sono come due palloncini soffici: si gonfiano quando inspiriamo aria fresca e ci danno fiato per correre!' },
  { id: 'pancia',   name: 'La Pancia',    short: 'Pancia',   emoji: '🍽️', organ: true,  sfx: 'belly', desc: 'Dentro la pancia c’è lo stomaco: trasforma frutta, pasta e merende in super energia per giocare tutto il giorno!' },
  { id: 'braccia',  name: 'Le Braccia',   short: 'Braccia',  emoji: '🙆', organ: false, sfx: 'pop',   desc: 'Con le braccia possiamo salutare, nuotare in piscina, lanciare la palla e abbracciare forte chi amiamo!' },
  { id: 'mani',     name: 'Le Mani',      short: 'Mani',     emoji: '🖐️', organ: false, sfx: 'clap',  desc: 'Abbiamo due mani e dieci dita magiche per disegnare, suonare il pianoforte, costruire torri e battere il cinque!' },
  { id: 'gambe',    name: 'Le Gambe',     short: 'Gambe',    emoji: '🦵', organ: false, sfx: 'boing', desc: 'Le gambe e le ginocchia ci fanno correre veloci, saltare in alto come canguri e andare in bicicletta!' },
  { id: 'piedi',    name: 'I Piedi',      short: 'Piedi',    emoji: '🦶', organ: false, sfx: 'stomp', desc: 'I piedi ci tengono in equilibrio, ci fanno ballare, camminare sulla sabbia e tirare rigori da campioni!' }
];

const corpoState = {
  mode: 'explore', // 'explore' | 'quiz'
  xray: false,
  selectedId: null,
  discovered: new Set(),
  quizTarget: null
};

function playCorpoSfx(kind = 'pop') {
  if (!sfxEnabled) return;
  try {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const tone = (t, f1, f2, dur, type = 'sine', amp = 0.2) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f1, t);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, f2), t + dur);
      g.gain.setValueAtTime(amp, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    };

    if (kind === 'heart') {
      // Tu-tum! Battito del cuore
      tone(now, 115, 52, 0.12, 'sine', 0.34);
      tone(now + 0.16, 138, 58, 0.14, 'sine', 0.28);
    } else if (kind === 'breath') {
      // Soffio dolce dei polmoni
      const len = Math.floor(ctx.sampleRate * 0.42);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = Math.sin((i / len) * Math.PI);
        data[i] = (Math.random() * 2 - 1) * env * 0.35;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const flt = ctx.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(650, now);
      flt.frequency.linearRampToValueAtTime(1100, now + 0.22);
      flt.frequency.linearRampToValueAtTime(520, now + 0.42);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.24, now);
      src.connect(flt).connect(g).connect(ctx.destination);
      src.start(now);
    } else if (kind === 'magic') {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(now + i * 0.055, f, f * 1.02, 0.16, 'triangle', 0.14));
    } else if (kind === 'boing') {
      tone(now, 240, 620, 0.22, 'triangle', 0.24);
    } else if (kind === 'belly') {
      tone(now, 190, 290, 0.14, 'sine', 0.2);
      tone(now + 0.13, 250, 160, 0.16, 'sine', 0.18);
    } else if (kind === 'stomp') {
      tone(now, 150, 65, 0.14, 'triangle', 0.28);
    } else if (kind === 'clap') {
      tone(now, 900, 420, 0.06, 'triangle', 0.2);
      tone(now + 0.08, 1020, 480, 0.06, 'triangle', 0.2);
    } else if (kind === 'chime') {
      tone(now, 659.25, 880, 0.18, 'sine', 0.2);
    } else {
      tone(now, 480, 740, 0.12, 'sine', 0.2);
    }
  } catch (_) {}
}

function renderCorpoSvg() {
  const wrap = document.getElementById('corpo-svg-wrap');
  const stage = document.getElementById('corpo-stage-card');
  if (!wrap) return;
  if (stage) stage.classList.toggle('is-xray', corpoState.xray);

  const skin = corpoState.xray ? 'rgba(56, 189, 248, 0.22)' : '#FDE2C4';
  const skinStroke = corpoState.xray ? '#38BDF8' : '#D99B66';
  const shirt = corpoState.xray ? 'rgba(30, 58, 138, 0.35)' : '#38BDF8';
  const shorts = corpoState.xray ? 'rgba(30, 58, 138, 0.35)' : '#F59E0B';
  const shoe = corpoState.xray ? '#0EA5E9' : '#EF4444';
  const sel = (id) => (corpoState.selectedId === id ? ' is-selected' : '');

  wrap.innerHTML = `
    <svg class="corpo-svg" viewBox="0 0 320 470" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Figura interattiva del corpo umano">
      <!-- Capelli & Testa -->
      <g class="corpo-hit${sel('testa')}" data-corpo-part="testa">
        <circle cx="160" cy="76" r="46" fill="${skin}" stroke="${skinStroke}" stroke-width="4" />
        <path d="M116 68 C118 28 202 28 204 68 C192 48 128 48 116 68 Z" fill="${corpoState.xray ? 'rgba(148,163,184,0.3)' : '#6B3E26'}" />
      </g>

      <!-- Orecchie -->
      <g class="corpo-hit${sel('orecchie')}" data-corpo-part="orecchie">
        <circle cx="111" cy="78" r="11" fill="${skin}" stroke="${skinStroke}" stroke-width="3.5" />
        <circle cx="209" cy="78" r="11" fill="${skin}" stroke="${skinStroke}" stroke-width="3.5" />
      </g>

      <!-- Occhi -->
      <g class="corpo-hit${sel('occhi')}" data-corpo-part="occhi">
        <circle cx="143" cy="73" r="8" fill="#FFFFFF" stroke="#1E293B" stroke-width="2" />
        <circle cx="144" cy="73" r="4.2" fill="#1E293B" />
        <circle cx="146" cy="71" r="1.6" fill="#FFFFFF" />
        <circle cx="177" cy="73" r="8" fill="#FFFFFF" stroke="#1E293B" stroke-width="2" />
        <circle cx="176" cy="73" r="4.2" fill="#1E293B" />
        <circle cx="178" cy="71" r="1.6" fill="#FFFFFF" />
      </g>

      <!-- Naso -->
      <g class="corpo-hit${sel('naso')}" data-corpo-part="naso">
        <ellipse cx="160" cy="85" rx="6" ry="5" fill="${corpoState.xray ? '#7DD3FC' : '#F4A261'}" />
      </g>

      <!-- Bocca -->
      <g class="corpo-hit${sel('bocca')}" data-corpo-part="bocca">
        <path d="M144 97 Q160 112 176 97" fill="none" stroke="#E11D48" stroke-width="4.5" stroke-linecap="round" />
      </g>

      <!-- Collo & Busto -->
      <rect x="148" y="120" width="24" height="18" rx="8" fill="${skin}" stroke="${skinStroke}" stroke-width="3" />

      <!-- Spalle -->
      <g class="corpo-hit${sel('spalle')}" data-corpo-part="spalle">
        <rect x="96" y="134" width="128" height="32" rx="16" fill="${shirt}" stroke="${corpoState.xray ? '#38BDF8' : '#0284C7'}" stroke-width="3.5" />
      </g>

      <!-- Braccia -->
      <g class="corpo-hit${sel('braccia')}" data-corpo-part="braccia">
        <rect x="64" y="146" width="32" height="92" rx="16" transform="rotate(14 80 190)" fill="${skin}" stroke="${skinStroke}" stroke-width="3.5" />
        <rect x="224" y="146" width="32" height="92" rx="16" transform="rotate(-14 240 190)" fill="${skin}" stroke="${skinStroke}" stroke-width="3.5" />
      </g>

      <!-- Mani -->
      <g class="corpo-hit${sel('mani')}" data-corpo-part="mani">
        <circle cx="62" cy="242" r="18" fill="${skin}" stroke="${skinStroke}" stroke-width="3.5" />
        <circle cx="258" cy="242" r="18" fill="${skin}" stroke="${skinStroke}" stroke-width="3.5" />
      </g>

      <!-- Maglietta / Torace -->
      <rect x="108" y="148" width="104" height="118" rx="26" fill="${shirt}" stroke="${corpoState.xray ? '#38BDF8' : '#0284C7'}" stroke-width="3.5" />

      <!-- Pancia / Stomaco -->
      <g class="corpo-hit${sel('pancia')}" data-corpo-part="pancia">
        <ellipse cx="160" cy="236" rx="34" ry="22" fill="${corpoState.xray ? '#FB923C' : 'rgba(255,255,255,0.28)'}" stroke="${corpoState.xray ? '#FDE047' : 'rgba(255,255,255,0.55)'}" stroke-width="2.5" />
        ${corpoState.xray ? '<text x="160" y="241" text-anchor="middle" font-size="14" font-weight="800" fill="#FFFFFF">🍽️</text>' : ''}
      </g>

      <!-- Pantaloncini -->
      <rect x="110" y="262" width="100" height="44" rx="14" fill="${shorts}" stroke="${corpoState.xray ? '#38BDF8' : '#D97706'}" stroke-width="3.5" />

      <!-- Gambe & Ginocchia -->
      <g class="corpo-hit${sel('gambe')}" data-corpo-part="gambe">
        <rect x="116" y="302" width="34" height="112" rx="16" fill="${skin}" stroke="${skinStroke}" stroke-width="3.5" />
        <rect x="170" y="302" width="34" height="112" rx="16" fill="${skin}" stroke="${skinStroke}" stroke-width="3.5" />
        <circle cx="133" cy="358" r="10" fill="rgba(245, 158, 11, 0.25)" />
        <circle cx="187" cy="358" r="10" fill="rgba(245, 158, 11, 0.25)" />
      </g>

      <!-- Piedi / Scarpette -->
      <g class="corpo-hit${sel('piedi')}" data-corpo-part="piedi">
        <ellipse cx="126" cy="426" rx="26" ry="15" fill="${shoe}" stroke="#FFFFFF" stroke-width="3" />
        <ellipse cx="194" cy="426" rx="26" ry="15" fill="${shoe}" stroke="#FFFFFF" stroke-width="3" />
      </g>

      <!-- Organi Interni (sempre visibili in Raggi-X, o piccolo cuore sul petto in vista normale) -->
      ${corpoState.xray ? `
        <g class="corpo-hit${sel('cervello')}" data-corpo-part="cervello">
          <ellipse cx="160" cy="54" rx="26" ry="18" fill="#F472B6" stroke="#FCE7F3" stroke-width="2.5" />
          <path d="M144 54 Q152 46 160 54 Q168 46 176 54" fill="none" stroke="#831843" stroke-width="2.5" stroke-linecap="round" />
        </g>
        <g class="corpo-hit corpo-organ-lungs${sel('polmoni')}" data-corpo-part="polmoni">
          <ellipse cx="136" cy="186" rx="19" ry="26" fill="#60A5FA" stroke="#DBEAFE" stroke-width="2.5" />
          <ellipse cx="184" cy="186" rx="19" ry="26" fill="#60A5FA" stroke="#DBEAFE" stroke-width="2.5" />
        </g>
      ` : ''}

      <g class="corpo-hit corpo-organ-heart${sel('cuore')}" data-corpo-part="cuore">
        <path d="M168 202 C152 190 144 176 154 168 C161 163 166 168 168 172 C170 168 175 163 182 168 C192 176 184 190 168 202 Z" fill="#EF4444" stroke="#FFFFFF" stroke-width="2.5" />
      </g>
    </svg>
  `;

  wrap.querySelectorAll('[data-corpo-part]').forEach((el) => {
    el.addEventListener('click', () => handleCorpoPartClick(el.dataset.corpoPart));
  });
}

function renderCorpoPartsGrid() {
  const grid = document.getElementById('corpo-parts-grid');
  if (!grid) return;
  grid.innerHTML = '';

  CORPO_PARTS.forEach((part) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'corpo-part-pill';
    btn.id = `btn-corpo-part-${part.id}`;
    btn.dataset.corpoPart = part.id;
    btn.classList.toggle('is-discovered', corpoState.discovered.has(part.id));
    btn.classList.toggle('is-selected', corpoState.selectedId === part.id);
    btn.innerHTML = `<span aria-hidden="true">${part.emoji}</span><span>${part.short}</span>`;
    btn.addEventListener('click', () => handleCorpoPartClick(part.id));
    grid.appendChild(btn);
  });

  const countEl = document.getElementById('corpo-discovered-count');
  if (countEl) countEl.textContent = String(corpoState.discovered.size);
}

function pickNextCorpoQuizTarget() {
  const pool = CORPO_PARTS.filter((p) => !corpoState.quizTarget || p.id !== corpoState.quizTarget.id);
  const next = pool[Math.floor(Math.random() * pool.length)] || CORPO_PARTS[0];
  corpoState.quizTarget = next;

  // Se la domanda è un organo interno, accendi automaticamente i Raggi-X così il bimbo lo vede!
  if (next.organ && !corpoState.xray) {
    corpoState.xray = true;
    const xBtn = document.getElementById('btn-corpo-xray');
    if (xBtn) {
      xBtn.classList.add('is-active');
      xBtn.setAttribute('aria-pressed', 'true');
    }
    renderCorpoSvg();
  }

  const promptEl = document.getElementById('corpo-quiz-prompt');
  if (promptEl) {
    promptEl.innerHTML = `🎯 Tocca: <strong>${next.emoji} ${next.name}</strong>!`;
  }
  speakItalian(`Dov'è ${next.name.toLowerCase()}? Toccalo sul corpo!`);
}

function handleCorpoPartClick(partId) {
  const part = CORPO_PARTS.find((p) => p.id === partId);
  if (!part) return;

  corpoState.selectedId = part.id;
  corpoState.discovered.add(part.id);

  const emojiEl = document.getElementById('corpo-info-emoji');
  const titleEl = document.getElementById('corpo-info-title');
  const descEl = document.getElementById('corpo-info-desc');
  if (emojiEl) emojiEl.textContent = part.emoji;
  if (titleEl) titleEl.textContent = part.name;
  if (descEl) descEl.textContent = part.desc;

  playCorpoSfx(part.sfx);

  if (corpoState.mode === 'quiz' && corpoState.quizTarget) {
    if (part.id === corpoState.quizTarget.id) {
      addStar(1);
      playMelody([523.25, 659.25, 783.99, 1046.5]);
      speakItalian(`Bravissimo! È proprio ${part.name.toLowerCase()}! ${part.desc}`);
      scheduleContinuousAdvance('corpo', 2300, () => {
        if (corpoState.mode === 'quiz') pickNextCorpoQuizTarget();
      });
    } else {
      playMarimbaNote(293.66, 0, 0.22);
      speakItalian(`Questo è ${part.name.toLowerCase()}! Prova a trovare ${corpoState.quizTarget.name.toLowerCase()}!`);
    }
  } else {
    speakItalian(`${part.name}! ${part.desc}`);
  }

  renderCorpoSvg();
  renderCorpoPartsGrid();
}

function setCorpoMode(mode) {
  corpoState.mode = mode;
  clearContinuousGameTimer();

  const expBtn = document.getElementById('btn-corpo-mode-explore');
  const quizBtn = document.getElementById('btn-corpo-mode-quiz');
  const banner = document.getElementById('corpo-quiz-banner');
  if (expBtn) expBtn.classList.toggle('is-active', mode === 'explore');
  if (quizBtn) quizBtn.classList.toggle('is-active', mode === 'quiz');
  if (banner) banner.hidden = mode !== 'quiz';

  if (mode === 'quiz') {
    pickNextCorpoQuizTarget();
  }
}

function initCorpoUmanoGame() {
  if (!document.getElementById('corpo-svg-wrap')) return;

  renderCorpoSvg();
  renderCorpoPartsGrid();

  const expBtn = document.getElementById('btn-corpo-mode-explore');
  const quizBtn = document.getElementById('btn-corpo-mode-quiz');
  const xrayBtn = document.getElementById('btn-corpo-xray');
  const speakBtn = document.getElementById('btn-corpo-speak');
  const repeatBtn = document.getElementById('btn-corpo-quiz-repeat');

  if (expBtn) expBtn.addEventListener('click', () => setCorpoMode('explore'));
  if (quizBtn) quizBtn.addEventListener('click', () => setCorpoMode('quiz'));
  if (xrayBtn) {
    xrayBtn.addEventListener('click', () => {
      corpoState.xray = !corpoState.xray;
      xrayBtn.classList.toggle('is-active', corpoState.xray);
      xrayBtn.setAttribute('aria-pressed', corpoState.xray ? 'true' : 'false');
      playCorpoSfx('magic');
      renderCorpoSvg();
      speakItalian(corpoState.xray ? 'Raggi X accesi! Ora vedi il cervello, il cuore, i polmoni e lo stomaco!' : 'Vista esterna del corpo!');
    });
  }
  if (speakBtn) {
    speakBtn.addEventListener('click', () => {
      const part = CORPO_PARTS.find((p) => p.id === corpoState.selectedId) || CORPO_PARTS[0];
      playCorpoSfx(part.sfx);
      speakItalian(`${part.name}! ${part.desc}`);
    });
  }
  if (repeatBtn) {
    repeatBtn.addEventListener('click', () => {
      if (corpoState.quizTarget) {
        speakItalian(`Tocca ${corpoState.quizTarget.name.toLowerCase()}!`);
      }
    });
  }
}

/* ==========================================================================
   ATTIVITÀ 18: 🃏 Memory Magico (Dinosauri, Animali, Frutta • 8 o 12 Carte)
   ========================================================================== */

const MEMORY_THEMES = {
  dino: [
    { id: 'bronto',  emoji: '🦕', label: 'Bronto' },
    { id: 'trex',    emoji: '🦖', label: 'T-Rex' },
    { id: 'uovo',    emoji: '🥚', label: 'Uovo' },
    { id: 'vulcano', emoji: '🌋', label: 'Vulcano' },
    { id: 'palma',   emoji: '🌴', label: 'Palma' },
    { id: 'stella',  emoji: '⭐', label: 'Stella' }
  ],
  animali: [
    { id: 'leone',    emoji: '🦁', label: 'Leone' },
    { id: 'elefante', emoji: '🐘', label: 'Elefante' },
    { id: 'cane',     emoji: '🐶', label: 'Cagnolino' },
    { id: 'gatto',    emoji: '🐱', label: 'Gattino' },
    { id: 'balena',   emoji: '🐳', label: 'Balena' },
    { id: 'farfalla', emoji: '🦋', label: 'Farfalla' }
  ],
  frutta: [
    { id: 'fragola',  emoji: '🍓', label: 'Fragola' },
    { id: 'banana',   emoji: '🍌', label: 'Banana' },
    { id: 'anguria',  emoji: '🍉', label: 'Anguria' },
    { id: 'mela',     emoji: '🍎', label: 'Mela' },
    { id: 'uva',      emoji: '🍇', label: 'Uva' },
    { id: 'gelato',   emoji: '🍦', label: 'Gelato' }
  ]
};

const memoryState = {
  theme: 'dino',
  size: 8, // 8 (4 coppie) o 12 (6 coppie)
  cards: [],
  flippedIndices: [],
  matchedCount: 0,
  moves: 0,
  locked: false
};

function updateMemoryStatsUI() {
  const foundEl = document.getElementById('memory-pairs-found');
  const totalEl = document.getElementById('memory-pairs-total');
  const movesEl = document.getElementById('memory-moves-count');
  if (foundEl) foundEl.textContent = String(memoryState.matchedCount);
  if (totalEl) totalEl.textContent = `/${memoryState.size / 2}`;
  if (movesEl) movesEl.textContent = String(memoryState.moves);
}

function renderMemoryBoard() {
  const grid = document.getElementById('memory-board-grid');
  if (!grid) return;
  grid.innerHTML = '';

  memoryState.cards.forEach((card, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'memory-card';
    btn.id = `memory-card-${idx}`;
    btn.dataset.cardIdx = String(idx);
    btn.classList.toggle('is-flipped', card.flipped);
    btn.classList.toggle('is-matched', card.matched);
    btn.setAttribute('aria-label', card.flipped || card.matched ? `Carta ${card.label}` : `Carta coperta ${idx + 1}`);
    btn.innerHTML = `
      <span class="memory-card-inner">
        <span class="memory-card-face memory-card-back" aria-hidden="true">❓</span>
        <span class="memory-card-face memory-card-front">
          <span class="memory-card-emoji" aria-hidden="true">${card.emoji}</span>
          <span class="memory-card-label">${card.label}</span>
        </span>
      </span>
    `;
    btn.addEventListener('click', () => flipMemoryCard(idx));
    grid.appendChild(btn);
  });

  updateMemoryStatsUI();
}

function startMemoryRound() {
  clearContinuousGameTimer();
  const winBanner = document.getElementById('memory-win-banner');
  if (winBanner) winBanner.hidden = true;

  const pool = (MEMORY_THEMES[memoryState.theme] || MEMORY_THEMES.dino).slice(0, memoryState.size / 2);
  const deck = [...pool, ...pool].map((item, idx) => ({
    uid: idx,
    pairId: item.id,
    emoji: item.emoji,
    label: item.label,
    flipped: false,
    matched: false
  }));

  // Shuffle Fisher-Yates
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  memoryState.cards = deck;
  memoryState.flippedIndices = [];
  memoryState.matchedCount = 0;
  memoryState.moves = 0;
  memoryState.locked = false;

  renderMemoryBoard();
}

function flipMemoryCard(idx) {
  if (memoryState.locked) return;
  const card = memoryState.cards[idx];
  if (!card || card.flipped || card.matched) return;

  card.flipped = true;
  memoryState.flippedIndices.push(idx);
  playMarimbaNote(523.25 + (idx % 6) * 55, 0, 0.14);
  renderMemoryBoard();

  if (memoryState.flippedIndices.length < 2) return;

  memoryState.moves += 1;
  updateMemoryStatsUI();
  const [i1, i2] = memoryState.flippedIndices;
  const c1 = memoryState.cards[i1];
  const c2 = memoryState.cards[i2];

  if (c1.pairId === c2.pairId) {
    c1.matched = true;
    c2.matched = true;
    memoryState.matchedCount += 1;
    memoryState.flippedIndices = [];
    addStar(1);
    playMelody([587.33, 783.99, 1046.5]);
    renderMemoryBoard();

    if (memoryState.matchedCount === memoryState.size / 2) {
      const winBanner = document.getElementById('memory-win-banner');
      if (winBanner) winBanner.hidden = false;
      speakItalian('Evviva! Hai trovato tutte le coppie del Memory! Adesso cambiamo tema!');
      const order = ['dino', 'animali', 'frutta'];
      const nextTheme = order[(order.indexOf(memoryState.theme) + 1) % order.length];
      scheduleContinuousAdvance('memory', 2400, () => {
        memoryState.theme = nextTheme;
        document.querySelectorAll('[data-mem-theme]').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.memTheme === nextTheme);
        });
        startMemoryRound();
      });
    }
  } else {
    memoryState.locked = true;
    setTimeout(() => {
      c1.flipped = false;
      c2.flipped = false;
      memoryState.flippedIndices = [];
      memoryState.locked = false;
      renderMemoryBoard();
    }, 760);
  }
}

function initMemoryGame() {
  if (!document.getElementById('memory-board-grid')) return;

  document.querySelectorAll('[data-mem-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      memoryState.theme = btn.dataset.memTheme || 'dino';
      document.querySelectorAll('[data-mem-theme]').forEach((b) => b.classList.toggle('is-active', b === btn));
      playMarimbaNote(587.33, 0, 0.16);
      startMemoryRound();
    });
  });

  document.querySelectorAll('[data-mem-size]').forEach((btn) => {
    btn.addEventListener('click', () => {
      memoryState.size = Number(btn.dataset.memSize) || 8;
      document.querySelectorAll('[data-mem-size]').forEach((b) => b.classList.toggle('is-active', b === btn));
      playMarimbaNote(659.25, 0, 0.16);
      startMemoryRound();
    });
  });

  const restartBtn = document.getElementById('btn-mem-restart');
  if (restartBtn) {
    restartBtn.addEventListener('click', () => {
      playMarimbaNote(523.25, 0, 0.16);
      startMemoryRound();
    });
  }

  startMemoryRound();
}

/* ==========================================================================
   ATTIVITÀ 19: 🌍 Mappamondo Magico — 6 Continenti & 18 Nazioni Quiz!
   ========================================================================== */

const WORLD_CONTINENTS = [
  {
    id: 'europa', name: 'Europa', emoji: '🇪🇺', color: '#3B82F6', labelX: 432, labelY: 138,
    desc: 'L’Europa è il continente dove si trova l’Italia! È piena di castelli, musei, montagne innevate e città storiche.',
    path: 'M370 104 C382 82 418 70 452 78 C476 84 494 102 486 126 C478 144 454 156 430 156 C410 156 396 150 382 142 C368 134 362 118 370 104 Z'
  },
  {
    id: 'africa', name: 'Africa', emoji: '🦁', color: '#F59E0B', labelX: 438, labelY: 256,
    desc: 'L’Africa è il continente del sole, delle grandi piramidi d’Egitto e della savana dove vivono leoni, giraffe ed elefanti!',
    path: 'M382 178 C410 164 460 166 486 190 C506 210 506 254 486 294 C470 326 448 352 428 346 C408 340 400 302 390 272 C376 238 364 194 382 178 Z'
  },
  {
    id: 'asia', name: 'Asia', emoji: '🐼', color: '#EF4444', labelX: 616, labelY: 162,
    desc: 'L’Asia è il continente più grande del mondo! Qui vivono i panda giganti, si trova la Grande Muraglia e il Monte Everest!',
    path: 'M494 86 C540 62 630 62 696 92 C734 110 742 152 718 190 C694 226 640 244 584 234 C544 226 512 206 498 178 C484 148 480 102 494 86 Z'
  },
  {
    id: 'nordamerica', name: 'America del Nord', emoji: '🗽', color: '#22C55E', labelX: 168, labelY: 146,
    desc: 'L’America del Nord ha foreste immense con gli orsi, grattacieli altissimi, la Statua della Libertà e il Messico colorato!',
    path: 'M72 88 C110 62 194 62 246 88 C274 104 268 144 242 174 C218 202 198 224 180 228 C162 232 146 210 124 190 C90 164 52 114 72 88 Z'
  },
  {
    id: 'sudamerica', name: 'America del Sud', emoji: '🦜', color: '#10B981', labelX: 248, labelY: 314,
    desc: 'L’America del Sud ospita la foresta Amazzonica piena di pappagalli, le montagne Ande con i lama e i pinguini a sud!',
    path: 'M202 242 C226 232 272 246 292 278 C306 302 292 350 264 384 C244 408 224 410 218 386 C210 356 206 318 196 286 C188 264 188 248 202 242 Z'
  },
  {
    id: 'oceania', name: 'Oceania', emoji: '🦘', color: '#A855F7', labelX: 688, labelY: 326,
    desc: 'L’Oceania è circondata dall’oceano blu: in Australia saltano i canguri e i koala sugli alberi, e ci sono isole meravigliose!',
    path: 'M624 294 C652 274 712 278 738 302 C756 320 748 358 716 372 C682 386 636 374 620 350 C608 332 610 306 624 294 Z'
  }
];

const WORLD_COUNTRIES = [
  // Europa (4)
  { id: 'italia',      continent: 'europa',      name: 'Italia',        flag: '🇮🇹', capital: 'Roma',       x: 432, y: 138, desc: 'L’Italia ha la forma di uno stivale! È famosa nel mondo per la pizza, il gelato, il Colosseo e il mare bellissimo!' },
  { id: 'francia',     continent: 'europa',      name: 'Francia',       flag: '🇫🇷', capital: 'Parigi',     x: 400, y: 122, desc: 'In Francia c’è la altissima Torre Eiffel a Parigi, tanti castelli da fiaba e buonissimi croissant!' },
  { id: 'spagna',      continent: 'europa',      name: 'Spagna',        flag: '🇪🇸', capital: 'Madrid',     x: 382, y: 144, desc: 'La Spagna è piena di sole, spiagge calde, musica di chitarra e balli allegri come il flamenco!' },
  { id: 'regnounito',  continent: 'europa',      name: 'Regno Unito',   flag: '🇬🇧', capital: 'Londra',     x: 392, y: 98,  desc: 'Nel Regno Unito girano gli autobus rossi a due piani e suona il grande orologio Big Ben!' },
  // Africa (3)
  { id: 'egitto',      continent: 'africa',      name: 'Egitto',        flag: '🇪🇬', capital: 'Il Cairo',   x: 468, y: 196, desc: 'In Egitto ci sono le enormi Piramidi antiche, la Sfinge nel deserto e il lunghissimo fiume Nilo!' },
  { id: 'kenya',       continent: 'africa',      name: 'Kenya',         flag: '🇰🇪', capital: 'Nairobi',    x: 472, y: 266, desc: 'In Kenya si fanno i safari nella savana per salutare leoni, giraffe, zebre ed elefanti liberi!' },
  { id: 'marocco',     continent: 'africa',      name: 'Marocco',       flag: '🇲🇦', capital: 'Rabat',      x: 398, y: 192, desc: 'In Marocco ci sono mercati coloratissimi, dune dorate nel deserto e dolci cammelli!' },
  // Asia (3)
  { id: 'giappone',    continent: 'asia',        name: 'Giappone',      flag: '🇯🇵', capital: 'Tokyo',      x: 714, y: 142, desc: 'Il Giappone è la terra dei fiori di ciliegio rosa, dei treni super veloci, del Monte Fuji e del sushi!' },
  { id: 'cina',        continent: 'asia',        name: 'Cina',          flag: '🇨🇳', capital: 'Pechino',    x: 646, y: 156, desc: 'In Cina vivono i tenerissimi panda bianchi e neri che mangiano bambù vicino alla Grande Muraglia!' },
  { id: 'india',       continent: 'asia',        name: 'India',         flag: '🇮🇳', capital: 'Nuova Delhi',x: 580, y: 198, desc: 'L’India è famosa per i colori delle feste, gli elefanti decorati e lo splendido palazzo Taj Mahal!' },
  // America del Nord (3)
  { id: 'usa',         continent: 'nordamerica', name: 'Stati Uniti',   flag: '🇺🇸', capital: 'Washington', x: 172, y: 146, desc: 'Negli Stati Uniti ci sono la Statua della Libertà, grandi parchi naturali e i razzi spaziali della NASA!' },
  { id: 'canada',      continent: 'nordamerica', name: 'Canada',        flag: '🇨🇦', capital: 'Ottawa',     x: 162, y: 98,  desc: 'Il Canada ha la foglia d’acero rossa sulla bandiera, laghi azzurri, cascate enormi e tanti castori!' },
  { id: 'messico',     continent: 'nordamerica', name: 'Messico',       flag: '🇲🇽', capital: 'Città del Messico', x: 166, y: 196, desc: 'Il Messico è famoso per la musica allegra dei mariachi, i sombrero colorati e le antiche piramidi!' },
  // America del Sud (3)
  { id: 'brasile',     continent: 'sudamerica',  name: 'Brasile',       flag: '🇧🇷', capital: 'Brasilia',   x: 266, y: 294, desc: 'Il Brasile ha la grande foresta Amazzonica, pappagalli variopinti e tantissimi campi da calcio!' },
  { id: 'argentina',   continent: 'sudamerica',  name: 'Argentina',     flag: '🇦🇷', capital: 'Buenos Aires',x: 242, y: 364, desc: 'In Argentina si balla il tango, si ammirano ghiacciai azzurri e vivono simpatici pinguini!' },
  { id: 'peru',        continent: 'sudamerica',  name: 'Perù',          flag: '🇵🇪', capital: 'Lima',       x: 214, y: 304, desc: 'In Perù sulle montagne Ande passeggiano i lama soffici e c’è la città antica di Machu Picchu!' },
  // Oceania (2)
  { id: 'australia',   continent: 'oceania',     name: 'Australia',     flag: '🇦🇺', capital: 'Canberra',   x: 682, y: 326, desc: 'In Australia saltano i canguri col marsupio, dormono i koala sugli alberi e brilla la barriera corallina!' },
  { id: 'nuovazelanda',continent: 'oceania',     name: 'Nuova Zelanda', flag: '🇳🇿', capital: 'Wellington', x: 746, y: 368, desc: 'La Nuova Zelanda ha montagne verdi da favola, pecorelle soffici e il buffo uccellino Kiwi!' }
];

const worldMapState = {
  mode: 'explore', // 'explore' | 'continents' | 'countries'
  selectedContinentId: null,
  selectedCountryId: null,
  discovered: new Set(),
  quizTargetContinent: null,
  quizTargetCountry: null,
  quizChoices: []
};

function renderMappamondoSvg() {
  const wrap = document.getElementById('mappamondo-svg-wrap');
  if (!wrap) return;

  const continentsSvg = WORLD_CONTINENTS.map((c) => {
    const isSel = worldMapState.selectedContinentId === c.id;
    return `
      <g class="world-continent${isSel ? ' is-selected' : ''}" data-world-continent="${c.id}">
        <path d="${c.path}" fill="${c.color}" stroke="#FFFFFF" stroke-width="${isSel ? 5 : 3}" stroke-linejoin="round" opacity="0.94" />
        <text x="${c.labelX}" y="${c.labelY - 22}" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="14" font-weight="700" fill="#FFFFFF" stroke="#0F172A" stroke-width="3" paint-order="stroke">${c.name}</text>
      </g>
    `;
  }).join('');

  const pinsSvg = WORLD_COUNTRIES.map((country) => {
    const isSel = worldMapState.selectedCountryId === country.id;
    const isDisc = worldMapState.discovered.has(country.id);
    return `
      <g class="world-pin${isSel ? ' is-selected' : ''}" data-world-country="${country.id}">
        <circle cx="${country.x}" cy="${country.y}" r="${isSel ? 17 : 14}" fill="${isSel ? '#FDE047' : isDisc ? '#DCFCE7' : '#FFFFFF'}" stroke="#0F172A" stroke-width="2.5" />
        <text x="${country.x}" y="${country.y + 6}" text-anchor="middle" font-size="16">${country.flag}</text>
      </g>
    `;
  }).join('');

  wrap.innerHTML = `
    <svg class="world-map-svg" viewBox="0 0 820 440" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Mappamondo interattivo con 6 continenti e 18 nazioni">
      <!-- Linee morbide paralleli e meridiani -->
      <g stroke="rgba(255,255,255,0.2)" stroke-width="1.5" fill="none" stroke-dasharray="6 6">
        <line x1="20" y1="220" x2="800" y2="220" />
        <line x1="20" y1="115" x2="800" y2="115" />
        <line x1="20" y1="325" x2="800" y2="325" />
        <line x1="410" y1="20" x2="410" y2="420" />
      </g>
      <!-- Rosa dei venti -->
      <g transform="translate(56, 378)">
        <circle cx="0" cy="0" r="24" fill="rgba(15, 23, 42, 0.35)" stroke="#BAE6FD" stroke-width="2" />
        <text x="0" y="-10" text-anchor="middle" font-size="10" font-weight="800" fill="#FDE047">N</text>
        <text x="0" y="18" text-anchor="middle" font-size="10" font-weight="800" fill="#FFFFFF">S</text>
        <text x="14" y="4" text-anchor="middle" font-size="10" font-weight="800" fill="#FFFFFF">E</text>
        <text x="-14" y="4" text-anchor="middle" font-size="10" font-weight="800" fill="#FFFFFF">O</text>
        <text x="0" y="4" text-anchor="middle" font-size="13">🧭</text>
      </g>
      ${continentsSvg}
      ${worldMapState.mode === 'continents' ? '' : pinsSvg}
    </svg>
  `;

  wrap.querySelectorAll('[data-world-continent]').forEach((el) => {
    el.addEventListener('click', () => handleWorldContinentClick(el.dataset.worldContinent));
  });
  wrap.querySelectorAll('[data-world-country]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      handleWorldCountryClick(el.dataset.worldCountry);
    });
  });
}

function updateWorldInfoCard(flag, title, sub, desc) {
  const fEl = document.getElementById('world-info-flag');
  const tEl = document.getElementById('world-info-title');
  const sEl = document.getElementById('world-info-sub');
  const dEl = document.getElementById('world-info-desc');
  if (fEl) fEl.textContent = flag;
  if (tEl) tEl.textContent = title;
  if (sEl) sEl.textContent = sub;
  if (dEl) dEl.textContent = desc;
}

function renderWorldChoices() {
  const grid = document.getElementById('world-choices-grid');
  if (!grid) return;
  grid.innerHTML = '';

  const countEl = document.getElementById('world-discovered-count');
  if (countEl) countEl.textContent = String(worldMapState.discovered.size);

  if (worldMapState.mode === 'continents') {
    WORLD_CONTINENTS.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'world-choice-btn';
      btn.id = `btn-world-cont-${c.id}`;
      btn.innerHTML = `<span class="world-choice-flag" aria-hidden="true">${c.emoji}</span><span>${c.name}</span>`;
      btn.addEventListener('click', () => handleWorldContinentClick(c.id));
      grid.appendChild(btn);
    });
    return;
  }

  if (worldMapState.mode === 'countries' && worldMapState.quizChoices.length > 0) {
    worldMapState.quizChoices.forEach((country) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'world-choice-btn';
      btn.id = `btn-world-quiz-${country.id}`;
      btn.innerHTML = `<span class="world-choice-flag" aria-hidden="true">${country.flag}</span><span>${country.name}</span>`;
      btn.addEventListener('click', () => handleWorldCountryClick(country.id));
      grid.appendChild(btn);
    });
    return;
  }

  // Explore mode: mostra le 18 nazioni (filtrate per continente se uno è selezionato, oppure tutte)
  const list = worldMapState.selectedContinentId
    ? WORLD_COUNTRIES.filter((n) => n.continent === worldMapState.selectedContinentId)
    : WORLD_COUNTRIES;

  list.forEach((country) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'world-choice-btn';
    btn.id = `btn-world-country-${country.id}`;
    btn.classList.toggle('is-discovered', worldMapState.discovered.has(country.id));
    btn.classList.toggle('is-selected', worldMapState.selectedCountryId === country.id);
    btn.innerHTML = `<span class="world-choice-flag" aria-hidden="true">${country.flag}</span><span>${country.name}</span>`;
    btn.addEventListener('click', () => handleWorldCountryClick(country.id));
    grid.appendChild(btn);
  });
}

function pickNextContinentQuiz() {
  const pool = WORLD_CONTINENTS.filter((c) => !worldMapState.quizTargetContinent || c.id !== worldMapState.quizTargetContinent.id);
  const next = pool[Math.floor(Math.random() * pool.length)] || WORLD_CONTINENTS[0];
  worldMapState.quizTargetContinent = next;
  worldMapState.selectedContinentId = null;

  const promptEl = document.getElementById('world-quiz-prompt');
  if (promptEl) promptEl.innerHTML = `🗺️ Tocca sul mappamondo: <strong>${next.emoji} ${next.name}</strong>!`;
  speakItalian(`Dove si trova ${next.name}? Tocca il continente sul mappamondo!`);
  renderMappamondoSvg();
  renderWorldChoices();
}

function pickNextCountryQuiz() {
  const pool = WORLD_COUNTRIES.filter((n) => !worldMapState.quizTargetCountry || n.id !== worldMapState.quizTargetCountry.id);
  const target = pool[Math.floor(Math.random() * pool.length)] || WORLD_COUNTRIES[0];
  worldMapState.quizTargetCountry = target;
  worldMapState.selectedCountryId = null;
  worldMapState.selectedContinentId = target.continent;

  const others = WORLD_COUNTRIES.filter((n) => n.id !== target.id)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);
  worldMapState.quizChoices = [target, ...others].sort(() => Math.random() - 0.5);

  const cont = WORLD_CONTINENTS.find((c) => c.id === target.continent);
  const promptEl = document.getElementById('world-quiz-prompt');
  if (promptEl) {
    promptEl.innerHTML = `🏳️ Trova <strong>${target.flag} ${target.name}</strong> (in ${cont ? cont.name : 'questo continente'})!`;
  }
  speakItalian(`Trova ${target.name}, in ${cont ? cont.name : 'questo continente'}!`);
  renderMappamondoSvg();
  renderWorldChoices();
}

function handleWorldContinentClick(continentId) {
  const cont = WORLD_CONTINENTS.find((c) => c.id === continentId);
  if (!cont) return;

  if (worldMapState.mode === 'continents' && worldMapState.quizTargetContinent) {
    worldMapState.selectedContinentId = cont.id;
    if (cont.id === worldMapState.quizTargetContinent.id) {
      addStar(1);
      playMelody([523.25, 659.25, 783.99, 1046.5]);
      updateWorldInfoCard(cont.emoji, `Bravissimo! È ${cont.name}!`, 'Continente trovato! ⭐', cont.desc);
      speakItalian(`Bravissimo! Hai trovato ${cont.name}! ${cont.desc}`);
      renderMappamondoSvg();
      scheduleContinuousAdvance('mappamondo', 2300, () => {
        if (worldMapState.mode === 'continents') pickNextContinentQuiz();
      });
    } else {
      playMarimbaNote(293.66, 0, 0.22);
      updateWorldInfoCard(cont.emoji, `Questo è ${cont.name}`, `Prova a cercare ${worldMapState.quizTargetContinent.name}!`, cont.desc);
      speakItalian(`Questo è ${cont.name}! Prova a trovare ${worldMapState.quizTargetContinent.name}!`);
      renderMappamondoSvg();
    }
    return;
  }

  worldMapState.selectedContinentId = worldMapState.selectedContinentId === cont.id ? null : cont.id;
  worldMapState.selectedCountryId = null;
  playMarimbaNote(587.33, 0, 0.18);
  const countriesInCont = WORLD_COUNTRIES.filter((n) => n.continent === cont.id).length;
  updateWorldInfoCard(cont.emoji, cont.name, `${countriesInCont} nazioni da esplorare sul mappamondo`, cont.desc);
  speakItalian(`${cont.name}! ${cont.desc}`);
  renderMappamondoSvg();
  renderWorldChoices();
}

function handleWorldCountryClick(countryId) {
  const country = WORLD_COUNTRIES.find((n) => n.id === countryId);
  if (!country) return;
  const cont = WORLD_CONTINENTS.find((c) => c.id === country.continent);

  worldMapState.selectedCountryId = country.id;
  worldMapState.selectedContinentId = country.continent;
  worldMapState.discovered.add(country.id);

  if (worldMapState.mode === 'countries' && worldMapState.quizTargetCountry) {
    if (country.id === worldMapState.quizTargetCountry.id) {
      addStar(1);
      playMelody([523.25, 659.25, 783.99, 1046.5]);
      updateWorldInfoCard(country.flag, `Bravissimo! ${country.name}!`, `Capitale: ${country.capital} • ${cont ? cont.name : ''}`, country.desc);
      speakItalian(`Fantastico! È proprio ${country.name}, capitale ${country.capital}! ${country.desc}`);
      renderMappamondoSvg();
      renderWorldChoices();
      scheduleContinuousAdvance('mappamondo', 2400, () => {
        if (worldMapState.mode === 'countries') pickNextCountryQuiz();
      });
    } else {
      playMarimbaNote(293.66, 0, 0.22);
      updateWorldInfoCard(country.flag, `Questa è ${country.name}`, `Cerca ${worldMapState.quizTargetCountry.flag} ${worldMapState.quizTargetCountry.name}!`, country.desc);
      speakItalian(`Questa è ${country.name}! Prova a trovare ${worldMapState.quizTargetCountry.name}!`);
      renderMappamondoSvg();
    }
    return;
  }

  playMarimbaNote(659.25, 0, 0.18);
  updateWorldInfoCard(country.flag, country.name, `Capitale: ${country.capital} • Continente: ${cont ? cont.name : ''}`, country.desc);
  speakItalian(`${country.name}, capitale ${country.capital}! ${country.desc}`);
  renderMappamondoSvg();
  renderWorldChoices();
}

function setWorldMode(mode) {
  worldMapState.mode = mode;
  clearContinuousGameTimer();

  const expBtn = document.getElementById('btn-world-mode-explore');
  const contBtn = document.getElementById('btn-world-mode-continents');
  const counBtn = document.getElementById('btn-world-mode-countries');
  const banner = document.getElementById('world-quiz-banner');

  if (expBtn) expBtn.classList.toggle('is-active', mode === 'explore');
  if (contBtn) contBtn.classList.toggle('is-active', mode === 'continents');
  if (counBtn) counBtn.classList.toggle('is-active', mode === 'countries');
  if (banner) banner.hidden = mode === 'explore';

  if (mode === 'continents') {
    pickNextContinentQuiz();
  } else if (mode === 'countries') {
    pickNextCountryQuiz();
  } else {
    worldMapState.selectedContinentId = null;
    worldMapState.selectedCountryId = null;
    renderMappamondoSvg();
    renderWorldChoices();
  }
}

function initMappamondoGame() {
  if (!document.getElementById('mappamondo-svg-wrap')) return;

  renderMappamondoSvg();
  renderWorldChoices();

  const expBtn = document.getElementById('btn-world-mode-explore');
  const contBtn = document.getElementById('btn-world-mode-continents');
  const counBtn = document.getElementById('btn-world-mode-countries');
  const repeatBtn = document.getElementById('btn-world-quiz-repeat');
  const speakBtn = document.getElementById('btn-world-speak');

  if (expBtn) expBtn.addEventListener('click', () => setWorldMode('explore'));
  if (contBtn) contBtn.addEventListener('click', () => setWorldMode('continents'));
  if (counBtn) counBtn.addEventListener('click', () => setWorldMode('countries'));
  if (repeatBtn) {
    repeatBtn.addEventListener('click', () => {
      if (worldMapState.mode === 'continents' && worldMapState.quizTargetContinent) {
        speakItalian(`Tocca ${worldMapState.quizTargetContinent.name}!`);
      } else if (worldMapState.mode === 'countries' && worldMapState.quizTargetCountry) {
        speakItalian(`Trova ${worldMapState.quizTargetCountry.name}!`);
      }
    });
  }
  if (speakBtn) {
    speakBtn.addEventListener('click', () => {
      const country = WORLD_COUNTRIES.find((n) => n.id === worldMapState.selectedCountryId);
      const cont = WORLD_CONTINENTS.find((c) => c.id === worldMapState.selectedContinentId);
      if (country) {
        speakItalian(`${country.name}, capitale ${country.capital}! ${country.desc}`);
      } else if (cont) {
        speakItalian(`${cont.name}! ${cont.desc}`);
      } else {
        speakItalian('Tocca un continente o una bandiera sul mappamondo per iniziare il viaggio!');
      }
    });
  }
}

/* ==========================================================================
   ATTIVITÀ 20: 🏙️ Riconosci la Città — 30 Città del Mondo con Foto Monumenti
   ========================================================================== */

const WORLD_CITIES_30 = [
  {
    id: 'roma', name: 'Roma', country: 'Italia', flag: '🇮🇹', emoji: '🏟️',
    monument: 'Colosseo', wiki: 'Colosseum',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/de/Colosseo_2020.jpg/500px-Colosseo_2020.jpg',
    clue: 'È la capitale dell’Italia ed è famosa per il gigantesco Colosseo!'
  },
  {
    id: 'parigi', name: 'Parigi', country: 'Francia', flag: '🇫🇷', emoji: '🗼',
    monument: 'Torre Eiffel', wiki: 'Paris',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Tour_Eiffel_Wikimedia_Commons_%28cropped%29.jpg/500px-Tour_Eiffel_Wikimedia_Commons_%28cropped%29.jpg',
    clue: 'È la capitale della Francia e brilla con la sua altissima Torre Eiffel!'
  },
  {
    id: 'newyork', name: 'New York', country: 'Stati Uniti', flag: '🇺🇸', emoji: '🗽',
    monument: 'Statua della Libertà', wiki: 'Statue_of_Liberty',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/89/Front_view_of_Statue_of_Liberty_%28cropped%29.jpg/500px-Front_view_of_Statue_of_Liberty_%28cropped%29.jpg',
    clue: 'La grande città americana dei grattacieli e della Statua della Libertà!'
  },
  {
    id: 'barcellona', name: 'Barcellona', country: 'Spagna', flag: '🇪🇸', emoji: '⛪',
    monument: 'Sagrada Família', wiki: 'Sagrada_Família',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ef/SF_maig_2_cropped.jpg/500px-SF_maig_2_cropped.jpg',
    clue: 'Città spagnola sul mare famosa per la coloratissima Sagrada Família di Gaudí!'
  },
  {
    id: 'madrid', name: 'Madrid', country: 'Spagna', flag: '🇪🇸', emoji: '👑',
    monument: 'Palazzo Reale', wiki: 'Royal_Palace_of_Madrid',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9b/Palacio_Real_de_Madrid_Julio_2016_%28cropped%29.jpg/500px-Palacio_Real_de_Madrid_Julio_2016_%28cropped%29.jpg',
    clue: 'È la capitale della Spagna, celebre per il suo grandissimo Palazzo Reale!'
  },
  {
    id: 'berlino', name: 'Berlino', country: 'Germania', flag: '🇩🇪', emoji: '🏛️',
    monument: 'Porta di Brandeburgo', wiki: 'Brandenburg_Gate',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Brandenburger_Tor_abends.jpg/500px-Brandenburger_Tor_abends.jpg',
    clue: 'È la capitale della Germania, riconoscibile dalla maestosa Porta di Brandeburgo!'
  },
  {
    id: 'sydney', name: 'Sydney', country: 'Australia', flag: '🇦🇺', emoji: '🎭',
    monument: 'Sydney Opera House', wiki: 'Sydney_Opera_House',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Sydney_Opera_House_2026.jpg/500px-Sydney_Opera_House_2026.jpg',
    clue: 'Splendida città dell’Australia con il famoso teatro sul mare a forma di vele bianche!'
  },
  {
    id: 'sharm', name: 'Sharm el-Sheikh', country: 'Egitto', flag: '🇪🇬', emoji: '🐠',
    monument: 'Baia del Mar Rosso', wiki: 'Sharm_El_Sheikh',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ac/Sharm_El_Sheikh_-_panoramio_%2815%29.jpg/500px-Sharm_El_Sheikh_-_panoramio_%2815%29.jpg',
    clue: 'Famosa località di mare in Egitto sul Mar Rosso, piena di pesci colorati e coralli!'
  },
  {
    id: 'londra', name: 'Londra', country: 'Regno Unito', flag: '🇬🇧', emoji: '🕰️',
    monument: 'Big Ben', wiki: 'Big_Ben',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/05/Elizabeth_Tower_and_the_north_front_of_the_Palace_of_Westminster%2C_London.jpg/500px-Elizabeth_Tower_and_the_north_front_of_the_Palace_of_Westminster%2C_London.jpg',
    clue: 'Capitale del Regno Unito, celebre per la torre dell’orologio Big Ben e i bus rossi!'
  },
  {
    id: 'venezia', name: 'Venezia', country: 'Italia', flag: '🇮🇹', emoji: '🚣',
    monument: 'Canal Grande', wiki: 'Grand_Canal_(Venice)',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/51/View_of_the_Grand_Canal_from_Rialto_to_Ca%27Foscari.jpg/500px-View_of_the_Grand_Canal_from_Rialto_to_Ca%27Foscari.jpg',
    clue: 'Città italiana costruita sull’acqua dove si naviga in gondola sul Canal Grande!'
  },
  {
    id: 'pisa', name: 'Pisa', country: 'Italia', flag: '🇮🇹', emoji: '🗼',
    monument: 'Torre di Pisa', wiki: 'Leaning_Tower_of_Pisa',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Italy_-_Pisa_-_Leaning_Tower.jpg/500px-Italy_-_Pisa_-_Leaning_Tower.jpg',
    clue: 'Città della Toscana famosa in tutto il mondo per la sua torre bianca pendente!'
  },
  {
    id: 'milano', name: 'Milano', country: 'Italia', flag: '🇮🇹', emoji: '⛪',
    monument: 'Duomo di Milano', wiki: 'Milan_Cathedral',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/70/Milan_Cathedral_from_Piazza_del_Duomo.jpg/500px-Milan_Cathedral_from_Piazza_del_Duomo.jpg',
    clue: 'Grande città del nord Italia con lo splendido Duomo bianco pieno di guglie!'
  },
  {
    id: 'firenze', name: 'Firenze', country: 'Italia', flag: '🇮🇹', emoji: '🎨',
    monument: 'Duomo di Firenze', wiki: 'Florence_Cathedral',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/Cattedrale_di_Santa_Maria_del_Fiore_%E2%80%93_Il_Duomo_di_Firenze.jpg/500px-Cattedrale_di_Santa_Maria_del_Fiore_%E2%80%93_Il_Duomo_di_Firenze.jpg',
    clue: 'Città d’arte in Toscana famosa per la grande cupola rossa del suo Duomo!'
  },
  {
    id: 'atene', name: 'Atene', country: 'Grecia', flag: '🇬🇷', emoji: '🏛️',
    monument: 'Partenone', wiki: 'Parthenon',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/da/The_Parthenon_in_Athens.jpg/500px-The_Parthenon_in_Athens.jpg',
    clue: 'Capitale della Grecia con l’antico tempio del Partenone in cima all’Acropoli!'
  },
  {
    id: 'amsterdam', name: 'Amsterdam', country: 'Paesi Bassi', flag: '🇳🇱', emoji: '🚲',
    monument: 'Canali di Amsterdam', wiki: 'Amsterdam',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/57/Imagen_de_los_canales_conc%C3%A9ntricos_en_%C3%81msterdam.png/500px-Imagen_de_los_canales_conc%C3%A9ntricos_en_%C3%81msterdam.png',
    clue: 'Città dei Paesi Bassi piena di biciclette, ponticelli, tulipani e casette sui canali!'
  },
  {
    id: 'praga', name: 'Praga', country: 'Rep. Ceca', flag: '🇨🇿', emoji: '🌉',
    monument: 'Ponte Carlo', wiki: 'Charles_Bridge',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Prague_07-2016_view_from_Lesser_Town_Tower_of_Charles_Bridge_img3.jpg/500px-Prague_07-2016_view_from_Lesser_Town_Tower_of_Charles_Bridge_img3.jpg',
    clue: 'Città da fiaba in Repubblica Ceca con torri antiche e il bellissimo Ponte Carlo!'
  },
  {
    id: 'lisbona', name: 'Lisbona', country: 'Portogallo', flag: '🇵🇹', emoji: '🏰',
    monument: 'Torre di Belém', wiki: 'Belém_Tower',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/65/Torre_Bel%C3%A9m_April_2009-4a.jpg/500px-Torre_Bel%C3%A9m_April_2009-4a.jpg',
    clue: 'Capitale del Portogallo famosa per i tram gialli e la Torre di Belém sul fiume!'
  },
  {
    id: 'istanbul', name: 'Istanbul', country: 'Turchia', flag: '🇹🇷', emoji: '🕌',
    monument: 'Santa Sofia', wiki: 'Hagia_Sophia',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Hagia_Sophia_%28228968325%29.jpeg/500px-Hagia_Sophia_%28228968325%29.jpeg',
    clue: 'Città della Turchia tra Europa e Asia, famosa per le grandi cupole di Santa Sofia!'
  },
  {
    id: 'cairo', name: 'Il Cairo', country: 'Egitto', flag: '🇪🇬', emoji: '🔺',
    monument: 'Piramidi di Giza', wiki: 'Great_Pyramid_of_Giza',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e7/Great_Pyramid_of_Giza_-_Pyramid_of_Khufu.jpg/500px-Great_Pyramid_of_Giza_-_Pyramid_of_Khufu.jpg',
    clue: 'Capitale dell’Egitto vicino alle enormi Piramidi antiche nel deserto!'
  },
  {
    id: 'dubai', name: 'Dubai', country: 'Emirati Arabi', flag: '🇦🇪', emoji: '🏙️',
    monument: 'Burj Khalifa', wiki: 'Burj_Khalifa',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/90/Burj_Khalifa_%28worlds_tallest_building%29_and_the_Dubai_skyline_%2825781049892%29.jpg/500px-Burj_Khalifa_%28worlds_tallest_building%29_and_the_Dubai_skyline_%2825781049892%29.jpg',
    clue: 'Città futuristica nel deserto con il Burj Khalifa, il grattacielo più alto del mondo!'
  },
  {
    id: 'tokyo', name: 'Tokyo', country: 'Giappone', flag: '🇯🇵', emoji: '🗼',
    monument: 'Tokyo Tower', wiki: 'Tokyo_Tower',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/58/Tokyo_Tower_2023.jpg/500px-Tokyo_Tower_2023.jpg',
    clue: 'Capitale del Giappone, famosa per la Tokyo Tower rossa e bianca e i ciliegi in fiore!'
  },
  {
    id: 'pechino', name: 'Pechino', country: 'Cina', flag: '🇨🇳', emoji: '🏯',
    monument: 'Grande Muraglia', wiki: 'Great_Wall_of_China',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/The_Great_Wall_of_China_at_Jinshanling-edit.jpg/500px-The_Great_Wall_of_China_at_Jinshanling-edit.jpg',
    clue: 'Capitale della Cina, vicina alla lunghissima Grande Muraglia Cinese sulle montagne!'
  },
  {
    id: 'agra', name: 'Agra', country: 'India', flag: '🇮🇳', emoji: '🕌',
    monument: 'Taj Mahal', wiki: 'Taj_Mahal',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Taj_Mahal_%28Edited%29.jpeg/500px-Taj_Mahal_%28Edited%29.jpeg',
    clue: 'Città dell’India celebre per il meraviglioso palazzo di marmo bianco Taj Mahal!'
  },
  {
    id: 'rio', name: 'Rio de Janeiro', country: 'Brasile', flag: '🇧🇷', emoji: '⛰️',
    monument: 'Cristo Redentore', wiki: 'Christ_the_Redeemer_(statue)',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4f/Christ_the_Redeemer_-_Cristo_Redentor.jpg/500px-Christ_the_Redeemer_-_Cristo_Redentor.jpg',
    clue: 'Allegra città del Brasile con la grande statua sul monte Corcovado e spiagge dorate!'
  },
  {
    id: 'sanfrancisco', name: 'San Francisco', country: 'Stati Uniti', flag: '🇺🇸', emoji: '🌉',
    monument: 'Golden Gate Bridge', wiki: 'Golden_Gate_Bridge',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bf/Golden_Gate_Bridge_as_seen_from_Battery_East.jpg/500px-Golden_Gate_Bridge_as_seen_from_Battery_East.jpg',
    clue: 'Città della California riconoscibile dal gigantesco ponte rosso Golden Gate!'
  },
  {
    id: 'toronto', name: 'Toronto', country: 'Canada', flag: '🇨🇦', emoji: '🗼',
    monument: 'CN Tower', wiki: 'CN_Tower',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/CN_Tower_logo.svg/500px-CN_Tower_logo.svg.png',
    clue: 'Grande città del Canada famosa per la sua altissima torre panoramica CN Tower!'
  },
  {
    id: 'messico', name: 'Città del Messico', country: 'Messico', flag: '🇲🇽', emoji: '🦅',
    monument: 'Angelo dell’Indipendenza', wiki: 'Angel_of_Independence',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Angel_de_la_independencia170409.jpg/500px-Angel_de_la_independencia170409.jpg',
    clue: 'Capitale del Messico, piena di colori, musica mariachi e il monumento d’oro dell’Angelo!'
  },
  {
    id: 'cusco', name: 'Cusco', country: 'Perù', flag: '🇵🇪', emoji: '🦙',
    monument: 'Machu Picchu', wiki: 'Machu_Picchu',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bb/Machu_Picchu%2C_2023_%28012%29.jpg/500px-Machu_Picchu%2C_2023_%28012%29.jpg',
    clue: 'Antica città del Perù sulle Ande, porta d’accesso alla magica Machu Picchu!'
  },
  {
    id: 'mosca', name: 'Mosca', country: 'Russia', flag: '🇷🇺', emoji: '🏰',
    monument: 'Cattedrale di San Basilio', wiki: 'Saint_Basil%27s_Cathedral',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Saint_Basil%27s_Cathedral_in_Moscow.jpg/500px-Saint_Basil%27s_Cathedral_in_Moscow.jpg',
    clue: 'Capitale della Russia famosa per le cupole coloratissime della Cattedrale di San Basilio!'
  },
  {
    id: 'capetown', name: 'Città del Capo', country: 'Sudafrica', flag: '🇿🇦', emoji: '🏔️',
    monument: 'Table Mountain', wiki: 'Table_Mountain',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/dc/Table_Mountain_DanieVDM.jpg/500px-Table_Mountain_DanieVDM.jpg',
    clue: 'Città del Sudafrica sovrastata dalla montagna piatta chiamata Table Mountain!'
  }
];

const cittaState = {
  mode: 'quiz', // 'quiz' | 'gallery'
  solved: new Set(),
  currentTarget: null,
  choices: [],
  locked: false,
  photosFetched: false
};

function ensureMissingCityPhotosLoaded() {
  if (cittaState.photosFetched) return;
  cittaState.photosFetched = true;

  const missing = WORLD_CITIES_30.filter((c) => !c.photo && c.wiki);
  if (!missing.length) return;

  const titles = missing.map((c) => decodeURIComponent(c.wiki)).join('|');
  const url = `https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&prop=pageimages&pithumbsize=500&redirects=1&titles=${encodeURIComponent(titles)}`;

  fetch(url)
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (!data || !data.query || !data.query.pages) return;
      const pages = Object.values(data.query.pages);
      const normMap = {};
      (data.query.normalized || []).forEach((n) => { normMap[n.to] = n.from; });
      (data.query.redirects || []).forEach((rd) => { normMap[rd.to] = normMap[rd.from] || rd.from; });

      pages.forEach((p) => {
        const src = p.thumbnail && p.thumbnail.source;
        if (!src) return;
        const origTitle = (normMap[p.title] || p.title || '').replace(/ /g, '_').toLowerCase();
        const match = missing.find((c) => decodeURIComponent(c.wiki).replace(/ /g, '_').toLowerCase() === origTitle);
        if (match) match.photo = src;
      });

      if (cittaState.mode === 'quiz' && cittaState.currentTarget) {
        renderCittaQuizPhoto(cittaState.currentTarget);
      } else if (cittaState.mode === 'gallery') {
        renderCittaGallery();
      }
    })
    .catch(() => {});
}

function renderCittaQuizPhoto(city) {
  const img = document.getElementById('citta-photo-img');
  const fb = document.getElementById('citta-photo-fallback');
  const fbEmoji = document.getElementById('citta-fb-emoji');
  const fbMon = document.getElementById('citta-fb-monument');
  if (!img || !fb || !city) return;

  if (fbEmoji) fbEmoji.textContent = city.emoji;
  if (fbMon) fbMon.textContent = city.monument;

  if (city.photo) {
    fb.hidden = true;
    img.style.opacity = '1';
    img.alt = `Foto del monumento famoso (${city.monument})`;
    img.onerror = () => {
      if (img.src.includes('/500px-')) {
        img.src = img.src.replace('/500px-', '/330px-');
        return;
      }
      img.style.opacity = '0';
      fb.hidden = false;
    };
    if (img.src !== city.photo) {
      img.src = city.photo;
    }
  } else {
    img.removeAttribute('src');
    img.style.opacity = '0';
    fb.hidden = false;
  }
}

function updateCittaSolvedCount() {
  const el = document.getElementById('citta-solved-count');
  if (el) el.textContent = String(cittaState.solved.size);
}

function pickNextCittaRound() {
  clearContinuousGameTimer();
  cittaState.locked = false;

  const unsolved = WORLD_CITIES_30.filter((c) => !cittaState.solved.has(c.id));
  const pool = unsolved.length ? unsolved : WORLD_CITIES_30;
  // Preferisci prima le città con foto già pronta, così la prima schermata ha subito una foto nitida!
  const withPhoto = pool.filter((c) => c.photo && (!cittaState.currentTarget || c.id !== cittaState.currentTarget.id));
  const pickPool = withPhoto.length ? withPhoto : pool.filter((c) => !cittaState.currentTarget || c.id !== cittaState.currentTarget.id);
  const target = pickPool[Math.floor(Math.random() * pickPool.length)] || WORLD_CITIES_30[0];

  cittaState.currentTarget = target;
  const others = WORLD_CITIES_30.filter((c) => c.id !== target.id)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);
  cittaState.choices = [target, ...others].sort(() => Math.random() - 0.5);

  const badgeEl = document.getElementById('citta-photo-badge');
  const clueEl = document.getElementById('citta-clue-text');
  if (badgeEl) badgeEl.textContent = '📸 Quale città è questa?';
  if (clueEl) clueEl.textContent = 'Osserva bene il monumento nella foto e scegli la città giusta!';

  renderCittaQuizPhoto(target);
  renderCittaChoices();
  updateCittaSolvedCount();
}

function renderCittaChoices() {
  const grid = document.getElementById('citta-choices-grid');
  if (!grid) return;
  grid.innerHTML = '';

  cittaState.choices.forEach((city) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'citta-choice-btn';
    btn.id = `btn-citta-choice-${city.id}`;
    btn.dataset.cityId = city.id;
    btn.innerHTML = `
      <span class="citta-choice-flag" aria-hidden="true">${city.flag}</span>
      <span class="citta-choice-text">
        <span class="citta-choice-name">${city.name}</span>
        <span class="citta-choice-country">${city.country}</span>
      </span>
    `;
    btn.addEventListener('click', () => handleCittaChoice(city, btn));
    grid.appendChild(btn);
  });
}

function handleCittaChoice(city, btn) {
  if (cittaState.locked || !cittaState.currentTarget) return;
  const target = cittaState.currentTarget;
  const badgeEl = document.getElementById('citta-photo-badge');
  const clueEl = document.getElementById('citta-clue-text');

  if (city.id === target.id) {
    cittaState.locked = true;
    cittaState.solved.add(target.id);
    btn.classList.add('is-correct');
    addStar(1);
    playMelody([523.25, 659.25, 783.99, 1046.5]);
    if (badgeEl) badgeEl.textContent = `🎉 ${target.flag} ${target.name} — ${target.monument}!`;
    if (clueEl) clueEl.textContent = `Bravissimo! È ${target.name} (${target.country}): ${target.clue}`;
    updateCittaSolvedCount();
    speakItalian(`Bravissimo! È ${target.name}, famosa per ${target.monument}!`);
    scheduleContinuousAdvance('citta', 2400, () => {
      if (cittaState.mode === 'quiz') pickNextCittaRound();
    });
  } else {
    btn.classList.add('is-wrong');
    playMarimbaNote(293.66, 0, 0.22);
    if (clueEl) clueEl.textContent = `Non è ${city.name}! Indizio: ${target.clue}`;
    speakItalian(`Quasi! Non è ${city.name}. Riprova!`);
    setTimeout(() => btn.classList.remove('is-wrong'), 650);
  }
}

function renderCittaGallery() {
  const grid = document.getElementById('citta-gallery-grid');
  if (!grid) return;
  grid.innerHTML = '';

  WORLD_CITIES_30.forEach((city) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'citta-gallery-card' + (cittaState.solved.has(city.id) ? ' is-solved' : '');
    card.id = `btn-citta-gallery-${city.id}`;
    card.innerHTML = `
      ${city.photo
        ? `<img class="citta-gallery-thumb" src="${city.photo}" alt="${city.monument} a ${city.name}" loading="lazy" referrerpolicy="no-referrer" />`
        : `<div class="citta-gallery-thumb" style="display:flex;align-items:center;justify-content:center;font-size:2.6rem;">${city.emoji}</div>`
      }
      <div class="citta-gallery-body">
        <div class="citta-gallery-title">${city.flag} ${city.name}</div>
        <div class="citta-gallery-sub">${city.emoji} ${city.monument} • ${(CITY_MONUMENTS_MAP[city.id] || []).length} monumenti ➜</div>
      </div>
    `;
    const thumbImg = card.querySelector('img.citta-gallery-thumb');
    if (thumbImg) {
      thumbImg.addEventListener('error', () => {
        if (thumbImg.src.includes('/500px-')) {
          thumbImg.src = thumbImg.src.replace('/500px-', '/330px-');
          return;
        }
        const fbDiv = document.createElement('div');
        fbDiv.className = 'citta-gallery-thumb';
        fbDiv.style.cssText = 'display:flex;align-items:center;justify-content:center;font-size:2.6rem;';
        fbDiv.textContent = city.emoji;
        thumbImg.replaceWith(fbDiv);
      });
    }
    card.addEventListener('click', () => {
      openCittaDetailPage(city.id);
    });
    grid.appendChild(card);
  });
}

const CITY_MONUMENTS_MAP = {
  roma: [
    { name: 'Colosseo', emoji: '🏟️', wiki: 'Colosseum', desc: 'L’antico anfiteatro più grande del mondo, simbolo eterno di Roma!' },
    { name: 'Fontana di Trevi', emoji: '⛲', wiki: 'Trevi_Fountain', desc: 'La fontana barocca dove si lancia una monetina per esprimere un desiderio!' },
    { name: 'Pantheon', emoji: '🏛️', wiki: 'Pantheon,_Rome', desc: 'Tempio antichissimo con una grande cupola e un foro tondo aperto verso il cielo!' },
    { name: 'Basilica di San Pietro', emoji: '⛪', wiki: 'St._Peter%27s_Basilica', desc: 'La grande basilica con la cupola disegnata da Michelangelo e la piazza ad abbraccio!' },
    { name: 'Castel Sant’Angelo', emoji: '🏰', wiki: 'Castel_Sant%27Angelo', desc: 'Un castello rotondo sul fiume Tevere collegato al ponte pieno di angeli!' },
    { name: 'Piazza di Spagna', emoji: '🌸', wiki: 'Spanish_Steps', desc: 'La famosissima scalinata bianca di Trinità dei Monti piena di fiori!' },
    { name: 'Foro Romano', emoji: '🏺', wiki: 'Roman_Forum', desc: 'La piazza degli antichi Romani tra colonne, archi di trionfo e templi!' },
    { name: 'Piazza Navona', emoji: '🎨', wiki: 'Piazza_Navona', desc: 'Una piazza allegra piena di fontane spettacolari e artisti di strada!' }
  ],
  parigi: [
    { name: 'Torre Eiffel', emoji: '🗼', wiki: 'Eiffel_Tower', desc: 'Alta oltre 300 metri, la sera brilla con migliaia di lucine scintillanti!' },
    { name: 'Museo del Louvre', emoji: '🔺', wiki: 'Louvre', desc: 'Il museo con la piramide di vetro che custodisce la famosa Gioconda!' },
    { name: 'Arco di Trionfo', emoji: '🏛️', wiki: 'Arc_de_Triomphe', desc: 'Un arco gigantesco al centro della piazza degli Champs-Élysées!' },
    { name: 'Notre-Dame', emoji: '⛪', wiki: 'Notre-Dame_de_Paris', desc: 'La splendida cattedrale sull’isola della Senna con grandi rosoni colorati!' },
    { name: 'Sacro Cuore', emoji: '🤍', wiki: 'Sacré-Cœur,_Paris', desc: 'Una basilica bianca lucente in cima alla collina di Montmartre!' },
    { name: 'Reggia di Versailles', emoji: '👑', wiki: 'Palace_of_Versailles', desc: 'Un palazzo da fiaba con la Galleria degli Specchi e giardini immensi!' },
    { name: 'Ponte Alessandro III', emoji: '🌉', wiki: 'Pont_Alexandre_III', desc: 'Il ponte più elegante di Parigi decorato con statue dorate!' },
    { name: 'Moulin Rouge', emoji: '🎡', wiki: 'Moulin_Rouge', desc: 'Il celebre mulino rosso con le pale luminose nel quartiere degli artisti!' }
  ],
  newyork: [
    { name: 'Statua della Libertà', emoji: '🗽', wiki: 'Statue_of_Liberty', desc: 'La grande statua verde con la torcia che saluta le navi nel porto!' },
    { name: 'Empire State Building', emoji: '🏙️', wiki: 'Empire_State_Building', desc: 'Uno dei grattacieli più famosi al mondo, alto 102 piani!' },
    { name: 'Central Park', emoji: '🌳', wiki: 'Central_Park', desc: 'Un parco gigantesco pieno di laghetti, ponti e scoiattoli nel cuore della città!' },
    { name: 'Ponte di Brooklyn', emoji: '🌉', wiki: 'Brooklyn_Bridge', desc: 'Un ponte storico con grandi archi e cavi d’acciaio sopra il fiume!' },
    { name: 'Times Square', emoji: '✨', wiki: 'Times_Square', desc: 'La piazza super luminosa piena di schermi giganti e teatri!' },
    { name: 'One World Trade Center', emoji: '🏢', wiki: 'One_World_Trade_Center', desc: 'Il grattacielo di vetro più alto degli Stati Uniti!' },
    { name: 'Flatiron Building', emoji: '📐', wiki: 'Flatiron_Building', desc: 'Un palazzo simpatico e strettissimo a forma di ferro da stiro!' },
    { name: 'Grand Central Terminal', emoji: '🚆', wiki: 'Grand_Central_Terminal', desc: 'Una stazione meravigliosa con il soffitto dipinto di stelle dorate!' }
  ],
  barcellona: [
    { name: 'Sagrada Família', emoji: '⛪', wiki: 'Sagrada_Família', desc: 'La basilica fantastica di Gaudí con torri altissime e vetrate arcobaleno!' },
    { name: 'Parc Güell', emoji: '🦎', wiki: 'Park_Güell', desc: 'Un parco fiabesco con una lucertola di mosaico colorato e casette di marzapane!' },
    { name: 'Casa Batlló', emoji: '🐉', wiki: 'Casa_Batlló', desc: 'Una casa magica con il tetto a scaglie di drago e balconi a forma di maschere!' },
    { name: 'Casa Milà (La Pedrera)', emoji: '🌊', wiki: 'Casa_Milà', desc: 'Un palazzo dalle pareti ondulate come le onde del mare!' },
    { name: 'La Rambla', emoji: '🌺', wiki: 'La_Rambla,_Barcelona', desc: 'Il viale alberato pieno di fiori, artisti e passeggiatori verso il mare!' },
    { name: 'Fontana Magica', emoji: '⛲', wiki: 'Magic_Fountain_of_Montjuïc', desc: 'Una fontana che danza a ritmo di musica con getti d’acqua colorati!' },
    { name: 'Camp Nou', emoji: '⚽', wiki: 'Camp_Nou', desc: 'Il grandissimo stadio blu e granata del calcio di Barcellona!' }
  ],
  madrid: [
    { name: 'Palazzo Reale', emoji: '👑', wiki: 'Royal_Palace_of_Madrid', desc: 'Un palazzo grandissimo con oltre tremila stanze reali!' },
    { name: 'Parco del Retiro', emoji: '🚣', wiki: 'Buen_Retiro_Park', desc: 'Un parco verde con il lago dove si può remare sulle barchette!' },
    { name: 'Plaza Mayor', emoji: '🏛️', wiki: 'Plaza_Mayor,_Madrid', desc: 'La grande piazza rossa circondata da portici storici!' },
    { name: 'Puerta de Alcalá', emoji: '🚪', wiki: 'Puerta_de_Alcalá', desc: 'Una maestosa porta ad archi diventata il simbolo di Madrid!' },
    { name: 'Museo del Prado', emoji: '🎨', wiki: 'Museo_del_Prado', desc: 'Uno dei musei d’arte più importanti e belli di tutto il mondo!' },
    { name: 'Stadio Santiago Bernabéu', emoji: '⚽', wiki: 'Santiago_Bernabéu_Stadium', desc: 'Il famoso stadio futuristico del calcio madrileno!' }
  ],
  berlino: [
    { name: 'Porta di Brandeburgo', emoji: '🏛️', wiki: 'Brandenburg_Gate', desc: 'L’arco solenne con i quattro cavalli di bronzo in cima!' },
    { name: 'Torre della Televisione', emoji: '🗼', wiki: 'Fernsehturm_Berlin', desc: 'Una torre altissima con una grande sfera lucente che gira nel cielo!' },
    { name: 'Palazzo del Reichstag', emoji: '🔮', wiki: 'Reichstag_building', desc: 'Un edificio storico sormontato da una bellissima cupola di vetro!' },
    { name: 'Duomo di Berlino', emoji: '⛪', wiki: 'Berlin_Cathedral', desc: 'Una cattedrale maestosa con una grande cupola verde rame!' },
    { name: 'East Side Gallery', emoji: '🎨', wiki: 'East_Side_Gallery', desc: 'Una lunga galleria all’aperto dipinta con murales colorati di pace!' },
    { name: 'Castello di Charlottenburg', emoji: '🏰', wiki: 'Charlottenburg_Palace', desc: 'Un elegante castello reale circondato da giardini verdi!' }
  ],
  sydney: [
    { name: 'Sydney Opera House', emoji: '🎭', wiki: 'Sydney_Opera_House', desc: 'Il famoso teatro sul mare con il tetto a forma di grandi vele bianche!' },
    { name: 'Harbour Bridge', emoji: '🌉', wiki: 'Sydney_Harbour_Bridge', desc: 'Un gigantesco ponte ad arco d’acciaio sopra la baia blu!' },
    { name: 'Bondi Beach', emoji: '🏄', wiki: 'Bondi_Beach', desc: 'Una spiaggia dorata amatissima dai surfisti e dai bagnanti!' },
    { name: 'Sydney Tower Eye', emoji: '🗼', wiki: 'Sydney_Tower', desc: 'La torre panoramica dorata da cui si vede tutta la città dall’alto!' },
    { name: 'Taronga Zoo', emoji: '🦘', wiki: 'Taronga_Zoo_Sydney', desc: 'Lo zoo affacciato sulla baia dove vivono canguri, koala e giraffe!' },
    { name: 'Royal Botanic Garden', emoji: '🌺', wiki: 'Royal_Botanic_Garden,_Sydney', desc: 'Un giardino tropicale pieno di piante colorate e pappagalli bianchi!' }
  ],
  sharm: [
    { name: 'Baia di Naama', emoji: '🏖️', wiki: 'Naama_Bay', desc: 'La baia di sabbia chiara e acqua turchese nel cuore di Sharm!' },
    { name: 'Parco di Ras Mohammed', emoji: '🐠', wiki: 'Ras_Muhammad_National_Park', desc: 'Un parco marino incantato pieno di pesci pagliaccio, tartarughe e coralli!' },
    { name: 'Moschea Al-Mustafa', emoji: '🕌', wiki: 'Sharm_El_Sheikh', desc: 'Una splendida moschea di marmo chiaro con due alti minareti!' },
    { name: 'Isola di Tiran', emoji: '🏝️', wiki: 'Tiran_Island', desc: 'Un’isola circondata da acque cristalline dove nuotano i delfini!' },
    { name: 'Deserto del Sinai', emoji: '🐪', wiki: 'Sinai_Peninsula', desc: 'Montagne rosse e dune dorate dove si incontrano i simpatici dromedari!' },
    { name: 'Soho Square', emoji: '✨', wiki: 'Sharm_El_Sheikh', desc: 'Una piazza piena di fontane danzanti e luci colorate la sera!' }
  ],
  londra: [
    { name: 'Big Ben', emoji: '🕰️', wiki: 'Big_Ben', desc: 'La torre dell’orologio più famosa al mondo accanto al Parlamento!' },
    { name: 'Tower Bridge', emoji: '🌉', wiki: 'Tower_Bridge', desc: 'Un ponte blu con due torri che si apre in mezzo per far passare le navi!' },
    { name: 'London Eye', emoji: '🎡', wiki: 'London_Eye', desc: 'Una ruota panoramica gigantesca con cabine di vetro sul fiume Tamigi!' },
    { name: 'Buckingham Palace', emoji: '👑', wiki: 'Buckingham_Palace', desc: 'Il palazzo reale dove si può vedere il cambio delle guardie in rosso!' },
    { name: 'Torre di Londra', emoji: '🏰', wiki: 'Tower_of_London', desc: 'Un antico castello che custodisce i gioielli scintillanti della Corona!' },
    { name: 'British Museum', emoji: '🏺', wiki: 'British_Museum', desc: 'Un museo enorme pieno di tesori antichi, mummie e statue!' },
    { name: 'Hyde Park', emoji: '🦆', wiki: 'Hyde_Park,_London', desc: 'Un grande parco verde pieno di cigni, laghetti e scoiattoli!' }
  ],
  venezia: [
    { name: 'Canal Grande', emoji: '🚣', wiki: 'Grand_Canal_(Venice)', desc: 'La strada d’acqua a forma di S solcata da gondole e vaporetti!' },
    { name: 'Piazza San Marco', emoji: '🕊️', wiki: 'Piazza_San_Marco', desc: 'Il salotto più bello del mondo con la Basilica dorata e il grande campanile!' },
    { name: 'Ponte di Rialto', emoji: '🌉', wiki: 'Rialto_Bridge', desc: 'Il ponte di pietra bianca più antico e celebre sul Canal Grande!' },
    { name: 'Palazzo Ducale', emoji: '🏰', wiki: 'Doge%27s_Palace', desc: 'Un palazzo rosa e bianco ricamato come un merletto sulla laguna!' },
    { name: 'Ponte dei Sospiri', emoji: '🏛️', wiki: 'Bridge_of_Sighs', desc: 'Un ponte coperto di marmo bianco sospeso sopra un piccolo canale!' },
    { name: 'Isola di Burano', emoji: '🌈', wiki: 'Burano', desc: 'Un’isola allegra con tutte le casette dipinte dei colori dell’arcobaleno!' }
  ],
  pisa: [
    { name: 'Torre di Pisa', emoji: '🗼', wiki: 'Leaning_Tower_of_Pisa', desc: 'Il campanile bianco famoso in tutto il mondo perché è tutto inclinato!' },
    { name: 'Duomo di Pisa', emoji: '⛪', wiki: 'Pisa_Cathedral', desc: 'La grande cattedrale di marmo bianco accanto alla Torre pendente!' },
    { name: 'Battistero di San Giovanni', emoji: '🏛️', wiki: 'Pisa_Baptistery', desc: 'Un edificio rotondo con un’eco musicale davvero magica!' },
    { name: 'Camposanto Monumentale', emoji: '🌿', wiki: 'Camposanto_Monumentale', desc: 'Un chiostro silenzioso e luminoso pieno di archi gotici!' },
    { name: 'Piazza dei Cavalieri', emoji: '⚔️', wiki: 'Piazza_dei_Cavalieri', desc: 'Una piazza storica con palazzi affrescati e l’antica torre!' },
    { name: 'Lungarni di Pisa', emoji: '🌅', wiki: 'Arno', desc: 'Le passeggiate colorate lungo il fiume Arno con i suoi ponti!' }
  ],
  milano: [
    { name: 'Duomo di Milano', emoji: '⛪', wiki: 'Milan_Cathedral', desc: 'Una foresta di guglie bianche con la Madonnina d’oro in cima!' },
    { name: 'Galleria Vittorio Emanuele II', emoji: '✨', wiki: 'Galleria_Vittorio_Emanuele_II', desc: 'Un passaggio elegantissimo con un grande tetto di vetro e ferro!' },
    { name: 'Castello Sforzesco', emoji: '🏰', wiki: 'Sforza_Castle', desc: 'Un grande castello di mattoni rossi con torri e un parco enorme!' },
    { name: 'Teatro alla Scala', emoji: '🎻', wiki: 'La_Scala', desc: 'Uno dei teatri di musica lirica più celebri di tutto il pianeta!' },
    { name: 'Arco della Pace', emoji: '🏛️', wiki: 'Arco_della_Pace', desc: 'Un grande arco bianco con i cavalli di bronzo affacciato sul parco!' },
    { name: 'Navigli di Milano', emoji: '🚤', wiki: 'Navigli', desc: 'I canali storici dove passeggiare tra ponticelli e gelaterie!' }
  ],
  firenze: [
    { name: 'Duomo di Firenze', emoji: '⛪', wiki: 'Florence_Cathedral', desc: 'La cattedrale di marmo verde, bianco e rosa con la cupola di Brunelleschi!' },
    { name: 'Ponte Vecchio', emoji: '🌉', wiki: 'Ponte_Vecchio', desc: 'Un ponte antico pieno di piccole botteghe colorate sospese sul fiume Arno!' },
    { name: 'Palazzo Vecchio', emoji: '🏰', wiki: 'Palazzo_Vecchio', desc: 'Un palazzo-fortezza con una torre altissima che domina Piazza della Signoria!' },
    { name: 'Galleria degli Uffizi', emoji: '🎨', wiki: 'Uffizi', desc: 'Uno dei musei più famosi del mondo pieno di quadri meravigliosi!' },
    { name: 'Campanile di Giotto', emoji: '🔔', wiki: 'Giotto%27s_Campanile', desc: 'Una torre di marmo colorato accanto al Duomo con oltre 400 scalini!' },
    { name: 'Piazzale Michelangelo', emoji: '🌅', wiki: 'Piazzale_Michelangelo', desc: 'La terrazza panoramica da cui si ammira tutta Firenze dall’alto!' }
  ],
  atene: [
    { name: 'Partenone', emoji: '🏛️', wiki: 'Parthenon', desc: 'Il tempio più celebre della Grecia antica dedicato alla dea Atena!' },
    { name: 'Acropoli di Atene', emoji: '⛰️', wiki: 'Acropolis_of_Athens', desc: 'La collina rocciosa che custodisce i templi di marmo bianco!' },
    { name: 'Eretteo', emoji: '🗿', wiki: 'Erechtheion', desc: 'Il tempio famoso per le statue delle Cariatidi che reggono il tetto!' },
    { name: 'Stadio Panatenaico', emoji: '🏅', wiki: 'Panathenaic_Stadium', desc: 'Un antico stadio tutto di marmo bianco dove nacquero le Olimpiadi moderne!' },
    { name: 'Tempio di Zeus Olimpio', emoji: '⚡', wiki: 'Temple_of_Olympian_Zeus,_Athens', desc: 'Colonne altissime che si stagliano nel cielo blu di Atene!' },
    { name: 'Quartiere di Plaka', emoji: '🌸', wiki: 'Plaka', desc: 'Vicoli bianchi e fioriti pieni di casette colorate sotto l’Acropoli!' }
  ],
  amsterdam: [
    { name: 'Canali di Amsterdam', emoji: '🚤', wiki: 'Canals_of_Amsterdam', desc: 'Oltre 160 canali romantici attraversati da più di mille ponticelli!' },
    { name: 'Rijksmuseum', emoji: '🎨', wiki: 'Rijksmuseum', desc: 'Il grande museo olandese con i capolavori di Rembrandt e Vermeer!' },
    { name: 'Museo Van Gogh', emoji: '🌻', wiki: 'Van_Gogh_Museum', desc: 'Il museo dedicato al pittore dei Girasoli e della Notte Stellata!' },
    { name: 'Piazza Dam', emoji: '🏛️', wiki: 'Dam_Square', desc: 'La piazza principale con il Palazzo Reale e tanti piccioni allegri!' },
    { name: 'Vondelpark', emoji: '🚲', wiki: 'Vondelpark', desc: 'Il parco più amato di Amsterdam dove tutti girano in bicicletta!' },
    { name: 'Mulini di Zaanse Schans', emoji: '🌬️', wiki: 'Zaanse_Schans', desc: 'I tradizionali mulini a vento verdi poco fuori città!' }
  ],
  praga: [
    { name: 'Ponte Carlo', emoji: '🌉', wiki: 'Charles_Bridge', desc: 'Un ponte medievale decorato da trenta statue e torri da fiaba!' },
    { name: 'Orologio Astronomico', emoji: '🕰️', wiki: 'Prague_astronomical_clock', desc: 'Un orologio magico dove ogni ora sfilano le statuine degli apostoli!' },
    { name: 'Castello di Praga', emoji: '🏰', wiki: 'Prague_Castle', desc: 'Il complesso di castelli più grande al mondo sopra la collina!' },
    { name: 'Cattedrale di San Vito', emoji: '⛪', wiki: 'St._Vitus_Cathedral', desc: 'Una cattedrale gotica altissima con splendide vetrate colorate!' },
    { name: 'Piazza della Città Vecchia', emoji: '🏘️', wiki: 'Old_Town_Square', desc: 'Una piazza color pastello piena di torri e musica!' },
    { name: 'Casa Danzante', emoji: '💃', wiki: 'Dancing_House', desc: 'Un edificio moderno buffissimo che sembra due ballerini che danzano!' }
  ],
  lisbona: [
    { name: 'Torre di Belém', emoji: '🏰', wiki: 'Belém_Tower', desc: 'Una torretta bianca ricamata affacciata direttamente sull’acqua del fiume!' },
    { name: 'Monastero dos Jerónimos', emoji: '🏛️', wiki: 'Jerónimos_Monastery', desc: 'Un chiostro scolpito in pietra dorata pieno di dettagli marinari!' },
    { name: 'Tram 28', emoji: '🚋', wiki: 'Trams_in_Lisbon', desc: 'Il mitico tram giallo d’epoca che sale e scende tra i vicoli ripidi!' },
    { name: 'Castello di San Giorgio', emoji: '⚔️', wiki: 'São_Jorge_Castle', desc: 'Un antico castello in cima alla collina dove passeggiano i pavoni!' },
    { name: 'Ponte 25 de Abril', emoji: '🌉', wiki: '25_de_Abril_Bridge', desc: 'Un lunghissimo ponte sospeso rosso sul fiume Tago!' },
    { name: 'Oceanário di Lisbona', emoji: '🦈', wiki: 'Lisbon_Oceanarium', desc: 'Uno degli acquari più grandi d’Europa pieno di pesci, razze e lontre!' }
  ],
  istanbul: [
    { name: 'Santa Sofia', emoji: '🕌', wiki: 'Hagia_Sophia', desc: 'Un monumento maestoso con una cupola gigantesca e mosaici d’oro!' },
    { name: 'Moschea Blu', emoji: '💙', wiki: 'Blue_Mosque,_Istanbul', desc: 'Famosa per i suoi sei minareti e le migliaia di piastrelle azzurre!' },
    { name: 'Palazzo Topkapı', emoji: '👑', wiki: 'Topkapı_Palace', desc: 'La grande reggia dei sultani circondata da giardini fioriti!' },
    { name: 'Torre di Galata', emoji: '🗼', wiki: 'Galata_Tower', desc: 'Una torre rotonda medievale da cui si vede tutta la città sul mare!' },
    { name: 'Gran Bazar', emoji: '🏮', wiki: 'Grand_Bazaar,_Istanbul', desc: 'Un mercato coperto immenso pieno di lanterne colorate e spezie!' },
    { name: 'Ponte sul Bosforo', emoji: '🌉', wiki: 'Bosphorus_Bridge', desc: 'Il grande ponte illuminato che unisce l’Europa con l’Asia!' }
  ],
  cairo: [
    { name: 'Grande Piramide di Giza', emoji: '🔺', wiki: 'Great_Pyramid_of_Giza', desc: 'La più antica delle sette meraviglie del mondo, costruita 4500 anni fa!' },
    { name: 'Grande Sfinge', emoji: '🦁', wiki: 'Great_Sphinx_of_Giza', desc: 'Una statua colossale con il corpo di leone e il volto di faraone!' },
    { name: 'Fiume Nilo', emoji: '⛵', wiki: 'Nile', desc: 'Uno dei fiumi più lunghi della Terra, navigato dalle vele bianche!' },
    { name: 'Cittadella del Cairo', emoji: '🏰', wiki: 'Cairo_Citadel', desc: 'Una grande fortezza in cima alla collina con cupole luminose!' },
    { name: 'Torre del Cairo', emoji: '🗼', wiki: 'Cairo_Tower', desc: 'Una torre alta a forma di fiore di loto con vista sul Nilo!' },
    { name: 'Museo Egizio', emoji: '🏺', wiki: 'Egyptian_Museum', desc: 'Custodisce la maschera d’oro di Tutankhamon e antichi geroglifici!' }
  ],
  dubai: [
    { name: 'Burj Khalifa', emoji: '🏙️', wiki: 'Burj_Khalifa', desc: 'Il grattacielo più alto del mondo: arriva fino a 828 metri tra le nuvole!' },
    { name: 'Burj Al Arab', emoji: '⛵', wiki: 'Burj_Al_Arab', desc: 'Un hotel famoso costruito su un’isola a forma di grande vela bianca!' },
    { name: 'Palm Jumeirah', emoji: '🌴', wiki: 'Palm_Jumeirah', desc: 'Un’isola artificiale vista dallo spazio con la forma di una grande palma!' },
    { name: 'Dubai Frame', emoji: '🖼️', wiki: 'Dubai_Frame', desc: 'Una gigantesca cornice dorata alta 150 metri con pavimento di vetro!' },
    { name: 'Museo del Futuro', emoji: '🛸', wiki: 'Museum_of_the_Future', desc: 'Un edificio argentato ad anello che sembra arrivato dallo spazio!' },
    { name: 'Fontana di Dubai', emoji: '⛲', wiki: 'The_Dubai_Fountain', desc: 'Getti d’acqua altissimi che ballano con luci e musica sul lago!' }
  ],
  tokyo: [
    { name: 'Tokyo Tower', emoji: '🗼', wiki: 'Tokyo_Tower', desc: 'La torre rossa e bianca simbolo allegro di Tokyo!' },
    { name: 'Tokyo Skytree', emoji: '🌌', wiki: 'Tokyo_Skytree', desc: 'La torre più alta del Giappone, da cui nelle giornate limpide si vede il Monte Fuji!' },
    { name: 'Tempio Senso-ji', emoji: '🏮', wiki: 'Sensō-ji', desc: 'Il tempio più antico di Tokyo con la gigantesca lanterna rossa all’ingresso!' },
    { name: 'Incrocio di Shibuya', emoji: '🚶', wiki: 'Shibuya_Crossing', desc: 'L’incrocio pedonale più vivace del mondo pieno di luci e la statua di Hachiko!' },
    { name: 'Palazzo Imperiale', emoji: '🏯', wiki: 'Tokyo_Imperial_Palace', desc: 'Circondato da giardini verdi, fossati con cigni e ponti di pietra!' },
    { name: 'Parco di Ueno', emoji: '🌸', wiki: 'Ueno_Park', desc: 'Un parco meraviglioso che in primavera si tinge di rosa con i ciliegi!' }
  ],
  pechino: [
    { name: 'Grande Muraglia Cinese', emoji: '🏯', wiki: 'Great_Wall_of_China', desc: 'Una muraglia lunghissima che corre come un drago sopra le montagne!' },
    { name: 'Città Proibita', emoji: '👑', wiki: 'Forbidden_City', desc: 'L’immenso palazzo imperiale dai tetti dorati e mura rosse!' },
    { name: 'Tempio del Cielo', emoji: '🔵', wiki: 'Temple_of_Heaven', desc: 'Un padiglione rotondo di legno con il tetto blu cobalto in un grande parco!' },
    { name: 'Palazzo d’Estate', emoji: '🪷', wiki: 'Summer_Palace', desc: 'Un giardino reale con laghi di fiori di loto e ponti ad arco!' },
    { name: 'Stadio Nido d’Uccello', emoji: '🏟️', wiki: 'Beijing_National_Stadium', desc: 'Uno stadio olimpico intrecciato d’acciaio che sembra un grande nido!' },
    { name: 'Zoo di Pechino (Panda)', emoji: '🐼', wiki: 'Beijing_Zoo', desc: 'La casa dei tenerissimi panda giganti che sgranocchiano bambù!' }
  ],
  agra: [
    { name: 'Taj Mahal', emoji: '🕌', wiki: 'Taj_Mahal', desc: 'Uno dei palazzi più belli del mondo, tutto di marmo bianco che cambia colore al tramonto!' },
    { name: 'Forte di Agra', emoji: '🏰', wiki: 'Agra_Fort', desc: 'Una grandissima fortezza di pietra rossa con torri e cortili reali!' },
    { name: 'Mehtab Bagh', emoji: '🌺', wiki: 'Mehtab_Bagh', desc: 'I giardini fioriti al chiaro di luna di fronte al Taj Mahal!' },
    { name: 'Fatehpur Sikri', emoji: '🏛️', wiki: 'Fatehpur_Sikri', desc: 'Un’antica città reale costruita interamente in pietra arenaria rossa!' },
    { name: 'Tomba di Itimad-ud-Daulah', emoji: '💎', wiki: 'Tomb_of_I%27tim%C4%81d-ud-Daulah', desc: 'Soprannominata il Piccolo Taj per i suoi intarsi preziosi di marmo!' },
    { name: 'Fiume Yamuna', emoji: '🌊', wiki: 'Yamuna', desc: 'Il grande fiume che scorre dolcemente dietro le mura del Taj Mahal!' }
  ],
  rio: [
    { name: 'Cristo Redentore', emoji: '⛰️', wiki: 'Christ_the_Redeemer_(statue)', desc: 'La grande statua a braccia aperte in cima al monte Corcovado!' },
    { name: 'Pan di Zucchero', emoji: '🚡', wiki: 'Sugarloaf_Mountain', desc: 'Una montagna rotonda sul mare che si raggiunge con una funivia panoramica!' },
    { name: 'Spiaggia di Copacabana', emoji: '🏖️', wiki: 'Copacabana,_Rio_de_Janeiro', desc: 'Una lunghissima spiaggia dorata col lungomare a onde bianche e nere!' },
    { name: 'Stadio Maracanã', emoji: '⚽', wiki: 'Maracanã_Stadium', desc: 'Uno degli stadi di calcio più famosi e allegri del mondo!' },
    { name: 'Scalinata Selarón', emoji: '🌈', wiki: 'Escadaria_Selarón', desc: 'Una scalinata ricoperta da duemila piastrelle colorate da tutto il mondo!' },
    { name: 'Giardino Botanico', emoji: '🦜', wiki: 'Rio_de_Janeiro_Botanical_Garden', desc: 'Un’oasi tropicale piena di palme giganti, tucani e scimmiette!' }
  ],
  sanfrancisco: [
    { name: 'Golden Gate Bridge', emoji: '🌉', wiki: 'Golden_Gate_Bridge', desc: 'Il gigantesco ponte sospeso arancione-rosso famoso in tutto il mondo!' },
    { name: 'Cable Car', emoji: '🚋', wiki: 'San_Francisco_cable_car_system', desc: 'I simpatici tram storici con la campanella che scalano le colline ripide!' },
    { name: 'Lombard Street', emoji: '🌸', wiki: 'Lombard_Street_(San_Francisco)', desc: 'La strada più tortuosa del mondo, piena di curve a zig-zag e aiuole fiorite!' },
    { name: 'Pier 39 (Leoni Marini)', emoji: '🦭', wiki: 'Pier_39', desc: 'Il molo sul mare dove decine di leoni marini prendono il sole e giocano!' },
    { name: 'Painted Ladies', emoji: '🏘️', wiki: 'Painted_Ladies', desc: 'Una fila di casette vittoriane dipinte di colori pastello da cartolina!' },
    { name: 'Transamerica Pyramid', emoji: '🔺', wiki: 'Transamerica_Pyramid', desc: 'Un grattacielo bianco a forma di piramide altissima!' }
  ],
  toronto: [
    { name: 'CN Tower', emoji: '🗼', wiki: 'CN_Tower', desc: 'Una torre altissima con un pavimento di vetro dove sembra di camminare nel cielo!' },
    { name: 'Ripley’s Aquarium', emoji: '🐠', wiki: 'Ripley%27s_Aquarium_of_Canada', desc: 'Un tunnel trasparente sott’acqua dove nuotano squali, razze e meduse luminose!' },
    { name: 'Casa Loma', emoji: '🏰', wiki: 'Casa_Loma', desc: 'Un vero castello da fiaba con torri, giardini e passaggi segreti!' },
    { name: 'Isole di Toronto', emoji: '⛴️', wiki: 'Toronto_Islands', desc: 'Isolette verdi sul lago raggiungibili in traghetto con parchi e spiagge!' },
    { name: 'Royal Ontario Museum', emoji: '🦕', wiki: 'Royal_Ontario_Museum', desc: 'Un museo a forma di cristallo pieno di scheletri di dinosauri giganti!' },
    { name: 'Nathan Phillips Square', emoji: '⛸️', wiki: 'Nathan_Phillips_Square', desc: 'La piazza con la grande scritta colorata TORONTO e la pista di pattinaggio!' }
  ],
  messico: [
    { name: 'Angelo dell’Indipendenza', emoji: '🦅', wiki: 'Angel_of_Independence', desc: 'Una colonna altissima con una splendida statua dorata alata in cima!' },
    { name: 'Palacio de Bellas Artes', emoji: '🎭', wiki: 'Palacio_de_Bellas_Artes', desc: 'Un palazzo bianco con la cupola arancione e oro dedicato all’arte!' },
    { name: 'Zócalo', emoji: '🇲🇽', wiki: 'Zócalo', desc: 'Una delle piazze più grandi del mondo con una gigantesca bandiera messicana!' },
    { name: 'Castello di Chapultepec', emoji: '🏰', wiki: 'Chapultepec_Castle', desc: 'Un castello su una collina verde immerso in un enorme parco!' },
    { name: 'Xochimilco', emoji: '🚣', wiki: 'Xochimilco', desc: 'Canali allegri dove navigano barche dipinte di mille colori con i mariachi!' },
    { name: 'Piramidi di Teotihuacán', emoji: '☀️', wiki: 'Teotihuacan', desc: 'Le grandiose Piramidi del Sole e della Luna a poca distanza dalla città!' }
  ],
  cusco: [
    { name: 'Machu Picchu', emoji: '🦙', wiki: 'Machu_Picchu', desc: 'La misteriosa città Inca tra le nuvole sulle montagne Ande, piena di lama!' },
    { name: 'Plaza de Armas', emoji: '🏛️', wiki: 'Plaza_de_Armas,_Cusco', desc: 'La vivace piazza centrale circondata da portici e montagne verdi!' },
    { name: 'Sacsayhuamán', emoji: '🪨', wiki: 'Sacsayhuamán', desc: 'Una fortezza antica costruita con pietre gigantesche incastrate come un puzzle!' },
    { name: 'Montagna Arcobaleno', emoji: '🌈', wiki: 'Vinicunca', desc: 'Una montagna naturale incredibile con strisce rosse, gialle, verdi e viola!' },
    { name: 'Qorikancha', emoji: '☀️', wiki: 'Qorikancha', desc: 'L’antico Tempio del Sole degli Inca un tempo ricoperto d’oro!' },
    { name: 'Valle Sacra', emoji: '⛰️', wiki: 'Sacred_Valley', desc: 'Una valle spettacolare tra terrazze verdi, fiumi e mercati colorati!' }
  ],
  mosca: [
    { name: 'Cattedrale di San Basilio', emoji: '🏰', wiki: 'Saint_Basil%27s_Cathedral', desc: 'Le famosissime cupole a spirale colorate che sembrano caramelle giganti!' },
    { name: 'Piazza Rossa', emoji: '🏛️', wiki: 'Red_Square', desc: 'La grandissima piazza storica al centro di Mosca!' },
    { name: 'Cremlino di Mosca', emoji: '🧱', wiki: 'Moscow_Kremlin', desc: 'Una cittadella circondata da mura rosse e torri con stelle luminose!' },
    { name: 'Teatro Bol’šoj', emoji: '🩰', wiki: 'Bolshoi_Theatre', desc: 'Il celebre teatro del balletto classico con la quadriga di cavalli sul tetto!' },
    { name: 'Parco Gorky', emoji: '🌳', wiki: 'Gorky_Park_(Moscow)', desc: 'Un grande parco sul fiume dove d’estate si va in bici e d’inverno si pattina!' },
    { name: 'Metropolitana di Mosca', emoji: '🚇', wiki: 'Moscow_Metro', desc: 'Stazioni sotterranee bellissime che sembrano sale da ballo con lampadari!' }
  ],
  capetown: [
    { name: 'Table Mountain', emoji: '🏔️', wiki: 'Table_Mountain', desc: 'La montagna dalla cima piatta come un tavolo, raggiungibile in funivia!' },
    { name: 'Boulders Beach (Pinguini)', emoji: '🐧', wiki: 'Boulders_Beach', desc: 'Una spiaggia bianca dove vivono centinaia di simpatici pinguini africani!' },
    { name: 'Capo di Buona Speranza', emoji: '🌊', wiki: 'Cape_of_Good_Hope', desc: 'Scogliere spettacolari dove si incontrano le grandi onde dell’oceano!' },
    { name: 'Bo-Kaap', emoji: '🌈', wiki: 'Bo-Kaap', desc: 'Un quartiere allegro con tutte le casette dipinte di rosa, giallo, blu e verde!' },
    { name: 'Giardini di Kirstenbosch', emoji: '🌺', wiki: 'Kirstenbosch_National_Botanical_Garden', desc: 'Un giardino botanico con una passerella sospesa tra le chiome degli alberi!' },
    { name: 'V&A Waterfront', emoji: '🎡', wiki: 'Victoria_%26_Alfred_Waterfront', desc: 'Il porto vivace con la ruota panoramica e le foche che nuotano!' }
  ]
};

const cittaDetailPhotoCache = {};
let currentDetailCityId = null;
const cittaLightboxState = { cityId: null, index: 0, isOpen: false };

function closeCittaMonumentLightbox() {
  const lb = document.getElementById('citta-monument-lightbox');
  if (lb) lb.hidden = true;
  cittaLightboxState.isOpen = false;
}

function openCittaMonumentLightbox(cityId, monIndex) {
  const city = WORLD_CITIES_30.find((c) => c.id === cityId);
  const list = CITY_MONUMENTS_MAP[cityId] || [];
  if (!city || !list.length) return;

  const safeIdx = ((monIndex % list.length) + list.length) % list.length;
  const mon = list[safeIdx];
  cittaLightboxState.cityId = cityId;
  cittaLightboxState.index = safeIdx;
  cittaLightboxState.isOpen = true;

  const lb = document.getElementById('citta-monument-lightbox');
  const img = document.getElementById('citta-lb-img');
  const fb = document.getElementById('citta-lb-fallback');
  const fbEmoji = document.getElementById('citta-lb-fb-emoji');
  const cityPill = document.getElementById('citta-lb-city');
  const counterEl = document.getElementById('citta-lb-counter');
  const titleEl = document.getElementById('citta-lb-title');
  const descEl = document.getElementById('citta-lb-desc');

  if (cityPill) cityPill.textContent = `${city.flag} ${city.name} • ${city.country}`;
  if (counterEl) counterEl.textContent = `${safeIdx + 1} / ${list.length}`;
  if (titleEl) titleEl.textContent = `${mon.emoji} ${mon.name}`;
  if (descEl) descEl.textContent = mon.desc;
  if (fbEmoji) fbEmoji.textContent = mon.emoji || '🏛️';

  const baseSrc = cittaDetailPhotoCache[mon.wiki] || (safeIdx === 0 ? city.photo : '') || '';
  if (img && fb) {
    if (baseSrc) {
      fb.hidden = true;
      img.style.display = 'block';
      img.alt = `${mon.name} (${city.name})`;
      img.onerror = () => {
        if (img.src.includes('/960px-')) {
          img.src = img.src.replace('/960px-', '/500px-');
          return;
        }
        if (img.src.includes('/500px-')) {
          img.src = img.src.replace('/500px-', '/330px-');
          return;
        }
        img.style.display = 'none';
        fb.hidden = false;
      };
      img.src = baseSrc;

      // Upgrade in background to 960px Wikimedia thumbnail for sharper large view
      if (baseSrc.includes('/500px-')) {
        const hiResUrl = baseSrc.replace('/500px-', '/960px-');
        const preloader = new Image();
        preloader.referrerPolicy = 'no-referrer';
        preloader.onload = () => {
          if (
            cittaLightboxState.isOpen &&
            cittaLightboxState.cityId === cityId &&
            cittaLightboxState.index === safeIdx &&
            img
          ) {
            img.src = hiResUrl;
          }
        };
        preloader.src = hiResUrl;
      }
    } else {
      img.style.display = 'none';
      img.src = '';
      fb.hidden = false;
    }
  }

  // Highlight active card in grid
  const grid = document.getElementById('citta-monuments-grid');
  if (grid) {
    grid.querySelectorAll('.citta-monument-card').forEach((c) => c.classList.remove('is-active'));
    const activeCard = document.getElementById(`btn-citta-mon-${cityId}-${safeIdx}`);
    if (activeCard) activeCard.classList.add('is-active');
  }

  if (lb) lb.hidden = false;
  playMarimbaNote(587.33 + (safeIdx % 5) * 45, 0, 0.18);
  speakItalian(`${mon.name}! ${mon.desc}`);
}

function renderCittaDetailMonuments(cityId) {
  const grid = document.getElementById('citta-monuments-grid');
  if (!grid) return;
  const list = CITY_MONUMENTS_MAP[cityId] || [];
  grid.innerHTML = '';

  list.forEach((mon, idx) => {
    const photoUrl = cittaDetailPhotoCache[mon.wiki] || '';
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'citta-monument-card';
    card.id = `btn-citta-mon-${cityId}-${idx}`;
    card.innerHTML = `
      <div class="citta-monument-photo-wrap">
        ${photoUrl
          ? `<img class="citta-monument-photo" src="${photoUrl}" alt="${mon.name}" loading="lazy" referrerpolicy="no-referrer" />`
          : `<span class="citta-monument-emoji-fb" aria-hidden="true">${mon.emoji}</span>`
        }
      </div>
      <div class="citta-monument-body">
        <div class="citta-monument-name">${mon.emoji} ${mon.name}</div>
        <div class="citta-monument-desc">${mon.desc}</div>
      </div>
    `;

    const img = card.querySelector('img.citta-monument-photo');
    if (img) {
      img.addEventListener('error', () => {
        if (img.src.includes('/500px-')) {
          img.src = img.src.replace('/500px-', '/330px-');
          return;
        }
        const wrap = img.parentElement;
        if (wrap) wrap.innerHTML = `<span class="citta-monument-emoji-fb" aria-hidden="true">${mon.emoji}</span>`;
      });
    }

    card.addEventListener('click', () => {
      openCittaMonumentLightbox(cityId, idx);
    });

    grid.appendChild(card);
  });
}

function loadCityMonumentPhotos(cityId) {
  const list = CITY_MONUMENTS_MAP[cityId] || [];
  const missing = list.filter((m) => m.wiki && !cittaDetailPhotoCache[m.wiki]);
  if (!missing.length) return;

  const titles = [...new Set(missing.map((m) => decodeURIComponent(m.wiki)))].join('|');
  const url = `https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&prop=pageimages&pithumbsize=500&redirects=1&titles=${encodeURIComponent(titles)}`;

  fetch(url)
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (!data || !data.query || !data.query.pages) return;
      const pages = Object.values(data.query.pages);
      const normMap = {};
      (data.query.normalized || []).forEach((n) => { normMap[n.to] = n.from; });
      (data.query.redirects || []).forEach((rd) => { normMap[rd.to] = normMap[rd.from] || rd.from; });

      pages.forEach((p) => {
        let src = p.thumbnail && p.thumbnail.source;
        if (!src) return;
        src = src.replace('https://thumb.wikimedia.org/', 'https://upload.wikimedia.org/').split('?')[0];
        const origTitle = (normMap[p.title] || p.title || '').replace(/ /g, '_').toLowerCase();
        missing.forEach((m) => {
          if (decodeURIComponent(m.wiki).replace(/ /g, '_').toLowerCase() === origTitle) {
            cittaDetailPhotoCache[m.wiki] = src;
          }
        });
      });

      if (currentDetailCityId === cityId && cittaState.mode === 'detail') {
        renderCittaDetailMonuments(cityId);
      }
    })
    .catch(() => {});
}

function openCittaDetailPage(cityId) {
  const city = WORLD_CITIES_30.find((c) => c.id === cityId);
  if (!city) return;
  closeCittaMonumentLightbox();
  currentDetailCityId = city.id;
  cittaState.mode = 'detail';
  clearContinuousGameTimer();

  const quizBtn = document.getElementById('btn-citta-mode-quiz');
  const galBtn = document.getElementById('btn-citta-mode-gallery');
  const quizView = document.getElementById('citta-quiz-view');
  const galView = document.getElementById('citta-gallery-view');
  const detView = document.getElementById('citta-detail-view');

  if (quizBtn) quizBtn.classList.remove('is-active');
  if (galBtn) galBtn.classList.add('is-active');
  if (quizView) quizView.hidden = true;
  if (galView) galView.hidden = true;
  if (detView) detView.hidden = false;

  const monCount = (CITY_MONUMENTS_MAP[city.id] || []).length;
  const titleEl = document.getElementById('citta-detail-title');
  const subEl = document.getElementById('citta-detail-sub');
  const descEl = document.getElementById('citta-detail-desc');
  const heroImg = document.getElementById('citta-detail-hero-img');

  if (titleEl) titleEl.textContent = `${city.flag} ${city.name}`;
  if (subEl) subEl.textContent = `${city.country} • ${monCount} Monumenti Famosi da Scoprire`;
  if (descEl) descEl.textContent = city.clue;
  if (heroImg) {
    heroImg.style.display = 'block';
    heroImg.alt = `${city.monument} a ${city.name}`;
    heroImg.onerror = () => {
      if (heroImg.src.includes('/500px-')) {
        heroImg.src = heroImg.src.replace('/500px-', '/330px-');
        return;
      }
      heroImg.style.display = 'none';
    };
    heroImg.src = city.photo || '';
  }

  // Pre-popola la foto del monumento principale se già nota
  const firstMon = (CITY_MONUMENTS_MAP[city.id] || [])[0];
  if (firstMon && city.photo && !cittaDetailPhotoCache[firstMon.wiki]) {
    cittaDetailPhotoCache[firstMon.wiki] = city.photo;
  }

  renderCittaDetailMonuments(city.id);
  loadCityMonumentPhotos(city.id);
  playMarimbaNote(659.25, 0, 0.18);
  speakItalian(`Benvenuto a ${city.name}, in ${city.country}! Scopri ${monCount} monumenti famosi!`);
}

function setCittaMode(mode) {
  closeCittaMonumentLightbox();
  cittaState.mode = mode;
  clearContinuousGameTimer();
  ensureMissingCityPhotosLoaded();

  const quizBtn = document.getElementById('btn-citta-mode-quiz');
  const galBtn = document.getElementById('btn-citta-mode-gallery');
  const quizView = document.getElementById('citta-quiz-view');
  const galView = document.getElementById('citta-gallery-view');
  const detView = document.getElementById('citta-detail-view');

  if (quizBtn) quizBtn.classList.toggle('is-active', mode === 'quiz');
  if (galBtn) galBtn.classList.toggle('is-active', mode === 'gallery' || mode === 'detail');
  if (quizView) quizView.hidden = mode !== 'quiz';
  if (galView) galView.hidden = mode !== 'gallery';
  if (detView) detView.hidden = mode !== 'detail';

  if (mode === 'gallery') {
    renderCittaGallery();
  } else if (mode === 'quiz' && !cittaState.currentTarget) {
    pickNextCittaRound();
  }
}

function initCittaQuizGame() {
  if (!document.getElementById('citta-choices-grid')) return;

  const quizBtn = document.getElementById('btn-citta-mode-quiz');
  const galBtn = document.getElementById('btn-citta-mode-gallery');
  const hintBtn = document.getElementById('btn-citta-hint');
  const nextBtn = document.getElementById('btn-citta-next');
  const backBtn = document.getElementById('btn-citta-detail-back');
  const prevCityBtn = document.getElementById('btn-citta-detail-prev');
  const nextCityBtn = document.getElementById('btn-citta-detail-next');
  const speakCityBtn = document.getElementById('btn-citta-detail-speak');
  const heroMedia = document.querySelector('.citta-detail-hero-media');
  const lb = document.getElementById('citta-monument-lightbox');
  const lbClose = document.getElementById('btn-citta-lb-close');
  const lbPrev = document.getElementById('btn-citta-lb-prev');
  const lbNext = document.getElementById('btn-citta-lb-next');
  const lbSpeak = document.getElementById('btn-citta-lb-speak');

  if (quizBtn) quizBtn.addEventListener('click', () => setCittaMode('quiz'));
  if (galBtn) galBtn.addEventListener('click', () => setCittaMode('gallery'));
  if (backBtn) backBtn.addEventListener('click', () => setCittaMode('gallery'));
  if (heroMedia) {
    heroMedia.addEventListener('click', () => {
      if (currentDetailCityId) openCittaMonumentLightbox(currentDetailCityId, 0);
    });
  }
  if (lbClose) lbClose.addEventListener('click', closeCittaMonumentLightbox);
  if (lb) {
    lb.addEventListener('click', (ev) => {
      if (ev.target === lb) closeCittaMonumentLightbox();
    });
  }
  if (lbPrev) {
    lbPrev.addEventListener('click', () => {
      if (cittaLightboxState.cityId) {
        openCittaMonumentLightbox(cittaLightboxState.cityId, cittaLightboxState.index - 1);
      }
    });
  }
  if (lbNext) {
    lbNext.addEventListener('click', () => {
      if (cittaLightboxState.cityId) {
        openCittaMonumentLightbox(cittaLightboxState.cityId, cittaLightboxState.index + 1);
      }
    });
  }
  if (lbSpeak) {
    lbSpeak.addEventListener('click', () => {
      const list = CITY_MONUMENTS_MAP[cittaLightboxState.cityId] || [];
      const mon = list[cittaLightboxState.index];
      if (mon) speakItalian(`${mon.name}! ${mon.desc}`);
    });
  }
  document.addEventListener('keydown', (ev) => {
    if (!cittaLightboxState.isOpen) return;
    if (ev.key === 'Escape') {
      closeCittaMonumentLightbox();
    } else if (ev.key === 'ArrowLeft' && cittaLightboxState.cityId) {
      openCittaMonumentLightbox(cittaLightboxState.cityId, cittaLightboxState.index - 1);
    } else if (ev.key === 'ArrowRight' && cittaLightboxState.cityId) {
      openCittaMonumentLightbox(cittaLightboxState.cityId, cittaLightboxState.index + 1);
    }
  });
  if (prevCityBtn) {
    prevCityBtn.addEventListener('click', () => {
      const idx = WORLD_CITIES_30.findIndex((c) => c.id === currentDetailCityId);
      const prevIdx = (idx - 1 + WORLD_CITIES_30.length) % WORLD_CITIES_30.length;
      openCittaDetailPage(WORLD_CITIES_30[prevIdx].id);
    });
  }
  if (nextCityBtn) {
    nextCityBtn.addEventListener('click', () => {
      const idx = WORLD_CITIES_30.findIndex((c) => c.id === currentDetailCityId);
      const nextIdx = (idx + 1) % WORLD_CITIES_30.length;
      openCittaDetailPage(WORLD_CITIES_30[nextIdx].id);
    });
  }
  if (speakCityBtn) {
    speakCityBtn.addEventListener('click', () => {
      const city = WORLD_CITIES_30.find((c) => c.id === currentDetailCityId);
      if (city) speakItalian(`${city.name}, in ${city.country}! ${city.clue}`);
    });
  }
  if (hintBtn) {
    hintBtn.addEventListener('click', () => {
      if (!cittaState.currentTarget) return;
      const clueEl = document.getElementById('citta-clue-text');
      if (clueEl) clueEl.textContent = `💡 Indizio: ${cittaState.currentTarget.clue}`;
      playMarimbaNote(587.33, 0, 0.16);
      speakItalian(cittaState.currentTarget.clue);
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      playMarimbaNote(523.25, 0, 0.15);
      pickNextCittaRound();
    });
  }

  pickNextCittaRound();
}




// ============================================================================
// PARCO DINOSAURI — 3 Giochi Interattivi con Effetti Visivi e Suoni Dinosauro
// 1) Ruggito & Vulcano  2) Dai da Mangiare al Dino  3) Scava i Fossili
// ============================================================================

const DINO_PARK_CREATURES = [
  {
    id: 'trex', name: 'T-Rex', emoji: '🦖', color: '#16A34A', belly: '#BEF264',
    x: 205, y: 360, scale: 1.08, favFood: 'meat', foodName: 'Bistecca',
    roarText: 'ROAAAR! Il T-Rex fa tremare la terra con il suo ruggito potente!',
    fact: 'Il T-Rex aveva denti grandi come banane e un ruggito potentissimo!'
  },
  {
    id: 'bronto', name: 'Brontosauro', emoji: '🦕', color: '#0284C7', belly: '#BAE6FD',
    x: 410, y: 345, scale: 1.12, favFood: 'leaf', foodName: 'Foglie',
    roarText: 'BUUUM! Il Brontosauro batte le zampe e fa piovere foglie verdi!',
    fact: 'Il Brontosauro aveva un collo lunghissimo per mangiare le foglie più alte!'
  },
  {
    id: 'tricera', name: 'Triceratopo', emoji: '🦏', color: '#EA580C', belly: '#FED7AA',
    x: 610, y: 375, scale: 1.0, favFood: 'leaf', foodName: 'Foglie',
    roarText: 'BRRAAAH! Il Triceratopo carica con le sue tre corna scintillanti!',
    fact: 'Il Triceratopo aveva tre grandi corna e un collare corazzato!'
  },
  {
    id: 'ptero', name: 'Pterodattilo', emoji: '🦅', color: '#9333EA', belly: '#E9D5FF',
    x: 730, y: 150, scale: 0.96, favFood: 'fish', foodName: 'Pesce',
    roarText: 'SKREEE! Lo Pterodattilo sfreccia nel cielo tra le nuvole!',
    fact: 'Lo Pterodattilo volava sopra il mare preistorico a caccia di pesci!'
  },
  {
    id: 'stego', name: 'Stegosauro', emoji: '🦎', color: '#CA8A04', belly: '#FEF08A',
    x: 785, y: 382, scale: 0.96, favFood: 'berry', foodName: 'Bacche',
    roarText: 'ZAAAP! Le placche dello Stegosauro si illuminano come fulmini d’oro!',
    fact: 'Lo Stegosauro aveva grandi placche colorate lungo tutta la schiena!'
  },
  {
    id: 'spino', name: 'Spinosauro', emoji: '🐊', color: '#0D9488', belly: '#99F6E4',
    x: 300, y: 425, scale: 0.98, favFood: 'fish', foodName: 'Pesce',
    roarText: 'SPLAAASH! Lo Spinosauro nuota nel laghetto con la sua grande vela!',
    fact: 'Lo Spinosauro era un dinosauro gigante che amava nuotare e pescare!'
  }
];

const DINO_PARK_FOODS = {
  leaf: { id: 'leaf', icon: '🌿', label: 'Foglie', col: '#22C55E' },
  meat: { id: 'meat', icon: '🍖', label: 'Bistecca', col: '#EF4444' },
  fish: { id: 'fish', icon: '🐟', label: 'Pesce', col: '#3B82F6' },
  berry: { id: 'berry', icon: '🍓', label: 'Bacche', col: '#EC4899' }
};

let dinoParkCanvas = null;
let dinoParkCtx = null;
let dinoParkRaf = null;
let dinoParkMode = 'roar'; // 'roar' | 'feed' | 'dig'
let dinoParkScore = 0;
let dinoParkTime = 0;
let dinoParkShake = 0;
let dinoParkVolcanoTimer = 0;
let dinoParkParticles = [];
let dinoParkRings = [];
let dinoParkJumpMap = {};

// Stato Gioco 2: Dai da Mangiare
let dinoFeedTarget = DINO_PARK_CREATURES[0];
let dinoFeedBubbles = [];
let dinoFeedCelebrate = 0;

// Stato Gioco 3: Scava Fossili
let dinoDigTarget = DINO_PARK_CREATURES[0];
let dinoDigMask = null;
let dinoDigMaskCtx = null;
let dinoDigPointerDown = false;
let dinoDigPct = 0;
let dinoDigSolved = false;
let dinoDigLastSoundMs = 0;

const dinoAudioBufferCache = {};

const DINO_PARK_SOUND_RECIPES = {
  trex: [
    { file: 'sounds/fh_dino.mp3', rate: 0.88, gain: 1.0, delay: 0 },
    { file: 'sounds/tigre.mp3', rate: 0.72, gain: 0.75, delay: 0.06, lowpass: 900 },
    { file: 'sounds/elefante.mp3', rate: 0.76, gain: 0.42, delay: 0.12, lowpass: 1100 }
  ],
  bronto: [
    { file: 'sounds/balena.mp3', rate: 0.68, gain: 0.95, delay: 0, lowpass: 720 },
    { file: 'sounds/elefante.mp3', rate: 0.58, gain: 0.58, delay: 0.18, lowpass: 540 }
  ],
  tricera: [
    { file: 'sounds/ippopotamo.mp3', rate: 0.82, gain: 0.98, delay: 0 },
    { file: 'sounds/orso.mp3', rate: 0.78, gain: 0.68, delay: 0.08, lowpass: 920 }
  ],
  ptero: [
    { file: 'sounds/aquila.mp3', rate: 1.18, gain: 1.0, delay: 0 },
    { file: 'sounds/pappagallo.mp3', rate: 0.86, gain: 0.36, delay: 0.1, highpass: 750 }
  ],
  stego: [
    { file: 'sounds/leone.mp3', rate: 0.74, gain: 0.88, delay: 0, lowpass: 860 },
    { file: 'sounds/coccodrillo.mp3', rate: 0.92, gain: 0.76, delay: 0.1 }
  ],
  spino: [
    { file: 'sounds/coccodrillo.mp3', rate: 0.72, gain: 1.0, delay: 0 },
    { file: 'sounds/splash.mp3', rate: 0.88, gain: 0.8, delay: 0.05 },
    { file: 'sounds/fh_dino.mp3', rate: 0.76, gain: 0.58, delay: 0.14, lowpass: 820 }
  ],
  volcano: [
    { file: 'sounds/fh_firework.mp3', rate: 0.52, gain: 1.0, delay: 0, lowpass: 620 },
    { file: 'sounds/bowling_strike.mp3', rate: 0.45, gain: 0.85, delay: 0.14, lowpass: 420 },
    { file: 'sounds/fh_dino.mp3', rate: 0.94, gain: 0.52, delay: 0.42 }
  ],
  crunch: [
    { file: 'sounds/fh_splat.mp3', rate: 1.35, gain: 0.75, delay: 0 },
    { file: 'sounds/puzzle_drop.mp3', rate: 1.45, gain: 0.65, delay: 0.11 }
  ],
  dig: [
    { file: 'sounds/puzzle_slide.mp3', rate: 1.15, gain: 0.48, delay: 0, highpass: 550 }
  ]
};

function loadDinoAudioBuffer(file) {
  if (dinoAudioBufferCache[file]) return Promise.resolve(dinoAudioBufferCache[file]);
  const ctx = ensureAudioContext();
  if (!ctx) return Promise.resolve(null);
  return fetch(file)
    .then((r) => (r.ok ? r.arrayBuffer() : null))
    .then((arr) => (arr ? ctx.decodeAudioData(arr) : null))
    .then((buf) => {
      if (buf) dinoAudioBufferCache[file] = buf;
      return buf;
    })
    .catch(() => null);
}

function preloadDinoParkAudio() {
  const uniqueFiles = new Set();
  Object.values(DINO_PARK_SOUND_RECIPES).forEach((layers) => {
    layers.forEach((l) => uniqueFiles.add(l.file));
  });
  uniqueFiles.forEach((f) => { loadDinoAudioBuffer(f); });
}

function playDinoParkSound(type) {
  if (!sfxEnabled) return;
  const layers = DINO_PARK_SOUND_RECIPES[type];
  if (!layers || !layers.length) return;

  try {
    const ctx = ensureAudioContext();
    if (!ctx) {
      const fallback = new Audio(layers[0].file);
      fallback.volume = 0.85;
      fallback.play().catch(() => {});
      return;
    }

    layers.forEach((layer) => {
      const playBuf = (buf) => {
        if (!buf) return;
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.playbackRate.value = layer.rate || 1.0;

        let node = src;
        if (layer.lowpass) {
          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.value = layer.lowpass;
          node.connect(lp);
          node = lp;
        }
        if (layer.highpass) {
          const hp = ctx.createBiquadFilter();
          hp.type = 'highpass';
          hp.frequency.value = layer.highpass;
          node.connect(hp);
          node = hp;
        }

        const gainNode = ctx.createGain();
        gainNode.gain.value = (layer.gain != null ? layer.gain : 0.85) * 0.9;
        node.connect(gainNode);
        gainNode.connect(ctx.destination);
        src.start(ctx.currentTime + (layer.delay || 0));
      };

      if (dinoAudioBufferCache[layer.file]) {
        playBuf(dinoAudioBufferCache[layer.file]);
      } else {
        loadDinoAudioBuffer(layer.file).then((buf) => {
          if (buf) playBuf(buf);
        });
      }
    });
  } catch (_) {}
}

function addDinoParkScore(pts) {
  dinoParkScore += pts;
  const el = document.getElementById('dinopark-score');
  if (el) el.textContent = String(dinoParkScore);
}

function spawnDinoParticles(x, y, colors, count = 18, speed = 4.6, icon = '') {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = speed * (0.45 + Math.random() * 0.9);
    dinoParkParticles.push({
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 2.2,
      r: 5 + Math.random() * 8,
      color: colors[i % colors.length],
      life: 1.0,
      decay: 0.016 + Math.random() * 0.016,
      icon: icon && i % 3 === 0 ? icon : ''
    });
  }
}

function spawnDinoRing(x, y, color) {
  dinoParkRings.push({ x, y, r: 18, maxR: 155, color, life: 1.0 });
}

function triggerDinoRoarAction(actId) {
  if (actId === 'volcano') {
    dinoParkVolcanoTimer = 1.6;
    dinoParkShake = 14;
    playDinoParkSound('volcano');
    spawnDinoParticles(460, 128, ['#EF4444', '#F97316', '#FACC15', '#FEF08A'], 48, 7.2, '🔥');
    spawnDinoRing(460, 130, '#F97316');
    DINO_PARK_CREATURES.forEach((d) => { dinoParkJumpMap[d.id] = 1.0; });
    addDinoParkScore(2);
    const st = document.getElementById('dinopark-roar-status');
    if (st) st.textContent = '🌋 BOOOOM! Il Vulcano Giurassico erutta stelle di lava colorate!';
    speakItalian('Boom! Il vulcano giurassico erutta stelle di lava!');
    return;
  }

  const dino = DINO_PARK_CREATURES.find((d) => d.id === actId);
  if (!dino) return;
  dinoParkJumpMap[dino.id] = 1.0;
  dinoParkShake = dino.id === 'trex' || dino.id === 'bronto' ? 11 : 6;
  playDinoParkSound(dino.id);
  spawnDinoRing(dino.x, dino.y - 20, dino.color);
  spawnDinoParticles(
    dino.x,
    dino.y - 25,
    [dino.color, dino.belly, '#FACC15', '#FFFFFF'],
    26,
    5.6,
    dino.id === 'bronto' ? '🌿' : dino.id === 'stego' ? '⚡' : dino.id === 'spino' ? '💧' : '⭐'
  );
  addDinoParkScore(1);
  const st = document.getElementById('dinopark-roar-status');
  if (st) st.textContent = `${dino.emoji} ${dino.roarText}`;
  speakItalian(dino.roarText);
}

// --- GIOCO 2: DAI DA MANGIARE AL DINO ---
function startNewDinoFeedRound(announce = false) {
  const idx = Math.floor(Math.random() * DINO_PARK_CREATURES.length);
  dinoFeedTarget = DINO_PARK_CREATURES[idx];
  dinoFeedCelebrate = 0;

  const foodKeys = Object.keys(DINO_PARK_FOODS);
  dinoFeedBubbles = foodKeys.map((fk, i) => ({
    food: DINO_PARK_FOODS[fk],
    x: 170 + i * 195,
    baseY: 118 + (i % 2) * 32,
    y: 118 + (i % 2) * 32,
    r: 52,
    phase: i * 1.4
  }));

  const pr = document.getElementById('dinopark-feed-prompt');
  if (pr) {
    pr.textContent = `${dinoFeedTarget.emoji} ${dinoFeedTarget.name} ha fame! Tocca il suo cibo preferito: ${DINO_PARK_FOODS[dinoFeedTarget.favFood].icon} ${dinoFeedTarget.foodName}!`;
  }
  if (announce) {
    speakItalian(`${dinoFeedTarget.name} ha fame! Dagli ${dinoFeedTarget.foodName}!`);
  }
}

function handleDinoFeedChoice(foodId) {
  if (dinoParkMode !== 'feed') return;
  const f = DINO_PARK_FOODS[foodId];
  if (!f) return;

  if (foodId === dinoFeedTarget.favFood) {
    dinoFeedCelebrate = 1.2;
    dinoParkShake = 7;
    playDinoParkSound('crunch');
    setTimeout(() => playDinoParkSound(dinoFeedTarget.id), 180);
    spawnDinoRing(460, 345, '#22C55E');
    spawnDinoParticles(460, 320, ['#22C55E', '#FACC15', '#EC4899', '#38BDF8'], 34, 6.2, '💖');
    addDinoParkScore(3);
    const pr = document.getElementById('dinopark-feed-prompt');
    if (pr) pr.textContent = `🎉 Gnam gnam! ${dinoFeedTarget.name} adora ${f.icon} ${f.label}! (+3 punti!)`;
    speakItalian(`Gnam gnam! Bravissimo! ${dinoFeedTarget.name} adora ${f.label}!`);
    setTimeout(() => {
      if (dinoParkMode === 'feed') startNewDinoFeedRound(false);
    }, 1650);
  } else {
    playSfxTone(220, 0, 0.14);
    spawnDinoParticles(460, 310, ['#F97316', '#FEF08A'], 10, 3.2, '🤔');
    const pr = document.getElementById('dinopark-feed-prompt');
    if (pr) {
      pr.textContent = `Ops! ${dinoFeedTarget.name} preferisce ${DINO_PARK_FOODS[dinoFeedTarget.favFood].icon} ${dinoFeedTarget.foodName}! Riprova!`;
    }
    speakItalian(`Ops! ${dinoFeedTarget.name} preferisce ${dinoFeedTarget.foodName}!`);
  }
}

// --- GIOCO 3: SCAVA I FOSSILI ---
function startNewDinoDigRound(announce = false) {
  const idx = Math.floor(Math.random() * DINO_PARK_CREATURES.length);
  dinoDigTarget = DINO_PARK_CREATURES[idx];
  dinoDigSolved = false;
  dinoDigPct = 0;

  if (!dinoDigMask) {
    dinoDigMask = document.createElement('canvas');
    dinoDigMask.width = 920;
    dinoDigMask.height = 500;
    dinoDigMaskCtx = dinoDigMask.getContext('2d');
  }
  const mctx = dinoDigMaskCtx;
  mctx.globalCompositeOperation = 'source-over';
  const g = mctx.createLinearGradient(0, 0, 920, 500);
  g.addColorStop(0, '#E7B97A');
  g.addColorStop(0.5, '#D49B54');
  g.addColorStop(1, '#B87B3B');
  mctx.fillStyle = g;
  mctx.fillRect(0, 0, 920, 500);

  // Granelli e sassolini sulla sabbia
  for (let i = 0; i < 140; i++) {
    mctx.fillStyle = i % 2 === 0 ? 'rgba(120, 53, 15, 0.24)' : 'rgba(254, 243, 199, 0.32)';
    mctx.beginPath();
    mctx.arc((i * 73) % 920, (i * 47) % 500, 3 + (i % 6), 0, Math.PI * 2);
    mctx.fill();
  }

  updateDinoDigUI();
  const st = document.getElementById('dinopark-dig-status');
  if (st) st.textContent = '⛏️ Strofina il dito sulla sabbia per scoprire quale fossile di dinosauro si nasconde sotto!';
  if (announce) {
    speakItalian('Scava nella sabbia con il dito per scoprire il fossile del dinosauro!');
  }
}

function updateDinoDigUI() {
  const pctEl = document.getElementById('dinopark-dig-pct');
  const fillEl = document.getElementById('dinopark-dig-fill');
  if (pctEl) pctEl.textContent = `${dinoDigPct}%`;
  if (fillEl) fillEl.style.width = `${dinoDigPct}%`;
}

function digSandAt(x, y) {
  if (!dinoDigMaskCtx || dinoDigSolved) return;
  dinoDigMaskCtx.save();
  dinoDigMaskCtx.globalCompositeOperation = 'destination-out';
  const rad = 46;
  const rg = dinoDigMaskCtx.createRadialGradient(x, y, 10, x, y, rad);
  rg.addColorStop(0, 'rgba(0,0,0,1)');
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  dinoDigMaskCtx.fillStyle = rg;
  dinoDigMaskCtx.beginPath();
  dinoDigMaskCtx.arc(x, y, rad, 0, Math.PI * 2);
  dinoDigMaskCtx.fill();
  dinoDigMaskCtx.restore();

  spawnDinoParticles(x, y, ['#FDE68A', '#D97706', '#FFFBEB'], 5, 3.0);
  const now = performance.now();
  if (now - dinoDigLastSoundMs > 120) {
    dinoDigLastSoundMs = now;
    playDinoParkSound('dig');
  }

  // Calcola percentuale scavata nella zona centrale del fossile (240..680, 90..410)
  const imgData = dinoDigMaskCtx.getImageData(240, 90, 440, 320).data;
  let cleared = 0;
  let total = 0;
  for (let i = 3; i < imgData.length; i += 64) {
    total++;
    if (imgData[i] < 110) cleared++;
  }
  dinoDigPct = Math.min(100, Math.round((cleared / Math.max(1, total)) * 100));
  updateDinoDigUI();

  if (dinoDigPct >= 72 && !dinoDigSolved) {
    dinoDigSolved = true;
    dinoDigPct = 100;
    updateDinoDigUI();
    dinoDigMaskCtx.clearRect(0, 0, 920, 500);
    dinoParkShake = 10;
    playDinoParkSound(dinoDigTarget.id);
    spawnDinoRing(460, 250, '#FACC15');
    spawnDinoParticles(460, 250, ['#FACC15', '#22C55E', '#38BDF8', '#EC4899'], 44, 6.8, '🦴');
    addDinoParkScore(5);
    const st = document.getElementById('dinopark-dig-status');
    if (st) {
      st.textContent = `🎉 HAI SCOPERTO IL FOSSILE DI ${dinoDigTarget.emoji} ${dinoDigTarget.name.toUpperCase()}! ${dinoDigTarget.fact}`;
    }
    speakItalian(`Evviva! Hai scoperto il fossile di ${dinoDigTarget.name}! ${dinoDigTarget.fact}`);
  }
}

// --- DISEGNO DINOSAURI CARINI SU CANVAS ---
function drawCuteCanvasDino(ctx, dino, cx, cy, scale = 1, jump = 0) {
  ctx.save();
  const hopY = -Math.sin(jump * Math.PI) * 34;
  ctx.translate(cx, cy + hopY);
  ctx.scale(scale, scale);

  // Ombra morbida a terra
  ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 42 - hopY * 0.45, 48, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Corpo tondeggiante colorato
  ctx.fillStyle = dino.color;
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 4;

  if (dino.id === 'ptero') {
    // Ali spiegate
    const flap = Math.sin(dinoParkTime * 6) * 14;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-54, -36 + flap, -84, -8 + flap);
    ctx.quadraticCurveTo(-44, 16, 0, 12);
    ctx.quadraticCurveTo(44, 16, 84, -8 + flap);
    ctx.quadraticCurveTo(54, -36 + flap, 0, 0);
    ctx.fill();
    ctx.stroke();
    // Testa e becco
    ctx.beginPath();
    ctx.arc(0, -10, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.moveTo(16, -14);
    ctx.lineTo(44, -6);
    ctx.lineTo(16, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Coda
    ctx.beginPath();
    ctx.moveTo(-36, 8);
    ctx.quadraticCurveTo(-76, 6, -84, -14);
    ctx.quadraticCurveTo(-56, 28, -32, 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Placche dorsali / vela per Stegosauro e Spinosauro
    if (dino.id === 'stego' || dino.id === 'spino') {
      ctx.fillStyle = dino.id === 'stego' ? '#F97316' : '#F43F5E';
      if (dino.id === 'spino') {
        ctx.beginPath();
        ctx.arc(-6, -14, 44, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        [-30, -10, 10, 28].forEach((px) => {
          ctx.beginPath();
          ctx.moveTo(px - 10, -16);
          ctx.lineTo(px, -42);
          ctx.lineTo(px + 10, -16);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        });
      }
      ctx.fillStyle = dino.color;
    }

    // Tronco
    ctx.beginPath();
    ctx.ellipse(0, 8, 46, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pancino chiaro
    ctx.fillStyle = dino.belly;
    ctx.beginPath();
    ctx.ellipse(6, 16, 26, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Zampe
    ctx.fillStyle = dino.color;
    [-22, 18].forEach((lx) => {
      ctx.beginPath();
      ctx.roundRect(lx - 11, 24, 22, 22, 8);
      ctx.fill();
      ctx.stroke();
    });

    // Collo e testa
    const headX = dino.id === 'bronto' ? 42 : 34;
    const headY = dino.id === 'bronto' ? -54 : -26;
    if (dino.id === 'bronto') {
      ctx.lineWidth = 22;
      ctx.strokeStyle = dino.color;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(22, -6);
      ctx.quadraticCurveTo(32, -32, headX, headY + 12);
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#1E293B';
    }
    ctx.fillStyle = dino.color;
    ctx.beginPath();
    ctx.ellipse(headX, headY, 26, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Corna per Triceratopo
    if (dino.id === 'tricera') {
      ctx.fillStyle = '#FEF9C3';
      ctx.beginPath();
      ctx.moveTo(headX + 16, headY - 12);
      ctx.lineTo(headX + 38, headY - 26);
      ctx.lineTo(headX + 24, headY - 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Occhio felice
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(headX + 8, headY - 4, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(headX + 10, headY - 4, 3.4, 0, Math.PI * 2);
    ctx.fill();

    // Sorriso
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(headX + 10, headY + 4, 9, 0.1, Math.PI * 0.85);
    ctx.stroke();
  }

  // Etichetta nome
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.roundRect(-48, 48, 96, 22, 11);
  ctx.fill();
  ctx.fillStyle = '#1E293B';
  ctx.font = '700 13px Fredoka, Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(dino.name, 0, 59);

  ctx.restore();
}

function renderDinoParkFrame() {
  if (!dinoParkCtx || !dinoParkCanvas) return;
  const ctx = dinoParkCtx;
  dinoParkTime += 0.016;

  ctx.save();
  if (dinoParkShake > 0.2) {
    const sx = (Math.random() - 0.5) * dinoParkShake * 1.4;
    const sy = (Math.random() - 0.5) * dinoParkShake * 1.4;
    ctx.translate(sx, sy);
    dinoParkShake *= 0.86;
  } else {
    dinoParkShake = 0;
  }

  if (dinoParkMode === 'roar') {
    // Sfondo Valle Giurassica + Vulcano + Laghetto + Palme
    const sky = ctx.createLinearGradient(0, 0, 0, 310);
    sky.addColorStop(0, dinoParkVolcanoTimer > 0 ? '#FB923C' : '#38BDF8');
    sky.addColorStop(1, '#FEF3C7');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 920, 500);

    // Sole
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(110, 82, 46, 0, Math.PI * 2);
    ctx.fill();

    // Vulcano centrale cliccabile
    ctx.fillStyle = '#78350F';
    ctx.beginPath();
    ctx.moveTo(310, 310);
    ctx.lineTo(422, 116);
    ctx.lineTo(498, 116);
    ctx.lineTo(610, 310);
    ctx.closePath();
    ctx.fill();

    // Lava in cima al vulcano
    ctx.fillStyle = dinoParkVolcanoTimer > 0 ? '#EF4444' : '#F97316';
    ctx.beginPath();
    ctx.ellipse(460, 120, 40, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    if (dinoParkVolcanoTimer > 0) {
      dinoParkVolcanoTimer = Math.max(0, dinoParkVolcanoTimer - 0.016);
      if (Math.random() < 0.45) {
        spawnDinoParticles(460, 118, ['#EF4444', '#F97316', '#FACC15'], 4, 6.2);
      }
    }

    // Prato verde
    ctx.fillStyle = '#4ADE80';
    ctx.fillRect(0, 290, 920, 210);
    ctx.fillStyle = '#22C55E';
    ctx.beginPath();
    ctx.ellipse(220, 305, 290, 44, 0, 0, Math.PI * 2);
    ctx.ellipse(720, 310, 280, 46, 0, 0, Math.PI * 2);
    ctx.fill();

    // Laghetto azzurro per Spinosauro
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.ellipse(305, 445, 130, 36, 0, 0, Math.PI * 2);
    ctx.fill();

    // 6 Dinosauri interattivi
    DINO_PARK_CREATURES.forEach((d) => {
      const jmp = dinoParkJumpMap[d.id] || 0;
      if (jmp > 0) dinoParkJumpMap[d.id] = Math.max(0, jmp - 0.032);
      const bobY = d.id === 'ptero' ? Math.sin(dinoParkTime * 3) * 14 : 0;
      drawCuteCanvasDino(ctx, d, d.x, d.y + bobY, d.scale, jmp);
    });
  } else if (dinoParkMode === 'feed') {
    // Sfondo radura colorata + Dinosauro affamato al centro + 4 bolle cibo fluttuanti
    const bg = ctx.createLinearGradient(0, 0, 0, 500);
    bg.addColorStop(0, '#BAE6FD');
    bg.addColorStop(0.55, '#FEF9C3');
    bg.addColorStop(1, '#86EFAC');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 920, 500);

    // 4 Bolle cibo cliccabili in alto
    dinoFeedBubbles.forEach((b) => {
      b.y = b.baseY + Math.sin(dinoParkTime * 2.6 + b.phase) * 10;
      ctx.save();
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = b.food.col;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = '38px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.food.icon, b.x, b.y - 6);
      ctx.fillStyle = '#1E293B';
      ctx.font = '700 13px Fredoka, Nunito, sans-serif';
      ctx.fillText(b.food.label, b.x, b.y + 30);
      ctx.restore();
    });

    // Grande dinosauro affamato al centro
    if (dinoFeedCelebrate > 0) dinoFeedCelebrate = Math.max(0, dinoFeedCelebrate - 0.025);
    drawCuteCanvasDino(ctx, dinoFeedTarget, 460, 355, 1.55, dinoFeedCelebrate > 0 ? dinoFeedCelebrate % 1 : 0);

    // Fumetto desiderio
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(585, 250, 175, 62, 22);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#92400E';
    ctx.font = '700 20px Fredoka, Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fav = DINO_PARK_FOODS[dinoFeedTarget.favFood];
    ctx.fillText(`Voglio ${fav.icon}!`, 672, 281);
  } else if (dinoParkMode === 'dig') {
    // Sfondo roccia preistorica + fossile luminoso sotto + maschera sabbia da grattare!
    const rock = ctx.createRadialGradient(460, 250, 30, 460, 250, 460);
    rock.addColorStop(0, '#FEF3C7');
    rock.addColorStop(1, '#78350F');
    ctx.fillStyle = rock;
    ctx.fillRect(0, 0, 920, 500);

    // Cornice scavo
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 6;
    ctx.setLineDash([12, 10]);
    ctx.strokeRect(210, 72, 500, 356);
    ctx.setLineDash([]);

    // Fossile / Dinosauro nascosto
    drawCuteCanvasDino(ctx, dinoDigTarget, 460, 260, 1.75, dinoDigSolved ? (Math.sin(dinoParkTime * 6) + 1) * 0.25 : 0);
    ctx.fillStyle = '#78350F';
    ctx.font = '700 22px Fredoka, Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`🦴 FOSSILE DI ${dinoDigTarget.name.toUpperCase()}`, 460, 110);

    if (dinoDigMask) {
      ctx.drawImage(dinoDigMask, 0, 0);
    }
  }

  // Onde d'urto (rings)
  for (let i = dinoParkRings.length - 1; i >= 0; i--) {
    const rg = dinoParkRings[i];
    rg.r += 5.5;
    rg.life -= 0.035;
    if (rg.life <= 0) {
      dinoParkRings.splice(i, 1);
      continue;
    }
    ctx.save();
    ctx.globalAlpha = rg.life;
    ctx.strokeStyle = rg.color;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Particelle FX (lava, foglie, sabbia, cuori, stelle)
  for (let i = dinoParkParticles.length - 1; i >= 0; i--) {
    const pt = dinoParkParticles[i];
    pt.x += pt.vx;
    pt.y += pt.vy;
    pt.vy += 0.14;
    pt.life -= pt.decay;
    if (pt.life <= 0) {
      dinoParkParticles.splice(i, 1);
      continue;
    }
    ctx.save();
    ctx.globalAlpha = Math.max(0, pt.life);
    if (pt.icon) {
      ctx.font = '22px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pt.icon, pt.x, pt.y);
    } else {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
}

function startDinoParkLoop() {
  if (dinoParkRaf) return;
  const tick = () => {
    const panel = document.getElementById('panel-dinopark');
    if (panel && panel.classList.contains('is-visible')) {
      renderDinoParkFrame();
    }
    dinoParkRaf = requestAnimationFrame(tick);
  };
  dinoParkRaf = requestAnimationFrame(tick);
}

function setDinoParkMode(mode) {
  dinoParkMode = mode;
  const roarBtn = document.getElementById('btn-dinopark-mode-roar');
  const feedBtn = document.getElementById('btn-dinopark-mode-feed');
  const digBtn = document.getElementById('btn-dinopark-mode-dig');
  const roarBox = document.getElementById('dinopark-roar-controls');
  const feedBox = document.getElementById('dinopark-feed-controls');
  const digBox = document.getElementById('dinopark-dig-controls');

  if (roarBtn) roarBtn.classList.toggle('is-active', mode === 'roar');
  if (feedBtn) feedBtn.classList.toggle('is-active', mode === 'feed');
  if (digBtn) digBtn.classList.toggle('is-active', mode === 'dig');
  if (roarBox) roarBox.hidden = mode !== 'roar';
  if (feedBox) feedBox.hidden = mode !== 'feed';
  if (digBox) digBox.hidden = mode !== 'dig';

  playMarimbaNote(587.33, 0, 0.14);
  if (mode === 'feed') startNewDinoFeedRound(true);
  else if (mode === 'dig') startNewDinoDigRound(true);
  startDinoParkLoop();
}

function getDinoParkCanvasPoint(ev) {
  const rect = dinoParkCanvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * dinoParkCanvas.width,
    y: ((ev.clientY - rect.top) / rect.height) * dinoParkCanvas.height
  };
}

function initDinoParkGames() {
  dinoParkCanvas = document.getElementById('dinopark-canvas');
  if (!dinoParkCanvas) return;
  dinoParkCtx = dinoParkCanvas.getContext('2d');

  const roarBtn = document.getElementById('btn-dinopark-mode-roar');
  const feedBtn = document.getElementById('btn-dinopark-mode-feed');
  const digBtn = document.getElementById('btn-dinopark-mode-dig');
  const newDigBtn = document.getElementById('btn-dinopark-new-dig');

  if (roarBtn) roarBtn.addEventListener('click', () => setDinoParkMode('roar'));
  if (feedBtn) feedBtn.addEventListener('click', () => setDinoParkMode('feed'));
  if (digBtn) digBtn.addEventListener('click', () => setDinoParkMode('dig'));
  if (newDigBtn) newDigBtn.addEventListener('click', () => startNewDinoDigRound(true));

  document.querySelectorAll('[data-dino-act]').forEach((btn) => {
    btn.addEventListener('click', () => triggerDinoRoarAction(btn.dataset.dinoAct));
  });
  document.querySelectorAll('[data-dino-food]').forEach((btn) => {
    btn.addEventListener('click', () => handleDinoFeedChoice(btn.dataset.dinoFood));
  });

  dinoParkCanvas.addEventListener('pointerdown', (ev) => {
    const pt = getDinoParkCanvasPoint(ev);
    if (dinoParkMode === 'roar') {
      // Controlla vulcano
      if (pt.x >= 340 && pt.x <= 580 && pt.y >= 90 && pt.y <= 265) {
        triggerDinoRoarAction('volcano');
        return;
      }
      // Controlla dinosauro più vicino
      let hit = null;
      let best = 95;
      DINO_PARK_CREATURES.forEach((d) => {
        const dist = Math.hypot(pt.x - d.x, pt.y - d.y);
        if (dist < best) { best = dist; hit = d; }
      });
      if (hit) triggerDinoRoarAction(hit.id);
      else spawnDinoParticles(pt.x, pt.y, ['#84CC16', '#FACC15', '#38BDF8'], 14, 4.2, '🐾');
    } else if (dinoParkMode === 'feed') {
      for (const b of dinoFeedBubbles) {
        if (Math.hypot(pt.x - b.x, pt.y - b.y) <= b.r + 12) {
          handleDinoFeedChoice(b.food.id);
          return;
        }
      }
      if (Math.hypot(pt.x - 460, pt.y - 345) < 110) {
        playDinoParkSound(dinoFeedTarget.id);
        spawnDinoRing(460, 345, dinoFeedTarget.color);
      }
    } else if (dinoParkMode === 'dig') {
      dinoDigPointerDown = true;
      digSandAt(pt.x, pt.y);
    }
  });

  dinoParkCanvas.addEventListener('pointermove', (ev) => {
    if (dinoParkMode === 'dig' && dinoDigPointerDown) {
      const pt = getDinoParkCanvasPoint(ev);
      digSandAt(pt.x, pt.y);
    }
  });

  window.addEventListener('pointerup', () => { dinoDigPointerDown = false; });

  startNewDinoFeedRound(false);
  startNewDinoDigRound(false);
  startDinoParkLoop();
}
