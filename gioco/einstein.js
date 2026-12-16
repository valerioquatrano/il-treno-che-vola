// Il treno che vola 3D · Einstein animato in alto a destra (EIN-3336)
//
// Einstein è un personaggio DISEGNATO, originale, nello stile del plastico del gioco: forme semplici e morbide,
// capelli bianchi, baffi bianchi, maglione. Niente foto (decisione di Valerio: una foto vera deformata fa fare
// a una persona reale cose che non ha fatto). È disegnato con il canvas 2D, senza immagini da caricare.
// Braccia e mani sono dello stesso disegno e restano sempre intere dentro la cornice (prova-einstein.py lo controlla).
//
// Regole (storyboard.md):
// - Einstein sta solo nel riquadro x 0,70-1, y 0-0,35 del palco 1280 × 720;
// - il tasto STOP rosso (lato 80 a 1176, 24) resta libero: la cornice sta nella parte sinistra del riquadro;
// - movimenti morbidi, con partenza e arrivo lenti; niente tremolii né rimbalzi.
//
// Come si usa (modulo autonomo; disegna su un canvas 2D):
//   import { creaEinstein } from './einstein.js';
//   const einstein = creaEinstein();
//   einstein.gesto('saluta');                       // un gesto per nome (elenco: einstein.GESTI)
//   einstein.disegna(ctx, secondi);                 // ogni fotogramma; ctx ha già la scala del palco 1280 × 720
//   einstein.disegnaQuadro(ctx, n, t);              // oppure: i gesti del quadro n dello storyboard, al secondo t

export const RIQUADRO = { x: 896, y: 0, w: 384, h: 252 };   // x 0,70-1 e y 0-0,35 di 1280 × 720
export const STOP = { x: 1176, y: 24, lato: 80 };
// la cornice di Einstein sul palco: lontana dal tasto STOP (che parte da x 1176)
export const CORNICE = { x0: 902, y0: 6, x1: 1162, y1: 244, raggio: 22 };

// ---------- il personaggio ----------
// Coordinate «del corpo»: l'origine è la base del collo, y in giù. Sul palco la base del collo sta in (CX, CY).
// K: quanto è grande il corpo; TESTA: quanto è più grande la testa (stile «testa grande»). Einstein riempie la cornice.
const CX = 1034, CY = 162, K = 1.2, TESTA = 1.3;
const SPALLA = { s: [-38, 16], d: [38, 16] };   // s = la spalla a sinistra dello schermo, d = a destra
const L1 = 44, L2 = 42;                        // braccio e avambraccio
const MG = 1.15;                               // le mani, un poco più grandi
const MANO = 19 * MG;                          // dal polso alla punta delle dita
const COL = {
  pelle: '#F2C8A2', pelleScura: '#D9A07A', bordoPelle: '#A8714F',
  capelli: '#F7F5EF', bordoCapelli: '#B9B3A8', ombraCapelli: '#E2DED4',
  maglia: '#86705C', magliaScura: '#6A5646', bordoMaglia: '#4C3A2E', bottone: '#3E3027',
  camicia: '#FBF8F1', bordoCamicia: '#B9B1A2',
  occhio: '#2B2420', bocca: '#6B2E26', lingua: '#D9776A', guance: '#E8836F',
  fondoAlto: '#CFE0EA', fondoBasso: '#A7C1D1', bordoCornice: '#F4EEDF', lineaCornice: '#8A7A6A',
  segni: '#FFFFFF', vento: '#FFFFFF',
};

// ---------- aiuti ----------
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;
const morbido = (k) => { k = clamp(k); return k * k * k * (k * (k * 6 - 15) + 10); };   // partenza e arrivo lenti
const GRADI = Math.PI / 180;
const DUE_PI = Math.PI * 2;
const vicinoA = (ang, rif) => ang + 360 * Math.round((rif - ang) / 360);

// ---------- le braccia: dalla posizione del polso agli angoli (calcolati una volta sola, all'avvio) ----------
// Così tra un gesto e l'altro si muovono gli angoli: il braccio non salta mai e resta sempre della stessa lunghezza.
function angoliBraccio(lato, x, y, gomito) {
  const [sx, sy] = SPALLA[lato];
  const dx = x - sx, dy = y - sy;
  const d = clamp(Math.hypot(dx, dy), Math.abs(L1 - L2) + 1, L1 + L2 - 0.5);
  const base = Math.atan2(dy, dx);
  const a = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const fuori = lato === 's' ? -1 : 1;
  const prove = [base + a, base - a].map((a1) => {
    const ex = sx + L1 * Math.cos(a1), ey = sy + L1 * Math.sin(a1);
    return { a1, a2: Math.atan2(y - ey, x - ex), ex, ey };
  });
  // il gomito va «fuori» (lontano dal corpo, il solito) oppure «giu» (sotto)
  const voto = (p) => (gomito === 'giu' ? p.ey : p.ex * fuori);
  const p = voto(prove[0]) >= voto(prove[1]) ? prove[0] : prove[1];
  return [p.a1 / GRADI, p.a2 / GRADI];
}
// gli angoli del braccio a riposo (mani unite davanti alla pancia): servono a scegliere il giro più corto
const RIF = { s: angoliBraccio('s', -16, 40, 'fuori'), d: angoliBraccio('d', 16, 40, 'fuori') };

// una mano in posa: x, y del polso; a = angolo della mano (0 a destra, 90 giù, −90 su); di = dita aperte (0 pugno, 1 aperte);
// ind = indice teso; po = pollice teso; pl = da che parte sta il pollice (1 o −1);
// ag = la mano saluta (gradi), gi = il dito fa un giro (gradi), on = la mano fa l'onda (gradi), gomito = 'fuori' o 'giu'
function mano(lato, { x, y, a = null, di = 0.6, ind = 0, po = 0.4, pl = 1, ag = 0, gi = 0, on = 0, gomito = 'fuori' }) {
  const [a1, a2] = angoliBraccio(lato, x, y, gomito);
  const b1 = vicinoA(a1, RIF[lato][0]), b2 = vicinoA(a2, RIF[lato][1]);
  const o = { [lato + '1']: b1, [lato + '2']: b2, [lato + 'f']: a === null ? 0 : 1, [lato + 'a']: a === null ? b2 : vicinoA(a, b2),
    [lato + 'di']: di, [lato + 'in']: ind, [lato + 'po']: po, [lato + 'pl']: pl, [lato + 'ag']: ag, [lato + 'gi']: gi, [lato + 'on']: on };
  return o;
}
const S = (p) => mano('s', p);
const D = (p) => mano('d', p);

