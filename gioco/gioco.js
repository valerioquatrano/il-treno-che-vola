// Il treno che vola 3D · codice 3: la logica del gioco (EIN-3263)
// Solo regole e tempi: niente three.js e niente pagina, così si prova anche con Node (prova-logica.js).
// Le regole vengono da treno-maglev/livelli.md (EIN-3197); i tempi degli aiuti da aiuti.md (EIN-3243);
// le frasi da spiegazioni.md (EIN-3200) e suoni-e-voci.md (EIN-3201); i premi da premi.md (EIN-3199);
// le durate dei movimenti da treno-maglev-3d/movimenti.md (EIN-3255).
//
// Come si usa: la scena chiama tocca(n), via(), stop(), gioca(), diNuovo(), avanti(), aggiorna(dt)
// e, quando un'animazione finisce, trenoArrivato(), trenoAttaccato(), trenoTornato(), festaFinita().
// Il gioco risponde con eventi (prendiEventi()): la scena li disegna, i suoni li suona (codice 5).

const ROSSO = 'rosso', AZZURRO = 'azzurro';
export const altro = (polo) => (polo === ROSSO ? AZZURRO : ROSSO);

// ---------- frasi a voce: codice, testo (per la durata), quando ----------
export const FRASI = {
  // tutorial (tutorial.md, EIN-3198)
  V01: 'Guarda: il treno ha la pancia rossa.', V02: 'Questo magnete è azzurro. Lo giro.', V03: 'Ora sono rossi, come la pancia.',
  V04: 'Rosso con rosso si spinge via: vola!', V05: 'Adesso tocca a te.',
  V09: 'Ecco! Ora fai partire il treno.', V10: 'Ora è azzurro. Guarda la pancia.',
  // badge (badge.md, EIN-3202)
  V57: 'Hai fatto volare il treno dieci volte!', V58: "Poli uguali si spingono via: l'hai scoperto.", V59: 'Ora sei Pilota del treno che vola.',
  // la scelta di fine gioco, detta a voce (utente 21/12/2026): il badge subito, oppure il video e poi il badge
  V60: 'Tocca il badge, e lo prendi subito.', V61: 'Oppure tocca il video: guardi i treni, e poi prendi il badge.',
  V06: 'Tocca il magnete che non è rosso.',
  V07: 'Questo. Toccalo e diventa rosso.',
  V08: 'Se vuoi, guarda ancora come si fa.',
  N01: 'Questo. Toccalo e diventa azzurro.',
  V11: 'Il magnete ora è rosso, come la pancia.', V12: 'Il magnete azzurro tira giù il treno.', V13: 'Giralo: deve diventare rosso.',
  V14: 'Poli uguali si spingono via.', V15: 'Rosso con rosso: il treno si alza.',
  V16: 'Tutti rossi: il treno vola sopra.', V17: 'Gira i magneti azzurri, diventano rossi.',
  V18: 'Poli diversi si tirano vicino.', V19: 'Rosso e azzurro si attaccano.',
  V20: 'Hai copiato il magnete con il lucchetto.', V21: 'Guarda il lucchetto: lui è già giusto.',
  V22: 'Ogni magnete ha due poli.', V23: 'Se lo giri, cambia il polo in su.',
  V24: 'Tre magneti girati: strada libera!', V25: 'Un magnete era ancora azzurro.', V26: 'Gira tutti gli azzurri: devono diventare rossi.',
  V27: 'Il treno è un magnete anche lui.', V28: 'La sua pancia ha un polo.',
  V29: 'Dopo il cancello servono magneti azzurri.', V30: 'Dopo il cancello la pancia è azzurra.', V31: 'Prima del cancello rossi, dopo azzurri.',
  V32: 'Il cancello cambia il polo del treno.', V33: 'Prima rosso, poi azzurro.',
  V34: 'Rossi prima, azzurri dopo: perfetto!', V35: 'Guarda il colore della pancia, poi gira.',
  V36: 'Un magnete spinge anche senza toccare.', V37: "Tra treno e binario c'è aria.",
  V38: 'Due cancelli: rosso, azzurro, di nuovo rosso.', V39: 'Conta i cancelli: la pancia cambia.', V40: 'Tra i due cancelli metti gli azzurri.',
  V41: 'Quando vola, il treno non tocca il binario.', V42: 'Così scivola via veloce.',
  V43: 'Il lucchetto azzurro ti ha aiutato.', V44: 'Dopo il primo cancello serve azzurro.', V45: 'Copia il lucchetto azzurro nel tratto di mezzo.',
  V46: 'I Maglev veri si alzano con i magneti.', V47: 'Ce ne sono in Cina, Giappone e Corea.',
  V48: 'In salita e in discesa, sempre uguale.', V49: 'La regola non cambia in salita.', V50: 'Guarda la pancia e gira come sempre.',
  V51: 'In Cina un Maglev porta le persone.', V52: 'Corre nella città di Shanghai.',
  V53: 'Tunnel, ponte, tre cancelli: fatto!', V54: 'Conta i cancelli prima di girare.',
  V55: 'Un Maglev di prova ha fatto un record.', V56: 'Più di seicento chilometri all\'ora!',
};
// finché non ci sono i file audio (codice 5), la durata è una stima: 0,45 s a parola più 0,6 s di respiro
export const durataStimata = (codice) => 0.6 + 0.45 * FRASI[codice].split(/\s+/).length;

