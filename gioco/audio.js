// Il treno che vola 3D · codice 5: suoni e frasi a voce (EIN-3265)
// Tabella dei suoni e delle frasi: treno-maglev/suoni-e-voci.md (EIN-3201).
// Regole della scheda:
// - una voce alla volta; la scena non aspetta mai l'audio più di 1 s;
// - «musica spenta» silenzia tutto: musica, suoni e voci;
// - niente voce del browser (speechSynthesis): se un file manca, c'è silenzio;
// - il treno fischia, non parla.
// Ogni suono suonato (o saltato perché manca il file) finisce in registro: serve alla prova con il browser senza audio.

// Per i suoni con il nome del codice (S01, S04…) il codice prova «suoni/S01.mp3», «.ogg», «.wav», «.flac».
// Quelli che c'erano su Freesound (serve un account) ora sono equivalenti CC0 o pubblico dominio: vedi suoni/LICENZE.md (EIN-3396, EIN-3413).
// inizio e durata in secondi: il taglio si fa qui, non nel file (sul computer non c'è un programma per tagliare).
export const SUONI = {
  S01: { file: 'S01', durata: 2, loop: true, volume: 0.25 },            // ronzio del magnete · Kenney Sci-Fi Sounds forceField_000 (0,95 s)
  S02: { file: 'click_001.ogg', volume: 0.7 },                            // clic del magnete che gira
  S03: { file: 'phaserUp1.mp3', volume: 0.6 },                            // whoosh: il treno si alza
  S04: { file: 'S04', loop: true, volume: 0.3 },                       // volo veloce · Kenney Sci-Fi Sounds spaceEngine_000 (5 s, tutto in loop)
  S05: { file: 'S05', durata: 1, volume: 0.6 },                         // fischio morbido · bart, Steam whistle (OGA) steamwhistle_0
  S06: { serie: [['S05', 0], ['S05', 0.6]] },                             // due fischi
  S07: { serie: [['S05', 0, 1], ['S05', 0.7, 1.12], ['S05', 1.4, 1.26]] },  // tre fischi a note diverse
  S08: { file: 'S08', durata: 2, volume: 0.6 },                         // fischio lungo · bart, Steam whistle (OGA) steam_whistle
  S09: { file: 'S09', durata: 2, volume: 0.5 },                         // fischio di festa · Flo Sorg, Luftrüssel (Wikimedia Commons)
  S10: { file: 'S10', durata: 1.5, volume: 0.5 },                       // tunnel · SketchMan3, wind whoosh loop (OGA)
  S11: { file: 'lowDown.mp3', volume: 0.5 },                              // scintille morbide: il treno si attacca
  S12: { file: 'drop_001.ogg', volume: 0.6 },                             // tonfo morbido
  S13: { file: 'phaseJump1.mp3', volume: 0.5 },                           // cancello che cambia polo
  S14: { file: 'tick_002.ogg', volume: 0.7 },                             // clic bloccato (lucchetto)
  S15: { file: 'glass_001.ogg', volume: 0.6 },                            // plin
  S16: { file: 'threeTone1.mp3', volume: 0.5 },                           // plin a scala
  S17: { file: 'pepSound1.mp3', volume: 0.5 },                            // boing morbido
  S18: { serie: [['S03', 0], ['S03', 0.6]] },                             // whoosh doppio
  S19: { serie: [['S19a', 0], ['S19b', 0.6]] },                           // coriandoli: pop, poi fruscio
  S19a: { file: 'S19a', volume: 0.25 },                                  // pop · AntumDeluge, Balloon Sounds balloon_pop (OGA, 0,55 s, tenuto basso)
  S19b: { file: 'S19b', durata: 1, volume: 0.4 },                        // fruscio di carta · Luckius, Various Paper Sound Effects «Paper Crushed - 1» (OGA, 1,2 s)
  S20: { file: 'chips-stack-1.ogg', volume: 0.5 },                        // clac a ritmo
  S21: { file: 'highUp.mp3', volume: 0.5 },                               // scia luminosa
  S22: { file: 'S22', durata: 3, volume: 0.4 },                         // fuochi leggeri · rubberduck, 25 CC0 bang/firework fw_04 (2,4 s)
  S23: { file: 'S23', durata: 1, volume: 0.5 },                         // bandierine · AntumDeluge, Large Wings Flap (OGA, 2,6 s: 3 colpi; 1 s = il primo)
  S24: { file: 'confirmation_001.ogg', volume: 0.6 },                     // vittoria finale
  S25: { file: 'S25.wav', loop: true, volume: 0.18 },                   // musica · OwlishMedia, Happy Clappy Loop (17,4 s in loop)
};