// ---------- la posa ----------
// alpha: quanto si vede
// corpo: bx, by (spostamento), br (inclinazione, gradi), vicino (si avvicina: più grande), spalle (alza le spalle)
// testa: tr (inclinazione, gradi), tx, ty, giro (−1 gira verso sinistra, 1 verso destra), china (1 guarda giù, −1 in su)
// sguardo: gx (−1 sinistra, 1 destra), gy (−1 su, 1 giù) · occhi: 1 normali, 0 chiusi, più di 1 spalancati
// sopracciglia: sopr (tutte e due, in su), soprS e soprD (solo la sinistra o la destra dello schermo), aggrotta (0-1)
// bocca: sorriso (meno di 0: angoli in giù), soffio (labbra a «o» piccola), bocca (bocca aperta), guance (gonfie), vento (soffia)
// movimenti continui della testa: onda (ondeggia, gradi), no (dice no)
// braccia: s1, s2, sa … e d1, d2, da … (vedi mano())
const RIPOSO = {
  alpha: 1, bx: 0, by: 0, br: 0, vicino: 0, spalle: 0,
  tr: 0, tx: 0, ty: 0, giro: 0, china: 0, gx: 0, gy: 0, occhi: 1,
  sopr: 0, soprS: 0, soprD: 0, aggrotta: 0, sorriso: 0.3, soffio: 0, bocca: 0, guance: 0, vento: 0,
  onda: 0, no: 0, frecce: 0, raggi: 0,
  ...S({ x: -16, y: 40, a: 10, di: 0.55, pl: 1 }),
  ...D({ x: 16, y: 40, a: 170, di: 0.55, pl: -1 }),
};
const NOMI = Object.keys(RIPOSO);
const RESTANO = new Set(['alpha']);   // finito un gesto, questi restano come sono (dopo «sfuma» Einstein resta nascosto)

// un gesto «sali, tieni, torna»: arriva alla posa in «su» secondi, la tiene fino a «fino», torna a riposo entro «durata»
const tieni = (durata, su, fino, posa, quadri) => ({ durata, quadri, chiavi: [[su, posa], [fino, posa]] });

