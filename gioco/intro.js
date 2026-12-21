// Il treno che vola 3D · l'introduzione di Einstein in codice, parte 1 (EIN-3333)
// Copione, storyboard e animazioni: treno-maglev-3d/intro-einstein/ (copione.md, storyboard.md, fenomeni.md).
// Regole della scheda:
// - i quadri vanno in fila con le durate del copione; tra un quadro e l'altro una dissolvenza di 1 s
//   (0,3 s in uscita e 0,3 s in entrata, dentro la durata del quadro);
// - il tasto STOP rosso è sempre visibile e chiude l'introduzione;
// - la voce di Einstein è un file (voci/intro/Q01.mp3 …): se manca c'è silenzio, mai la voce del browser;
// - «musica spenta» nel gioco silenzia anche l'introduzione.
// Parte 1 (EIN-3333): quadri 1-6; il quadro 1 è in 3D, i quadri 2-6 sono disegni e foto su un canvas 2D.
// Parte 2 (EIN-3334): quadri 8-12 (il 7 è tolto), con le foto vere di riferimenti.md e le animazioni del Maglev
// di animazioni-maglev.md (EIN-3330). Dal 10 all'11 e dall'11 al 12 «la camera gira», senza dissolvenza.
// Parte 3 (EIN-3335): quadri 13-17. Il 16 e il 17 sono il gioco vero (index.html?livello=0&ripresa) in un riquadro
// a sinistra, fuori dallo spazio di Einstein; alla fine parte il gioco. Dal menu del gioco il filmato si può rivedere.
// Nello spazio di Einstein (x 0,70-1, y 0-0,35) c'è solo Einstein animato (einstein.js, EIN-3336).
//
// Per le foto: intro.html?foto=2&t=7.5 ferma il quadro 2 al secondo 7,5 e scrive window.fotoPronta = true.
// Per la prova: intro.html?da=8 parte dal quadro 8.
// Per la prova: intro.html?veloce=8 fa andare l'orologio dell'intro 8 volte più veloce (quadri, animazioni
// e voci); senza il parametro tutto va alla velocità normale.

import * as THREE from 'three';
import { ICONE, COL, segno } from './disegni.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { creaEinstein } from './einstein.js';   // Einstein animato in alto a destra (EIN-3336)

// ---------- i quadri (copione.md: numero e secondi) ----------
// «durata» = secondi veri: la voce di Einstein più circa 1 s, niente momenti morti (Valerio, 16/12/2026).
// «scena» = secondi su cui sono scritte le animazioni (e le prove con ?foto=): scorrono più svelte per stare in «durata».
const QUADRI = [
  // Introduzione rifatta da zero (utente 21/12/2026: «Rifai tutto… tutto entro 60 secondi», per bambini di 7 anni).
  // Il copione: calamita attira il ferro → rosso/rosso e rosso/azzurro → dove sono → anche i treni → il Maglev vola → tocca a te.
  // «durata» e «scena» coincidono: niente animazioni accelerate. «voci» = [file, secondo in cui parte] dentro il quadro.
  { n: 1, durata: 7, scena: 7, voci: [['Q01a', 0.5], ['Q01b', 2.5]] },
  { n: 3, durata: 8, scena: 8, voci: [['Q03a', 0.6], ['Q03b', 4.4]] },
  { n: 19, durata: 7.5, scena: 7.5, voci: [['Q19a', 0.4]] },
  { n: 20, durata: 6, scena: 6, voci: [['Q20a', 0.4]] },
  { n: 21, durata: 18, scena: 18, voci: [['Q21a', 0.4], ['Q21b', 2.2], ['Q21c', 4.2], ['Q21d', 7.3], ['Q21e', 10.2], ['Q21f', 15]] },
  { n: 18, durata: 6, scena: 6, entra: 'continua', voci: [['Q18a', 0.5]] },   // tocca a te: il gioco vero, il treno parte
];
const DISSOLVENZA = 0.3;   // secondi per parte: 0,3 in uscita + 0,3 in entrata = 0,6 s
const GIRO = 0.6;          // secondi per parte quando «la camera gira» (quadri 10 → 11 → 12): niente dissolvenza
const FONDO = '#F4EEDF';   // fondo crema delle animazioni (fenomeni.md)
const W = 1280, H = 720;   // il palco: 16:9, come lo schermo di riferimento del gioco

const parametri = new URLSearchParams(location.search);
const memoria = (() => { try { return window.localStorage; } catch { return null; } })();
const POI = (() => {
  const p = parametri.get('poi') || 'index.html?livello=0&poi=1';
  // solo pagine del gioco: niente indirizzi di fuori
  return /^index\.html(\?[\w=&.%-]*)?$/.test(p) ? p : 'index.html?livello=0&poi=1';
})();
// l'orologio veloce, solo per la prova (da 1 a 16; senza parametro è 1, cioè normale)
const VELOCE = Math.min(16, Math.max(1, parseFloat(parametri.get('veloce')) || 1));
// per la prova: intro.html?da=8 parte dal quadro 8 (per misurare le immagini al secondo di ogni quadro)
const DA = Math.max(0, QUADRI.findIndex((q) => q.n === parseInt(parametri.get('da'), 10)));
const FOTO = parametri.has('foto') ? { q: parseInt(parametri.get('foto'), 10) || 1, t: parseFloat(parametri.get('t')) || 0 } : null;

// ---------- piccoli aiuti ----------
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;
const morbido = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };          // partenza e arrivo lenti
const tratto = (t, da, a) => morbido((t - da) / (a - da));                      // 0 → 1 tra «da» e «a»
const accelera = (k) => { k = clamp(k); return k * k; };                        // sempre più veloce (calamite che si attirano)
const X = (x) => x * W, Y = (y) => y * H;
const cacheSegni = new Map();            // le lettere N e S, già pronte
const velo = { finale: false, da: 0 };   // il velo scuro della fine (STOP o ultimo quadro)
function caso(seme) { let s = seme >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

// ---------- audio: voce di Einstein e pochi suoni Kenney (CC0) ----------
const musicaAccesa = memoria?.getItem('treno-maglev-3d.musica') !== '0';
const audio = (() => {
  let ctx = null;
  const buffer = new Map();
  const registro = [];
  const contesto = () => {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  };
  async function carica(url) {
    if (buffer.has(url)) return buffer.get(url);
    const p = (async () => {
      try {
        const r = await fetch(url);
        if (!r.ok) return null;
        const c = contesto();
        return c ? await c.decodeAudioData(await r.arrayBuffer()) : null;
      } catch { return null; }
    })();
    buffer.set(url, p);
    return p;
  }
  let voce = null;
  async function suona(url, { volume = 0.5, eVoce = false } = {}) {
    if (!musicaAccesa || FOTO) { registro.push({ url, suonato: false, perche: 'spento' }); return; }
    const b = await carica(url);
    if (!b) { registro.push({ url, suonato: false, perche: 'manca' }); return; }   // manca il file: silenzio
    const c = contesto();
    if (!c) return;
    const s = c.createBufferSource(), g = c.createGain();
    s.buffer = b; g.gain.value = volume;
    if (VELOCE !== 1) s.playbackRate.value = VELOCE;   // con l'orologio veloce anche le voci vanno al passo
    s.connect(g).connect(c.destination);
    s.start();
    if (eVoce) { if (voce) try { voce.stop(); } catch { /* già ferma */ } voce = s; }
    registro.push({ url, suonato: true });
  }
  function zitto() { if (voce) try { voce.stop(); } catch { /* già ferma */ } voce = null; }
  addEventListener('pointerdown', contesto);
  return { suona, carica, zitto, registro, contesto };
})();
window.audioIntro = audio;
const voceDi = (nome) => `voci/intro3/${nome}.mp3`;
const SUONO = { tic: 'suoni/tick_002.ogg', clic: 'suoni/click_001.ogg', nota: 'suoni/threeTone1.mp3', vetro: 'suoni/glass_001.ogg', vola: 'suoni/phaserUp1.mp3' };

// ---------- le foto (licenze in intro/LICENZE.md) ----------
const immagine = (src) => { const i = new Image(); i.src = src; return i; };
const IMG = {
  bussola: immagine('intro/foto/bussola.jpg'),
  altoparlante: immagine('intro/foto/altoparlante.jpg'),
  motore: immagine('intro/foto/motore.jpg'),
  disco: immagine('intro/foto/disco.jpg'),
  diga: immagine('intro/foto/diga.jpg'),
  turbina: immagine('intro/foto/turbina.jpg'),
  risonanza: immagine('intro/foto/risonanza.jpg'),
  ruote: immagine('intro/foto/ruote.jpg'),
  maglev: immagine('intro/foto/maglev-l0.jpg'),
  frigo: immagine('intro/foto/frigo.jpg'),   // arriva da Anna Maria (EIN-3829); se manca, la scheda del frigo non si mostra
  shanghai: immagine('intro/foto/shanghai.jpg'),
};
// caricate e già decodificate: così la prima volta che una foto compare non c'è un fotogramma lento
const tutteCaricate = () => Promise.all(Object.values(IMG).map((i) => (i.complete ? Promise.resolve() : new Promise((ok) => { i.onload = ok; i.onerror = ok; }))
  .then(() => (i.naturalWidth && i.decode ? i.decode().catch(() => {}) : null))));

// ---------- i due canvas: 3D (quadro 1) sotto, 2D sopra ----------
const tela3d = document.createElement('canvas');
const tela2d = document.createElement('canvas');
document.body.append(tela3d, tela2d);
const g = tela2d.getContext('2d');
let palco = { s: 1, x: 0, y: 0 };
function misura() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth, h = window.innerHeight;
  tela2d.width = Math.round(w * dpr); tela2d.height = Math.round(h * dpr);
  const s = Math.min(w / W, h / H);
  palco = { s: s * dpr, x: ((w - W * s) / 2) * dpr, y: ((h - H * s) / 2) * dpr, dpr };
  if (typeof plastico !== 'undefined') plastico.metti();
  renderer.setPixelRatio(dpr);
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  // il palco 16:9 sta tutto dentro la finestra: se la finestra è più stretta, la camera si allarga
  const fov16 = 38, a = w / h;
  camera.fov = a >= 16 / 9 ? fov16 : (2 * Math.atan(Math.tan((fov16 * Math.PI) / 360) * (16 / 9) / a) * 180) / Math.PI;
  camera.updateProjectionMatrix();
  mettiStop();
}

// ---------- tasto STOP rosso: lo stesso ottagono del gioco, lato 80 a (1176, 24) ----------
const stop = document.createElement('button');
stop.setAttribute('aria-label', 'stop');
stop.style.cssText = 'position:fixed;z-index:5;border:0;padding:0;margin:0;background:none;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:transform .08s;';
(() => {
  const lato = 80, t = 29, o = (k) => `${k},0 ${100 - k},0 100,${k} 100,${100 - k} ${100 - k},100 ${k},100 0,${100 - k} 0,${k}`;
  const i = (6 / lato) * 100, tt = t * (1 - (2 * i) / 100) + i * 0.41;
  const dentro = `${i + tt},${i} ${100 - i - tt},${i} ${100 - i},${i + tt} ${100 - i},${100 - i - tt} ${100 - i - tt},${100 - i} ${i + tt},${100 - i} ${i},${100 - i - tt} ${i},${i + tt}`;
  const svg = (d) => `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:100%;overflow:visible">${d}</svg>`;
  stop.innerHTML = `<div style="position:absolute;inset:0">${svg(`<polygon points="${o(t)}" fill="${COL.stop}" stroke="${COL.stop}" stroke-width="5" stroke-linejoin="round"/><polygon points="${dentro}" fill="none" stroke="#FFF" stroke-width="${(2 / lato) * 100}" stroke-linejoin="round"/>`)}</div>`
    + `<div style="position:absolute;left:21%;top:21%;width:58%;height:58%">${svg(ICONE.stop(COL.bianco))}</div>`;
})();
document.body.appendChild(stop);
function mettiStop() {
  const s = Math.min(window.innerWidth / W, window.innerHeight / H), l = 80 * s;
  Object.assign(stop.style, { width: l + 'px', height: l + 'px', right: 24 * s + 'px', top: 24 * s + 'px' });
}
stop.addEventListener('pointerdown', () => { stop.style.transform = 'scale(.92)'; });
stop.addEventListener('pointerup', () => { stop.style.transform = ''; });
stop.addEventListener('click', () => fine());

let finito = false;
function fine() {
  if (finito) return;
  finito = true;
  audio.zitto();
  try { memoria?.setItem('treno-maglev-3d.introVista', '1'); } catch { /* niente */ }
  velo.finale = true;
  velo.da = adesso();
}
window.fineIntro = fine;   // per la prova

// =====================================================================
// QUADRO 1 · il saluto, in 3D: la scrivania, la calamita e le graffette
// =====================================================================
const renderer = new THREE.WebGLRenderer({ canvas: tela3d, antialias: true });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scena = new THREE.Scene();
scena.background = new THREE.Color('#E9DFCC');
scena.fog = new THREE.Fog('#E9DFCC', 9, 18);
const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.05, 50);

scena.add(new THREE.HemisphereLight('#FFF6E8', '#8A7663', 0.9));
const sole = new THREE.DirectionalLight('#FFF1DC', 2.2);
sole.position.set(-3.5, 6, 3);
sole.castShadow = true;
sole.shadow.mapSize.set(2048, 2048);
Object.assign(sole.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 15 });
sole.shadow.radius = 4;
sole.shadow.bias = -0.0005;
scena.add(sole);
const riflesso = new THREE.DirectionalLight('#DCE6F0', 0.5);
riflesso.position.set(4, 3, -3);
scena.add(riflesso);

// il legno della scrivania: venature disegnate su un canvas (legno #AD927C di fenomeni.md)
function trama(seme) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024;
  const x = c.getContext('2d'), r = caso(seme);
  x.fillStyle = '#AD927C'; x.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 140; i++) {
    const y0 = r() * 1024, chiaro = r() < 0.5;
    x.strokeStyle = chiaro ? `rgba(214,190,160,${0.10 + r() * 0.18})` : `rgba(110,82,58,${0.10 + r() * 0.22})`;
    x.lineWidth = 1 + r() * 4;
    x.beginPath();
    for (let px = -20; px <= 1044; px += 16) {
      const y = y0 + Math.sin(px * 0.004 + i) * 10 + Math.sin(px * 0.017 + i * 3) * 3;
      px === -20 ? x.moveTo(px, y) : x.lineTo(px, y);
    }
    x.stroke();
  }
  for (let i = 0; i < 6; i++) {   // qualche nodo del legno
    const cx = r() * 1024, cy = r() * 1024;
    for (let k = 1; k < 6; k++) {
      x.strokeStyle = `rgba(105,78,55,${0.22 - k * 0.03})`; x.lineWidth = 2;
      x.beginPath(); x.ellipse(cx, cy, 6 + k * 7, 3 + k * 3, 0, 0, Math.PI * 2); x.stroke();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}
const scrivania = new THREE.Mesh(new THREE.BoxGeometry(9, 0.3, 6), new THREE.MeshStandardMaterial({ map: trama(7), roughness: 0.72 }));
scrivania.position.y = -0.15;
scrivania.receiveShadow = true;
scena.add(scrivania);
const muro = new THREE.Mesh(new THREE.PlaneGeometry(30, 12), new THREE.MeshStandardMaterial({ color: '#EDE3D1', roughness: 1 }));
muro.position.set(0, 4, -4);
scena.add(muro);

// la calamita: barra metà rossa (N) e metà azzurra (S), con le lettere disegnate sopra
function facciaPolo(polo) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = polo === 'rosso' ? COL.rosso : COL.azzurro; x.fillRect(0, 0, 256, 128);
  disegnaSegno(x, 128, 64, 78, polo);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
const calamita = new THREE.Group();
for (const [polo, lato] of [['rosso', 1], ['azzurro', -1]]) {
  const tinta = polo === 'rosso' ? COL.rosso : COL.azzurro;
  const lati = new THREE.MeshStandardMaterial({ color: tinta, roughness: 0.45, metalness: 0.05 });
  const sopra = new THREE.MeshStandardMaterial({ map: facciaPolo(polo), roughness: 0.45, metalness: 0.05 });
  // BoxGeometry: +x, −x, +y (sopra), −y, +z, −z
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.32, 0.36), [lati, lati, sopra, lati, lati, lati]);
  m.position.x = lato * 0.35;
  m.position.y = 0.16;
  m.castShadow = true; m.receiveShadow = true;
  calamita.add(m);
}
calamita.rotation.y = -0.12;
scena.add(calamita);

