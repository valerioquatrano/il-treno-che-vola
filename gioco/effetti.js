// Il treno che vola 3D · codice 6: effetti del magnete e movimenti di fondo (EIN-3266)
// Numeri da treno-maglev-3d/campo.md (EIN-3256) e movimenti.md (EIN-3255).
// Tutti gli effetti: MeshBasicMaterial trasparente, depthWrite false, fusione normale (tenui, mai lampi).
// I pezzi piccoli (puntini, scintille, coriandoli, fumo) sono 2 InstancedMesh in tutto: sfere e quadratini.
// Il tempo arriva da fuori (aggiorna(dt)): così le foto fotogramma per fotogramma sono esatte.

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const morbida = (u) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, u)))) / 2;
const morbidaArrivo = (u) => 1 - (1 - Math.min(1, Math.max(0, u))) ** 3;
const lerp = (a, b, u) => a + (b - a) * u;

// il «respiro» di Sandcastle: 6 s, sale in 1,8 s e scende in 4,2 s (movimenti.md, parte 8)
export function respiro(t, fase = 0) {
  const f = (((t + fase) % 6) + 6) % 6;
  return f < 1.8 ? morbida(f / 1.8) : 1 - morbida((f - 1.8) / 4.2);
}

export function creaEffetti({ scene, tramonto = false, coloriPolo }) {
  const CHIARO = new THREE.Color(tramonto ? '#FFC7A3' : '#FFF1DC');   // campo.md: al tramonto il chiaro è pesca
  const polo = (p) => new THREE.Color(coloriPolo[p]);
  const attive = [];   // animazioni a tempo: (dt) => true quando finite
  let tempo = 0;

  // ---------- materiale con trasparenza per ogni pezzo (attributo «alfa» delle istanze) ----------
  function materialeIstanze(sopra) {
    const m = new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, depthWrite: false, depthTest: !sopra });
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float alfa;\nvarying float vAlfa;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAlfa = alfa;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAlfa;')
        .replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a *= vAlfa;');
    };
    return m;
  }
  // un mucchio di pezzi uguali: ognuno ha posizione, giro, scala, colore e trasparenza
  function mucchio(geo, quanti, sopra = false) {
    geo.setAttribute('alfa', new THREE.InstancedBufferAttribute(new Float32Array(quanti), 1));
    const m = new THREE.InstancedMesh(geo, materialeIstanze(sopra), quanti);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.setColorAt(0, CHIARO);
    m.frustumCulled = false; m.renderOrder = sopra ? 10 : 3;
    scene.add(m);
    const pezzi = [];
    const o = new THREE.Object3D();
    let primaVuoto = false;
    return {
      nuovo(p) { if (pezzi.length < quanti) pezzi.push({ vita: 0, giro: new THREE.Euler(), ...p }); },
      aggiorna(dt) {
        for (let i = pezzi.length - 1; i >= 0; i--) {
          const p = pezzi[i]; p.vita += dt;
          if (p.vita >= p.durata) { pezzi.splice(i, 1); continue; }
          p.passo(p, dt);
        }
        // EIN-3401: si disegnano solo i pezzi vivi (count), non tutti i 420 posti con scala zero
        m.count = pezzi.length;
        m.visible = pezzi.length > 0;
        if (!pezzi.length) { if (primaVuoto) return; primaVuoto = true; } else primaVuoto = false;
        const alfa = geo.attributes.alfa;
        for (let i = 0; i < pezzi.length; i++) {
          const p = pezzi[i];
          o.position.copy(p.pos); o.rotation.copy(p.giro); o.scale.setScalar(p.scala);
          o.updateMatrix(); m.setMatrixAt(i, o.matrix);
          m.setColorAt(i, p.colore);
          alfa.array[i] = p.alfa;
        }
        m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; alfa.needsUpdate = true;
      },
    };
  }
  const sfere = mucchio(new THREE.SphereGeometry(1, 10, 8), 420);
  // le scintille nascono sotto la pancia: si disegnano sopra il treno, se no la cassa le copre (vedi foto-animazioni)
  const sfereSopra = mucchio(new THREE.SphereGeometry(1, 10, 8), 30, true);
  const quadratini = mucchio(new RoundedBoxGeometry(0.08, 0.01, 0.08, 1, 0.004), 100);

  // ---------- anelli piatti che si allargano (effetti 1 e 6) ----------
  const anelliLiberi = [];
  function anello(x, y, z, colore, r0, r1, a0, durata, dopo = 0, tuboR = 0.02) {
    // EIN-3451: gli anelli stanno sotto la pancia e il vagone li copre (depthTest: true): prima si vedevano attraverso la cassa
    const m = anelliLiberi.pop() || new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, depthTest: true }));
    m.material.color.copy(colore); m.material.opacity = 0; m.visible = false; m.renderOrder = 10;
    m.position.set(x, y, z);
    scene.add(m);
    let t = -dopo;
    attive.push((dt) => {
      t += dt;
      if (t < 0) return false;
      const u = Math.min(1, t / durata);
      m.visible = true;
      // l'anello si rifà a ogni fotogramma: così il tubo resta dello spessore giusto mentre si allarga
      const r = lerp(r0, r1, morbidaArrivo(u));
      m.geometry.dispose();
      m.geometry = new THREE.TorusGeometry(r, tuboR, 6, 64).rotateX(Math.PI / 2);
      m.material.opacity = a0 * (1 - u);
      if (u >= 1) { m.visible = false; scene.remove(m); anelliLiberi.push(m); return true; }
      return false;
    });
  }

  // ---------- linee curve con i colori dei vertici (effetti 2 e 3) ----------
  function tubo(punti, raggio, daColore, aColore, segmenti = 20, giri = 5) {
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punti), segmenti, raggio, giri, false);
    const n = g.attributes.position.count, col = new Float32Array(n * 3), c = new THREE.Color();
    for (let i = 0; i <= segmenti; i++) {
      c.copy(daColore).lerp(aColore, i / segmenti);
      for (let j = 0; j <= giri; j++) { const k = (i * (giri + 1) + j) * 3; col[k] = c.r; col[k + 1] = c.g; col[k + 2] = c.b; }
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return g;
  }

  // ---------- 3. linee del campo: 6 per magnete, figlie del pezzo che gira ----------
  const campi = [];
  function geoCampo(sopra, sotto) {
    const pezzi = [];
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3 + Math.PI / 6, c = Math.cos(a), s = Math.sin(a);
      // dal bordo della faccia di sopra (r 0,30, y 0,34) fuori fino a r 0,75 (y 0,22) e dentro nel fianco basso (r 0,42, y 0,12)
      // (y qui è dal centro del magnete, che sta a 0,22: +0,12 sopra, −0,10 in basso)
      const pt = [[0.30, 0.12], [0.55, 0.10], [0.75, 0.0], [0.62, -0.08], [0.42, -0.10]].map(([r, y]) => new THREE.Vector3(r * c, y, r * s));
      pezzi.push(tubo(pt, 0.012, sopra, sotto, 16, 4));
    }
    return unisci(pezzi);
  }
  function unisci(geos) {
    // unione semplice: posizioni, colori e indici (tutte hanno gli stessi attributi)
    const g = new THREE.BufferGeometry();
    const pos = [], col = [], ind = []; let base = 0;
    for (const q of geos) {
      pos.push(...q.attributes.position.array); col.push(...q.attributes.color.array);
      for (const i of q.index.array) ind.push(i + base);
      base += q.attributes.position.count; q.dispose();
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(ind);
    return g;
  }
  function campo(corpo, poloSopra, fase) {
    const altro = poloSopra === 'rosso' ? 'azzurro' : 'rosso';
    const m = new THREE.Mesh(geoCampo(polo(poloSopra), polo(altro)),
      new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, opacity: 0.25 }));
    m.renderOrder = 2;
    corpo.add(m);
    const c = { m, fase };
    campi.push(c);
    return {
      // dopo la capriola il pezzo torna dritto e i colori si scambiano: le linee si scambiano con lui
      colora(nuovo) { const a = nuovo === 'rosso' ? 'azzurro' : 'rosso'; m.geometry.dispose(); m.geometry = geoCampo(polo(nuovo), polo(a)); },
    };
  }

  // ---------- 1. respinge: 2 anelli del colore del polo, nello spazio tra magnete e pancia ----------
  function respinge(x, base, z, p) {
    const y = base - 0.10 + 0.40;   // y 0,40 quando il binario è a 0,10
    anello(x, y, z, polo(p), 0.42, 1.40, 0.60, 0.6, 0, 0.02);
    anello(x, y, z, polo(p), 0.42, 1.40, 0.60, 0.6, 0.15, 0.02);
  }

  // ---------- 6. anelli che pulsano 3 volte sul binario quando il treno si alza ----------
  function anelliPartenza(x, base, z, p) {
    for (let k = 0; k < 3; k++) anello(x, base - 0.10 + 0.12, z, polo(p), 0.50, 1.20, 0.50, 0.4, k * 0.4, 0.025);
  }

  // ---------- 2. attira: 4 linee dagli angoli della pancia alla cima del magnete ----------
  // punti(): { angoli: [4 Vector3], cima: Vector3, fuori: [4 Vector3 unitari] } ogni fotogramma
  function attira(punti, poloPancia, poloMagnete) {
    // EIN-3451: le linee stanno solo tra la pancia e il magnete: la cassa le copre (depthTest: true).
    // Prima si disegnavano sopra tutto e sul tetto della locomotiva si vedeva una X grigia.
    const mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, depthTest: true, opacity: 0 });
    const linee = [0, 1, 2, 3].map(() => { const l = new THREE.Mesh(new THREE.BufferGeometry(), mat); l.renderOrder = 10; scene.add(l); return l; });
    const da = polo(poloPancia), a = polo(poloMagnete);
    let t = 0, tesa = 0, tocca = -1;
    const ctl = {
      tendi(u) { tesa = Math.min(1, Math.max(0, u)); },          // 0 = molle (piega 0,15), 1 = tesa
      tocca() { if (tocca < 0) tocca = 0; },
    };
    attive.push((dt) => {
      t += dt;
      const P = punti();
      const piega = 0.15 * (1 - morbida(tesa));
      linee.forEach((l, i) => {
        const p0 = P.angoli[i], p2 = P.cima;
        const mezzo = p0.clone().lerp(p2, 0.5).addScaledVector(P.fuori[i], piega);
        l.geometry.dispose();
        l.geometry = tubo([p0, mezzo, p2], 0.015, da, a, 16, 5);
      });
      // compaiono in 0,3 s, salgono fino a 0,7 mentre scende, sfumano in 0,3 s quando la pancia tocca
      if (tocca < 0) mat.opacity = Math.min(1, t / 0.3) * lerp(0.35, 0.7, tesa);
      else { tocca += dt; mat.opacity = 0.7 * (1 - Math.min(1, tocca / 0.3)); }
      if (tocca >= 0.3) { for (const l of linee) { l.geometry.dispose(); scene.remove(l); } mat.dispose(); return true; }
      return false;
    });
    return ctl;
  }

  // ---------- 5. scintille morbide: 6 puntini a ventaglio dalla cima del magnete ----------
  function scintille(x, y, z) {
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + 0.3, v = 0.6 + 0.4 * ((k * 0.37) % 1);
      const vel = new THREE.Vector3(Math.cos(a) * v * 0.7, v * 0.75, Math.sin(a) * v * 0.7);
      sfereSopra.nuovo({ pos: new THREE.Vector3(x, y, z), vel, durata: 0.6, scala: 0.04, colore: CHIARO, alfa: 0.9,
        passo(p, dt) { p.vel.y -= 1.5 * dt; p.pos.addScaledVector(p.vel, dt); p.alfa = 0.9 * (1 - p.vita / 0.6); } });
    }
  }

  // ---------- puntini chiari intorno al magnete che gira (movimenti.md, 4): 5 puntini, 0,5 s ----------
  function puntiniGiro(x, y, z) {
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 + 0.4;
      sfere.nuovo({ pos: new THREE.Vector3(x + Math.cos(a) * 0.5, y, z + Math.sin(a) * 0.5), a, durata: 0.5, scala: 0.035, colore: CHIARO, alfa: 0.8,
        passo(p, dt) { p.pos.x += Math.cos(p.a) * 0.3 * dt; p.pos.z += Math.sin(p.a) * 0.3 * dt; p.pos.y += 0.2 * dt; p.alfa = 0.8 * (1 - p.vita / 0.5); } });
    }
  }

  // ---------- 4. cuscino d'aria sotto ogni pezzo del treno ----------
  const texOvale = (() => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 64;
    const ctx = cv.getContext('2d'); const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, '#FFF'); g.addColorStop(0.45, '#999'); g.addColorStop(1, '#000');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(cv);
  })();
  const LARGO_CUSCINO = 2.4, OPACO_CUSCINO = 0.30;   // campo.md: 1,60 e 0,18 (corretti dopo le foto)
  function cuscino(lunghezze) {
    const pezzi = lunghezze.map((lungo) => {
      // campo.md dice 1,60 di largo: sotto un treno largo 1,40 non si vede. Qui è 2,40 (0,5 m fuori per lato), vedi la scheda
      const m = new THREE.Mesh(new THREE.PlaneGeometry(LARGO_CUSCINO, lungo).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: CHIARO, alphaMap: texOvale, transparent: true, opacity: 0, depthWrite: false }));
      m.renderOrder = 2; m.visible = false; scene.add(m);
      return { m, lungo, acceso: 0, prossimo: 0, lato: 1 };
    });
    return {
      // ogni fotogramma: centro del pezzo (y del binario sotto), direzione, quanto vola (0-1), onda (0-1)
      metti(i, x, yBinario, z, giro, volo, dt) {
        const p = pezzi[i];
        const voluto = volo > 0.02 ? 1 : 0;   // compare in 0,3 s quando si stacca, sparisce in 0,3 s quando si appoggia
        p.acceso = voluto > p.acceso ? Math.min(1, p.acceso + dt / 0.3) : Math.max(0, p.acceso - dt / 0.3);
        p.m.visible = p.acceso > 0;
        p.m.position.set(x, yBinario - 0.10 + 0.27, z);
        p.m.rotation.y = giro;
        const onda = 1 + 0.05 * Math.sin((2 * Math.PI * tempo) / 2);   // cresce e cala del 5% con l'ondeggio
        p.m.scale.set(onda, 1, onda);
        p.m.material.opacity = OPACO_CUSCINO * p.acceso;
        if (p.acceso < 1) { p.prossimo = 0; return; }
        // puntini: 2 ogni 0,5 s (uno per lato), scivolano di lato di 0,3 m in 1 s e sfumano: 4 sempre in vista
        p.prossimo -= dt;
        if (p.prossimo > 0) return;
        p.prossimo += 0.5;
        const dx = Math.cos(giro), dz = -Math.sin(giro), fx = Math.sin(giro), fz = Math.cos(giro);
        for (const lato of [-1, 1]) {
          const lungo = (Math.random() - 0.5) * p.lungo * 0.7;
          sfere.nuovo({ pezzo: p, lato, lungo, sx: 0, durata: 1, scala: 0.035, colore: CHIARO, alfa: 0.7,
            passo(q) {
              const u = q.vita;   // 1 s
              const c = q.pezzo.m.position, g = q.pezzo.m.rotation.y;
              const ax = Math.cos(g), az = -Math.sin(g), bx = Math.sin(g), bz = Math.cos(g);
              const lat = q.lato * (0.75 + 0.3 * morbidaArrivo(u));   // nascono appena fuori dal fianco e scivolano di 0,3 m
              q.pos.set(c.x + ax * lat + bx * q.lungo, c.y, c.z + az * lat + bz * q.lungo);
              q.alfa = 0.7 * (1 - u) * q.pezzo.acceso;
            }, pos: new THREE.Vector3(x + dx * 0.25 * lato + fx * lungo, yBinario + 0.17, z + dz * 0.25 * lato + fz * lungo) });
        }
      },
    };
  }

  // ---------- 7a. coriandoli dal tetto della stazione di arrivo ----------
  const COLORI_FESTA = ['#FAF3DD', '#F2C94C', '#9DB08A', '#E8B9B0'].map((h) => new THREE.Color(h));
  // EIN-3451: i coriandoli escono da un punto solo del tetto, uno dopo l'altro in 0,3 s (prima tutti nello stesso
  // fotogramma, sparsi su tutto il tetto), e sono grandi il 60% in più (quadratini di 0,13 m invece di 0,08)
  function coriandoli(x, y, z, quanti = 40) {
    for (let k = 0; k < quanti; k++) {
      let attesa = (0.3 * k) / quanti;
      attive.push((dt) => { attesa -= dt; if (attesa > 0) return false; unCoriandolo(x, y, z, k); return true; });
    }
  }
  function unCoriandolo(x, y, z, k) {
    {
      const a = Math.random() * Math.PI * 2, apre = 0.25 + Math.random() * 0.35, v = 1.5 + Math.random();
      quadratini.nuovo({
        pos: new THREE.Vector3(x + (Math.random() - 0.5) * 0.1, y, z + (Math.random() - 0.5) * 0.1),
        vel: new THREE.Vector3(Math.cos(a) * apre, v, Math.sin(a) * apre),
        durata: 4, scala: 1.6, colore: COLORI_FESTA[k % 4], alfa: 1, fase: Math.random() * 6, giroY: Math.random() * 6,
        passo(p, dt) {
          if (p.vel.y > -0.4) p.vel.y -= 1.25 * dt;          // salgono fino a circa 4,5 m, poi...
          else p.vel.y = -0.4;                               // ...scendono piano a 0,4 m/s
          p.vel.x *= 1 - 0.8 * dt; p.vel.z *= 1 - 0.8 * dt;
          p.pos.addScaledVector(p.vel, dt);
          const ondeggio = THREE.MathUtils.degToRad(20) * Math.sin(p.vita * 3 + p.fase);   // ±20°, come foglie
          p.giro.set(ondeggio, p.giroY + p.vita * 0.6, ondeggio * 0.6);
          p.pos.x += Math.cos(p.vita * 3 + p.fase) * 0.15 * dt;
          p.alfa = p.vita < 3 ? 1 : 1 - (p.vita - 3);
        },
      });
    }
  }

  // ---------- 7b. fuochi leggeri: una pallina sale, poi si apre in un cerchio di puntini ----------
  const COLORI_FUOCHI = ['#F2C94C', '#FAF3DD', '#9DB08A'].map((h) => new THREE.Color(h));
  function fuoco(x, y0, z, colore, puntini = 16) {
    const c = COLORI_FUOCHI[colore % 3];
    sfere.nuovo({ pos: new THREE.Vector3(x, y0, z), durata: 1.2, scala: 0.10, colore: c, alfa: 0.8,
      passo(p) { p.pos.y = lerp(y0, 6, morbidaArrivo(p.vita / 1.2)); } });
    attive.push(((t) => (dt) => {
      t += dt;
      if (t < 1.2) return false;
      for (let k = 0; k < puntini; k++) {
        const a = (k / puntini) * Math.PI * 2;
        // il cerchio sta in piedi, di fronte alla camera: si apre in x e in y
        sfere.nuovo({ pos: new THREE.Vector3(x, 6, z), a, durata: 1.5, scala: 0.05, colore: c, alfa: 0.8,
          passo(p) {
            const r = 1.2 * morbidaArrivo(Math.min(1, p.vita / 1.0));
            p.pos.set(x + Math.cos(p.a) * r, 6 + Math.sin(p.a) * r - 0.5 * (p.vita / 1.5), z);
            p.alfa = 0.8 * (1 - p.vita / 1.5);
          } });
      }
      return true;
    })(0));
  }
  function festa(x, yTetto, z, livello, dietro) {
    // a 2,5 s, 3,5 s e 4,5 s del movimento 6 = 0,5, 1,5 e 2,5 s dopo l'inizio della festa
    const quanti = livello === 10 ? 32 : 16;
    [0.5, 1.5, 2.5].forEach((dopo, k) => {
      let t = -dopo;
      attive.push((dt) => { t += dt; if (t < 0) return false; fuoco(dietro.x + (k - 1) * 1.6, 1.5, dietro.z, k, quanti); return true; });
    });
  }

  // ---------- fumo dei camini (movimenti.md, 8): uno sbuffo ogni 1,5 s ----------
  const camini = [];
  function camino(x, y, z) { camini.push({ x, y, z, prossimo: Math.random() * 1.5 }); }
  // lo sbuffo del treno quando fischia: 5 nuvolette che salgono e si allargano
  function sbuffo(x, y, z) {
    for (let k = 0; k < 5; k++) {
      const dx = (k - 2) * 0.12;
      sfere.nuovo({ pos: new THREE.Vector3(x, y, z), durata: 1.2, scala: 0.12, colore: CHIARO, alfa: 0.7,
        passo(p) { const u = p.vita / 1.2; p.pos.set(x + dx * u * 2, y + 0.9 * morbidaArrivo(u) + 0.05 * k, z); p.scala = lerp(0.12, 0.34, u); p.alfa = 0.7 * (1 - u); } });
    }
  }
  function sbuffi(dt) {
    for (const c of camini) {
      c.prossimo -= dt;
      if (c.prossimo > 0) continue;
      c.prossimo += 1.5;
      sfere.nuovo({ pos: new THREE.Vector3(c.x, c.y, c.z), durata: 4, scala: 0.15, colore: new THREE.Color('#FAF3DD'), alfa: 0.5,
        passo(p) { const u = p.vita / 4; p.pos.set(c.x + 0.3 * u, c.y + 1.2 * morbidaArrivo(u), c.z); p.scala = lerp(0.15, 0.45, u); p.alfa = 0.5 * (u < 0.15 ? u / 0.15 : 1 - (u - 0.15) / 0.85); } });
    }
  }

  return {
    respinge, anelliPartenza, attira, scintille, puntiniGiro, campo, cuscino, festa, camino, sbuffo,
    aggiorna(dt) {
      tempo += dt;
      for (let i = attive.length - 1; i >= 0; i--) if (attive[i](dt)) attive.splice(i, 1);
      for (const c of campi) c.m.material.opacity = lerp(0.25, 0.55, respiro(tempo, c.fase));
      sbuffi(dt);
      sfere.aggiorna(dt); sfereSopra.aggiorna(dt); quadratini.aggiorna(dt);
    },
  };
}