// ---------- i gesti dello storyboard (intro-einstein/storyboard.md) ----------
// Ogni gesto deve riconoscersi da una foto sola. Tra una chiave e l'altra la curva è morbida; alla fine tutto torna a riposo.
const G = {
  // quadro 1: compare con una dissolvenza
  compare: { durata: 1.2, quadri: [1], chiavi: [[0, { alpha: 0 }], [1.2, { alpha: 1 }]], resta: { alpha: 1 } },
  // quadro 1: saluta con la mano aperta in alto, sorride, testa piegata
  saluta: tieni(3.6, 0.8, 2.8, { tr: 7, sorriso: 1.2, sopr: 0.8, gx: -0.2, ...D({ x: 64, y: -36, a: -80, di: 1, po: 1, pl: -1, ag: 20 }) }, [1]),
  // quadri 1 e 2: indica giù a sinistra (le graffette, la calamita)
  'indica-giu': tieni(3.2, 0.9, 2.3, { giro: -0.7, china: 0.6, gx: -1, gy: 1, br: -3, tr: -5, sopr: 0.6,
    ...S({ x: -60, y: 14, a: 140, di: 0, ind: 1, po: 0.2, pl: -1 }) }, [1, 2]),
  // quadri 2, 5 e 15: indica a sinistra con il braccio teso
  'indica-sinistra': tieni(3.2, 0.9, 2.3, { giro: -0.9, gx: -1, br: -4, tr: -3, sopr: 0.8, soprS: 0.4, sorriso: 0.7,
    ...S({ x: -62, y: -14, a: 185, di: 0, ind: 1, po: 0.3, pl: 1 }) }, [2, 5, 15]),
  // quadri 5 e 15: indica a destra, un poco in giù (sotto il tasto STOP)
  'indica-destra': tieni(3.2, 0.9, 2.3, { giro: 0.9, gx: 1, gy: 0.4, br: 4, tr: 3, sopr: 0.8, soprD: 0.4, sorriso: 0.7,
    ...D({ x: 60, y: 8, a: 15, di: 0, ind: 1, po: 0.3, pl: -1 }) }, [5, 15]),
  // quadro 14: guarda e indica lontano, in alto a sinistra, con gli occhi stretti; l'altra mano sul fianco
  'indica-lontano': tieni(3.4, 1.0, 2.5, { giro: -0.8, china: -0.6, gx: -1, gy: -1, occhi: 0.55, aggrotta: 0.6, tr: -6, br: -3,
    ...S({ x: -56, y: -76, a: -135, di: 0, ind: 1, po: 0.2, pl: 1 }),
    ...D({ x: 56, y: 40, a: 160, di: 0.1, pl: -1 }) }, [14]),
  // quadri 2, 8 e 16: guarda giù, mani sui fianchi
  'guarda-giu': tieni(2.8, 0.9, 2.0, { china: 1.3, gy: 1, occhi: 0.55, ty: 6, tr: 4, sopr: -0.2, sorriso: 0.2,
    ...S({ x: -56, y: 35, a: 20, di: 0.1, pl: 1 }), ...D({ x: 56, y: 35, a: 160, di: 0.1, pl: -1 }) }, [2, 8, 16]),
  // quadro 4: gira la testa e guarda a sinistra, con la mano sotto il mento
  'guarda-sinistra': tieni(2.8, 0.9, 2.0, { giro: -1.1, gx: -1, gy: -0.1, tr: 5, sopr: 0.3,
    ...D({ x: 22, y: 2, a: -105, di: 0.1, ind: 0.7, po: 0.6, pl: -1, gomito: 'giu' }) }, [4]),
  // quadro 3: le due mani aperte, una verso l'altra, si avvicinano (due calamite)
  'avvicina-mani': { durata: 3.8, quadri: [3], chiavi: [
    [0.8, { aggrotta: 0.5, gy: 0.6, china: 0.3, soffio: 0.4, frecce: 1, ...S({ x: -64, y: 0, a: 0, di: 1, po: 0.6, pl: -1, gomito: 'giu' }), ...D({ x: 64, y: 0, a: 180, di: 1, po: 0.6, pl: 1, gomito: 'giu' }) }],
    [2.4, { frecce: 1, ...S({ x: -26, y: 4, a: 0, di: 1, po: 0.6, pl: -1, gomito: 'giu' }), ...D({ x: 26, y: 4, a: 180, di: 1, po: 0.6, pl: 1, gomito: 'giu' }) }],
    [2.9, { aggrotta: 0.5, gy: 0.6, china: 0.3, soffio: 0.4, frecce: 0, ...S({ x: -26, y: 4, a: 0, di: 1, po: 0.6, pl: -1, gomito: 'giu' }), ...D({ x: 26, y: 4, a: 180, di: 1, po: 0.6, pl: 1, gomito: 'giu' }) }],
  ] },
  // quadro 3: «ricordalo»: alza un dito vicino alla testa, un sopracciglio su
  ricordalo: tieni(3.2, 0.8, 2.4, { soprD: 1.4, tr: -7, sorriso: 0.6, occhi: 1.1, gx: 0.2,
    ...D({ x: 62, y: -50, a: -90, di: 0, ind: 1, po: 0.2, pl: -1 }) }, [3]),
  // quadro 4: «una grande calamita»: allarga le braccia
  'braccia-larghe': tieni(3.4, 1.0, 2.5, { spalle: 0.3, sopr: 1, sorriso: 1, bocca: 0.5,
    ...S({ x: -62, y: -24, a: 195, di: 1, po: 1, pl: 1 }), ...D({ x: 62, y: -24, a: -15, di: 1, po: 1, pl: -1 }) }, [4]),
  // quadro 6: «ricordare»: si tocca la fronte con un dito, occhi chiusi
  'tocca-fronte': tieni(3.4, 1.0, 2.5, { occhi: 0, tr: 6, sopr: 0.6, soffio: 0.3, sorriso: 0,
    ...D({ x: 40, y: -58, a: -140, di: 0, ind: 1, po: 0.3, pl: -1, gomito: 'giu' }) }, [6]),
  // quadro 8: «una calamita che gira»: fa girare un dito in alto, gli occhi lo seguono
  'gira-dito': tieni(4.2, 0.9, 3.4, { gx: 1, gy: -1, giro: 0.4, china: -0.3, soffio: 0.5, tr: 4,
    ...D({ x: 62, y: -50, a: -90, di: 0, ind: 1, po: 0.2, pl: -1, gi: 7 }) }, [8]),
  // quadro 9: «vola»: le mani aperte in alto, viso al cielo, bocca a «o»
  vola: tieni(3.6, 1.1, 2.6, { china: -0.9, gy: -1, sopr: 1.4, bocca: 0.9, occhi: 1.2, by: -2,
    ...S({ x: -52, y: -84, a: -105, di: 1, po: 1, pl: -1 }), ...D({ x: 52, y: -84, a: -75, di: 1, po: 1, pl: 1 }) }, [9]),
  // quadro 10: «freddissime»: si stringe le braccia, spalle su, occhi strizzati, bocca in giù
  freddo: tieni(3.8, 1.2, 2.7, { spalle: 1.2, china: 0.3, occhi: 0.1, aggrotta: 1, sorriso: -1,
    ...S({ x: 26, y: 12, a: -20, di: 1, po: 0.5, pl: -1, gomito: 'giu' }), ...D({ x: -26, y: 18, a: 200, di: 1, po: 0.5, pl: 1, gomito: 'giu' }) }, [10]),
  // quadro 11: «si solleva»: alza piano una mano aperta, il palmo in su
  'mano-su': { durata: 4.2, quadri: [11], chiavi: [
    [0.6, { ...D({ x: 44, y: 8, a: -10, di: 1, po: 0.7, pl: -1 }) }],
    [3.0, { sorriso: 0.6, sopr: 0.6, gx: 0.8, gy: -0.8, tr: 4, ...D({ x: 62, y: -52, a: -10, di: 1, po: 0.7, pl: -1 }) }],
    [3.5, { sorriso: 0.6, sopr: 0.6, gx: 0.8, gy: -0.8, tr: 4, ...D({ x: 62, y: -52, a: -10, di: 1, po: 0.7, pl: -1 }) }],
  ] },
  // quadro 12: «l'onda»: la mano fa l'onda, la testa ondeggia piano e gli occhi seguono
  onda: tieni(4.6, 1.0, 3.8, { onda: 6, sopr: 0.4, sorriso: 0.6, gx: -0.8,
    ...S({ x: -56, y: -10, a: 180, di: 1, po: 0.4, pl: 1, on: 14 }) }, [12]),
  // quadro 13: «no»: fa no con il dito, sopracciglia aggrottate, bocca in giù
  'no-dito': tieni(3.6, 0.8, 2.8, { aggrotta: 1, sorriso: -0.8, no: 0.25, tr: -4,
    ...D({ x: 58, y: -44, a: -90, di: 0, ind: 1, po: 0.2, pl: -1, ag: 16 }) }, [13]),
  // quadro 13: «l'aria»: soffia, guance gonfie, occhi socchiusi
  soffia: tieni(3, 0.9, 2.1, { soffio: 1, guance: 1.3, occhi: 0.5, giro: -0.5, gx: -0.6, tr: -4, vento: 1 }, [13]),
  // quadro 14: «603 chilometri all'ora!»: le mani aperte ai lati della testa, occhi spalancati, bocca aperta
  meraviglia: tieni(3, 0.8, 2.1, { occhi: 1.45, sopr: 1.5, bocca: 1.1, sorriso: 0.3, china: -0.2, raggi: 1,
    ...S({ x: -62, y: -50, a: -115, di: 1, po: 1, pl: -1 }), ...D({ x: 62, y: -50, a: -65, di: 1, po: 1, pl: 1 }) }, [14]),
  // quadri 15 e 16: annuisce sorridendo, con il pollice in su
  annuisce: { durata: 2.8, quadri: [15, 16], chiavi: [
    [0.5, { china: 0.8, ty: 4, sorriso: 1, ...D({ x: 60, y: -12, a: 180, di: 0, po: 1, pl: 1 }) }],
    [1.0, { china: -0.1, ty: 0 }], [1.5, { china: 0.8, ty: 4 }],
    [2.1, { china: -0.1, ty: 0, sorriso: 1, ...D({ x: 60, y: -12, a: 180, di: 0, po: 1, pl: 1 }) }],
  ] },
  // quadro 17: sorride. Sorriso grande, occhi a mezzaluna, guance rosse, mani unite sotto il petto
  sorride: tieni(2.8, 0.8, 2.0, { sorriso: 1.5, occhi: 0, guance: 0.6, tr: -5, sopr: 0.4,
    ...S({ x: -14, y: 22, a: 10, di: 0.5, pl: 1 }), ...D({ x: 14, y: 22, a: 170, di: 0.5, pl: -1 }) }, [1, 17]),
  // quadro 17: «tocca a te»: la mano aperta, il palmo in su, verso il plastico; sorride
  'tocca-a-te': tieni(3.6, 1.0, 2.6, { sorriso: 1.2, sopr: 0.6, giro: -0.5, gx: -0.6, gy: 0.5, tr: -6,
    ...S({ x: -60, y: 8, a: 165, di: 1, po: 0.8, pl: 1 }) }, [17]),
  // quadro 17: alla fine sfuma
  sfuma: { durata: 1.2, quadri: [17], chiavi: [[1.2, { alpha: 0 }]], resta: { alpha: 0 } },
  // torna fermo
  riposo: { durata: 0.8, quadri: [], chiavi: [] },
};
export const GESTI = Object.keys(G);

// ---------- la scaletta di ogni quadro: [secondo, gesto] ----------
// I secondi sono a stima, sulle frasi del copione: vanno ritoccati quando ci sarà la voce registrata.
export const SCALETTA = {
  1: [[0, 'compare'], [1.2, 'saluta'], [6, 'indica-giu'], [10.5, 'sorride']],
  2: [[0.3, 'guarda-giu'], [3.5, 'indica-sinistra'], [7.5, 'indica-giu']],
  3: [[3.5, 'avvicina-mani'], [15, 'ricordalo']],
  4: [[1.5, 'braccia-larghe'], [10, 'guarda-sinistra']],
  5: [[4.5, 'indica-sinistra'], [13, 'indica-destra']],
  6: [[1.5, 'tocca-fronte']],
  8: [[1, 'gira-dito'], [11, 'guarda-giu']],
  9: [[7, 'vola']],
  10: [[1.5, 'freddo']],
  11: [[2, 'mano-su']],
  12: [[2, 'onda']],
  13: [[1, 'no-dito'], [8, 'soffia']],
  14: [[1, 'indica-lontano'], [12.5, 'meraviglia']],
  15: [[3, 'indica-sinistra'], [8, 'indica-destra'], [13.5, 'annuisce']],
  16: [[1, 'guarda-giu'], [8, 'annuisce']],
  17: [[0.5, 'sorride'], [3.4, 'tocca-a-te'], [8.6, 'sfuma']],
};