// le graffette: filo d'acciaio piegato come una graffetta vera (tre U una dentro l'altra)
function percorsoGraffetta() {
  const p = [];
  const linea = (x0, y0, x1, y1) => { for (let k = 0; k <= 10; k++) p.push([lerp(x0, x1, k / 10), lerp(y0, y1, k / 10)]); };
  const curva = (cx, cy, r, a0, a1) => { for (let k = 0; k <= 16; k++) { const a = lerp(a0, a1, k / 16); p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
  linea(0.30, 0, 0.85, 0);
  curva(0.85, 0.075, 0.075, -Math.PI / 2, Math.PI / 2);
  linea(0.85, 0.15, 0.12, 0.15);
  curva(0.12, 0.05, 0.10, Math.PI / 2, (3 * Math.PI) / 2);
  linea(0.12, -0.05, 0.95, -0.05);
  curva(0.95, 0.065, 0.115, -Math.PI / 2, Math.PI / 2);
  linea(0.95, 0.18, 0.45, 0.18);
  // niente punti doppi, poi centrata
  const pulito = p.filter((q, i) => i === 0 || Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) > 1e-4);
  return pulito.map(([x, y]) => new THREE.Vector3(x - 0.53, 0, -(y - 0.065)));
}
const geoGraffetta = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(percorsoGraffetta(), false, 'catmullrom', 0.2), 400, 0.011, 10, false);
const acciaio = new THREE.MeshStandardMaterial({ color: '#9A9A9A', metalness: 0.85, roughness: 0.28 });
// dove partono e dove si attaccano (vicino ai poli, dove la calamita tira di più)
// EIN-3451: prima si fermavano con la punta sotto la calamita (a x ±0,78-0,85, ma la calamita arriva a ±0,70)
// e due si passavano attraverso. Ora ogni graffetta ha il suo posto: lato (−1 = S a sinistra, 1 = N a destra)
// e «fila» (−1, 0, 1). Si ferma con la punta contro la faccia del polo, a ventaglio (23° tra una fila e l'altra),
// così due graffette non stanno mai nello stesso posto (controllato anche durante il viaggio, a passi di 0,02 s).
const GRAFFETTE = [
  { da: [-2.6, 0.9], lato: -1, fila: 1, giro: 0.4, parte: 1.2, dura: 1.6 },
  { da: [2.7, 1.1], lato: 1, fila: 1, giro: -0.3, parte: 2.0, dura: 1.7 },
  { da: [-2.2, -1.3], lato: -1, fila: -1, giro: 2.1, parte: 2.9, dura: 1.5 },
  { da: [2.4, -1.0], lato: 1, fila: -1, giro: -2.4, parte: 3.7, dura: 1.6 },
  { da: [-3.0, -0.2], lato: -1, fila: 0, giro: 1.3, parte: 4.6, dura: 1.8 },
  { da: [3.1, 0.2], lato: 1, fila: 0, giro: -1.1, parte: 5.4, dura: 1.8 },
];
// la graffetta (scala 0,55) è lunga 0,58 e larga 0,13; la calamita va da x −0,70 a 0,70 ed è girata di −0,12
for (const d of GRAFFETTE) { d.parte = 2.4 + (d.parte - 1.2) * 0.5; d.dura *= 0.55; }   // nuova introduzione: tutto in 7 s
const MEZZA_GRAFFETTA = 0.29, MEZZA_LARGA = 0.065, GIRO_CALAMITA = -0.12;
for (const d of GRAFFETTE) {
  const ang = d.fila * 0.40, fx = d.lato * Math.cos(ang), fz = Math.sin(ang);   // verso fuori dal polo
  const via = MEZZA_GRAFFETTA + MEZZA_LARGA * Math.abs(Math.sin(ang)) + 0.005;  // la punta tocca la faccia
  const lx = d.lato * 0.70 + fx * via, lz = d.fila * 0.15 + fz * via;
  const c = Math.cos(GIRO_CALAMITA), s = Math.sin(GIRO_CALAMITA);
  d.a = [lx * c + lz * s, -lx * s + lz * c];
  const wx = fx * c + fz * s, wz = -fx * s + fz * c;
  let fine = Math.atan2(-wz, wx);   // la parte lunga lungo il verso fuori dal polo
  while (fine - d.giro > Math.PI) fine -= 2 * Math.PI;   // gira dalla parte più corta
  while (d.giro - fine > Math.PI) fine += 2 * Math.PI;
  d.giroFine = fine;
}
const graffette = GRAFFETTE.map((d, i) => {
  const m = new THREE.Mesh(geoGraffetta, acciaio);
  m.scale.setScalar(0.55);
  m.castShadow = true;
  m.position.set(d.da[0], 0.011 * 0.55 + 0.002, d.da[1]);
  m.rotation.y = d.giro;
  scena.add(m);
  d.attaccata = false; d.m = m; d.i = i;
  return d;
});
// verso la calamita la graffetta gira con la parte lunga verso il polo
function aggiornaQuadro1(t, suoni) {
  const fineMagnete = new THREE.Vector3();
  for (const d of graffette) {
    const k = accelera((t - d.parte) / d.dura);
    const [x0, z0] = d.da, [x1, z1] = d.a;
    d.m.position.x = lerp(x0, x1, k);
    d.m.position.z = lerp(z0, z1, k);
    d.m.rotation.y = lerp(d.giro, d.giroFine, morbido((t - d.parte) / d.dura));
    if (k >= 1 && !d.attaccata) { d.attaccata = true; if (suoni) audio.suona(SUONO.tic, { volume: 0.35 }); }
    if (k < 1) d.attaccata = false;
  }
  // la camera: prima ferma, poi alla fine si avvicina alla calamita
  calamita.scale.setScalar(Math.max(0.001, E.outBack((t - 0.2) / 0.6)));   // «Questa è una calamita» a 0,5 s: entra con rimbalzo
  const v = tratto(t, 5.2, 7);
  camera.position.set(lerp(0.4, 0.15, v), lerp(3.4, 1.55, v), lerp(5.4, 2.3, v));
  camera.lookAt(fineMagnete.set(0, lerp(0.05, 0.12, v), 0));
}

// =====================================================================
// disegni 2D: barre calamita, frecce, lettere N e S
// =====================================================================
// la lettera del polo viene da disegni.js (stessa forma del gioco: N crema sul rosso, S blu scuro sull'azzurro)
function disegnaSegno(x, cx, cy, l, polo) {
  const chiave = polo;
  if (!cacheSegni.has(chiave)) {
    const s = segno(0, 0, 100, polo);
    cacheSegni.set(chiave, {
      d: new Path2D(s.match(/ d="([^"]+)"/)[1]),
      colore: s.match(/stroke="([^"]+)"/)[1],
      spessore: parseFloat(s.match(/stroke-width="([^"]+)"/)[1]),
    });
  }
  const c = cacheSegni.get(chiave);
  x.save();
  x.translate(cx, cy); x.scale(l / 100, l / 100);
  x.strokeStyle = c.colore; x.lineWidth = c.spessore; x.lineCap = 'round'; x.lineJoin = 'round';
  x.stroke(c.d);
  x.restore();
}
function rettTondo(x, x0, y0, w, h, r) {
  x.beginPath();
  x.moveTo(x0 + r, y0); x.lineTo(x0 + w - r, y0); x.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r);
  x.lineTo(x0 + w, y0 + h - r); x.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h);
  x.lineTo(x0 + r, y0 + h); x.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r);
  x.lineTo(x0, y0 + r); x.quadraticCurveTo(x0, y0, x0 + r, y0);
  x.closePath();
}
// barra calamita vista dall'alto: centro (cx, cy), lunga l, alta h, girata di «ang»; «nord» = +1 se il rosso è a destra
function barra(cx, cy, l, h, { ang = 0, nord = 1, alfa = 1, lettere = true } = {}) {
  g.save();
  g.globalAlpha *= alfa;
  g.translate(cx, cy); g.rotate(ang);
  // ombra morbida sotto
  g.save(); g.shadowColor = 'rgba(43,36,32,0.25)'; g.shadowBlur = 14; g.shadowOffsetY = 5;
  rettTondo(g, -l / 2, -h / 2, l, h, h * 0.12); g.fillStyle = '#000'; g.fill(); g.restore();
  for (const lato of [-1, 1]) {
    const rosso = lato === nord;
    g.save();
    rettTondo(g, -l / 2, -h / 2, l, h, h * 0.12); g.clip();
    g.fillStyle = rosso ? COL.rosso : COL.azzurro;
    g.fillRect(lato < 0 ? -l / 2 : 0, -h / 2, l / 2, h);
    g.restore();
  }
  // un po' di volume: luce sopra, ombra sotto
  const lu = g.createLinearGradient(0, -h / 2, 0, h / 2);
  lu.addColorStop(0, 'rgba(255,255,255,0.22)'); lu.addColorStop(0.45, 'rgba(255,255,255,0)'); lu.addColorStop(1, 'rgba(0,0,0,0.16)');
  rettTondo(g, -l / 2, -h / 2, l, h, h * 0.12); g.fillStyle = lu; g.fill();
  g.restore();
  if (lettere) {
    // le lettere stanno dritte anche quando la barra gira
    for (const lato of [-1, 1]) {
      const px = cx + Math.cos(ang) * lato * l * 0.27, py = cy + Math.sin(ang) * lato * l * 0.27;
      g.save(); g.globalAlpha *= alfa;
      disegnaSegno(g, px, py, h * 0.62, lato === nord ? 'rosso' : 'azzurro');
      g.restore();
    }
  }
}
function freccia(x0, y0, x1, y1, { colore = '#6F5A4F', spessore = 5, alfa = 1 } = {}) {
  const a = Math.atan2(y1 - y0, x1 - x0), p = spessore * 3;
  g.save(); g.globalAlpha *= alfa;
  g.strokeStyle = colore; g.fillStyle = colore; g.lineWidth = spessore; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 - Math.cos(a) * p * 0.6, y1 - Math.sin(a) * p * 0.6); g.stroke();
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x1 - Math.cos(a - 0.5) * p, y1 - Math.sin(a - 0.5) * p);
  g.lineTo(x1 - Math.cos(a + 0.5) * p, y1 - Math.sin(a + 0.5) * p);
  g.closePath(); g.fill();
  g.restore();
}
function fondo() { g.fillStyle = FONDO; g.fillRect(0, 0, W, H); }

// =====================================================================
// QUADRO 2 · il magnete: la limatura di ferro (fenomeni.md, animazione 2)
// =====================================================================
const Q2 = (() => {
  const foglio = { x0: X(0.15), y0: Y(0.40), x1: X(0.65), y1: Y(0.90) };
  const bar = { cx: X(0.40), cy: Y(0.65), l: X(0.20), h: Y(0.07) };
  // due «cariche» ai poli: N a destra, S a sinistra
  const pN = { x: bar.cx + bar.l * 0.42, y: bar.cy }, pS = { x: bar.cx - bar.l * 0.42, y: bar.cy };
  const campo = (x, y) => {
    let dx = x - pN.x, dy = y - pN.y, r3 = Math.pow(dx * dx + dy * dy, 1.5) + 1e-6;
    let bx = dx / r3, by = dy / r3;
    dx = x - pS.x; dy = y - pS.y; r3 = Math.pow(dx * dx + dy * dy, 1.5) + 1e-6;
    bx -= dx / r3; by -= dy / r3;
    return [bx, by];
  };
  const dentro = (x, y) => x > foglio.x0 + 6 && x < foglio.x1 - 6 && y > foglio.y0 + 6 && y < foglio.y1 - 6;
  const sullaBarra = (x, y) => Math.abs(x - bar.cx) < bar.l / 2 + 4 && Math.abs(y - bar.cy) < bar.h / 2 + 4;
  // le linee del campo: escono da N ed entrano in S
  const linee = [];
  for (let k = 0; k < 18; k++) {
    const a = -Math.PI * 0.92 + (k / 17) * Math.PI * 1.84;   // tutto intorno a N, tranne dentro la barra
    let x = pN.x + Math.cos(a) * 10, y = pN.y + Math.sin(a) * 10;
    const linea = [[x, y]];
    for (let passo = 0; passo < 900; passo++) {
      const [bx, by] = campo(x, y), m = Math.hypot(bx, by);
      x += (bx / m) * 2; y += (by / m) * 2;
      if (Math.hypot(x - pS.x, y - pS.y) < 9 || !dentro(x, y)) break;
      linea.push([x, y]);
    }
    if (linea.length > 10) linee.push(linea);
  }
  // le linee che partono da S ed escono dal foglio a sinistra (quelle che arrivano a N ci sono già)
  for (let k = 0; k < 18; k++) {
    const a = Math.PI * 0.08 + (k / 17) * Math.PI * 1.84;
    let x = pS.x + Math.cos(a) * 10, y = pS.y + Math.sin(a) * 10, arrivaN = false;
    const linea = [[x, y]];
    for (let passo = 0; passo < 900; passo++) {
      const [bx, by] = campo(x, y), m = Math.hypot(bx, by);
      x -= (bx / m) * 2; y -= (by / m) * 2;
      if (Math.hypot(x - pN.x, y - pN.y) < 9) { arrivaN = true; break; }
      if (!dentro(x, y)) break;
      linea.push([x, y]);
    }
    if (!arrivaN && linea.length > 10) linee.push(linea.reverse());   // il verso resta da N a S
  }
  // 300 trattini: posto finale sulle linee, più fitti vicino ai poli (le linee lì si stringono)
  const r = caso(42), punti = [];
  for (const l of linee) {
    for (let i = 3; i < l.length - 1; i += 9) {
      const [x, y] = l[i];
      if (sullaBarra(x, y)) continue;
      const [bx, by] = campo(x, y);
      punti.push({ x, y, ang: Math.atan2(by, bx) });
    }
  }
  for (let i = punti.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [punti[i], punti[j]] = [punti[j], punti[i]]; }
  const limatura = punti.slice(0, 300).map((p) => ({
    x0: lerp(foglio.x0 + 12, foglio.x1 - 12, r()), y0: lerp(foglio.y0 + 12, foglio.y1 - 12, r()), a0: r() * Math.PI,
    x1: p.x + (r() - 0.5) * 7, y1: p.y + (r() - 0.5) * 7, a1: p.ang, ritardo: r() * 0.8,
  }));
  // 3 archi con le frecce: uno sopra, uno sotto, uno lontano
  const conFrecce = [linee[Math.round(linee.length * 0.25)], linee[Math.round(linee.length * 0.75)], linee[Math.round(linee.length * 0.12)]].filter(Boolean);
  const lunghezza = 0.004 * W;   // metà di 0,008: il trattino va da −metà a +metà
  return function disegna(t) {
    fondo();
    const scossa = t > 2 && t < 2.3 ? Math.sin(((t - 2) / 0.3) * Math.PI) * 2.5 : 0;   // una volta sola, 0,3 s
    g.save(); g.translate(scossa, 0);
    // il foglio di carta, un po' trasparente: la barra si vede sotto
    g.save(); g.shadowColor = 'rgba(43,36,32,0.18)'; g.shadowBlur = 18; g.shadowOffsetY = 6;
    g.fillStyle = 'rgba(250,243,221,0.55)';
    g.fillRect(foglio.x0, foglio.y0, foglio.x1 - foglio.x0, foglio.y1 - foglio.y0);
    g.restore();
    // la limatura
    g.strokeStyle = '#3A3026'; g.lineWidth = 2.2; g.lineCap = 'round';
    g.beginPath();
    for (const f of limatura) {
      const kGira = tratto(t, 2 + f.ritardo * 0.5, 4 + f.ritardo * 0.5);
      const kVa = tratto(t, 2.4 + f.ritardo, 5.2 + f.ritardo);
      const x = lerp(f.x0, f.x1, kVa), y = lerp(f.y0, f.y1, kVa);
      let da = f.a0, a = f.a1;
      while (a - da > Math.PI / 2) a -= Math.PI;   // un trattino non ha verso: gira dalla parte più corta
      while (da - a > Math.PI / 2) a += Math.PI;
      const ang = lerp(da, a, kGira), dx = Math.cos(ang) * lunghezza, dy = Math.sin(ang) * lunghezza;
      g.moveTo(x - dx, y - dy); g.lineTo(x + dx, y + dy);
    }
    g.stroke();
    // EIN-3451: la barra si disegna dopo la limatura, così i trattini non coprono la S e la N
    // (compare in dissolvenza al secondo 1)
    barra(bar.cx, bar.cy, bar.l, bar.h, { nord: 1, alfa: tratto(t, 1, 2) });
    // le frecce che corrono da N a S
    const af = tratto(t, 7.5, 8.0);
    if (af > 0) {
      const corsa = clamp((t - 7.5) / 2.5);   // si muovono fino al secondo 10, poi restano ferme
      for (const l of conFrecce) {
        for (const parte of [0.2, 0.55]) {
          const i = Math.min(l.length - 3, Math.floor((parte + corsa * 0.3) * l.length));
          const [x0, y0] = l[i], [x1, y1] = l[Math.min(l.length - 1, i + 6)];
          freccia(x0, y0, x1, y1, { spessore: 3.5, alfa: af });
        }
      }
    }
    g.restore();
  };
})();

// =====================================================================
// QUADRO 3 · l'esperimento: poli uguali si respingono, diversi si attirano (fenomeni.md, animazione 1)
// =====================================================================
function quadro3(t, suoni) {
  fondo();
  const L = X(0.22), Hh = Y(0.07), y = Y(0.62);
  // barra B: dove sta e come è girata, secondo per secondo
  let bx;
  if (t < 1.5) bx = lerp(0.62, 0.46, morbido(t / 1.5));
  else if (t < 2.5) bx = lerp(0.46, 0.44, morbido(t - 1.5));
  else if (t < 4.0) bx = 0.44;
  else if (t < 5.0) bx = lerp(0.44, 0.62, morbido(t - 4.0));
  else if (t < 7.0) bx = 0.62;
  else if (t < 8.0) bx = lerp(0.62, 0.42, accelera(t - 7.0));
  else bx = 0.42;
  const giro = tratto(t, 5.5, 6.0) * Math.PI;
  // A: N (rosso) a destra. B: all'inizio N a sinistra, verso A; dopo il mezzo giro ha davanti la S
  barra(X(0.20), y, L, Hh, { nord: 1 });
  barra(X(bx), y, L, Hh, { nord: -1, ang: giro });
  // frecce: prima si allontanano (si respingono), poi si avvicinano (si attirano)
  const yF = y - Hh * 1.6, mezzo = (X(0.31) + X(bx - 0.11)) / 2;
  const fuori = tratto(t, 2.5, 2.9) * (1 - tratto(t, 4.2, 4.7));
  if (fuori > 0) { freccia(mezzo - 10, yF, mezzo - 70, yF, { alfa: fuori }); freccia(mezzo + 10, yF, mezzo + 70, yF, { alfa: fuori }); }
  const dentro = tratto(t, 6.6, 7.0) * (1 - tratto(t, 8.2, 8.7));
  if (dentro > 0) { freccia(mezzo - 75, yF, mezzo - 12, yF, { alfa: dentro }); freccia(mezzo + 75, yF, mezzo + 12, yF, { alfa: dentro }); }
  if (suoni && t >= 8.0 && !quadro3.clic) { quadro3.clic = true; audio.suona(SUONO.clic, { volume: 0.5 }); }
  if (t < 8.0) quadro3.clic = false;
}

