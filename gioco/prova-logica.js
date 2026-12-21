// Il treno che vola 3D · prova della logica (EIN-3263)
// Uso: node treno-maglev-3d/gioco/prova-logica.js
// Gioca da solo i 10 livelli: per ognuno prima una mossa sbagliata (il treno deve attaccarsi),
// poi la soluzione di livelli.md (il treno deve arrivare). Controlla anche gli aiuti a 15, 30 e 33 s,
// il magnete bloccato, la lezione che non si salta, lo STOP, la memoria e la fine dopo il livello 10.

import { LIVELLI } from './livelli.js';
import { creaGioco, poliGiusti, sequenza, VOCI, erroreDi } from './gioco.js';

const memoria = (() => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }; })();
const errori = [];
const controlla = (ok, msg) => { if (!ok) errori.push(msg); return ok; };
const tipi = (ev) => ev.map((e) => e.tipo);

// fa passare il tempo a passi di 0,1 s e raccoglie gli eventi
function aspetta(g, secondi) {
  const ev = [];
  for (let t = 0; t < secondi - 1e-9; t += 0.1) { g.aggiorna(0.1); ev.push(...g.prendiEventi()); }
  return ev;
}
// fa passare il tempo finché arriva un evento di quel tipo (al massimo «secondi»)
function aspettaFino(g, tipo, secondi) {
  const ev = [];
  for (let t = 0; t < secondi && !ev.some((e) => e.tipo === tipo); t += 0.1) { g.aggiorna(0.1); ev.push(...g.prendiEventi()); }
  return ev;
}

const g = creaGioco({ livelli: LIVELLI, memoria });
controlla(g.stato().livello === 1, 'senza memoria il gioco deve partire dal livello 1');
g.prendiEventi();

