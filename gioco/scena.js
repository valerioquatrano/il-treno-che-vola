// Il treno che vola 3D · codice 1 e 2: la scena del plastico e i 10 livelli montati (EIN-3261, EIN-3262)
// Valori da treno-maglev-3d/stile.md (EIN-3247), luce.md (EIN-3252), binari.md (EIN-3249),
// livelli-3d.md (EIN-3253), magneti.md (EIN-3251), movimenti.md (EIN-3255).
// Il livello si sceglie con ?livello=N (1-10); senza, parte il livello 1. I dati sono in livelli.js.
// Assi: x verso destra, y verso l'alto, z verso la camera. Misure in metri.

import * as THREE from 'three';
import { creaFestaStazione } from './festa-stazione.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { LIVELLI } from './livelli.js';
import { creaGioco, leggiSalvataggio } from './gioco.js';
import { creaInterfaccia } from './interfaccia.js';
import { creaAudio } from './audio.js';
import { creaEffetti, respiro } from './effetti.js';

// ---------- colori (stile.md, luce.md, livelli-3d.md, magneti.md, binari.md) ----------
const C = {
  tavolo: '#9C8571',
  ombraPlastico: '#8A7663',
  fianco: '#8A7663',
  bordo: '#C6B9A4',
  terreno: '#F9D59C',
  striscia: '#D5B68B',
  roccia: '#6F5A4F',
  erba: '#6B752D',
  sole: '#FFF1DC',
  cielo: '#FFF4E6',
  rosso: '#B1422F',
  azzurro: '#8CAEE4',
  rossoScuro: '#8E3526',
  azzurroScuro: '#6A8DC4',
  crema: '#FAF3DD',
  letteraS: '#1F3A5F',       // la S blu scuro: crema sull'azzurro si leggeva poco (EIN-3358)
  cremaPezzi: '#F4EEDF',     // ponte, banchina, pilastri del cancello (binari.md, magneti.md)
  legno: '#AD927C',
  tettoPartenza: '#9DB08A',
  tettoArrivo: '#E9C46A',
  scacchiScuro: '#2B2B2B',
  lucchetto: '#7D7468',
  voltaTunnel: '#3A3026',
  treno: '#F4EEDF',          // corpo del treno (luce.md, punto 5; treno.md)
  trenoStriscia: '#DCCFB8',  // strisce e parti grigie del modello: crema più scuro, mai rosso o azzurro
  finestrini: '#5B6B7A',     // finestrini e cabina (treno.md)
  // EIN-3328: paesaggio più ricco (mai rosso o azzurro dei magneti)
  prato: '#C9C27A',          // macchie di prato sulla sabbia
  pratoScuro: '#A9AE62',
  rivaBagnata: '#B79E74',
  acqua: '#6FA39B',          // verde acqua, ben diverso dall'azzurro #8CAEE4
  lampada: '#FFD9A0',        // la luce calda dei lampioni la sera
};

// ---------- il livello ----------
// il livello: quello dell'indirizzo (?livello=N); se manca, quello dopo l'ultimo fatto (memoria del gioco)
const memoria = (() => { try { return window.localStorage; } catch { return null; } })();
const ultimoFatto = leggiSalvataggio(memoria).ultimoFatto;   // EIN-3459: chiave «treno3d» (gioco.js)
const livelloChiesto = parseInt(new URLSearchParams(location.search).get('livello'), 10);
// ?livello=0 è il tutorial (tutorial.md): il livello dimostrativo S R A F, cioè il livello 1 con i due poli scambiati
const TUTORIAL = livelloChiesto === 0;
const dopoTutorial = Math.min(10, Math.max(1, parseInt(new URLSearchParams(location.search).get('poi'), 10) || 1));
const numeroLivello = TUTORIAL ? 1 : Math.min(10, Math.max(1, livelloChiesto || ultimoFatto + 1));
const LIV = TUTORIAL ? livelloDimostrativo() : LIVELLI[numeroLivello - 1];
function livelloDimostrativo() {
  const L = JSON.parse(JSON.stringify(LIVELLI[0]));
  L.lettere = 'S R A F';
  for (const p of L.pezzi) if (p.tipo === 'magnete') p.polo = p.magnete === 1 ? 'rosso' : 'azzurro';
  L.livelliMd = { ...L.livelliMd, lettere: 'S R A F', soluzione: [2] };
  return L;
}
const TRAMONTO = LIV.luce === 'tramonto';
// luce.md, punto 6, era #835333: troppo scuro (revisione di Valerio su EIN-3266). Più chiaro e caldo.
if (TRAMONTO) C.tavolo = '#B89379';
const PLASTICO = { x0: LIV.plastico.x0, x1: LIV.plastico.x1, z0: LIV.plastico.z0, z1: LIV.plastico.z1 };
const SPESSORE = LIV.plastico.spessore;
const Y_PANCIA_VOLO = 0.45;                            // fondo della pancia in volo (movimenti.md)
const rad = THREE.MathUtils.degToRad;

// ---------- il percorso: punti ogni 0,2 m lungo tutti i binari ----------
// rotation.y di three.js: (x, z) locale → (x cos + z sin, −x sin + z cos)
function aMondo(p, lx, lz) {
  const c = Math.cos(rad(p.rot)), s = Math.sin(rad(p.rot));
  return [p.x + lx * c + lz * s, p.z - lx * s + lz * c];
}
const liscio = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const TIPI_BINARIO = ['binario', 'curva-destra', 'curva-sinistra', 'salita', 'discesa', 'ponte'];
const puntiPercorso = [];   // [x, y, z, dx, dz]
const tratti = [];          // EIN-3450: gli stessi punti, un elenco per ogni pezzo di binario (per la strada del treno)
for (const p of LIV.pezzi) {
  if (!TIPI_BINARIO.includes(p.tipo)) continue;
  tratti.push([]);
  const curva = p.tipo.startsWith('curva');
  const n = curva ? 16 : 20;
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    let lx, lz, tx, tz;
    // curva: il file entra in (0, 0) verso +z ed esce in (−2, 2) verso −x (binari.md); la curva
    // sinistra è lo stesso file girato, e livelli.js ha già la sua posizione e rotazione
    if (curva) { const a = t * Math.PI / 2; lx = -2 + 2 * Math.cos(a); lz = 2 * Math.sin(a); tx = -Math.sin(a); tz = Math.cos(a); }
    else { lx = 0; lz = 4 * t; tx = 0; tz = 1; }
    // salita e discesa: il file sale di 1 m in 4 m con i raccordi morbidi (la discesa è il file girato)
    const y = p.y + ((p.tipo === 'salita' || p.tipo === 'discesa') ? liscio(0, 1, t) : 0);
    const [x, z] = aMondo(p, lx, lz);
    const c = Math.cos(rad(p.rot)), s = Math.sin(rad(p.rot));
    puntiPercorso.push([x, y, z, tx * c + tz * s, -tx * s + tz * c]);
    tratti[tratti.length - 1].push(puntiPercorso[puntiPercorso.length - 1]);
  }
}
// EIN-3450: la discesa e la curva a sinistra sono file girati: i loro punti vanno nel verso opposto al viaggio.
// Così la strada del treno tornava indietro di 4 m e poi riandava avanti (livelli 6, 8, 9 e 10): il treno si girava
// di colpo e la carrozza entrava nella locomotiva. Qui ogni pezzo si gira, se serve, perché parta dove finisce il pezzo prima.
// puntiPercorso resta com'è: da lì dipendono cespugli e lampioni, che così non cambiano posto.
const percorsoInOrdine = (() => {
  const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
  const out = [];
  tratti.forEach((t, i) => {
    let giro = false;
    if (out.length) giro = d2(out[out.length - 1], t[t.length - 1]) < d2(out[out.length - 1], t[0]);
    else if (tratti[1]) {   // il primo pezzo: deve finire vicino al pezzo dopo
      const v = tratti[1], vicino = (q) => Math.min(d2(q, v[0]), d2(q, v[v.length - 1]));
      giro = vicino(t[0]) < vicino(t[t.length - 1]);
    }
    const pezzo = giro ? [...t].reverse().map(([x, y, z, dx, dz]) => [x, y, z, -dx, -dz]) : t;
    out.push(...pezzo);
  });
  return out;
})();

// distanza dal percorso in una griglia di 0,2 m: si calcola una volta, poi si legge
const PASSO = 0.2, RAGGIO_MAX = 5;
function campoDistanza(punti) {
  const nx = Math.ceil((PLASTICO.x1 - PLASTICO.x0) / PASSO) + 1, nz = Math.ceil((PLASTICO.z1 - PLASTICO.z0) / PASSO) + 1;
  const d = new Float32Array(nx * nz).fill(RAGGIO_MAX);
  const r = Math.ceil(RAGGIO_MAX / PASSO);
  for (const [px, , pz] of punti) {
    const ci = Math.round((px - PLASTICO.x0) / PASSO), cj = Math.round((pz - PLASTICO.z0) / PASSO);
    for (let j = Math.max(0, cj - r); j <= Math.min(nz - 1, cj + r); j++) {
      for (let i = Math.max(0, ci - r); i <= Math.min(nx - 1, ci + r); i++) {
        const dd = Math.hypot(PLASTICO.x0 + i * PASSO - px, PLASTICO.z0 + j * PASSO - pz);
        if (dd < d[j * nx + i]) d[j * nx + i] = dd;
      }
    }
  }
  return (x, z) => {
    const fi = Math.min(nx - 1.001, Math.max(0, (x - PLASTICO.x0) / PASSO)), fj = Math.min(nz - 1.001, Math.max(0, (z - PLASTICO.z0) / PASSO));
    const i = Math.floor(fi), j = Math.floor(fj), u = fi - i, v = fj - j;
    const a = d[j * nx + i], b = d[j * nx + i + 1], c = d[(j + 1) * nx + i], e = d[(j + 1) * nx + i + 1];
    return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + e * u) * v;
  };
}
// distanza dal centro del binario (per la striscia uso solo i binari a terra: sul ponte e sul rialzo no)
const distanzaCentro = campoDistanza(puntiPercorso);
const distanzaCentroATerra = campoDistanza(puntiPercorso.filter((p) => p[1] < 0.05));
const MEZZA_STRISCIA = 0.9;
const distanzaPercorso = (x, z) => Math.max(0, distanzaCentro(x, z) - MEZZA_STRISCIA);

// ---------- le forme del livello: colline, rialzo, sentiero, tunnel (per tenerle libere) ----------
const ingombri = [];   // { tipo: 'ovale' | 'scatola', x, z, rx, rz }
for (const f of LIV.forme) {
  if (f.pezzo.startsWith('collina')) ingombri.push({ tipo: 'ovale', x: f.x, z: f.z, rx: f.numeri[0] / 2, rz: f.numeri[2] / 2 });
  else if (f.pezzo.startsWith('rialzo')) ingombri.push({ tipo: 'scatola', x: f.x, z: f.z, rx: 2, rz: 2 });
  else if (f.pezzo.startsWith('sentiero')) ingombri.push({ tipo: 'scatola', x: f.x, z: (f.numeri[2] + f.numeri[3]) / 2, rx: f.numeri[0] / 2, rz: (f.numeri[3] - f.numeri[2]) / 2 });
}
for (const p of LIV.pezzi) {
  if (p.tipo !== 'tunnel-entrata' && p.tipo !== 'tunnel-uscita') continue;
  const [x, z] = aMondo(p, 0, 2);
  const lungoX = Math.abs(Math.sin(rad(p.rot))) > 0.5;
  ingombri.push({ tipo: 'scatola', x, z, rx: lungoX ? 2 : 3.2, rz: lungoX ? 3.2 : 2 });
}
function dentroIngombri(x, z, margine) {
  for (const o of ingombri) {
    if (o.tipo === 'ovale') { if (((x - o.x) / (o.rx + margine)) ** 2 + ((z - o.z) / (o.rz + margine)) ** 2 < 1) return true; }
    else if (Math.abs(x - o.x) < o.rx + margine && Math.abs(z - o.z) < o.rz + margine) return true;
  }
  return false;
}
// distanza (circa, in metri) dalla forma più vicina: serve a far scendere a zero i dossi del terreno vicino alle forme
const formeFisse = ingombri.slice();
function distanzaForme(x, z) {
  let d = 99;
  for (const o of formeFisse) {
    if (o.tipo === 'ovale') d = Math.min(d, (Math.hypot((x - o.x) / o.rx, (z - o.z) / o.rz) - 1) * Math.min(o.rx, o.rz));
    else d = Math.min(d, Math.max(Math.abs(x - o.x) - o.rx, Math.abs(z - o.z) - o.rz));
  }
  return d;
}

// ---------- lo stagno (EIN-3328): un po' d'acqua dove c'è posto ----------
// Il posto più libero del plastico, lontano dai binari, dalle forme, dalle decorazioni e dal bordo.
// Se non c'è un posto abbastanza grande, il livello resta senza stagno.
const STAGNO = (() => {
  // si prova prima lo stagno grande, poi uno più piccolo
  for (const [rx, rz] of [[2.0, 1.3], [1.6, 1.05], [1.25, 0.85]]) { const s = cercaStagno(rx, rz); if (s) return s; }
  return null;
})();
function cercaStagno(rx, rz) {
  const cz = (PLASTICO.z0 + PLASTICO.z1) / 2;
  let meglio = null, punti = -1;
  for (let x = PLASTICO.x0 + rx + 1.1; x <= PLASTICO.x1 - rx - 1.1; x += 0.25) {
    for (let z = PLASTICO.z0 + rz + 1.2; z <= PLASTICO.z1 - rz - 1.2; z += 0.25) {
      const daiBinari = distanzaPercorso(x, z) - rx - 1.1;
      if (daiBinari < 0 || dentroIngombri(x, z, rx + 0.8)) continue;
      let daiDeco = 9;
      for (const d of LIV.decorazioni) daiDeco = Math.min(daiDeco, Math.hypot(d.x - x, d.z - z) - rx - Math.max(0.6, d.altezza * 0.35));
      if (daiDeco < 0.3) continue;
      const p = Math.min(daiBinari, 2) + 0.5 * Math.min(daiDeco, 2) - 0.04 * Math.abs(z - cz);
      if (p > punti) { punti = p; meglio = { x, z, rx, rz }; }
    }
  }
  return meglio;
}
if (STAGNO) ingombri.push({ tipo: 'ovale', x: STAGNO.x, z: STAGNO.z, rx: STAGNO.rx + 0.35, rz: STAGNO.rz + 0.35 });
const distanzaStagno = (x, z) => (STAGNO ? Math.hypot((x - STAGNO.x) / STAGNO.rx, (z - STAGNO.z) / STAGNO.rz) : 9);

// una cosa alta «alto», larga «r», messa in (x, z), copre i binari visti dalla camera (dal lato +z, inclinata di 50°)
function copreStrada(x, z, alto, r) {
  const tanEl = Math.tan(rad(50));
  for (let k = 0; k <= 6; k++) {
    const qz = z - Math.max(0, (alto * k) / 6 - 0.3) / tanEl;
    if (distanzaCentro(x, qz) < MEZZA_STRISCIA + r + 0.35) return true;
  }
  return false;
}

// ---------- renderer, scena, camera ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;   // in three.js 0.187 PCFSoft non c'è più: PCF + shadow.radius fa l'ombra morbida
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(C.tavolo);
// gli effetti del campo e della festa (codice 6, campo.md)
const effetti = creaEffetti({ scene, tramonto: LIV.luce === 'tramonto', coloriPolo: { rosso: C.rosso, azzurro: C.azzurro } });
// il vento e le ombre delle nuvole (movimenti.md, 8): un solo orologio per i materiali che si muovono da soli
const tempoFondo = { value: 0 };
let cuscino = null;            // il cuscino d'aria (codice 6)
const fondo = [];              // movimenti continui di fondo: (t) => void
let arrivo3 = null;            // la stazione di arrivo: gruppo e tetto (festa e camera)

// camera ferma, inclinata di 50°, campo visivo verticale 32° (stile.md)
const camera = new THREE.PerspectiveCamera(32, window.innerWidth / window.innerHeight, 0.5, 400);
const centro = new THREE.Vector3((PLASTICO.x0 + PLASTICO.x1) / 2, 0, (PLASTICO.z0 + PLASTICO.z1) / 2);
// la camera guarda un punto (guarda) da una distanza (d, in volte D), inclinata (el) e girata (giro) in gradi (movimenti.md, 7)
let D_CAMERA = 1;
const cam = { d: 1.15, el: 55, giro: -8, guarda: centro.clone() };   // parte come all'inizio del movimento 7a
function poniCamera() {
  const d = cam.d * D_CAMERA, el = rad(cam.el), g = rad(cam.giro);
  camera.position.set(cam.guarda.x + d * Math.cos(el) * Math.sin(g), cam.guarda.y + d * Math.sin(el), cam.guarda.z + d * Math.cos(el) * Math.cos(g));
  camera.lookAt(cam.guarda);
}
function mettiCamera() {
  const aspetto = window.innerWidth / window.innerHeight;
  const largo = (PLASTICO.x1 - PLASTICO.x0) + 4;           // plastico + 2 m di tavolo per lato
  const profondo = (PLASTICO.z1 - PLASTICO.z0) + 4;
  const mezzoV = rad(16);
  const mezzoO = Math.atan(Math.tan(mezzoV) * aspetto);
  const d = Math.max(largo / 2 / Math.tan(mezzoO), profondo * Math.sin(rad(50)) / 2 / Math.tan(mezzoV));
  camera.aspect = aspetto;
  D_CAMERA = d;
  poniCamera();
  camera.far = d * 1.2 + 150;
  camera.updateProjectionMatrix();
  // la nebbia parte oltre il plastico e tocca solo il tavolo lontano (luce.md, punto 4)
  scene.fog = new THREE.Fog(C.tavolo, d + profondo, d + profondo + 60);
}
mettiCamera();
window.addEventListener('resize', () => {
  renderer.setSize(window.innerWidth, window.innerHeight);
  mettiCamera();
});

// ---------- luci (luce.md, ricalcolate a schermo per EIN-3284) ----------
// In three.js la luce diffusa vale colore × intensità / π. Con ambiente 2,6 e sole 2,0 (luce.md)
// il terreno al sole riceve (2,6 + 2,0 × 0,87) / π = 1,38 volte il suo colore: esce giallo acceso.
// Qui la somma è π, così il terreno al sole torna #F9D59C sullo schermo, e l'ombra è il 35% della
// luce lineare, cioè circa il 62% sullo schermo, come l'ombra misurata in Sandcastle (60-65%).
const LUCE_AMBIENTE = 1.15, LUCE_SOLE = 2.3;
// Tramonto: colori di luce.md, punto 6 (sole #FFC7A3, cielo #F2B58C), ma più luminoso (revisione di
// Valerio su EIN-3266: i livelli 5, 8 e 10 erano troppo scuri). Con il sole a 25° e le intensità ridotte
// il terreno riceveva la metà della luce del giorno; ora ne riceve circa l'84%:
// ambiente 1,15 + sole 2,3 × sin 40° = 2,63 (il giorno fa π). L'ombra è il 44% della luce, più morbida del giorno (37%).
const LUCE = TRAMONTO
  ? { cielo: '#F2B58C', ambiente: LUCE_AMBIENTE, sole: '#FFC7A3', forza: LUCE_SOLE, alto: 40 }
  : { cielo: C.cielo, ambiente: LUCE_AMBIENTE, sole: C.sole, forza: LUCE_SOLE, alto: 60 };