// =====================================================================
// QUADRO 4 · la Terra e la bussola (fenomeni.md, animazione 3; poi la foto vera della bussola)
// =====================================================================
const TERRE = (() => {
  // macchie di terra in (longitudine, latitudine): forme morbide, non una carta geografica
  const r = caso(9), macchie = [];
  for (let i = 0; i < 16; i++) {
    const lon = (i / 16) * Math.PI * 2 + r() * 0.4, lat = (r() - 0.5) * 2.0, rx = 0.35 + r() * 0.4, ry = 0.25 + r() * 0.35, p = [];
    for (let k = 0; k < 18; k++) { const a = (k / 18) * Math.PI * 2, f = 0.75 + r() * 0.45; p.push([lon + Math.cos(a) * rx * f, clamp(lat + Math.sin(a) * ry * f, -1.45, 1.45)]); }
    macchie.push(p);
  }
  return macchie;
})();
function terra(cx, cy, R, rot) {
  g.save();
  g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fillStyle = '#4F6D7A'; g.fill();
  g.clip();
  g.fillStyle = '#8A9A5B';
  for (const m of TERRE) {
    const c = m.reduce((s, [lo]) => s + lo, 0) / m.length;
    if (Math.cos(c - rot) < -0.1) continue;   // dietro
    g.beginPath();
    m.forEach(([lo, la], i) => {
      const d = lo - rot, vis = Math.cos(d) > 0;
      const x = cx + R * Math.cos(la) * (vis ? Math.sin(d) : Math.sign(Math.sin(d))), yy = cy - R * Math.sin(la);
      i ? g.lineTo(x, yy) : g.moveTo(x, yy);
    });
    g.closePath(); g.fill();
  }
  // luce e ombra: una palla, non un disco
  const lu = g.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
  lu.addColorStop(0, 'rgba(255,255,255,0.22)'); lu.addColorStop(0.6, 'rgba(255,255,255,0)'); lu.addColorStop(1, 'rgba(20,30,40,0.35)');
  g.fillStyle = lu; g.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  g.restore();
}
// linee del campo della Terra: come quelle di una barra, r = L·sin²θ
function archiTerra(cx, cy, R, scala, alfa) {
  if (alfa <= 0) return;
  g.save(); g.globalAlpha *= alfa;
  g.strokeStyle = '#6F5A4F'; g.lineWidth = 3; g.lineCap = 'round';
  for (const L of [294, 220, 160]) {
    for (const lato of [-1, 1]) {
      g.beginPath();
      let primo = true;
      for (let k = 0; k <= 80; k++) {
        const th = 0.02 + (k / 80) * (Math.PI - 0.04), rr = L * scala * Math.sin(th) ** 2;
        if (rr < R) { primo = true; continue; }
        const x = cx + lato * rr * Math.sin(th), yy = cy - rr * Math.cos(th);
        primo ? g.moveTo(x, yy) : g.lineTo(x, yy); primo = false;
      }
      g.stroke();
    }
  }
  g.restore();
}
function bussolaDisegnata(cx, cy, R, ang, alfa) {
  g.save(); g.globalAlpha *= alfa;
  g.save(); g.shadowColor = 'rgba(43,36,32,0.3)'; g.shadowBlur = 16; g.shadowOffsetY = 6;
  g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fillStyle = '#B8955A'; g.fill(); g.restore();
  const ot = g.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
  ot.addColorStop(0, 'rgba(255,240,200,0.45)'); ot.addColorStop(0.5, 'rgba(255,255,255,0)'); ot.addColorStop(1, 'rgba(60,40,10,0.35)');
  g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fillStyle = ot; g.fill();
  g.beginPath(); g.arc(cx, cy, R * 0.84, 0, Math.PI * 2); g.fillStyle = '#FAF3DD'; g.fill();
  tacche(cx, cy, R * 0.84);
  ago(cx, cy, R * 0.72, ang);
  g.restore();
}
function tacche(cx, cy, R) {
  g.strokeStyle = '#6F5A4F';
  for (let k = 0; k < 36; k++) {
    const a = (k / 36) * Math.PI * 2, lunga = k % 9 === 0;
    g.lineWidth = lunga ? 3 : 1.5;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * R * (lunga ? 0.8 : 0.88), cy + Math.sin(a) * R * (lunga ? 0.8 : 0.88));
    g.lineTo(cx + Math.cos(a) * R * 0.96, cy + Math.sin(a) * R * 0.96);
    g.stroke();
  }
}
// l'ago: punta rossa, coda azzurra; «ang» è la direzione della punta
function ago(cx, cy, l, ang) {
  g.save(); g.translate(cx, cy); g.rotate(ang);
  g.shadowColor = 'rgba(43,36,32,0.3)'; g.shadowBlur = 6; g.shadowOffsetY = 3;
  const w = l * 0.13;
  g.beginPath(); g.moveTo(l, 0); g.lineTo(0, -w); g.lineTo(0, w); g.closePath(); g.fillStyle = COL.rosso; g.fill();
  g.beginPath(); g.moveTo(-l, 0); g.lineTo(0, -w); g.lineTo(0, w); g.closePath(); g.fillStyle = COL.azzurro; g.fill();
  g.shadowColor = 'transparent';
  g.beginPath(); g.arc(0, 0, w * 0.55, 0, Math.PI * 2); g.fillStyle = '#B8955A'; g.fill();
  g.restore();
}
// l'ago che gira, oscilla 2 volte sempre meno e si ferma (niente tremolio)
function angoloAgo(t, da, verso, t0, t1) {
  if (t < t0) return da;
  const u = clamp((t - t0) / (t1 - t0));
  const smorza = Math.exp(-3.2 * u) * Math.cos(u * Math.PI * 4) * (1 - u);
  return verso + (da - verso) * smorza;
}
function quadro4(t) {
  fondo();
  const parteFoto = tratto(t, 12, 12.8);
  if (parteFoto < 1) {
    g.save(); g.globalAlpha = 1 - parteFoto;
    const k = tratto(t, 6, 7);
    const cx = lerp(X(0.35), X(0.15), k), cy = lerp(Y(0.60), Y(0.55), k), R = lerp(Y(0.14), Y(0.07), k);
    archiTerra(cx, cy, R, R / Y(0.14), tratto(t, 2, 3));
    terra(cx, cy, R, t * 0.25);
    // la barra trasparente dentro la Terra: azzurro in alto (verso il nord geografico), rosso in basso, senza lettere
    const ab = tratto(t, 4, 4.8) * 0.4;
    if (ab > 0) barra(cx, cy, R * 1.3, R * 0.32, { ang: -Math.PI / 2, nord: -1, alfa: ab / 0.4 * 0.4, lettere: false });
    // la bussola disegnata
    const bc = { x: X(0.50), y: Y(0.65) }, bR = Y(0.13);
    const verso = Math.atan2(Y(0.45) - bc.y, X(0.15) - bc.x);   // la punta va verso il nord della Terra
    bussolaDisegnata(bc.x, bc.y, bR, angoloAgo(t, verso + 1.9, verso, 7.5, 9.5), tratto(t, 6, 7));
    g.restore();
  }
  if (parteFoto > 0) fotoBussola(t, parteFoto);
}
// la foto vera della bussola (Askania, PD): il quadrante ha lettere e marchio, quindi si copre con un quadrante liscio
function fotoBussola(t, alfa) {
  const im = IMG.bussola;
  if (!im.complete || !im.naturalWidth) return;
  const h = Y(0.60), w = h * (im.naturalWidth / im.naturalHeight);
  const cx = X(0.38), cy = Y(0.64), x0 = cx - w / 2, y0 = cy - h / 2;
  const sc = h / im.naturalHeight;
  g.save(); g.globalAlpha *= alfa;
  g.save(); g.shadowColor = 'rgba(43,36,32,0.25)'; g.shadowBlur = 20; g.shadowOffsetY = 8;
  rettTondo(g, x0, y0, w, h, 14); g.clip(); g.drawImage(im, x0, y0, w, h); g.restore();
  // il quadrante: centro e raggio misurati sulla foto (1280 × 960)
  const qx = x0 + 668 * sc, qy = y0 + 478 * sc, qR = 352 * sc;
  // sulla ghiera nera ci sono numeri incisi: la ghiera si sfoca
  g.save();
  g.beginPath(); g.arc(qx, qy, 455 * sc, 0, Math.PI * 2); g.arc(qx, qy, qR, 0, Math.PI * 2, true); g.clip();
  rettTondo(g, x0, y0, w, h, 14); g.clip();
  g.filter = "blur(4px)"; g.drawImage(im, x0, y0, w, h); g.filter = 'none';
  g.restore();
  g.beginPath(); g.arc(qx, qy, qR, 0, Math.PI * 2); g.fillStyle = '#EFE4C8'; g.fill();
  tacche(qx, qy, qR);
  ago(qx, qy, qR * 0.72, angoloAgo(t, -Math.PI / 2 + 1.6, -Math.PI / 2, 13.2, 15.4));
  // il vetro sopra: un riflesso morbido
  const ve = g.createLinearGradient(qx - qR, qy - qR, qx + qR * 0.3, qy + qR * 0.3);
  ve.addColorStop(0, 'rgba(255,255,255,0.35)'); ve.addColorStop(0.35, 'rgba(255,255,255,0.05)'); ve.addColorStop(1, 'rgba(255,255,255,0)');
  g.beginPath(); g.arc(qx, qy, qR, 0, Math.PI * 2); g.fillStyle = ve; g.fill();
  g.restore();
}

// =====================================================================
// QUADRO 5 · le invenzioni che muovono: l'altoparlante e il motore
// =====================================================================
function divisione() {
  g.strokeStyle = 'rgba(111,90,79,0.35)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(X(0.5), Y(0.40)); g.lineTo(X(0.5), Y(0.92)); g.stroke();
}
function cornice(im, cx, cy, h, sx = 0, sy = 0, sw = im.naturalWidth, sh = im.naturalHeight) {
  const w = h * (sw / sh), x0 = cx - w / 2, y0 = cy - h / 2;
  g.save(); g.shadowColor = 'rgba(43,36,32,0.25)'; g.shadowBlur = 20; g.shadowOffsetY = 8;
  rettTondo(g, x0, y0, w, h, 14); g.fillStyle = '#FFF'; g.fill(); g.restore();
  g.save(); rettTondo(g, x0, y0, w, h, 14); g.clip(); g.drawImage(im, sx, sy, sw, sh, x0, y0, w, h); g.restore();
  return { x0, y0, w, h, s: h / sh, sx, sy };
}
function quadro5(t, suoni) {
  fondo();
  divisione();
  // a sinistra l'altoparlante: il cono spinge e tira (piccolo e morbido), più forte quando suona la nota
  const al = IMG.altoparlante;
  if (al.complete && al.naturalWidth) {
    const nota = 9.0, forte = tratto(t, nota, nota + 0.15) * (1 - tratto(t, nota + 2.2, nota + 3.2));
    const piano = tratto(t, 1.5, 2.5);
    const vibra = Math.sin(t * Math.PI * 2 * 5) * (0.004 * piano + 0.012 * forte);
    // EIN-3451: la foto e la cornice stanno ferme; trema solo il cono (l'ovale grigio dentro il cestello).
    // Il cono nella foto (906 × 796): centro (455, 470), largo 250, alto 150 (mezze misure)
    const c = cornice(al, X(0.26), Y(0.65), Y(0.50));
    const cx = c.x0 + 455 * c.s, cy = c.y0 + 470 * c.s;
    g.save();
    g.beginPath(); g.ellipse(cx, cy, 250 * c.s, 150 * c.s, 0, 0, Math.PI * 2); g.clip();
    g.translate(cx, cy); g.scale(1 + vibra, 1 + vibra); g.translate(-cx, -cy);
    g.drawImage(al, 0, 0, al.naturalWidth, al.naturalHeight, c.x0, c.y0, c.w, c.h);
    g.restore();
    // l'etichetta con le scritte sul cestello: coperta con il nero del cestello
    g.fillStyle = '#141414';
    g.beginPath(); g.ellipse(c.x0 + 728 * c.s, c.y0 + 345 * c.s, 22 * c.s, 42 * c.s, 0.15, 0, Math.PI * 2); g.fill();
    // le onde del suono partono dal cono e vanno verso il basso (il davanti dell'altoparlante)
    if (forte > 0) {
      for (let k = 0; k < 3; k++) {
        const fase = ((t - nota) * 0.9 + k / 3) % 1;
        g.save(); g.globalAlpha = forte * (1 - fase) * 0.8;
        // un bordo scuro e un centro chiaro: si vedono sul nero del cestello e sul fondo crema
        g.lineCap = 'round';
        g.beginPath(); g.ellipse(cx, cy, (110 + fase * 330) * c.s, (60 + fase * 300) * c.s, 0, Math.PI * 0.2, Math.PI * 0.8);
        g.strokeStyle = '#6F5A4F'; g.lineWidth = 6; g.stroke();
        g.strokeStyle = '#FFF6E0'; g.lineWidth = 2.5; g.stroke();
        g.restore();
      }
    }
    if (suoni && t >= nota && !quadro5.nota) { quadro5.nota = true; audio.suona(SUONO.nota, { volume: 0.35 }); }
    if (t < nota) quadro5.nota = false;
  }
  // a destra il motore del 1885: l'anello gira, e con lui le pale del ventilatore sull'asse
  const mo = IMG.motore;
  if (mo.complete && mo.naturalWidth) {
    const c = cornice(mo, X(0.74), Y(0.65), Y(0.50), 0, 0, 1150, 1152);   // tagliata a destra: via il cartellino col numero
    // la scritta fusa nel ferro: sfocata
    g.save(); rettTondo(g, c.x0 + 370 * c.s, c.y0 + 720 * c.s, 290 * c.s, 70 * c.s, 8); g.clip();
    g.filter = 'blur(5px)'; g.drawImage(mo, 0, 0, 1150, 1152, c.x0, c.y0, c.w, c.h); g.filter = 'none'; g.restore();
    const giri = Math.max(0, t - 2) * lerp(0, 1, tratto(t, 2, 6)) * 1.1 + Math.max(0, t - 6) * 0.0;
    const ang = giri * Math.PI * 2 * 0.55;
    const ax = c.x0 + 625 * c.s, ay = c.y0 + 362 * c.s, R = 318 * c.s;
    g.save();
    g.beginPath(); g.arc(ax, ay, R, 0, Math.PI * 2); g.clip();
    g.translate(ax, ay); g.rotate(ang); g.translate(-ax, -ay);
    g.drawImage(mo, 0, 0, 1150, 1152, c.x0, c.y0, c.w, c.h);
    g.restore();
    // il ventilatore: 3 pale d'acciaio sull'asse, un po' trasparenti quando girano veloci
    const v = tratto(t, 2, 6);
    g.save(); g.translate(ax, ay); g.rotate(ang * 1.0);
    for (let k = 0; k < 3; k++) {
      g.save(); g.rotate((k / 3) * Math.PI * 2);
      g.globalAlpha = lerp(0.95, 0.85, v);   // EIN-3451: prima 0,55, e sotto si vedeva la foto
      const pala = g.createLinearGradient(0, -R * 0.2, 0, R * 0.2);
      pala.addColorStop(0, '#C9CCCF'); pala.addColorStop(0.5, '#9A9A9A'); pala.addColorStop(1, '#6E7072');
      g.beginPath(); g.moveTo(R * 0.1, -R * 0.06);
      g.bezierCurveTo(R * 0.45, -R * 0.32, R * 0.95, -R * 0.28, R * 1.0, -R * 0.02);
      g.bezierCurveTo(R * 0.9, R * 0.16, R * 0.45, R * 0.14, R * 0.1, R * 0.06);
      g.closePath(); g.fillStyle = pala; g.fill();
      g.restore();
    }
    g.globalAlpha = 1;
    const mozzo = g.createRadialGradient(-R * 0.03, -R * 0.03, 1, 0, 0, R * 0.13);
    mozzo.addColorStop(0, '#E8E8E8'); mozzo.addColorStop(1, '#707070');
    g.beginPath(); g.arc(0, 0, R * 0.12, 0, Math.PI * 2); g.fillStyle = mozzo; g.fill();
    g.restore();
  }
}

// =====================================================================
// QUADRO 6 · le invenzioni che ricordano: il disco rigido e la carta con la striscia nera
// =====================================================================
function quadro6(t) {
  fondo();
  divisione();
  const di = IMG.disco;
  if (di.complete && di.naturalWidth) {
    const c = cornice(di, X(0.26), Y(0.65), Y(0.46));
    // nella foto il piatto è stato tolto: lo rimetto io, un disco lucido che gira sul motorino
    const px = c.x0 + 643 * c.s, py = c.y0 + 358 * c.s, R = 288 * c.s, ang = Math.max(0, t - 1) * lerp(0, 1, tratto(t, 1, 4)) * 9;
    g.save();
    g.beginPath(); g.arc(px, py, R, 0, Math.PI * 2);
    g.shadowColor = 'rgba(0,0,0,0.4)'; g.shadowBlur = 10;
    g.fillStyle = '#B9BEC4'; g.fill();
    g.shadowColor = 'transparent';
    g.clip();
    if (g.createConicGradient) {
      const lu = g.createConicGradient(ang * 0.15, px, py);   // il riflesso si muove piano, come su un disco vero
      for (const [k, a] of [[0, 0.0], [0.08, 0.35], [0.18, 0.0], [0.5, 0.0], [0.58, 0.3], [0.68, 0.0], [1, 0.0]]) lu.addColorStop(k, `rgba(255,255,255,${a})`);
      g.fillStyle = lu; g.fillRect(px - R, py - R, 2 * R, 2 * R);
    }
    const an = g.createRadialGradient(px, py, R * 0.3, px, py, R);
    an.addColorStop(0, 'rgba(90,95,100,0.25)'); an.addColorStop(0.35, 'rgba(255,255,255,0)'); an.addColorStop(1, 'rgba(60,65,70,0.25)');
    g.fillStyle = an; g.fillRect(px - R, py - R, 2 * R, 2 * R);
    // il mozzo con le viti: è lui che si vede girare
    g.translate(px, py); g.rotate(ang);
    g.beginPath(); g.arc(0, 0, R * 0.3, 0, Math.PI * 2); g.fillStyle = '#8D9298'; g.fill();
    g.beginPath(); g.arc(0, 0, R * 0.12, 0, Math.PI * 2); g.fillStyle = '#C8CCD0'; g.fill();
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      g.beginPath(); g.arc(Math.cos(a) * R * 0.21, Math.sin(a) * R * 0.21, R * 0.025, 0, Math.PI * 2); g.fillStyle = '#3B3F44'; g.fill();
    }
    g.restore();
    // il braccio della testina sta sopra il piatto: lo ridisegno dalla foto
    const braccio = [[235, 225], [405, 300], [470, 360], [580, 425], [568, 447], [470, 410], [360, 380], [300, 350], [230, 345]];
    g.save();
    g.beginPath(); braccio.forEach(([x, y], i) => (i ? g.lineTo(c.x0 + x * c.s, c.y0 + y * c.s) : g.moveTo(c.x0 + x * c.s, c.y0 + y * c.s))); g.closePath(); g.clip();
    g.drawImage(di, c.x0, c.y0, c.w, c.h);
    g.restore();
  }
  // a destra: la carta senza marchi scorre nel lettore
  const lx = X(0.74), ly = Y(0.76), lw = 360, lh = 92;
  // la carta: scende con la striscia nera nella fessura, scorre, poi risale e la striscia torna a vedersi
  const cw = 240, ch = 150, fessura = ly - lh / 2 + 10;
  const su = ly - lh / 2 - ch / 2 - 30, giu = fessura - ch * 0.1;
  const cx = lerp(lx - 120, lx + 120, tratto(t, 2.6, 5.2));
  const cy = lerp(su, giu, tratto(t, 2.0, 2.6) - tratto(t, 5.2, 5.8));
  g.save(); g.beginPath(); g.rect(X(0.5) + 10, 0, W, fessura + 4); g.clip();   // sotto la fessura la carta è dentro il lettore
  g.save(); g.shadowColor = 'rgba(43,36,32,0.25)'; g.shadowBlur = 14; g.shadowOffsetY = 5;
  rettTondo(g, cx - cw / 2, cy - ch / 2, cw, ch, 12); g.fillStyle = '#E6E0D4'; g.fill(); g.restore();
  const lu = g.createLinearGradient(cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2);
  lu.addColorStop(0, 'rgba(255,255,255,0.45)'); lu.addColorStop(1, 'rgba(0,0,0,0.06)');
  rettTondo(g, cx - cw / 2, cy - ch / 2, cw, ch, 12); g.fillStyle = lu; g.fill();
  g.fillStyle = '#1B1B1B'; g.fillRect(cx - cw / 2, cy + ch * 0.18, cw, ch * 0.2);   // la striscia nera
  g.restore();
  // il lettore
  g.save(); g.shadowColor = 'rgba(43,36,32,0.3)'; g.shadowBlur = 16; g.shadowOffsetY = 6;
  rettTondo(g, lx - lw / 2, ly - lh / 2, lw, lh, 16); g.fillStyle = '#3A3A3A'; g.fill(); g.restore();
  const lr = g.createLinearGradient(0, ly - lh / 2, 0, ly + lh / 2);
  lr.addColorStop(0, 'rgba(255,255,255,0.18)'); lr.addColorStop(1, 'rgba(0,0,0,0.2)');
  rettTondo(g, lx - lw / 2, ly - lh / 2, lw, lh, 16); g.fillStyle = lr; g.fill();
  g.fillStyle = '#151515'; g.fillRect(lx - lw / 2 + 10, ly - lh / 2 + 10, lw - 20, 8);   // la fessura
  const luce = tratto(t, 5.6, 6.0);
  g.beginPath(); g.arc(lx + lw / 2 - 30, ly + 18, 9, 0, Math.PI * 2);
  g.fillStyle = luce > 0 ? `rgba(157,176,138,${0.35 + 0.65 * luce})` : '#55524E'; g.fill();
  // la lente: dentro la striscia nera ci sono calamite piccolissime
  const le = tratto(t, 8, 9);
  if (le > 0) {
    const mx = lx + 120, my = su + ch * 0.28, mr = 72;   // sopra la striscia della carta, ferma
    g.save(); g.globalAlpha = le;
    g.save(); g.shadowColor = 'rgba(43,36,32,0.3)'; g.shadowBlur = 14;
    g.beginPath(); g.arc(mx, my, mr + 8, 0, Math.PI * 2); g.fillStyle = '#6F5A4F'; g.fill(); g.restore();
    g.beginPath(); g.arc(mx, my, mr, 0, Math.PI * 2); g.fillStyle = '#1B1B1B'; g.fill();
    g.save(); g.beginPath(); g.arc(mx, my, mr, 0, Math.PI * 2); g.clip();
    const scorri = Math.max(0, t - 9) * 6;
    for (let i = -6; i < 7; i++) {
      for (let j = -1; j <= 1; j++) {
        const x = mx + i * 26 - (scorri % 26), y = my + j * 34, verso = ((i + j + 100) % 2 === 0) ? 1 : -1;
        g.fillStyle = verso > 0 ? COL.rosso : COL.azzurro; g.fillRect(x - 11, y - 7, 11, 14);
        g.fillStyle = verso > 0 ? COL.azzurro : COL.rosso; g.fillRect(x, y - 7, 11, 14);
      }
    }
    g.restore();
    const ve = g.createLinearGradient(mx - mr, my - mr, mx + mr, my + mr);
    ve.addColorStop(0, 'rgba(255,255,255,0.35)'); ve.addColorStop(0.5, 'rgba(255,255,255,0)');
    g.beginPath(); g.arc(mx, my, mr, 0, Math.PI * 2); g.fillStyle = ve; g.fill();
    // il manico della lente scende verso la striscia
    g.strokeStyle = '#6F5A4F'; g.lineWidth = 12; g.lineCap = 'round';
    g.beginPath(); g.moveTo(mx + mr * 0.7, my + mr * 0.7); g.lineTo(mx + mr * 1.25, my + mr * 1.15); g.stroke();
    g.restore();
  }
}