const righe = [];
for (const L of LIVELLI) {
  const n = L.numero;
  const sol = L.livelliMd.soluzione;
  const seq = sequenza(L);
  const giusti = poliGiusti(seq);
  controlla(g.stato().livello === n && g.stato().fase === 'pronto', `livello ${n}: il gioco non è pronto (${JSON.stringify(g.stato())})`);

  // 0. senza girare niente il treno si attacca sul primo magnete da girare (aiuti.md, colonna «errore»)
  const fermoSubito = creaGioco({ livelli: LIVELLI, livello: n }).via();
  controlla(!fermoSubito.arriva && fermoSubito.fermo === sol[0], `livello ${n}: senza girare niente il treno si ferma sul ${fermoSubito.fermo}, aiuti.md dice ${sol[0]}`);

  // 1. aiuti senza tocchi: 15 s aloni, 30 s il primo sbagliato, 33 s Rivedi (dopo la voce dei 30 s)
  let ev = aspetta(g, 14.9);
  controlla(!tipi(ev).includes('aiuto-aloni'), `livello ${n}: aloni prima di 15 s`);
  ev = aspetta(g, 0.2);
  const aloni = ev.find((e) => e.tipo === 'aiuto-aloni');
  const girevoli = seq.filter((p) => p.tipo === 'magnete' && !p.bloccato).map((p) => p.n);
  const attesi = VOCI[n].aiuto15 === "V06" ? girevoli.filter((m) => seq.find((p) => p.tipo === "magnete" && p.n === m).polo !== "rosso") : girevoli;
  controlla(aloni && JSON.stringify(aloni.magneti) === JSON.stringify(attesi), `livello ${n}: a 15 s gli aloni sono sbagliati`);
  const voce15 = ev.find((e) => e.tipo === 'voce');
  controlla(voce15 && voce15.codice === VOCI[n].aiuto15, `livello ${n}: a 15 s la voce è ${voce15?.codice}, deve essere ${VOCI[n].aiuto15}`);
  ev = aspetta(g, 15);
  const uno = ev.find((e) => e.tipo === 'aiuto-uno');
  controlla(uno && uno.magnete === sol[0], `livello ${n}: a 30 s pulsa il magnete ${uno?.magnete}, deve essere ${sol[0]}`);
  const v30 = ev.find((e) => e.tipo === 'voce' && (e.codice === 'V07' || e.codice === 'N01'));
  controlla(v30 && v30.codice === (giusti[sol[0]] === 'rosso' ? 'V07' : 'N01'), `livello ${n}: voce a 30 s sbagliata`);
  ev = aspetta(g, 6);
  const rivedi = ev.find((e) => e.tipo === 'aiuto-rivedi');
  controlla(!!rivedi, `livello ${n}: a 33 s manca l'aiuto su Rivedi`);
  controlla(ev.some((e) => e.tipo === 'voce' && e.codice === 'V08'), `livello ${n}: a 33 s manca V08`);

  // 2. il bloccato non si gira e fa ripartire il conto
  const bloccato = seq.find((p) => p.tipo === 'magnete' && p.bloccato);
  if (bloccato) {
    const prima = g.stato().poli[bloccato.n];
    g.tocca(bloccato.n);
    ev = g.prendiEventi();
    controlla(tipi(ev).includes('bloccato') && g.stato().poli[bloccato.n] === prima, `livello ${n}: il magnete bloccato ${bloccato.n} si è girato`);
    controlla(tipi(ev).includes('aiuti-spenti'), `livello ${n}: il tocco sul bloccato non spegne gli aiuti`);
  }

  // 3. mossa sbagliata: giro tutti i magneti della soluzione tranne l'ultimo e parto
  for (const m of sol.slice(0, -1)) g.tocca(m);
  g.prendiEventi();
  const sbagliato = g.via();
  const atteso = sol[sol.length - 1];
  controlla(sbagliato && !sbagliato.arriva && sbagliato.fermo === atteso, `livello ${n}: con una mossa in meno il treno doveva attaccarsi sul magnete ${atteso}, invece ${JSON.stringify(sbagliato && { arriva: sbagliato.arriva, fermo: sbagliato.fermo })}`);
  controlla(g.tocca(sol[0]) === false, `livello ${n}: durante il viaggio un tocco ha girato un magnete`);
  g.trenoAttaccato();
  ev = g.prendiEventi();
  controlla(ev.some((e) => e.tipo === 'alone-errore' && e.magnete === atteso), `livello ${n}: manca l'alone sotto il magnete sbagliato`);
  controlla(g.diNuovo() === false, `livello ${n}: «Di nuovo» ha saltato la spiegazione dell'errore`);
  ev = aspetta(g, 30);
  const vociErrore = ev.filter((e) => e.tipo === 'voce').map((e) => e.codice);
  controlla(JSON.stringify(vociErrore.filter((c) => !['V09', 'V10'].includes(c))) === JSON.stringify([...erroreDi(n, sbagliato.tappe[sbagliato.tappe.length - 1].pancia)]), `livello ${n}: voci dopo l'errore ${vociErrore}`);
  controlla(tipi(ev).includes('torna'), `livello ${n}: il treno non torna in partenza`);
  g.trenoTornato(); g.prendiEventi();
  controlla(g.stato().fase === 'pronto', `livello ${n}: dopo l'errore il gioco non è pronto`);
  const poliDopo = g.stato().poli;
  controlla(sol.slice(0, -1).every((m) => poliDopo[m] === giusti[m]), `livello ${n}: dopo l'errore i magneti girati non sono rimasti girati`);

  // 4. la soluzione: giro l'ultimo e parto
  g.tocca(atteso);
  const giusto = g.via();
  controlla(giusto && giusto.arriva, `livello ${n}: con la soluzione [${sol}] il treno non arriva`);
  const cancelli = giusto.tappe.filter((t) => t.tipo === 'cancello').length;
  g.trenoArrivato();
  ev = g.prendiEventi();
  controlla(ev.some((e) => e.tipo === 'premio' && e.livello === n), `livello ${n}: manca il premio`);
  controlla(memoria.getItem('treno3d') === JSON.stringify({ ultimoFatto: n, finito: false }), `livello ${n}: la memoria non dice ${n}`);
  // la lezione non si salta: Avanti e Di nuovo durante premio e lezione non fanno niente
  controlla(g.avanti() === false && g.diNuovo() === false, `livello ${n}: Avanti o Di nuovo durante il premio`);
  ev = aspetta(g, 6.1);
  controlla(tipi(ev).includes('lezione'), `livello ${n}: dopo 6 s di premio manca la lezione`);
  controlla(g.avanti() === false, `livello ${n}: Avanti ha saltato la lezione`);
  ev = [...ev, ...aspettaFino(g, 'lezione-finita', 30)];
  controlla(tipi(ev).includes('lezione-finita'), `livello ${n}: la lezione non finisce`);
  ev = [...ev, ...aspetta(g, 5)];
  controlla(g.stato().fase === 'passa', `livello ${n}: senza Avanti il gioco non deve passare da solo (fase ${g.stato().fase})`);
  controlla(g.avanti() === true, `livello ${n}: Avanti a lezione finita non funziona`);
  ev = [...ev, ...g.prendiEventi(), ...aspetta(g, n === 10 ? 16 : 0)];
  const vociOk = ev.filter((e) => e.tipo === 'voce').map((e) => e.codice).filter((c) => c !== 'V09');
  const attese = [...VOCI[n].successo, ...VOCI[n].teoria, ...(n === 10 ? ['V57', 'V58', 'V59', 'V60', 'V61'] : [])];
  controlla(JSON.stringify(vociOk) === JSON.stringify(attese), `livello ${n}: voci della lezione ${vociOk}`);
  if (n === 10) controlla(ev.some((e) => e.tipo === 'fine' && e.badge), 'dopo il livello 10 manca il badge');
  else controlla(!ev.some((e) => e.tipo === 'fine'), `livello ${n}: il badge o la fine prima del livello 10`);   // EIN-3459
  const dopo = tipi(ev).includes('fine') ? 'fine del gioco' : `livello ${g.stato().livello}`;
  righe.push({ subito: fermoSubito.fermo, n, lettere: L.lettere, girevoli: girevoli.length, cancelli, sbagliata: `parte senza girare il ${atteso}: si attacca sul ${sbagliato.fermo}`, soluzione: sol.join(', '), esito: giusto.arriva ? 'arriva' : 'NO', dopo });
}