// la posa di un gesto al secondo t, partendo dalla posa «da»
function posaGesto(nome, t, da) {
  const g = G[nome];
  const o = {};
  for (const p of NOMI) {
    const fine = g.resta && p in g.resta ? g.resta[p] : RESTANO.has(p) ? da[p] : RIPOSO[p];
    let ta = 0, va = da[p], tb = g.durata, vb = fine;
    let trovata = false;
    for (const [tk, c] of g.chiavi) {
      if (!(p in c)) continue;
      if (tk <= t) { ta = tk; va = c[p]; } else { tb = tk; vb = c[p]; trovata = true; break; }
    }
    if (!trovata && t >= g.durata) { o[p] = fine; continue; }
    o[p] = tb > ta ? lerp(va, vb, morbido((t - ta) / (tb - ta))) : vb;
  }
  return o;
}

// la posa di una scaletta [[secondo, gesto], …] al secondo t
function posaScaletta(lista, t, inizio) {
  let posa = { ...inizio };
  for (let i = 0; i < lista.length; i++) {
    const [ti, nome] = lista[i];
    if (t < ti) break;
    const fino = i + 1 < lista.length ? Math.min(t, lista[i + 1][0]) : t;
    posa = posaGesto(nome, fino - ti, posa);
  }
  return posa;
}

// il battito delle palpebre: breve, ogni 4-5 secondi
function battito(t) {
  const periodo = 4.1, k = Math.floor(t / periodo);
  let v = 0;
  for (const j of [k - 1, k, k + 1]) {
    const c = j * periodo + 1.3 + 1.1 * Math.sin(j * 12.9898);
    v = Math.max(v, 1 - Math.abs(t - c) / 0.11);
  }
  return morbido(v);
}

// la posa completa al secondo T: respiro, ondeggi, palpebre e i movimenti continui delle mani
function completa(posa, T) {
  const o = { ...posa };
  const respiro = Math.sin((T * DUE_PI) / 4.6);
  o.by = posa.by - 1.2 * respiro;                                     // il busto sale e scende appena
  const ondata = Math.sin(T * DUE_PI * 0.45);
  o.tr = posa.tr + 0.8 * Math.sin(T * DUE_PI * 0.11) + posa.onda * ondata;
  o.br = posa.br - posa.onda * 0.3 * ondata;
  o.giro = posa.giro + posa.no * 4 * Math.sin(T * DUE_PI * 0.9);
  o.chiusi = clamp(Math.max(1 - posa.occhi, battito(T)));
  o.aperti = posa.occhi * (1 - battito(T));
  for (const l of ['s', 'd']) {
    // la mano che saluta o fa no: il polso va avanti e indietro
    o[l + 'w'] = posa[l + 'ag'] * Math.sin(T * DUE_PI * 1.6);
    // il dito che gira: la mano fa un piccolo giro
    const gi = posa[l + 'gi'];
    o[l + '1'] = posa[l + '1'] + gi * Math.sin(T * DUE_PI * 0.9);
    o[l + '2'] = posa[l + '2'] + gi * 1.4 * Math.cos(T * DUE_PI * 0.9);
    // l'onda: braccio e avambraccio salgono e scendono sfasati, la mano segue l'onda
    const on = posa[l + 'on'];
    o[l + '1'] += on * 0.8 * Math.sin(T * DUE_PI * 0.6);
    o[l + '2'] += on * 1.2 * Math.sin(T * DUE_PI * 0.6 - 1.2);
    o[l + 'w'] += on * 1.4 * Math.sin(T * DUE_PI * 0.6 - 2.2);
  }
  return o;
}

// ---------- la geometria: dove sta ogni pezzo sul palco ----------
// matrice 2D [a, b, c, d, e, f] come in canvas: x' = a·x + c·y + e, y' = b·x + d·y + f
const per = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
const sposta = (x, y) => [1, 0, 0, 1, x, y];
const ruota = (a) => [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0];
const scala = (s) => [s, 0, 0, s, 0, 0];
const punto = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

function scheletro(o) {
  const corpo = per(per(sposta(CX + o.bx, CY + o.by), ruota(o.br * GRADI)), scala(K * (1 + 0.08 * o.vicino)));
  const alzaSpalle = 5 * o.spalle;
  // la testa: perno sul collo, poi inclinazione e spostamento; le spalle alte la abbassano un poco
  const testa = per(per(per(per(corpo, sposta(0, -10 + 3 * o.spalle)), ruota(o.tr * GRADI)), sposta(o.tx, o.ty - 39)), scala(TESTA));
  const braccia = {};
  for (const l of ['s', 'd']) {
    const [sx, sy0] = SPALLA[l], sy = sy0 - alzaSpalle;
    const a1 = o[l + '1'] * GRADI, a2 = o[l + '2'] * GRADI;
    const ex = sx + L1 * Math.cos(a1), ey = sy + L1 * Math.sin(a1);
    const wx = ex + L2 * Math.cos(a2), wy = ey + L2 * Math.sin(a2);
    const am = (lerp(o[l + '2'], o[l + 'a'], o[l + 'f']) + o[l + 'w']) * GRADI;
    braccia[l] = { sx, sy, ex, ey, wx, wy, am };
  }
  return { corpo, testa, braccia };
}

// i punti principali sul palco (per la prova della morbidezza e per le mani intere)
function puntiDi(o) {
  const { corpo, testa, braccia } = scheletro(o);
  const vx = o.giro * 7, vy = o.china * 6;
  const p = {
    cima: punto(testa, -o.giro * 2, -44),
    occhioS: punto(testa, -10 + vx, -2 + vy), occhioD: punto(testa, 10 + vx, -2 + vy),
    bocca: punto(testa, vx, 21 + vy), mento: punto(testa, vx * 0.6, 30),
  };
  for (const l of ['s', 'd']) {
    const b = braccia[l];
    p['spalla' + l] = punto(corpo, b.sx, b.sy);
    p['gomito' + l] = punto(corpo, b.ex, b.ey);
    p['polso' + l] = punto(corpo, b.wx, b.wy);
    p['dita' + l] = punto(corpo, b.wx + MANO * Math.cos(b.am), b.wy + MANO * Math.sin(b.am));
  }
  return p;
}