// =====================================================================
// aiuti per le foto vere: la camera si muove piano sulla foto (zoom e scorrimento lenti)
// =====================================================================
// «src» è il pezzo della foto da usare [x, y, w, h]; zoom 1 = tutto il pezzo; fx, fy = verso dove va lo zoom (0-1)
function fotoViva(im, cx, cy, h, src, { zoom = 1, fx = 0.5, fy = 0.5, alfa = 1, ombra = true } = {}) {
  const [sx, sy, sw, sh] = src || [0, 0, im.naturalWidth, im.naturalHeight];
  const w = h * (sw / sh), x0 = cx - w / 2, y0 = cy - h / 2;
  const vw = sw / zoom, vh = sh / zoom, vx = sx + (sw - vw) * fx, vy = sy + (sh - vh) * fy, s = w / vw;
  const f = { x0, y0, w, h, s, vx, vy, vw, vh, im, alfa, p: (x, y) => [x0 + (x - vx) * s, y0 + (y - vy) * s] };
  if (alfa <= 0) return f;
  g.save(); g.globalAlpha *= alfa;
  if (ombra) { g.save(); g.shadowColor = 'rgba(43,36,32,0.25)'; g.shadowBlur = 20; g.shadowOffsetY = 8; rettTondo(g, x0, y0, w, h, 14); g.fillStyle = '#FFF'; g.fill(); g.restore(); }
  rettTondo(g, x0, y0, w, h, 14); g.clip();
  g.drawImage(im, vx, vy, vw, vh, x0, y0, w, h);
  g.restore();
  return f;
}
// sfoca un pezzo della foto (marchi e scritte): [x, y, w, h] in pixel della foto
function sfoca(f, [x, y, w, h], raggio = 6) {
  if (f.alfa <= 0) return;
  const [a, b] = f.p(x, y);
  g.save(); g.globalAlpha *= f.alfa;
  rettTondo(g, f.x0, f.y0, f.w, f.h, 14); g.clip();
  g.beginPath(); g.rect(a, b, w * f.s, h * f.s); g.clip();
  g.filter = `blur(${raggio}px)`;
  // si sfoca solo il pezzo (con un bordo di 3 raggi), non tutta la foto: prima erano 3-5 foto intere sfocate a ogni fotogramma
  const m = (3 * raggio * Math.max(1, palco.s)) / f.s + 2;
  const sx = Math.max(f.vx, x - m), sy = Math.max(f.vy, y - m);
  const sw = Math.min(f.vx + f.vw, x + w + m) - sx, sh = Math.min(f.vy + f.vh, y + h + m) - sy;
  if (sw > 0 && sh > 0) { const [dx, dy] = f.p(sx, sy); g.drawImage(f.im, sx, sy, sw, sh, dx, dy, sw * f.s, sh * f.s); }
  g.filter = 'none';
  g.restore();
}
// lo spazio di Einstein (x 0,70-1, y 0-0,35) resta vuoto anche quando la camera si avvicina
function fuoriDaEinstein() {
  g.beginPath(); g.rect(0, 0, W, H); g.rect(X(0.70), 0, X(0.30), Y(0.35));
  g.clip('evenodd');
}
function alone(x, y, r, colore, alfa) {
  if (alfa <= 0) return;
  const a = g.createRadialGradient(x, y, 0, x, y, r);
  a.addColorStop(0, colore); a.addColorStop(1, 'rgba(255,255,255,0)');
  g.save(); g.globalAlpha *= alfa; g.fillStyle = a; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore();
}
// il vapore freddo: sbuffi bianchi che salgono piano e svaniscono
function vapore(x, y, t, forza, largo = 1) {
  if (forza <= 0) return;
  for (let i = 0; i < 6; i++) {
    const p = (t * 0.32 + i / 6) % 1;
    const px = x + Math.sin(p * 5 + i * 2.1) * 10 * largo, py = y - p * 70, r = (10 + p * 22) * largo;
    alone(px, py, r, 'rgba(255,255,255,0.85)', (1 - p) * Math.min(1, p * 4) * 0.8 * forza);
  }
}

// =====================================================================
// QUADRO 8 · le invenzioni più grandi: la diga, la turbina, la lampadina (fenomeni.md, animazione 5) e la risonanza
// =====================================================================
const RAME = '#B87333', RAME_CHIARO = '#E8B07A', LUCE = '#FFF6D8', FRECCE = '#6F5A4F';
// animazione 5 nella metà di sinistra: la barra entra ed esce dalla bobina e la lampadina si accende
function animazione5(t, alfa, suoni) {
  if (alfa <= 0) return;
  g.save(); g.globalAlpha *= alfa;
  const bob = { x: X(0.30), y: Y(0.73), l: X(0.15), r: Y(0.075) };
  const lamp = { x: X(0.30), y: Y(0.47), r: Y(0.05) };
  const fuori = X(0.10), dentro = bob.x;
  let bx;
  if (t < 1.5) bx = fuori;
  else if (t < 3.0) bx = lerp(fuori, dentro, morbido((t - 1.5) / 1.5));
  else if (t < 4.5) bx = dentro;
  else if (t < 6.0) bx = lerp(dentro, fuori, morbido((t - 4.5) / 1.5));
  else if (t < 10.5) bx = lerp(fuori, dentro, (1 - Math.cos(((t - 6) / 1.5) * Math.PI * 2)) / 2);
  else bx = fuori;
  const luce = clamp(tratto(t, 1.5, 1.9) - tratto(t, 3.0, 3.5) + tratto(t, 4.5, 4.9) - tratto(t, 10.5, 11.0));
  if (suoni && t >= 1.5 && !animazione5.suono) { animazione5.suono = true; audio.suona(SUONO.vetro, { volume: 0.3 }); }
  if (t < 1.5) animazione5.suono = false;
  // i fili: dalle due punte della bobina alla lampadina
  const fili = [
    [[bob.x - bob.l / 2, bob.y - bob.r], [bob.x - bob.l / 2, lamp.y + Y(0.10)], [lamp.x - 10, lamp.y + Y(0.10)], [lamp.x - 10, lamp.y + lamp.r]],
    [[bob.x + bob.l / 2, bob.y - bob.r], [bob.x + bob.l / 2, lamp.y + Y(0.10)], [lamp.x + 10, lamp.y + Y(0.10)], [lamp.x + 10, lamp.y + lamp.r]],
  ];
  g.strokeStyle = RAME; g.lineWidth = 4; g.lineJoin = 'round'; g.lineCap = 'round';
  for (const f of fili) { g.beginPath(); f.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
  // la corrente: puntini di luce che corrono lungo i fili
  const pun = tratto(t, 9.0, 9.4) * (1 - tratto(t, 10.5, 11.0));
  if (pun > 0) {
    for (const f of fili) {
      const tratti = []; let tot = 0;
      for (let i = 1; i < f.length; i++) { const d = Math.hypot(f[i][0] - f[i - 1][0], f[i][1] - f[i - 1][1]); tratti.push(d); tot += d; }
      for (let k = 0; k < 5; k++) {
        let d = (((t - 9) * 90 + (k / 5) * tot) % tot), i = 0;
        while (d > tratti[i]) { d -= tratti[i]; i++; }
        const u = d / tratti[i], x = lerp(f[i][0], f[i + 1][0], u), y = lerp(f[i][1], f[i + 1][1], u);
        alone(x, y, 14, 'rgba(255,214,107,1)', pun);
        g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2); g.fillStyle = `rgba(255,214,107,${pun})`; g.fill();
      }
    }
  }
  // la lampadina: vetro, filamento, attacco
  alone(lamp.x, lamp.y, lamp.r * 3.2, 'rgba(255,214,107,0.9)', luce * 0.8);
  g.fillStyle = '#8D8A82'; rettTondo(g, lamp.x - lamp.r * 0.5, lamp.y + lamp.r * 0.7, lamp.r, lamp.r * 0.7, 4); g.fill();
  g.beginPath(); g.arc(lamp.x, lamp.y, lamp.r, 0, Math.PI * 2);
  g.fillStyle = luce > 0 ? `rgb(${Math.round(lerp(232, 255, luce))},${Math.round(lerp(226, 214, luce))},${Math.round(lerp(208, 107, luce))})` : '#E8E2D0'; g.fill();
  g.strokeStyle = 'rgba(111,90,79,0.5)'; g.lineWidth = 2; g.stroke();
  g.strokeStyle = luce > 0.3 ? '#FFF4C8' : '#8D8A82'; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(lamp.x - 10, lamp.y + lamp.r * 0.8); g.lineTo(lamp.x - 8, lamp.y); g.lineTo(lamp.x - 3, lamp.y - 6); g.lineTo(lamp.x + 3, lamp.y); g.lineTo(lamp.x + 8, lamp.y - 6); g.lineTo(lamp.x + 10, lamp.y + lamp.r * 0.8); g.stroke();
  const ri = g.createRadialGradient(lamp.x - lamp.r * 0.35, lamp.y - lamp.r * 0.4, 1, lamp.x, lamp.y, lamp.r);
  ri.addColorStop(0, 'rgba(255,255,255,0.7)'); ri.addColorStop(0.4, 'rgba(255,255,255,0)');
  g.beginPath(); g.arc(lamp.x, lamp.y, lamp.r, 0, Math.PI * 2); g.fillStyle = ri; g.fill();
  // la bobina: prima le mezze spire di dietro, poi la barra, poi le mezze spire davanti
  const spire = 11, passo = bob.l / (spire - 1);
  g.lineWidth = 7; g.strokeStyle = '#8A5526';
  for (let k = 0; k < spire; k++) { const x = bob.x - bob.l / 2 + k * passo; g.beginPath(); g.ellipse(x, bob.y, bob.r * 0.28, bob.r, 0, Math.PI / 2, (3 * Math.PI) / 2); g.stroke(); }
  barra(bx, bob.y, X(0.13), Y(0.065), { nord: 1 });
  g.strokeStyle = RAME;
  for (let k = 0; k < spire; k++) { const x = bob.x - bob.l / 2 + k * passo; g.beginPath(); g.ellipse(x, bob.y, bob.r * 0.28, bob.r, 0, -Math.PI / 2, Math.PI / 2); g.stroke(); }
  g.restore();
}
// la risonanza (Hitachi, CC BY-SA 3.0): pezzo della foto senza il cartellone e senza le persone dietro
const RIS = [120, 160, 890, 740];
// il lettino con l'apparecchio per la testa, in pixel della foto (1280 × 960)
const LETTINO = [[468, 452], [560, 392], [600, 372], [690, 392], [700, 425], [1250, 585], [1248, 700], [1205, 712], [560, 520], [478, 498]];
function risonanza(t, cx, cy, h, alfa) {
  const im = IMG.risonanza;
  if (!im.complete || !im.naturalWidth) return;
  const f = fotoViva(im, cx, cy, h, RIS, { zoom: lerp(1, 1.12, tratto(t, 10, 19)), fx: 0.35, fy: 0.45, alfa });
  // il lettino entra nel tunnel, vuoto (11-16 s)
  const k = tratto(t, 11, 16), dx = -0.983 * 70 * k, dy = -0.183 * 70 * k;
  if (k > 0 && alfa > 0) {
    g.save(); g.globalAlpha *= alfa;
    rettTondo(g, f.x0, f.y0, f.w, f.h, 14); g.clip();
    // dove il lettino non c'è più: il bianco del tavolo dell'esposizione
    g.save();
    g.beginPath(); LETTINO.forEach(([x, y], i) => { const [a, b] = f.p(x, y); i ? g.lineTo(a, b) : g.moveTo(a, b); }); g.closePath(); g.clip();
    const [ta, tb] = f.p(900, 560), [tc, td] = f.p(900, 760);
    const bi = g.createLinearGradient(ta, tb, tc, td); bi.addColorStop(0, '#D9D9D6'); bi.addColorStop(1, '#C4C4C0');
    g.fillStyle = bi; g.fillRect(f.x0, f.y0, f.w, f.h);
    g.restore();
    // il lettino spostato; la parte che passa oltre la bocca del tunnel non si vede (è dentro)
    g.save();
    g.beginPath(); LETTINO.forEach(([x, y], i) => { const [a, b] = f.p(x + dx, y + dy); i ? g.lineTo(a, b) : g.moveTo(a, b); }); g.closePath(); g.clip();
    const [m0, m1] = f.p(470, 300), [m2, m3] = f.p(520, 560);   // la bocca del tunnel: a sinistra di questa riga il lettino è dentro
    g.beginPath(); g.moveTo(m0, m1); g.lineTo(m2, m3); g.lineTo(f.x0 + f.w, f.y0 + f.h); g.lineTo(f.x0 + f.w, f.y0); g.closePath(); g.clip();
    g.drawImage(im, f.vx, f.vy, f.vw, f.vh, f.x0 + dx * f.s, f.y0 + dy * f.s, f.w, f.h);
    g.restore();
    g.restore();
  }
  // lo schermo e le scritte della marca sulla macchina: sfocati
  sfoca(f, [520, 190, 80, 100], 7);
  sfoca(f, [405, 440, 65, 60], 6);
  sfoca(f, [720, 160, 290, 190], 8);   // i fogli sul tavolo dietro
  // intorno all'anello girano piano le linee del campo (15-20 s)
  const cl = tratto(t, 15, 16) * alfa;
  if (cl > 0) {
    const [ox, oy] = f.p(535, 395);
    g.save(); rettTondo(g, f.x0, f.y0, f.w, f.h, 14); g.clip();
    g.globalAlpha = cl * 0.6; g.strokeStyle = FRECCE; g.lineWidth = 2.5; g.lineCap = 'round';
    g.setLineDash([18, 16]); g.lineDashOffset = -t * 30;
    for (const r of [1.0, 1.25]) { g.beginPath(); g.ellipse(ox, oy, 150 * f.s * r, 185 * f.s * r, -0.1, 0, Math.PI * 2); g.stroke(); }
    g.setLineDash([]);
    g.restore();
  }
}
function quadro8(t, suoni) {
  fondo();
  divisione();
  const cx = X(0.26), cy = Y(0.66), h = Y(0.46);
  // a sinistra: la diga (0-4,5 s), la turbina della centrale (4-8,8 s), poi la bobina e la lampadina
  const aDiga = 1 - tratto(t, 4.0, 4.8), aTurb = tratto(t, 4.0, 4.8) * (1 - tratto(t, 8.0, 8.8));
  if (aDiga > 0 && IMG.diga.complete && IMG.diga.naturalWidth) fotoViva(IMG.diga, cx, cy, h, [0, 0, 1280, 960], { zoom: lerp(1, 1.25, tratto(t, 0, 5)), fx: 0.55, fy: 0.95, alfa: aDiga });
  if (aTurb > 0 && IMG.turbina.complete && IMG.turbina.naturalWidth) {
    const f = fotoViva(IMG.turbina, cx, cy, h, [120, 150, 1060, 700], { zoom: lerp(1, 1.15, tratto(t, 4, 9)), fx: 0.8, fy: 0.7, alfa: aTurb });
    sfoca(f, [366, 262, 74, 48], 4);    // il marchio sul generatore
    sfoca(f, [0, 185, 40, 40], 5);      // il cartello in alto a sinistra
  }
  animazione5(t - 8, tratto(t, 8.0, 8.8), suoni);
  // a destra: la risonanza, il lettino entra vuoto
  risonanza(t, X(0.74), Y(0.66), Y(0.46), tratto(t, 0.3, 1.3));
}

