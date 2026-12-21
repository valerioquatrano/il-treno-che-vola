// Il treno che vola 3D · codice 4: l'interfaccia (EIN-3264)
// Misure, posti, colori e stati da treno-maglev-3d/interfaccia.md (EIN-3254), schermo di riferimento 1280 × 720:
// tutto si scala con s = min(larghezza / 1280, altezza / 720) e resta attaccato al suo angolo.
// Nessuna scritta e nessuna cifra: solo disegni.

import { ICONE, COL, disegnoLivello, disegnoCaso, disegnoTeoria, badge, manoTutorial, rett, mano } from './disegni.js';

const scala = () => Math.min(window.innerWidth / 1280, window.innerHeight / 720);
const svg = (vb, dentro, extra = '') => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" ${extra} style="display:block;width:100%;height:100%;overflow:visible">${dentro}</svg>`;
const div = (css) => { const d = document.createElement('div'); d.style.cssText = css; document.body.appendChild(d); return d; };

// ---------- un pulsante: nero con l'angolo al 19%, icona bianca al 58% ----------
function pulsante({ lato, posto, icona, rosso = false }) {
  const b = document.createElement('button');
  b.setAttribute('aria-label', icona);
  b.style.cssText = 'position:fixed;border:0;padding:0;margin:0;background:none;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transform-origin:center;';
  const sfondo = document.createElement('div');
  const ico = document.createElement('div');
  sfondo.style.cssText = 'position:absolute;inset:0;';
  ico.style.cssText = 'position:absolute;left:21%;top:21%;width:58%;height:58%;transition:transform .12s ease-out;';
  b.append(sfondo, ico);
  document.body.appendChild(b);
  const st = { lato, posto, icona, rosso, spento: false, pulsa: false, premuto: 0, visibile: true, variante: null, b, sfondo, ico };
  const disegna = () => {
    const col = st.spento ? COL.iconaSpenta : COL.bianco;
    if (rosso) {
      // ottagono come il cartello, angoli tagliati del 29%, con il bordo bianco sottile a 6 px dentro
      const t = 29, o = (k) => `${k},0 ${100 - k},0 100,${k} 100,${100 - k} ${100 - k},100 ${k},100 0,${100 - k} 0,${k}`;
      const i = (6 / lato) * 100, tt = t * (1 - (2 * i) / 100) + i * 0.41;
      const dentro = `${i + tt},${i} ${100 - i - tt},${i} ${100 - i},${i + tt} ${100 - i},${100 - i - tt} ${100 - i - tt},${100 - i} ${i + tt},${100 - i} ${i},${100 - i - tt} ${i},${i + tt}`;
      sfondo.innerHTML = svg('0 0 100 100', `<polygon points="${o(t)}" fill="${st.spento ? COL.spento : COL.stop}" stroke="${st.spento ? COL.spento : COL.stop}" stroke-width="5" stroke-linejoin="round"/><polygon points="${dentro}" fill="none" stroke="#FFF" stroke-width="${(2 / lato) * 100}" stroke-linejoin="round"/>`);
    } else {
      sfondo.innerHTML = svg('0 0 100 100', `<rect x="0" y="0" width="100" height="100" rx="19" fill="${st.spento ? COL.spento : COL.nero}"/>`);
    }
    ico.innerHTML = svg('0 0 100 100', ICONE[icona](col, st.variante));
  };
  st.disegna = disegna;
  disegna();
  b.addEventListener('pointerdown', () => { if (!st.spento) { st.premuto = 1; ico.style.transition = 'transform .08s'; } });
  const su = () => { st.premuto = 0; ico.style.transition = 'transform .12s ease-out'; };
  b.addEventListener('pointerup', su); b.addEventListener('pointerleave', su); b.addEventListener('pointercancel', su);
  return st;
}
function metti(p, s) {
  const [x, y] = p.posto, l = p.lato * s;
  Object.assign(p.b.style, { width: l + 'px', height: l + 'px', display: p.visibile ? 'block' : 'none' });
  // attaccato all'angolo più vicino
  if (x + p.lato / 2 > 640 + 1) { p.b.style.right = (1280 - x - p.lato) * s + 'px'; p.b.style.left = ''; }
  else if (Math.abs(x + p.lato / 2 - 640) <= 1) { p.b.style.left = `calc(50% - ${l / 2}px)`; p.b.style.right = ''; }
  else { p.b.style.left = x * s + 'px'; p.b.style.right = ''; }
  if (y + p.lato / 2 > 360) { p.b.style.bottom = (720 - y - p.lato) * s + 'px'; p.b.style.top = ''; } else { p.b.style.top = y * s + 'px'; p.b.style.bottom = ''; }
}