// per livello: successo, errore (perché + come fare), teoria, voce a 15 s (spiegazioni.md, aiuti.md)
export const VOCI = {
  1: { successo: ['V11'], errore: ['V12', 'V13'], teoria: ['V14', 'V15'], aiuto15: 'V06' },
  2: { successo: ['V16'], errore: ['V17'], teoria: ['V18', 'V19'], aiuto15: 'V06' },
  3: { successo: ['V20'], errore: ['V21'], teoria: ['V22', 'V23'], aiuto15: 'V06' },
  4: { successo: ['V24'], errore: ['V25', 'V26'], teoria: ['V27', 'V28'], aiuto15: 'V06' },
  5: { successo: ['V29'], errore: ['V30', 'V31'], teoria: ['V32', 'V33'], aiuto15: 'V31' },
  6: { successo: ['V34'], errore: ['V35'], teoria: ['V36', 'V37'], aiuto15: 'V35' },
  7: { successo: ['V38'], errore: ['V39', 'V40'], teoria: ['V41', 'V42'], aiuto15: 'V40' },
  8: { successo: ['V43'], errore: ['V44', 'V45'], teoria: ['V46', 'V47'], aiuto15: 'V45' },
  9: { successo: ['V48'], errore: ['V49', 'V50'], teoria: ['V51', 'V52'], aiuto15: 'V50' },
  10: { successo: ['V53'], errore: ['V54'], teoria: ['V55', 'V56'], aiuto15: 'V54' },
};

export const erroreDi = (livello, pancia) => (pancia === ROSSO && [5, 7, 8].includes(livello) ? ['V12', 'V13'] : VOCI[livello].errore);

// tempi (aiuti.md, movimenti.md)
export const TEMPI = {
  aiuto1: 15, aiuto2: 30, aiuto3: 33,   // secondi senza tocchi
  aloneErrore: 3,                       // l'alone sotto il magnete sbagliato
  premio: 6,                            // la scenetta del livello (premi.md)
  dissolvenza: 1,                       // al livello dopo (movimenti.md, 6)
};

// EIN-3459: il salvataggio, nel localStorage sotto la chiave «treno3d»: {"ultimoFatto": 0-10, "finito": true/false}.
// «finito» diventa vero solo con Avanti dopo la lezione del livello 10, cioè quando arriva il badge.
// Se «treno3d» non c'è ancora, si legge la chiave di prima, così chi ha già giocato non riparte dal livello 1.
const CHIAVE = 'treno3d';
const CHIAVE_PRIMA = 'treno-maglev-3d.ultimoLivelloFatto';
const fino10 = (n) => Math.max(0, Math.min(10, parseInt(n, 10) || 0));
export function leggiSalvataggio(memoria) {
  try {
    const x = JSON.parse(memoria?.getItem(CHIAVE) || 'null');
    if (x && typeof x === 'object') { const ultimoFatto = fino10(x.ultimoFatto); return { ultimoFatto, finito: x.finito === true && ultimoFatto >= 10 }; }
  } catch { /* chiave rovinata o memoria chiusa: si legge quella di prima */ }
  try { return { ultimoFatto: fino10(memoria?.getItem(CHIAVE_PRIMA)), finito: false }; } catch { return { ultimoFatto: 0, finito: false }; }
}
export function scriviSalvataggio(memoria, ultimoFatto, finito) {
  try { memoria?.setItem(CHIAVE, JSON.stringify({ ultimoFatto: fino10(ultimoFatto), finito: !!finito })); } catch { /* memoria piena o chiusa: si gioca lo stesso */ }
}