// =====================================================================
// QUADRO 9 · il Maglev: il treno con le ruote e il Maglev con la fessura di luce
// =====================================================================
// il bordo sotto il treno L0 nella foto (1280 × 720): lì si accende la fessura di luce
const FESSURA_L0 = [[300, 238], [440, 274], [560, 324], [700, 378], [840, 426], [980, 468], [1110, 506], [1232, 556]];
function quadro9(t) {
  fondo();
  divisione();
  // a sinistra le ruote che toccano il binario (foto PD); i due numeri cerchiati sul fianco sono sfocati
  const ru = IMG.ruote;
  if (ru.complete && ru.naturalWidth) {
    const scuro = 1 - 0.25 * tratto(t, 6.5, 8);
    const f = fotoViva(ru, X(0.26), Y(0.66), Y(0.46), [0, 0, 640, 480], { zoom: lerp(1, 1.1, tratto(t, 0, 8)), fx: 0.45, fy: 0.75 });
    sfoca(f, [188, 121, 26, 26], 6);
    sfoca(f, [443, 119, 26, 26], 6);
    // dove le ruote toccano il binario: un piccolo alone che pulsa piano (2-6 s)
    const tocca = tratto(t, 2, 2.6) * (1 - tratto(t, 6, 6.6));
    for (const [x, y] of [[152, 333], [505, 333]]) {
      const [a, b] = f.p(x, y);
      alone(a, b, 34 * (1 + 0.15 * Math.sin(t * 3)), 'rgba(255,214,107,0.9)', tocca * 0.8);
    }
    if (scuro < 1) { g.save(); rettTondo(g, f.x0, f.y0, f.w, f.h, 14); g.fillStyle = `rgba(244,238,223,${1 - scuro})`; g.fill(); g.restore(); }
  }
  // a destra il Maglev L0 nella guida a U (CC BY-SA 3.0); sotto il treno si accende la fessura di luce
  const ml = IMG.maglev;
  if (ml.complete && ml.naturalWidth) {
    const f = fotoViva(ml, X(0.745), Y(0.68), Y(0.42), [250, 120, 1030, 560], { zoom: lerp(1, 1.18, tratto(t, 7, 16)), fx: 0.85, fy: 0.75, alfa: tratto(t, 0.3, 1.3) });
    sfoca(f, [600, 450, 60, 30], 4); sfoca(f, [1195, 610, 85, 40], 4); sfoca(f, [1030, 690, 70, 30], 4);   // targhette sul binario
    const fe = tratto(t, 7, 9);
    if (fe > 0) {
      g.save(); rettTondo(g, f.x0, f.y0, f.w, f.h, 14); g.clip();
      g.lineCap = 'round'; g.lineJoin = 'round';
      for (const [l, a] of [[12, 0.25], [6, 0.5], [2.5, 1]]) {
        g.strokeStyle = `rgba(255,246,216,${a * fe})`; g.lineWidth = l;
        g.beginPath(); FESSURA_L0.forEach(([x, y], i) => { const [a2, b2] = f.p(x, y); i ? g.lineTo(a2, b2) : g.moveTo(a2, b2); }); g.stroke();
      }
      g.restore();
    }
  }
}

// =====================================================================
// QUADRI 10, 11, 12 · il Maglev in sezione (animazioni-maglev.md)
// =====================================================================
const TRENO = '#F2F2EE', FINESTRINO = '#3C3F44', CEMENTO = '#B8B2A6', CEMENTO_OMBRA = '#8E887D', METALLO = '#9A9A9A';
// il treno visto di lato, con il muso lungo a destra (copia la forma del L0)
function trenoLato(x0, x1, y0, y1, alfa) {
  const h = y1 - y0, muso = x0 + (x1 - x0) * 0.68;
  const forma = () => {
    g.beginPath();
    g.moveTo(x0 + h * 0.25, y0);
    g.lineTo(muso, y0);
    g.bezierCurveTo(muso + (x1 - muso) * 0.55, y0, x1, y1 - h * 0.45, x1, y1 - h * 0.12);
    g.quadraticCurveTo(x1, y1, x1 - h * 0.15, y1);
    g.lineTo(x0 + h * 0.1, y1);
    g.quadraticCurveTo(x0, y1, x0, y1 - h * 0.1);
    g.lineTo(x0, y0 + h * 0.25);
    g.quadraticCurveTo(x0, y0, x0 + h * 0.25, y0);
    g.closePath();
  };
  g.save(); g.globalAlpha *= alfa;
  g.save(); g.shadowColor = 'rgba(43,36,32,0.22)'; g.shadowBlur = 16; g.shadowOffsetY = 6; forma(); g.fillStyle = TRENO; g.fill(); g.restore();
  const vo = g.createLinearGradient(0, y0, 0, y1);
  vo.addColorStop(0, 'rgba(255,255,255,0.6)'); vo.addColorStop(0.45, 'rgba(255,255,255,0)'); vo.addColorStop(1, 'rgba(60,60,55,0.14)');
  forma(); g.fillStyle = vo; g.fill();
  g.strokeStyle = 'rgba(120,120,112,0.45)'; g.lineWidth = 2; g.stroke();
  // i finestrini, piccoli, in fila
  g.fillStyle = FINESTRINO;
  for (let x = x0 + h * 0.35; x < muso - 20; x += h * 0.34) { rettTondo(g, x, y0 + h * 0.26, h * 0.2, h * 0.17, 4); g.fill(); }
  // una riga grigia sul fianco
  g.fillStyle = 'rgba(120,120,112,0.35)'; g.fillRect(x0 + 4, y0 + h * 0.62, muso - x0, 3);
  g.restore();
}
// il muretto del binario, visto di lato, con i giunti che scorrono
function muretto(x0, x1, y0, y1, alfa, scorri = 0) {
  g.save(); g.globalAlpha *= alfa;
  g.save(); g.shadowColor = 'rgba(43,36,32,0.18)'; g.shadowBlur = 10; g.shadowOffsetY = 4;
  g.fillStyle = CEMENTO; g.fillRect(x0, y0, x1 - x0, y1 - y0); g.restore();
  const lu = g.createLinearGradient(0, y0, 0, y1);
  lu.addColorStop(0, 'rgba(255,255,255,0.25)'); lu.addColorStop(1, 'rgba(0,0,0,0.08)');
  g.fillStyle = lu; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  g.fillStyle = CEMENTO_OMBRA; g.fillRect(x0, y1 - 8, x1 - x0, 8);
  g.strokeStyle = 'rgba(142,136,125,0.7)'; g.lineWidth = 2;
  const passo = 160;
  for (let x = x0 - (scorri % passo) + passo; x < x1; x += passo) { g.beginPath(); g.moveTo(x, y0 + 2); g.lineTo(x, y1 - 8); g.stroke(); }
  g.restore();
}
// una bobina del binario vista di lato: anello di rame; «luce» 0-1 la accende
function bobinaAnello(x, y, luce, alfa) {
  g.save(); g.globalAlpha *= alfa;
  if (luce > 0) alone(x, y, 46, 'rgba(255,190,120,0.9)', luce * 0.7);
  g.strokeStyle = luce > 0 ? `rgb(${Math.round(lerp(184, 232, luce))},${Math.round(lerp(115, 176, luce))},${Math.round(lerp(51, 122, luce))})` : RAME;
  g.lineWidth = 7;
  g.beginPath(); g.ellipse(x, y, 14, 23, 0, 0, Math.PI * 2); g.stroke();
  g.restore();
}
// un magnete del treno: blocco di metallo, con l'alone quando è acceso
function magneteTreno(x, y, w, h, luce) {
  if (luce > 0) alone(x, y, w * 0.9, 'rgba(255,255,255,1)', luce * 0.9);
  g.save(); g.shadowColor = 'rgba(43,36,32,0.3)'; g.shadowBlur = 6; g.shadowOffsetY = 2;
  rettTondo(g, x - w / 2, y - h / 2, w, h, 5);
  const m = g.createLinearGradient(0, y - h / 2, 0, y + h / 2); m.addColorStop(0, '#C4C6C8'); m.addColorStop(0.5, METALLO); m.addColorStop(1, '#6E7072');
  g.fillStyle = m; g.fill(); g.restore();
}

// QUADRO 10 · magneti freddissimi e bobine nel binario
const Q10 = { treno: [X(0.10), X(0.66), Y(0.44), Y(0.68)], muro: [X(0.03), X(0.97), Y(0.68), Y(0.82)], magneti: [0.15, 0.30, 0.46, 0.61], yMag: Y(0.64) };
function scenaQuadro10(t) {
  const trasp = lerp(1, 0.25, tratto(t, 2, 3.5));
  const [mx0, mx1, my0, my1] = Q10.muro;
  muretto(mx0, mx1, my0, my1, trasp);
  // 14 bobine sul muretto; dal secondo 13 si accendono da sinistra a destra, ogni 0,2 s
  for (let k = 0; k < 14; k++) {
    const x = X(0.06 + (k * 0.88) / 13);
    bobinaAnello(x, Y(0.75), tratto(t, 13 + k * 0.2, 13.4 + k * 0.2), Math.max(trasp, tratto(t, 13 + k * 0.2, 13.4 + k * 0.2)));
  }
  const [tx0, tx1, ty0, ty1] = Q10.treno;
  trenoLato(tx0, tx1, ty0, ty1, trasp);
  // i 4 magneti del treno: si accendono uno dopo l'altro dal secondo 4, e da ognuno sale il vapore freddo
  Q10.magneti.forEach((mx, i) => {
    const acceso = tratto(t, 4 + i * 0.3, 4.5 + i * 0.3);
    const vis = Math.max(trasp, acceso);
    g.save(); g.globalAlpha *= vis; magneteTreno(X(mx), Q10.yMag, X(0.05), Y(0.03), acceso); g.restore();
    vapore(X(mx), Q10.yMag - Y(0.02), t + i * 0.7, acceso);
  });
}
// da vicino: il contenitore del magnete con la bobina a forma di pista e l'anello di luce che gira
function primoPiano10(t, alfa) {
  if (alfa <= 0) return;
  g.save(); g.globalAlpha *= alfa;
  const cx = X(0.37), cy = Y(0.66), w = X(0.34), h = Y(0.30);
  g.save(); g.shadowColor = 'rgba(43,36,32,0.25)'; g.shadowBlur = 18; g.shadowOffsetY = 6;
  rettTondo(g, cx - w / 2, cy - h / 2, w, h, 22); g.fillStyle = 'rgba(154,154,154,0.35)'; g.fill(); g.restore();
  g.strokeStyle = 'rgba(110,112,114,0.6)'; g.lineWidth = 3; rettTondo(g, cx - w / 2, cy - h / 2, w, h, 22); g.stroke();
  // la bobina a pista, lucida
  const pw = w * 0.72, ph = h * 0.58, r = ph / 2;
  g.save(); g.shadowColor = 'rgba(60,30,10,0.35)'; g.shadowBlur = 6;
  g.strokeStyle = RAME; g.lineWidth = 20; rettTondo(g, cx - pw / 2, cy - ph / 2, pw, ph, r); g.stroke(); g.restore();
  g.strokeStyle = 'rgba(255,230,200,0.45)'; g.lineWidth = 4; rettTondo(g, cx - pw / 2 + 2, cy - ph / 2 - 5, pw - 4, ph + 10, r + 5); g.stroke();
  // l'anello di luce: un giro ogni 1,5 s, dal secondo 8 (la corrente che non si ferma)
  const giro = tratto(t, 8, 8.5);
  if (giro > 0) {
    const L = 2 * (pw - 2 * r) + 2 * Math.PI * r;
    const punto = (d) => {
      d = ((d % L) + L) % L;
      const dritto = pw - 2 * r;
      if (d < dritto) return [cx - pw / 2 + r + d, cy - ph / 2];
      d -= dritto;
      if (d < Math.PI * r) { const a = -Math.PI / 2 + d / r; return [cx + pw / 2 - r + Math.cos(a) * r, cy + Math.sin(a) * r]; }
      d -= Math.PI * r;
      if (d < dritto) return [cx + pw / 2 - r - d, cy + ph / 2];
      d -= dritto;
      const a = Math.PI / 2 + d / r; return [cx - pw / 2 + r + Math.cos(a) * r, cy + Math.sin(a) * r];
    };
    const testa = ((t - 8) / 1.5) * L;
    for (let k = 0; k < 14; k++) {
      const [x, y] = punto(testa - k * 9);
      alone(x, y, 22 - k, 'rgba(255,255,255,1)', giro * (1 - k / 14) * 0.9);
    }
  }
  vapore(cx - w * 0.25, cy - h / 2, t, 1, 1.4);
  vapore(cx + w * 0.05, cy - h / 2, t + 1.1, 1, 1.4);
  vapore(cx + w * 0.3, cy - h / 2, t + 2.3, 1, 1.4);
  g.restore();
}
function quadro10(t) {
  fondo();
  // la camera va verso il secondo magnete (6-8 s) e torna indietro (11-13 s)
  const z = tratto(t, 6, 8) - tratto(t, 11, 13);
  const vicino = tratto(t, 7, 8) - tratto(t, 11, 12);
  g.save();
  fuoriDaEinstein();
  const px = lerp(X(0.5), X(0.30), z), py = lerp(Y(0.5), Y(0.64), z), sc = 1 + 2 * z;
  g.translate(lerp(X(0.5), X(0.37), z), lerp(Y(0.5), Y(0.66), z)); g.scale(sc, sc); g.translate(-px, -py);
  g.globalAlpha = 1 - vicino;
  scenaQuadro10(t);
  g.restore();
  primoPiano10(t, vicino);
}

// QUADRO 11 · vista di fronte: il treno si alza e resta al centro
// il binario a U con il treno in sezione; serve anche al quadro 15 (in piccolo, a destra)
// st: su (quanto è salito, px), lato (spostamento, px), scorri (giunti), accese (bobine 0-1), luce (fessura 0-1),
//     suF (frecce dal basso 0-1), latoF (frecce dai muretti 0-1)
function binarioU(st) {
  const base = [X(0.19), X(0.61), Y(0.80), Y(0.88)], muroSx = [X(0.19), X(0.25)], muroDx = [X(0.55), X(0.61)], mY = [Y(0.45), Y(0.88)];
  // i muretti e la base del binario a U
  g.save(); g.shadowColor = 'rgba(43,36,32,0.2)'; g.shadowBlur = 14; g.shadowOffsetY = 5;
  g.fillStyle = CEMENTO;
  g.fillRect(base[0], base[2], base[1] - base[0], base[3] - base[2]);
  g.fillRect(muroSx[0], mY[0], muroSx[1] - muroSx[0], mY[1] - mY[0]);
  g.fillRect(muroDx[0], mY[0], muroDx[1] - muroDx[0], mY[1] - mY[0]);
  g.restore();
  g.fillStyle = 'rgba(0,0,0,0.07)'; g.fillRect(muroSx[1] - 8, mY[0], 8, base[2] - mY[0]); g.fillRect(muroDx[0], mY[0], 8, base[2] - mY[0]);
  g.save();
  g.beginPath(); g.rect(muroSx[0], mY[0], muroSx[1] - muroSx[0], mY[1] - mY[0]); g.rect(muroDx[0], mY[0], muroDx[1] - muroDx[0], mY[1] - mY[0]); g.clip();
  g.strokeStyle = CEMENTO_OMBRA; g.lineWidth = 2;
  for (let y = mY[0] + (st.scorri % 46); y < mY[1]; y += 46) { g.beginPath(); g.moveTo(muroSx[0], y); g.lineTo(muroSx[1], y); g.moveTo(muroDx[0], y); g.lineTo(muroDx[1], y); g.stroke(); }
  g.restore();
  // le bobine sulle facce interne dei muretti
  for (const x of [X(0.245), X(0.555)]) {
    if (st.accese > 0) alone(x, Y(0.72), 40, 'rgba(255,190,120,0.9)', st.accese * 0.7);
    g.fillStyle = st.accese > 0 ? RAME_CHIARO : RAME;
    rettTondo(g, x - 6, Y(0.72) - 24, 12, 48, 4); g.fill();
  }
  const cx = X(0.40) + st.lato, w = X(0.25), fondoT = Y(0.80) - st.su, alto = Y(0.36);
  // la fessura di luce sotto il treno: sono i 10 cm
  if (st.luce > 0) {
    g.save(); g.beginPath(); g.rect(muroSx[1], mY[0], muroDx[0] - muroSx[1], base[2] - mY[0]); g.clip();
    alone(cx, Y(0.78), w * 0.6, 'rgba(255,246,216,1)', st.luce * 0.6);
    g.restore();
    g.fillStyle = `rgba(255,246,216,${st.luce})`; g.fillRect(cx - w / 2 + 10, fondoT, w - 20, Y(0.80) - fondoT);
  }
  // il treno in sezione
  g.save(); g.shadowColor = 'rgba(43,36,32,0.25)'; g.shadowBlur = 14; g.shadowOffsetY = 5;
  g.beginPath();
  const x0 = cx - w / 2, y0 = fondoT - alto;
  g.moveTo(x0, fondoT - 12); g.lineTo(x0, y0 + alto * 0.35);
  g.bezierCurveTo(x0, y0 + 10, x0 + w * 0.15, y0, x0 + w * 0.3, y0);
  g.lineTo(x0 + w * 0.7, y0);
  g.bezierCurveTo(x0 + w * 0.85, y0, x0 + w, y0 + 10, x0 + w, y0 + alto * 0.35);
  g.lineTo(x0 + w, fondoT - 12); g.quadraticCurveTo(x0 + w, fondoT, x0 + w - 12, fondoT);
  g.lineTo(x0 + 12, fondoT); g.quadraticCurveTo(x0, fondoT, x0, fondoT - 12);
  g.closePath(); g.fillStyle = TRENO; g.fill(); g.restore();
  const vo = g.createLinearGradient(x0, 0, x0 + w, 0);
  vo.addColorStop(0, 'rgba(0,0,0,0.07)'); vo.addColorStop(0.3, 'rgba(255,255,255,0.25)'); vo.addColorStop(1, 'rgba(0,0,0,0.1)');
  g.fillStyle = vo; g.fill();
  g.fillStyle = FINESTRINO; rettTondo(g, cx - w * 0.33, y0 + alto * 0.17, w * 0.66, alto * 0.16, 10); g.fill();
  // i magneti sui fianchi del treno, alla stessa altezza delle bobine
  const yM = Y(0.72) - st.su;
  magneteTreno(x0 - 5, yM, 12, 44, 0);
  magneteTreno(x0 + w + 5, yM, 12, 44, 0);
  // le frecce: dal basso verso l'alto, poi dai muretti verso il centro
  if (st.suF > 0) for (const x of [X(0.29), X(0.51)]) freccia(x + st.lato, Y(0.83), x + st.lato, Y(0.75) - st.su, { alfa: st.suF, spessore: 5 });
  if (st.latoF > 0) {
    freccia(X(0.585), Y(0.70), X(0.55), Y(0.70), { alfa: st.latoF, spessore: 5 });    // il muretto vicino spinge
    freccia(X(0.31), Y(0.70), X(0.27), Y(0.70), { alfa: st.latoF, spessore: 5 });     // il muretto lontano tira
  }
}
function quadro11(t, suoni) {
  fondo();
  // la velocità del treno: i giunti dei muretti scorrono sempre più veloci dal secondo 2
  const v = tratto(t, 2, 7);
  if (suoni && t >= 6 && !quadro11.suono) { quadro11.suono = true; audio.suona(SUONO.vola, { volume: 0.35 }); }
  if (t < 6) quadro11.suono = false;
  binarioU({
    scorri: Math.max(0, t - 2) * 60 * v + Math.max(0, t - 7) * 240,
    accese: tratto(t, 4, 4.6),
    su: Y(0.04) * tratto(t, 6, 9),                                  // si alza in 3 s
    lato: X(0.03) * (tratto(t, 10.5, 11.5) - tratto(t, 12.5, 14)),   // scivola a destra e torna al centro
    luce: tratto(t, 8.2, 9.2),
    suF: tratto(t, 5, 5.5) * (1 - tratto(t, 9.5, 10.3)),
    latoF: tratto(t, 11.5, 12) * (1 - tratto(t, 14, 15)),
  });
}