// le mani sul palco: un cerchio che contiene tutta la mano (dita e pollice compresi)
function maniDi(o) {
  const { corpo, braccia } = scheletro(o);
  const s = K * (1 + 0.08 * o.vicino) * MG;
  return ['s', 'd'].map((l) => {
    const b = braccia[l];
    const [x, y] = punto(corpo, b.wx + 9 * MG * Math.cos(b.am), b.wy + 9 * MG * Math.sin(b.am));
    return { lato: l, x, y, r: 13 * s };
  });
}

// ---------- il disegno ----------
function forma(ctx, traccia, riempi, bordo, spessore = 2) {
  ctx.beginPath(); traccia();
  if (riempi) { ctx.fillStyle = riempi; ctx.fill(); }
  if (bordo) { ctx.strokeStyle = bordo; ctx.lineWidth = spessore; ctx.stroke(); }
}
const ellisse = (ctx, x, y, rx, ry, r = 0) => ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), r, 0, DUE_PI);

function disegnaCornice(ctx) {
  const { x0, y0, x1, y1, raggio } = CORNICE;
  ctx.save();
  ctx.shadowColor = 'rgba(43,36,32,0.35)'; ctx.shadowBlur = 4; ctx.shadowOffsetY = 2;
  ctx.beginPath(); ctx.roundRect(x0, y0, x1 - x0, y1 - y0, raggio);
  ctx.fillStyle = COL.bordoCornice; ctx.fill();
  ctx.restore();
  const gr = ctx.createLinearGradient(0, y0, 0, y1);
  gr.addColorStop(0, COL.fondoAlto); gr.addColorStop(1, COL.fondoBasso);
  ctx.beginPath(); ctx.roundRect(x0 + 4, y0 + 4, x1 - x0 - 8, y1 - y0 - 8, raggio - 4);
  ctx.fillStyle = gr; ctx.fill();
  ctx.strokeStyle = COL.lineaCornice; ctx.lineWidth = 1; ctx.stroke();
}

function percorsoBusto(ctx, o) {
  const a = 6 - 5 * o.spalle;
  ctx.moveTo(-15, -3);
  ctx.quadraticCurveTo(-36, a - 1, -47, a + 13);
  ctx.quadraticCurveTo(-57, a + 40, -60, 140);
  ctx.lineTo(60, 140);
  ctx.quadraticCurveTo(58, a + 40, 47, a + 13);
  ctx.quadraticCurveTo(36, a - 1, 15, -3);
  ctx.closePath();
}
function disegnaBusto(ctx, o) {
  // il maglione
  const gr = ctx.createLinearGradient(-60, 0, 60, 0);
  gr.addColorStop(0, COL.magliaScura); gr.addColorStop(0.45, COL.maglia); gr.addColorStop(1, COL.magliaScura);
  forma(ctx, () => percorsoBusto(ctx, o), gr, COL.bordoMaglia, 2);
  // il collo
  forma(ctx, () => { ctx.roundRect(-9, -16, 18, 18, 6); }, COL.pelleScura, null);
  // la camicia: scollo a V con il colletto
  forma(ctx, () => { ctx.moveTo(-14, -3); ctx.lineTo(0, 28); ctx.lineTo(14, -3); ctx.closePath(); }, COL.camicia, COL.bordoCamicia, 1.2);
  forma(ctx, () => { ctx.moveTo(-11, -5); ctx.lineTo(-1, 6); ctx.lineTo(-13, 9); ctx.closePath(); }, COL.camicia, COL.bordoCamicia, 1.2);
  forma(ctx, () => { ctx.moveTo(11, -5); ctx.lineTo(1, 6); ctx.lineTo(13, 9); ctx.closePath(); }, COL.camicia, COL.bordoCamicia, 1.2);
  // il bordo del maglione e i bottoni
  ctx.strokeStyle = COL.magliaScura; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-15, -2); ctx.lineTo(0, 30); ctx.lineTo(15, -2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 30); ctx.lineTo(0, 140); ctx.stroke();
  for (const y of [42, 60, 78, 96]) forma(ctx, () => { ctx.arc(3.5, y, 2.2, 0, DUE_PI); }, COL.bottone, null);
}