// i suoni della scenetta premio, livello per livello (premi.md: secondi 0, 2, 4, 6)
export const PREMI = {
  0: [['S05', 0]],                                               // il premio piccolo del tutorial
  1: [['S05', 0], ['S15', 6]],
  2: [['S06', 0], ['S23', 2], ['S15', 6]],
  3: [['S16', 2], ['S15', 6]],
  4: [['S17', 0], ['S15', 6]],
  5: [['S18', 2], ['S15', 6]],
  6: [['S07', 2], ['S15', 4], ['S15', 4.4], ['S15', 4.8], ['S15', 6]],
  7: [['S05', 6]],
  8: [['S20', 2], ['S20', 2.5], ['S20', 3], ['S20', 4], ['S20', 4.5], ['S20', 5], ['S05', 6]],
  9: [['S21', 0], ['S08', 6]],
  10: [['S22', 2], ['S09', 6]],
};

const ESTENSIONI = ['.mp3', '.ogg', '.wav', '.flac'];
const ASPETTA_MAX = 1.0;   // secondi: oltre, il suono o la voce si salta

export function creaAudio({ cartella = './', acceso = true, orologio = null } = {}) {
  const registro = [];
  const Ctx = typeof window !== 'undefined' ? (window.AudioContext || window.webkitAudioContext) : null;
  const ctx = Ctx ? new Ctx() : null;
  const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
  const ora = () => (orologio ? orologio() : ((typeof performance !== 'undefined' ? performance.now() : 0) - t0) / 1000);
  const scrivi = (cosa, codice, nota = '') => registro.push({ t: Math.round(ora() * 100) / 100, cosa, codice, nota });

  // un guadagno per tutto: «musica spenta» lo porta a 0
  let generale = null, musicaGain = null;
  if (ctx) {
    generale = ctx.createGain(); generale.gain.value = acceso ? 1 : 0; generale.connect(ctx.destination);
    musicaGain = ctx.createGain(); musicaGain.connect(generale);
  }
  let haAcceso = acceso;

  // il browser fa partire l'audio solo dopo un tocco: al primo tocco si sveglia
  if (ctx && typeof window !== 'undefined') {
    const sveglia = () => { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); };
    window.addEventListener('pointerdown', sveglia, { capture: true });
    window.addEventListener('keydown', sveglia, { capture: true });
    sveglia();
  }

  // ---------- i file ----------
  const buffer = {};   // nome → AudioBuffer · null se manca · Promise se si sta caricando
  async function scarica(url) {
    const r = await fetch(url);
    if (!r.ok) throw new Error(String(r.status));
    return ctx.decodeAudioData(await r.arrayBuffer());
  }
  function carica(nome, sottocartella) {
    if (nome in buffer) return buffer[nome];
    const nomi = /\.[a-z0-9]+$/.test(nome) ? [nome] : ESTENSIONI.map((e) => nome + e);
    buffer[nome] = (async () => {
      if (!ctx) return null;
      for (const n of nomi) {
        try { const b = await scarica(cartella + sottocartella + n); buffer[nome] = b; return b; } catch { /* il prossimo nome */ }
      }
      buffer[nome] = null;
      return null;
    })();
    return buffer[nome];
  }
  // aspetta il file al massimo 1 s; se non arriva, niente suono
  async function pronto(nome, sottocartella) {
    const b = carica(nome, sottocartella);
    if (!(b instanceof Promise)) return b;
    let fuoriTempo = false;
    const timer = new Promise((ok) => setTimeout(() => { fuoriTempo = true; ok(null); }, ASPETTA_MAX * 1000));
    const v = await Promise.race([b, timer]);
    return fuoriTempo ? undefined : v;   // undefined = troppo lento, null = non c'è
  }

  function suonaBuffer(b, { volume = 1, inizio = 0, durata = null, loop = false, nota = 1, uscita = generale, quando = 0 }) {
    const src = ctx.createBufferSource();
    src.buffer = b; src.playbackRate.value = nota;
    const g = ctx.createGain(); g.gain.value = volume;
    src.connect(g); g.connect(uscita);
    const t = ctx.currentTime + quando;
    if (loop) {
      src.loop = true;
      src.loopStart = inizio; src.loopEnd = durata ? Math.min(b.duration, inizio + durata) : b.duration;
      src.start(t, inizio);
    } else {
      const d = durata ? Math.min(durata, b.duration - inizio) : b.duration - inizio;
      // 0,05 s di sfumata in fondo: il taglio non fa «clic»
      g.gain.setValueAtTime(volume, t + Math.max(0, d / nota - 0.05));
      g.gain.linearRampToValueAtTime(0, t + d / nota);
      src.start(t, inizio, d);
    }
    return { src, g };
  }

  // ---------- suoni ----------
  const loop = {};   // codice → { src, g } dei suoni che girano
  async function suona(codice, { nota = 1 } = {}) {
    const s = SUONI[codice];
    if (!s) return;
    if (s.serie) {
      scrivi('suono', codice);
      for (const [c, dopo, n] of s.serie) setTimeout(() => suonaSemplice(c, n || 1, codice), dopo * 1000);
      return;
    }
    scrivi('suono', codice);
    await suonaSemplice(codice, nota);
  }
  async function suonaSemplice(codice, nota = 1, padre = null) {
    const s = SUONI[codice];
    const b = await pronto(s.file, 'suoni/');
    if (!b) { scrivi('manca', padre ? `${padre}·${codice}` : codice, b === undefined ? 'troppo lento' : 'file mancante'); return null; }
    if (!haAcceso) return null;
    return suonaBuffer(b, { volume: s.volume ?? 0.6, inizio: s.inizio || 0, durata: s.durata || null, nota });
  }
  async function avvia(codice) {   // i suoni in loop (S01, S04, S25)
    if (loop[codice]) return;
    loop[codice] = 'parte';
    const s = SUONI[codice];
    scrivi('loop-via', codice);
    const b = await pronto(s.file, 'suoni/');
    if (loop[codice] !== 'parte') return;   // fermato mentre caricava
    if (!b) { delete loop[codice]; scrivi('manca', codice, b === undefined ? 'troppo lento' : 'file mancante'); return; }
    loop[codice] = suonaBuffer(b, { volume: s.volume ?? 0.3, inizio: s.inizio || 0, durata: s.durata || null, loop: true,
      uscita: codice === 'S25' ? musicaGain : generale });
  }
  function ferma(codice, sfuma = 0.3) {
    const l = loop[codice];
    if (!l) return;
    delete loop[codice];
    scrivi('loop-stop', codice);
    if (l === 'parte' || !ctx) return;
    const t = ctx.currentTime;
    l.g.gain.setValueAtTime(l.g.gain.value, t);
    l.g.gain.linearRampToValueAtTime(0, t + sfuma);
    l.src.stop(t + sfuma + 0.02);
  }

  // ---------- voci: una alla volta ----------
  const coda = [];
  let voce = null;   // { src, fine } della voce che parla
  function parla(codice) {
    coda.push({ codice });
    prossima();
  }
  async function prossima() {
    if (voce || !coda.length) return;
    const v = coda.shift();
    const questa = { codice: v.codice, src: null };
    voce = questa;
    // il file si aspetta al massimo 1 s: se non arriva, silenzio e si va avanti
    const b = await pronto(v.codice + '.mp3', 'voci/');
    if (voce !== questa) return;   // zittita mentre caricava
    if (!b) {
      scrivi('manca', v.codice, b === undefined ? 'troppo lenta' : 'file mancante: silenzio');
      voce = null; prossima(); return;
    }
    scrivi('voce', v.codice);
    if (!haAcceso) { voce = null; prossima(); return; }
    const { src, g } = suonaBuffer(b, { volume: 1 });
    voce.src = src; voce.g = g;
    src.onended = () => { if (voce && voce.src === src) { voce = null; prossima(); } };
  }
  function zitto() {
    coda.length = 0;
    if (voce?.src) { try { voce.g.gain.setTargetAtTime(0, ctx.currentTime, 0.05); voce.src.stop(ctx.currentTime + 0.2); } catch { /* già finita */ } }
    if (voce) scrivi('zitto', voce.codice);
    voce = null;
  }

  // ---------- premio: i suoni della scenetta ----------
  let premioTimer = [];
  function premio(livello) {
    for (const t of premioTimer) clearTimeout(t);
    premioTimer = (PREMI[livello] || []).map(([c, dopo]) => setTimeout(() => suona(c), dopo * 1000));
  }
  function fermaPremio() { for (const t of premioTimer) clearTimeout(t); premioTimer = []; }

  return {
    suona, avvia, ferma, parla, zitto, premio, fermaPremio,
    // «musica spenta»: si spegne tutto, anche le voci e i suoni
    acceso(si) {
      haAcceso = si;
      scrivi('musica', si ? 'accesa' : 'spenta');
      if (!ctx) return;
      const t = ctx.currentTime;
      generale.gain.cancelScheduledValues(t);
      generale.gain.setValueAtTime(generale.gain.value, t);
      generale.gain.linearRampToValueAtTime(si ? 1 : 0, t + 0.15);
      if (!si) zitto();
    },
    fermaTutto() { for (const c of Object.keys(loop)) if (c !== 'S25') ferma(c); fermaPremio(); },
    precarica() { for (const s of Object.values(SUONI)) if (s.file) carica(s.file, 'suoni/'); },
    registro,
    contesto: ctx,
  };
}