scene.add(new THREE.HemisphereLight(LUCE.cielo, C.tavolo, LUCE.ambiente));
const sole = new THREE.DirectionalLight(LUCE.sole, LUCE.forza);
// La luce è calda (#FFF4E6 e #FFF1DC), quindi un materiale #F9D59C uscirebbe #F7C888, più arancio.
// aSchermo() dà il colore del materiale che, con le luci del giorno, si vede sullo schermo col colore voluto
// (provato sulla foto: terreno al sole #F9D59C). Al tramonto i materiali restano gli stessi: cambia la luce.
function aSchermo(hex) {
  const cielo = new THREE.Color(C.cielo), luce = new THREE.Color(C.sole);
  const k = LUCE_SOLE * Math.sin(rad(60));   // il sole del giorno è alto 60°
  const col = new THREE.Color(hex);
  col.r /= (cielo.r * LUCE_AMBIENTE + luce.r * k) / Math.PI;
  col.g /= (cielo.g * LUCE_AMBIENTE + luce.g * k) / Math.PI;
  col.b /= (cielo.b * LUCE_AMBIENTE + luce.b * k) / Math.PI;
  return col;
}
{
  // il sole viene sempre da dietro a sinistra, come nella scena di prova (−7,5, 17,3, −6,5)
  const az = Math.atan2(-6.5, -7.5), dist = 40;
  const dir = new THREE.Vector3(Math.cos(az) * Math.cos(rad(LUCE.alto)), Math.sin(rad(LUCE.alto)), Math.sin(az) * Math.cos(rad(LUCE.alto)));
  sole.position.copy(centro).addScaledVector(dir, dist);
  sole.target.position.copy(centro);
  // la camera dell'ombra copre tutto il plastico (livelli-3d.md: nei livelli 9 e 10 va allargata)
  const mezzo = Math.hypot(PLASTICO.x1 - PLASTICO.x0, PLASTICO.z1 - PLASTICO.z0) / 2 + 2;
  Object.assign(sole.shadow.camera, { left: -mezzo, right: mezzo, top: mezzo, bottom: -mezzo, near: 1, far: dist + mezzo + 10 });
  // EIN-3401: la mappa dell'ombra è sempre 2048 (prima 4096 nei plastici grandi: 4 volte i pixel da
  // disegnare a ogni fotogramma, troppo per le schede video della scuola). Nei plastici grandi il bordo
  // morbido si allarga di meno pixel della mappa, così in metri resta largo uguale a prima.
  sole.shadow.mapSize.set(2048, 2048);
  sole.shadow.radius = mezzo > 20 ? 3 : 6;   // bordo un po' più morbido (EIN-3285)
}
sole.castShadow = true;
sole.shadow.bias = -0.0005;
sole.shadow.normalBias = 0.02;
scene.add(sole, sole.target);

// ---------- materiali opachi ----------
const opaco = (colore, roughness = 1) => new THREE.MeshStandardMaterial({ color: colore, roughness, metalness: 0 });
// EIN-3401: un solo materiale per colline, rampe, rialzi e collina del tunnel (colori nei vertici) e uno per
// le rocce del tunnel: così i pezzi fermi con lo stesso materiale si possono unire in un solo disegno (unisciFermi)
const terraColorata = new THREE.MeshStandardMaterial({ color: '#FFFFFF', vertexColors: true, roughness: 1, metalness: 0 });
const rocciaTunnel = opaco(C.roccia, 0.95);
// colore della lettera: N crema, S blu scuro (EIN-3358)
const coloreLettera = (polo) => polo === 'azzurro' ? C.letteraS : C.crema;

// ---------- tavolo e ombra morbida sotto il plastico ----------
const tavolo = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), opaco(C.tavolo));
tavolo.rotation.x = -Math.PI / 2;
tavolo.position.set(centro.x, -SPESSORE, centro.z);
tavolo.receiveShadow = true;
scene.add(tavolo);

function textureOmbra(lx, lz, sfuma) {
  // rettangolo scuro che sfuma a trasparente in «sfuma» metri (luce.md, punto 3)
  const px = 8, w = Math.round((lx + 2 * sfuma) * px), h = Math.round((lz + 2 * sfuma) * px);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d'); const img = ctx.createImageData(w, h);
  const col = new THREE.Color(C.ombraPlastico);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const dx = Math.max(0, Math.abs(i / px - (lx / 2 + sfuma)) - lx / 2);
    const dz = Math.max(0, Math.abs(j / px - (lz / 2 + sfuma)) - lz / 2);
    const a = Math.max(0, 1 - Math.hypot(dx, dz) / sfuma);
    const k = (j * w + i) * 4;
    img.data[k] = col.r * 255; img.data[k + 1] = col.g * 255; img.data[k + 2] = col.b * 255;
    img.data[k + 3] = 255 * 0.85 * a * a;
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
{
  const lx = PLASTICO.x1 - PLASTICO.x0, lz = PLASTICO.z1 - PLASTICO.z0, s = 1.5;
  const ombra = new THREE.Mesh(new THREE.PlaneGeometry(lx + 2 * s, lz + 2 * s),
    new THREE.MeshBasicMaterial({ map: textureOmbra(lx, lz, s), transparent: true, depthWrite: false }));
  ombra.rotation.x = -Math.PI / 2;
  ombra.position.set(centro.x, -SPESSORE + 0.005, centro.z);
  scene.add(ombra);
}

// ---------- il terreno: piccoli rilievi dolci e rive morbide (EIN-3285) ----------
// Il percorso del treno (striscia larga 1,8 sotto i binari) resta piano, e così 1 m intorno.
const MARGINE = 1.0;          // metri liberi intorno al percorso: niente piante, niente rilievi
const BORDO_LARGO = 0.4, BORDO_ALTO = 0.15;
function distanzaBordo(x, z) {
  // distanza dal lato interno del bordo chiaro
  return Math.min(x - PLASTICO.x0, PLASTICO.x1 - x, z - PLASTICO.z0, PLASTICO.z1 - z) - BORDO_LARGO;
}
function altezza(x, z) {
  const rilievi = 0.07 + 0.05 * Math.sin(x * 0.85 + 1.3) * Math.sin(z * 1.05 + 0.4) + 0.03 * Math.sin(x * 1.9 + z * 1.6 + 2.0);
  const lontanoDalPercorso = liscio(0.6 * MARGINE, MARGINE + 1.2, distanzaPercorso(x, z));
  const riva = (BORDO_ALTO - 0.04) * (1 - liscio(0, 1.4, distanzaBordo(x, z)));   // sale piano fino al bordo, poco sotto il suo piano
  // EIN-3328: dove c'è posto, lontano dai binari e dalle forme, il terreno sale in dossi larghi (fino a 0,5 m)
  const onda = 0.5 + 0.5 * (0.65 * Math.sin(x * 0.37 + 0.8) * Math.sin(z * 0.45 + 2.1) + 0.35 * Math.sin(x * 0.71 - z * 0.53 + 1.1));
  const dossi = 0.5 * liscio(0.35, 0.95, onda) * liscio(MARGINE + 0.8, MARGINE + 3.5, distanzaPercorso(x, z))
    * liscio(0.4, 2.2, distanzaForme(x, z)) * liscio(0.6, 2.4, distanzaBordo(x, z));
  let h = Math.max(rilievi * lontanoDalPercorso + dossi, riva);
  if (STAGNO) {
    // lo stagno: fondo appena sopra il piano del plastico, sponda un po' rialzata intorno
    const d = distanzaStagno(x, z);
    const sponda = 0.09 * Math.exp(-((d - 1.12) ** 2) / 0.03);
    h = h * liscio(0.95, 1.6, d) + (0.0 + 0.12 * liscio(0.55, 1.05, d)) * (1 - liscio(0.95, 1.6, d)) + sponda;
  }
  return h;
}

// ---------- il plastico (livelli-3d.md) con gli spigoli arrotondati ----------
{
  const lx = PLASTICO.x1 - PLASTICO.x0, lz = PLASTICO.z1 - PLASTICO.z0;
  const blocco = new THREE.Mesh(new RoundedBoxGeometry(lx, SPESSORE, lz, 4, 0.25), opaco(C.fianco));
  blocco.position.set(centro.x, -SPESSORE / 2 - 0.02, centro.z);
  blocco.receiveShadow = true; blocco.castShadow = true;
  scene.add(blocco);

  // terreno: un piano a quadretti di 0,2 m alzato con altezza(); i rilievi danno luce e ombra morbide.
  // La striscia più scura sotto i binari (larga 1,8, lati sfumati) e il sentiero del ponte sono
  // dipinti nei colori dei vertici: seguono qualsiasi percorso, anche le curve.
  const terreno = new THREE.PlaneGeometry(lx - 0.1, lz - 0.1, Math.round(lx / PASSO), Math.round(lz / PASSO));
  terreno.rotateX(-Math.PI / 2);
  const p = terreno.attributes.position, colori = new Float32Array(p.count * 3);
  const sabbia = aSchermo(C.terreno), striscia = aSchermo(C.striscia), c = new THREE.Color();
  const prato1 = aSchermo(C.prato), prato2 = aSchermo(C.pratoScuro), rivaBagnata = aSchermo(C.rivaBagnata);
  const sentieri = LIV.forme.filter((f) => f.pezzo.startsWith('sentiero'));
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + centro.x, z = p.getZ(i) + centro.z;
    p.setY(i, altezza(x, z));
    c.copy(sabbia).lerp(striscia, 1 - liscio(MEZZA_STRISCIA - 0.2, MEZZA_STRISCIA + 0.1, distanzaCentroATerra(x, z)));
    // EIN-3328: macchie di prato (due verdi chiari) lontano dai binari, e la riva bagnata dello stagno
    const macchia = 0.5 + 0.5 * (0.6 * Math.sin(x * 0.52 + 1.7) * Math.sin(z * 0.61 + 0.3) + 0.4 * Math.sin(x * 1.27 + z * 0.93));
    const kPrato = 0.9 * liscio(0.42, 0.62, macchia) * liscio(MARGINE * 0.8, MARGINE + 1.4, distanzaPercorso(x, z));
    c.lerp(prato1, kPrato).lerp(prato2, kPrato * liscio(0.7, 0.9, macchia));
    if (STAGNO) c.lerp(rivaBagnata, 0.8 * (1 - liscio(0.85, 1.45, distanzaStagno(x, z))));
    for (const f of sentieri) {
      const [largo, , zA, zB] = f.numeri;
      const fuori = Math.max(Math.abs(x - f.x) - largo / 2, zA - z, z - zB);
      c.lerp(aSchermo(f.colori[0]), 1 - liscio(-0.1, 0.1, fuori));
    }
    colori[i * 3] = c.r; colori[i * 3 + 1] = c.g; colori[i * 3 + 2] = c.b;
  }
  terreno.setAttribute('color', new THREE.BufferAttribute(colori, 3));
  terreno.computeVertexNormals();
  const terra = new THREE.Mesh(terreno, new THREE.MeshStandardMaterial({ color: '#FFFFFF', vertexColors: true, roughness: 1, metalness: 0 }));
  ombreNuvole(terra.material);
  terra.position.set(centro.x, 0, centro.z);
  terra.receiveShadow = true;
  scene.add(terra);

  // l'acqua dello stagno (EIN-3328): un ovale piatto; dove la sponda è più alta resta sotto la terra
  if (STAGNO) {
    const acqua = new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: aSchermo(C.acqua), roughness: 0.25, metalness: 0, transparent: true, opacity: 0.92 }));
    acqua.scale.set(STAGNO.rx, 1, STAGNO.rz);
    acqua.position.set(STAGNO.x, 0.07, STAGNO.z);
    acqua.receiveShadow = true;
    scene.add(acqua);
    // i riflessi: due anelli chiari che si allargano piano e spariscono, a turno
    for (let k = 0; k < 2; k++) {
      const onda = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 40).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0, depthWrite: false }));
      onda.position.set(STAGNO.x + (k ? 0.4 : -0.3), 0.075, STAGNO.z + (k ? -0.2 : 0.15));
      scene.add(onda);
      fondo.push((t) => {
        const f = ((t / 4 + k * 0.5) % 1);
        onda.scale.set(0.1 + 0.5 * f, 1, (0.1 + 0.5 * f) * 0.7);
        onda.material.opacity = 0.25 * Math.sin(Math.PI * f);
      });
    }
  }

  // bordo di appoggio chiaro: largo 0,4, alto 0,15, spigoli tondi
  const r = 0.07, lati = [
    new RoundedBoxGeometry(lx, BORDO_ALTO + 0.1, BORDO_LARGO, 3, r).translate(0, (BORDO_ALTO - 0.1) / 2, lz / 2 - 0.2),
    new RoundedBoxGeometry(lx, BORDO_ALTO + 0.1, BORDO_LARGO, 3, r).translate(0, (BORDO_ALTO - 0.1) / 2, -(lz / 2 - 0.2)),
    new RoundedBoxGeometry(BORDO_LARGO, BORDO_ALTO + 0.1, lz, 3, r).translate(lx / 2 - 0.2, (BORDO_ALTO - 0.1) / 2, 0),
    new RoundedBoxGeometry(BORDO_LARGO, BORDO_ALTO + 0.1, lz, 3, r).translate(-(lx / 2 - 0.2), (BORDO_ALTO - 0.1) / 2, 0),
  ];
  const bordo = new THREE.Mesh(mergeGeometries(lati), opaco(C.bordo));
  bordo.position.copy(centro);
  bordo.castShadow = true; bordo.receiveShadow = true;
  scene.add(bordo);
}