// i capelli: nuvolette e ciuffi a punta, prima il bordo di tutto e poi il bianco, così fanno una nuvola sola
const CIUFFI = [
  [-30, -4, 11], [-36, -15, 12], [-35, -28, 11], [-27, -36, 10], [-15, -40, 10], [-2, -41, 10], [11, -40, 10], [24, -37, 10],
  [33, -29, 11], [37, -16, 12], [31, -4, 11], [-40, -3, 7], [41, 0, 7],
];
// le punte: angolo (gradi, dal centro della testa), distanza della base, lunghezza
const PUNTE = [
  [192, 36, 14], [174, 34, 13], [207, 39, 12], [224, 41, 8], [246, 42, 4], [268, 42, 3], [290, 42, 4], [314, 41, 8],
  [332, 40, 12], [350, 36, 13], [8, 34, 13], [160, 30, 10], [20, 30, 10],
];
function capelli(ctx, hx, w) {
  for (const [x, y, r] of CIUFFI) { ctx.beginPath(); ctx.arc(x + hx, y, r + w, 0, DUE_PI); ctx.fill(); }
  for (const [g, d, l] of PUNTE) {
    const a = g * GRADI, ux = Math.cos(a), uy = Math.sin(a), cx = hx + ux * d, cy = -8 + uy * d;
    const b = 7 + w, curva = (g > 90 && g < 270 ? -1 : 1) * 4;
    ctx.beginPath();
    ctx.moveTo(cx - uy * b, cy + ux * b);
    ctx.quadraticCurveTo(cx + ux * l * 0.6 - uy * 2, cy + uy * l * 0.6 + ux * 2, cx + ux * (l + w) + uy * curva, cy + uy * (l + w) - ux * curva);
    ctx.quadraticCurveTo(cx + ux * l * 0.4 + uy * 2, cy + uy * l * 0.4 - ux * 2, cx + uy * b, cy - ux * b);
    ctx.closePath(); ctx.fill();
  }
}
function disegnaTesta(ctx, o) {
  const vx = o.giro * 7, vy = o.china * 6;
  // i capelli dietro la testa (si spostano un poco al contrario del viso: la testa sembra girare)
  const hx = -o.giro * 3;
  ctx.fillStyle = COL.bordoCapelli; capelli(ctx, hx, 1.6);
  ctx.fillStyle = COL.capelli; capelli(ctx, hx, 0);
  // qualche ciocca grigia chiara, per dare forma
  ctx.strokeStyle = COL.bordoCapelli; ctx.lineWidth = 1; ctx.lineCap = 'round';
  for (const [x, y, x2, y2] of [[-34, -20, -40, -10], [-26, -34, -33, -27], [-8, -42, -14, -38], [10, -42, 16, -38], [27, -33, 33, -26], [34, -19, 39, -10], [-36, -4, -41, 4], [35, -3, 40, 5]]) {
    ctx.beginPath(); ctx.moveTo(x + hx, y); ctx.quadraticCurveTo((x + x2) / 2 + hx + 2, (y + y2) / 2 - 2, x2 + hx, y2); ctx.stroke();
  }
  // le orecchie
  for (const s of [-1, 1]) {
    const k = 1 - clamp(o.giro * s * 0.6, 0, 0.6);
    forma(ctx, () => { ellisse(ctx, s * (27 - Math.abs(o.giro) * 2) + vx * 0.2, 3 + vy * 0.5, 5 * k, 8); }, COL.pelleScura, COL.bordoPelle, 1.4);
  }
  // il viso
  const gv = ctx.createRadialGradient(vx * 0.6 - 6, -10 + vy, 4, 0, 0, 34);
  gv.addColorStop(0, '#F8D6B4'); gv.addColorStop(1, COL.pelle);
  forma(ctx, () => { ellisse(ctx, vx * 0.15, 0, 27 + o.guance * 1.5, 31); }, gv, COL.bordoPelle, 1.6);
  // le rughe della fronte (poche, morbide), più segnate quando le sopracciglia salgono
  ctx.strokeStyle = 'rgba(168,113,79,' + (0.25 + 0.3 * clamp(o.sopr)) + ')'; ctx.lineWidth = 1.1;
  for (const y of [-21, -17]) { ctx.beginPath(); ctx.moveTo(vx - 9, y + vy * 0.5); ctx.quadraticCurveTo(vx, y - 2 + vy * 0.5, vx + 9, y + vy * 0.5); ctx.stroke(); }
  // le guance rosa
  ctx.fillStyle = 'rgba(232,131,111,' + (0.28 + 0.2 * clamp(o.guance + o.sorriso * 0.2)) + ')';
  for (const s of [-1, 1]) { ctx.beginPath(); ellisse(ctx, s * 16 + vx, 11 + vy, 5 + o.guance * 2.5, 4 + o.guance * 1.8); ctx.fill(); }
  // gli occhi
  const aperti = clamp(o.aperti, 0, 1.5);
  for (const s of [-1, 1]) {
    const x = s * 10 + vx, y = -2 + vy;
    if (aperti < 0.15) {
      // chiusi: una riga; se sorride, una mezzaluna all'insù
      ctx.strokeStyle = COL.occhio; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
      ctx.beginPath();
      if (o.sorriso > 0.9) { ctx.moveTo(x - 5, y + 1.5); ctx.quadraticCurveTo(x, y - 4, x + 5, y + 1.5); }
      else { ctx.moveTo(x - 5, y); ctx.quadraticCurveTo(x, y + 2.5, x + 5, y); }
      ctx.stroke();
    } else {
      const ry = 4.3 * Math.min(aperti, 1.5);
      forma(ctx, () => { ellisse(ctx, x, y, 4.8 + 0.6 * Math.max(0, aperti - 1), ry); }, '#FFFFFF', COL.bordoPelle, 1);
      ctx.save(); ctx.beginPath(); ellisse(ctx, x, y, 4.8, ry); ctx.clip();
      const px = x + o.gx * 1.8, py = y + o.gy * 1.4;
      forma(ctx, () => { ctx.arc(px, py, 2.6, 0, DUE_PI); }, COL.occhio, null);
      forma(ctx, () => { ctx.arc(px - 0.9, py - 1, 0.9, 0, DUE_PI); }, '#FFFFFF', null);
      ctx.restore();
    }
  }
  // le sopracciglia: folte, bianche, un poco cadenti verso l'esterno
  for (const s of [-1, 1]) {
    const su = 4 * (o.sopr + (s < 0 ? o.soprS : o.soprD));
    const giu = 3.5 * o.aggrotta;
    const xi = s * 4 + vx, xo = s * 16 + vx, y = -10 + vy - su;
    ctx.lineCap = 'round';
    for (const [col, w] of [[COL.bordoCapelli, 5.6], [COL.capelli, 3.8]]) {
      ctx.strokeStyle = col; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(xi, y + giu); ctx.quadraticCurveTo(s * 11 + vx, y - 3 + giu * 0.3, xo, y + 1); ctx.lineTo(xo + s * 3, y + 4); ctx.stroke();
    }
  }
  // il naso
  forma(ctx, () => { ellisse(ctx, vx * 1.2, 6 + vy, 5, 5.5); }, COL.pelleScura, COL.bordoPelle, 1);
  forma(ctx, () => { ellisse(ctx, vx * 1.2 - 1.5, 4 + vy, 1.6, 1.4); }, 'rgba(255,255,255,0.5)', null);
  // la bocca (sotto i baffi)
  const mx = vx, my = 20 + vy;
  if (o.bocca > 0.08) {
    const rx = 3.5 + 3 * o.bocca, ry = 2 + 4.5 * o.bocca;
    forma(ctx, () => { ellisse(ctx, mx, my + ry * 0.3, rx, ry); }, COL.bocca, COL.bordoPelle, 1);
    forma(ctx, () => { ellisse(ctx, mx, my + ry * 0.8, rx * 0.6, ry * 0.35); }, COL.lingua, null);
  } else if (o.soffio > 0.2) {
    const r = 1.6 + 1.6 * o.soffio;
    forma(ctx, () => { ellisse(ctx, mx, my + 1, r, r * 1.1); }, COL.bocca, '#C9776A', 1.6);
  } else {
    const k = o.sorriso;
    ctx.strokeStyle = COL.bocca; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(mx - 7, my - k * 1.5); ctx.quadraticCurveTo(mx, my + k * 5, mx + 7, my - k * 1.5); ctx.stroke();
    if (k > 1) {
      // il sorriso grande: si vede un poco di bocca aperta
      forma(ctx, () => { ctx.moveTo(mx - 6.5, my - k * 1.4); ctx.quadraticCurveTo(mx, my + k * 4.6, mx + 6.5, my - k * 1.4); ctx.closePath(); }, COL.bocca, null);
    }
  }
  // i baffi: grandi, bianchi, un poco cadenti
  const by = 13 + vy - o.bocca * 1.5, bx = vx * 1.1;
  const baffi = () => {
    ctx.moveTo(bx, by - 4);
    ctx.bezierCurveTo(bx - 8, by - 7, bx - 17, by - 4, bx - 18, by + 5 - o.sorriso);
    ctx.bezierCurveTo(bx - 12, by + 4, bx - 6, by + 4, bx, by + 2);
    ctx.bezierCurveTo(bx + 6, by + 4, bx + 12, by + 4, bx + 18, by + 5 - o.sorriso);
    ctx.bezierCurveTo(bx + 17, by - 4, bx + 8, by - 7, bx, by - 4);
    ctx.closePath();
  };
  forma(ctx, baffi, COL.capelli, COL.bordoCapelli, 1.8);
  ctx.strokeStyle = COL.ombraCapelli; ctx.lineWidth = 1;
  for (const s of [-1, 1]) for (const k of [5, 10, 14]) { ctx.beginPath(); ctx.moveTo(bx + s * k, by - 2); ctx.lineTo(bx + s * (k + 1.5), by + 2.5); ctx.stroke(); }
  // i raggi della meraviglia, ai lati della testa
  if (o.raggi > 0.02) {
    ctx.save(); ctx.globalAlpha *= clamp(o.raggi); ctx.strokeStyle = COL.segni; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    for (const g of [200, 225, 250, 290, 315, 340]) {
      const a = g * GRADI, c = Math.cos(a), sn = Math.sin(a);
      ctx.beginPath(); ctx.moveTo(c * 58, -8 + sn * 58); ctx.lineTo(c * 68, -8 + sn * 68); ctx.stroke();
    }
    ctx.restore();
  }
  // l'aria che esce quando soffia (verso sinistra)
  if (o.vento > 0.02) {
    ctx.save(); ctx.globalAlpha *= clamp(o.vento); ctx.strokeStyle = COL.vento; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    for (const [dy, l] of [[-4, 26], [2, 34], [8, 24]]) {
      ctx.beginPath(); ctx.moveTo(mx - 9, my + dy * 0.4);
      ctx.bezierCurveTo(mx - 9 - l * 0.35, my + dy - 3, mx - 9 - l * 0.65, my + dy + 3, mx - 9 - l, my + dy); ctx.stroke();
    }
    ctx.restore();
  }
}