// ---------- la regola: chi incontra il treno, in ordine ----------
export function sequenza(L) {
  return L.pezzi.filter((p) => p.tipo === 'magnete' || p.tipo === 'cancello')
    .map((p) => (p.tipo === 'cancello' ? { tipo: 'cancello', arco: p.arco } : { tipo: 'magnete', n: p.magnete, polo: p.polo, bloccato: !!p.bloccato }));
}

// il viaggio con i poli di adesso: ogni tappa dice la pancia e se il treno vola o si attacca
export function viaggio(seq, poli) {
  let pancia = ROSSO;
  const tappe = [];
  for (const p of seq) {
    if (p.tipo === 'cancello') {
      const prima = pancia; pancia = altro(pancia);
      tappe.push({ tipo: 'cancello', prima, dopo: pancia });
      continue;
    }
    const polo = poli[p.n];
    if (polo !== pancia) { tappe.push({ tipo: 'magnete', n: p.n, polo, pancia, esito: 'attacca' }); return { arriva: false, fermo: p.n, tappe }; }
    tappe.push({ tipo: 'magnete', n: p.n, polo, pancia, esito: 'vola' });
  }
  return { arriva: true, fermo: null, tappe };
}

// il polo giusto di ogni magnete: quello della pancia nel suo tratto
export function poliGiusti(seq) {
  let pancia = ROSSO; const giusti = {};
  for (const p of seq) { if (p.tipo === 'cancello') pancia = altro(pancia); else giusti[p.n] = pancia; }
  return giusti;
}