// 5. dopo il livello 10 il gioco è finito e non ricomincia
controlla(g.stato().fase === 'fine', `dopo il livello 10 la fase è ${g.stato().fase}`);
controlla(g.via() === null && g.diNuovo() === false, 'a gioco finito si può ancora giocare');
const g2 = creaGioco({ livelli: LIVELLI, memoria });
controlla(g2.stato().fase === 'fine', 'riaperto dopo il livello 10, il gioco non deve ricominciare da capo');

controlla(memoria.getItem('treno3d') === JSON.stringify({ ultimoFatto: 10, finito: true }), `dopo il badge treno3d dice ${memoria.getItem('treno3d')}`);
controlla(g2.prendiEventi().every((e) => !e.badge), 'riaperto a gioco finito, il badge non deve ricomparire');

// 6. memoria a metà: si riparte dal livello dopo l'ultimo fatto (EIN-3459: chiave «treno3d»; la chiave di prima vale ancora)
const memDa = (dati) => ({ getItem: (k) => (k in dati ? dati[k] : null), setItem: () => {} });
controlla(creaGioco({ livelli: LIVELLI, memoria: memDa({ treno3d: '{"ultimoFatto":3,"finito":false}' }) }).stato().livello === 4, 'con treno3d a 3 il gioco deve aprire il livello 4');
controlla(creaGioco({ livelli: LIVELLI, memoria: memDa({ 'treno-maglev-3d.ultimoLivelloFatto': '3' }) }).stato().livello === 4, 'con la chiave di prima a 3 il gioco deve aprire il livello 4');
controlla(creaGioco({ livelli: LIVELLI, memoria: memDa({ treno3d: '{"ultimoFatto":10,"finito":false}' }) }).stato().livello === 10, 'livello 10 fatto ma senza badge: si rigioca il 10');
controlla(creaGioco({ livelli: LIVELLI, memoria: memDa({ treno3d: 'rovinato{' }) }).stato().livello === 1, 'con treno3d rovinato il gioco deve aprire il livello 1');
const chiusa = { getItem: () => { throw new Error('chiusa'); }, setItem: () => { throw new Error('chiusa'); } };
{
  const gc = creaGioco({ livelli: LIVELLI, livello: 1, memoria: chiusa });
  gc.tocca(1); gc.via(); gc.trenoArrivato();
  controlla(gc.stato().livello === 1 && gc.stato().fase === 'premio', 'con il localStorage chiuso il gioco deve andare avanti lo stesso');
}

// 6b. livello 1 (seconda parte del tutorial): V10 se un magnete diventa azzurro, V09 quando è tutto pronto
{
  const g5 = creaGioco({ livelli: LIVELLI, livello: 1 });
  const voci = (ev) => ev.filter((e) => e.tipo === 'voce').map((e) => e.codice);
  g5.tocca(2); const a = voci(aspetta(g5, 4));
  g5.tocca(2); g5.tocca(1); const b = voci(aspetta(g5, 4));
  controlla(JSON.stringify(a) === '["V10"]' && JSON.stringify(b) === '["V09"]', `livello 1: voci del tutorial ${a} / ${b}`);
}

// 7. STOP sempre attivo: in ogni fase porta al menu
for (const fase of ['pronto', 'viaggio', 'errore', 'premio', 'lezione']) {
  const g3 = creaGioco({ livelli: LIVELLI, livello: 1 });
  if (fase !== 'pronto') g3.via();
  if (fase === 'errore') g3.trenoAttaccato();
  if (fase === 'premio' || fase === 'lezione') { g3.diNuovo(); }
  if (fase === 'premio' || fase === 'lezione') {
    const g4 = creaGioco({ livelli: LIVELLI, livello: 1 }); g4.tocca(1); g4.via(); g4.trenoArrivato();
    if (fase === 'lezione') aspetta(g4, 6.2);
    controlla(g4.stato().fase === fase, `STOP: non riesco a portare il gioco in fase ${fase}`);
    g4.stop(); controlla(g4.stato().fase === 'menu', `STOP non funziona in fase ${fase}`);
    continue;
  }
  controlla(g3.stato().fase === fase, `STOP: non riesco a portare il gioco in fase ${fase}`);
  g3.stop(); controlla(g3.stato().fase === 'menu', `STOP non funziona in fase ${fase}`);
}

console.log('| livello | lettere | magneti girevoli | cancelli | parte senza toccare niente | mossa sbagliata | soluzione (magneti girati) | esito | poi |');
console.log('|---|---|---|---|---|---|---|---|---|');
for (const r of righe) console.log(`| ${r.n} | \`${r.lettere}\` | ${r.girevoli} | ${r.cancelli} | si attacca sul ${r.subito} | ${r.sbagliata} | ${r.soluzione} | ${r.esito} | ${r.dopo} |`);
console.log('');
if (errori.length) { console.log(`ERRORI (${errori.length}):`); for (const e of errori) console.log(' - ' + e); process.exit(1); }
console.log('Tutto OK: 10 livelli giocati da soli, una mossa sbagliata per livello, aiuti, bloccati, lezione, STOP, memoria e fine.');