// una mano: nel sistema della mano, l'asse x va dal polso verso le dita
function disegnaMano(ctx, m) {
  const { di, ind, po, pl } = m;
  const dita = [];
  // quattro dita a ventaglio: l'indice è quello dalla parte del pollice
  const ventaglio = [-0.3, -0.1, 0.1, 0.3];
  const ordine = pl > 0 ? [3, 2, 1, 0] : [0, 1, 2, 3];   // ordine[0] = indice
  for (let i = 0; i < 4; i++) {
    const j = ordine[i];
    const aperta = i === 0 ? Math.max(di, ind) : di;
    const l = lerp(3.5, i === 0 ? 12 : i === 3 ? 9 : 11, aperta);
    const ang = ventaglio[j] * lerp(0.5, 1, di);
    const y0 = (j - 1.5) * 3.2;
    dita.push([11, y0, 11 + l * Math.cos(ang), y0 + l * Math.sin(ang)]);
  }
  // il pollice
  const su = clamp((po - 0.8) * 5) * clamp(1 - di * 4);   // il pollice in su: lungo e dritto
  const lp = lerp(4, 8.5, po) + 3 * su, ap = pl * lerp(lerp(1.1, 0.75, po), 1.45, su);
  const pol = [6, pl * 4.5, 6 + lp * Math.cos(ap), pl * 4.5 + lp * Math.sin(ap)];
  const tutto = (w, col) => {
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineCap = 'round'; ctx.lineWidth = 4.2 + w;
    for (const [x0, y0, x1, y1] of [...dita, pol]) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
    ctx.beginPath(); ellisse(ctx, 7, 0, 7.2 + w / 2, 7.4 + w / 2); ctx.fill();
  };
  tutto(2.6, COL.bordoPelle);
  tutto(0, COL.pelle);
  // le pieghe tra le dita, appena segnate
  ctx.strokeStyle = 'rgba(168,113,79,0.55)'; ctx.lineWidth = 0.8;
  for (let i = 1; i < 4; i++) { const y = (i - 2) * 3.2 + 0; ctx.beginPath(); ctx.moveTo(10.5, y); ctx.lineTo(13 + 3 * di, y); ctx.stroke(); }
}

// la manica: braccio e avambraccio morbidi, più grossi alla spalla e più fini al polso
function percorsoManica(ctx, o, b, l, w = 0) {   // riempie la manica con il colore già scelto
  const fx = b.wx - 3 * Math.cos(o[l + '2'] * GRADI), fy = b.wy - 3 * Math.sin(o[l + '2'] * GRADI);
  const pezzo = (x1, y1, r1, x2, y2, r2) => {
    const a = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(a), ny = Math.cos(a);
    ctx.beginPath();
    ctx.moveTo(x1 + nx * r1, y1 + ny * r1); ctx.lineTo(x2 + nx * r2, y2 + ny * r2);
    ctx.lineTo(x2 - nx * r2, y2 - ny * r2); ctx.lineTo(x1 - nx * r1, y1 - ny * r1); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(x1, y1, r1, 0, DUE_PI); ctx.fill();
    ctx.beginPath(); ctx.arc(x2, y2, r2, 0, DUE_PI); ctx.fill();
  };
  pezzo(b.sx, b.sy, 10 + w, b.ex, b.ey, 7.6 + w);
  pezzo(b.ex, b.ey, 7.6 + w, fx, fy, 6.6 + w);
}
// il bordo scuro delle maniche, sotto il busto: dove la manica parte dal maglione non si vede nessuna riga
function disegnaManicheDietro(ctx, o, sk) {
  ctx.fillStyle = COL.bordoMaglia;
  for (const l of ['s', 'd']) { percorsoManica(ctx, o, sk.braccia[l], l, 1.3); }
}
function disegnaManica(ctx, o, b, l) {
  // un bordo sottile (si vede sopra il petto e sopra il viso) e poi la stoffa
  ctx.fillStyle = COL.magliaScura; percorsoManica(ctx, o, b, l, 0.9);
  ctx.fillStyle = COL.maglia; percorsoManica(ctx, o, b, l, 0);
  // la luce sulla stoffa e la piega del gomito
  ctx.save(); ctx.strokeStyle = 'rgba(255,240,220,0.1)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(b.sx, b.sy - 4); ctx.lineTo(b.ex, b.ey - 3); ctx.stroke();
  ctx.strokeStyle = 'rgba(76,58,46,0.5)'; ctx.lineWidth = 1.1;
  const a = (o[l + '1'] + o[l + '2']) / 2 * GRADI;
  ctx.beginPath(); ctx.arc(b.ex, b.ey, 5, a + 1.2, a + 2.2); ctx.stroke();
  ctx.restore();
}
// la spalla attaccata al maglione: sopra il busto si ricopre l'attacco della manica con la stoffa del maglione
function disegnaSpalle(ctx, o, sk) {
  ctx.save();
  ctx.beginPath(); percorsoBusto(ctx, o); ctx.clip();
  for (const l of ['s', 'd']) {
    const b = sk.braccia[l];
    const gr = ctx.createRadialGradient(b.sx, b.sy, 2, b.sx, b.sy, 11);
    gr.addColorStop(0, COL.maglia); gr.addColorStop(0.75, COL.maglia); gr.addColorStop(1, 'rgba(134,112,92,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(b.sx, b.sy, 11, 0, DUE_PI); ctx.fill();
  }
  ctx.restore();
}
function disegnaPolsoEMano(ctx, o, l) {
  const b = scheletro(o).braccia[l];
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const fx = b.wx - 3 * Math.cos(o[l + '2'] * GRADI), fy = b.wy - 3 * Math.sin(o[l + '2'] * GRADI);
  // il polsino
  ctx.strokeStyle = COL.magliaScura; ctx.lineWidth = 13.5; ctx.lineCap = 'butt';
  const ux = Math.cos(o[l + '2'] * GRADI), uy = Math.sin(o[l + '2'] * GRADI);
  ctx.beginPath(); ctx.moveTo(fx - ux * 5, fy - uy * 5); ctx.lineTo(fx + ux * 1.5, fy + uy * 1.5); ctx.stroke();
  ctx.lineCap = 'round';
  // la mano
  ctx.save();
  ctx.translate(b.wx, b.wy); ctx.rotate(b.am); ctx.scale(MG, MG);
  disegnaMano(ctx, { di: o[l + 'di'], ind: o[l + 'in'], po: o[l + 'po'], pl: o[l + 'pl'] });
  ctx.restore();
  // i segni del movimento: la mano che saluta o fa no, il dito che gira, la mano che fa l'onda
  const punta = [b.wx + (MANO + 2) * Math.cos(b.am), b.wy + (MANO + 2) * Math.sin(b.am)];
  ctx.save();
  ctx.strokeStyle = COL.segni; ctx.lineWidth = 2; ctx.lineCap = 'round';
  const ag = Math.abs(o[l + 'ag']);
  if (ag > 1) {
    ctx.globalAlpha *= clamp(ag / 12);
    for (const s of [-1, 1]) {
      const c = b.am + s * 0.75, r = MANO - 2;
      ctx.beginPath(); ctx.arc(b.wx, b.wy, r + 6, c - 0.18, c + 0.18); ctx.stroke();
      ctx.beginPath(); ctx.arc(b.wx, b.wy, r + 10, c - 0.14, c + 0.14); ctx.stroke();
    }
  }
  const gi = Math.abs(o[l + 'gi']);
  if (gi > 1) {
    ctx.globalAlpha = clamp(gi / 5);
    ctx.lineWidth = 2.2;
    const cx = punta[0], cy = punta[1] - 1;
    ctx.beginPath(); ctx.ellipse(cx, cy, 13, 6, 0, 0.3, DUE_PI - 0.5); ctx.stroke();
    // la punta della freccia, alla fine del giro
    const fa = DUE_PI - 0.5, fx = cx + 13 * Math.cos(fa), fy = cy + 6 * Math.sin(fa);
    ctx.beginPath(); ctx.moveTo(fx - 4, fy - 4); ctx.lineTo(fx + 1, fy); ctx.lineTo(fx - 5, fy + 2); ctx.stroke();
  }
  ctx.restore();
  const on = Math.abs(o[l + 'on']);
  if (on > 1) {
    ctx.save();
    ctx.globalAlpha *= clamp(on / 10) * 0.85;
    ctx.strokeStyle = COL.segni; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.setLineDash([2, 4]);
    // la scia dell'onda, dietro la mano
    ctx.beginPath();
    for (let k = 0; k <= 20; k++) {
      const x = b.wx - 6 + k * 2.4, y = b.wy - 20 + 5 * Math.sin(k * 0.6 + 1);
      if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }
}

// i segni che aiutano a capire il gesto: le frecce delle mani che si avvicinano
function disegnaSegni(ctx, o, sk) {
  ctx.save();
  ctx.strokeStyle = COL.segni; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (o.frecce > 0.02) {
    ctx.globalAlpha *= clamp(o.frecce);
    const { s, d } = sk.braccia, y = Math.min(s.wy, d.wy) - 16;
    for (const [x, v] of [[s.wx + 4, 1], [d.wx - 4, -1]]) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + v * 14, y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + v * 9, y - 4); ctx.lineTo(x + v * 14, y); ctx.lineTo(x + v * 9, y + 4); ctx.stroke();
    }
  }
  ctx.restore();
}