// QUADRO 12 · vista di lato: l'onda di bobine N e S che tira e spinge il treno
// quanto ha corso l'onda, in bobine: ferma fino a 6 s, poi sempre più veloce fino a 12 s, poi veloce e costante
function corsaOnda(t) {
  if (t < 6) return 0;
  const a = 0.375, u = Math.min(t, 12) - 6;
  return (a * u * u) / 2 + Math.max(0, t - 12) * a * 6;
}
const velocitaOnda = (t) => (t < 6 ? 0 : 0.375 * (Math.min(t, 12) - 6));
function bobinaPolo(x, y, l, polo, accesa, cambio) {
  // spenta: anello di rame; accesa: N rossa o S azzurra con la lettera
  g.save();
  if (accesa < 1) {
    g.globalAlpha = 1 - accesa;
    g.strokeStyle = RAME; g.lineWidth = 6; rettTondo(g, x - l / 2 + 3, y - l / 2 + 3, l - 6, l - 6, 6); g.stroke();
  }
  if (accesa > 0) {
    g.globalAlpha = accesa;
    // «cambio» 0-1: la bobina passa da un polo all'altro, morbida
    const da = polo === 'rosso' ? COL.azzurro : COL.rosso, a = polo === 'rosso' ? COL.rosso : COL.azzurro;
    const mix = (c1, c2, k) => { const p = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const A = p(c1), B = p(c2); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(',')})`; };
    g.save(); g.shadowColor = 'rgba(43,36,32,0.25)'; g.shadowBlur = 6; g.shadowOffsetY = 2;
    rettTondo(g, x - l / 2, y - l / 2, l, l, 7); g.fillStyle = mix(da, a, cambio); g.fill(); g.restore();
    const lettera = cambio < 0.5 ? (polo === 'rosso' ? 'azzurro' : 'rosso') : polo;
    const forza = Math.abs(cambio - 0.5) * 2;
    g.globalAlpha = accesa * forza;
    disegnaSegno(g, x, y, l * 0.6, lettera);
  }
  g.restore();
}
function quadro12(t) {
  fondo();
  const corsa = corsaOnda(t), passo = X(0.08);
  // il treno va a x 0,40 e poi la camera lo segue: il binario scorre sotto
  const magMondo = X(0.34) + corsa * passo;
  const cam = Math.max(0, magMondo - X(0.40));
  const muro = [X(0.03), X(0.97), Y(0.75), Y(0.86)];
  muretto(muro[0], muro[1], muro[2], muro[3], 1, cam);
  const accese = tratto(t, 3, 3.6);
  // EIN-3451: il cambio di colore dura 0,08 s (prima 0,3 s: le bobine erano a metà colore il 70% del tempo e sfarfallavano)
  const centro = Math.round(corsa), v = velocitaOnda(t), largo = Math.max(0.01, 0.08 * v);
  const kMin = Math.floor(cam / passo) - 1, kMax = kMin + 15;
  g.save(); g.beginPath(); g.rect(muro[0], 0, muro[1] - muro[0], H); g.clip();
  for (let k = kMin; k <= kMax; k++) {
    const x = X(0.06) + k * passo - cam;
    // N dietro il magnete, S davanti: il disegno cambia ogni volta che l'onda passa una mezza bobina
    const dispari = (n) => ((n % 2) + 2) % 2 === 1;
    const polo = dispari(k - centro) ? 'rosso' : 'azzurro';
    const dalCambio = corsa - (centro - 0.5);            // 0 appena l'onda ha cambiato le bobine
    const cambio = centro === 0 ? 1 : morbido(dalCambio / largo);
    bobinaPolo(x, Y(0.80), X(0.036), polo, accese, cambio);
  }
  g.restore();
  // il treno trasparente con il magnete N sul fondo
  const tx = magMondo - cam, trasp = lerp(1, 0.32, tratto(t, 1.5, 2.5));
  trenoLato(tx - X(0.20), tx + X(0.24), Y(0.51), Y(0.67), trasp);
  const mN = tratto(t, 1.5, 2.5);
  if (mN > 0) {
    g.save(); g.globalAlpha *= mN;
    const w = X(0.045), h = Y(0.045), y = Y(0.67);
    g.save(); g.shadowColor = 'rgba(43,36,32,0.3)'; g.shadowBlur = 6; g.shadowOffsetY = 2;
    rettTondo(g, tx - w / 2, y - h / 2, w, h, 5); g.fillStyle = COL.rosso; g.fill(); g.restore();
    disegnaSegno(g, tx, y, h * 0.62, 'rosso');
    g.restore();
  }
  // le frecce in avanti: davanti la S tira, dietro la N spinge
  const fr = tratto(t, 4.5, 5);
  if (fr > 0) {
    freccia(tx + X(0.03), Y(0.67), tx + X(0.065), Y(0.67), { alfa: fr, spessore: 5 });
    freccia(tx - X(0.07), Y(0.62), tx - X(0.03), Y(0.62), { alfa: fr, spessore: 5 });
  }
}

// =====================================================================
// QUADRO 13 · perché è veloce: le due tazze d'acqua, poi l'aria sul muso (animazioni-maglev.md)
// =====================================================================
const ACQUA = '#6F8F99', RUOTE = '#4A4A4A';
// una tazza bianca vista di lato, piena d'acqua; «onde» 0-1 fa tremare solo la superficie dell'acqua
function tazza(cx, cy, t, onde) {
  const w = X(0.07), h = Y(0.13), top = cy - h / 2, bot = cy + h / 2, sup = Y(0.54);
  // il manico
  g.strokeStyle = '#E4E0D8'; g.lineWidth = 9;
  g.beginPath(); g.ellipse(cx + w * 0.55, cy, w * 0.22, h * 0.26, 0, -Math.PI / 2, Math.PI / 2); g.stroke();
  const corpo = () => { g.beginPath(); g.moveTo(cx - w / 2, top); g.lineTo(cx + w / 2, top); g.lineTo(cx + w * 0.42, bot - 8); g.quadraticCurveTo(cx + w * 0.4, bot, cx + w * 0.3, bot); g.lineTo(cx - w * 0.3, bot); g.quadraticCurveTo(cx - w * 0.4, bot, cx - w * 0.42, bot - 8); g.closePath(); };
  g.save(); g.shadowColor = 'rgba(43,36,32,0.22)'; g.shadowBlur = 10; g.shadowOffsetY = 4; corpo(); g.fillStyle = '#FFFFFF'; g.fill(); g.restore();
  const lu = g.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
  lu.addColorStop(0, 'rgba(0,0,0,0.06)'); lu.addColorStop(0.35, 'rgba(255,255,255,0)'); lu.addColorStop(1, 'rgba(0,0,0,0.12)');
  corpo(); g.fillStyle = lu; g.fill();
  // l'acqua vista dall'alto della tazza: un'ellisse; a sinistra la superficie trema (6 onde al secondo)
  g.save();
  g.beginPath(); g.ellipse(cx, top + 2, w / 2 - 3, 7, 0, 0, Math.PI * 2); g.clip();
  g.fillStyle = ACQUA; g.fillRect(cx - w, top - 12, 2 * w, 24);
  if (onde > 0) {
    g.strokeStyle = `rgba(255,255,255,${0.55 * onde})`; g.lineWidth = 1.5;
    for (let k = -2; k <= 2; k++) {
      g.beginPath();
      for (let x = -w / 2; x <= w / 2; x += 3) { const y = top + 2 + k * 3 + Math.sin(x * 0.35 + t * Math.PI * 2 * 6 + k) * 1.6 * onde; x === -w / 2 ? g.moveTo(cx + x, y) : g.lineTo(cx + x, y); }
      g.stroke();
    }
  } else {
    g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(cx - w * 0.3, top, w * 0.2, 2);
  }
  g.restore();
  g.strokeStyle = '#D8D3CA'; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, top + 2, w / 2 - 2, 7, 0, 0, Math.PI * 2); g.stroke();
  void sup;
}
function ruota(cx, cy, r, ang) {
  g.save(); g.translate(cx, cy);
  g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fillStyle = RUOTE; g.fill();
  g.beginPath(); g.arc(0, 0, r * 0.78, 0, Math.PI * 2); g.fillStyle = '#5E5E5E'; g.fill();
  g.rotate(ang); g.strokeStyle = '#3A3A3A'; g.lineWidth = 4;
  for (let k = 0; k < 5; k++) { g.rotate((Math.PI * 2) / 5); g.beginPath(); g.moveTo(0, 0); g.lineTo(r * 0.72, 0); g.stroke(); }
  g.beginPath(); g.arc(0, 0, r * 0.18, 0, Math.PI * 2); g.fillStyle = '#8A8A8A'; g.fill();
  g.restore();
}
function tazzeQuadro13(t) {
  divisione();
  const pav = Y(0.67), spess = Y(0.04), scorri = t * 160;
  // a sinistra: il pavimento del treno con le ruote che girano sul binario
  const giri = Math.max(0, t - 1) * 9;
  g.fillStyle = CEMENTO_OMBRA; g.fillRect(X(0.03), Y(0.86), X(0.44), 6);
  g.save(); g.beginPath(); g.rect(X(0.03), Y(0.86), X(0.44), Y(0.05)); g.clip();
  g.fillStyle = '#8A7663'; for (let x = X(0.03) - (scorri % 60); x < X(0.47); x += 60) g.fillRect(x, Y(0.87), 34, 10);
  g.restore();
  for (const x of [X(0.12), X(0.38)]) ruota(x, Y(0.81), Y(0.05), giri);
  g.save(); g.shadowColor = 'rgba(43,36,32,0.2)'; g.shadowBlur = 8; g.shadowOffsetY = 3;
  rettTondo(g, X(0.05), pav, X(0.40), spess, 6); g.fillStyle = TRENO; g.fill(); g.restore();
  g.fillStyle = '#9E9A92'; g.fillRect(X(0.07), pav + spess, X(0.36), Y(0.035));
  tazza(X(0.25), Y(0.60), t, tratto(t, 2, 2.6));
  // a destra: il pavimento del Maglev, sotto la fessura di luce e il binario
  const lu = tratto(t, 1, 1.6);
  g.save(); g.shadowColor = 'rgba(43,36,32,0.2)'; g.shadowBlur = 8; g.shadowOffsetY = 3;
  rettTondo(g, X(0.55), pav, X(0.40), spess, 6); g.fillStyle = TRENO; g.fill(); g.restore();
  g.fillStyle = '#9E9A92'; g.fillRect(X(0.57), pav + spess, X(0.36), Y(0.035));
  if (lu > 0) { alone(X(0.75), Y(0.765), X(0.2), 'rgba(255,246,216,1)', lu * 0.5); g.fillStyle = `rgba(255,246,216,${lu})`; g.fillRect(X(0.57), Y(0.745), X(0.36), Y(0.03)); }
  muretto(X(0.53), X(0.97), Y(0.775), Y(0.90), 1, scorri);
  tazza(X(0.75), Y(0.60), t, 0);
}
// il muso del Maglev di lato, a tutto schermo, con le linee dell'aria che seguono la sua curva
const MUSO = { x0: X(0.18), y1: Y(0.80), yTop: Y(0.48), xCurva: X(0.62) };
function musoQuadro13(t, alfa) {
  if (alfa <= 0) return;
  g.save(); g.globalAlpha *= alfa;
  fondo();
  const { x0, y1, yTop, xCurva } = MUSO;
  const forma = () => {
    g.beginPath();
    g.moveTo(W + 20, yTop); g.lineTo(xCurva, yTop);
    g.bezierCurveTo(X(0.40), yTop, x0 + X(0.04), y1 - Y(0.12), x0, y1 - Y(0.03));
    g.quadraticCurveTo(x0 - 4, y1, x0 + X(0.03), y1);
    g.lineTo(W + 20, y1); g.closePath();
  };
  // sotto il treno: la fessura di luce e il binario
  muretto(X(0.03), X(1.0) + 20, Y(0.83), Y(0.95), 1, t * 300);
  alone(X(0.55), Y(0.815), X(0.3), 'rgba(255,246,216,1)', 0.5);
  g.fillStyle = LUCE; g.fillRect(x0 + X(0.04), y1, W, Y(0.83) - y1);
  g.save(); g.shadowColor = 'rgba(43,36,32,0.25)'; g.shadowBlur = 18; g.shadowOffsetY = 6; forma(); g.fillStyle = TRENO; g.fill(); g.restore();
  const vo = g.createLinearGradient(0, yTop, 0, y1);
  vo.addColorStop(0, 'rgba(255,255,255,0.6)'); vo.addColorStop(0.5, 'rgba(255,255,255,0)'); vo.addColorStop(1, 'rgba(60,60,55,0.15)');
  forma(); g.fillStyle = vo; g.fill();
  g.strokeStyle = 'rgba(120,120,112,0.45)'; g.lineWidth = 2; g.stroke();
  // il finestrino del macchinista, sulla curva del muso
  g.fillStyle = FINESTRINO;
  g.beginPath(); g.moveTo(X(0.50), yTop + Y(0.035)); g.lineTo(X(0.60), yTop + Y(0.03)); g.lineTo(X(0.60), yTop + Y(0.075)); g.lineTo(X(0.44), yTop + Y(0.085)); g.closePath(); g.fill();
  g.fillStyle = 'rgba(120,120,112,0.35)'; g.fillRect(X(0.30), y1 - Y(0.09), W, 3);
  // 5 linee d'aria dal secondo 9: arrivano da sinistra, salgono lungo il muso e scorrono indietro (finiscono prima di x 0,70)
  const aria = tratto(t, 9, 9.8);
  if (aria > 0) {
    g.save(); g.globalAlpha *= aria;
    g.strokeStyle = FRECCE; g.lineWidth = 3.5; g.lineCap = 'round';
    for (let k = 0; k < 5; k++) {
      const sale = k * Y(0.045);
      const p0 = [X(0.02), Y(0.70) - sale], p1 = [X(0.16) + k * X(0.02), Y(0.70) - sale], p2 = [X(0.34), Y(0.50) - sale], p3 = [X(0.66), Y(0.42) - sale * 0.4];
      g.setLineDash([46, 22]); g.lineDashOffset = -(t - 9) * 160 - k * 17;
      g.beginPath(); g.moveTo(...p0); g.bezierCurveTo(...p1, ...p2, ...p3); g.stroke();
    }
    g.setLineDash([]);
    g.restore();
  }
  g.restore();
}
function quadro13(t) {
  fondo();
  const muso = tratto(t, 7, 8);
  if (muso < 1) { g.save(); g.globalAlpha = 1 - muso; tazzeQuadro13(t); g.restore(); }
  musoQuadro13(t, muso);
}

// =====================================================================
// QUADRO 14 · dove esiste: Shanghai, poi il treno giapponese (foto vere, la camera si muove piano)
// =====================================================================
// il riquadro grande a sinistra: 16:9, tutto fuori dallo spazio di Einstein (finisce a x 0,68)
const RIQUADRO = { x0: X(0.03), y0: Y(0.18), w: X(0.65), h: (X(0.65) * 9) / 16 };
function quadro14(t) {
  fondo();
  const cx = RIQUADRO.x0 + RIQUADRO.w / 2, cy = RIQUADRO.y0 + RIQUADRO.h / 2;
  const aSh = 1 - tratto(t, 10, 11), aL0 = tratto(t, 10, 11);
  const sh = IMG.shanghai;
  if (aSh > 0 && sh.complete && sh.naturalWidth) {
    const f = fotoViva(sh, cx, cy, RIQUADRO.h, [0, 0, 1225, 689], { zoom: lerp(1, 1.25, tratto(t, 0, 11)), fx: 0.55, fy: 0.85, alfa: aSh });
    // scritte e marchi: sul muso, sul fianco, sul tetto, sul binario, sulla stazione e sull'autobus
    for (const r of [[770, 585, 52, 32], [405, 370, 28, 24], [588, 505, 60, 40], [500, 296, 110, 56], [790, 636, 100, 50],
      [1120, 66, 90, 24], [800, 78, 70, 18], [630, 112, 90, 18], [628, 150, 76, 24]]) sfoca(f, r, 6);
  }
  const l0 = IMG.maglev;
  if (aL0 > 0 && l0.complete && l0.naturalWidth) {
    // il treno giapponese: la camera scorre piano verso il muso
    const f = fotoViva(l0, cx, cy, RIQUADRO.h, [0, 0, 1280, 720], { zoom: lerp(1.35, 1.5, tratto(t, 10, 20)), fx: lerp(0.35, 0.95, tratto(t, 10, 20)), fy: 0.75, alfa: aL0 });
    sfoca(f, [600, 450, 60, 30], 4); sfoca(f, [1195, 610, 85, 40], 4); sfoca(f, [1030, 690, 70, 30], 4);
  }
}

// =====================================================================
// QUADRO 15 · due modi di volare: tirato verso la trave (Shanghai) e sollevato nel binario a U (Giappone)
// =====================================================================
function trenoAbbraccia(cx, su, alfa) {
  // il treno di Shanghai visto di fronte, con le due «braccia» che girano sotto la trave
  g.save(); g.globalAlpha *= alfa;
  const w = X(0.30), top = Y(0.36) - su, bot = Y(0.605) - su, x0 = cx - w / 2;
  g.save(); g.shadowColor = 'rgba(43,36,32,0.25)'; g.shadowBlur = 14; g.shadowOffsetY = 5;
  g.beginPath();
  g.moveTo(x0, bot); g.lineTo(x0, top + Y(0.08));
  g.bezierCurveTo(x0, top, x0 + w * 0.2, top, x0 + w * 0.35, top);
  g.lineTo(x0 + w * 0.65, top); g.bezierCurveTo(x0 + w * 0.8, top, x0 + w, top, x0 + w, top + Y(0.08));
  g.lineTo(x0 + w, bot); g.closePath(); g.fillStyle = TRENO; g.fill(); g.restore();
  g.fillStyle = FINESTRINO; rettTondo(g, cx - w * 0.36, top + Y(0.05), w * 0.72, Y(0.06), 10); g.fill();
  g.fillStyle = 'rgba(120,120,112,0.35)'; g.fillRect(x0, top + Y(0.15), w, 3);
  // le braccia: escono dal fondo del treno, scendono ai lati della trave e girano sotto (simmetriche rispetto a x 0,23)
  g.fillStyle = '#DEDDD6';
  const braccio = [[0.08, 0.600], [0.04, 0.600], [0.04, 0.705], [0.135, 0.705], [0.135, 0.682], [0.056, 0.682], [0.056, 0.615], [0.08, 0.615]];
  for (const lato of [1, -1]) {
    g.beginPath();
    braccio.forEach(([x, y], i) => { const px = X(lato > 0 ? x : 0.46 - x) + (cx - X(0.23)), py = Y(y) - su; i ? g.lineTo(px, py) : g.moveTo(px, py); });
    g.closePath(); g.fill();
    g.strokeStyle = 'rgba(120,120,112,0.4)'; g.lineWidth = 1.5; g.stroke();
  }
  // i magneti sulle braccia, sotto la trave
  for (const x of [X(0.10), X(0.36)]) magneteTreno(x, Y(0.676) - su, X(0.05), Y(0.012), 0);
  g.restore();
}
function quadro15(t) {
  fondo();
  const sfumaSx = 1 - tratto(t, 14, 15);
  const allarga = tratto(t, 15, 18);
  // a sinistra: la trave a T sul pilone, il treno la abbraccia e i magneti lo tirano su verso la trave
  if (sfumaSx > 0) {
    g.save(); g.globalAlpha = sfumaSx;
    divisione();
    g.fillStyle = CEMENTO_OMBRA; rettTondo(g, X(0.20), Y(0.67), X(0.06), Y(0.27), 4); g.fill();
    g.save(); g.shadowColor = 'rgba(43,36,32,0.2)'; g.shadowBlur = 10; g.shadowOffsetY = 4;
    g.fillStyle = CEMENTO; g.fillRect(X(0.06), Y(0.62), X(0.34), Y(0.05)); g.restore();
    g.fillStyle = CEMENTO; g.fillRect(X(0.17), Y(0.67), X(0.12), Y(0.04));
    const su = Y(0.008) * tratto(t, 2, 3);
    trenoAbbraccia(X(0.23), su, 1);
    // i magneti si accendono e le frecce tirano verso la trave
    const on = tratto(t, 1, 1.5);
    for (const x of [X(0.10), X(0.36)]) {
      alone(x, Y(0.676) - su, 30, 'rgba(255,255,255,1)', on * 0.8);
      freccia(x, Y(0.75), x, Y(0.712), { alfa: on, spessore: 4 });
    }
    // il cerchio d'ingrandimento: la fessura sottile tra la trave e il magnete
    const lente = tratto(t, 3, 3.8);
    if (lente > 0) {
      const lx = X(0.25), ly = Y(0.86), lr = Y(0.105);
      g.save(); g.globalAlpha *= lente;
      g.strokeStyle = '#555555'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(X(0.36), Y(0.71)); g.lineTo(lx + lr * 0.6, ly - lr * 0.8); g.stroke();
      g.beginPath(); g.arc(lx, ly, lr, 0, Math.PI * 2); g.fillStyle = '#FFFFFF'; g.fill();
      g.save(); g.clip();
      g.fillStyle = CEMENTO; g.fillRect(lx - lr, ly - lr, 2 * lr, lr * 0.85);            // la trave, grande
      g.fillStyle = LUCE; g.fillRect(lx - lr, ly - lr * 0.15, 2 * lr, lr * 0.09);        // la fessura: pochi millimetri
      const m = g.createLinearGradient(0, ly - lr * 0.06, 0, ly + lr * 0.5); m.addColorStop(0, '#C4C6C8'); m.addColorStop(1, '#6E7072');
      g.fillStyle = m; g.fillRect(lx - lr, ly - lr * 0.06, 2 * lr, lr * 0.5);            // il magnete sul braccio
      g.fillStyle = '#DEDDD6'; g.fillRect(lx - lr, ly + lr * 0.44, 2 * lr, lr);           // il braccio del treno
      g.restore();
      g.strokeStyle = '#555555'; g.lineWidth = 5; g.beginPath(); g.arc(lx, ly, lr, 0, Math.PI * 2); g.stroke();
      g.restore();
    }
    g.restore();
  }
  binarioQuadro15(t, allarga);
}
// a destra: il binario a U del quadro 11, in piccolo (largo 0,30, al centro a x 0,80); alla fine si allarga.
// EIN-3450: è una funzione a parte perché il quadro 16 lo ridisegna (fermo a 18 s) mentre sfuma nel plastico.
const SC0_15 = 0.30 / 0.42, SC1_15 = SC0_15 * 1.9;
function binarioQuadro15(t, allarga) {
  g.save();
  fuoriDaEinstein();
  const dest = RIQUADRO;
  const sc = lerp(SC0_15, SC1_15, morbido(allarga));
  const ax = lerp(X(0.80), dest.x0 + dest.w / 2, morbido(allarga)), ay = lerp(Y(0.88), dest.y0 + dest.h * 0.95, morbido(allarga));
  g.translate(ax, ay); g.scale(sc, sc); g.translate(-X(0.40), -Y(0.88));
  binarioU({
    scorri: t * 200, accese: 1, su: Y(0.04) / SC0_15 * 0.75 * tratto(t, 5, 7), lato: 0,
    luce: tratto(t, 6.5, 7.2), suF: tratto(t, 5, 5.4) * (1 - tratto(t, 9, 10)), latoF: 0,
  });
  g.restore();
}
// il disegno allargato alla fine del 15 (binarioU va da x 0,19 a 0,61 e da y 0,41 a 0,88, poi scala SC1_15):
// centro e larghezza sul palco, per far partire il plastico da lì
const DISEGNO_15 = (() => {
  const ax = RIQUADRO.x0 + RIQUADRO.w / 2, ay = RIQUADRO.y0 + RIQUADRO.h * 0.95;
  const x0 = ax + (X(0.19) - X(0.40)) * SC1_15, x1 = ax + (X(0.61) - X(0.40)) * SC1_15;
  const y0 = ay + (Y(0.41) - Y(0.88)) * SC1_15, y1 = ay;
  return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0 };
})();

// =====================================================================
// QUADRI 16 e 17 · il plastico del gioco: è il gioco vero (index.html?livello=0&ripresa), in un riquadro
// =====================================================================
// Il livello è quello del tutorial (il livello 1 con i poli S R A F): senza toccare niente, il treno con la pancia
// rossa vola sopra il magnete rosso (N) e si attacca al magnete azzurro (S). Poi torna alla stazione e aspetta.
const plastico = (() => {
  let cornice = null, frame = null, partito = false, pronto = false;
  function crea() {
    if (cornice) return;
    cornice = document.createElement('div');
    // all'inizio è spento (display:none): il gioco si carica prima che parta il filmato e non disegna niente fino al 15
    cornice.style.cssText = 'position:fixed;z-index:2;overflow:hidden;border-radius:14px;box-shadow:0 8px 20px rgba(43,36,32,.25);opacity:0;pointer-events:none;background:#9C8571;display:none;';
    frame = document.createElement('iframe');
    frame.setAttribute('aria-hidden', 'true');
    frame.setAttribute('tabindex', '-1');
    frame.setAttribute('allow', 'autoplay');
    frame.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;pointer-events:none;transform-origin:30% 55%;';
    frame.src = 'index.html?livello=0&ripresa';
    frame.addEventListener('load', () => { pronto = true; });
    cornice.appendChild(frame);
    document.body.appendChild(cornice);
    metti();
  }
  function metti() {
    if (!cornice) return;
    const d = palco.dpr || 1;
    Object.assign(cornice.style, { left: (palco.x + RIQUADRO.x0 * palco.s) / d + 'px', top: (palco.y + RIQUADRO.y0 * palco.s) / d + 'px',
      width: (RIQUADRO.w * palco.s) / d + 'px', height: (RIQUADRO.h * palco.s) / d + 'px' });
  }
  const gioco = () => { try { return frame?.contentWindow?.gioco || null; } catch { return null; } };
  return {
    crea, metti,
    // alfa: quanto si vede; zoom: la camera che scende sul plastico;
    // forma (EIN-3450): { scala, cx, cy } la cornice intera più piccola e con il centro in (cx, cy) del palco
    mostra(alfa, zoom = 1, forma = null) {
      crea();
      cornice.style.display = 'block';
      cornice.style.opacity = String(clamp(alfa));
      frame.style.transform = zoom === 1 ? '' : `scale(${zoom})`;
      if (!forma || forma.scala === 1) cornice.style.transform = '';
      else {
        const d = palco.dpr || 1, k = palco.s / d;
        const dx = (forma.cx - (RIQUADRO.x0 + RIQUADRO.w / 2)) * k, dy = (forma.cy - (RIQUADRO.y0 + RIQUADRO.h / 2)) * k;
        cornice.style.transform = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) scale(${forma.scala.toFixed(4)})`;
      }
    },
    nascondi() { if (cornice) { cornice.style.opacity = '0'; cornice.style.display = 'none'; } },
    // nel quadro 15 il gioco comincia a disegnare, ancora invisibile: così al 16 è già caldo
    sveglia() { crea(); cornice.style.display = 'block'; cornice.style.opacity = '0'; },
    scurisci(k) { if (cornice) cornice.style.opacity = String((parseFloat(cornice.style.opacity) || 0) * (1 - k)); },
    // il treno parte (una volta sola), appena il gioco nel riquadro è pronto
    via() { if (partito) return true; const gi = gioco(); if (pronto && gi && frame.contentWindow.scenaPronta) { gi.via(); partito = true; } return partito; },
    get partito() { return partito; },
    get pronto() { return pronto && !!gioco() && !!frame.contentWindow.scenaPronta; },
  };
})();
window.plasticoIntro = plastico;   // per la prova
// EIN-3450: dal 15 al 16 una dissolvenza incrociata di 0,7 s. Il disegno allargato (fermo come alla fine del 15)
// sfuma, e il plastico compare al suo posto: parte grande come il disegno e con lo stesso centro, e si allarga
// fino al riquadro. Prima c'era un taglio netto.
const INCROCIO_16 = 0.7;
function quadro16(t) {
  fondo();
  const k = tratto(t, 0, INCROCIO_16);
  if (k < 1) { g.save(); g.globalAlpha = 1 - k; binarioQuadro15(18, 1); g.restore(); }
  const s0 = DISEGNO_15.w / RIQUADRO.w;
  plastico.mostra(k, 1, { scala: lerp(s0, 1, k), cx: lerp(DISEGNO_15.cx, RIQUADRO.x0 + RIQUADRO.w / 2, k), cy: lerp(DISEGNO_15.cy, RIQUADRO.y0 + RIQUADRO.h / 2, k) });
  if (t >= 1.5) plastico.via();
}
function quadro17(t) {
  fondo();
  plastico.mostra(1, lerp(1, 1.22, tratto(t, 0.5, 9)));
}