// ---------- ombre di contatto: ovali scuri sfumati a terra (EIN-3285) ----------
// come l'occlusione d'ambiente di Sandcastle: dove un oggetto tocca il terreno c'è una zona scura morbida
const ovale = (() => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64;
  const ctx = cv.getContext('2d'); const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, '#FFF'); g.addColorStop(0.3, '#C8C8C8'); g.addColorStop(0.65, '#505050'); g.addColorStop(1, '#000');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(cv);
})();
const ombreContatto = [];   // [x, y, z, largo x, largo z, forza]
function ombraContatto(x, z, lx, lz, forza = 0.45, y = altezza(x, z)) { ombreContatto.push([x, y, z, lx, lz, forza]); }
function disegnaOmbreContatto() {
  // un InstancedMesh per ogni forza diversa (di solito 2: oggetti appoggiati e treno che vola)
  const geo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const forze = [...new Set(ombreContatto.map((v) => v[5]))];
  for (const f of forze) {
    const lista = ombreContatto.filter((v) => v[5] === f);
    const mat = new THREE.MeshBasicMaterial({ color: '#4A3A2E', alphaMap: ovale, transparent: true, opacity: f,
      depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const m = new THREE.InstancedMesh(geo, mat, lista.length);
    const o = new THREE.Object3D();
    lista.forEach(([x, y, z, lx, lz], i) => {
      o.position.set(x, y + 0.012, z); o.scale.set(lx, 1, lz); o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.renderOrder = 1;
    scene.add(m);
  }
}

// ---------- piccoli dettagli e vegetazione fitta con InstancedMesh (luce.md, punto 7) ----------
function caso(seme) { let s = seme >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const rnd = caso(3261 + numeroLivello);
function libero(x, z, margineBordo = 0.15, raggio = 0.05) {
  // raggio: quanto è largo l'oggetto, perché nemmeno il suo bordo entri nel metro libero,
  // nelle colline, nel rialzo, nel sentiero o nella collina del tunnel
  return distanzaPercorso(x, z) > MARGINE + raggio && distanzaBordo(x, z) > margineBordo && !dentroIngombri(x, z, raggio + 0.1);
}
function puntoLibero() {
  for (let k = 0; k < 2000; k++) {
    const x = PLASTICO.x0 + rnd() * (PLASTICO.x1 - PLASTICO.x0);
    const z = PLASTICO.z0 + rnd() * (PLASTICO.z1 - PLASTICO.z0);
    if (libero(x, z, 0.2)) return [x, z];
  }
  return [PLASTICO.x0 + 0.3, PLASTICO.z0 + 0.3];
}
function sparsi(geo, mat, quanti, scala, alzato, ombre) {
  const m = new THREE.InstancedMesh(geo, mat, quanti);
  const o = new THREE.Object3D();
  for (let i = 0; i < quanti; i++) {
    const [x, z] = puntoLibero();
    const s = scala[0] + rnd() * (scala[1] - scala[0]);
    o.position.set(x, altezza(x, z) + alzato * s, z);
    o.rotation.set(0, rnd() * Math.PI * 2, 0);
    o.scale.set(s, s * (0.6 + rnd() * 0.4), s);
    o.updateMatrix(); m.setMatrixAt(i, o.matrix);
  }
  m.castShadow = ombre; m.receiveShadow = true;
  scene.add(m);
  return m;
}
const AREA = (PLASTICO.x1 - PLASTICO.x0) * (PLASTICO.z1 - PLASTICO.z0);
{
  const per10 = (n) => Math.round(n * AREA / 10);
  // sassolini medi 5-10 cm: 12 ogni 10 m². EIN-3401: senza ombra portata (sullo schermo l'ombra era di 1-2 pixel)
  sparsi(new THREE.IcosahedronGeometry(0.5, 0), opaco(C.roccia, 0.95), per10(12), [0.05, 0.10], 0.2, false);
  // puntini piccoli 2-4 cm: 60 ogni 10 m² (senza ombra: troppo piccoli).
  // EIN-3401: un ottaedro (8 triangoli) invece di un icosaedro (20): sullo schermo sono 1-2 pixel, la forma non si vede.
  // Nel livello 10 sono 9000: da 180.000 a 72.000 triangoli.
  sparsi(new THREE.OctahedronGeometry(0.5, 0), opaco(C.roccia, 1), per10(60), [0.02, 0.04], 0.1, false);
}

// La vegetazione va a gruppi, come in Sandcastle: ogni gruppo ha 4-7 cespugli, una dozzina di ciuffi
// e 8-16 fiori di tanti colori (EIN-3328). I gruppi stanno lungo i bordi del plastico e ai lati dei binari,
// sempre fuori dal percorso (1 m di margine). Un solo InstancedMesh per tipo: 3 disegni in tutto.
const gruppi = [];
{
  const lati = [];
  // lungo i 4 bordi, a passo irregolare
  for (let x = PLASTICO.x0 + 1.2; x < PLASTICO.x1 - 1; x += 2.0 + rnd() * 1.2) {
    lati.push([x, PLASTICO.z0 + 0.9 + rnd() * 0.7]);
    lati.push([x + 0.7, PLASTICO.z1 - 0.9 - rnd() * 0.5]);
  }
  for (let z = PLASTICO.z0 + 2; z < PLASTICO.z1 - 1.5; z += 2.2 + rnd()) {
    lati.push([PLASTICO.x0 + 0.9 + rnd() * 0.6, z]);
    lati.push([PLASTICO.x1 - 0.9 - rnd() * 0.6, z + 0.5]);
  }
  // ai lati dei binari, appena fuori dal margine: un gruppo ogni 3-4 m di percorso, a destra e a sinistra
  let strada = 0;
  for (let k = 1; k < puntiPercorso.length; k++) {
    const [x, , z, dx, dz] = puntiPercorso[k];
    strada += Math.hypot(x - puntiPercorso[k - 1][0], z - puntiPercorso[k - 1][2]);
    if (strada < 3 + rnd() * 1.4) continue;
    strada = 0;
    const lato = rnd() < 0.5 ? -1 : 1, d = MEZZA_STRISCIA + MARGINE + 0.6 + rnd() * 0.8;
    lati.push([x - dz * d * lato, z + dx * d * lato]);
  }
  for (const [x, z] of lati) if (libero(x, z, 0.3)) gruppi.push([x, z]);
}
// EIN-3328: la vegetazione è fatta di modelli CC0 veri (Quaternius e Kenney), uno InstancedMesh per ogni
// pezzo di modello (foglie, fiori, tronco): ogni tipo di pianta costa pochi disegni anche se ce ne sono centinaia.
// I posti si scelgono qui, subito; le piante si montano in costruisci(), quando i modelli sono caricati.
const FIORI_VIVI = ['#E9A3B5', '#F2D16B', '#F4F0E6', '#B79AD8', '#F0A766', '#F6C1CF'].map((h) => new THREE.Color(h));
const FOGLIE = ['#5E6A28', '#6B752D', '#7B8240', '#8A963F', '#525C1D', '#97A04A'].map((h) => new THREE.Color(h));
const posti = { cespugli: [], cespugliFioriti: [], ciuffi: [], fiori: [], alberi: [], lampioni: [] };
const occupati = LIV.decorazioni.map((d) => [d.x, d.z, Math.max(0.5, d.altezza * 0.3)]);   // [x, z, raggio]
const lontanoDa = (x, z, r) => occupati.every(([ox, oz, or]) => Math.hypot(ox - x, oz - z) > or + r);
{
  const vicino = (cx, cz, r, raggio = 0.15) => {
    for (let k = 0; k < 12; k++) {
      const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * r, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
      if (libero(x, z, 0.15, raggio)) return [x, z];
    }
    return null;
  };
  for (const [cx, cz] of gruppi) {
    const nc = 4 + Math.floor(rnd() * 4);
    for (let k = 0; k < nc; k++) {
      const s = 0.35 + rnd() * 0.35, p = vicino(cx, cz, 0.9, s * 0.6 + 0.05);
      if (p) (rnd() < 0.3 ? posti.cespugliFioriti : posti.cespugli).push([...p, s]);
    }
    for (let k = 0; k < 12; k++) { const p = vicino(cx, cz, 1.4); if (p) posti.ciuffi.push([...p, 0.14 + rnd() * 0.1]); }
    const nf = 6 + Math.floor(rnd() * 5);
    for (let k = 0; k < nf; k++) { const p = vicino(cx, cz, 1.3); if (p) posti.fiori.push([...p, 0.3 + rnd() * 0.15]); }
  }
  // prati fioriti: macchie di 12-20 fiori dove c'è posto, una ogni 12 m²
  for (let k = 0; k < Math.round(AREA / 30); k++) {
    const [cx, cz] = puntoLibero();
    const n = 8 + Math.floor(rnd() * 7);
    for (let q = 0; q < n; q++) { const p = vicino(cx, cz, 0.9); if (p) posti.fiori.push([...p, 0.28 + rnd() * 0.15]); }
  }
  // ciuffi d'erba sparsi anche sulla terra (3 ogni 10 m², luce.md)
  for (let k = 0; k < Math.round(AREA * 0.3); k++) { const [x, z] = puntoLibero(); posti.ciuffi.push([x, z, 0.15 + rnd() * 0.1]); }

  // un tetto fisso per ogni tipo di pianta, uguale in tutti i livelli: oltre, la scena non resta a 60 immagini al secondo.
  // Se i posti sono di più, se ne tiene una parte presa a caso, sparsa su tutto il plastico.
  const TETTO = { cespugli: 110, cespugliFioriti: 18, fiori: 180, ciuffi: 450 };
  for (const [k, max] of Object.entries(TETTO)) {
    const l = posti[k];
    for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    l.length = Math.min(l.length, max);
  }
  // boschetti: alberi di 5 tipi lungo i bordi e nei posti larghi, mai davanti ai binari visti dalla camera
  const TIPI = ['kenney-tree_oak.glb', 'kenney-tree_default.glb', 'kenney-tree_cone.glb', 'quaternius-birch-tree.glb', 'quaternius-autumn-tree.glb'];
  const prova = (x, z) => {
    const alto = 2.2 + rnd() * 1.5, r = alto * 0.22;
    if (posti.alberi.length >= 24 || !libero(x, z, 0.35, r) || !lontanoDa(x, z, r + 0.5) || copreStrada(x, z, alto, r)) return;
    posti.alberi.push([x, z, alto, TIPI[Math.floor(rnd() * TIPI.length)]]);
    occupati.push([x, z, r]);
  };
  for (let x = PLASTICO.x0 + 1.0; x < PLASTICO.x1 - 0.8; x += 1.7 + rnd() * 1.2) {
    prova(x, PLASTICO.z0 + 1.0 + rnd() * 1.4);
    prova(x + 0.6, PLASTICO.z0 + 2.4 + rnd() * 1.4);
    prova(x + 0.3, PLASTICO.z1 - 1.0 - rnd() * 1.0);
  }
  for (let z = PLASTICO.z0 + 1.5; z < PLASTICO.z1 - 1.0; z += 1.7 + rnd() * 1.2) {
    prova(PLASTICO.x0 + 1.0 + rnd() * 1.6, z);
    prova(PLASTICO.x1 - 1.0 - rnd() * 1.6, z + 0.5);
  }
  for (let k = 0; k < Math.round(AREA / 30); k++) { const [x, z] = puntoLibero(); if (distanzaPercorso(x, z) > 2.5) prova(x, z); }

  // lampioni lungo i binari, dalla parte lontana dalla camera
  // al massimo 6 lampioni, sparsi su tutto il percorso
  let strada = 0, lungo = 0;
  for (let k = 1; k < puntiPercorso.length; k++) lungo += Math.hypot(puntiPercorso[k][0] - puntiPercorso[k - 1][0], puntiPercorso[k][2] - puntiPercorso[k - 1][2]);
  const passoLampioni = Math.max(8, lungo / 6.5);
  for (let k = 1; k < puntiPercorso.length && posti.lampioni.length < 6; k++) {
    const [x, y, z, dx, dz] = puntiPercorso[k];
    strada += Math.hypot(x - puntiPercorso[k - 1][0], z - puntiPercorso[k - 1][2]);
    if (strada < passoLampioni || y > 0.05) continue;
    const lato = dx > 0 ? -1 : 1, d = MEZZA_STRISCIA + 0.75;   // la normale che va verso −z
    const lx = x - dz * d * lato, lz = z + dx * d * lato;
    if (lz > z - 0.2 || dentroIngombri(lx, lz, 0.4) || distanzaBordo(lx, lz) < 0.4 || !lontanoDa(lx, lz, 0.6)) continue;
    if (distanzaCentro(lx, lz) < MEZZA_STRISCIA + 0.5 || copreStrada(lx, lz, 1.7, 0.1)) continue;
    posti.lampioni.push([lx, lz]);
    occupati.push([lx, lz, 0.4]);
    strada = 0;
  }
}

// un modello diventa una lista di pezzi (geometria con la trasformazione del file dentro, materiale):
// base a y 0, alto 1, centrato in x e z, così la scala è l'altezza in metri
function pezziModello(obj, misura = 'alto') {
  obj.updateMatrixWorld(true);
  const lista = [], box = new THREE.Box3();
  obj.traverse((o) => {
    if (!o.isMesh) return;
    const geo = o.geometry.clone().applyMatrix4(o.matrixWorld);
    geo.computeBoundingBox(); box.union(geo.boundingBox);
    lista.push({ geo, mat: o.material });
  });
  if (!lista.length) return [];
  const alto = (misura === 'largo' ? Math.max(box.max.x - box.min.x, box.max.z - box.min.z) : box.max.y - box.min.y) || 1;
  for (const p of lista) {
    p.geo.translate(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2);
    p.geo.scale(1 / alto, 1 / alto, 1 / alto);
    p.geo.computeVertexNormals();
  }
  return lista;
}
// mette tante copie di un modello: un InstancedMesh per pezzo, con le stesse matrici.
// variabili: { nomeMateriale: colori } → ogni copia prende un colore a caso per quel pezzo
function piantaTutti(obj, lista, { variabili = {}, colori = {}, ombre = true, piega = 0.0524, largo = 1, alza = 0, quote = null } = {}) {
  if (!lista.length) return;
  const pezzi = pezziModello(obj);
  const matrici = [], o = new THREE.Object3D();
  for (const [i, [x, z, s]] of lista.entries()) {
    const k = largo * (0.85 + rnd() * 0.3);
    o.position.set(x, (quote ? quote[i] : altezza(x, z) - 0.03) + alza, z);
    o.rotation.set(0, rnd() * Math.PI * 2, 0);
    o.scale.set(s * k, s * (0.9 + rnd() * 0.2), s * k);
    o.updateMatrix(); matrici.push(o.matrix.clone());
  }
  const scelte = lista.map(() => rnd());
  for (const { geo, mat } of pezzi) {
    const m2 = mat.clone();
    m2.roughness = 1; m2.metalness = 0;
    if (colori[mat.name]) m2.color.set(colori[mat.name]);
    else if (m2.map) m2.map = smorzaTexture(m2.map);
    else smorzaColore(m2.color);
    const palette = variabili[mat.name];
    if (palette) m2.color.set('#FFFFFF');
    if (piega) vento(m2, piega);
    const m = new THREE.InstancedMesh(geo, m2, lista.length);
    matrici.forEach((mx, i) => {
      m.setMatrixAt(i, mx);
      if (palette) m.setColorAt(i, palette[Math.floor(scelte[i] * palette.length)]);
    });
    m.castShadow = ombre; m.receiveShadow = true;
    scene.add(m);
  }
}
function vegetazione(mod) {
  // cespugli, fiori e ciuffi senza ombra portata (per la fluidità): sotto hanno l'ombra di contatto
  piantaTutti(mod['quaternius-bush-a.glb'], posti.cespugli, { variabili: { Green: FOGLIE }, largo: 1.3, ombre: false });
  piantaTutti(mod['quaternius-bush-flowers.glb'], posti.cespugliFioriti, { largo: 1.0, ombre: false });
  piantaTutti(mod['quaternius-flowers.glb'], posti.fiori, { variabili: { Cyan: FIORI_VIVI, Yellow: FIORI_VIVI }, ombre: false });
  // ciuffo: tre fili a cono in un solo pezzo (un filo d'erba vero è proprio così)
  const fili = [];
  for (let k = 0; k < 3; k++) {
    const g = new THREE.ConeGeometry(0.12, 1, 4);
    g.translate(0, 0.5, 0); g.rotateZ((k - 1) * 0.35); g.rotateY(k * 2.1);
    fili.push(g);
  }
  const ciuffo = new THREE.Mesh(mergeGeometries(fili), new THREE.MeshStandardMaterial({ color: '#FFFFFF', name: 'filo' }));
  piantaTutti(ciuffo, posti.ciuffi, { variabili: { filo: FOGLIE }, largo: 0.35, ombre: false });
  for (const tipo of new Set(posti.alberi.map((a) => a[3]))) {
    const lista = posti.alberi.filter((a) => a[3] === tipo);
    const kenney = /kenney/.test(tipo);
    piantaTutti(mod[tipo], lista, {
      variabili: kenney ? { leafsGreen: FOGLIE } : {},
      // l'albero d'autunno resta arancione vivo (smorzato diventava beige come la sabbia)
      colori: kenney ? { woodBark: COLORI_AMBIENTE.woodBark } : /autumn/.test(tipo) ? { Orange: '#D9873C', LightOrange: '#EBB04B', Wood: '#6F5A4F' } : {},
      piega: /cone/.test(tipo) ? 0.0175 : 0.026, largo: 1,
    });
  }
  for (const [x, z, s] of [...posti.cespugli, ...posti.cespugliFioriti]) ombraContatto(x, z, s * 1.5, s * 1.5, 0.6);
  for (const [x, z, alto] of posti.alberi) ombraContatto(x, z, alto * 0.25, alto * 0.25, 0.6);

  // lo stagno: ninfee sull'acqua, canne e sassi sulla riva, una panchina che guarda l'acqua
  if (STAGNO) {
    const ninfee = [], canne = [], sassi = [];
    for (let k = 0; k < 5; k++) {
      const a = rnd() * Math.PI * 2, d = 0.15 + rnd() * 0.45;
      ninfee.push([STAGNO.x + Math.cos(a) * d * STAGNO.rx, STAGNO.z + Math.sin(a) * d * STAGNO.rz, 0.13 + rnd() * 0.05]);
    }
    for (let k = 0; k < 26; k++) {
      const a = rnd() * Math.PI * 2, d = 0.95 + rnd() * 0.25, x = STAGNO.x + Math.cos(a) * d * STAGNO.rx, z = STAGNO.z + Math.sin(a) * d * STAGNO.rz;
      (k % 3 ? canne : sassi).push([x, z, k % 3 ? 0.3 + rnd() * 0.25 : 0.1 + rnd() * 0.08]);
    }
    const o = new THREE.Object3D(), ninfea = pezziModello(mod['quaternius-lilypad.glb'], 'largo');
    for (const { geo, mat } of ninfea) {
      const m2 = mat.clone(); smorzaColore(m2.color);
      const m = new THREE.InstancedMesh(geo, m2, ninfee.length);
      ninfee.forEach(([x, z, s], i) => {
        o.position.set(x, 0.072, z); o.rotation.set(0, rnd() * 6.3, 0); o.scale.setScalar(s * 2.4); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
      });
      m.receiveShadow = true; scene.add(m);
    }
    piantaTutti(mod['quaternius-tall-grass.glb'], canne, { largo: 0.6, ombre: false });
    piantaTutti(mod['quaternius-rock-small.glb'], sassi, { largo: 1.2, piega: 0 });
    const panca = mod['quaternius-bench.glb'];
    if (panca) {
      smorzaModello(panca); ombreSu(panca, 1);
      const z = STAGNO.z + STAGNO.rz * 1.45, x = STAGNO.x + 0.3;
      if (distanzaPercorso(x, z) > 0.6 && distanzaBordo(x, z) > 0.4) {
        const h = new THREE.Box3().setFromObject(panca).getSize(new THREE.Vector3()).y || 1;
        panca.scale.multiplyScalar(0.55 / h);
        panca.position.set(x, altezza(x, z) - 0.02, z);
        panca.rotation.y = Math.PI;
        scene.add(panca);
        fermi.push(panca);
        ombraContatto(x, z, 0.9, 0.4, 0.5);
      }
    }
  }
}

// ---------- i lampioni (EIN-3328): la sera la lampada si accende, con un alone e una pozza di luce a terra ----------
const texLuce = (() => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64;
  const ctx = cv.getContext('2d'); const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(cv);
})();
function accendiLampione(obj) {
  if (!TRAMONTO) return;
  obj.updateMatrixWorld(true);
  obj.traverse((o) => {
    if (!o.isMesh || !o.material || o.material.name !== 'Light') return;
    o.material = o.material.clone();
    o.material.color.set(C.lampada); o.material.emissive.set(C.lampada); o.material.emissiveIntensity = 1.4;
    const c = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());
    const alone = new THREE.Sprite(new THREE.SpriteMaterial({ map: texLuce, color: C.lampada, transparent: true, opacity: 0.85,
      blending: THREE.AdditiveBlending, depthWrite: false }));
    alone.position.copy(c); alone.scale.setScalar(0.9);
    alone.raycast = () => {};   // è solo luce: non copre niente (e lo strumento delle foto non deve vederla)
    scene.add(alone);
    const pozza = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: texLuce, color: C.lampada, transparent: true, opacity: 0.35,
        blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    pozza.position.set(c.x, altezza(c.x, c.z) + 0.02, c.z); pozza.scale.set(2.6, 1, 2.6);
    pozza.raycast = () => {};
    scene.add(pozza);
  });
}
function lampioni(modello) {
  if (!modello) return;
  const h = new THREE.Box3().setFromObject(modello).getSize(new THREE.Vector3()).y || 1;
  for (const [x, z] of posti.lampioni) {
    const l = modello.clone(true);
    l.scale.multiplyScalar(1.7 / h);
    l.position.set(x, altezza(x, z) - 0.03, z);
    l.rotation.y = rnd() < 0.5 ? 0 : Math.PI;
    smorzaModello(l); ombreSu(l);
    l.traverse((q) => { if (q.isMesh) q.castShadow = false; });   // palo sottile: basta l'ombra di contatto
    scene.add(l);
    accendiLampione(l);
    fermi.push(l);
    ombraContatto(x, z, 0.3, 0.3, 0.5);
  }
}

// ---------- il vento: cespugli, ciuffi e fiori si piegano di lato di ±3°, un'onda che va da sinistra a destra ----------
// (movimenti.md, 8): respiro di 6 s (1,8 s andata, 4,2 s ritorno), la fase dipende da x. Si fa nella scheda video:
// ogni punto si sposta di lato quanto è alto sopra la base della pianta.
function vento(mat, piega = 0.0524) {
  // piega: di quanto si sposta di lato un punto per ogni metro sopra la base (0,0524 = 3°)
  mat.customProgramCacheKey = () => 'vento' + piega;
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTempo = tempoFondo;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTempo;')
      .replace('#include <project_vertex>', `
        vec4 mvPosition = vec4( transformed, 1.0 );
        #ifdef USE_INSTANCING
          mvPosition = instanceMatrix * mvPosition;
          float alto = mvPosition.y - instanceMatrix[3].y;
          float f = mod(uTempo - instanceMatrix[3].x * 0.25, 6.0);
          float r = f < 1.8 ? (1.0 - cos(3.14159265 * f / 1.8)) * 0.5 : 1.0 - (1.0 - cos(3.14159265 * (f - 1.8) / 4.2)) * 0.5;
          mvPosition.x += alto * ${piega.toFixed(4)} * (2.0 * r - 1.0);
        #endif
        mvPosition = modelViewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;`);
  };
}
// ---------- le ombre delle nuvole: 4 macchie morbide (6-10 m, opacità 0,08) che scorrono a 0,3 m/s verso destra ----------
const NUVOLE = [[0.1, 0.3, 3.4], [0.45, 0.75, 4.6], [0.7, 0.15, 3.0], [0.9, 0.6, 5.0]];   // posto in x e z (0-1 del plastico), raggio
function ombreNuvole(mat) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTempo = tempoFondo;
    sh.uniforms.uPlastico = { value: new THREE.Vector4(PLASTICO.x0, PLASTICO.z0, PLASTICO.x1 - PLASTICO.x0, PLASTICO.z1 - PLASTICO.z0) };
    sh.uniforms.uNuvole = { value: NUVOLE.map(([x, z, r]) => new THREE.Vector3(x, z, r)) };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vMondo;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMondo = (modelMatrix * vec4(transformed, 1.0)).xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vMondo;\nuniform float uTempo;\nuniform vec4 uPlastico;\nuniform vec3 uNuvole[4];')
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>
        float ombraN = 0.0;
        float giro = uPlastico.z + 20.0;
        for (int i = 0; i < 4; i++) {
          float x = uPlastico.x - 10.0 + mod(uNuvole[i].x * giro + 0.3 * uTempo, giro);
          float z = uPlastico.y + uNuvole[i].y * uPlastico.w;
          vec2 d = (vMondo - vec2(x, z)) / vec2(uNuvole[i].z, uNuvole[i].z * 0.7);
          ombraN = max(ombraN, 1.0 - smoothstep(0.35, 1.0, length(d)));
        }
        gl_FragColor.rgb *= 1.0 - 0.08 * ombraN;`);
  };
}

// ---------- modelli .glb: un solo caricatore ----------
const loader = new GLTFLoader();
// Se un modello non si carica non mettiamo cubi grigi: compare un riquadro di errore (EIN-3286)
// con il nome del file, per l'adulto che prepara il gioco; il pezzo mancante resta vuoto.
const mancanti = [];
function riquadroErrore(percorso) {
  mancanti.push(percorso);
  let box = document.getElementById('errore-modelli');
  if (!box) {
    box = document.createElement('div');
    box.id = 'errore-modelli';
    box.setAttribute('role', 'alert');
    Object.assign(box.style, {
      position: 'fixed', left: '50%', top: '24px', transform: 'translateX(-50%)', padding: '14px 18px',
      background: '#FAF3DD', border: '3px solid #B1422F', borderRadius: '14px', color: '#3B2F27',
      font: '14px/1.4 system-ui, sans-serif', boxShadow: '0 6px 18px rgba(0,0,0,.25)', zIndex: 10, maxWidth: '80vw',
    });
    document.body.appendChild(box);
  }
  box.innerHTML = '<div style="font-size:28px;text-align:center;color:#B1422F">⚠</div>' +
    mancanti.map((m) => `<div><code>${m.replace(/[<>&]/g, '')}</code></div>`).join('');
}
function carica(percorso) {
  return new Promise((ok) => {
    loader.load(percorso, (g) => ok(g.scene), undefined, () => {
      console.error('Modello mancante:', percorso);
      riquadroErrore(percorso);
      ok(new THREE.Group());
    });
  });
}
function ombreSu(obj, roughness) {
  obj.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true; o.receiveShadow = true;
      if (o.material && 'roughness' in o.material && roughness !== undefined) {
        o.material.roughness = roughness; o.material.metalness = 0;
      }
    }
  });
}
// ---------- colori dei modelli smorzati verso i toni caldi di Sandcastle (EIN-3284) ----------
// meno saturi del 30% e spostati un poco verso il caldo della terra; vale per i colori dei materiali
// e per le texture (la colormap di Kenney è una sola per binari e treno)
const CALDO = new THREE.Color(C.terreno);
function smorzaColore(c) {
  const hsl = {}; c.getHSL(hsl, THREE.SRGBColorSpace);
  c.setHSL(hsl.h, hsl.s * 0.7, hsl.l * 0.96, THREE.SRGBColorSpace);
  return c.lerp(CALDO, 0.08);
}
const textureSmorzate = new Map();
function smorzaTexture(t) {
  if (!t || !t.image) return t;
  if (textureSmorzate.has(t.image)) return textureSmorzate.get(t.image);
  const img = t.image, w = img.width, h = img.height;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d'); ctx.drawImage(img, 0, 0);
  const dati = ctx.getImageData(0, 0, w, h); const c = new THREE.Color();
  for (let i = 0; i < dati.data.length; i += 4) {
    c.setRGB(dati.data[i] / 255, dati.data[i + 1] / 255, dati.data[i + 2] / 255, THREE.SRGBColorSpace);
    smorzaColore(c); c.convertLinearToSRGB();
    dati.data[i] = c.r * 255; dati.data[i + 1] = c.g * 255; dati.data[i + 2] = c.b * 255;
  }
  ctx.putImageData(dati, 0, 0);
  const n = new THREE.CanvasTexture(cv);
  for (const k of ['flipY', 'wrapS', 'wrapT', 'magFilter', 'minFilter', 'colorSpace', 'channel']) n[k] = t[k];
  textureSmorzate.set(t.image, n);
  return n;
}
function smorzaModello(obj, salta = {}) {
  obj.traverse((o) => {
    if (!o.isMesh) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      if (!m || salta[m.name] || m.userData.smorzato) continue;
      m.userData.smorzato = true;
      if (m.map) m.map = smorzaTexture(m.map);
      else if (m.color) smorzaColore(m.color);
      m.needsUpdate = true;
    }
  });
}

// ---------- il treno crema (EIN-3284) ----------
// Il modello Kenney prende i colori dalla colormap (grigio-azzurri, e un blu acceso sul tetto e sui vetri).
// Leggo il colore sotto ogni triangolo e lo cambio, un colore pieno per triangolo:
//   grigio chiaro (fianchi) e blu acceso sdraiato (tetto) → crema #F4EEDF
//   blu acceso in piedi (vetri dei finestrini) e grigi scuri (vetro del muso) → #5B6B7A
//   grigio medio (fascia bassa, cornici, porta) → crema scuro #DCCFB8, la striscia tenue
function coloraTreno(obj) {
  obj.traverse((o) => {
    if (!o.isMesh || !o.material || !o.material.map || !o.geometry.attributes.uv) return;
    const img = o.material.map.image, w = img.width, h = img.height;
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d', { willReadFrequently: true }); ctx.drawImage(img, 0, 0);
    const px = ctx.getImageData(0, 0, w, h).data;
    const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    const uv = geo.attributes.uv, n = uv.count, colori = new Float32Array(n * 3);
    const corpo = new THREE.Color(C.treno), striscia = new THREE.Color(C.trenoStriscia), vetro = new THREE.Color(C.finestrini);
    const c = new THREE.Color(), hsl = {}, A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3();
    for (let t = 0; t < n; t += 3) {
      const u = (uv.getX(t) + uv.getX(t + 1) + uv.getX(t + 2)) / 3, v = (uv.getY(t) + uv.getY(t + 1) + uv.getY(t + 2)) / 3;
      const x = Math.min(w - 1, Math.max(0, Math.floor(u * w))), y = Math.min(h - 1, Math.max(0, Math.floor(v * h)));
      const k = (y * w + x) * 4;
      const croma = (Math.max(px[k], px[k + 1], px[k + 2]) - Math.min(px[k], px[k + 1], px[k + 2])) / 255;
      c.setRGB(px[k] / 255, px[k + 1] / 255, px[k + 2] / 255, THREE.SRGBColorSpace); c.getHSL(hsl, THREE.SRGBColorSpace);
      const pos = geo.attributes.position;
      A.fromBufferAttribute(pos, t); B.fromBufferAttribute(pos, t + 1); D.fromBufferAttribute(pos, t + 2);
      const ny = Math.abs(B.sub(A).cross(D.sub(A)).normalize().y);
      const scelto = croma > 0.3 ? (ny > 0.6 ? corpo : vetro) : hsl.l >= 0.8 ? corpo : hsl.l >= 0.65 ? striscia : vetro;
      for (let q = t; q < t + 3; q++) { colori[q * 3] = scelto.r; colori[q * 3 + 1] = scelto.g; colori[q * 3 + 2] = scelto.b; }
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colori, 3));
    o.geometry = geo;
    o.material = new THREE.MeshStandardMaterial({ color: '#FFFFFF', vertexColors: true, roughness: 0.55, metalness: 0 });
  });
}

// colori degli alberi Kenney (ambiente.md)
const COLORI_AMBIENTE = { leafsGreen: '#525C1D', woodBark: '#6F5A4F' };
function coloraAmbiente(obj) {
  obj.traverse((o) => {
    if (o.isMesh) {
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of mats) if (m && COLORI_AMBIENTE[m.name]) { m.color.set(COLORI_AMBIENTE[m.name]); m.roughness = 1; m.metalness = 0; }
    }
  });
}

const M = './modelli/';   // dentro la cartella gioco: basta pubblicare solo «gioco» (EIN-3286)
const treno = new THREE.Group();
scene.add(treno);

function pancia(lunga) {
  // striscia magnetica rossa con la lettera N sui fianchi (magneti.md, 5a e 5b; N e S da EIN-3327)
  const g = new THREE.Group();
  const corpo = new THREE.Mesh(new RoundedBoxGeometry(1.40, 0.14, lunga, 2, 0.05), ravviva(opaco(C.rosso, 0.8)));
  corpo.position.y = 0.07; corpo.castShadow = true;
  g.add(corpo);
  // lettera in piedi sul fianco, alta 0,10 (la pancia è alta 0,14); si legge dritta da fuori, da tutti e due i lati
  const segno = geoLettera('rosso', 0.10, 0.024, 0.012);
  const lettera = opaco(coloreLettera('rosso'), 0.6);
  const n = Math.max(1, Math.floor(lunga / 0.8));
  const plus = new THREE.InstancedMesh(segno, lettera, n * 2);
  const o = new THREE.Object3D(); let i = 0;
  for (let k = 0; k < n; k++) for (const lato of [-1, 1]) {
    o.position.set(lato * 0.706, 0.07, (k - (n - 1) / 2) * 0.8);
    o.rotation.y = lato * Math.PI / 2;
    o.updateMatrix(); plus.setMatrixAt(i++, o.matrix);
  }
  g.add(plus);
  // per il cancello (gioco): colore e segni si cambiano senza rifare la pancia
  g.userData = { corpo, plus, polo: 'rosso', geoPiu: segno, geoMeno: geoLettera('azzurro', 0.10, 0.024, 0.012) };
  return g;
}

// ---------- lettere N e S (EIN-3327, decisione del 15/12) ----------
// Le calamite hanno i poli nord e sud: «+» e «−» erano i segni dell'elettricità. Rosso = N, azzurro = S.
// Le lettere sono forme piene in rilievo, disegnate nel piano x-y (alte «alto», tratto «tratto», spesse «spesso»).
// N e S restano uguali se girate di mezzo giro: si leggono dai due lati del binario.
function geoLettera(polo, alto, tratto, spesso) {
  const h = alto / 2, t = tratto;
  const forme = [];
  if (polo === 'rosso') {
    const w = alto * 0.40, k = t * 1.7;   // mezza larghezza; k = di quanto il tratto obliquo scende lungo le aste
    const s = new THREE.Shape([[-w, -h], [-w + t, -h], [-w + t, h - k], [w - t, -h], [w, -h], [w, h], [w - t, h], [w - t, -h + k], [-w + t, h], [-w, h]]
      .map(([x, y]) => new THREE.Vector2(x, y)));
    forme.push(s);
  } else {
    // S = due archi di anello: quello in alto apre a destra, quello in basso a sinistra
    const R = h / 2 + t / 4, r = R - t, sett = (cy, da, a, oraria) => {
      const s = new THREE.Shape();
      s.absarc(0, cy, R, da, a, oraria);
      s.absarc(0, cy, r, a, da, !oraria);
      return s;
    };
    const g = Math.PI / 180;
    forme.push(sett(h - R, 25 * g, 270 * g, false), sett(-h + R, 90 * g, -155 * g, true));
  }
  const geo = new THREE.ExtrudeGeometry(forme, { depth: spesso, bevelEnabled: false, curveSegments: 14 });
  geo.translate(0, 0, -spesso / 2);
  return geo;
}
// sopra un disco (magnete, cancello): la lettera sta sdraiata, con la testa verso −z, cioè lontano dalla camera.
// «sotto» = la faccia sotto del magnete: è già girata di mezzo giro attorno a x, così a metà capriola si legge dritta.
function geoSegno(polo, alto = 0.40, sotto = false) {
  const g = geoLettera(polo, alto, alto * 0.22, 0.02).rotateX(-Math.PI / 2);
  return sotto ? g.rotateX(Math.PI) : g;
}
const altroPolo = (polo) => (polo === 'rosso' ? 'azzurro' : 'rosso');
const coloreForte = (polo) => (polo === 'rosso' ? C.rosso : C.azzurro);
const coloreScuro = (polo) => (polo === 'rosso' ? C.rossoScuro : C.azzurroScuro);
// EIN-3327: al tramonto la luce arancio toglie il blu (nel canale blu arriva il 36% della luce del giorno) e l'azzurro
// dei magneti sembrava grigio. Ai pezzi colorati del gioco (magneti, pancia, cancelli) si aggiunge una luce propria
// (emissive) pari alla luce che manca rispetto al giorno: così rosso e azzurro si vedono come di giorno.
const MANCA_AL_TRAMONTO = (() => {
  const cielo = new THREE.Color(C.cielo), sol = new THREE.Color(C.sole), cieloT = new THREE.Color('#F2B58C'), solT = new THREE.Color('#FFC7A3');
  const g = LUCE_SOLE * Math.sin(rad(60)), t = LUCE_SOLE * Math.sin(rad(40));
  const canale = (k) => Math.max(0, (cielo[k] * LUCE_AMBIENTE + sol[k] * g - cieloT[k] * LUCE_AMBIENTE - solT[k] * t) / Math.PI);
  return new THREE.Color(canale('r'), canale('g'), canale('b'));   // colori lineari, come in three.js
})();
function ravviva(mat) {
  if (!TRAMONTO) return mat;
  mat.emissive.copy(mat.color).multiply(MANCA_AL_TRAMONTO); mat.emissiveIntensity = 1;
  return mat;
}

// ---------- magnete (magneti.md 1a-1e, 2a-2c) ----------
// cilindro basso diviso in due metà (raggio 0,42, alto 0,24), spigoli arrotondati di 0,03
const mezzoMagnete = (() => {
  const pr = [new THREE.Vector2(0, 0), new THREE.Vector2(0.42, 0), new THREE.Vector2(0.42, 0.09)];
  for (let k = 1; k <= 4; k++) { const a = (k / 4) * Math.PI / 2; pr.push(new THREE.Vector2(0.39 + 0.03 * Math.cos(a), 0.09 + 0.03 * Math.sin(a))); }
  pr.push(new THREE.Vector2(0, 0.12));
  return new THREE.LatheGeometry(pr, 40);
})();
// EIN-3306: nel livello 10 la camera è lontana e i magneti si leggevano poco (a 1280 × 720, con 1,4, da 25 a 33 pixel,
// contro i 43 del livello 1). Con 2,3 vanno da 40 a 54 pixel. Si allargano solo disco e segno (x e z): l'altezza resta 0,24,
// come in magneti.md, così il treno vola alla stessa quota. Il raggio diventa 0,97: resta dentro la sua cella di 4 m
// (il pezzo vicino comincia a 2 m dal centro) e lontano da decorazioni e altre righe (almeno 3 m).
const LARGO_MAGNETE_10 = 2.3;
// EIN-3311: anche nei livelli 6, 8 e 9 la camera è lontana (a 1280 × 720, con scala 1, da 22 a 29 pixel).
// Stessa regola del livello 10: si allargano solo disco e segno. Il numero per livello è in LARGO_MAGNETE.
// EIN-3462: anche nei livelli 5 e 7 il raggio era sotto i 18 pixel (5: da 15,1 a 18,2; 7: da 13,6 a 16,2).
// Con 1,3 e 1,4 il magnete più piccolo arriva a circa 19 pixel. Stessa regola: si allargano solo disco e segno.
// EIN-3470: anche nei livelli 3 e 4 il raggio era sotto i 19 pixel (3: da 16,3 a 16,6; 4: da 15,7 a 18,5).
// Con 1,2 e 1,3 il magnete più piccolo supera i 19 pixel. Stessa regola: si allargano solo disco e segno.
const LARGO_MAGNETE = { 3: 1.2, 4: 1.3, 5: 1.3, 6: 1.85, 7: 1.4, 8: 1.85, 9: 1.85, 10: LARGO_MAGNETE_10 };
const scalaMagnete = () => LARGO_MAGNETE[numeroLivello] || 1;
function magnete(p) {
  // il gruppo sta sulla base (y del foglio: 0,10 o 1,10), girato come il binario:
  // così la capriola (quando arriverà la logica) è attorno all'asse di traverso al binario
  const g = new THREE.Group();
  g.position.set(p.x, p.y, p.z);
  g.rotation.y = rad(p.rot);
  const corpo = new THREE.Group();   // il pezzo che si girerà: centro a metà altezza
  corpo.position.y = 0.12;
  // Revisione di Valerio su EIN-3262, punto 3: nel livello 10 i magneti erano piccoli (circa 20 pixel).
  // Lì sono più larghi del 40% (raggio 0,42 → 0,59); l'altezza resta 0,24, così la pancia del treno
  // si appoggia e vola alla stessa quota di prima.
  if (scalaMagnete() !== 1) corpo.scale.set(scalaMagnete(), 1, scalaMagnete());   // EIN-3306 e EIN-3311 (vedi sopra)
  const sopra = new THREE.Mesh(mezzoMagnete, ravviva(opaco(coloreForte(p.polo), 0.8)));
  const sotto = new THREE.Mesh(mezzoMagnete, ravviva(opaco(coloreScuro(altroPolo(p.polo)), 0.8)));
  sotto.rotation.x = Math.PI;
  const segnoSu = new THREE.Mesh(geoSegno(p.polo), opaco(coloreLettera(p.polo), 0.6)); segnoSu.position.y = 0.13;
  const segnoGiu = new THREE.Mesh(geoSegno(altroPolo(p.polo), 0.40, true), opaco(coloreLettera(altroPolo(p.polo)), 0.6)); segnoGiu.position.y = -0.13;
  // La lettera sta sempre dritta verso la camera (testa verso −z del mondo), anche nei binari che vanno su e giù
  // (prima, EIN-3266, il «−» di traverso sembrava una «I»). A riposo il corpo ha rotazione 0 (la capriola
  // finisce a 0), quindi basta togliere il giro del gruppo.
  segnoSu.rotation.y = -rad(p.rot); segnoGiu.rotation.y = -rad(p.rot);
  for (const m of [sopra, sotto, segnoSu, segnoGiu]) { m.castShadow = true; m.receiveShadow = true; corpo.add(m); }
  // EIN-3401: i segni sono sottili e stanno appoggiati sul disco: la loro ombra non si vedeva, costava 2 disegni per magnete
  segnoSu.castShadow = false; segnoGiu.castShadow = false;
  g.add(corpo);
  g.userData = { magnete: p.magnete, polo: p.polo, bloccato: p.bloccato, corpo, sopra, sotto, segnoSu, segnoGiu, base: p.y, x: p.x, z: p.z };
  g.userData.campo = effetti.campo(corpo, p.polo, rnd() * 6);   // 6 linee del campo che respirano (campo.md, 3)
  scene.add(g);
  if (p.bloccato) {
    // lucchetto sempre verso la camera (+z del mondo), anche nelle righe che vanno a sinistra
    const l = new THREE.Group();
    l.position.set(p.x, p.y, p.z + 0.46 * scalaMagnete());
    const grigio = opaco(C.lucchetto, 0.8);
    const scatola = new THREE.Mesh(new RoundedBoxGeometry(0.20, 0.16, 0.08, 2, 0.03), grigio);
    scatola.position.y = 0.20;
    const arco = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.02, 8, 16, Math.PI), opaco(C.lucchetto, 0.6));
    arco.position.y = 0.28;
    for (const m of [scatola, arco]) { m.castShadow = true; l.add(m); }
    scene.add(l);
    g.userData.lucchetto = l;
  }
  return g;
}

// ---------- cancello che cambia polo (magneti.md 4a-4c) ----------
function cancello(p) {
  const g = new THREE.Group();
  g.position.set(p.x, p.y, p.z);
  g.rotation.y = rad(p.rot);
  const crema = opaco(C.cremaPezzi, 0.8);
  for (const lato of [-1, 1]) {
    const pil = new THREE.Mesh(new RoundedBoxGeometry(0.25, 2.0, 0.25, 2, 0.06), crema);
    pil.position.set(lato * 0.95, 1.0, 0);
    pil.castShadow = true; pil.receiveShadow = true;
    g.add(pil);
  }
  // arco: mezzo toro a ponte sopra il binario, nel piano di traverso; colore = pancia dopo il cancello
  const arco = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.12, 12, 32, Math.PI), ravviva(opaco(coloreForte(p.arco), 0.8)));
  arco.position.y = 2.0;
  arco.castShadow = true;
  g.add(arco);
  scene.add(g);
  cancelli.push({ x: p.x, y: p.y, z: p.z, arco });
  // disco con il segno, in cima all'arco (y 3,17 dal piano), girato verso la camera e inclinato come lei
  const disco = new THREE.Group();
  disco.position.set(p.x, p.y + 3.07 + 0.22, p.z);
  disco.rotation.x = rad(40);   // la normale del disco guarda in su di 50°, come la camera
  const d = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 28), opaco(C.crema, 0.6));
  const s = new THREE.Mesh(geoSegno(p.arco, 0.26), p.arco === 'azzurro' ? opaco(C.letteraS, 0.6) : ravviva(opaco(coloreForte(p.arco), 0.6)));   // S blu scuro (EIN-3358)
  s.position.y = 0.035;
  d.castShadow = true;
  disco.add(d, s);
  scene.add(disco);
}

// ---------- stazione di partenza e di arrivo (binari.md) ----------
const scacchi = (() => {
  const cv = document.createElement('canvas'); cv.width = 4; cv.height = 3;
  const ctx = cv.getContext('2d');
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { ctx.fillStyle = (i + j) % 2 ? C.scacchiScuro : C.crema; ctx.fillRect(i, j, 1, 1); }
  const t = new THREE.CanvasTexture(cv); t.magFilter = t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();
function stazione(p) {
  const arrivo = p.tipo === 'stazione-arrivo';
  const g = new THREE.Group();
  g.position.set(p.x, p.y, p.z);
  g.rotation.y = rad(p.rot);
  if (p.specchiata) g.scale.x = -1;   // nelle righe verso sinistra la banchina resta dietro il binario
  const crema = opaco(C.cremaPezzi, 0.9), legno = opaco(C.legno, 0.9);
  const pezzi = [];
  const banchina = new THREE.Mesh(new RoundedBoxGeometry(1.2, 0.5, 4.0, 2, 0.06), crema);
  banchina.position.set(1.35, 0.25, 2); pezzi.push(banchina);
  for (const z of [1, 3]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.3, 12), legno);
    col.position.set(1.8, 0.5 + 1.15, z); pezzi.push(col);
  }
  const tetto = new THREE.Mesh(new RoundedBoxGeometry(1.6, 0.12, 3.2, 2, 0.06), opaco(arrivo ? C.tettoArrivo : C.tettoPartenza, 0.9));
  tetto.position.set(1.2, 2.86, 2); pezzi.push(tetto);
  // panchina 0,90 × 0,40 × 0,35: la metto lunga lungo il binario, perché di traverso (0,90) uscirebbe
  // dalla banchina, che è larga 1,20 e ha la panchina a x 1,6
  const panca = new THREE.Mesh(new RoundedBoxGeometry(0.35, 0.40, 0.90, 2, 0.05), legno);
  panca.position.set(1.6, 0.5 + 0.2, 2); pezzi.push(panca);
  if (arrivo) {
    const resp = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.6, 0.3, 2, 0.05), legno);
    resp.position.set(0, 0.4, 3.85); pezzi.push(resp);
    for (const x of [-0.35, 0.35]) {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.15, 14), crema);
      c.rotation.x = Math.PI / 2; c.position.set(x, 0.4, 3.85 - 0.15 - 0.075); pezzi.push(c);
    }
    const palo = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.6, 10), opaco(C.crema, 0.8));
    palo.position.set(1.8, 0.5 + 0.8, 3.6); pezzi.push(palo);
    const bandiera = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.4, 0.02), new THREE.MeshStandardMaterial({ map: scacchi, roughness: 0.9, metalness: 0 }));
    // la bandierina ondeggia dal palo (movimenti.md, 8): un perno sul palo, la bandierina 0,3 m più in là
    const perno = new THREE.Group(); perno.position.set(1.8, 1.9, 3.6);
    bandiera.position.set(-0.3, 0, 0); bandiera.castShadow = true; perno.add(bandiera);
    g.add(perno);
    fondo.push((t) => { perno.rotation.y = rad(6) * (2 * respiro(t, 2.2) - 1); });
    // la festa al posto dei coriandoli: passeggeri e capostazione, fuori dai pezzi fermi perché si muovono
    const gente = creaFestaStazione({ fischio: () => {
      audio.suona('S05');
      const q = sullaStrada(treno3.s);
      effetti.sbuffo(q.x, q.y + 1.9, q.z);
    } });
    gente.gruppo.position.copy(g.position); gente.gruppo.rotation.copy(g.rotation); gente.gruppo.scale.copy(g.scale);
    scene.add(gente.gruppo);
    arrivo3 = { g, tetto, perno, gente };
  }
  for (const m of pezzi) { m.castShadow = true; m.receiveShadow = true; g.add(m); }
  scene.add(g);
}

// ---------- la collina del tunnel (EIN-3262) ----------
// superficie esterna da z 0 (bocca) a z 4 (centro del tunnel) e faccia della bocca tra la volta (r 2,3) e il bordo
function collinaTunnel() {
  const NA = 40, NZ = 16, pos = [], col = [], idx = [];
  const larga = (z) => 3.4 + 1.2 * Math.sin((z / 4) * Math.PI / 2);   // mezza larghezza: 3,4 alla bocca, 4,6 al centro
  const alta = (z) => 3.0 + 1.0 * Math.sin((z / 4) * Math.PI / 2);    // altezza: 3,0 alla bocca, 4,0 al centro
  const gobba = (a, z) => 1 + 0.03 * Math.sin(a * 3 + z * 0.9) + 0.012 * Math.sin(a * 7 - z * 1.4);
  const sabbia = aSchermo(C.striscia), scuro = aSchermo('#5F6A2A'), chiaro = aSchermo(C.erba), k = new THREE.Color();
  const colore = (h) => {   // h: 0 in basso, 1 in cima
    if (h < 0.12) k.copy(sabbia).lerp(scuro, liscio(0.02, 0.12, h)); else k.copy(scuro).lerp(chiaro, liscio(0.3, 0.8, h));
    return [k.r, k.g, k.b];
  };
  for (let j = 0; j <= NZ; j++) {
    const z = (4 * j) / NZ;
    for (let i = 0; i <= NA; i++) {
      const a = (Math.PI * i) / NA, f = j === NZ ? 1 : gobba(a, z);   // a z 4 niente gobbe: si attacca all'altra metà
      const x = Math.cos(a) * larga(z) * f, y = Math.sin(a) * alta(z) * f;
      pos.push(x, y, z); col.push(...colore(y / 4));
    }
  }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NA; i++) {
    const a = j * (NA + 1) + i, b = a + NA + 1;
    idx.push(a, a + 1, b, a + 1, b + 1, b);
  }
  // faccia della bocca (z 0): anello tra la volta e il bordo della collina
  const base = pos.length / 3;
  for (let i = 0; i <= NA; i++) {
    const a = (Math.PI * i) / NA;
    pos.push(Math.cos(a) * 2.3, Math.sin(a) * 2.3, 0); col.push(...colore(Math.sin(a) * 2.3 / 4));
  }
  for (let i = 0; i < NA; i++) { const fuori = i, dentro = base + i; idx.push(fuori, dentro, fuori + 1, fuori + 1, dentro, dentro + 1); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

// ---------- tunnel, entrata e uscita (binari.md) ----------
function tunnel(p) {
  const g = new THREE.Group();
  g.position.set(p.x, p.y, p.z);
  g.rotation.y = rad(p.rot);
  // mezzo cilindro sdraiato lungo z: thetaStart π/2 e lunghezza π danno la metà di sopra dopo rotateX(90°)
  const mezzoTubo = (r, lato) => new THREE.CylinderGeometry(r, r, 4, 40, 1, true, Math.PI / 2, Math.PI)
    .rotateX(Math.PI / 2).translate(0, 0, 2);
  // Revisione di Valerio su EIN-3262, punto 3: il tunnel era un mezzo cilindro verde scuro e piatto.
  // Ora è una collina: la sezione è mezza ellisse, che si allarga e si alza verso il centro del tunnel
  // (z 4, dove entrata e uscita si incontrano), con piccole gobbe, i colori delle colline (sabbia in basso,
  // verde scuro e verde chiaro sopra) e una bocca di pietra.
  const prato = new THREE.Mesh(collinaTunnel(), terraColorata);
  const volta = new THREE.Mesh(mezzoTubo(2.3), new THREE.MeshStandardMaterial({ color: C.voltaTunnel, roughness: 1, metalness: 0, side: THREE.DoubleSide }));
  const bocca = new THREE.Mesh(new THREE.TorusGeometry(2.38, 0.24, 10, 40, Math.PI), rocciaTunnel);
  for (const m of [prato, volta, bocca]) { m.castShadow = true; m.receiveShadow = true; g.add(m); }
  // 3 sassi ai piedi della bocca, mai sul binario
  for (const [x, z, r] of [[-2.9, -0.35, 0.45], [3.0, -0.3, 0.35], [2.55, -0.75, 0.3]]) {
    const s = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), rocciaTunnel);
    s.scale.y = 0.6; s.position.set(x, r * 0.25, z); s.castShadow = true; s.receiveShadow = true;
    g.add(s);
  }
  scene.add(g);
  fermi.push(g);
}

// ---------- ponte (binari.md): il binario a y 1,0 + impalcato, 2 pilastri, 2 archi ----------
function ponte(p, binario) {
  const g = new THREE.Group();
  g.position.set(p.x, p.y - 1, p.z);   // p.y = 1 è l'altezza del binario sul ponte
  g.rotation.y = rad(p.rot);
  const crema = opaco(C.cremaPezzi, 0.85);
  const imp = new THREE.Mesh(new RoundedBoxGeometry(1.6, 0.2, 4.0, 2, 0.05), crema);
  imp.position.set(0, 0.9, 2);
  const parti = [imp];
  for (const z of [1, 3]) { const pil = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.8, 0.5, 2, 0.08), crema); pil.position.set(0, 0.4, z); parti.push(pil); }
  // Revisione di Valerio su EIN-3262, punto 3: il ponte sembrava sospeso, perché dalla camera i pilastri
  // stanno sotto l'impalcato e non si vedono. Ora ogni lato ha un fianco pieno fino a terra, con l'arco
  // aperto in mezzo (largo 2,2, alto 0,6): da qualunque parte si guardi, il ponte poggia sul terreno.
  const fianco = new THREE.Shape();
  fianco.moveTo(0, 0); fianco.lineTo(0.9, 0);
  fianco.absellipse(2, 0, 1.1, 0.6, Math.PI, 0, true, 0);
  fianco.lineTo(4, 0); fianco.lineTo(4, 0.85); fianco.lineTo(0, 0.85); fianco.lineTo(0, 0);
  for (const x of [-0.8, 0.62]) {
    const geo = new THREE.ExtrudeGeometry(fianco, { depth: 0.18, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 24 });
    geo.rotateY(-Math.PI / 2).translate(x + 0.18, 0, 0);   // x della forma → z del ponte
    const m = new THREE.Mesh(geo, crema); parti.push(m);
  }
  for (const m of parti) { m.castShadow = true; m.receiveShadow = true; g.add(m); }
  const b = binario.clone(true);
  b.position.y = 1 + 1;   // come tutti i file Kenney: +1
  g.add(b);
  scene.add(g);
  fermi.push(g);
}

// ---------- rampa di terra sotto salita e discesa (EIN-3262) ----------
// il profilo segue il binario (sale di 1 m in 4 m con i raccordi morbidi), 0,12 m sotto le traversine
function rampa(p) {
  const forma = new THREE.Shape();
  forma.moveTo(-0.3, 0);
  for (let k = 0; k <= 24; k++) { const t = k / 24; forma.lineTo(4 * t, Math.max(0.02, liscio(0, 1, t) - 0.12)); }
  forma.lineTo(4.3, 0.88); forma.lineTo(4.3, 0); forma.lineTo(-0.3, 0);
  const geo = new THREE.ExtrudeGeometry(forma, { depth: 1.8, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 3, curveSegments: 4 });
  geo.rotateY(-Math.PI / 2).translate(0.9, 0, 0);   // x della forma → z del pezzo; larga 1,8 attorno al binario
  const n = geo.attributes.normal, col = new Float32Array(n.count * 3), k = new THREE.Color();
  const sopra = aSchermo(C.terreno), fianco = aSchermo(C.striscia);
  for (let i = 0; i < n.count; i++) { k.copy(fianco).lerp(sopra, liscio(0.55, 0.9, n.getY(i))); col.set([k.r, k.g, k.b], i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.Mesh(geo, terraColorata);
  m.position.set(p.x, p.y, p.z);
  m.rotation.y = rad(p.rot);
  m.castShadow = true; m.receiveShadow = true;
  scene.add(m);
  fermi.push(m);
}

// ---------- colline, rialzo (livelli-3d.md, ambiente.md) ----------
function collina(f) {
  // EIN-3328: non più mezza sfera (sembrava un disco): una collina vera, con il piede largo e dolce,
  // il bordo irregolare, la cima spostata un po' indietro e due gobbe più piccole sui fianchi.
  const [lx, ly, lz] = f.numeri;
  const ANELLI = 22, SPICCHI = 56;
  const k1 = (f.x * 1.7 + f.z) % 6.28, k2 = (f.x - f.z * 1.3) % 6.28;
  const bordo = (a) => 1 + 0.08 * Math.sin(3 * a + k1) + 0.05 * Math.sin(5 * a + k2);
  const gobbe = [[0.45 * Math.cos(k1), 0.4 * Math.sin(k1), 0.28, 0.35], [0.5 * Math.cos(k2 + 2), 0.45 * Math.sin(k2 + 2), 0.22, 0.3]];
  const pos = [], idx = [];
  pos.push(0, 0, 0);
  for (let i = 1; i <= ANELLI; i++) {
    const r = i / ANELLI;
    for (let j = 0; j < SPICCHI; j++) { const a = (j / SPICCHI) * Math.PI * 2; pos.push(Math.cos(a) * r * bordo(a), 0, Math.sin(a) * r * bordo(a)); }
  }
  // altezza: profilo a campana (piede che si allarga piano), cima spostata verso il fondo (−z), più le gobbe
  for (let v = 0; v < pos.length / 3; v++) {
    const x = pos[v * 3], z = pos[v * 3 + 2];
    const d = Math.hypot(x, z + 0.12) / 1.05;
    let y = d < 1 ? Math.pow(1 - d * d, 1.7) : 0;
    for (const [gx, gz, gh, gr] of gobbe) y += gh * Math.max(0, 1 - ((x - gx) ** 2 + (z - gz) ** 2) / (gr * gr)) ** 2;
    const fuori = Math.hypot(x, z) / bordo(Math.atan2(z, x));
    pos[v * 3 + 1] = Math.min(1, y) * (1 - liscio(0.9, 1.0, fuori));
  }
  for (let j = 0; j < SPICCHI; j++) idx.push(0, 1 + ((j + 1) % SPICCHI), 1 + j);
  for (let i = 1; i < ANELLI; i++) {
    const a0 = 1 + (i - 1) * SPICCHI, a1 = 1 + i * SPICCHI;
    for (let j = 0; j < SPICCHI; j++) {
      const j2 = (j + 1) % SPICCHI;
      idx.push(a0 + j, a0 + j2, a1 + j, a0 + j2, a1 + j2, a1 + j);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  const p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  const a = aSchermo(f.colori[0]), b = aSchermo(f.colori[1]);
  const strati = f.pezzo.includes('strati');
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    // collina bassa: prato, con il bordo in basso color sabbia; collina a strati: sotto un verde, sopra l'altro
    if (strati) c.copy(a).lerp(b, liscio(0.45, 0.55, y));
    else c.copy(b).lerp(a, liscio(0.02, 0.22, y));
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.scale(lx / 2, ly, lz / 2);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, terraColorata);
  m.position.set(f.x, -0.05, f.z);
  m.castShadow = true; m.receiveShadow = true;
  scene.add(m);
  fermi.push(m);
  // sulla collina, cespugli e fiori sparsi (come nel riferimento: le colline non sono lisce)
  for (let k = 0; k < Math.round(lx * lz / 2.5); k++) {
    const an = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * 0.8;
    const x = Math.cos(an) * rr, z = Math.sin(an) * rr;
    let y = 0;
    const d = Math.hypot(x, z + 0.12) / 1.05; y = d < 1 ? Math.pow(1 - d * d, 1.7) : 0;
    for (const [gx, gz, gh, gr] of gobbe) y += gh * Math.max(0, 1 - ((x - gx) ** 2 + (z - gz) ** 2) / (gr * gr)) ** 2;
    sullaCollina.push([f.x + x * lx / 2, f.z + z * lz / 2, Math.min(1, y) * ly - 0.08, rnd() < 0.6 ? 'cespuglio' : 'fiore']);
  }
}
const sullaCollina = [];   // [x, z, y, tipo]: le piante sulle colline, messe da vegetazioneColline()
function rialzi(lista) {
  // un cubo arrotondato per cella (spigoli 0,3). I cubi vicini si allungano di 0,3 uno dentro l'altro,
  // così sopra non resta il solco degli spigoli tondi e l'altopiano sembra uno solo.
  const c = new Set(lista.map((f) => `${f.x},${f.z}`));
  const geos = [];
  for (const f of lista) {
    const [, alto] = f.numeri;
    const e = { px: c.has(`${f.x + 4},${f.z}`), nx: c.has(`${f.x - 4},${f.z}`), pz: c.has(`${f.x},${f.z + 4}`), nz: c.has(`${f.x},${f.z - 4}`) };
    const ax = 4 + (e.px ? 0.3 : 0) + (e.nx ? 0.3 : 0), az = 4 + (e.pz ? 0.3 : 0) + (e.nz ? 0.3 : 0);
    const g = new RoundedBoxGeometry(ax, alto, az, 3, 0.3);
    g.translate(f.x + ((e.px ? 0.15 : 0) - (e.nx ? 0.15 : 0)), alto / 2, f.z + ((e.pz ? 0.15 : 0) - (e.nz ? 0.15 : 0)));
    geos.push(g);
  }
  const geo = mergeGeometries(geos);
  const n = geo.attributes.normal, col = new Float32Array(n.count * 3);
  const sopra = aSchermo(C.terreno), fianco = aSchermo(C.striscia), k = new THREE.Color();
  for (let i = 0; i < n.count; i++) {
    k.copy(fianco).lerp(sopra, liscio(0.55, 0.9, n.getY(i)));
    col[i * 3] = k.r; col[i * 3 + 1] = k.g; col[i * 3 + 2] = k.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.Mesh(geo, terraColorata);
  m.castShadow = true; m.receiveShadow = true;
  scene.add(m);
  fermi.push(m);
}

// ---------- montaggio del livello ----------
const FILE_BINARI = {
  binario: 'railroad-straight.glb',
  'curva-destra': 'railroad-corner-small.glb',
  'curva-sinistra': 'railroad-corner-small.glb',
  salita: 'railroad-straight-hill-complete.glb',
  discesa: 'railroad-straight-hill-complete.glb',
};
const magneti = [];   // per la logica del gioco (EIN-3263)
const cancelli = [];
const pezziTreno = [];  // locomotiva e 1 vagone (EIN-3262): { g, dietro, lunga, pancia, ombra }
let partenzaTreno = null;

// ---------- EIN-3401: i pezzi che non si muovono mai diventano pochi disegni ----------
// Binari, ponti, tunnel, sassi, case e lampioni restano fermi per tutto il livello. Ogni loro pezzo era un
// disegno (due con l'ombra). Qui i pezzi con lo stesso materiale si uniscono in una sola geometria,
// già messa al suo posto nel mondo: la scena resta identica, ma la scheda video riceve molti meno disegni.
const fermi = [];   // gli oggetti fermi, da unire alla fine del montaggio
function unisciFermi() {
  const gruppi = new Map();
  for (const radice of fermi) {
    radice.updateMatrixWorld(true);
    radice.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || Array.isArray(o.material) || !o.visible) return;
      if (o.matrixWorld.determinant() < 0) return;   // pezzo specchiato: i triangoli girerebbero al contrario
      const g = o.geometry;
      const chiave = [o.material.uuid, o.castShadow, o.receiveShadow, o.renderOrder, !!g.index,
        Object.keys(g.attributes).sort().join(','), Object.keys(g.morphAttributes).length].join('|');
      if (!gruppi.has(chiave)) gruppi.set(chiave, []);
      gruppi.get(chiave).push(o);
    });
  }
  let prima = 0, dopo = 0;
  for (const lista of gruppi.values()) {
    prima += lista.length;
    if (lista.length < 2) { dopo += lista.length; continue; }
    const geos = lista.map((o) => {
      const g = o.geometry.clone().applyMatrix4(o.matrixWorld);
      g.groups = [];
      for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color', 'uv1', 'tangent'].includes(k)) g.deleteAttribute(k);
      return g;
    });
    const geo = mergeGeometries(geos);
    if (!geo) { dopo += lista.length; continue; }   // attributi diversi: si lasciano come sono
    const m = new THREE.Mesh(geo, lista[0].material);
    m.castShadow = lista[0].castShadow; m.receiveShadow = lista[0].receiveShadow; m.renderOrder = lista[0].renderOrder;
    m.name = 'fermi-' + (lista[0].material.name || 'pezzi');
    for (const o of lista) o.removeFromParent();
    scene.add(m);
    dopo++;
  }
  return { prima, dopo };
}

// ---------- EIN-3401: i programmi della scheda video preparati prima di partire ----------
// Su Windows la scheda video traduce ogni programma nuovo la prima volta che serve: con il treno già in
// volo era un fotogramma fermo (probabilmente quello da 133 ms del livello 1). Qui si preparano tutti prima che il gioco parta:
// anche quelli dei pezzi ancora nascosti (cuscino, puntini, coriandoli) e quelli degli effetti che
// nascono dopo (anelli, linee che attirano), con due pezzi finti tolti subito dopo.
async function preparaShader() {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(9), 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(9), 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(9), 3));   // anelli e linee hanno le normali
  const finti = [
    new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, depthTest: false }),                       // anelli
    new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, depthTest: false }),   // linee che attirano
  ].map((m) => { const f = new THREE.Mesh(geo, m); f.frustumCulled = false; scene.add(f); return f; });
  try {
    // al massimo 4 s: se la scheda video non risponde, il gioco parte lo stesso
    await Promise.race([renderer.compileAsync(scene, camera), new Promise((ok) => setTimeout(ok, 4000))]);
  } catch (e) { console.warn('preparazione dei programmi non riuscita', e); }
  // i materiali finti non si buttano: con loro la scheda video terrebbe pronti anche i loro programmi
  for (const f of finti) f.removeFromParent();
}

async function costruisci() {
  // EIN-3328: oltre alle decorazioni del foglio, i modelli della vegetazione, dei boschetti, dello stagno e dei lampioni
  const filePaesaggio = ['quaternius-bush-a.glb', 'quaternius-bush-flowers.glb', 'quaternius-flowers.glb', 'quaternius-tall-grass.glb',
    'quaternius-rock-small.glb', 'quaternius-lilypad.glb', 'quaternius-bench.glb', 'quaternius-streetlight.glb', ...posti.alberi.map((a) => a[3])];
  const fileDeco = [...new Set([...LIV.decorazioni.map((d) => d.file), ...filePaesaggio])];
  const fileBin = [...new Set(Object.values(FILE_BINARI))];
  const [loco, vagone, ...resto] = await Promise.all([
    carica(M + 'kenney-train-electric-bullet-a.glb'),
    carica(M + 'kenney-train-electric-bullet-c.glb'),
    ...fileBin.map((f) => carica(M + 'binari/' + f)),
    ...fileDeco.map((f) => carica(M + 'ambiente/' + f)),
  ]);
  const bin = Object.fromEntries(fileBin.map((f, i) => [f, resto[i]]));
  const deco = Object.fromEntries(fileDeco.map((f, i) => [f, resto[fileBin.length + i]]));
  for (const m of Object.values(bin)) { smorzaModello(m); ombreSu(m, 0.8); }

  // la vegetazione, i boschetti, lo stagno e i lampioni (EIN-3328): ogni modello è caricato una volta sola
  vegetazione(deco);
  lampioni(deco['quaternius-streetlight.glb']);

  // le forme del terreno
  for (const f of LIV.forme) if (f.pezzo.startsWith('collina')) collina(f);
  {
    const ces = sullaCollina.filter((p) => p[3] === 'cespuglio'), fio = sullaCollina.filter((p) => p[3] === 'fiore');
    piantaTutti(deco['quaternius-bush-a.glb'], ces.map(([x, z]) => [x, z, 0.35 + rnd() * 0.3]), { variabili: { Green: FOGLIE }, largo: 1.3, ombre: false, quote: ces.map((p) => p[2]) });
    piantaTutti(deco['quaternius-flowers.glb'], fio.map(([x, z]) => [x, z, 0.3 + rnd() * 0.12]), { variabili: { Cyan: FIORI_VIVI, Yellow: FIORI_VIVI }, ombre: false, quote: fio.map((p) => p[2]) });
  }
  const rialzo = LIV.forme.filter((f) => f.pezzo.startsWith('rialzo'));
  if (rialzo.length) rialzi(rialzo);
  // Revisione di Valerio su EIN-3262, punto 4: sotto la salita del livello 9 si vedeva solo l'ombra.
  // Il modello Kenney ha sotto solo i suoi piedini sottili, quindi sotto salita e discesa metto una rampa
  // di terra, larga come la striscia, dello stesso colore del rialzo (livelli 9 e 10).
  for (const p of LIV.pezzi) if (p.tipo === 'salita' || p.tipo === 'discesa') rampa(p);

  // i pezzi del percorso, uno per riga di livelli-3d.md
  let partenza = null;
  for (const p of LIV.pezzi) {
    if (FILE_BINARI[p.tipo]) {
      const b = bin[FILE_BINARI[p.tipo]].clone(true);
      b.position.set(p.x, p.y + 1, p.z);   // nel file il pezzo è 1 m più in basso
      b.rotation.y = rad(p.rot);
      scene.add(b);
      fermi.push(b);
    } else if (p.tipo === 'ponte') ponte(p, bin['railroad-straight.glb']);
    else if (p.tipo === 'magnete') magneti.push(magnete(p));
    else if (p.tipo === 'cancello') cancello(p);
    else if (p.tipo.startsWith('stazione')) stazione(p);
    else if (p.tipo.startsWith('tunnel')) tunnel(p);
    else if (p.tipo === 'treno') partenza = p;
  }

  // le decorazioni: il modello alto quanto dice il foglio, girato come dice il foglio
  const altezzaFile = {};
  let caseConFumo = 0;
  // Revisione di Valerio su EIN-3266: un albero copriva la coda del treno fermo (livelli 1 e 5).
  // Il treno (5,4 m dopo EIN-3262) sporge dalla stazione: un albero che, visto dalla camera
  // (dal lato +z, inclinata di 50°), cade sopra il treno fermo non si mette.
  function copreTreno(d) {
    if (!partenza || !/tree/.test(d.file)) return false;   // solo gli alberi, come chiede la revisione
    const a = rad(partenza.rot), dx = Math.sin(a), dz = Math.cos(a);
    const r = Math.max(0.3, 0.3 * d.altezza), tanEl = Math.tan(rad(50));
    for (let k = 0; k <= 8; k++) {
      const y = (d.altezza * k) / 8;
      // il punto dell'oggetto alto y si vede sopra il punto del suolo più lontano dalla camera
      const qx = d.x, qz = d.z - Math.max(0, y - 0.6) / tanEl;
      const u = Math.max(-2.8, Math.min(2.8, (qx - partenza.x) * dx + (qz - partenza.z) * dz));
      const dist = Math.hypot(qx - (partenza.x + u * dx), qz - (partenza.z + u * dz));
      if (dist < 0.7 + r + 0.2) return true;
    }
    return false;
  }
  for (const d of LIV.decorazioni) {
    if (copreTreno(d)) { console.info('decorazione tolta, copriva il treno:', d.file, d.x, d.z); continue; }
    const o = deco[d.file].clone(true);
    if (!(d.file in altezzaFile)) altezzaFile[d.file] = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3()).y || 1;
    // Revisione di Valerio su EIN-3262, punto 5: le casette del livello 4 erano troppo grandi.
    // Sono alte il 65% del foglio (2,6 → 1,7 m) e la base è centrata sul punto del foglio,
    // perché il punto d'origine del modello Quaternius non è al centro (una usciva dal bordo).
    const piccola = numeroLivello === 4 && /hut/.test(d.file);
    o.scale.setScalar((d.altezza * (piccola ? 0.65 : 1)) / altezzaFile[d.file]);
    o.rotation.y = rad(d.rot);
    o.position.set(d.x, altezza(d.x, d.z) - 0.03, d.z);
    if (piccola) {
      const c = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());
      o.position.x += d.x - c.x; o.position.z += d.z - c.z;
    }
    coloraAmbiente(o); smorzaModello(o, COLORI_AMBIENTE); ombreSu(o); scene.add(o);
    // EIN-3328: le chiome degli alberi Kenney hanno verdi diversi, non più tutte uguali e scure
    if (/kenney-tree/.test(d.file)) {
      const verde = FOGLIE[Math.floor(rnd() * FOGLIE.length)];
      o.traverse((q) => { if (q.isMesh && q.material?.name === 'leafsGreen') { q.material = q.material.clone(); q.material.color.copy(verde); } });
    }
    if (/streetlight/.test(d.file)) accendiLampione(o);
    // movimenti.md, 8: le chiome si piegano di ±1,5° (coni ±1°), le piante basse di ±3° con la fase che dipende da x
    if (!/tree|bush|grass|flower/.test(d.file)) fermi.push(o);   // EIN-3401: sassi, case, recinti, lampioni: fermi
    if (/tree|bush|grass|flower/.test(d.file)) {
      const gradi = /tree_cone/.test(d.file) ? 1 : /tree/.test(d.file) ? 1.5 : 3;
      const fase = /tree/.test(d.file) ? rnd() * 6 : -d.x * 0.25;
      const ry = o.rotation.y; o.rotation.order = 'ZYX';
      fondo.push((t) => { o.rotation.set(0, ry, rad(gradi) * (2 * respiro(t, fase) - 1)); });
    }
    // il fumo dei camini: nei livelli 4 e 10, dalle prime due casette del villaggio, dal colmo del tetto
    if ((numeroLivello === 4 || numeroLivello === 10) && /house|hut/.test(d.file) && caseConFumo < 2) {
      caseConFumo++;
      const b = new THREE.Box3().setFromObject(o), c = b.getCenter(new THREE.Vector3());
      effetti.camino(c.x, b.max.y + 0.1, c.z);
    }
    // ombra di contatto: un ovale largo come la base (per gli alberi: poco più del tronco)
    const dim = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());
    const base = Math.min(dim.x, dim.z) * (dim.y > 2 * Math.min(dim.x, dim.z) ? 0.4 : 1.3);
    ombraContatto(d.x, d.z, base, base, 0.6);
  }

  // il treno, fermo sopra la stazione di partenza
  if (partenza) {
    // treno senza ruote, il muso del file guarda +z: ogni pezzo è girato verso +x dentro il gruppo,
    // e il gruppo è girato come la stazione (rot 90 = verso +x).
    // Il corpo comincia sopra la pancia: 0,45 + 0,14 = 0,59 (movimenti.md)
    const ALZA_CORPO = 0.59 - 0.159;   // fondo del vagone nel file: 0,159
    const pezzi = [
      { obj: loco, lunga: 2.60, dietro: 0 },
      { obj: vagone.clone(true), lunga: 2.40, dietro: 2.9 },
    ];
    // Revisione di Valerio su EIN-3262, punto 1: con 2 vagoni il treno era lungo 8,2 m e la stazione 4 m,
    // e il muso (4,1 m oltre il centro) copriva il magnete 1, che sta sempre 4 m avanti.
    // Strada scelta: un vagone in meno. Il treno è lungo 5,4 m (muso +1,3, coda del vagone −4,1), resta
    // «fermo al centro della stazione»: la locomotiva sta 1,4 m avanti e il muso arriva a 2,7 m dal centro.
    // Tra il muso e il bordo del magnete 1 (raggio 0,42) restano 0,88 m, in tutti i 10 livelli.
    // Dal codice 3 (EIN-3263) ogni pezzo segue il binario da solo (codice 3, in fondo al file).
    partenzaTreno = partenza;
    for (const p of pezzi) {
      const ruote = [];
      p.obj.traverse((o) => { if (/^wheels/.test(o.name)) ruote.push(o); });
      ruote.forEach((r) => r.removeFromParent());
      coloraTreno(p.obj);
      ombreSu(p.obj, 0.55);
      p.obj.position.y = ALZA_CORPO - Y_PANCIA_VOLO;   // il corpo sopra la pancia
      const pa = pancia(p.lunga);
      // il pezzo guarda +z (come il file): la strada gli dà giro, pendenza e posizione
      const g = new THREE.Group();
      g.rotation.order = 'YXZ';
      g.add(p.obj, pa);
      treno.add(g);
      // sotto ogni pezzo un ovale lungo come il pezzo, che lo segue (codice 3)
      const ombra = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: '#4A3A2E', alphaMap: ovale, transparent: true, opacity: 0.3,
          depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
      ombra.scale.set(1.7, 1, p.lunga + 0.4);
      ombra.rotation.order = 'YXZ';
      ombra.renderOrder = 1;
      scene.add(ombra);
      pezziTreno.push({ g, dietro: p.dietro, dietroBase: p.dietro, lunga: p.lunga, pancia: pa, ombra });
    }
    cuscino = effetti.cuscino([2.8, 2.6]);   // campo.md, 4: 1,60 × 2,80 sotto la locomotiva, 1,60 × 2,60 sotto i vagoni
  }
  disegnaOmbreContatto();
  const uniti = unisciFermi();
  await preparaShader();
  iniziaGioco();
  window.contaPaesaggio = { ...Object.fromEntries(Object.entries(posti).map(([k, v]) => [k, v.length])), stagno: !!STAGNO, pezziFermi: uniti };   // per la prova di fluidità
  window.scenaPronta = true;   // per lo strumento delle foto: la scena è montata
}
const trenoBase = new THREE.Group();
scene.add(trenoBase);
trenoBase.add(treno);
costruisci();

// ---------- il ciclo: il treno galleggia piano (movimenti.md, movimento 2) ----------
const orologio = new THREE.Timer();
let fotogrammi = 0, inizioMisura = 0, chiamateMax = 0, inviato = false;
const misura = new URLSearchParams(location.search).has('misura');
// ?passo: il tempo va avanti solo con window.avanza(secondi): per le foto fotogramma per fotogramma (foto-animazioni.py)
const PASSO_PASSO = new URLSearchParams(location.search).has('passo');
let tFinto = 0;
renderer.info.autoReset = false;
// EIN-3401: l'ombra del sole si ridisegna un fotogramma sì e uno no. Si muovono solo il treno, i magneti e
// la bandierina: a 60 immagini al secondo l'ombra resta indietro di 1/60 di secondo, non si vede.
// Così il disegno dell'ombra (tutti i pezzi una seconda volta) costa la metà.
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
let fotogrammaOmbra = 0;
function ciclo() {
  orologio.update();
  const t = orologio.getElapsed();
  if (!PASSO_PASSO) aggiornaGioco(Math.min(0.1, orologio.getDelta()), t);
  renderer.info.reset();
  if (PASSO_PASSO || ++fotogrammaOmbra % 2 === 0) renderer.shadowMap.needsUpdate = true;
  renderer.render(scene, camera);
  if (window.contaPaesaggio) { window.contaPaesaggio.triangoli = renderer.info.render.triangles; window.contaPaesaggio.disegni = renderer.info.render.calls; }
  chiamateMax = Math.max(chiamateMax, renderer.info.render.calls);
  if (misura) {
    fotogrammi++;
    if (t > 2 && !inizioMisura) { inizioMisura = t; fotogrammi = 0; }
    if (inizioMisura && t - inizioMisura > 4) {
      // solo nel titolo della pagina, per lo strumento di misura: sullo schermo non c'è nessuna scritta
      const esito = `fps=${(fotogrammi / (t - inizioMisura)).toFixed(1)} disegni=${chiamateMax} triangoli=${renderer.info.render.triangles}`;
      if (document.title !== esito && !inviato) {
        // lo scrive anche nel registro del server locale (richiesta alla stessa pagina), una volta sola
        inviato = true;
        fetch('./?misura-esito=' + encodeURIComponent(esito)).catch(() => {});
      }
      document.title = esito;
    }
  }
  requestAnimationFrame(ciclo);
}
requestAnimationFrame(ciclo);

// =====================================================================================
// ---------- codice 3: la logica collegata alla scena (EIN-3263) ----------
// Le regole e i tempi stanno in gioco.js; qui solo tocchi, pulsanti e movimenti (movimenti.md, EIN-3255).
// Restano per i codici dopo: le 10 scenette premio e i pallini (codice 4), i suoni e le voci (codice 5),
// la piega nelle curve, i puntini, il bagliore e la camera che si muove (codice 6).
// =====================================================================================

const Y_APPOGGIATO = 0.10;   // fondo della pancia sul binario (movimenti.md)
const morbida = (u) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, u)))) / 2;
const morbidaArrivo = (u) => 1 - (1 - Math.min(1, Math.max(0, u))) ** 3;

// ---------- la strada del treno: lunghezza lungo il percorso ----------
const strada = (() => {
  const pts = [];
  for (const p of percorsoInOrdine) {
    const q = pts[pts.length - 1];
    if (q && Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 1e-4) continue;
    pts.push(p);
  }
  const s = [0];
  for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
  return { pts, s, lunga: s[s.length - 1] };
})();
// EIN-3327: il rettangolo del treno sullo schermo, in pixel veri, per non coprirlo con il riquadro della lezione
function trenoSulloSchermo() {
  const b = new THREE.Box3().setFromObject(treno);
  if (b.isEmpty()) return null;
  const r = renderer.domElement.getBoundingClientRect(), v = new THREE.Vector3();
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i < 8; i++) {
    v.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).project(camera);
    const x = r.left + (v.x + 1) / 2 * r.width, y = r.top + (1 - v.y) / 2 * r.height;
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  return { x0, y0, x1, y1 };
}
// punto della strada a distanza d: posizione, direzione e pendenza; prima e dopo la strada va dritto
function sullaStrada(d) {
  const { pts, s, lunga } = strada;
  const fuori = (i, j, extra) => {
    const a = pts[i], b = pts[j], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1;
    const dx = (b[0] - a[0]) / l, dz = (b[2] - a[2]) / l, base = extra < 0 ? a : b;
    return { x: base[0] + dx * extra, y: base[1], z: base[2] + dz * extra, dx, dz, pend: 0 };
  };
  if (d <= 0) return fuori(0, 1, d);
  if (d >= lunga) return fuori(pts.length - 2, pts.length - 1, d - lunga);
  let lo = 0, hi = s.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (s[m] <= d) lo = m; else hi = m; }
  const a = pts[lo], b = pts[hi], u = (d - s[lo]) / (s[hi] - s[lo] || 1);
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1;
  // EIN-3450: la direzione si sfuma tra un tratto e il vicino (prima saltava di 5,6° a ogni punto della curva,
  // e il vagone, che ora si allontana in curva, avrebbe tremato)
  // (anche la pendenza si sfuma allo stesso modo)
  const dir = (i) => { const p = pts[Math.max(0, Math.min(pts.length - 2, i))], q = pts[Math.max(1, Math.min(pts.length - 1, i + 1))];
    const m = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1; return [(q[0] - p[0]) / m, (q[2] - p[2]) / m, Math.atan2(q[1] - p[1], m)]; };
  const [d0x, d0z, p0] = dir(u < 0.5 ? lo - 1 : lo), [d1x, d1z, p1] = dir(u < 0.5 ? lo : lo + 1), w = u < 0.5 ? u + 0.5 : u - 0.5;
  let dx = d0x + (d1x - d0x) * w, dz = d0z + (d1z - d0z) * w;
  const m = Math.hypot(dx, dz);
  if (m > 1e-6) { dx /= m; dz /= m; } else { dx = (b[0] - a[0]) / l; dz = (b[2] - a[2]) / l; }
  return { x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, z: a[2] + (b[2] - a[2]) * u,
    dx, dz, pend: p0 + (p1 - p0) * w };
}
// la distanza sulla strada del punto più vicino a (x, y, z)
function sullaStradaDi(x, y, z) {
  let migliore = Infinity, dist = 0;
  strada.pts.forEach((p, i) => { const q = Math.hypot(p[0] - x, (p[1] - y) * 2, p[2] - z); if (q < migliore) { migliore = q; dist = strada.s[i]; } });
  return dist;
}

// ---------- stato della scena ----------
let gioco = null;
const stradaMagnete = {};      // numero → distanza sulla strada
let stradaCancelli = [];       // distanze dei cancelli, in ordine
let stradaTunnel = [];         // dove la locomotiva entra nel tunnel (per S10)
let sLocoPartenza = 0, sLocoArrivo = 0;
const treno3 = { s: 0, h: Y_APPOGGIATO, beccheggio: 0, rollio: 0, volo: 0 };  // volo: 0 appoggiato, 1 in volo
let moto = null;               // il movimento in corso del treno
const animazioni = [];         // piccole animazioni: (dt) => true quando finita

// EIN-3450: in curva la carrozza non entra mai nella locomotiva.
// Ogni pezzo segue il binario da solo, girato come il binario sotto il suo centro; la pancia è nello stesso gruppo
// della cassa, quindi gira con lei. Sul dritto tra i due pezzi ci sono 0,20 m; in curva (raggio 2 m, fino a 84°
// tra un pezzo e l'altro) gli angoli interni si toccavano. Qui il pezzo dietro resta indietro quanto basta
// perché le due «impronte» (cassa e pancia viste dall'alto, con 6 cm di margine) non si tocchino.
const MEZZA_IMPRONTA = 0.72, MARGINE_PEZZI = 0.06;
function impronta(q, mezzaLunga) {
  const lx = q.dz, lz = -q.dx;
  return [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => [q.x + q.dx * mezzaLunga * a + lx * MEZZA_IMPRONTA * b, q.z + q.dz * mezzaLunga * a + lz * MEZZA_IMPRONTA * b]);
}
// quanto si entrano due rettangoli (asse separatore): > 0 si toccano, < 0 c'è spazio
function siEntrano(A, B) {
  let min = Infinity;
  for (const P of [A, B]) for (let i = 0; i < 4; i++) {
    const p1 = P[i], p2 = P[(i + 1) % 4], nx = p2[1] - p1[1], nz = p1[0] - p2[0], l = Math.hypot(nx, nz) || 1;
    const pa = A.map((v) => (v[0] * nx + v[1] * nz) / l), pb = B.map((v) => (v[0] * nx + v[1] * nz) / l);
    min = Math.min(min, Math.min(Math.max(...pa), Math.max(...pb)) - Math.max(Math.min(...pa), Math.min(...pb)));
  }
  return min;
}
// Sulle rampe è lo stesso: se un pezzo è in pendenza e l'altro no, la cima della cassa (alta 1,65) si piega
// verso l'altro pezzo di 1,65 × seno della differenza di pendenza. Di tanto si allungano tutte e due le impronte
// (con la curva subito dopo la discesa, livello 10, la metà non bastava: 2 cm dentro).
const ALTO_CASSA = 1.65;
function distanziaPezzi() {
  for (let i = 1; i < pezziTreno.length; i++) {
    const a = pezziTreno[i - 1], p = pezziTreno[i];
    const qa = sullaStrada(treno3.s - a.dietro);
    const tocca = (d) => {
      const qp = sullaStrada(treno3.s - d), piega = ALTO_CASSA * Math.abs(Math.sin(qa.pend - qp.pend));
      return siEntrano(impronta(qa, a.lunga / 2 + 0.1 + piega), impronta(qp, p.lunga / 2 + 0.1 + piega)) > -MARGINE_PEZZI;
    };
    const base = a.dietro + (p.dietroBase - a.dietroBase);
    let d = base;
    if (tocca(d)) {
      // a passi di 5 cm fino al primo posto libero, poi si stringe (così la distanza cambia senza scatti)
      let lo = d, hi = d + 0.05;
      while (tocca(hi) && hi < base + 2) { lo = hi; hi += 0.05; }
      for (let k = 0; k < 10; k++) { const m = (lo + hi) / 2; if (tocca(m)) lo = m; else hi = m; }
      d = hi;
    }
    // quando la curva finisce il vagone si riavvicina piano (al massimo metà della strada fatta dal treno),
    // così non dà uno strappo; allontanarsi invece è subito, perché i pezzi non si tocchino mai
    const fatto = Math.abs(treno3.s - (p.sPrima ?? treno3.s));
    if (d < p.dietro && fatto < 1) d = Math.max(d, p.dietro - 0.5 * fatto);
    p.sPrima = treno3.s;
    p.dietro = d;
  }
}

function mettiTreno() {
  distanziaPezzi();
  for (const p of pezziTreno) {
    const q = sullaStrada(treno3.s - p.dietro);
    p.g.position.set(q.x, q.y + treno3.h, q.z);
    p.g.rotation.set(-q.pend + (p.dietro === 0 ? treno3.beccheggio : 0), Math.atan2(q.dx, q.dz), treno3.rollio);
    p.ombra.position.set(q.x, q.y + 0.1 + 0.012, q.z);
    p.ombra.rotation.y = Math.atan2(q.dx, q.dz);
    p.ombra.material.opacity = 0.45 - 0.15 * treno3.volo;
    // deragliato: il pezzo è fuori dai binari, coricato di lato
    const f = p.fuori;
    if (!f) continue;
    p.g.position.set(f.x, f.y, f.z);
    p.g.rotation.set(0, f.giro, f.rollio);
    p.ombra.position.set(f.x, f.terra + 0.02, f.z);
    p.ombra.rotation.y = f.giro;
  }
}

// ---------- il deragliamento (Valerio, 16/12): al magnete sbagliato il treno esce dai binari e si ribalta ----------
// Cade dalla parte di chi guarda (+z, dove non c'è la stazione); la locomotiva scivola avanti, il vagone si mette di traverso.
const T_CADUTA = 1.1;       // secondi per uscire dai binari e toccare terra
const CADUTE = [
  { lato: 1.25, avanti: 0.7, imbarda: 28, rollio: 82, salto: 0.55, dopo: 0 },
  { lato: 0.85, avanti: 0.3, imbarda: -24, rollio: 68, salto: 0.3, dopo: 0.12 },
];
function preparaCaduta() {
  const testa = sullaStrada(treno3.s);
  const px = testa.dz, pz = -testa.dx;   // di lato rispetto al binario
  const verso = Math.abs(pz) > 0.3 ? Math.sign(pz) : (Math.sign(px) * -Math.sign(testa.x) || 1);
  return pezziTreno.map((p, i) => {
    const c = CADUTE[Math.min(i, CADUTE.length - 1)], q = sullaStrada(treno3.s - p.dietro);
    const x = q.x + q.dz * verso * c.lato + q.dx * c.avanti, z = q.z - q.dx * verso * c.lato + q.dz * c.avanti;
    return { c, verso, da: { x: q.x, y: q.y + treno3.h, z: q.z, giro: Math.atan2(q.dx, q.dz) }, a: { x, z, terra: altezza(x, z) } };
  });
}
// t = secondi dall'urto; rimbalzo piccolo dopo aver toccato terra
function cadi(cadute, t) {
  cadute.forEach((k, i) => {
    const { c, verso, da, a } = k;
    const u = Math.max(0, Math.min(1, (t - c.dopo) / (T_CADUTA - c.dopo)));
    const via = morbidaArrivo(u), dopo = Math.max(0, t - T_CADUTA);
    const rimbalzo = u >= 1 && dopo < 0.45 ? Math.sin((Math.PI * dopo) / 0.225) * (1 - dopo / 0.45) : 0;
    const angolo = rad(c.rollio) * u * u - rad(7) * Math.abs(rimbalzo);
    const giu = a.terra + 0.6 * Math.sin(Math.abs(angolo));   // appoggiato sullo spigolo, non dentro il prato
    pezziTreno[i].fuori = {
      x: da.x + (a.x - da.x) * via, z: da.z + (a.z - da.z) * via,
      y: da.y + (giu - da.y) * u * u + c.salto * Math.sin(Math.PI * u) + 0.12 * Math.abs(rimbalzo),
      giro: da.giro + verso * rad(c.imbarda) * via, rollio: -verso * angolo, terra: a.terra,
    };
  });
}

// ---------- la pancia cambia polo (movimenti.md, 5) ----------
function cambiaPancia(p, polo) {
  const u = p.pancia.userData, da = new THREE.Color(coloreForte(u.polo)), a = new THREE.Color(coloreForte(polo));
  u.polo = polo;
  let t = 0, scambiato = false;
  animazioni.push((dt) => {
    t += dt;
    u.corpo.material.color.copy(da).lerp(a, Math.min(1, t / 0.25)); ravviva(u.corpo.material);
    if (!scambiato && t >= 0.12) { u.plus.geometry = polo === 'rosso' ? u.geoPiu : u.geoMeno; u.plus.material.color.set(coloreLettera(polo)); scambiato = true; }
    return t >= 0.25;
  });
}
function panciaSubito(polo) {
  for (const p of pezziTreno) {
    const u = p.pancia.userData; u.polo = polo;
    u.corpo.material.color.set(coloreForte(polo)); ravviva(u.corpo.material); u.plus.geometry = polo === 'rosso' ? u.geoPiu : u.geoMeno; u.plus.material.color.set(coloreLettera(polo));
  }
}
function bagliore(c) {
  const m = c.arco.material; m.emissive.copy(m.color);
  let t = 0;
  animazioni.push((dt) => {
    t += dt;
    m.emissiveIntensity = t < 0.3 ? 0.4 * morbida(t / 0.3) : 0.4 * (1 - morbida((t - 0.3) / 0.7));
    if (t >= 1) ravviva(m);   // al tramonto torna la luce propria (EIN-3327)
    return t >= 1;
  });
}

// ---------- il magnete gira a capriola (movimenti.md, 4) ----------
function coloraMagnete(m, polo) {
  const u = m.userData; u.polo = polo;
  u.sopra.material.color.set(coloreForte(polo)); ravviva(u.sopra.material);
  u.sotto.material.color.set(coloreScuro(altroPolo(polo))); ravviva(u.sotto.material);
  u.segnoSu.geometry = geoSegno(polo); u.segnoGiu.geometry = geoSegno(altroPolo(polo), 0.40, true);
  u.segnoSu.material.color.set(coloreLettera(polo)); u.segnoGiu.material.color.set(coloreLettera(altroPolo(polo)));
  u.campo.colora(polo);
}
function giraMagnete(m, polo) {
  const c = m.userData.corpo; let t = 0;
  effetti.puntiniGiro(m.userData.x, m.userData.base + 0.22, m.userData.z);
  animazioni.push((dt) => {
    t += dt;
    const u = Math.min(1, t / 0.5);
    c.rotation.x = Math.PI * morbida(u);
    // a metà capriola il disco sta in piedi: sporge in giù del suo raggio (0,42 × la scala). Il salto cresce con lui,
    // così anche il magnete grande del livello 10 non entra nel binario (EIN-3306). Con scala 1 resta 0,35.
    c.position.y = 0.12 + (0.35 + 0.42 * (scalaMagnete() - 1)) * Math.sin(Math.PI * u);
    if (u >= 1) { c.rotation.x = 0; c.position.y = 0.12; coloraMagnete(m, polo); return true; }
    return false;
  });
}
function lucchettoNo(m) {
  const l = m.userData.lucchetto; if (!l) return;
  let t = 0;
  animazioni.push((dt) => {
    t += dt;
    l.rotation.z = rad(8) * Math.sin((2 * Math.PI * 2 * Math.min(t, 0.3)) / 0.3);
    if (t >= 0.3) { l.rotation.z = 0; return true; }
    return false;
  });
}

// ---------- aiuti: alone e anello giallo (aiuti.md) ----------
const texAlone = (() => {
  // dal buco (raggio 0,46) al bordo (0,80): pieno, poi il bordo esterno sfuma a 0
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const ctx = cv.getContext('2d'); const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, '#FFF'); g.addColorStop(0.62, '#FFF'); g.addColorStop(1, '#000');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(cv);
})();
const geoAlone = new THREE.RingGeometry(0.46, 0.80, 48).rotateX(-Math.PI / 2);
const geoAnello = new THREE.TorusGeometry(0.55, 0.04, 12, 48).rotateX(Math.PI / 2);
function aiutiDi(m) {
  const u = m.userData;
  if (!u.alone) {
    u.alone = new THREE.Mesh(geoAlone, new THREE.MeshBasicMaterial({ color: TRAMONTO ? '#FFC7A3' : C.sole, alphaMap: texAlone,
      transparent: true, opacity: 0, depthWrite: false }));
    u.alone.position.set(u.x, u.base + 0.01, u.z); u.alone.renderOrder = 2; u.alone.visible = false;
    u.alone.scale.set(scalaMagnete(), 1, scalaMagnete());   // EIN-3306: alone e anello grandi come il magnete
    u.anello = new THREE.Mesh(geoAnello, new THREE.MeshStandardMaterial({ color: '#F2C94C', roughness: 0.5, metalness: 0, emissive: '#F2C94C', emissiveIntensity: 0.2 }));
    u.anello.position.set(u.x, u.base + 0.12, u.z); u.anello.visible = false;
    u.anello.scale.set(scalaMagnete(), 1, scalaMagnete());
    scene.add(u.alone, u.anello);
    u.voluto = 0; u.pulsa = false;
  }
  return u;
}
function alone(m, acceso) { aiutiDi(m).voluto = acceso ? 0.55 : 0; }
function anello(m, acceso, pulsa = true) { const u = aiutiDi(m); u.anello.visible = acceso; u.pulsa = acceso && pulsa; u.anello.scale.setScalar(1); }
function spegniTutto() { for (const m of magneti) { alone(m, false); anello(m, false); } }
function aggiornaAiuti(dt, t) {
  for (const m of magneti) {
    const u = m.userData; if (!u.alone) continue;
    const o = u.alone.material.opacity, passo = (0.55 / 0.6) * dt;
    u.alone.material.opacity = o < u.voluto ? Math.min(u.voluto, o + passo) : Math.max(u.voluto, o - passo);
    u.alone.visible = u.alone.material.opacity > 0.001;
    if (u.pulsa) u.anello.scale.setScalar(1 + 0.04 * (1 - Math.cos((2 * Math.PI * t) / 1.2)));
  }
}
const magneteN = (n) => magneti.find((m) => m.userData.magnete === n);

// ---------- l'interfaccia (codice 4, interfaccia.js) ----------
// EIN-3335: ?ripresa è il plastico ripreso nei quadri 16 e 17 dell'intro (intro.html lo apre in un riquadro):
// senza interfaccia, senza musica e senza voci, il tutorial non parte; il treno parte quando l'intro chiama gioco.via()
const RIPRESA = new URLSearchParams(location.search).has('ripresa');
const SENZA_INTERFACCIA = RIPRESA || new URLSearchParams(location.search).has('senzainterfaccia');   // per la foto della copertina
const vai = (q) => ui.dissolvi(1, 0.6, () => { location.search = q; });
// EIN-3333: la prima volta, prima del tutorial del livello 1 c'è l'introduzione di Einstein (intro.html);
// alla fine, o con STOP, l'intro torna qui con la stessa richiesta.
const vaiLivello = (n) => {
  const q = n === 1 && leggiSalvataggio(memoria).ultimoFatto === 0 ? '?livello=0&poi=1' : '?livello=' + n;
  if (n === 1 && memoria?.getItem('treno-maglev-3d.introVista') !== '1') {
    ui.dissolvi(1, 0.6, () => { location.href = 'intro.html?poi=' + encodeURIComponent('index.html' + q); });
  } else vai(q);
};
// ?finale=1: si torna dall'approfondimento a fine gioco, e il badge arriva subito
const FINALE = new URLSearchParams(location.search).has('finale');
function mostraBadge() {
  ui.badge(); audio.suona('S24'); setTimeout(() => audio.suona('S15'), 1000);
  // EIN-3459: come fuga-da-alcatraz/cap6.js, solo dopo il livello 10: il badge l'ha appena dato il gioco, il menu della griglia (ej.js) non lo ripete
  window.PREMIAZIONE = () => true;
}
const alMenu = () => { if (gioco) gioco.stop(); };
// ---------- l'audio (codice 5): «musica spenta» silenzia tutto ----------
const musicaAccesa = memoria?.getItem('treno-maglev-3d.musica') !== '0';
const audio = creaAudio({ acceso: musicaAccesa });
window.audioTreno = audio;   // per la prova: audioTreno.registro
audio.precarica();
if (RIPRESA) audio.parla = () => {};   // parla Einstein, nell'intro
else audio.avvia('S25');
const ui = creaInterfaccia({
  via: () => gioco && gioco.via(),
  avanti: () => gioco && gioco.avanti(),
  stop: alMenu,
  casetta: alMenu,
  rivedi: () => vai('?livello=0&poi=' + (TUTORIAL ? dopoTutorial : numeroLivello)),
  // EIN-3335: dal menu si rivede il filmato di Einstein; alla fine (o con STOP) si torna al menu
  filmato: () => ui.dissolvi(1, 0.6, () => { location.href = 'intro.html?poi=' + encodeURIComponent('index.html'); }),
  // approfondimento (utente 21/12/2026): il filmato lungo di prima, solo se il bambino ci clicca; alla fine torna al menu
  approfondimento: () => ui.dissolvi(1, 0.6, () => { location.href = 'approfondimento.html?poi=' + encodeURIComponent('index.html'); }),
  livello: vaiLivello,
  sceltaFinale: () => vai('?livello=10&scelta=1'),
  musica: (accesa) => { audio.acceso(accesa); try { memoria?.setItem('treno-maglev-3d.musica', accesa ? '1' : '0'); } catch { /* niente */ } },
  musicaAccesa,
});
if (SENZA_INTERFACCIA) document.body.querySelectorAll('button, div').forEach((d) => { d.style.visibility = 'hidden'; });
const dissolvi = (a, sec, poi) => ui.dissolvi(a, sec, poi);

// ---------- il tocco sui magneti: un cerchio invisibile di raggio 0,80 (aiuti.md) ----------
const raggio = new THREE.Raycaster(), puntatore = new THREE.Vector2(), piano = new THREE.Plane(), punto = new THREE.Vector3();
renderer.domElement.addEventListener('pointerdown', (e) => {
  if (!gioco || TUTORIAL) return;   // nel tutorial il gioco fa da solo
  puntatore.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  raggio.setFromCamera(puntatore, camera);
  let scelto = null, migliore = 0.80;
  for (const m of magneti) {
    const u = m.userData;
    piano.set(new THREE.Vector3(0, 1, 0), -(u.base + 0.12));
    if (!raggio.ray.intersectPlane(piano, punto)) continue;
    const d = Math.hypot(punto.x - u.x, punto.z - u.z);
    if (d <= migliore) { migliore = d; scelto = u.magnete; }
  }
  if (scelto != null) gioco.tocca(scelto);   // i tocchi fuori dai magneti non fanno niente
});

// ---------- il viaggio (movimenti.md, 1, 2, 3, 6) ----------
// profilo di strada: parte e frena in 1 s su 2 m, in mezzo 4 m/s; se la strada è corta, una sola curva morbida
function profilo(D) {
  if (D >= 4) {
    const corsa = (D - 4) / 4, T = 2 + corsa;
    const f = (t) => {
      if (t <= 1) return 2 * t - (2 / Math.PI) * Math.sin(Math.PI * t);
      if (t <= 1 + corsa) return 2 + 4 * (t - 1);
      const u = Math.min(1, t - 1 - corsa);
      return 2 + 4 * corsa + (2 * u + (2 / Math.PI) * Math.sin(Math.PI * u));
    };
    return { T, f };
  }
  const T = Math.max(1, D / 2);
  return { T, f: (t) => D * morbida(t / T) };
}
function partiTreno(v) {
  const arriva = v.arriva;
  const sFine = arriva ? sLocoArrivo : stradaMagnete[v.fermo];
  const D = Math.max(0, sFine - sLocoPartenza);
  // al magnete sbagliato non frena: arriva lanciato (il profilo è quello di una strada 2,5 m più lunga, tagliato sul magnete)
  const pr = profilo(arriva ? D : D + 2.5);
  let cadute = null;
  const passati = pezziTreno.map(() => 0);   // cancelli già passati da ogni pezzo
  let pancia = 'rosso';
  for (const st of stradaTunnel) st.fatto = false;
  // si stacca: whoosh, fischio di partenza, e il ronzio e il volo in loop finché vola (movimenti.md, 1 e 2)
  audio.suona('S03'); audio.suona('S05'); audio.avvia('S01'); audio.avvia('S04');
  // 3 anelli del colore della pancia pulsano sul binario sotto il treno (campo.md, 6): sotto il vagone di mezzo
  { const q = sullaStrada(treno3.s - pezziTreno[1].dietro); effetti.anelliPartenza(q.x, q.y + 0.10, q.z, 'rosso'); }
  // i magneti che ogni pezzo passerà: quando il suo centro ci passa sopra con lo stesso polo, 2 anelli (campo.md, 1)
  const sopra = magneti.map((m) => ({ m, s: stradaMagnete[m.userData.magnete] })).sort((a, b) => a.s - b.s);
  const prossimoMagnete = pezziTreno.map((p) => sopra.findIndex((x) => x.s > treno3.s - p.dietro + 0.01));
  let tira = null;   // le 4 linee che tirano giù (campo.md, 2)
  const mFermo = arriva ? null : magneteN(v.fermo);
  moto = { t: 0, fase: 'alza' };
  moto.passo = (dt) => {
    moto.t += dt;
    if (moto.fase === 'alza') {   // 1,2 s, morbida in arrivo, muso su di 1,5° a metà
      const u = Math.min(1, moto.t / 1.2);
      treno3.h = Y_APPOGGIATO + (Y_PANCIA_VOLO - Y_APPOGGIATO) * morbidaArrivo(u);
      treno3.volo = morbidaArrivo(u);
      treno3.beccheggio = -rad(1.5) * Math.sin(Math.PI * Math.min(1, u * 1.2));
      if (u >= 1) { treno3.beccheggio = 0; moto.fase = 'corre'; moto.t = 0; }
    } else if (moto.fase === 'corre') {
      const t = Math.min(pr.T, moto.t);
      const fatta = Math.min(D, pr.f(t));
      treno3.s = sLocoPartenza + fatta;
      // il magnete tira: negli ultimi 2 m il treno viene strappato giù da 0,45 a 0,10
      if (!arriva) {
        const u = Math.min(1, (fatta - (D - Math.min(2, D))) / (Math.min(2, D) || 1));
        if (u > 0) { treno3.h = Y_PANCIA_VOLO - (Y_PANCIA_VOLO - Y_APPOGGIATO) * u * u; treno3.volo = 1 - u * u; }
        // a 2 m dal magnete con il polo diverso compaiono le linee che tirano, e si tendono mentre scende
        if (u > 0 && !tira) tira = effetti.attira(() => angoliPancia(mFermo), pezziTreno[0].pancia.userData.polo, mFermo.userData.polo);
        if (tira) tira.tendi(u);
      }
      // un secondo prima di arrivare i passeggeri si girano verso il treno
      if (arriva && pr.T - t < 1) arrivo3?.gente.arriva();
      // i cancelli: ogni pezzo cambia quando il suo centro passa sotto l'arco
      pezziTreno.forEach((p, i) => {
        while (passati[i] < stradaCancelli.length && treno3.s - p.dietro >= stradaCancelli[passati[i]].s) {
          const c = stradaCancelli[passati[i]];
          if (i === 0) { pancia = altroPolo(pancia); bagliore(c.c); audio.suona('S13'); }
          let polo = 'rosso'; for (let k = 0; k <= passati[i]; k++) polo = altroPolo(polo);
          cambiaPancia(p, polo);
          passati[i]++;
        }
      });
      // i magneti dello stesso polo: 2 anelli quando il centro di un pezzo ci passa sopra
      pezziTreno.forEach((p, i) => {
        while (prossimoMagnete[i] >= 0 && prossimoMagnete[i] < sopra.length && treno3.s - p.dietro >= sopra[prossimoMagnete[i]].s) {
          const m = sopra[prossimoMagnete[i]].m.userData;
          if (m.polo === p.pancia.userData.polo) effetti.respinge(m.x, m.base, m.z, m.polo);
          prossimoMagnete[i]++;
        }
      });
      // il tunnel: S10 quando la locomotiva entra
      for (const st of stradaTunnel) if (!st.fatto && treno3.s >= st.s) { st.fatto = true; audio.suona('S10'); }
      if (arriva ? moto.t >= pr.T : fatta >= D - 1e-3 || moto.t >= pr.T) {
        moto.fase = arriva ? 'appoggia' : 'deraglia'; moto.t = 0;
        // il volo finisce: si spengono ronzio e volo; se sbaglia, urto e scintille, poi esce dai binari
        audio.ferma('S01'); audio.ferma('S04');
        if (!arriva) {
          audio.suona('S12'); audio.suona('S11');
          // la pancia tocca: le linee sfumano e partono le scintille morbide dalla cima del magnete (campo.md, 2 e 5)
          if (tira) tira.tocca();
          effetti.scintille(mFermo.userData.x, mFermo.userData.base + 0.34, mFermo.userData.z);
          treno3.h = Y_APPOGGIATO; treno3.volo = 0;
          cadute = preparaCaduta();
        }
      }
    } else if (moto.fase === 'deraglia') {
      const prima = moto.t - dt;
      cadi(cadute, moto.t);
      // il botto a terra: di nuovo il tonfo e le scintille, sotto ogni pezzo
      if (prima < T_CADUTA && moto.t >= T_CADUTA) {
        audio.suona('S12'); audio.suona('S11');
        for (const p of pezziTreno) effetti.scintille(p.fuori.x, p.fuori.terra + 0.25, p.fuori.z);
      }
      if (moto.t >= T_CADUTA + 0.7) { moto = null; gioco.trenoAttaccato(); }
    } else if (moto.fase === 'appoggia') {  // fermo in volo 1 s... qui già fermo: scende in 1 s
      const u = Math.min(1, moto.t / 1.0);
      treno3.h = Y_PANCIA_VOLO - (Y_PANCIA_VOLO - Y_APPOGGIATO) * morbida(u);
      treno3.volo = 1 - morbida(u);
      if (u >= 1) { moto = null; gioco.trenoArrivato(); }
    }
  };
}
// i 4 angoli della pancia della locomotiva (sotto, a ±0,6 di lato e ±1,2 avanti e indietro) e la cima del magnete
function angoliPancia(m) {
  const g = pezziTreno[0].g; g.updateMatrixWorld();
  const centro = new THREE.Vector3().setFromMatrixPosition(g.matrixWorld);
  const angoli = [[-0.6, -1.2], [0.6, -1.2], [-0.6, 1.2], [0.6, 1.2]].map(([x, z]) => g.localToWorld(new THREE.Vector3(x, 0, z)));
  const fuori = angoli.map((a) => new THREE.Vector3(a.x - centro.x, 0, a.z - centro.z).normalize());
  return { angoli, fuori, cima: new THREE.Vector3(m.userData.x, m.userData.base + 0.34, m.userData.z) };
}
function trenoInPartenza() {
  treno3.s = sLocoPartenza; treno3.h = Y_APPOGGIATO; treno3.volo = 0; treno3.beccheggio = 0; treno3.rollio = 0;
  for (const p of pezziTreno) p.fuori = null;
  arrivo3?.gente.azzera();
  panciaSubito('rosso');
}

// ---------- gli eventi del gioco ----------
let lezioneTeoria = [];
let voceDopo = null;
function eventi() {
  for (const e of gioco.prendiEventi()) {
    switch (e.tipo) {
      case 'gira': giraMagnete(magneteN(e.magnete), e.polo); audio.suona('S02'); break;
      case 'bloccato': lucchettoNo(magneteN(e.magnete)); audio.suona('S14'); break;
      case 'aiuti-spenti': spegniTutto(); ui.freccia(false); break;
      case 'aiuto-aloni': for (const n of e.magneti) alone(magneteN(n), true); break;
      case 'aiuto-uno': for (const m of magneti) alone(m, m.userData.magnete === e.magnete); anello(magneteN(e.magnete), true); break;
      case 'aiuto-rivedi': for (const m of magneti) if (m.userData.pulsa) anello(m, true, false); ui.freccia(true); break;
      case 'via': spegniTutto(); ui.freccia(false); partiTreno(e); break;
      case 'alone-errore': alone(magneteN(e.magnete), true); break;
      case 'torna':
        // EIN-3450: nella ripresa dell'intro (quadri 16 e 17) il velo è nascosto, quindi il salto alla stazione si vedeva.
        // Lì il treno resta attaccato al magnete fino alla fine del filmato (poi l'intro apre il gioco vero).
        if (RIPRESA) break;
        spegniTutto(); dissolvi(1, 0.6, () => { trenoInPartenza(); dissolvi(0, 0.6, () => gioco.trenoTornato()); }); break;
      case 'premio':
        // le 10 scenette di premi.md restano da fare (vedi il commento della scheda); nel tutorial il premio è piccolo, 3 s
        audio.premio(TUTORIAL ? 0 : e.livello);
        if (arrivo3) {
          // la festa in stazione e i fuochi leggeri da dietro; la camera si avvicina (movimenti.md, 7c)
          arrivo3.gente.parti();
          const tetto = arrivo3.tetto.getWorldPosition(new THREE.Vector3());
          effetti.festa(tetto.x, tetto.y + 0.06, tetto.z, TUTORIAL ? 1 : e.livello, new THREE.Vector3(tetto.x, 0, tetto.z - 3));
          // vicino alla banchina (16 m, uguale in tutti i livelli) perché la gente si veda bene; ci arriva in 1 s
          const banchina = arrivo3.gente.gruppo.localToWorld(new THREE.Vector3(0.7, 0.6, 2.2));
          muoviCamera({ d: 16 / D_CAMERA, el: 52, giro: 0, guarda: banchina }, null, 1);
        }
        if (TUTORIAL) setTimeout(() => vai('?livello=' + dopoTutorial + '&datutorial'), 3000);
        break;
      case 'lezione':
        if (TUTORIAL) break;
        lezioneTeoria = e.teoria;
        ui.lezione({ livello: e.livello, esito: e.esito, pancia: e.pancia, poloGiusto: e.poloGiusto, quale: 'caso' }, trenoSulloSchermo());
        break;
      case 'voce': audio.parla(e.codice); if (e.codice === 'V60') ui.sceltaEvidenzia('badge'); else if (e.codice === 'V61') ui.sceltaEvidenzia('approfondimento'); else if (e.codice === 'V59') ui.sceltaEvidenzia(null); if (lezioneTeoria.includes(e.codice)) ui.lezioneQuale('teoria'); break;
      case 'silenzio': if (!TUTORIAL) audio.zitto(); break;   // nel tutorial le voci le dà la scena: il VIA non le interrompe
      case 'lezione-chiusa': lezioneTeoria = []; ui.lezione(null); break;
      case 'livello':
        if (e.livello !== numeroLivello) vai('?livello=' + e.livello);
        else { audio.fermaTutto(); introCamera(); for (const m of magneti) coloraMagnete(m, e.poli[m.userData.magnete]); spegniTutto(); moto = null; trenoInPartenza(); dissolvi(0, 0.3); }
        break;
      case 'menu': audio.fermaTutto(); moto = null; spegniTutto(); ui.freccia(false); ui.lezione(null); ui.menu(true, gioco.stato().ultimoFatto); break;
      case 'fine':
        if (e.badge) {
          // utente 21/12/2026: a fine gioco si sceglie, approfondire (la lezione sui treni) o prendere subito il badge
          ui.sceglieFinale((cosa) => {
            gioco.zittisci(); audio.zitto(); ui.sceltaEvidenzia(null);   // tocchi il badge: la voce che parlava del video si ferma (utente 21/12/2026)
            if (cosa === 'approfondisci') ui.dissolvi(1, 0.6, () => { location.href = 'approfondimento.html?poi=' + encodeURIComponent('index.html?finale=1'); });
            else mostraBadge();
          });
        } else if (FINALE) mostraBadge();
        else ui.menu(true, gioco.stato().ultimoFatto);
        break;
      default: break;
    }
  }
}

// ---------- il tutorial (tutorial.md, parte 1): il gioco risolve da solo S R A F ----------
let tTutorial = -1;
function tutorial(dt) {
  if (tTutorial < 0) return;
  const t0 = tTutorial; tTutorial += dt; const t = tTutorial;
  const passa = (s) => t0 < s && t >= s;
  const [mx, my] = window.scenaGioco.schermo(2);
  // la mano entra da destra (2,5 s, in 1 s), tocca a 5,0 s, esce a 6,0 s
  if (t >= 2.5 && t < 7) {
    const entra = morbida((t - 2.5) / 1), esce = morbida((t - 6) / 0.8);
    const x = mx + (window.innerWidth - mx + 60) * (1 - entra) + (window.innerWidth - mx + 60) * esce;
    ui.mano(x, my, true, t >= 5 && t < 5.25);
  } else ui.mano(0, 0, false);
  // le voci del tutorial (tutorial.md): V01 a 0 s, V02 a 2,5 s, V03 a 6 s, V04 a 8,5 s; V05 la dice il livello dopo
  if (t0 === 0) audio.parla('V01');
  if (passa(2.5)) audio.parla('V02');
  if (passa(6.0)) audio.parla('V03');
  if (passa(8.5)) audio.parla('V04');
  if (passa(5.0)) gioco.tocca(2);
  if (passa(8.5)) gioco.via();
}

function iniziaGioco() {
  for (const m of magneti) stradaMagnete[m.userData.magnete] = sullaStradaDi(m.userData.x, m.userData.base - 0.1, m.userData.z);
  stradaCancelli = cancelli.map((c) => ({ s: sullaStradaDi(c.x, c.y - 0.1, c.z), c })).sort((a, b) => a.s - b.s);
  // il tunnel va dalla bocca d'entrata alla bocca d'uscita: il suono parte alla prima bocca che il treno incontra
  const bocche = [];
  for (const p of LIV.pezzi) if (p.tipo === 'tunnel-entrata' || p.tipo === 'tunnel-uscita') {
    const dx = Math.sin(rad(p.rot)) * 4, dz = Math.cos(rad(p.rot)) * 4;
    bocche.push(sullaStradaDi(p.x, p.y, p.z), sullaStradaDi(p.x + dx, p.y, p.z + dz));
  }
  stradaTunnel = bocche.length ? [{ s: Math.min(...bocche) - 1.3, fatto: false }] : [];   // il muso è 1,3 m davanti al centro della locomotiva
  // il treno parte con il suo centro sul centro della stazione (2 m dopo l'inizio): la locomotiva 2,8 m più avanti;
  // arriva con il muso (1,3 m davanti al centro della locomotiva) 0,3 m prima del respingente, in fondo alla strada
  sLocoPartenza = sullaStradaDi(partenzaTreno.x, partenzaTreno.y, partenzaTreno.z) + 1.4;   // EIN-3262: treno di 5,4 m
  sLocoArrivo = strada.lunga - 0.3 - 1.3;
  trenoInPartenza();
  gioco = TUTORIAL
    ? creaGioco({ livelli: [LIV], livello: 1, tutorial: true })
    : creaGioco({ livelli: LIVELLI, livello: FINALE && leggiSalvataggio(memoria).finito ? 0 : numeroLivello, memoria })   // dal video di approfondimento si torna alla fine del gioco: il badge arriva subito (utente 21/12/2026);
  mettiTreno();
  window.gioco = gioco;   // per le prove dalla console
  window.scenaGioco = { camera, magneti, schermo: (n) => { const u = magneteN(n).userData, v = new THREE.Vector3(u.x, u.base + 0.12, u.z).project(camera); return [(v.x + 1) / 2 * window.innerWidth, (1 - v.y) / 2 * window.innerHeight]; } };
  ui.livello(TUTORIAL ? 0 : numeroLivello, ultimoFatto);
  if (TUTORIAL && !RIPRESA) tTutorial = 0;
  // appena finito il tutorial: «Adesso tocca a te.» (V05, secondo 18,5 di tutorial.md)
  else if (new URLSearchParams(location.search).has('datutorial')) voceDopo = 'V05';   // dopo il «silenzio» dell'apertura
  // l'amministratore (EJ.admin(), che ej.js può caricare un attimo dopo) salta alla fine del gioco: ?scelta=1 → le due scelte, ?finale=1 → il badge
  if (!TUTORIAL && (new URLSearchParams(location.search).has('scelta') || (FINALE && !gioco.stato().finito))) {
    (async () => {
      for (let i = 0; i < 40 && !(window.EJ && window.EJ.admin); i++) await new Promise((ok) => setTimeout(ok, 100));
      if (!(window.EJ && window.EJ.admin && window.EJ.admin())) return;
      ui.menu(false, 0); gioco.provaFine(new URLSearchParams(location.search).has('scelta'));
    })();
  }
  // senza ?livello si apre il menu (interfaccia.md, punto 4.7)
  else if (Number.isNaN(livelloChiesto) && !(FINALE && gioco.stato().finito)) gioco.stop();
}

// ---------- la camera (movimenti.md, 7): 2,5 s morbida all'inizio del livello e all'arrivo ----------
let camMoto = null, introFatta = false;
function muoviCamera(a, poi, dura = 2.5) {
  camMoto = { t: 0, da: { d: cam.d, el: cam.el, giro: cam.giro, guarda: cam.guarda.clone() }, a, poi, dura };
}
function introCamera() {
  // 7a: parte più lontana (D × 1,15), più alta (55°) e girata di −8°, e arriva nella posizione di gioco
  Object.assign(cam, { d: 1.15, el: 55, giro: -8 }); cam.guarda.copy(centro);
  introFatta = false;
  if (SENZA_INTERFACCIA && !PASSO_PASSO) { Object.assign(cam, { d: 1, el: 50, giro: 0 }); camMoto = null; introFatta = true; poniCamera(); return; }
  poniCamera();
  muoviCamera({ d: 1, el: 50, giro: 0, guarda: centro.clone() }, () => { introFatta = true; });
}
function aggiornaCamera(dt) {
  if (!camMoto) return;
  camMoto.t += dt;
  const u = morbida(camMoto.t / camMoto.dura), { da, a } = camMoto;
  cam.d = da.d + (a.d - da.d) * u; cam.el = da.el + (a.el - da.el) * u; cam.giro = da.giro + (a.giro - da.giro) * u;
  cam.guarda.lerpVectors(da.guarda, a.guarda, u);
  poniCamera();
  if (camMoto.t >= camMoto.dura) { const poi = camMoto.poi; camMoto = null; if (poi) poi(); }
}

function aggiornaGioco(dt, t) {
  // il fondo si muove sempre: vento, nuvole, bandierina, fumo, linee del campo
  tempoFondo.value = t;
  for (const f of fondo) f(t);
  effetti.aggiorna(dt);
  aggiornaCamera(dt);
  if (!gioco) { ui.aggiorna(dt, t, { visibili: ['musica'], spenti: [], pulsa: null }); return; }
  // gli aiuti (15, 30, 33 s) contano solo dopo il movimento della camera (movimenti.md, 7a)
  if (introFatta) { gioco.aggiorna(dt); tutorial(dt); }
  eventi();
  if (voceDopo) { audio.parla(voceDopo); voceDopo = null; }
  if (moto) moto.passo(dt);
  arrivo3?.gente.aggiorna(dt);
  for (let i = animazioni.length - 1; i >= 0; i--) if (animazioni[i](dt)) animazioni.splice(i, 1);
  // in volo il treno galleggia: ±0,03 m ogni 2 s, e si piega di lato di ±1° un quarto d'onda dopo
  const onda = treno3.volo;
  treno.position.y = 0.03 * Math.sin((2 * Math.PI * t) / 2) * onda;
  treno3.rollio = rad(1) * Math.cos((2 * Math.PI * t) / 2) * onda;
  mettiTreno();
  if (cuscino) pezziTreno.forEach((p, i) => { const q = sullaStrada(treno3.s - p.dietro); cuscino.metti(i, q.x, q.y + 0.10, q.z, Math.atan2(q.dx, q.dz), treno3.volo, dt); });
  aggiornaAiuti(dt, t);
  // i pulsanti (interfaccia.md, punto 3): cosa si vede, cosa è spento, l'unico che pulsa
  const st = gioco.stato(), f = st.fase;
  let v;
  if (f === 'menu') v = { visibili: ['musica'], spenti: [], pulsa: null };   // nel menu il tasto STOP non fa niente: non c'è (utente 21/12/2026)
  else if (f === 'fine') v = { visibili: ['stop', 'musica'], spenti: [], pulsa: null };
  else if (TUTORIAL) v = { visibili: ['stop', 'musica', 'casetta', 'via'], spenti: ['via'], pulsa: null };
  else if (f === 'passa') v = { visibili: ['stop', 'musica', 'casetta', 'avanti', 'rivedi'], spenti: [], pulsa: 'avanti' };
  else if (f === 'pronto') {
    const rivedi = st.aiuto === 3 || st.rivedi;
    v = { visibili: ['stop', 'musica', 'casetta', 'via', ...(rivedi ? ['rivedi'] : [])], spenti: [],
      // il treno si accende: al livello 1 appena i magneti sono giusti («Ora fai partire il treno»), poi dopo 2 s fermi
      // (la correttezza non lo accende negli altri livelli: regalerebbe la risposta)
      pulsa: st.toccato && ((st.livello === 1 && st.pronto) || (st.fermi >= 2 && (!st.aiuto || st.pronto))) ? 'via' : (st.aiuto === 3 ? 'rivedi' : null) };
  } else v = { visibili: ['stop', 'musica', 'casetta', 'via', ...(st.rivedi ? ['rivedi'] : [])], spenti: ['via', 'rivedi'], pulsa: null };
  ui.aggiorna(dt, t, v);
}

// ---------- ?passo: gli strumenti per le foto (foto-animazioni.py) ----------
if (PASSO_PASSO) {
  window.avanza = (sec, fps = 60) => {
    const n = Math.round(sec * fps);
    for (let i = 0; i < n; i++) { tFinto += 1 / fps; aggiornaGioco(1 / fps, tFinto); }
    renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
  };
  window.scena3 = { renderer, scene, camera, magneti, pezziTreno, treno3, cancelli, stradaMagnete, effetti, sullaStrada, trenoSulloSchermo,
    get lungaStrada() { return strada.lunga; }, get arrivo3() { return arrivo3; }, get introFatta() { return introFatta; } };
}

// EIN-3401: per gli strumenti di misura (triangoli, disegni, tempo di disegno) anche senza ?passo
window.scena3 = window.scena3 || { renderer, scene, camera };
