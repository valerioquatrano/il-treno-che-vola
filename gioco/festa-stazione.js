// La festa nella stazione di arrivo (EIN-3480, sì di Valerio il 16/12): al posto dei coriandoli.
// 4 passeggeri e il capostazione a facce piatte, come nel bozzetto. Misure nel sistema della stazione:
// il binario corre lungo z in x 0, la banchina va da x 0,75 a 1,95, è alta 0,5 e lunga da z 0 a 4.
// Tempi (bozzetto): 1,0 s il treno arriva · 1,2 s saltano e salutano · 1,0 s paletta su e fischio · 0,8 s salgono.
import * as THREE from 'three';

const ALTO_BANCHINA = 0.5;
const morbida = (u) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, u)))) / 2;

export function creaFestaStazione({ fischio = () => {} } = {}) {
  const gruppo = new THREE.Group();
  const materiali = new Map();
  const colore = (c) => {
    if (!materiali.has(c)) materiali.set(c, new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, metalness: 0, flatShading: true }));
    return materiali.get(c);
  };
  const pezzo = (geo, c, x, y, z, padre) => { const m = new THREE.Mesh(geo, colore(c)); m.position.set(x, y, z); padre.add(m); return m; };
  const ombra = new THREE.MeshBasicMaterial({ color: '#4A3A2E', transparent: true, opacity: 0.3, depthWrite: false });

  // una persona guarda +z; i piedi in y 0, alta circa 1,05 (per 1)
  function persona({ maglia, gambe, pelle, capelli, berretto = null, valigia = null, alta = 1 }) {
    const g = new THREE.Group(), corpo = new THREE.Group();
    g.add(corpo);
    for (const x of [-0.09, 0.09]) pezzo(new THREE.BoxGeometry(0.11, 0.36, 0.13), gambe, x, 0.18, 0, corpo);
    pezzo(new THREE.CylinderGeometry(0.14, 0.2, 0.42, 6), maglia, 0, 0.57, 0, corpo);
    pezzo(new THREE.IcosahedronGeometry(0.16, 0), pelle, 0, 0.93, 0, corpo);
    pezzo(new THREE.CylinderGeometry(0.1, 0.165, 0.1, 6), berretto || capelli, 0, 1.06, -0.01, corpo);
    if (berretto) pezzo(new THREE.BoxGeometry(0.2, 0.03, 0.12), berretto, 0, 1.02, 0.14, corpo);
    const braccia = [-1, 1].map((lato) => {
      const spalla = new THREE.Group(); spalla.position.set(lato * 0.19, 0.74, 0); corpo.add(spalla);
      pezzo(new THREE.BoxGeometry(0.08, 0.32, 0.09), maglia, 0, -0.14, 0, spalla);
      pezzo(new THREE.IcosahedronGeometry(0.06, 0), pelle, 0, -0.33, 0, spalla);
      return spalla;
    });
    if (valigia) pezzo(new THREE.BoxGeometry(0.1, 0.22, 0.28), valigia, 0, -0.44, 0.02, braccia[0]);
    const tondo = new THREE.Mesh(new THREE.CircleGeometry(0.24, 14).rotateX(-Math.PI / 2), ombra);
    tondo.position.y = 0.006; g.add(tondo);
    g.scale.setScalar(alta * 1.25);   // un po' più grandi del vero: un bambino li deve vedere
    gruppo.add(g);
    return { g, corpo, braccia };
  }

  const gente = [
    { z: 0.55, maglia: '#E8BB63', gambe: '#675135', pelle: '#EECC96', capelli: '#3A3026' },
    { z: 1.35, maglia: '#E9A3B5', gambe: '#5B6B7A', pelle: '#9E7F63', capelli: '#3A3026' },
    { z: 2.15, maglia: '#8CAEE4', gambe: '#503D31', pelle: '#C98A50', capelli: '#503D31', valigia: '#B6523E' },
    { z: 2.85, maglia: '#8C8C3D', gambe: '#3A3026', pelle: '#6F5A4F', capelli: '#3A3026', alta: 0.82 },
  ].map((d, i) => ({ ...persona(d), x: 1.15, z: d.z, i }));
  const capo = { ...persona({ maglia: '#565B23', gambe: '#3A3026', pelle: '#EECC96', capelli: '#3A3026', berretto: '#B1422F', alta: 1.08 }), x: 1.1, z: 3.45 };
  // la paletta: disco rosso con il bordo crema su un bastoncino, nella mano destra del capostazione
  const paletta = new THREE.Group(); paletta.position.set(0, -0.33, 0); capo.braccia[1].add(paletta);
  pezzo(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 6), '#503D31', 0, -0.15, 0, paletta);
  pezzo(new THREE.CylinderGeometry(0.15, 0.15, 0.04, 10), '#F2E0C2', 0, -0.37, 0, paletta).rotation.x = Math.PI / 2;
  pezzo(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 10), '#B1422F', 0, -0.37, 0, paletta).rotation.x = Math.PI / 2;

  let inArrivo = -1, festa = -1, t = 0;
  const VERSO_BINARIO = -Math.PI / 2, VERSO_TRENO_CHE_ARRIVA = -Math.PI * 0.82;

  function metti() {
    for (const p of [...gente, capo]) {
      p.g.visible = true;
      p.g.position.set(p.x, ALTO_BANCHINA, p.z);
      p.g.rotation.y = VERSO_BINARIO;
      p.corpo.position.y = 0;
      p.braccia[0].rotation.set(0, 0, 0); p.braccia[1].rotation.set(0, 0, 0);
    }
  }
  metti();

  function posa(dt) {
    t += dt;
    if (inArrivo >= 0) inArrivo += dt;
    const prima = festa;
    if (festa >= 0) festa += dt;
    if (prima >= 0 && prima < 1.2 && festa >= 1.2) fischio();
    metti();
    for (const p of gente) {
      if (festa < 0) {
        // aspettano: respirano; quando il treno arriva si girano a guardarlo e il primo lo indica
        p.corpo.position.y = 0.012 * Math.sin(t * 2.4 + p.i * 1.7);
        if (inArrivo >= 0) {
          const u = morbida((inArrivo - p.i * 0.08) / 0.35);
          p.g.rotation.y = VERSO_BINARIO + (VERSO_TRENO_CHE_ARRIVA - VERSO_BINARIO) * u;
          if (p.i === 0) p.braccia[1].rotation.x = -1.6 * u;
        }
      } else if (festa < 2.2) {
        // saltano a turno e salutano; poi atterrano mentre il capostazione alza la paletta
        const forza = 1 - morbida((festa - 1.6) / 0.6);
        p.corpo.position.y = 0.28 * forza * Math.abs(Math.sin(Math.PI * (festa * 2.1 + p.i * 0.27)));
        const su = morbida(festa / 0.25) * forza;
        p.braccia[1].rotation.z = su * (2.6 + 0.35 * Math.sin(festa * 14 + p.i));
        if (p.i % 2) p.braccia[0].rotation.z = -p.braccia[1].rotation.z;
      } else {
        // salgono: camminano verso il treno e spariscono dentro
        const u = Math.min(1, (festa - 2.2 - p.i * 0.06) / 0.6);
        if (u > 0) {
          p.g.position.x = p.x - 0.75 * u;
          p.corpo.position.y = 0.05 * Math.abs(Math.sin(u * Math.PI * 4));
          p.g.visible = u < 1;
        }
      }
    }
    if (festa >= 0) {
      capo.g.position.x = capo.x - 0.2 * morbida(festa / 0.6);
      const su = morbida((festa - 1.0) / 0.3) * (1 - morbida((festa - 2.6) / 0.5));
      capo.braccia[1].rotation.z = 2.7 * su;
    } else capo.corpo.position.y = 0.01 * Math.sin(t * 2);
  }

  return {
    gruppo,
    aggiorna: posa,
    arriva() { if (inArrivo < 0) inArrivo = 0; },
    parti() { festa = 0; inArrivo = -1; },
    azzera() { festa = -1; inArrivo = -1; metti(); },
  };
}