// =====================================================================
// SCENE 3D NUOVE (quadri 3, 20, 21) · strumenti: easing, anticipazione, una cosa alla volta (skill animazioni-professionali)
// =====================================================================
const E = {
  out: (k) => 1 - Math.pow(1 - clamp(k), 3),
  inOut: (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; },
  in: (k) => { k = clamp(k); return k * k * k; },
  outBack: (k) => { k = clamp(k); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); },
};
const passo = (t, da, a, fn = E.inOut) => fn((t - da) / (a - da));          // 0 → 1 tra «da» e «a»
const tremolo = (t, da, a, amp) => (t > da && t < a ? Math.sin((t - da) * 70) * amp * (1 - (t - da) / (a - da)) : 0);   // anticipazione
const matt = (colore, ruvido = 0.6, extra = {}) => new THREE.MeshStandardMaterial({ color: colore, roughness: ruvido, ...extra });
const colPolo = (polo) => (polo === 'rosso' ? COL.rosso : COL.azzurro);

// --- i due magneti (quadro 3): due barre, rosso e azzurro, senza lettere ---
const grpPoli = new THREE.Group(); scena.add(grpPoli);
function creaBarra(sinistra, destra) {
  const g = new THREE.Group();
  for (const [polo, lato] of [[sinistra, -1], [destra, 1]]) {
    const m = new THREE.Mesh(new RoundedBoxGeometry(0.7, 0.34, 0.42, 3, 0.05), matt(colPolo(polo), 0.45));
    m.position.set(lato * 0.35, 0.17, 0); m.castShadow = true; m.receiveShadow = true; g.add(m);
  }
  grpPoli.add(g);
  return g;
}
const barraA = creaBarra('azzurro', 'rosso'), barraB = creaBarra('rosso', 'azzurro');
function frecciaPoli(colore, versoX) {
  const c = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 20), matt(colore, 0.4, { emissive: colore, emissiveIntensity: 0.35 }));
  c.rotation.z = -versoX * Math.PI / 2; c.position.y = 0.62; c.visible = false; grpPoli.add(c);
  return c;
}
const frA = frecciaPoli(COL.rosso, -1), frB = frecciaPoli(COL.rosso, 1), fvA = frecciaPoli('#3E73C4', 1), fvB = frecciaPoli('#3E73C4', -1);
let clacFatto = false;
function aggiornaPoli(t, suoni) {
  // A sta a sinistra (azzurro | ROSSO), B a destra (ROSSO | azzurro): le due punte rosse si guardano
  const entra = E.outBack(t / 0.7);
  let xA = lerp(-4.2, -1.4, entra), xB = lerp(4.2, 2.6, entra), yB = 0, giro = 0;
  let spinta = 0;
  // fase 1: B si avvicina piano, trema (anticipazione), poi si respingono
  if (t >= 0.8) xB = lerp(2.6, 0.3, passo(t, 0.8, 1.9));
  if (t >= 1.7 && t < 1.9) { xA += tremolo(t, 1.7, 1.9, 0.04); xB += tremolo(t, 1.7, 1.9, 0.04); }
  if (t >= 1.9) { xB = lerp(0.3, 2.6, passo(t, 1.9, 2.9, E.out)); xA += -0.55 * Math.exp(-(t - 1.9) * 3) * passo(t, 1.9, 2.1, E.out); spinta = 1; }
  // fase 2: B si gira con un salto (cambia lato), poi si avvicina e scatta contro A
  if (t >= 3.3) { const k = passo(t, 3.3, 4.2); giro = Math.PI * k; yB = 0.9 * Math.sin(Math.PI * k); }
  if (t >= 4.3) xB = lerp(2.6, 0.4, passo(t, 4.3, 4.9));
  let tira = 0;
  if (t >= 4.9) { const k = passo(t, 4.9, 5.25, E.in); xA = lerp(-1.4, -1.1, k); xB = lerp(0.4, 0.3, k); tira = 1; }
  if (t >= 4.9 && t < 5.25) tira = 1; else if (t >= 5.25) tira = 0;
  if (t >= 5.25 && !clacFatto) { clacFatto = true; if (suoni) audio.suona(SUONO.tic, { volume: 0.6 }); }
  if (t < 5) clacFatto = false;
  const sc = t >= 5.25 ? 1 - 0.06 * Math.exp(-(t - 5.25) * 9) * Math.cos((t - 5.25) * 30) : 1;   // piccolo rimbalzo al contatto
  barraA.position.set(xA, 0, 0); barraB.position.set(xB, yB, 0); barraB.rotation.y = giro;
  barraA.scale.set(sc, 1 / sc, 1); barraB.scale.set(sc, 1 / sc, 1);
  const pul = 1 + 0.18 * Math.sin(t * 22);
  frA.visible = frB.visible = spinta === 1 && t < 2.9;
  frA.position.x = xA + 0.95; frB.position.x = xB - 0.95; frA.scale.setScalar(pul); frB.scale.setScalar(pul);
  fvA.visible = fvB.visible = t >= 4.6 && t < 5.25;
  fvA.position.x = xA + 1.0; fvB.position.x = xB - 1.0;
  camera.position.set(0.3, lerp(2.7, 2.2, passo(t, 5.5, 8)), lerp(5.4, 4.6, passo(t, 5.5, 8)));
  camera.lookAt(0, 0.25, 0);
}