// ---------- il gioco ----------
export function creaGioco({ livelli, livello = null, memoria = null, tutorial = false } = {}) {
  const eventi = [];
  const manda = (tipo, dati = {}) => eventi.push({ tipo, ...dati });
  const salvato = leggiSalvataggio(memoria);
  const salva = () => scriviSalvataggio(memoria, s.ultimoFatto, s.finito);

  const s = {
    fase: 'carica',   // pronto · viaggio · errore · arrivo · premio · lezione · passa · menu · fine
    livello: null, L: null, seq: null, giusti: null, poli: {},
    fermi: 0,          // secondi senza tocchi (aiuti)
    aiuto: 0,          // 0 niente, 1 aloni, 2 un magnete, 3 freccia su Rivedi
    timer: 0,          // per le fasi a tempo
    voci: [], voceFinoA: 0, ora: 0,
    ultimoViaggio: null, ultimoFatto: salvato.ultimoFatto, finito: salvato.finito,
  };

  // ---------- voci: mai due insieme (aiuti.md) ----------
  function parla(codici) {
    for (const c of [].concat(codici)) {
      const durata = durataStimata(c);
      const inizio = Math.max(s.ora, s.voceFinoA);
      s.voceFinoA = inizio + durata;
      s.voci.push({ c, inizio, durata });
    }
  }
  const tace = () => s.ora >= s.voceFinoA;
  function zittisci() { s.voci = []; s.voceFinoA = s.ora; manda('silenzio'); }

  // ---------- livelli ----------
  function apri(n) {
    s.livello = n; s.L = livelli[n - 1];
    s.seq = sequenza(s.L); s.giusti = poliGiusti(s.seq);
    s.poli = {}; for (const p of s.seq) if (p.tipo === 'magnete') s.poli[p.n] = p.polo;
    s.fermi = 0; s.aiuto = 0; s.toccato = false; s.rivedi = false;
    s.fase = 'pronto';
    zittisci();
    manda('livello', { livello: n, poli: { ...s.poli } });
  }
  function primoSbagliato() {
    for (const p of s.seq) if (p.tipo === 'magnete' && !p.bloccato && s.poli[p.n] !== s.giusti[p.n]) return p.n;
    return null;
  }
  const girevoli = () => s.seq.filter((p) => p.tipo === 'magnete' && !p.bloccato).map((p) => p.n);
  function spegniAiuti() { if (s.aiuto) manda('aiuti-spenti'); s.aiuto = 0; s.fermi = 0; s.aiuto3Pronto = false; }

  // all'inizio: il livello chiesto, se no quello dopo l'ultimo fatto; a gioco finito, la fine (senza badge: l'ha già avuto)
  if (livello) apri(livello);
  else if (s.finito) { s.fase = 'fine'; manda('fine'); }
  else apri(Math.min(10, s.ultimoFatto + 1));

  const api = {
    // il bambino ha scelto (badge o video): le frasi che restano da dire si fermano subito
    zittisci,
    // solo per l'amministratore: salta alla fine del gioco, senza segnare progressi (con la scelta badge/video, o solo il badge)
    provaFine(conScelta) {
      s.fase = 'fine';
      if (conScelta) { parla(['V57', 'V58', 'V59', 'V60', 'V61']); manda('fine', { badge: true }); } else manda('fine');
    },
    stato: () => ({ fase: s.fase, livello: s.livello, poli: { ...s.poli }, aiuto: s.aiuto, fermi: s.fermi, toccato: !!s.toccato, rivedi: !!s.rivedi, ultimoFatto: s.ultimoFatto, finito: s.finito, pronto: s.fase === 'pronto' && primoSbagliato() == null }),
    prendiEventi: () => eventi.splice(0),

    // il bambino tocca un magnete (aiuti.md: il conto riparte anche sui bloccati)
    tocca(n) {
      if (s.fase !== 'pronto') return false;
      const p = s.seq.find((q) => q.tipo === 'magnete' && q.n === n);
      if (!p) return false;
      spegniAiuti();
      s.toccato = true;
      if (p.bloccato) { manda('bloccato', { magnete: n, suono: 'S14' }); return false; }
      s.poli[n] = altro(s.poli[n]);
      manda('gira', { magnete: n, polo: s.poli[n], suono: 'S02' });
      // livello 1, seconda parte del tutorial: «Ecco! Ora fai partire il treno.» o «Ora è azzurro. Guarda la pancia.»
      if (s.livello === 1 && !tutorial) parla(s.poli[n] === s.giusti[n] ? (primoSbagliato() == null ? 'V09' : []) : 'V10');
      return true;
    },

    // il pulsante Via
    via() {
      if (s.fase !== 'pronto') return null;
      spegniAiuti(); zittisci();
      const v = viaggio(s.seq, s.poli);
      s.ultimoViaggio = v;
      s.fase = 'viaggio';
      manda('via', { arriva: v.arriva, fermo: v.fermo, tappe: v.tappe });
      return v;
    },

    // la scena dice che il treno si è appoggiato sul magnete sbagliato (movimenti.md, 3)
    trenoAttaccato() {
      if (s.fase !== 'viaggio' || s.ultimoViaggio.arriva) return;
      s.fase = 'errore'; s.timer = 0;
      const pancia = s.ultimoViaggio.tappe[s.ultimoViaggio.tappe.length - 1].pancia;
      // EIN-3472: con la pancia rossa (prima del cancello) le frasi dei livelli 5, 7 e 8 che parlano di azzurro non sono vere
      const V = { ...VOCI[s.livello], errore: erroreDi(s.livello, pancia) };
      manda('alone-errore', { magnete: s.ultimoViaggio.fermo, secondi: TEMPI.aloneErrore, suoni: ['S12', 'S11'] });
      // perché + come fare, poi la teoria: anche dopo l'errore (spiegazioni.md)
      // utente 21/12/2026: quando il treno cade si dice solo l'errore (perché + come fare); la spiegazione (teoria) si vede solo quando il treno arriva
      parla([...V.errore]);
      s.rivedi = true;
      manda('lezione', { livello: s.livello, esito: 'errore', magnete: s.ultimoViaggio.fermo, pancia, poloGiusto: s.giusti[s.ultimoViaggio.fermo], errore: V.errore, teoria: [] });
    },
    // la scena dice che il treno è tornato in partenza (dissolvenza)
    trenoTornato() {
      if (s.fase !== 'torna') return;
      s.fase = 'pronto'; s.fermi = 0; s.aiuto = 0;
      manda('lezione-chiusa');
      manda('pronto');
    },

    // arrivo: si appoggia, poi la festa
    trenoArrivato() {
      if (s.fase !== 'viaggio' || !s.ultimoViaggio.arriva) return;
      s.fase = 'premio'; s.timer = 0;
      if (!tutorial && s.livello > s.ultimoFatto) { s.ultimoFatto = s.livello; salva(); }
      manda('premio', { livello: s.livello, secondi: TEMPI.premio, pallino: s.livello, suono: 'S09' });
    },

    // STOP: sempre attivo, riporta al menu
    stop() {
      spegniAiuti(); zittisci();
      s.fasePrima = s.fase;
      s.fase = 'menu';
      manda('menu');
      return true;
    },
    // dal menu: si gioca il livello dopo l'ultimo fatto (mai ricominciare da capo); dopo il 10, la fine
    gioca() {
      if (s.fase !== 'menu' && s.fase !== 'carica') return false;
      if (s.finito) { s.fase = 'fine'; manda('fine'); return true; }
      apri(Math.max(1, Math.min(10, s.ultimoFatto + 1)));
      return true;
    },
    // Di nuovo: rimette i magneti come all'inizio, ma solo quando il treno è fermo; durante la lezione no
    diNuovo() {
      if (s.fase !== 'pronto') return false;
      apri(s.livello);
      return true;
    },
    // Avanti: non salta mai la lezione. Funziona solo quando la lezione è finita (fase «passa»)
    avanti() {
      if (s.fase !== 'passa') return false;
      manda('lezione-chiusa');
      // il badge: solo qui, con Avanti dopo la lezione del livello 10 (mai prima)
      if (s.livello >= 10) { s.fase = 'fine'; if (!tutorial) { s.finito = true; salva(); } parla(['V57', 'V58', 'V59', 'V60', 'V61']); manda('fine', { badge: true }); }
      else apri(s.livello + 1);
      return true;
    },

    // il tempo che passa (secondi)
    aggiorna(dt) {
      s.ora += dt;

      if (s.fase === 'pronto') {
        s.fermi += dt;
        if (s.aiuto < 1 && s.fermi >= TEMPI.aiuto1) {
          s.aiuto = 1;
          // EIN-3472: la voce V06 dice «il magnete che non è rosso», quindi si accendono solo quelli
          manda('aiuto-aloni', { magneti: VOCI[s.livello].aiuto15 === 'V06' ? girevoli().filter((n) => s.poli[n] !== ROSSO) : girevoli() });
          parla(VOCI[s.livello].aiuto15);
        }
        if (s.aiuto < 2 && s.fermi >= TEMPI.aiuto2) {
          const n = primoSbagliato();
          s.aiuto = 2;
          if (n != null) {
            manda('aiuto-uno', { magnete: n });
            parla(s.giusti[n] === ROSSO ? 'V07' : 'N01');
          }
        }
        // 33 s, e solo dopo che la voce dei 30 s è finita
        if (s.aiuto === 2 && s.fermi >= TEMPI.aiuto3 && tace()) {
          s.aiuto = 3;
          manda('aiuto-rivedi');
          parla('V08');
        }
      } else if (s.fase === 'errore') {
        s.timer += dt;
        if (s.timer >= TEMPI.aloneErrore && tace()) { s.fase = 'torna'; manda('torna'); }
      } else if (s.fase === 'premio') {
        s.timer += dt;
        if (s.timer >= TEMPI.premio) {
          s.fase = 'lezione'; s.timer = 0;
          const V = VOCI[s.livello];
          parla([...V.successo, ...V.teoria]);
          manda('lezione', { livello: s.livello, esito: 'successo', pancia: s.ultimoViaggio.tappe.filter((t) => t.tipo === 'magnete').pop()?.pancia || ROSSO, successo: V.successo, teoria: V.teoria });
        }
      } else if (s.fase === 'lezione') {
        // la lezione non si salta: si va avanti solo quando l'ultima frase è finita
        s.timer += dt;
        if (tace() && !s.voci.length) { s.fase = 'passa'; s.timer = 0; manda('lezione-finita'); }
      }
      // fase «passa»: si aspetta Avanti (interfaccia.md: alla fine del livello Avanti prende il posto di Via e pulsa)
      // voci: quelle che cominciano adesso (anche quelle chieste in questo passo)
      while (s.voci.length && s.voci[0].inizio <= s.ora + 1e-9) { const v = s.voci.shift(); manda('voce', { codice: v.c, testo: FRASI[v.c], durata: v.durata }); }
    },
  };
  return api;
}
