// Il treno che vola 3D · codice 4: i disegni dell'interfaccia in SVG (EIN-3264)
// Tutto disegnato «a mano libera»: ogni punto è spostato a caso di poco (interfaccia.md, punto 2),
// con un caso fisso, così il disegno è sempre uguale. Nessuna scritta e nessuna cifra.

// ---------- mano libera ----------
function caso(seme) { let s = seme >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
// linea morbida che passa per i punti (Catmull-Rom), con i punti spostati di ±mossa
export function mano(punti, { chiusa = false, mossa = 1.5, seme = 1 } = {}) {
  const r = caso(seme);
  const p = punti.map(([x, y]) => [x + (r() * 2 - 1) * mossa, y + (r() * 2 - 1) * mossa]);
  if (p.length === 2) return `M${f(p[0])} L${f(p[1])}`;
  const n = p.length, q = (i) => (chiusa ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${f(p[0])}`;
  const fine = chiusa ? n : n - 1;
  for (let i = 0; i < fine; i++) {
    const a = q(i - 1), b = q(i), c = q(i + 1), e = q(i + 2);
    const c1 = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], c2 = [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6];
    d += ` C${f(c1)} ${f(c2)} ${f(c)}`;
  }
  return d + (chiusa ? ' Z' : '');
}
const f = ([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`;
// punti lungo un arco (gradi, 0 = destra, positivi verso il basso come in SVG)
export function arco(cx, cy, r, da, a, passo = 15, ry = r) {
  const n = Math.max(2, Math.ceil(Math.abs(a - da) / passo)), out = [];
  for (let i = 0; i <= n; i++) { const g = ((da + ((a - da) * i) / n) * Math.PI) / 180; out.push([cx + r * Math.cos(g), cy + ry * Math.sin(g)]); }
  return out;
}
// punti di un rettangolo arrotondato
export function rett(x0, y0, x1, y1, r) {
  return [...arco(x1 - r, y0 + r, r, -90, 0, 30), ...arco(x1 - r, y1 - r, r, 0, 90, 30), ...arco(x0 + r, y1 - r, r, 90, 180, 30), ...arco(x0 + r, y0 + r, r, 180, 270, 30)];
}
const tratto = (d, w, col = '#FFF', extra = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const pieno = (d, col = '#FFF', extra = '') => `<path d="${d}" fill="${col}" ${extra}/>`;

// ---------- le icone (quadrato 100 × 100, interfaccia.md punto 4) ----------
const W = 5;   // tratto nel quadrato 100
export const ICONE = {
  via: (col = '#FFF') => {
    const corpo = [[16, 36], [50, 36], ...arco(50, 48, 12, -90, 90, 20).slice(1), [16, 60], ...arco(16, 54, 6, 90, 180, 45).slice(1), [10, 42], ...arco(16, 42, 6, 180, 270, 45).slice(1)];
    return tratto(mano(corpo, { chiusa: true, seme: 11 }), W, col)
      + tratto(mano(rett(18, 42, 32, 50, 3), { chiusa: true, seme: 12, mossa: 0.8 }), W * 0.8, col)
      + tratto(mano(rett(36, 42, 46, 50, 3), { chiusa: true, seme: 13, mossa: 0.8 }), W * 0.8, col)
      + tratto(mano([[16, 68], [30, 68]], { seme: 14 }), W, col) + tratto(mano([[38, 68], [52, 68]], { seme: 15 }), W, col)
      + tratto(mano([[70, 48], [92, 48]], { seme: 16 }), W, col) + tratto(mano([[82, 38], [92, 48], [82, 58]], { seme: 17 }), W, col);
  },
  avanti: (col = '#FFF') => tratto(mano([[18, 50], [46, 49], [74, 50]], { seme: 21 }), 8, col) + tratto(mano([[56, 28], [80, 50], [56, 72]], { seme: 22, mossa: 2 }), 8, col),
  stop: (col = '#FFF') => tratto(mano(rett(32, 46, 68, 80, 12), { chiusa: true, seme: 31 }), W, col)
    + [[38, 22, 32], [46, 16, 33], [54, 18, 34], [62, 26, 35]].map(([x, y, s]) => tratto(mano([[x, 46], [x, (46 + y) / 2], [x, y]], { seme: s }), W, col)).join('')
    + tratto(mano([[32, 64], [26, 58], [22, 50]], { seme: 36 }), W, col),
  rivedi: (col = '#FFF') => {
    // arco da 30° a 300° (antiorario sullo schermo: in SVG gli angoli crescono verso il basso, quindi da −30 a −300)
    const a = arco(50, 50, 40, -30, -300, 15);
    const fine = a[a.length - 1], g = (-300 * Math.PI) / 180;
    // la punta: «V» verso il senso di giro (tangente in senso antiorario)
    const t = [Math.sin(g), -Math.cos(g)], n = [Math.cos(g), Math.sin(g)];
    const p1 = [fine[0] - t[0] * 10 + n[0] * 7, fine[1] - t[1] * 10 + n[1] * 7], p2 = [fine[0] - t[0] * 10 - n[0] * 7, fine[1] - t[1] * 10 - n[1] * 7];
    const occhio = [...arco(50, 66 - 22, 22, 180, 360, 20, 10), ...arco(50, 34 + 22, 22, 0, 180, 20, 10)];
    return tratto(mano(a, { seme: 41 }), W, col) + tratto(mano([p1, fine, p2], { seme: 42, mossa: 0.8 }), W, col)
      + pieno(mano(occhio, { chiusa: true, seme: 43, mossa: 0.8 }), col)
      + `<circle cx="50" cy="50" r="9" fill="#000"/><circle cx="53" cy="47" r="3" fill="${col}"/>`;
  },
  musica: (col = '#FFF', spenta = false) => {
    const testa = (cx, cy, s) => pieno(mano(arco(cx, cy, 8, 0, 360, 30, 6), { chiusa: true, seme: s, mossa: 0.6 }), col, `transform="rotate(-20 ${cx} ${cy})"`);
    let svg = testa(32, 72, 51) + testa(66, 66, 52)
      + tratto(mano([[39, 70], [39, 26]], { seme: 53 }), W, col) + tratto(mano([[73, 64], [73, 20]], { seme: 54 }), W, col)
      + tratto(mano([[39, 26], [73, 20]], { seme: 55 }), 9, col);
    if (spenta) svg += tratto(mano([[18, 84], [84, 16]], { seme: 56 }), 12, '#000') + tratto(mano([[18, 84], [84, 16]], { seme: 56 }), W, col);
    return svg;
  },
  casetta: (col = '#FFF') => tratto(mano([[16, 50], [50, 20], [84, 50]], { seme: 61 }), W, col)
    + tratto(mano([[26, 46], [26, 82], [74, 82], [74, 46]], { seme: 62 }), W, col)
    + tratto(mano([[42, 82], [42, 62], ...arco(50, 62, 8, 180, 360, 30).slice(1), [58, 82]], { seme: 63 }), W, col)
    + tratto(mano([[64, 32], [64, 22], [72, 22], [72, 38]], { seme: 64 }), W, col),
  // EIN-3335: rivedere il filmato di Einstein. Una pellicola con i forellini e il triangolo «play»; nessuna scritta
  filmato: (col = '#FFF') => tratto(mano(rett(12, 22, 88, 78, 8), { chiusa: true, seme: 71 }), W, col)
    + [20, 34, 48, 62, 76].map((x, i) => pieno(mano(rett(x - 3, 27, x + 3, 33, 1.5), { chiusa: true, seme: 72 + i, mossa: 0.4 }), col)
      + pieno(mano(rett(x - 3, 67, x + 3, 73, 1.5), { chiusa: true, seme: 77 + i, mossa: 0.4 }), col)).join('')
    + pieno(mano([[42, 39], [62, 50], [42, 61]], { chiusa: true, seme: 82, mossa: 0.6 }), col),
  // approfondimento (utente 21/12/2026): una lente con il «+», per chi vuole sapere di più; nessuna scritta
  approfondisci: (col = '#FFF') => tratto(mano(arco(44, 44, 24, 0, 360, 30), { chiusa: true, seme: 91 }), W, col)
    + tratto(mano([[62, 62], [86, 86]], { seme: 92 }), W + 3, col)
    + tratto(mano([[44, 32], [44, 56]], { seme: 93 }), W - 1, col) + tratto(mano([[32, 44], [56, 44]], { seme: 94 }), W - 1, col),
};

// ---------- colori ----------
export const COL = {
  nero: '#000000', bianco: '#FFFFFF', stop: '#C8402E', spento: '#6B5F55', iconaSpenta: '#B9AFA4',
  crema: '#FAF3DD', giallo: '#F2C94C', salvia: '#9DB08A', bordo: '#C6B9A4', contorno: '#2B2B2B', sbiadito: '#E4DED2',
  rosso: '#B1422F', azzurro: '#8CAEE4', terreno: '#F9D59C', erba: '#6B752D', erbaChiara: '#7B8240', roccia: '#6F5A4F',
  legno: '#AD927C', binario: '#8A7663', cielo: '#FFF4E6', tramonto: '#F2B58C', treno: '#F4EEDF', finestrino: '#5B6B7A', ocra: '#F2C27B',
};

// ---------- pezzi di disegno con il contorno scuro (francobolli, lezioni, badge) ----------
const C = COL.contorno;
const forma = (punti, fill, seme, w = 2.5, chiusa = true) => `<path d="${mano(punti, { chiusa, seme, mossa: 0.9 })}" fill="${fill}" stroke="${C}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const ellisse = (cx, cy, rx, ry, fill, seme, w = 2.5) => forma(arco(cx, cy, rx, 0, 345, 15, ry), fill, seme, w);
// lettera del polo: N bianco caldo sul rosso, S blu scuro sull'azzurro (EIN-3327: nord e sud, non «+» e «−»; EIN-3358: S blu scuro).
// È un tratto disegnato, non una scritta: alta «l», centrata in cx, cy.
export const segno = (cx, cy, l, polo) => {
  const w = l * 0.2, h = l / 2, col = polo === 'rosso' ? COL.crema : '#1F3A5F';
  const d = polo === 'rosso'
    ? `M${cx - h * 0.62} ${cy + h} V${cy - h} L${cx + h * 0.62} ${cy + h} V${cy - h}`
    : `M${cx + h * 0.6} ${cy - h * 0.72} A${h * 0.52} ${h * 0.5} 0 1 0 ${cx} ${cy} A${h * 0.52} ${h * 0.5} 0 1 1 ${cx - h * 0.6} ${cy + h * 0.72}`;
  return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
};
// un magnete visto di lato: metà sopra del polo, metà sotto dell'altro
export function magnete(cx, cy, r, polo, seme = 1) {
  const sotto = polo === 'rosso' ? '#6A8DC4' : '#8E3526';
  return forma(rett(cx - r, cy, cx + r, cy + r * 0.45, r * 0.15), sotto, seme)
    + forma(rett(cx - r, cy - r * 0.45, cx + r, cy, r * 0.15), polo === 'rosso' ? COL.rosso : COL.azzurro, seme + 1)
    + segno(cx, cy - r * 0.22, r * 0.5, polo);
}
// il treno di lato: corpo crema, pancia del colore del polo, alto «h» sopra il binario
export function treno(x, y, l, polo, seme = 1) {
  const a = l * 0.22;   // altezza del corpo
  const corpo = [[x, y - a], [x + l * 0.75, y - a], ...arco(x + l * 0.75, y - a / 2, a / 2, -90, 90, 30).slice(1), [x, y]];
  return forma(rett(x, y, x + l * 0.95, y + a * 0.35, a * 0.12), polo === 'rosso' ? COL.rosso : COL.azzurro, seme)
    + segno(x + l * 0.2, y + a * 0.17, a * 0.28, polo) + segno(x + l * 0.6, y + a * 0.17, a * 0.28, polo)
    + forma(corpo, COL.treno, seme + 1)
    + forma(rett(x + l * 0.1, y - a * 0.78, x + l * 0.28, y - a * 0.4, 3), COL.finestrino, seme + 2, 2)
    + forma(rett(x + l * 0.36, y - a * 0.78, x + l * 0.54, y - a * 0.4, 3), COL.finestrino, seme + 3, 2);
}
const binario = (x0, x1, y, seme) => forma([[x0, y], [x1, y], [x1, y + 6], [x0, y + 6]], COL.binario, seme, 2);
const albero = (x, y, r, seme, colore = COL.erba) => forma([[x - 2, y], [x - 2, y - r], [x + 2, y - r], [x + 2, y]], COL.legno, seme, 2) + ellisse(x, y - r * 1.5, r, r * 0.95, colore, seme + 1);
const cono = (x, y, h, seme) => forma([[x - 2, y], [x - 2, y - 4], [x + 2, y - 4], [x + 2, y]], COL.legno, seme, 2) + forma([[x, y - h], [x + h * 0.32, y - 4], [x - h * 0.32, y - 4]], '#5E6A28', seme + 1);
const roccia = (x, y, r, seme) => forma([[x - r, y], [x - r * 0.8, y - r * 0.7], [x - r * 0.1, y - r], [x + r * 0.7, y - r * 0.6], [x + r, y]], COL.roccia, seme);
const casetta = (x, y, l, seme, tonda = false) => tonda
  ? forma([[x - l / 2, y], ...arco(x, y, l / 2, 180, 360, 30).slice(1), [x + l / 2, y]], COL.crema, seme) + ellisse(x, y - l * 0.2, l * 0.1, l * 0.1, COL.finestrino, seme + 1, 1.5)
  : forma([[x - l / 2, y], [x - l / 2, y - l * 0.55], [x + l / 2, y - l * 0.55], [x + l / 2, y]], COL.legno, seme) + forma([[x - l * 0.62, y - l * 0.5], [x, y - l], [x + l * 0.62, y - l * 0.5]], '#8E5B3A', seme + 1);
const fiore = (x, y, seme, col = COL.giallo) => ellisse(x, y, 2.6, 2.6, col, seme, 1.4);
const collina = (x, y, l, h, col, seme) => forma([[x - l / 2, y], ...arco(x, y, l / 2, 180, 360, 20, h).slice(1, -1), [x + l / 2, y]], col, seme);

// ---------- i 10 francobolli dei livelli (92 × 92 di disegno, interfaccia.md punto 4.7) ----------
export function disegnoLivello(n) {
  const tram = [5, 8, 10].includes(n);
  let s = `<rect x="0" y="0" width="92" height="92" fill="${tram ? COL.tramonto : COL.cielo}"/>`;
  s += forma([[2, 50], [90, 50], [90, 90], [2, 90]], COL.terreno, 900 + n);
  const dietro = [], davanti = [];
  switch (n) {
    case 1: dietro.push(collina(56, 50, 40, 12, COL.erba, 1)); davanti.push(albero(16, 48, 8, 2), albero(80, 48, 7, 3), albero(40, 86, 6, 4)); break;
    case 2: dietro.push(roccia(22, 50, 11, 5), roccia(72, 50, 14, 6)); davanti.push(roccia(26, 86, 8, 7), ellisse(70, 82, 6, 4, COL.erbaChiara, 8)); break;
    case 3: dietro.push(collina(20, 50, 36, 10, COL.erba, 9), collina(50, 50, 36, 14, COL.erbaChiara, 10), collina(80, 50, 30, 9, COL.erba, 11)); davanti.push(fiore(20, 82, 12), fiore(34, 86, 13, COL.crema), fiore(60, 84, 14), fiore(76, 80, 15, COL.crema)); break;
    case 4: dietro.push(casetta(24, 50, 22, 16), casetta(66, 50, 18, 17)); davanti.push(forma([[8, 82], [44, 82]], 'none', 18, 2, false), ...[10, 20, 30, 40].map((x, i) => forma([[x, 86], [x, 76]], 'none', 19 + i, 2, false))); break;
    case 5: dietro.push(cono(14, 50, 26, 23), cono(30, 50, 32, 24), cono(64, 50, 28, 25), cono(80, 50, 22, 26)); davanti.push(cono(24, 88, 18, 27), cono(70, 88, 20, 28)); break;
    case 6: dietro.push(collina(40, 50, 70, 18, COL.erbaChiara, 29), collina(40, 50, 50, 10, COL.erba, 30)); davanti.push(...[[12, 80], [22, 86], [32, 78], [52, 84], [64, 78], [78, 86]].map(([x, y], i) => fiore(x, y, 31 + i, i % 2 ? COL.crema : COL.giallo))); break;
    case 7: dietro.push(albero(14, 50, 7, 37), cono(32, 50, 26, 38), albero(70, 50, 8, 39), roccia(52, 50, 9, 40)); davanti.push(roccia(20, 86, 7, 41), roccia(78, 86, 9, 42)); break;
    case 8: dietro.push(casetta(24, 50, 22, 43, true), casetta(64, 50, 26, 44, true)); davanti.push(forma([[44, 88], [44, 60], [50, 58]], 'none', 45, 2, false), ellisse(51, 59, 3, 3, COL.giallo, 46, 1.5)); break;
    case 9: dietro.push(forma([[40, 50], [40, 34], [88, 34], [88, 50]], COL.erbaChiara, 47)); davanti.push(cono(80, 34, 14, 48)); break;
    case 10: dietro.push(collina(70, 50, 44, 24, COL.erba, 49), forma([[60, 50], ...arco(70, 50, 10, 180, 360, 30).slice(1), [80, 50]], '#3A3026', 50), casetta(18, 50, 18, 51)); break;
    default: break;
  }
  s += dietro.join('');
  // il binario e il treno piccolo
  if (n === 9) s += forma([[4, 66], [36, 66], [44, 52], [88, 52], [88, 58], [46, 58], [38, 72], [4, 72]], COL.binario, 52, 2);
  else if (n === 10) s += forma([[4, 66], [88, 66], [88, 72], [4, 72]], COL.binario, 53, 2) + forma([[30, 72], [30, 90], [36, 90], [36, 72]], COL.crema, 54, 2) + forma([[50, 72], [50, 90], [56, 90], [56, 72]], COL.crema, 55, 2);
  else s += binario(4, 88, 66, 56);
  s += treno(n === 9 ? 50 : 10, n === 9 ? 44 : 58, 30, 'rosso', 60 + n);
  s += davanti.join('');
  return s;
}

// ---------- disegni della lezione (spiegazioni.md): niente scritte ----------
// cosa è successo: il treno vola sopra i magneti giusti, oppure si è attaccato e il magnete va girato
function freccia(x0, y0, x1, y1, col, seme) {
  const a = Math.atan2(y1 - y0, x1 - x0), l = 12;
  return tratto(mano([[x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2 - 6], [x1, y1]], { seme, mossa: 1 }), 5, col)
    + tratto(mano([[x1 - l * Math.cos(a - 0.5), y1 - l * Math.sin(a - 0.5)], [x1, y1], [x1 - l * Math.cos(a + 0.5), y1 - l * Math.sin(a + 0.5)]], { seme: seme + 1, mossa: 0.5 }), 5, col);
}
function giro(cx, cy, r, col, seme) {   // freccia che gira intorno a un magnete: «giralo»
  const a = arco(cx, cy, r, 200, 520, 20, r * 0.55), fine = a[a.length - 1], prima = a[a.length - 3];
  const ang = Math.atan2(fine[1] - prima[1], fine[0] - prima[0]), l = 10;
  return tratto(mano(a, { seme, mossa: 1 }), 4, col)
    + tratto(mano([[fine[0] - l * Math.cos(ang - 0.6), fine[1] - l * Math.sin(ang - 0.6)], fine, [fine[0] - l * Math.cos(ang + 0.6), fine[1] - l * Math.sin(ang + 0.6)]], { seme: seme + 1, mossa: 0.4 }), 4, col);
}
// disegno 300 × 200
export function disegnoCaso({ esito, poloGiusto = 'rosso', pancia = 'rosso' }) {
  let s = binario(10, 290, 150, 70);
  if (esito === 'successo') {
    s += magnete(80, 146, 26, pancia, 71) + magnete(200, 146, 26, pancia, 73);
    s += treno(60, 96, 170, pancia, 75);
    // aria sotto il treno: tre righe a onda
    for (let i = 0; i < 3; i++) s += tratto(mano([[100 + i * 40, 122], [110 + i * 40, 118], [120 + i * 40, 122]], { seme: 80 + i, mossa: 0.5 }), 3, COL.contorno, 'opacity="0.55"');
  } else {
    // il treno è attaccato: a sinistra il magnete com'era, la freccia, a destra il magnete girato
    const sbagliato = poloGiusto === 'rosso' ? 'azzurro' : 'rosso';
    s += treno(20, 120, 120, pancia, 85) + magnete(80, 146, 22, sbagliato, 88);
    s += giro(80, 146, 34, COL.contorno, 90);
    s += freccia(158, 120, 206, 120, COL.contorno, 92);
    s += magnete(246, 146, 26, poloGiusto, 94);
  }
  return s;
}
// la teoria: un disegno per livello (spiegazioni.md, colonna «teoria»)
export function disegnoTeoria(n) {
  const spinta = (x, y, verso, seme) => freccia(x, y, x + verso * 34, y, COL.contorno, seme);
  switch (n) {
    case 1: case 6: case 7: {
      // poli uguali si spingono via: due magneti rossi faccia a faccia, frecce che si allontanano
      let s = magnete(110, 110, 34, 'rosso', 101) + magnete(190, 110, 34, 'rosso', 103) + spinta(70, 70, -1, 105) + spinta(230, 70, 1, 107);
      if (n === 6) s = treno(40, 70, 220, 'rosso', 111) + binario(10, 290, 150, 112) + magnete(150, 146, 30, 'rosso', 113) + [0, 1, 2].map((i) => tratto(mano([[118 + i * 30, 112], [126 + i * 30, 106], [134 + i * 30, 112]], { seme: 114 + i, mossa: 0.4 }), 3, COL.contorno)).join('');
      if (n === 7) s = treno(40, 80, 220, 'rosso', 121) + binario(10, 290, 160, 122) + [0, 1, 2].map((i) => tratto(mano([[20, 100 + i * 14], [36, 100 + i * 14]], { seme: 123 + i }), 4, COL.contorno, 'opacity="0.6"')).join('') + forma([[150, 126], [150, 152]], 'none', 127, 2, false);
      return s;
    }
    case 2: {   // poli diversi si tirano: rosso e azzurro, frecce che si avvicinano
      return magnete(90, 110, 34, 'rosso', 131) + magnete(210, 110, 34, 'azzurro', 133) + freccia(40, 70, 74, 70, COL.contorno, 135) + freccia(260, 70, 226, 70, COL.contorno, 137);
    }
    case 3: {   // ogni magnete ha due poli; se lo giri cambia il polo in su
      return magnete(90, 110, 40, 'azzurro', 141) + giro(90, 110, 56, COL.contorno, 143) + freccia(150, 110, 190, 110, COL.contorno, 145) + magnete(240, 110, 40, 'rosso', 147);
    }
    case 4: {   // il treno è un magnete: la pancia ha il polo
      return treno(40, 90, 220, 'rosso', 151) + ellisse(150, 124, 118, 22, 'none', 153, 3) + magnete(150, 176, 18, 'rosso', 155);
    }
    case 5: {   // il cancello cambia il polo: treno rosso prima, arco, treno azzurro dopo
      return binario(10, 290, 150, 161) + treno(14, 120, 100, 'rosso', 162)
        // EIN-3472: il cancello come nel plastico, azzurro con la S
        + tratto(mano([[140, 150], [140, 70], ...arco(160, 70, 20, 180, 360, 30).slice(1), [180, 150]], { seme: 164 }), 9, COL.azzurro)
        + ellisse(160, 46, 14, 14, COL.azzurro, 165) + segno(160, 46, 15, 'azzurro')
        + treno(188, 120, 100, 'azzurro', 166);
    }
    case 8: case 9: {   // i Maglev veri: il treno sopra la sua trave, le case della città (9)
      let s = forma([[10, 150], [290, 150], [290, 162], [10, 162]], '#C6B9A4', 171) + forma([[90, 162], [90, 196], [110, 196], [110, 162]], '#C6B9A4', 172) + forma([[200, 162], [200, 196], [220, 196], [220, 162]], '#C6B9A4', 173);
      if (n === 9) s = [[20, 60], [60, 40], [100, 70], [230, 30], [262, 56]].map(([x, h], i) => forma([[x, 150], [x, 150 - h - 40], [x + 30, 150 - h - 40], [x + 30, 150]], '#E9DCC6', 174 + i)).join('') + s;
      return s + treno(30, 122, 240, 'rosso', 180);
    }
    case 10: {   // il record: il treno veloce con le righe della velocità
      return binario(10, 290, 150, 191) + treno(90, 112, 190, 'rosso', 192) + [0, 1, 2, 3].map((i) => tratto(mano([[12 + i * 6, 86 + i * 12], [70, 86 + i * 12]], { seme: 194 + i }), 4, COL.contorno, 'opacity="0.6"')).join('');
    }
    default: return '';
  }
}

// ---------- il badge (badge.md): medaglia ocra, treno che vola, magneti rosso e azzurro, nastro ----------
export function badge() {
  let s = '';
  // nastro: un capo rosso e uno azzurro
  s += forma([[118, 210], [96, 292], [120, 278], [136, 296], [150, 214]], COL.rosso, 201);
  s += forma([[182, 210], [204, 292], [180, 278], [164, 296], [150, 214]], COL.azzurro, 202);
  s += ellisse(150, 130, 112, 112, '#FAF3DD', 203, 3) + ellisse(150, 130, 98, 98, COL.ocra, 204, 3);
  // cuscino di luce sotto il treno
  s += ellisse(150, 158, 70, 9, '#FFF1DC', 205, 0);
  s += forma([[60, 176], [240, 176], [240, 184], [60, 184]], COL.binario, 206, 2);
  s += treno(80, 132, 140, 'rosso', 207);
  s += magnete(76, 168, 18, 'rosso', 210) + magnete(224, 168, 18, 'azzurro', 212);
  return s;
}

// ---------- la mano del tutorial: indice teso, vista da sopra ----------
export function manoTutorial() {
  return forma([[34, 92], [30, 60], [22, 46], [28, 40], [38, 50], [40, 12], [46, 6], [52, 12], [52, 42], [60, 40], [68, 44], [76, 46], [84, 52], [82, 74], [72, 92]], '#F6D7B8', 301, 3);
}