// --- il treno (quadri 20 e 21): crema con la pancia rossa, come nel gioco ---
const grpTreno = new THREE.Group(); scena.add(grpTreno);
const terraTreno = new THREE.Mesh(new THREE.BoxGeometry(80, 0.4, 16), matt('#E3CFA6', 1));
terraTreno.position.y = -0.2; terraTreno.receiveShadow = true; grpTreno.add(terraTreno);
const rotaie = new THREE.Group(); grpTreno.add(rotaie);
for (let x = -30; x <= 30; x += 0.55) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, 1.6), matt('#6F5A4F', 1)); t.position.set(x, 0.04, 0); t.receiveShadow = true; rotaie.add(t); }
for (const z of [-0.5, 0.5]) { const r = new THREE.Mesh(new THREE.BoxGeometry(70, 0.1, 0.1), matt('#8D8D8D', 0.35, { metalness: 0.6 })); r.position.set(0, 0.13, z); r.castShadow = true; rotaie.add(r); }
const BEAM_TOP = 1.15;
const guida = new THREE.Group(); grpTreno.add(guida);
{
  const trave = new THREE.Mesh(new THREE.BoxGeometry(70, 0.5, 1.5), matt('#CFC8BA', 0.9)); trave.position.y = BEAM_TOP - 0.25; trave.castShadow = true; trave.receiveShadow = true; guida.add(trave);
  for (let x = -30; x <= 30; x += 6) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.55, BEAM_TOP - 0.5, 0.55), matt('#B8B0A0', 1)); p.position.set(x, (BEAM_TOP - 0.5) / 2, 0); p.castShadow = true; guida.add(p); }
}
const stricciaBinario = new THREE.Mesh(new THREE.BoxGeometry(70, 0.12, 1.15), matt(COL.rosso, 0.5, { emissive: COL.rosso, emissiveIntensity: 0 }));
stricciaBinario.position.y = BEAM_TOP + 0.03; guida.add(stricciaBinario);
const treno3 = new THREE.Group(); grpTreno.add(treno3);
const stricciaPancia = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.22, 1.08), matt(COL.rosso, 0.5, { emissive: COL.rosso, emissiveIntensity: 0 }));
stricciaPancia.position.y = 0.11; stricciaPancia.castShadow = true; treno3.add(stricciaPancia);
{
  const corpo = new THREE.Mesh(new RoundedBoxGeometry(4.2, 0.78, 0.9, 4, 0.18), matt('#F4EEDF', 0.55)); corpo.position.y = 0.51; corpo.castShadow = true; treno3.add(corpo);
  const naso = new THREE.Mesh(new THREE.SphereGeometry(0.45, 28, 18), matt('#F4EEDF', 0.55)); naso.scale.set(1.9, 0.87, 1); naso.position.set(2.0, 0.5, 0); naso.castShadow = true; treno3.add(naso);
  const vetri = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.26, 0.93), matt('#5B6B7A', 0.3)); vetri.position.set(-0.1, 0.66, 0); treno3.add(vetri);
  const parabrezza = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 14), matt('#5B6B7A', 0.3)); parabrezza.scale.set(1.4, 0.7, 1.0); parabrezza.position.set(2.2, 0.66, 0); treno3.add(parabrezza);
  const fascia = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.05, 0.93), matt('#DCCFB8', 0.6)); fascia.position.set(-0.1, 0.4, 0); treno3.add(fascia);
}
const ruote = new THREE.Group(); treno3.add(ruote);
for (const x of [-1.5, -0.7, 0.9, 1.7]) for (const z of [-0.42, 0.42]) {
  const r = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 20), matt('#4A4A4A', 0.5)); r.rotation.x = Math.PI / 2; r.position.set(x, 0.02, z); r.castShadow = true; ruote.add(r);
}
// la calamita grande che compare sopra il treno (quadro 20)
const iconaCalamita = new THREE.Group(); grpTreno.add(iconaCalamita);
{
  const arco = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.17, 14, 36, Math.PI), matt(COL.rosso, 0.45)); iconaCalamita.add(arco);
  const sx = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.4, 0.34), matt(COL.rosso, 0.45)); sx.position.set(-0.5, -0.2, 0); iconaCalamita.add(sx);
  const dx = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.4, 0.34), matt(COL.azzurro, 0.45)); dx.position.set(0.5, -0.2, 0); iconaCalamita.add(dx);
  iconaCalamita.scale.setScalar(0.001);
}
// frecce rosse che spingono (quadro 21)
const frecceSpinta = [-1.1, 0, 1.1].flatMap((x) => [-0.72, 0.72].map((z) => [x, z])).map(([x, z]) => {
  const c = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.4, 18), matt(COL.rosso, 0.4, { emissive: COL.rosso, emissiveIntensity: 0.5 }));
  c.position.set(x, BEAM_TOP + 0.3, z); c.userData.dx = x; c.visible = false; grpTreno.add(c); return c;
});
const lucePosto = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.05, 1.0), new THREE.MeshBasicMaterial({ color: '#FFE08A', transparent: true, opacity: 0 }));
grpTreno.add(lucePosto);
const righe = []; for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.03, 0.03), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0 })); m.position.set(4 + i * 2.6, 0.7 + (i % 5) * 0.45, ((i * 7) % 5 - 2) * 0.6 + 1.4); grpTreno.add(m); righe.push(m); }

function mostraGruppi(n) {
  const mondo1 = n === 1 || n === 3;
  scrivania.visible = muro.visible = mondo1;
  calamita.visible = n === 1;
  for (const g of graffette) g.m.visible = n === 1;
  grpPoli.visible = n === 3;
  grpTreno.visible = n === 20 || n === 21;
  rotaie.visible = n === 20; guida.visible = n === 21;
  iconaCalamita.visible = n === 20;
  for (const c of frecceSpinta) c.visible = false;
}
function aggiornaTreno20(t) {
  const x = lerp(-10, 0, passo(t, 0, 2.4, E.out));
  treno3.position.set(x, 0.36, 0); ruote.visible = true; ruote.scale.setScalar(1);
  for (const r of ruote.children) r.rotation.y = -x / 0.2;
  stricciaPancia.material.emissiveIntensity = 0;
  iconaCalamita.position.set(0.2, 2.3 + 0.06 * Math.sin(t * 3), 0);
  const k = E.outBack((t - 2.4) / 0.6);
  iconaCalamita.scale.setScalar(Math.max(0.001, k * 1.5)); iconaCalamita.rotation.z = t > 3 ? 0.14 * Math.sin((t - 3) * 5) : 0;
  camera.position.set(lerp(-0.4, 0.4, passo(t, 0, 6)), 1.7, 7.4);
  camera.lookAt(0.8, 1.0, 0);
}
let treno21X = 0;
function aggiornaTreno21(t, suoni) {
  // «C'è un treno che vola!»: scossone (tremolo 0,9-1,2 s), poi le ruote si ritirano
  const rit = passo(t, 1.2, 1.8, E.in);
  ruote.visible = rit < 0.99; ruote.scale.setScalar(Math.max(0.001, 1 - rit));
  const scossone = tremolo(t, 0.9, 1.2, 0.035);
  // «Si chiama Maglev»: il treno saltella una volta (2,7-3,4 s)
  const salto = t > 2.7 && t < 3.4 ? 0.12 * Math.sin(Math.PI * (t - 2.7) / 0.7) : 0;
  const lievito = t > 2.7 && t < 3.4 ? 1 + 0.05 * Math.sin(Math.PI * (t - 2.7) / 0.7) : 1;
  // sale quando la voce dice «il treno sale» (13 s); poi vola via
  const alza = 0.5 * E.outBack((t - 13.0) / 1.0);
  const vola = t > 13.0 ? 0.03 * Math.sin(t * 3) * Math.min(1, (t - 14.0)) : 0;
  // scatto finale: rinculo e tremolo 14,7-15 s, poi via, fuori entro 17,3 s
  const k = passo(t, 15, 17.3, E.in);
  const rinculo = -0.3 * E.inOut((t - 14.7) / 0.3) * (1 - passo(t, 15, 15.25, E.out));
  treno21X = 40 * k + rinculo + tremolo(t, 14.7, 15, 0.03);
  treno3.position.set(treno21X, BEAM_TOP + 0.1 + salto + scossone + Math.max(0, alza) + vola, 0);
  treno3.scale.set(lievito, lievito, 1);
  // «sotto la pancia ha calamite rosse» / «anche il binario»: la striscia giusta si accende, una per volta
  const lam = (da, a) => (t >= da && t < a ? 0.55 + 0.45 * Math.sin((t - da) * 9) : 0);
  stricciaPancia.material.emissiveIntensity = lam(4.2, 7.0);
  stricciaBinario.material.emissiveIntensity = lam(7.3, 9.9);
  // «rosso e rosso si spingono via»: frecce rosse nella fessura ai due fianchi, poi il treno sale
  const fr = t >= 10.3 && t < 14.6;
  frecceSpinta.forEach((c, i) => { c.visible = fr; c.position.y = BEAM_TOP + 0.3 + Math.max(0, alza) * 0.5; c.scale.setScalar(1 + 0.2 * Math.sin(t * 9 + i)); });
  // la fessura sotto il treno si vede illuminata (da 10,3 s)
  lucePosto.position.set(treno21X, BEAM_TOP + 0.12 + Math.max(0, alza) * 0.5, 0);
  lucePosto.scale.set(1, 1 + Math.max(0, alza) * 8, 1);
  lucePosto.material.opacity = t > 10.3 && t < 15 ? 0.55 * Math.min(1, (t - 10.3) / 0.6) * (1 - passo(t, 14.5, 15)) : 0;
  righe.forEach((m, i) => { m.material.opacity = t > 15.4 ? 0.7 * Math.min(1, (t - 15.4) / 0.4) : 0; });
  // camera: ferma; stacchi vicini sulla pancia (4,2 s) e sul binario (7,3 s); poi segue il treno che scappa
  const cx = treno21X * 0.78;
  if (t >= 4.2 && t < 7.3) {
    camera.position.set(-0.6, 1.5, 5); camera.lookAt(0.2, 1.3, 0);
  } else if (t >= 7.3 && t < 10.2) {
    camera.position.set(1.4, 1.4, 5.2); camera.lookAt(0, 1.2, 0);
  } else {
    camera.position.set(cx + lerp(0.2, 0, passo(t, 0, 4)), 2.0 + 0.2 * passo(t, 10, 13), lerp(8.4, 7.2, passo(t, 0, 12)));
    camera.lookAt(cx + 1.2, 1.35, 0);
  }
}
function aggiornaScene3D(n, t, suoni) {
  mostraGruppi(n);
  const grande = n >= 20;
  if (sole.shadow.camera.right !== (grande ? 14 : 4)) { Object.assign(sole.shadow.camera, { left: grande ? -14 : -4, right: grande ? 14 : 4, top: grande ? 8 : 4, bottom: grande ? -8 : -4 }); sole.shadow.camera.updateProjectionMatrix(); }
  if (n === 3) aggiornaPoli(t, suoni);
  else if (n === 20) aggiornaTreno20(t);
  else if (n === 21) aggiornaTreno21(t, suoni);
}

// QUADRO 19 · dove le usiamo: quattro schede con le foto vere, una dopo l'altra (bussola, altoparlante, motore, frigorifero)
function quadroUsi(t) {
  fondo();
  // «frigo, altoparlante, motori»: una scheda alla volta, nel momento in cui la voce la nomina
  const schede = [[IMG.frigo, 3.0, 'frigo'], [IMG.altoparlante, 3.8, 'altoparlante'], [IMG.motore, 5.5, 'motori']].filter(([im]) => im.complete && im.naturalWidth);
  const h = Y(0.30), gap = 26, larg = (im) => h * (im.naturalWidth / im.naturalHeight);
  const tot = schede.reduce((s, [im]) => s + larg(im), 0) + (schede.length - 1) * gap;
  let x = (X(1) - tot) / 2 - X(0.04);
  for (const [im, da] of schede) {
    const w = larg(im), k = E.outBack((t - da) / 0.5);
    if (t >= da) { g.save(); g.globalAlpha = clamp((t - da) / 0.25); const cx = x + w / 2, cy = Y(0.58); g.translate(cx, cy); g.scale(0.4 + 0.6 * k, 0.4 + 0.6 * k); g.translate(-cx, -cy); fotoViva(im, cx, cy, h, null, { alfa: 1 }); g.restore(); }
    x += w + gap;
  }
}
// QUADRO 18 · tocca a te: il gioco vero nel riquadro, il treno parte
function quadro18(t) {
  fondo();
  plastico.mostra(tratto(t, 0, 0.7), 1);
  if (t >= 3.7) plastico.via();
}
// =====================================================================
// il regista: quale quadro, a che secondo, la dissolvenza, le voci
// =====================================================================
const inizi = []; { let s = 0; for (const q of QUADRI) { inizi.push(s); s += q.durata; } }
const TOTALE = QUADRI.reduce((s, q) => s + q.durata, 0);
let partenza = performance.now() / 1000;
const adesso = () => (performance.now() / 1000 - partenza) * VELOCE;
let ultimo = -1;
const vociDette = new Set();
const einstein = creaEinstein();

function disegnaQuadro(n, t, suoni, giro = 1) {
  // canvas 2D: pulito e messo sul palco
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, tela2d.width, tela2d.height);
  const e3d = n === 1 || n === 3 || n === 20 || n === 21;
  if (!e3d) { g.fillStyle = '#2B2420'; g.fillRect(0, 0, tela2d.width, tela2d.height); }
  g.setTransform(palco.s, 0, 0, palco.s, palco.x, palco.y);
  if (e3d) {
    mostraGruppi(n);
    if (n === 1) aggiornaQuadro1(t, suoni); else aggiornaScene3D(n, t, suoni);
    renderer.render(scena, camera);
  } else {
    g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip();
    if (giro < 1) {
      // «la camera gira»: il quadro si stringe verso il centro e il nuovo si allarga, senza dissolvenza
      fondo();
      g.translate(W / 2, 0); g.scale(Math.max(0.02, giro), 1); g.translate(-W / 2, 0);
    }
    if (n === 2) Q2(t);
    else if (n === 3) quadro3(t, suoni);
    else if (n === 4) quadro4(t);
    else if (n === 5) quadro5(t, suoni);
    else if (n === 6) quadro6(t);
    else if (n === 8) quadro8(t, suoni);
    else if (n === 9) quadro9(t);
    else if (n === 10) quadro10(t);
    else if (n === 11) quadro11(t, suoni);
    else if (n === 12) quadro12(t);
    else if (n === 13) quadro13(t);
    else if (n === 14) quadro14(t);
    else if (n === 15) quadro15(t);
    else if (n === 16) quadro16(t);
    else if (n === 17) quadro17(t);
    else if (n === 18) quadro18(t);
    else if (n === 19) quadroUsi(t);
    g.restore();
  }
  einstein.disegnaQuadro(g, n, t);
  tela3d.style.visibility = e3d ? 'visible' : 'hidden';
  if (n === 21) plastico.sveglia();             // il gioco comincia a disegnare, invisibile, durante il Maglev
  else if (n !== 16 && n !== 17 && n !== 18) plastico.nascondi();
}
function veloSopra(a) {
  if (a <= 0) return;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = clamp(a);
  g.fillStyle = FONDO; g.fillRect(0, 0, tela2d.width, tela2d.height);
  g.globalAlpha = 1;
}

// il secondo «della scena» di un quadro, dal secondo vero
const inScena = (q, t) => t * q.scena / q.durata;

function fotogramma() {
  const T = adesso();
  if (velo.finale) {
    // STOP o fine: il velo scuro del gioco copre tutto in 0,6 s, poi si va al gioco
    const k = clamp((T - velo.da) / 0.6);
    const q = Math.min(QUADRI.length - 1, Math.max(0, inizi.findLastIndex((s) => s <= Math.min(velo.da, TOTALE - 0.001))));
    disegnaQuadro(QUADRI[q].n, inScena(QUADRI[q], Math.min(velo.da, TOTALE) - inizi[q]), false);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = k; g.fillStyle = '#2B2420'; g.fillRect(0, 0, tela2d.width, tela2d.height); g.globalAlpha = 1;
    plastico.scurisci(k);   // il riquadro del gioco sta sopra il canvas: si scurisce anche lui
    if (k >= 1) { location.href = POI; return; }
    requestAnimationFrame(fotogramma);
    return;
  }
  if (T >= TOTALE) { fine(); requestAnimationFrame(fotogramma); return; }
  const i = inizi.findLastIndex((s) => s <= T), q = QUADRI[i], t = T - inizi[i];
  if (i !== ultimo) { ultimo = i; }
  q.voci.forEach(([nome, quando], k) => { const chiave = i + '-' + k; if (t >= quando && !vociDette.has(chiave)) { vociDette.add(chiave); audio.suona(voceDi(nome), { volume: 1, eVoce: true }); } });
  const entraGiro = q.entra === 'giro', esceGiro = QUADRI[i + 1]?.entra === 'giro';
  // «continua»: niente dissolvenza tra i due quadri; l'ultimo quadro finisce con il velo scuro, non con quello crema
  const entraSenza = entraGiro || q.entra === 'continua', esceSenza = esceGiro || QUADRI[i + 1]?.entra === 'continua' || i === QUADRI.length - 1;
  let giro = 1;
  if (entraGiro && t < GIRO) giro = morbido(t / GIRO);
  if (esceGiro && q.durata - t < GIRO) giro = morbido((q.durata - t) / GIRO);
  disegnaQuadro(q.n, inScena(q, t), true, giro);
  const a = Math.max(i === 0 || entraSenza ? 0 : 1 - t / DISSOLVENZA, esceSenza ? 0 : 1 - (q.durata - t) / DISSOLVENZA);
  veloSopra(a);
  requestAnimationFrame(fotogramma);
}

// EIN-3402: prima di partire si disegna una volta il quadro 8 nei suoi momenti (la diga, la turbina sfocata,
// la lampadina, il lettino, le linee del campo), sotto un velo scuro: così le foto vanno nella scheda video e i filtri
// di sfocatura sono già pronti, e la prima volta che compaiono non c'è un fotogramma lungo (prima: uno di 200 ms).
const RISCALDA = [];
async function riscalda() {
  const unFotogramma = () => new Promise((ok) => requestAnimationFrame(ok));
  for (const [n, secondi] of RISCALDA) {
    for (const t of secondi) {
      disegnaQuadro(n, t, false);
      // il velo quasi pieno (non pieno: un velo pieno farebbe saltare al browser i disegni sotto)
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 0.995; g.fillStyle = '#2B2420'; g.fillRect(0, 0, tela2d.width, tela2d.height); g.globalAlpha = 1;
      await unFotogramma();
    }
  }
  tela3d.style.visibility = 'visible';
}

addEventListener('resize', misura);
misura();
if (FOTO) {
  // una foto ferma di un quadro: niente suoni, niente velo
  const i = Math.max(0, QUADRI.findIndex((q) => q.n === FOTO.q));
  tutteCaricate().then(async () => {
    const n = QUADRI[i].n;
    if (n === 16 || n === 17 || n === 18) {
      // il gioco vero nel riquadro: si aspetta che sia pronto, parte, e si aspetta il secondo giusto (tempo vero)
      const dorme = (ms) => new Promise((ok) => setTimeout(ok, ms));
      plastico.crea();
      for (let k = 0; k < 300 && !plastico.pronto; k++) await dorme(100);
      const veri = (q, t) => t * q.durata / q.scena;   // il treno parte al secondo 1,5 della scena del 16
      const dopoVia = n === 18 ? veri(QUADRI[i], FOTO.t - 3.7) : n === 16 ? veri(QUADRI[i], FOTO.t - 1.5) : QUADRI[i - 1].durata - veri(QUADRI[i - 1], 1.5) + veri(QUADRI[i], FOTO.t);
      if (dopoVia >= 0) { plastico.via(); await dorme(dopoVia * 1000); }
    }
    disegnaQuadro(n, FOTO.t, false);
    window.fotoPronta = true;
  });
} else {
  tutteCaricate().then(async () => {
    // il gioco dei quadri 16 e 17 si carica prima di partire (al massimo 10 s): caricarlo durante il filmato lo farebbe scattare
    plastico.crea();
    // la nuova introduzione è corta: si aspetta il gioco al massimo 2 secondi (serve solo all'ultimo quadro, 37 s dopo)
    for (let k = 0; k < 20 && !plastico.pronto; k++) await new Promise((ok) => setTimeout(ok, 100));
    await riscalda();
    partenza = performance.now() / 1000 - inizi[DA] / VELOCE;
    window.introPartita = true;   // per la prova: da qui si misurano le immagini al secondo
    requestAnimationFrame(fotogramma);
  });
  for (const q of QUADRI) for (const [nome] of q.voci) audio.carica(voceDi(nome));
  for (const s of Object.values(SUONO)) audio.carica(s);
}