function disegnaTutto(ctx, o) {
  const sk = scheletro(o), { corpo, testa } = sk;
  ctx.save();
  ctx.globalAlpha *= clamp(o.alpha);
  disegnaCornice(ctx);
  const { x0, y0, x1, y1, raggio } = CORNICE;
  ctx.beginPath(); ctx.roundRect(x0 + 4, y0 + 4, x1 - x0 - 8, y1 - y0 - 8, raggio - 4); ctx.clip();
  ctx.save();
  ctx.transform(...corpo);
  disegnaManicheDietro(ctx, o, sk);
  disegnaBusto(ctx, o);
  ctx.restore();
  ctx.save();
  ctx.transform(...testa);
  disegnaTesta(ctx, o);
  ctx.restore();
  ctx.save();
  ctx.transform(...corpo);
  for (const l of ['s', 'd']) disegnaManica(ctx, o, sk.braccia[l], l);
  disegnaSpalle(ctx, o, sk);
  for (const l of ['s', 'd']) disegnaPolsoEMano(ctx, o, l);
  disegnaSegni(ctx, o, sk);
  ctx.restore();
  ctx.restore();
}

export function creaEinstein() {
  const pronto = Promise.resolve();   // non c'è niente da caricare: Einstein è disegnato

  // il gesto in corso: nome, quando è partito, da quale posa
  let stato = { nome: null, t0: 0, da: { ...RIPOSO } };
  let orologio = 0;
  const posaAl = (T) => (stato.nome ? posaGesto(stato.nome, T - stato.t0, stato.da) : { ...stato.da });

  function gesto(nome, quando = orologio) {
    if (!G[nome]) throw new Error('gesto sconosciuto: ' + nome + ' (ci sono: ' + GESTI.join(', ') + ')');
    stato = { nome, t0: quando, da: posaAl(quando) };
    return G[nome].durata;
  }

  function disegnaPosa(ctx, posa, T) {
    const o = completa(posa, T);
    if (o.alpha <= 0.002) return;
    disegnaTutto(ctx, o);
  }
  const inizioQuadro = (n) => ({ ...RIPOSO, alpha: n === 1 ? 0 : 1 });

  return {
    pronto,
    GESTI,
    SCALETTA,
    RIQUADRO,
    CORNICE,
    gesto,
    // disegna con l'orologio di chi chiama (secondi); ctx deve avere la scala del palco 1280 × 720
    disegna(ctx, T) { orologio = T; disegnaPosa(ctx, posaAl(T), T); },
    // i gesti del quadro n dello storyboard, al secondo t del quadro (sempre uguale: va bene anche per le foto)
    disegnaQuadro(ctx, n, t) { disegnaPosa(ctx, posaScaletta(SCALETTA[n] || [], t, inizioQuadro(n)), t); },
    // un gesto fermo al secondo t, partendo da fermo (per le foto e le prove)
    disegnaGesto(ctx, nome, t) { disegnaPosa(ctx, posaGesto(nome, t, { ...RIPOSO }), t); },
    // per la prova: i punti principali e le mani sul palco
    punti(nome, t) { return puntiDi(completa(posaGesto(nome, t, { ...RIPOSO }), t)); },
    puntiOra(T) { return puntiDi(completa(posaAl(T), T)); },
    puntiQuadro(n, t) { return puntiDi(completa(posaScaletta(SCALETTA[n] || [], t, inizioQuadro(n)), t)); },
    mani(nome, t) { return maniDi(completa(posaGesto(nome, t, { ...RIPOSO }), t)); },
    maniQuadro(n, t) { return maniDi(completa(posaScaletta(SCALETTA[n] || [], t, inizioQuadro(n)), t)); },
    durata(nome) { return G[nome].durata; },
    quadriDi(nome) { return G[nome].quadri; },
  };
}