// ---------- francobollo con il bordo dentellato (112 × 112, semicerchi di raggio 4 ogni 12 px) ----------
function dentellato(lato = 112, r = 4, passo = 12) {
  let d = `M0,0`;
  const n = Math.round(lato / passo), q = lato / n;
  const lato1 = (x0, y0, dx, dy, nx, ny) => { for (let i = 0; i < n; i++) { const cx = x0 + dx * (i + 0.5) * q, cy = y0 + dy * (i + 0.5) * q; d += ` L${cx - dx * r},${cy - dy * r} A${r},${r} 0 0 ${nx * dy - ny * dx > 0 ? 1 : 0} ${cx + dx * r},${cy + dy * r}`; } };
  lato1(0, 0, 1, 0, 0, 1); d += ` L${lato},0`;
  lato1(lato, 0, 0, 1, -1, 0); d += ` L${lato},${lato}`;
  lato1(lato, lato, -1, 0, 0, -1); d += ` L0,${lato}`;
  lato1(0, lato, 0, -1, 1, 0); return d + ' Z';
}

export function creaInterfaccia(az) {
  const P = {
    via: pulsante({ lato: 120, posto: [1136, 576], icona: 'via' }),
    avanti: pulsante({ lato: 140, posto: [570, 556], icona: 'avanti' }),
    stop: pulsante({ lato: 80, posto: [1176, 24], icona: 'stop', rosso: true }),
    rivedi: pulsante({ lato: 72, posto: [1052, 624], icona: 'rivedi' }),
    musica: pulsante({ lato: 72, posto: [108, 624], icona: 'musica' }),
    casetta: pulsante({ lato: 72, posto: [24, 624], icona: 'casetta' }),
  };
  P.via.b.addEventListener('click', () => !P.via.spento && az.via());
  P.avanti.b.addEventListener('click', () => az.avanti());
  P.stop.b.addEventListener('click', () => az.stop());
  P.rivedi.b.addEventListener('click', () => az.rivedi());
  P.casetta.b.addEventListener('click', () => az.casetta());
  P.musica.b.addEventListener('click', () => { P.musica.variante = !P.musica.variante; P.musica.disegna(); az.musica(!P.musica.variante); });
  P.musica.variante = !az.musicaAccesa;   // variante = spenta
  P.musica.disegna();

  // ---------- riquadro del livello: 10 pallini (196 × 56, in alto a sinistra) ----------
  const riquadro = div('position:fixed;');
  const disegnaRiquadro = (adesso, fatto) => {
    let p = `<rect x="0" y="0" width="196" height="56" rx="12" fill="${COL.crema}"/>`;
    for (let i = 0; i < 10; i++) {
      const cx = 18 + i * 17.8, n = i + 1;
      if (n === adesso) p += `<circle cx="${cx}" cy="28" r="9" fill="${COL.giallo}"/>`;
      else if (n <= fatto) p += `<circle cx="${cx}" cy="28" r="6" fill="${COL.salvia}"/>`;
      else p += `<circle cx="${cx}" cy="28" r="5" fill="none" stroke="${COL.bordo}" stroke-width="2"/>`;
    }
    riquadro.innerHTML = svg('0 0 196 56', p);
  };

  // ---------- velo per le dissolvenze ----------
  const velo = div('position:fixed;inset:0;background:#2B2420;opacity:0;pointer-events:none;');
  let veloVoluto = 0, veloVel = 1, dopoVelo = null;

  // ---------- menu: la copertina dietro e i 10 francobolli ----------
  const menu = div(`position:fixed;inset:0;display:none;background:#9C8571 url(../menu/copertina.jpg) center/cover no-repeat;`);
  const tintaMenu = document.createElement('div'); tintaMenu.style.cssText = 'position:absolute;inset:0;background:rgba(43,36,32,.28);';
  menu.appendChild(tintaMenu);
  // solo l'amministratore (EJ.admin() di ej.js): è un segnale da leggere, non scrive nessun progresso
  const eAdmin = () => { try { return !!(window.EJ && window.EJ.admin && window.EJ.admin()); } catch (e) { return false; } };
  const bFine = document.createElement('button');
  bFine.textContent = '▶ Vai alla scelta di fine gioco';
  bFine.style.cssText = 'position:fixed;right:24px;bottom:24px;display:none;z-index:60;border:3px solid #2C2C2C;border-radius:14px;background:#FFC300;color:#2C2C2C;font:800 20px "Segoe UI",sans-serif;padding:12px 18px;cursor:pointer';
  bFine.addEventListener('click', () => az.sceltaFinale && az.sceltaFinale());
  document.body.appendChild(bFine);
  setInterval(() => { bFine.style.display = menu.style.display !== 'none' && eAdmin() ? 'block' : 'none'; }, 500);
  const francobolli = [];
  for (let n = 1; n <= 10; n++) {
    const f = document.createElement('button');
    f.setAttribute('aria-label', 'livello');
    f.style.cssText = 'position:absolute;border:0;padding:0;background:none;cursor:pointer;transform-origin:center;';
    menu.appendChild(f);
    f.addEventListener('click', () => { if (f.dataset.stato !== 'da-fare' || eAdmin()) az.livello(n); });   // l'amministratore apre ogni livello senza rigiocare (utente 21/12/2026)
    francobolli.push(f);
  }
  // Approfondimento: il filmato lungo di una volta, solo per chi vuole saperne di più (icona, nessuna scritta)
  const appro = document.createElement('button');
  appro.setAttribute('aria-label', 'approfondimento');
  appro.style.cssText = 'position:absolute;border:0;padding:0;background:none;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transform-origin:center;transition:transform .08s;';
  appro.innerHTML = `<div style="position:absolute;inset:0">${svg('0 0 100 100', `<rect x="0" y="0" width="100" height="100" rx="19" fill="${COL.nero}"/>`)}</div>`
    + `<div style="position:absolute;left:21%;top:21%;width:58%;height:58%">${svg('0 0 100 100', ICONE.filmato(COL.bianco))}</div>`;
  menu.appendChild(appro);
  appro.addEventListener('pointerdown', () => { appro.style.transform = 'scale(.92)'; });
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) appro.addEventListener(ev, () => { appro.style.transform = ''; });
  appro.addEventListener('click', () => az.approfondimento && az.approfondimento());
  const disegnaMenu = (fatto) => {
    const adesso = Math.min(10, fatto + 1);
    francobolli.forEach((f, i) => {
      const n = i + 1, stato = n <= fatto ? 'fatto' : n === adesso ? 'adesso' : 'da-fare';
      f.dataset.stato = stato;
      const id = `d${n}`;
      let p = `<defs><clipPath id="${id}"><rect x="10" y="10" width="92" height="92" rx="4"/></clipPath></defs>`;
      if (stato === 'adesso') p += `<path d="${dentellato()}" fill="none" stroke="${COL.giallo}" stroke-width="12" stroke-linejoin="round"/>`;
      p += `<path d="${dentellato()}" fill="${COL.crema}"/>`;
      p += `<g clip-path="url(#${id})"><g transform="translate(10 10)">${disegnoLivello(n)}</g>${stato === 'da-fare' ? `<rect x="10" y="10" width="92" height="92" fill="${COL.sbiadito}" opacity=".65"/>` : ''}</g>`;
      if (stato === 'fatto') p += `<circle cx="98" cy="14" r="16" fill="${COL.salvia}"/><path d="M90 14 L96 21 L107 7" fill="none" stroke="#FFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
      f.innerHTML = svg('0 0 112 112', p);
      f.style.cursor = stato === 'da-fare' && !eAdmin() ? 'default' : 'pointer';
    });
  };

  // ---------- lezione di fine livello: riquadro crema con due disegni ----------
  const lezione = div('position:fixed;display:none;pointer-events:none;');
  const disegnaLezione = (caso, teoria, quale) => {
    lezione.innerHTML = svg('0 0 720 300', `<path d="${mano(rett(0, 0, 720, 300, 24), { chiusa: true, seme: 401, mossa: 1.5 })}" fill="${COL.crema}" stroke="${COL.bordo}" stroke-width="4"/>
      ${teoria === null ? `<g transform="translate(184 10) scale(1.15)">${caso}</g>` : `<g transform="translate(4 10) scale(1.15)" opacity="${quale === 'caso' ? 1 : 0.35}">${caso}</g>
      <path d="${mano([[360, 40], [360, 260]], { seme: 402 })}" stroke="${COL.bordo}" stroke-width="3" stroke-linecap="round"/>
      <g transform="translate(364 10) scale(1.15)" opacity="${quale === 'teoria' ? 1 : 0.35}">${teoria}</g>`}`);
  };
  let datiLezione = null, evitaLezione = null;
  // EIN-3327: il riquadro non copre il punto dove il treno si è fermato. «evita» è il rettangolo del treno sullo schermo
  // (pixel veri). Si prova prima grande, sotto o sopra il centro; poi più piccolo, negli angoli. Si sceglie il primo
  // posto che non tocca il treno (con 24 pixel di aria); se nessuno va bene, quello che lo copre di meno.
  // Coordinate di disegno 1280 × 720: in alto c'è la fila dei pallini (fino a y 80), in basso i pulsanti (Via da y 585).
  const POSTI_LEZIONE = [
    [280, 330, 1], [280, 90, 1],                                   // grande: sotto, sopra
    [40, 350, 0.74], [707, 350, 0.74], [40, 96, 0.74], [707, 96, 0.74],   // piccolo: in basso (fino a y 572, sopra Via), in alto
  ];
  function mettiLezione(s) {
    const W = innerWidth, H = innerHeight, aria = 24;
    const rett = ([x, y, k]) => ({ x: W / 2 + (x - 640) * s, y: H / 2 + (y - 360) * s, w: 720 * k * s, h: 300 * k * s });
    const tocca = (r) => {
      const e = evitaLezione; if (!e) return 0;
      const ox = Math.min(r.x + r.w, e.x1 + aria) - Math.max(r.x, e.x0 - aria), oy = Math.min(r.y + r.h, e.y1 + aria) - Math.max(r.y, e.y0 - aria);
      return ox > 0 && oy > 0 ? ox * oy : 0;
    };
    let meglio = null, minimo = Infinity;
    for (const p of POSTI_LEZIONE) { const r = rett(p), t = tocca(r); if (t < minimo) { minimo = t; meglio = r; } if (t === 0) break; }
    Object.assign(lezione.style, { left: meglio.x + 'px', top: meglio.y + 'px', width: meglio.w + 'px', height: meglio.h + 'px' });
  }

  // ---------- badge ----------
  const badgeEl = div('position:fixed;display:none;pointer-events:none;');
  badgeEl.innerHTML = svg('0 0 300 300', badge());
  const chiaro = div('position:fixed;inset:0;background:#FFF4E6;opacity:0;pointer-events:none;transition:opacity 1s;');
  let tBadge = -1;

  // ---------- la scelta di fine gioco (utente 21/12/2026): approfondire o prendere il badge; solo disegni, nessuna scritta ----------
  const scelta = div('position:fixed;inset:0;display:none;background:rgba(255,244,230,.94);z-index:50;');
  { const st = document.createElement('style'); st.textContent = '@keyframes sceltaPulsa{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}'; document.head.appendChild(st); }
  const bottoneScelta = (html, aria) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', aria);
    b.style.cssText = 'position:absolute;border:0;padding:0;background:none;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:transform .08s;';
    b.innerHTML = html;
    b.addEventListener('pointerdown', () => { b.style.transform = 'scale(.94)'; });
    for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, () => { b.style.transform = ''; });
    scelta.appendChild(b);
    return b;
  };
  const bApprof = bottoneScelta(`<div style="position:absolute;inset:0">${svg('0 0 100 100', `<rect x="0" y="0" width="100" height="100" rx="14" fill="${COL.nero}"/>`)}</div><div style="position:absolute;left:18%;top:18%;width:64%;height:64%">${svg('0 0 100 100', ICONE.approfondisci(COL.bianco))}</div>`, 'approfondimento');
  const bBadge = bottoneScelta(`<div style="position:absolute;inset:0;background:#FFF;border-radius:14px;box-shadow:0 6px 18px rgba(43,36,32,.3)"></div><div style="position:absolute;inset:4%">${svg('0 0 300 300', badge())}</div>`, 'badge');
  function mettiScelta() {
    const s = scala(), l = 280 * s;
    Object.assign(bApprof.style, { left: `calc(50% - ${l + 40 * s}px)`, top: `calc(50% - ${l / 2}px)`, width: l + 'px', height: l + 'px' });
    Object.assign(bBadge.style, { left: `calc(50% + ${40 * s}px)`, top: `calc(50% - ${l / 2}px)`, width: l + 'px', height: l + 'px' });
  }

  // ---------- la freccia su Rivedi (aiuti.md: da (980, 560) a (1040, 616), bianca 6 px con il contorno nero 10 px) ----------
  const frecciaEl = div('position:fixed;display:none;pointer-events:none;');
  {
    const d = mano([[0, 0], [30, 27], [60, 56]], { seme: 501, mossa: 1.5 }), p = mano([[38, 58], [60, 56], [58, 34]], { seme: 502, mossa: 1 });
    frecciaEl.innerHTML = svg('-10 -10 80 80', `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="#000" stroke-width="10"/><path d="${p}" stroke="#000" stroke-width="10"/><path d="${d}" stroke="#FFF" stroke-width="6"/><path d="${p}" stroke="#FFF" stroke-width="6"/></g>`);
  }
  let frecciaSu = false;

  // ---------- la mano del tutorial ----------
  const manoEl = div('position:fixed;display:none;pointer-events:none;width:90px;height:90px;transform-origin:45px 5px;');
  manoEl.innerHTML = svg('0 0 100 100', manoTutorial());

  // l'ordine sopra/sotto: velo e menu sopra la scena, pulsanti sopra tutto
  for (const p of Object.values(P)) document.body.appendChild(p.b);
  document.body.appendChild(chiaro); document.body.appendChild(badgeEl); document.body.appendChild(velo);
  for (const p of Object.values(P)) document.body.appendChild(p.b);
  document.body.insertBefore(menu, P.via.b);

  function posti() {
    const s = scala();
    for (const p of Object.values(P)) metti(p, s);
    Object.assign(riquadro.style, { left: 24 * s + 'px', top: 24 * s + 'px', width: 196 * s + 'px', height: 56 * s + 'px' });
    francobolli.forEach((f, i) => {
      const col = i % 5, riga = Math.floor(i / 5);
      Object.assign(f.style, { left: `calc(50% + ${(312 + col * 136 - 640) * s}px)`, top: `calc(50% + ${(236 + riga * 136 - 360) * s}px)`, width: 112 * s + 'px', height: 112 * s + 'px' });
    });
    // il pulsante del filmato: 96 × 96, al centro sotto le due file di francobolli (che finiscono a y 484)
    Object.assign(appro.style, { left: `calc(50% - ${48 * s}px)`, top: `calc(50% + ${(532 - 360) * s}px)`, width: 96 * s + 'px', height: 96 * s + 'px' });
    mettiLezione(s);
    mettiScelta();
    Object.assign(badgeEl.style, { left: `calc(50% - ${150 * s}px)`, width: 300 * s + 'px', height: 300 * s + 'px' });
  }
  posti();
  window.addEventListener('resize', posti);

  const onda = (t, ampiezza) => 1 + ampiezza * (1 - Math.cos((2 * Math.PI * t) / 1.2)) / 2;   // 1,2 s, ease-in-out sine

  // ---------- il pulsante da premere (Valerio 16/12/2026: un bambino non lo sa, si deve vedere) ----------
  // Treno e freccia avanti: alone giallo che batte e una freccia che lo indica; dopo 10 s senza clic l'alone raddoppia.
  const indica = div('position:fixed;display:none;pointer-events:none;');
  {
    const d = 'M8,8 L58,58', t = 'M58,30 L58,58 L30,58';
    indica.innerHTML = svg('-10 -10 90 90', `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="#000" stroke-width="18"/><path d="${t}" stroke="#000" stroke-width="18"/><path d="${d}" stroke="#FFF" stroke-width="10"/><path d="${t}" stroke="#FFF" stroke-width="10"/></g>`);
  }
  let chiamato = null, daQuando = 0;
  const chiama = (nome, t, s) => {
    const quale = nome === 'via' || nome === 'avanti' ? nome : null;
    if (quale !== chiamato) { if (chiamato) P[chiamato].b.style.boxShadow = ''; chiamato = quale; daQuando = t; }
    if (!quale) { indica.style.display = 'none'; return; }
    const forte = t - daQuando >= 10 ? 2 : 1, k = (1 - Math.cos((2 * Math.PI * t) / 0.9)) / 2;
    const bordo = (7 + 5 * k) * forte * s, luce = (24 + 30 * k) * forte * s, b = P[quale].b;
    b.style.borderRadius = '19%';
    b.style.boxShadow = `0 0 0 ${bordo}px #FFC300, 0 0 ${luce}px ${bordo + luce / 3}px rgba(255, 195, 0, .85)`;
    const lato = 120 * s, va = 18 * k * s;
    Object.assign(indica.style, { display: 'block', width: lato + 'px', height: lato + 'px', left: '', right: '', top: '', bottom: '', transform: '' });
    if (quale === 'via') Object.assign(indica.style, { right: (1280 - 1136 + 4) * s + va + 'px', bottom: (720 - 576 + 4) * s + va + 'px' });
    else Object.assign(indica.style, { left: `calc(50% - ${lato / 2}px)`, bottom: (720 - 556 + 24) * s + va + 'px', transform: 'rotate(45deg)' });
  };

  return {
    P,
    livello(adesso, fatto) { disegnaRiquadro(adesso, fatto); riquadro.style.display = adesso ? 'block' : 'none'; },
    menu(aperto, fatto) {
      menu.style.display = aperto ? 'block' : 'none';
      if (aperto) disegnaMenu(fatto);
      riquadro.style.visibility = aperto ? 'hidden' : 'visible';
    },
    menuAperto: () => menu.style.display !== 'none',
    lezione(dati, evita) {
      datiLezione = dati;
      if (!dati) { lezione.style.display = 'none'; evitaLezione = null; return; }
      if (evita !== undefined) { evitaLezione = evita; mettiLezione(scala()); }
      lezione.style.display = 'block';
      disegnaLezione(disegnoCaso(dati), dati.esito === 'errore' ? null : disegnoTeoria(dati.livello), dati.quale || 'caso');
    },
    lezioneQuale(quale) { if (datiLezione && datiLezione.quale !== quale) { datiLezione.quale = quale; this.lezione(datiLezione); } },
    // a fine gioco: da una parte l'approfondimento, dall'altra il badge (chi non vuole la lezione prende il badge e finisce)
    sceglieFinale(cb) {
      scelta.style.display = 'block'; mettiScelta();
      bApprof.onclick = () => { scelta.style.display = 'none'; cb('approfondisci'); };
      bBadge.onclick = () => { scelta.style.display = 'none'; cb('badge'); };
    },
    // mentre la voce parla di un pulsante, quel pulsante si ingrandisce e pulsa; l'altro resta com'è
    sceltaEvidenzia(quale) {
      for (const [b, nome] of [[bBadge, 'badge'], [bApprof, 'approfondimento']]) { b.dataset.evid = quale === nome ? '1' : ''; b.style.animation = quale === nome ? 'sceltaPulsa 0.7s ease-in-out infinite' : ''; }
    },
    badge() { tBadge = 0; chiaro.style.opacity = 0.65; badgeEl.style.display = 'block'; },
    mano(x, y, visibile, premuta = false) {
      manoEl.style.display = visibile ? 'block' : 'none';
      const s = scala();
      Object.assign(manoEl.style, { left: x - 45 * s + 'px', top: y - 6 * s + 'px', width: 90 * s + 'px', height: 90 * s + 'px', transform: premuta ? 'scale(.9)' : '' });
    },
    freccia(acceso) { frecciaSu = acceso; frecciaEl.style.display = acceso ? 'block' : 'none'; },
    dissolvi(a, secondi, poi) { veloVoluto = a; veloVel = 1 / secondi; dopoVelo = poi || null; },
    // ogni fotogramma: stati, pulsazione, velo, badge che scende
    aggiorna(dt, t, v) {
      const s = scala();
      for (const [nome, p] of Object.entries(P)) {
        const vis = v.visibili.includes(nome), spento = v.spenti.includes(nome);
        if (vis !== p.visibile) { p.visibile = vis; metti(p, s); }
        if (spento !== p.spento) { p.spento = spento; p.disegna(); p.b.style.pointerEvents = spento ? 'none' : 'auto'; }
        const pulsa = v.pulsa === nome ? onda(t, nome === 'via' || nome === 'avanti' ? 0.14 : 0.08) : 1;
        p.b.style.transform = `scale(${pulsa * (p.premuto ? 0.92 : 1)})`;
        p.ico.style.transform = p.premuto ? 'translateY(2px)' : '';
      }
      chiama(v.visibili.includes(v.pulsa) && !this.menuAperto() ? v.pulsa : null, t, s);
      francobolli.forEach((f) => { f.style.transform = f.dataset.stato === 'adesso' ? `scale(${onda(t, 0.05)})` : ''; });
      const o = parseFloat(velo.style.opacity) || 0;
      const no = o < veloVoluto ? Math.min(veloVoluto, o + veloVel * dt) : Math.max(veloVoluto, o - veloVel * dt);
      velo.style.opacity = no;
      if (no === veloVoluto && dopoVelo) { const g = dopoVelo; dopoVelo = null; g(); }
      if (frecciaSu) {
        // va avanti e indietro di 8 px lungo la sua direzione, ogni 1,2 s
        const k = 4 * (1 - Math.cos((2 * Math.PI * t) / 1.2)), dir = [0.73, 0.68];
        Object.assign(frecciaEl.style, { left: (980 - 10 + k * dir[0]) * s + 'px', top: '', bottom: (720 - 616 - 10 - k * dir[1]) * s + 'px', width: 80 * s + 'px', height: 80 * s + 'px' });
        frecciaEl.style.left = ''; frecciaEl.style.right = (1280 - 1040 - 10 - k * dir[0]) * s + 'px';
      }
      if (tBadge >= 0) {
        tBadge += dt;
        const u = Math.min(1, tBadge / 1), m = 1 - (1 - u) ** 3;   // scende in 1 s e si ferma
        badgeEl.style.top = `calc(${-320 * s * (1 - m)}px + 50% - ${170 * s * m}px)`;
      }
    },
  };
}
