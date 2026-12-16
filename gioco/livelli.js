// Il treno che vola 3D · codice 2: i 10 livelli come dati (EIN-3262)
// Copiati parola per parola da treno-maglev-3d/livelli-3d.md (EIN-3253, pezzi, posizioni, decorazioni)
// e da treno-maglev/livelli.md (EIN-3197, soluzione, tocchi, secondi). Non cambiare i numeri qui:
// se qualcosa non torna, si corregge il foglio e si rigenera questo file.
// Assi: x a destra, y in alto, z verso la camera. rot = rotation.y in gradi (0° = verso +z, 90° = verso +x).
// x, z dei binari = punto di ingresso del pezzo; x, z di magneti e cancelli = centro della cella.
// y come in binari.md: per i file Kenney nel codice si aggiunge +1.

export const LIVELLI = [
 {
  "numero": 1,
  "lettere": "S A R F",
  "luce": "giorno",
  "aspetto": "prato con alberi tondi: il più semplice",
  "plastico": {
   "largo": 22,
   "profondo": 12,
   "x0": -11,
   "x1": 11,
   "z0": -7,
   "z1": 5,
   "spessore": 1.2
  },
  "mappa": " S  A  R  F",
  "pezzi": [
   {
    "n": 1,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -8,
    "y": 0,
    "z": 0,
    "rot": 90,
    "note": ""
   },
   {
    "n": 2,
    "pezzo": "stazione di partenza",
    "tipo": "stazione-partenza",
    "modello": "forme semplici (binari.md)",
    "x": -8,
    "y": 0,
    "z": 0,
    "rot": 90,
    "note": "la banchina sta dietro il binario",
    "specchiata": false
   },
   {
    "n": 3,
    "pezzo": "treno, pancia rossa",
    "tipo": "treno",
    "modello": "treno (EIN-3248)",
    "x": -6,
    "y": 0,
    "z": 0,
    "rot": 90,
    "note": "fermo al centro della stazione"
   },
   {
    "n": 4,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -4,
    "y": 0,
    "z": 0,
    "rot": 90,
    "note": ""
   },
   {
    "n": 5,
    "pezzo": "magnete 1",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": -2,
    "y": 0.1,
    "z": 0,
    "rot": 90,
    "note": "polo iniziale **azzurro** in su",
    "magnete": 1,
    "polo": "azzurro",
    "bloccato": false
   },
   {
    "n": 6,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 0,
    "y": 0,
    "z": 0,
    "rot": 90,
    "note": ""
   },
   {
    "n": 7,
    "pezzo": "magnete 2",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": 2,
    "y": 0.1,
    "z": 0,
    "rot": 90,
    "note": "polo iniziale **rosso** in su",
    "magnete": 2,
    "polo": "rosso",
    "bloccato": false
   },
   {
    "n": 8,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 4,
    "y": 0,
    "z": 0,
    "rot": 90,
    "note": ""
   },
   {
    "n": 9,
    "pezzo": "stazione di arrivo + bandierina + respingente",
    "tipo": "stazione-arrivo",
    "modello": "forme semplici (binari.md)",
    "x": 4,
    "y": 0,
    "z": 0,
    "rot": 90,
    "note": "la banchina sta dietro il binario",
    "specchiata": false
   }
  ],
  "forme": [
   {
    "pezzo": "collina bassa",
    "forma": "mezza sfera schiacciata",
    "x": 0.5,
    "z": -4.4,
    "misure": "6 × 1,5 × 4",
    "numeri": [
     6,
     1.5,
     4
    ],
    "colore": "prato `#6B752D`, bordo in basso `#F9D59C`",
    "colori": [
     "#6B752D",
     "#F9D59C"
    ]
   }
  ],
  "decorazioni": [
   {
    "n": 1,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": 6,
    "z": -6,
    "rot": -180,
    "altezza": 0.3
   },
   {
    "n": 2,
    "nome": "albero tondo",
    "file": "kenney-tree_default.glb",
    "x": -9,
    "z": -5,
    "rot": 45,
    "altezza": 3.5
   },
   {
    "n": 3,
    "nome": "quercia",
    "file": "kenney-tree_oak.glb",
    "x": -6.5,
    "z": -5,
    "rot": -135,
    "altezza": 3
   },
   {
    "n": 4,
    "nome": "quercia",
    "file": "kenney-tree_oak.glb",
    "x": 8,
    "z": -4.5,
    "rot": 0,
    "altezza": 3
   },
   {
    "n": 5,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": -10,
    "z": -3.5,
    "rot": -120,
    "altezza": 0.35
   },
   {
    "n": 6,
    "nome": "quercia",
    "file": "kenney-tree_oak.glb",
    "x": -4,
    "z": -3.5,
    "rot": 135,
    "altezza": 3
   },
   {
    "n": 7,
    "nome": "albero tondo",
    "file": "kenney-tree_default.glb",
    "x": 5.5,
    "z": -3.5,
    "rot": -165,
    "altezza": 3.5
   },
   {
    "n": 8,
    "nome": "cespuglio 1",
    "file": "quaternius-bush-a.glb",
    "x": -7,
    "z": -3,
    "rot": -120,
    "altezza": 0.8
   },
   {
    "n": 9,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": 10,
    "z": -3,
    "rot": -135,
    "altezza": 0.3
   },
   {
    "n": 10,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": -9,
    "z": -2.5,
    "rot": 75,
    "altezza": 0.35
   },
   {
    "n": 11,
    "nome": "cespuglio 1",
    "file": "quaternius-bush-a.glb",
    "x": 8.5,
    "z": -2.5,
    "rot": -75,
    "altezza": 0.8
   },
   {
    "n": 12,
    "nome": "albero tondo",
    "file": "kenney-tree_default.glb",
    "x": 9,
    "z": -0.5,
    "rot": 150,
    "altezza": 3.5
   },
   {
    "n": 13,
    "nome": "albero tondo",
    "file": "kenney-tree_default.glb",
    "x": -9,
    "z": 0,
    "rot": -120,
    "altezza": 3.5
   },
   {
    "n": 14,
    "nome": "albero tondo",
    "file": "kenney-tree_default.glb",
    "x": 9,
    "z": 2,
    "rot": -120,
    "altezza": 3.5
   },
   {
    "n": 15,
    "nome": "albero tondo",
    "file": "kenney-tree_default.glb",
    "x": -9,
    "z": 3,
    "rot": 165,
    "altezza": 3.5
   },
   {
    "n": 16,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": -3,
    "z": 3,
    "rot": -165,
    "altezza": 0.3
   },
   {
    "n": 17,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": -1,
    "z": 3,
    "rot": 135,
    "altezza": 0.3
   },
   {
    "n": 18,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": 5.5,
    "z": 3,
    "rot": -165,
    "altezza": 0.35
   },
   {
    "n": 19,
    "nome": "cespuglio 1",
    "file": "quaternius-bush-a.glb",
    "x": -4,
    "z": 3.5,
    "rot": -120,
    "altezza": 0.8
   },
   {
    "n": 20,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": 4,
    "z": 3.5,
    "rot": -75,
    "altezza": 0.3
   },
   {
    "n": 21,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": 6.5,
    "z": 3.5,
    "rot": 75,
    "altezza": 0.35
   },
   {
    "n": 22,
    "nome": "cespuglio 1",
    "file": "quaternius-bush-a.glb",
    "x": -2,
    "z": 4,
    "rot": 165,
    "altezza": 0.8
   },
   {
    "n": 23,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": 8.5,
    "z": 4,
    "rot": 30,
    "altezza": 0.3
   }
  ],
  "livelliMd": {
   "lettere": "S A R F",
   "soluzione": [
    1
   ],
   "tocchi": 1,
   "secondi": 20,
   "impara": "uguale si respinge: giro il magnete azzurro e il treno vola.",
   "magneti": [
    {
     "magnete": 1,
     "inizio": "azzurro",
     "pancia": "rosso",
     "cosa": "girare"
    },
    {
     "magnete": 2,
     "inizio": "rosso",
     "pancia": "rosso",
     "cosa": "lasciare"
    }
   ]
  }
 },
 {
  "numero": 2,
  "lettere": "S A A F",
  "luce": "giorno",
  "aspetto": "sabbia e grandi rocce, pochi cespugli",
  "plastico": {
   "largo": 22,
   "profondo": 12,
   "x0": -11,
   "x1": 11,
   "z0": -7,
   "z1": 5,
   "spessore": 1.2
  },
  "mappa": " S  A  A  F",
  "pezzi": [
   {
    "n": 1,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -8,
    "y": 0,
    "z": 0,
    "rot": 90,
    "note": ""
   },
   {
    "n": 2,
    "pezzo": "stazione di partenza",
    "tipo": "stazione-partenza",
    "modello": "forme semplici (binari.md)",
    "x": -8,
    "y": 0,
    "z": 0,
    "rot": 90,
    "note": "la banchina sta dietro il binario",
    "specchiata": false
   },
   {
    "n": 3,
    "pezzo": "treno, pancia rossa",
    "tipo": "treno",
    "modello": "treno (EIN-3248)",
    "x": -6,
    "y": 0,
    "z": 0,
    "rot": 90,
    "note": "fermo al centro della stazione"
   },
   {
    "n": 4,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -4,
    "y": 0,
    "z": 0,
    "rot": 90,
    "note": ""
   },
   {
    "n": 5,
    "pezzo": "magnete 1",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": -2,
    "y": 0.1,
    "z": 0,
    "rot": 90,
    "note": "polo iniziale **azzurro** in su",
    "magnete": 1,
    "polo": "azzurro",
    "bloccato": false
   },
   {
    "n": 6,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 0,
    "y": 0,
    "z": 0,
    "rot": 90,
    "note": ""
   },
   {
    "n": 7,
    "pezzo": "magnete 2",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": 2,
    "y": 0.1,
    "z": 0,
    "rot": 90,
    "note": "polo iniziale **azzurro** in su",
    "magnete": 2,
    "polo": "azzurro",
    "bloccato": false
   },
   {
    "n": 8,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 4,
    "y": 0,
    "z": 0,
    "rot": 90,
    "note": ""
   },
   {
    "n": 9,
    "pezzo": "stazione di arrivo + bandierina + respingente",
    "tipo": "stazione-arrivo",
    "modello": "forme semplici (binari.md)",
    "x": 4,
    "y": 0,
    "z": 0,
    "rot": 90,
    "note": "la banchina sta dietro il binario",
    "specchiata": false
   }
  ],
  "forme": [],
  "decorazioni": [
   {
    "n": 1,
    "nome": "roccia piccola",
    "file": "quaternius-rock-small.glb",
    "x": 4.5,
    "z": -6,
    "rot": 90,
    "altezza": 0.5
   },
   {
    "n": 2,
    "nome": "roccia media",
    "file": "quaternius-rock-medium.glb",
    "x": 9.5,
    "z": -6,
    "rot": -105,
    "altezza": 0.8
   },
   {
    "n": 3,
    "nome": "roccia piccola",
    "file": "quaternius-rock-small.glb",
    "x": -6,
    "z": -5.5,
    "rot": -150,
    "altezza": 0.5
   },
   {
    "n": 4,
    "nome": "roccia piccola",
    "file": "quaternius-rock-small.glb",
    "x": -5,
    "z": -5.5,
    "rot": -75,
    "altezza": 0.5
   },
   {
    "n": 5,
    "nome": "cespuglio 2",
    "file": "quaternius-bush-b.glb",
    "x": -1,
    "z": -5.5,
    "rot": 30,
    "altezza": 0.7
   },
   {
    "n": 6,
    "nome": "roccia grande",
    "file": "quaternius-rock-large.glb",
    "x": -2.5,
    "z": -5,
    "rot": -45,
    "altezza": 1.2
   },
   {
    "n": 7,
    "nome": "roccia grande",
    "file": "quaternius-rock-large.glb",
    "x": -8,
    "z": -4.5,
    "rot": 135,
    "altezza": 1.2
   },
   {
    "n": 8,
    "nome": "albero basso",
    "file": "kenney-tree_fat.glb",
    "x": 1.5,
    "z": -4.5,
    "rot": -15,
    "altezza": 2.5
   },
   {
    "n": 9,
    "nome": "roccia grande",
    "file": "quaternius-rock-large.glb",
    "x": -5.5,
    "z": -4,
    "rot": -105,
    "altezza": 1.2
   },
   {
    "n": 10,
    "nome": "roccia media",
    "file": "quaternius-rock-medium.glb",
    "x": 9.5,
    "z": -4,
    "rot": 60,
    "altezza": 0.8
   },
   {
    "n": 11,
    "nome": "roccia media",
    "file": "quaternius-rock-medium.glb",
    "x": -1,
    "z": -3.5,
    "rot": -105,
    "altezza": 0.8
   },
   {
    "n": 12,
    "nome": "albero basso",
    "file": "kenney-tree_fat.glb",
    "x": 6,
    "z": -3.5,
    "rot": -105,
    "altezza": 2.5
   },
   {
    "n": 13,
    "nome": "roccia piccola",
    "file": "quaternius-rock-small.glb",
    "x": -3.5,
    "z": -2.5,
    "rot": -180,
    "altezza": 0.5
   },
   {
    "n": 14,
    "nome": "roccia piccola",
    "file": "quaternius-rock-small.glb",
    "x": 2,
    "z": -2.5,
    "rot": -60,
    "altezza": 0.5
   },
   {
    "n": 15,
    "nome": "cespuglio 2",
    "file": "quaternius-bush-b.glb",
    "x": -8.5,
    "z": -2,
    "rot": 120,
    "altezza": 0.7
   },
   {
    "n": 16,
    "nome": "roccia piccola",
    "file": "quaternius-rock-small.glb",
    "x": 9,
    "z": -2,
    "rot": -105,
    "altezza": 0.5
   },
   {
    "n": 17,
    "nome": "roccia grande",
    "file": "quaternius-rock-large.glb",
    "x": 9.5,
    "z": 1.5,
    "rot": -135,
    "altezza": 1.2
   },
   {
    "n": 18,
    "nome": "roccia grande",
    "file": "quaternius-rock-large.glb",
    "x": -9,
    "z": 2.5,
    "rot": -180,
    "altezza": 1.2
   },
   {
    "n": 19,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": -5,
    "z": 3,
    "rot": 45,
    "altezza": 0.3
   },
   {
    "n": 20,
    "nome": "cespuglio 2",
    "file": "quaternius-bush-b.glb",
    "x": -4,
    "z": 3.5,
    "rot": 45,
    "altezza": 0.7
   },
   {
    "n": 21,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": 5.5,
    "z": 3.5,
    "rot": 60,
    "altezza": 0.3
   },
   {
    "n": 22,
    "nome": "roccia media",
    "file": "quaternius-rock-medium.glb",
    "x": 7.5,
    "z": 3.5,
    "rot": -180,
    "altezza": 0.8
   },
   {
    "n": 23,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": 9,
    "z": 3.5,
    "rot": -30,
    "altezza": 0.3
   },
   {
    "n": 24,
    "nome": "roccia media",
    "file": "quaternius-rock-medium.glb",
    "x": -6,
    "z": 4,
    "rot": 90,
    "altezza": 0.8
   },
   {
    "n": 25,
    "nome": "cespuglio 2",
    "file": "quaternius-bush-b.glb",
    "x": 2,
    "z": 4,
    "rot": 120,
    "altezza": 0.7
   }
  ],
  "livelliMd": {
   "lettere": "S A A F",
   "soluzione": [
    1,
    2
   ],
   "tocchi": 2,
   "secondi": 20,
   "impara": "tutti i magneti uguali alla pancia, anche due da girare.",
   "magneti": [
    {
     "magnete": 1,
     "inizio": "azzurro",
     "pancia": "rosso",
     "cosa": "girare"
    },
    {
     "magnete": 2,
     "inizio": "azzurro",
     "pancia": "rosso",
     "cosa": "girare"
    }
   ]
  }
 },
 {
  "numero": 3,
  "lettere": "S A r R A F",
  "luce": "giorno",
  "aspetto": "colline basse dietro il binario e fiori",
  "plastico": {
   "largo": 30,
   "profondo": 12,
   "x0": -15,
   "x1": 15,
   "z0": -7,
   "z1": 5,
   "spessore": 1.2
  },
  "mappa": " S  A  r  R  A  F",
  "pezzi": [
   {
    "n": 1,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -12,
    "y": 0,
    "z": 0,
    "rot": 90,
    "note": ""
   },
   {
    "n": 2,
    "pezzo": "stazione di partenza",
    "tipo": "stazione-partenza",
    "modello": "forme semplici (binari.md)",
    "x": -12,
    "y": 0,
    "z": 0,
    "rot": 90,
    "note": "la banchina sta dietro il binario",
    "specchiata": false
   },
   {
    "n": 3,
    "pezzo": "treno, pancia rossa",
    "tipo": "treno",
    "modello": "treno (EIN-3248)",
    "x": -10,
    "y": 0,
    "z": 0,
    "rot": 90,
    "note": "fermo al centro della stazione"
   },
   {
    "n": 4,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -8,
    "y": 0,
    "z": 0,
    "rot": 90,
    "note": ""
   },
   {
    "n": 5,
    "pezzo": "magnete 1",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": -6,
    "y": 0.1,
    "z": 0,
    "rot": 90,
    "note": "polo iniziale **azzurro** in su",
    "magnete": 1,
    "polo": "azzurro",
    "bloccato": false
   },
   {
    "n": 6,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -4,
    "y": 0,
    "z": 0,
    "rot": 90,
    "note": ""
   },
   {
    "n": 7,
    "pezzo": "magnete 2",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": -2,
    "y": 0.1,
    "z": 0,
    "rot": 90,
    "note": "polo iniziale **rosso** in su **bloccato** (lucchetto verso la camera)",
    "magnete": 2,
    "polo": "rosso",
    "bloccato": true
   },
   {
    "n": 8,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 0,
    "y": 0,
    "z": 0,
    "rot": 90,
    "note": ""
   },
   {
    "n": 9,
    "pezzo": "magnete 3",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": 2,
    "y": 0.1,
    "z": 0,
    "rot": 90,
    "note": "polo iniziale **rosso** in su",
    "magnete": 3,
    "polo": "rosso",
    "bloccato": false
   },
   {
    "n": 10,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 4,
    "y": 0,
    "z": 0,
    "rot": 90,
    "note": ""
   },
   {
    "n": 11,
    "pezzo": "magnete 4",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": 6,
    "y": 0.1,
    "z": 0,
    "rot": 90,
    "note": "polo iniziale **azzurro** in su",
    "magnete": 4,
    "polo": "azzurro",
    "bloccato": false
   },
   {
    "n": 12,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 8,
    "y": 0,
    "z": 0,
    "rot": 90,
    "note": ""
   },
   {
    "n": 13,
    "pezzo": "stazione di arrivo + bandierina + respingente",
    "tipo": "stazione-arrivo",
    "modello": "forme semplici (binari.md)",
    "x": 8,
    "y": 0,
    "z": 0,
    "rot": 90,
    "note": "la banchina sta dietro il binario",
    "specchiata": false
   }
  ],
  "forme": [
   {
    "pezzo": "collina bassa",
    "forma": "mezza sfera schiacciata",
    "x": 2.5,
    "z": -4.4,
    "misure": "6 × 1,5 × 4",
    "numeri": [
     6,
     1.5,
     4
    ],
    "colore": "prato `#6B752D`, bordo in basso `#F9D59C`",
    "colori": [
     "#6B752D",
     "#F9D59C"
    ]
   },
   {
    "pezzo": "collina bassa",
    "forma": "mezza sfera schiacciata",
    "x": -5.5,
    "z": -4.4,
    "misure": "6 × 1,5 × 4",
    "numeri": [
     6,
     1.5,
     4
    ],
    "colore": "prato `#6B752D`, bordo in basso `#F9D59C`",
    "colori": [
     "#6B752D",
     "#F9D59C"
    ]
   },
   {
    "pezzo": "collina bassa",
    "forma": "mezza sfera schiacciata",
    "x": 9.5,
    "z": -4.4,
    "misure": "6 × 1,5 × 4",
    "numeri": [
     6,
     1.5,
     4
    ],
    "colore": "prato `#6B752D`, bordo in basso `#F9D59C`",
    "colori": [
     "#6B752D",
     "#F9D59C"
    ]
   }
  ],
  "decorazioni": [
   {
    "n": 1,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": -13.5,
    "z": -5,
    "rot": 45,
    "altezza": 0.35
   },
   {
    "n": 2,
    "nome": "quercia",
    "file": "kenney-tree_oak.glb",
    "x": -11.5,
    "z": -4.5,
    "rot": 90,
    "altezza": 3
   },
   {
    "n": 3,
    "nome": "albero tondo",
    "file": "kenney-tree_default.glb",
    "x": -1.5,
    "z": -4,
    "rot": 165,
    "altezza": 3.5
   },
   {
    "n": 4,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": -9,
    "z": -3,
    "rot": -15,
    "altezza": 0.35
   },
   {
    "n": 5,
    "nome": "cespuglio 1",
    "file": "quaternius-bush-a.glb",
    "x": 6,
    "z": -3,
    "rot": -135,
    "altezza": 0.8
   },
   {
    "n": 6,
    "nome": "cespuglio 1",
    "file": "quaternius-bush-a.glb",
    "x": -11.5,
    "z": -2.5,
    "rot": -150,
    "altezza": 0.8
   },
   {
    "n": 7,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": 14,
    "z": -2.5,
    "rot": -15,
    "altezza": 0.35
   },
   {
    "n": 8,
    "nome": "albero tondo",
    "file": "kenney-tree_default.glb",
    "x": -13.5,
    "z": -2,
    "rot": -120,
    "altezza": 3.5
   },
   {
    "n": 9,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": 13.5,
    "z": 0,
    "rot": -105,
    "altezza": 0.35
   },
   {
    "n": 10,
    "nome": "albero tondo",
    "file": "kenney-tree_default.glb",
    "x": -13,
    "z": 1.5,
    "rot": 0,
    "altezza": 3.5
   },
   {
    "n": 11,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": 12.5,
    "z": 2.5,
    "rot": -135,
    "altezza": 0.3
   },
   {
    "n": 12,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": -12,
    "z": 3,
    "rot": -105,
    "altezza": 0.3
   },
   {
    "n": 13,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": -9.5,
    "z": 3,
    "rot": 90,
    "altezza": 0.35
   },
   {
    "n": 14,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": 0,
    "z": 3,
    "rot": -165,
    "altezza": 0.3
   },
   {
    "n": 15,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": 8.5,
    "z": 3,
    "rot": 105,
    "altezza": 0.3
   },
   {
    "n": 16,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": 11,
    "z": 3,
    "rot": 75,
    "altezza": 0.3
   },
   {
    "n": 17,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": -13,
    "z": 3.5,
    "rot": -135,
    "altezza": 0.3
   },
   {
    "n": 18,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": -10.5,
    "z": 3.5,
    "rot": 135,
    "altezza": 0.35
   },
   {
    "n": 19,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": -2.5,
    "z": 3.5,
    "rot": 105,
    "altezza": 0.35
   },
   {
    "n": 20,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": -8.5,
    "z": 4,
    "rot": -15,
    "altezza": 0.35
   },
   {
    "n": 21,
    "nome": "cespuglio 1",
    "file": "quaternius-bush-a.glb",
    "x": 5,
    "z": 4,
    "rot": 0,
    "altezza": 0.8
   }
  ],
  "livelliMd": {
   "lettere": "S A r R A F",
   "soluzione": [
    1,
    4
   ],
   "tocchi": 2,
   "secondi": 25,
   "impara": "il magnete bloccato è già giusto: è il modello da copiare.",
   "magneti": [
    {
     "magnete": 1,
     "inizio": "azzurro",
     "pancia": "rosso",
     "cosa": "girare"
    },
    {
     "magnete": 2,
     "inizio": "rosso (bloccato)",
     "pancia": "rosso",
     "cosa": "bloccato, già giusto"
    },
    {
     "magnete": 3,
     "inizio": "rosso",
     "pancia": "rosso",
     "cosa": "lasciare"
    },
    {
     "magnete": 4,
     "inizio": "azzurro",
     "pancia": "rosso",
     "cosa": "girare"
    }
   ]
  }
 },
 {
  "numero": 4,
  "lettere": "S A A r A F",
  "luce": "giorno",
  "aspetto": "villaggio: casette di legno e recinti",
  "plastico": {
   "largo": 22,
   "profondo": 20,
   "x0": -11,
   "x1": 11,
   "z0": -11,
   "z1": 9,
   "spessore": 2
  },
  "mappa": " S  A  A  ╮\n ·  ·  ·  │\n F  A  r  ╯",
  "pezzi": [
   {
    "n": 1,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -8,
    "y": 0,
    "z": -4,
    "rot": 90,
    "note": ""
   },
   {
    "n": 2,
    "pezzo": "stazione di partenza",
    "tipo": "stazione-partenza",
    "modello": "forme semplici (binari.md)",
    "x": -8,
    "y": 0,
    "z": -4,
    "rot": 90,
    "note": "la banchina sta dietro il binario",
    "specchiata": false
   },
   {
    "n": 3,
    "pezzo": "treno, pancia rossa",
    "tipo": "treno",
    "modello": "treno (EIN-3248)",
    "x": -6,
    "y": 0,
    "z": -4,
    "rot": 90,
    "note": "fermo al centro della stazione"
   },
   {
    "n": 4,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -4,
    "y": 0,
    "z": -4,
    "rot": 90,
    "note": ""
   },
   {
    "n": 5,
    "pezzo": "magnete 1",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": -2,
    "y": 0.1,
    "z": -4,
    "rot": 90,
    "note": "polo iniziale **azzurro** in su",
    "magnete": 1,
    "polo": "azzurro",
    "bloccato": false
   },
   {
    "n": 6,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 0,
    "y": 0,
    "z": -4,
    "rot": 90,
    "note": ""
   },
   {
    "n": 7,
    "pezzo": "magnete 2",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": 2,
    "y": 0.1,
    "z": -4,
    "rot": 90,
    "note": "polo iniziale **azzurro** in su",
    "magnete": 2,
    "polo": "azzurro",
    "bloccato": false
   },
   {
    "n": 8,
    "pezzo": "curva destra",
    "tipo": "curva-destra",
    "modello": "railroad-corner-small.glb",
    "x": 4,
    "y": 0,
    "z": -4,
    "rot": 90,
    "note": "curva a U"
   },
   {
    "n": 9,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 6,
    "y": 0,
    "z": -2,
    "rot": 0,
    "note": "curva a U"
   },
   {
    "n": 10,
    "pezzo": "curva destra",
    "tipo": "curva-destra",
    "modello": "railroad-corner-small.glb",
    "x": 6,
    "y": 0,
    "z": 2,
    "rot": 0,
    "note": "curva a U"
   },
   {
    "n": 11,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 4,
    "y": 0,
    "z": 4,
    "rot": -90,
    "note": ""
   },
   {
    "n": 12,
    "pezzo": "magnete 3",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": 2,
    "y": 0.1,
    "z": 4,
    "rot": -90,
    "note": "polo iniziale **rosso** in su **bloccato** (lucchetto verso la camera)",
    "magnete": 3,
    "polo": "rosso",
    "bloccato": true
   },
   {
    "n": 13,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 0,
    "y": 0,
    "z": 4,
    "rot": -90,
    "note": ""
   },
   {
    "n": 14,
    "pezzo": "magnete 4",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": -2,
    "y": 0.1,
    "z": 4,
    "rot": -90,
    "note": "polo iniziale **azzurro** in su",
    "magnete": 4,
    "polo": "azzurro",
    "bloccato": false
   },
   {
    "n": 15,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -4,
    "y": 0,
    "z": 4,
    "rot": -90,
    "note": ""
   },
   {
    "n": 16,
    "pezzo": "stazione di arrivo + bandierina + respingente",
    "tipo": "stazione-arrivo",
    "modello": "forme semplici (binari.md)",
    "x": -4,
    "y": 0,
    "z": 4,
    "rot": -90,
    "note": "specchiata: scale.x = −1, così sta dietro il binario",
    "specchiata": true
   }
  ],
  "forme": [],
  "decorazioni": [
   {
    "n": 1,
    "nome": "roccia piccola",
    "file": "quaternius-rock-small.glb",
    "x": -5.5,
    "z": -10,
    "rot": -60,
    "altezza": 0.5
   },
   {
    "n": 2,
    "nome": "casetta 1",
    "file": "quaternius-hut-a.glb",
    "x": 9,
    "z": -8.5,
    "rot": 75,
    "altezza": 2.6
   },
   {
    "n": 3,
    "nome": "casetta 1",
    "file": "quaternius-hut-a.glb",
    "x": -8.5,
    "z": -8,
    "rot": -180,
    "altezza": 2.6
   },
   {
    "n": 4,
    "nome": "casetta 2",
    "file": "quaternius-hut-b.glb",
    "x": -4.5,
    "z": -8,
    "rot": -105,
    "altezza": 2.4
   },
   {
    "n": 5,
    "nome": "casetta 2",
    "file": "quaternius-hut-b.glb",
    "x": 5.5,
    "z": -8,
    "rot": -165,
    "altezza": 2.4
   },
   {
    "n": 6,
    "nome": "recinto (lungo 4,3)",
    "file": "quaternius-fence.glb",
    "x": 0.5,
    "z": -7,
    "rot": 0,
    "altezza": 0.8
   },
   {
    "n": 7,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": 7,
    "z": -6.5,
    "rot": 15,
    "altezza": 0.35
   },
   {
    "n": 8,
    "nome": "cespuglio 1",
    "file": "quaternius-bush-a.glb",
    "x": -10,
    "z": -5,
    "rot": -60,
    "altezza": 0.8
   },
   {
    "n": 9,
    "nome": "cespuglio 1",
    "file": "quaternius-bush-a.glb",
    "x": -8.5,
    "z": -4.5,
    "rot": -15,
    "altezza": 0.8
   },
   {
    "n": 10,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": 9.5,
    "z": -3.5,
    "rot": -165,
    "altezza": 0.35
   },
   {
    "n": 11,
    "nome": "cespuglio 1",
    "file": "quaternius-bush-a.glb",
    "x": -9,
    "z": -3,
    "rot": -30,
    "altezza": 0.8
   },
   {
    "n": 12,
    "nome": "albero tondo",
    "file": "kenney-tree_default.glb",
    "x": 9,
    "z": -1,
    "rot": -105,
    "altezza": 3.5
   },
   {
    "n": 13,
    "nome": "cespuglio 1",
    "file": "quaternius-bush-a.glb",
    "x": -6,
    "z": 0,
    "rot": 0,
    "altezza": 0.8
   },
   {
    "n": 14,
    "nome": "recinto (lungo 4,3)",
    "file": "quaternius-fence.glb",
    "x": 1.5,
    "z": 1,
    "rot": 0,
    "altezza": 0.8
   },
   {
    "n": 15,
    "nome": "roccia piccola",
    "file": "quaternius-rock-small.glb",
    "x": 9,
    "z": 1,
    "rot": -45,
    "altezza": 0.5
   },
   {
    "n": 16,
    "nome": "albero tondo",
    "file": "kenney-tree_default.glb",
    "x": -9,
    "z": 1.5,
    "rot": 15,
    "altezza": 3.5
   },
   {
    "n": 17,
    "nome": "albero tondo",
    "file": "kenney-tree_default.glb",
    "x": 9.5,
    "z": 3.5,
    "rot": -180,
    "altezza": 3.5
   },
   {
    "n": 18,
    "nome": "albero tondo",
    "file": "kenney-tree_default.glb",
    "x": -9,
    "z": 6.5,
    "rot": 75,
    "altezza": 3.5
   },
   {
    "n": 19,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": -6,
    "z": 7,
    "rot": 45,
    "altezza": 0.35
   },
   {
    "n": 20,
    "nome": "roccia piccola",
    "file": "quaternius-rock-small.glb",
    "x": -3.5,
    "z": 8,
    "rot": 105,
    "altezza": 0.5
   },
   {
    "n": 21,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": 2.5,
    "z": 8,
    "rot": 15,
    "altezza": 0.35
   }
  ],
  "livelliMd": {
   "lettere": "S A A r A F",
   "soluzione": [
    1,
    2,
    4
   ],
   "tocchi": 3,
   "secondi": 30,
   "impara": "tre magneti da girare guardando quello bloccato.",
   "magneti": [
    {
     "magnete": 1,
     "inizio": "azzurro",
     "pancia": "rosso",
     "cosa": "girare"
    },
    {
     "magnete": 2,
     "inizio": "azzurro",
     "pancia": "rosso",
     "cosa": "girare"
    },
    {
     "magnete": 3,
     "inizio": "rosso (bloccato)",
     "pancia": "rosso",
     "cosa": "bloccato, già giusto"
    },
    {
     "magnete": 4,
     "inizio": "azzurro",
     "pancia": "rosso",
     "cosa": "girare"
    }
   ]
  }
 },
 {
  "numero": 5,
  "lettere": "S R A R C A R A F",
  "luce": "tramonto",
  "aspetto": "bosco di coni verdi al tramonto",
  "plastico": {
   "largo": 30,
   "profondo": 20,
   "x0": -15,
   "x1": 15,
   "z0": -11,
   "z1": 9,
   "spessore": 2
  },
  "mappa": " S  R  A  R  C  ╮\n ·  ·  ·  ·  ·  │\n ·  F  A  R  A  ╯",
  "pezzi": [
   {
    "n": 1,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -12,
    "y": 0,
    "z": -4,
    "rot": 90,
    "note": ""
   },
   {
    "n": 2,
    "pezzo": "stazione di partenza",
    "tipo": "stazione-partenza",
    "modello": "forme semplici (binari.md)",
    "x": -12,
    "y": 0,
    "z": -4,
    "rot": 90,
    "note": "la banchina sta dietro il binario",
    "specchiata": false
   },
   {
    "n": 3,
    "pezzo": "treno, pancia rossa",
    "tipo": "treno",
    "modello": "treno (EIN-3248)",
    "x": -10,
    "y": 0,
    "z": -4,
    "rot": 90,
    "note": "fermo al centro della stazione"
   },
   {
    "n": 4,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -8,
    "y": 0,
    "z": -4,
    "rot": 90,
    "note": ""
   },
   {
    "n": 5,
    "pezzo": "magnete 1",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": -6,
    "y": 0.1,
    "z": -4,
    "rot": 90,
    "note": "polo iniziale **rosso** in su",
    "magnete": 1,
    "polo": "rosso",
    "bloccato": false
   },
   {
    "n": 6,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -4,
    "y": 0,
    "z": -4,
    "rot": 90,
    "note": ""
   },
   {
    "n": 7,
    "pezzo": "magnete 2",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": -2,
    "y": 0.1,
    "z": -4,
    "rot": 90,
    "note": "polo iniziale **azzurro** in su",
    "magnete": 2,
    "polo": "azzurro",
    "bloccato": false
   },
   {
    "n": 8,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 0,
    "y": 0,
    "z": -4,
    "rot": 90,
    "note": ""
   },
   {
    "n": 9,
    "pezzo": "magnete 3",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": 2,
    "y": 0.1,
    "z": -4,
    "rot": 90,
    "note": "polo iniziale **rosso** in su",
    "magnete": 3,
    "polo": "rosso",
    "bloccato": false
   },
   {
    "n": 10,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 4,
    "y": 0,
    "z": -4,
    "rot": 90,
    "note": ""
   },
   {
    "n": 11,
    "pezzo": "cancello",
    "tipo": "cancello",
    "modello": "cancello (magneti.md)",
    "x": 6,
    "y": 0.1,
    "z": -4,
    "rot": 90,
    "note": "arco **azzurro**: dopo il cancello la pancia è azzurra",
    "arco": "azzurro"
   },
   {
    "n": 12,
    "pezzo": "curva destra",
    "tipo": "curva-destra",
    "modello": "railroad-corner-small.glb",
    "x": 8,
    "y": 0,
    "z": -4,
    "rot": 90,
    "note": "curva a U"
   },
   {
    "n": 13,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 10,
    "y": 0,
    "z": -2,
    "rot": 0,
    "note": "curva a U"
   },
   {
    "n": 14,
    "pezzo": "curva destra",
    "tipo": "curva-destra",
    "modello": "railroad-corner-small.glb",
    "x": 10,
    "y": 0,
    "z": 2,
    "rot": 0,
    "note": "curva a U"
   },
   {
    "n": 15,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 8,
    "y": 0,
    "z": 4,
    "rot": -90,
    "note": ""
   },
   {
    "n": 16,
    "pezzo": "magnete 4",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": 6,
    "y": 0.1,
    "z": 4,
    "rot": -90,
    "note": "polo iniziale **azzurro** in su",
    "magnete": 4,
    "polo": "azzurro",
    "bloccato": false
   },
   {
    "n": 17,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 4,
    "y": 0,
    "z": 4,
    "rot": -90,
    "note": ""
   },
   {
    "n": 18,
    "pezzo": "magnete 5",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": 2,
    "y": 0.1,
    "z": 4,
    "rot": -90,
    "note": "polo iniziale **rosso** in su",
    "magnete": 5,
    "polo": "rosso",
    "bloccato": false
   },
   {
    "n": 19,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 0,
    "y": 0,
    "z": 4,
    "rot": -90,
    "note": ""
   },
   {
    "n": 20,
    "pezzo": "magnete 6",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": -2,
    "y": 0.1,
    "z": 4,
    "rot": -90,
    "note": "polo iniziale **azzurro** in su",
    "magnete": 6,
    "polo": "azzurro",
    "bloccato": false
   },
   {
    "n": 21,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -4,
    "y": 0,
    "z": 4,
    "rot": -90,
    "note": ""
   },
   {
    "n": 22,
    "pezzo": "stazione di arrivo + bandierina + respingente",
    "tipo": "stazione-arrivo",
    "modello": "forme semplici (binari.md)",
    "x": -4,
    "y": 0,
    "z": 4,
    "rot": -90,
    "note": "specchiata: scale.x = −1, così sta dietro il binario",
    "specchiata": true
   }
  ],
  "forme": [],
  "decorazioni": [
   {
    "n": 1,
    "nome": "cespuglio 2",
    "file": "quaternius-bush-b.glb",
    "x": 10.5,
    "z": -10,
    "rot": 90,
    "altezza": 0.7
   },
   {
    "n": 2,
    "nome": "albero a cono",
    "file": "kenney-tree_cone.glb",
    "x": -10,
    "z": -9.5,
    "rot": 60,
    "altezza": 3.8
   },
   {
    "n": 3,
    "nome": "albero a cono",
    "file": "kenney-tree_cone.glb",
    "x": -5.5,
    "z": -9.5,
    "rot": 75,
    "altezza": 3.8
   },
   {
    "n": 4,
    "nome": "albero a cono",
    "file": "kenney-tree_cone.glb",
    "x": 0,
    "z": -9,
    "rot": -45,
    "altezza": 3.8
   },
   {
    "n": 5,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": 3,
    "z": -9,
    "rot": 135,
    "altezza": 0.3
   },
   {
    "n": 6,
    "nome": "albero a cono",
    "file": "kenney-tree_cone.glb",
    "x": 7.5,
    "z": -9,
    "rot": 15,
    "altezza": 3.8
   },
   {
    "n": 7,
    "nome": "albero a cono",
    "file": "kenney-tree_cone.glb",
    "x": -8,
    "z": -8.5,
    "rot": 75,
    "altezza": 3.8
   },
   {
    "n": 8,
    "nome": "albero basso",
    "file": "kenney-tree_fat.glb",
    "x": 5,
    "z": -8.5,
    "rot": 75,
    "altezza": 2.5
   },
   {
    "n": 9,
    "nome": "albero a cono",
    "file": "kenney-tree_cone.glb",
    "x": -13,
    "z": -8,
    "rot": 15,
    "altezza": 3.8
   },
   {
    "n": 10,
    "nome": "albero a cono",
    "file": "kenney-tree_cone.glb",
    "x": -3,
    "z": -8,
    "rot": 90,
    "altezza": 3.8
   },
   {
    "n": 11,
    "nome": "albero a cono",
    "file": "kenney-tree_cone.glb",
    "x": 13,
    "z": -8,
    "rot": -60,
    "altezza": 3.8
   },
   {
    "n": 12,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": 0,
    "z": -7.5,
    "rot": -90,
    "altezza": 0.3
   },
   {
    "n": 13,
    "nome": "albero a cono",
    "file": "kenney-tree_cone.glb",
    "x": 10,
    "z": -7.5,
    "rot": 120,
    "altezza": 3.8
   },
   {
    "n": 14,
    "nome": "albero basso",
    "file": "kenney-tree_fat.glb",
    "x": -11,
    "z": -7,
    "rot": -165,
    "altezza": 2.5
   },
   {
    "n": 15,
    "nome": "cespuglio 2",
    "file": "quaternius-bush-b.glb",
    "x": 4,
    "z": -7,
    "rot": 90,
    "altezza": 0.7
   },
   {
    "n": 16,
    "nome": "albero a cono",
    "file": "kenney-tree_cone.glb",
    "x": -13,
    "z": -3,
    "rot": -180,
    "altezza": 3.8
   },
   {
    "n": 17,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": 13,
    "z": -3,
    "rot": 60,
    "altezza": 0.3
   },
   {
    "n": 18,
    "nome": "roccia media",
    "file": "quaternius-rock-medium.glb",
    "x": 1.5,
    "z": -0.5,
    "rot": -150,
    "altezza": 0.8
   },
   {
    "n": 19,
    "nome": "roccia media",
    "file": "quaternius-rock-medium.glb",
    "x": -9,
    "z": 0,
    "rot": -105,
    "altezza": 0.8
   },
   {
    "n": 20,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": -2,
    "z": 0.5,
    "rot": -105,
    "altezza": 0.3
   },
   {
    "n": 21,
    "nome": "cespuglio 2",
    "file": "quaternius-bush-b.glb",
    "x": 5.5,
    "z": 0.5,
    "rot": -75,
    "altezza": 0.7
   },
   {
    "n": 22,
    "nome": "albero a cono",
    "file": "kenney-tree_cone.glb",
    "x": 13.5,
    "z": 0.5,
    "rot": 120,
    "altezza": 3.8
   },
   {
    "n": 23,
    "nome": "cespuglio 2",
    "file": "quaternius-bush-b.glb",
    "x": -12.5,
    "z": 1.5,
    "rot": -135,
    "altezza": 0.7
   },
   {
    "n": 24,
    "nome": "albero basso",
    "file": "kenney-tree_fat.glb",
    "x": -12.5,
    "z": 4,
    "rot": -150,
    "altezza": 2.5
   },
   {
    "n": 25,
    "nome": "albero a cono",
    "file": "kenney-tree_cone.glb",
    "x": -10.5,
    "z": 5.5,
    "rot": 60,
    "altezza": 3.8
   },
   {
    "n": 26,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": -9.5,
    "z": 7.5,
    "rot": -165,
    "altezza": 0.3
   },
   {
    "n": 27,
    "nome": "roccia media",
    "file": "quaternius-rock-medium.glb",
    "x": -4,
    "z": 7.5,
    "rot": 105,
    "altezza": 0.8
   },
   {
    "n": 28,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": -2.5,
    "z": 8,
    "rot": 90,
    "altezza": 0.3
   }
  ],
  "livelliMd": {
   "lettere": "S R A R C A R A F",
   "soluzione": [
    2,
    5
   ],
   "tocchi": 2,
   "secondi": 35,
   "impara": "dopo il cancello la pancia è azzurra: i magneti dopo vanno azzurri.",
   "magneti": [
    {
     "magnete": 1,
     "inizio": "rosso",
     "pancia": "rosso",
     "cosa": "lasciare"
    },
    {
     "magnete": 2,
     "inizio": "azzurro",
     "pancia": "rosso",
     "cosa": "girare"
    },
    {
     "magnete": 3,
     "inizio": "rosso",
     "pancia": "rosso",
     "cosa": "lasciare"
    },
    {
     "magnete": 4,
     "inizio": "azzurro",
     "pancia": "azzurro",
     "cosa": "lasciare"
    },
    {
     "magnete": 5,
     "inizio": "rosso",
     "pancia": "azzurro",
     "cosa": "girare"
    },
    {
     "magnete": 6,
     "inizio": "azzurro",
     "pancia": "azzurro",
     "cosa": "lasciare"
    }
   ]
  }
 },
 {
  "numero": 6,
  "lettere": "S A R A C R A R F",
  "luce": "giorno",
  "aspetto": "campo di fiori e colline a strati",
  "plastico": {
   "largo": 26,
   "profondo": 28,
   "x0": -13,
   "x1": 13,
   "z0": -15,
   "z1": 13,
   "spessore": 2.6
  },
  "mappa": " ·  S  A  R  ╮\n ·  ·  ·  ·  │\n ╭  R  C  A  ╯\n │  ·  ·  ·  ·\n ╰  A  R  F  ·",
  "pezzi": [
   {
    "n": 1,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -6,
    "y": 0,
    "z": -8,
    "rot": 90,
    "note": ""
   },
   {
    "n": 2,
    "pezzo": "stazione di partenza",
    "tipo": "stazione-partenza",
    "modello": "forme semplici (binari.md)",
    "x": -6,
    "y": 0,
    "z": -8,
    "rot": 90,
    "note": "la banchina sta dietro il binario",
    "specchiata": false
   },
   {
    "n": 3,
    "pezzo": "treno, pancia rossa",
    "tipo": "treno",
    "modello": "treno (EIN-3248)",
    "x": -4,
    "y": 0,
    "z": -8,
    "rot": 90,
    "note": "fermo al centro della stazione"
   },
   {
    "n": 4,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -2,
    "y": 0,
    "z": -8,
    "rot": 90,
    "note": ""
   },
   {
    "n": 5,
    "pezzo": "magnete 1",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": 0,
    "y": 0.1,
    "z": -8,
    "rot": 90,
    "note": "polo iniziale **azzurro** in su",
    "magnete": 1,
    "polo": "azzurro",
    "bloccato": false
   },
   {
    "n": 6,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 2,
    "y": 0,
    "z": -8,
    "rot": 90,
    "note": ""
   },
   {
    "n": 7,
    "pezzo": "magnete 2",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": 4,
    "y": 0.1,
    "z": -8,
    "rot": 90,
    "note": "polo iniziale **rosso** in su",
    "magnete": 2,
    "polo": "rosso",
    "bloccato": false
   },
   {
    "n": 8,
    "pezzo": "curva destra",
    "tipo": "curva-destra",
    "modello": "railroad-corner-small.glb",
    "x": 6,
    "y": 0,
    "z": -8,
    "rot": 90,
    "note": "curva a U"
   },
   {
    "n": 9,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 8,
    "y": 0,
    "z": -6,
    "rot": 0,
    "note": "curva a U"
   },
   {
    "n": 10,
    "pezzo": "curva destra",
    "tipo": "curva-destra",
    "modello": "railroad-corner-small.glb",
    "x": 8,
    "y": 0,
    "z": -2,
    "rot": 0,
    "note": "curva a U"
   },
   {
    "n": 11,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 6,
    "y": 0,
    "z": 0,
    "rot": -90,
    "note": ""
   },
   {
    "n": 12,
    "pezzo": "magnete 3",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": 4,
    "y": 0.1,
    "z": 0,
    "rot": -90,
    "note": "polo iniziale **azzurro** in su",
    "magnete": 3,
    "polo": "azzurro",
    "bloccato": false
   },
   {
    "n": 13,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 2,
    "y": 0,
    "z": 0,
    "rot": -90,
    "note": ""
   },
   {
    "n": 14,
    "pezzo": "cancello",
    "tipo": "cancello",
    "modello": "cancello (magneti.md)",
    "x": 0,
    "y": 0.1,
    "z": 0,
    "rot": -90,
    "note": "arco **azzurro**: dopo il cancello la pancia è azzurra",
    "arco": "azzurro"
   },
   {
    "n": 15,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -2,
    "y": 0,
    "z": 0,
    "rot": -90,
    "note": ""
   },
   {
    "n": 16,
    "pezzo": "magnete 4",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": -4,
    "y": 0.1,
    "z": 0,
    "rot": -90,
    "note": "polo iniziale **rosso** in su",
    "magnete": 4,
    "polo": "rosso",
    "bloccato": false
   },
   {
    "n": 17,
    "pezzo": "curva sinistra",
    "tipo": "curva-sinistra",
    "modello": "railroad-corner-small.glb",
    "x": -8,
    "y": 0,
    "z": 2,
    "rot": 180,
    "note": "curva a U (il file girato, binari.md)"
   },
   {
    "n": 18,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -8,
    "y": 0,
    "z": 2,
    "rot": 0,
    "note": "curva a U"
   },
   {
    "n": 19,
    "pezzo": "curva sinistra",
    "tipo": "curva-sinistra",
    "modello": "railroad-corner-small.glb",
    "x": -6,
    "y": 0,
    "z": 8,
    "rot": -90,
    "note": "curva a U (il file girato, binari.md)"
   },
   {
    "n": 20,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -6,
    "y": 0,
    "z": 8,
    "rot": 90,
    "note": ""
   },
   {
    "n": 21,
    "pezzo": "magnete 5",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": -4,
    "y": 0.1,
    "z": 8,
    "rot": 90,
    "note": "polo iniziale **azzurro** in su",
    "magnete": 5,
    "polo": "azzurro",
    "bloccato": false
   },
   {
    "n": 22,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -2,
    "y": 0,
    "z": 8,
    "rot": 90,
    "note": ""
   },
   {
    "n": 23,
    "pezzo": "magnete 6",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": 0,
    "y": 0.1,
    "z": 8,
    "rot": 90,
    "note": "polo iniziale **rosso** in su",
    "magnete": 6,
    "polo": "rosso",
    "bloccato": false
   },
   {
    "n": 24,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 2,
    "y": 0,
    "z": 8,
    "rot": 90,
    "note": ""
   },
   {
    "n": 25,
    "pezzo": "stazione di arrivo + bandierina + respingente",
    "tipo": "stazione-arrivo",
    "modello": "forme semplici (binari.md)",
    "x": 2,
    "y": 0,
    "z": 8,
    "rot": 90,
    "note": "la banchina sta dietro il binario",
    "specchiata": false
   }
  ],
  "forme": [],
  "decorazioni": [
   {
    "n": 1,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": -7.5,
    "z": -13.5,
    "rot": -30,
    "altezza": 0.35
   },
   {
    "n": 2,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": -6.5,
    "z": -13.5,
    "rot": 135,
    "altezza": 0.3
   },
   {
    "n": 3,
    "nome": "quercia",
    "file": "kenney-tree_oak.glb",
    "x": -4.5,
    "z": -12.5,
    "rot": 15,
    "altezza": 3
   },
   {
    "n": 4,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": 1.5,
    "z": -12.5,
    "rot": 75,
    "altezza": 0.35
   },
   {
    "n": 5,
    "nome": "quercia",
    "file": "kenney-tree_oak.glb",
    "x": 4.5,
    "z": -12.5,
    "rot": 30,
    "altezza": 3
   },
   {
    "n": 6,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": -3.5,
    "z": -10.5,
    "rot": -135,
    "altezza": 0.35
   },
   {
    "n": 7,
    "nome": "quercia",
    "file": "kenney-tree_oak.glb",
    "x": -9,
    "z": -9.5,
    "rot": 45,
    "altezza": 3
   },
   {
    "n": 8,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": -11.5,
    "z": -9,
    "rot": 135,
    "altezza": 0.35
   },
   {
    "n": 9,
    "nome": "cespuglio 1",
    "file": "quaternius-bush-a.glb",
    "x": -6.5,
    "z": -6.5,
    "rot": -135,
    "altezza": 0.8
   },
   {
    "n": 10,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": -11.5,
    "z": -5.5,
    "rot": -180,
    "altezza": 0.3
   },
   {
    "n": 11,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": -7.5,
    "z": -4.5,
    "rot": -90,
    "altezza": 0.35
   },
   {
    "n": 12,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": 3.5,
    "z": -3.5,
    "rot": -30,
    "altezza": 0.35
   },
   {
    "n": 13,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": -10.5,
    "z": -3,
    "rot": 75,
    "altezza": 0.3
   },
   {
    "n": 14,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": 11,
    "z": -2.5,
    "rot": -135,
    "altezza": 0.3
   },
   {
    "n": 15,
    "nome": "albero tondo",
    "file": "kenney-tree_default.glb",
    "x": -11,
    "z": 0,
    "rot": 30,
    "altezza": 3.5
   },
   {
    "n": 16,
    "nome": "cespuglio 1",
    "file": "quaternius-bush-a.glb",
    "x": 11,
    "z": 0.5,
    "rot": -15,
    "altezza": 0.8
   },
   {
    "n": 17,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": -1,
    "z": 3,
    "rot": -165,
    "altezza": 0.3
   },
   {
    "n": 18,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": 2,
    "z": 3,
    "rot": 30,
    "altezza": 0.35
   },
   {
    "n": 19,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": -4,
    "z": 4,
    "rot": 0,
    "altezza": 0.35
   },
   {
    "n": 20,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": -3,
    "z": 5,
    "rot": 45,
    "altezza": 0.35
   },
   {
    "n": 21,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": -1.5,
    "z": 5.5,
    "rot": 135,
    "altezza": 0.35
   },
   {
    "n": 22,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": 9,
    "z": 6,
    "rot": 30,
    "altezza": 0.35
   },
   {
    "n": 23,
    "nome": "albero tondo",
    "file": "kenney-tree_default.glb",
    "x": 10.5,
    "z": 7,
    "rot": -120,
    "altezza": 3.5
   },
   {
    "n": 24,
    "nome": "cespuglio 1",
    "file": "quaternius-bush-a.glb",
    "x": -12,
    "z": 7.5,
    "rot": 90,
    "altezza": 0.8
   },
   {
    "n": 25,
    "nome": "albero tondo",
    "file": "kenney-tree_default.glb",
    "x": 7,
    "z": 7.5,
    "rot": -135,
    "altezza": 3.5
   },
   {
    "n": 26,
    "nome": "quercia",
    "file": "kenney-tree_oak.glb",
    "x": 9,
    "z": 9.5,
    "rot": 60,
    "altezza": 3
   },
   {
    "n": 27,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": 1.5,
    "z": 11,
    "rot": -15,
    "altezza": 0.3
   },
   {
    "n": 28,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": 5.5,
    "z": 11,
    "rot": 120,
    "altezza": 0.3
   },
   {
    "n": 29,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": 11.5,
    "z": 11,
    "rot": -150,
    "altezza": 0.3
   },
   {
    "n": 30,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": 2.5,
    "z": 12,
    "rot": -45,
    "altezza": 0.35
   }
  ],
  "livelliMd": {
   "lettere": "S A R A C R A R F",
   "soluzione": [
    1,
    3,
    4,
    6
   ],
   "tocchi": 4,
   "secondi": 40,
   "impara": "prima del cancello rossi, dopo azzurri: due gruppi diversi.",
   "magneti": [
    {
     "magnete": 1,
     "inizio": "azzurro",
     "pancia": "rosso",
     "cosa": "girare"
    },
    {
     "magnete": 2,
     "inizio": "rosso",
     "pancia": "rosso",
     "cosa": "lasciare"
    },
    {
     "magnete": 3,
     "inizio": "azzurro",
     "pancia": "rosso",
     "cosa": "girare"
    },
    {
     "magnete": 4,
     "inizio": "rosso",
     "pancia": "azzurro",
     "cosa": "girare"
    },
    {
     "magnete": 5,
     "inizio": "azzurro",
     "pancia": "azzurro",
     "cosa": "lasciare"
    },
    {
     "magnete": 6,
     "inizio": "rosso",
     "pancia": "azzurro",
     "cosa": "girare"
    }
   ]
  }
 },
 {
  "numero": 7,
  "lettere": "S A R C a R A R C A R F",
  "luce": "giorno",
  "aspetto": "bosco misto con massi",
  "plastico": {
   "largo": 34,
   "profondo": 20,
   "x0": -17,
   "x1": 17,
   "z0": -11,
   "z1": 9,
   "spessore": 2
  },
  "mappa": " S  A  R  C  a  R  ╮\n ·  ·  ·  ·  ·  ·  │\n F  R  A  C  R  A  ╯",
  "pezzi": [
   {
    "n": 1,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -14,
    "y": 0,
    "z": -4,
    "rot": 90,
    "note": ""
   },
   {
    "n": 2,
    "pezzo": "stazione di partenza",
    "tipo": "stazione-partenza",
    "modello": "forme semplici (binari.md)",
    "x": -14,
    "y": 0,
    "z": -4,
    "rot": 90,
    "note": "la banchina sta dietro il binario",
    "specchiata": false
   },
   {
    "n": 3,
    "pezzo": "treno, pancia rossa",
    "tipo": "treno",
    "modello": "treno (EIN-3248)",
    "x": -12,
    "y": 0,
    "z": -4,
    "rot": 90,
    "note": "fermo al centro della stazione"
   },
   {
    "n": 4,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -10,
    "y": 0,
    "z": -4,
    "rot": 90,
    "note": ""
   },
   {
    "n": 5,
    "pezzo": "magnete 1",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": -8,
    "y": 0.1,
    "z": -4,
    "rot": 90,
    "note": "polo iniziale **azzurro** in su",
    "magnete": 1,
    "polo": "azzurro",
    "bloccato": false
   },
   {
    "n": 6,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -6,
    "y": 0,
    "z": -4,
    "rot": 90,
    "note": ""
   },
   {
    "n": 7,
    "pezzo": "magnete 2",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": -4,
    "y": 0.1,
    "z": -4,
    "rot": 90,
    "note": "polo iniziale **rosso** in su",
    "magnete": 2,
    "polo": "rosso",
    "bloccato": false
   },
   {
    "n": 8,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -2,
    "y": 0,
    "z": -4,
    "rot": 90,
    "note": ""
   },
   {
    "n": 9,
    "pezzo": "cancello",
    "tipo": "cancello",
    "modello": "cancello (magneti.md)",
    "x": 0,
    "y": 0.1,
    "z": -4,
    "rot": 90,
    "note": "arco **azzurro**: dopo il cancello la pancia è azzurra",
    "arco": "azzurro"
   },
   {
    "n": 10,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 2,
    "y": 0,
    "z": -4,
    "rot": 90,
    "note": ""
   },
   {
    "n": 11,
    "pezzo": "magnete 3",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": 4,
    "y": 0.1,
    "z": -4,
    "rot": 90,
    "note": "polo iniziale **azzurro** in su **bloccato** (lucchetto verso la camera)",
    "magnete": 3,
    "polo": "azzurro",
    "bloccato": true
   },
   {
    "n": 12,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 6,
    "y": 0,
    "z": -4,
    "rot": 90,
    "note": ""
   },
   {
    "n": 13,
    "pezzo": "magnete 4",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": 8,
    "y": 0.1,
    "z": -4,
    "rot": 90,
    "note": "polo iniziale **rosso** in su",
    "magnete": 4,
    "polo": "rosso",
    "bloccato": false
   },
   {
    "n": 14,
    "pezzo": "curva destra",
    "tipo": "curva-destra",
    "modello": "railroad-corner-small.glb",
    "x": 10,
    "y": 0,
    "z": -4,
    "rot": 90,
    "note": "curva a U"
   },
   {
    "n": 15,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 12,
    "y": 0,
    "z": -2,
    "rot": 0,
    "note": "curva a U"
   },
   {
    "n": 16,
    "pezzo": "curva destra",
    "tipo": "curva-destra",
    "modello": "railroad-corner-small.glb",
    "x": 12,
    "y": 0,
    "z": 2,
    "rot": 0,
    "note": "curva a U"
   },
   {
    "n": 17,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 10,
    "y": 0,
    "z": 4,
    "rot": -90,
    "note": ""
   },
   {
    "n": 18,
    "pezzo": "magnete 5",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": 8,
    "y": 0.1,
    "z": 4,
    "rot": -90,
    "note": "polo iniziale **azzurro** in su",
    "magnete": 5,
    "polo": "azzurro",
    "bloccato": false
   },
   {
    "n": 19,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 6,
    "y": 0,
    "z": 4,
    "rot": -90,
    "note": ""
   },
   {
    "n": 20,
    "pezzo": "magnete 6",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": 4,
    "y": 0.1,
    "z": 4,
    "rot": -90,
    "note": "polo iniziale **rosso** in su",
    "magnete": 6,
    "polo": "rosso",
    "bloccato": false
   },
   {
    "n": 21,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 2,
    "y": 0,
    "z": 4,
    "rot": -90,
    "note": ""
   },
   {
    "n": 22,
    "pezzo": "cancello",
    "tipo": "cancello",
    "modello": "cancello (magneti.md)",
    "x": 0,
    "y": 0.1,
    "z": 4,
    "rot": -90,
    "note": "arco **rosso**: dopo il cancello la pancia è rossa",
    "arco": "rosso"
   },
   {
    "n": 23,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -2,
    "y": 0,
    "z": 4,
    "rot": -90,
    "note": ""
   },
   {
    "n": 24,
    "pezzo": "magnete 7",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": -4,
    "y": 0.1,
    "z": 4,
    "rot": -90,
    "note": "polo iniziale **azzurro** in su",
    "magnete": 7,
    "polo": "azzurro",
    "bloccato": false
   },
   {
    "n": 25,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -6,
    "y": 0,
    "z": 4,
    "rot": -90,
    "note": ""
   },
   {
    "n": 26,
    "pezzo": "magnete 8",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": -8,
    "y": 0.1,
    "z": 4,
    "rot": -90,
    "note": "polo iniziale **rosso** in su",
    "magnete": 8,
    "polo": "rosso",
    "bloccato": false
   },
   {
    "n": 27,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -10,
    "y": 0,
    "z": 4,
    "rot": -90,
    "note": ""
   },
   {
    "n": 28,
    "pezzo": "stazione di arrivo + bandierina + respingente",
    "tipo": "stazione-arrivo",
    "modello": "forme semplici (binari.md)",
    "x": -10,
    "y": 0,
    "z": 4,
    "rot": -90,
    "note": "specchiata: scale.x = −1, così sta dietro il binario",
    "specchiata": true
   }
  ],
  "forme": [
   {
    "pezzo": "collina bassa",
    "forma": "mezza sfera schiacciata",
    "x": -11,
    "z": -8.4,
    "misure": "6 × 1,5 × 4",
    "numeri": [
     6,
     1.5,
     4
    ],
    "colore": "prato `#6B752D`, bordo in basso `#F9D59C`",
    "colori": [
     "#6B752D",
     "#F9D59C"
    ]
   }
  ],
  "decorazioni": [
   {
    "n": 1,
    "nome": "albero tondo",
    "file": "kenney-tree_default.glb",
    "x": -5.5,
    "z": -9.5,
    "rot": -45,
    "altezza": 3.5
   },
   {
    "n": 2,
    "nome": "cespuglio 1",
    "file": "quaternius-bush-a.glb",
    "x": -0.5,
    "z": -9.5,
    "rot": -75,
    "altezza": 0.8
   },
   {
    "n": 3,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": 15.5,
    "z": -9.5,
    "rot": -105,
    "altezza": 0.3
   },
   {
    "n": 4,
    "nome": "quercia",
    "file": "kenney-tree_oak.glb",
    "x": 7.5,
    "z": -9,
    "rot": -60,
    "altezza": 3
   },
   {
    "n": 5,
    "nome": "quercia",
    "file": "kenney-tree_oak.glb",
    "x": -2.5,
    "z": -8.5,
    "rot": 150,
    "altezza": 3
   },
   {
    "n": 6,
    "nome": "quercia",
    "file": "kenney-tree_oak.glb",
    "x": 4.5,
    "z": -8,
    "rot": -75,
    "altezza": 3
   },
   {
    "n": 7,
    "nome": "quercia",
    "file": "kenney-tree_oak.glb",
    "x": 12.5,
    "z": -8,
    "rot": -135,
    "altezza": 3
   },
   {
    "n": 8,
    "nome": "albero a cono",
    "file": "kenney-tree_cone.glb",
    "x": -15,
    "z": -7.5,
    "rot": -30,
    "altezza": 3.8
   },
   {
    "n": 9,
    "nome": "quercia",
    "file": "kenney-tree_oak.glb",
    "x": 0.5,
    "z": -7.5,
    "rot": -120,
    "altezza": 3
   },
   {
    "n": 10,
    "nome": "albero tondo",
    "file": "kenney-tree_default.glb",
    "x": 9.5,
    "z": -7,
    "rot": -60,
    "altezza": 3.5
   },
   {
    "n": 11,
    "nome": "albero a cono",
    "file": "kenney-tree_cone.glb",
    "x": 15,
    "z": -7,
    "rot": 165,
    "altezza": 3.8
   },
   {
    "n": 12,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": -15.5,
    "z": -4,
    "rot": -30,
    "altezza": 0.3
   },
   {
    "n": 13,
    "nome": "albero tondo",
    "file": "kenney-tree_default.glb",
    "x": 15,
    "z": -4,
    "rot": 135,
    "altezza": 3.5
   },
   {
    "n": 14,
    "nome": "albero a cono",
    "file": "kenney-tree_cone.glb",
    "x": -15,
    "z": -2,
    "rot": 15,
    "altezza": 3.8
   },
   {
    "n": 15,
    "nome": "roccia media",
    "file": "quaternius-rock-medium.glb",
    "x": 1.5,
    "z": -0.5,
    "rot": 75,
    "altezza": 0.8
   },
   {
    "n": 16,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": 4,
    "z": -0.5,
    "rot": 90,
    "altezza": 0.3
   },
   {
    "n": 17,
    "nome": "roccia grande",
    "file": "quaternius-rock-large.glb",
    "x": -2,
    "z": 0,
    "rot": 150,
    "altezza": 1.2
   },
   {
    "n": 18,
    "nome": "roccia grande",
    "file": "quaternius-rock-large.glb",
    "x": -11.5,
    "z": 0.5,
    "rot": 75,
    "altezza": 1.2
   },
   {
    "n": 19,
    "nome": "cespuglio 1",
    "file": "quaternius-bush-a.glb",
    "x": 2.5,
    "z": 0.5,
    "rot": -90,
    "altezza": 0.8
   },
   {
    "n": 20,
    "nome": "roccia grande",
    "file": "quaternius-rock-large.glb",
    "x": 7.5,
    "z": 0.5,
    "rot": -150,
    "altezza": 1.2
   },
   {
    "n": 21,
    "nome": "cespuglio 1",
    "file": "quaternius-bush-a.glb",
    "x": -7.5,
    "z": 1,
    "rot": -150,
    "altezza": 0.8
   },
   {
    "n": 22,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": 0.5,
    "z": 1,
    "rot": -45,
    "altezza": 0.3
   },
   {
    "n": 23,
    "nome": "albero a cono",
    "file": "kenney-tree_cone.glb",
    "x": -15,
    "z": 1.5,
    "rot": -150,
    "altezza": 3.8
   },
   {
    "n": 24,
    "nome": "cespuglio 1",
    "file": "quaternius-bush-a.glb",
    "x": -10,
    "z": 1.5,
    "rot": -165,
    "altezza": 0.8
   },
   {
    "n": 25,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": -5,
    "z": 1.5,
    "rot": 75,
    "altezza": 0.3
   },
   {
    "n": 26,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": -2,
    "z": 1.5,
    "rot": -15,
    "altezza": 0.3
   },
   {
    "n": 27,
    "nome": "roccia grande",
    "file": "quaternius-rock-large.glb",
    "x": 15,
    "z": 2,
    "rot": -150,
    "altezza": 1.2
   },
   {
    "n": 28,
    "nome": "albero a cono",
    "file": "kenney-tree_cone.glb",
    "x": -15,
    "z": 4.5,
    "rot": -60,
    "altezza": 3.8
   },
   {
    "n": 29,
    "nome": "albero tondo",
    "file": "kenney-tree_default.glb",
    "x": 15,
    "z": 4.5,
    "rot": -30,
    "altezza": 3.5
   },
   {
    "n": 30,
    "nome": "roccia media",
    "file": "quaternius-rock-medium.glb",
    "x": -15,
    "z": 6.5,
    "rot": -45,
    "altezza": 0.8
   },
   {
    "n": 31,
    "nome": "albero a cono",
    "file": "kenney-tree_cone.glb",
    "x": 15,
    "z": 7,
    "rot": 15,
    "altezza": 3.8
   },
   {
    "n": 32,
    "nome": "roccia media",
    "file": "quaternius-rock-medium.glb",
    "x": -13.5,
    "z": 7.5,
    "rot": -105,
    "altezza": 0.8
   },
   {
    "n": 33,
    "nome": "roccia media",
    "file": "quaternius-rock-medium.glb",
    "x": -9.5,
    "z": 7.5,
    "rot": -15,
    "altezza": 0.8
   }
  ],
  "livelliMd": {
   "lettere": "S A R C a R A R C A R F",
   "soluzione": [
    1,
    4,
    6,
    7
   ],
   "tocchi": 4,
   "secondi": 45,
   "impara": "due cancelli: rosso, azzurro, di nuovo rosso; il bloccato azzurro dice il polo del tratto di mezzo.",
   "magneti": [
    {
     "magnete": 1,
     "inizio": "azzurro",
     "pancia": "rosso",
     "cosa": "girare"
    },
    {
     "magnete": 2,
     "inizio": "rosso",
     "pancia": "rosso",
     "cosa": "lasciare"
    },
    {
     "magnete": 3,
     "inizio": "azzurro (bloccato)",
     "pancia": "azzurro",
     "cosa": "bloccato, già giusto"
    },
    {
     "magnete": 4,
     "inizio": "rosso",
     "pancia": "azzurro",
     "cosa": "girare"
    },
    {
     "magnete": 5,
     "inizio": "azzurro",
     "pancia": "azzurro",
     "cosa": "lasciare"
    },
    {
     "magnete": 6,
     "inizio": "rosso",
     "pancia": "azzurro",
     "cosa": "girare"
    },
    {
     "magnete": 7,
     "inizio": "azzurro",
     "pancia": "rosso",
     "cosa": "girare"
    },
    {
     "magnete": 8,
     "inizio": "rosso",
     "pancia": "rosso",
     "cosa": "lasciare"
    }
   ]
  }
 },
 {
  "numero": 8,
  "lettere": "S A R A C a R R C A R F",
  "luce": "tramonto",
  "aspetto": "paese del futuro: case tonde e lampioni",
  "plastico": {
   "largo": 30,
   "profondo": 28,
   "x0": -15,
   "x1": 15,
   "z0": -15,
   "z1": 13,
   "spessore": 2.8
  },
  "mappa": " ·  S  A  R  A  ╮\n ·  ·  ·  ·  ·  │\n ╭  R  R  a  C  ╯\n │  ·  ·  ·  ·  ·\n ╰  C  A  R  F  ·",
  "pezzi": [
   {
    "n": 1,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -8,
    "y": 0,
    "z": -8,
    "rot": 90,
    "note": ""
   },
   {
    "n": 2,
    "pezzo": "stazione di partenza",
    "tipo": "stazione-partenza",
    "modello": "forme semplici (binari.md)",
    "x": -8,
    "y": 0,
    "z": -8,
    "rot": 90,
    "note": "la banchina sta dietro il binario",
    "specchiata": false
   },
   {
    "n": 3,
    "pezzo": "treno, pancia rossa",
    "tipo": "treno",
    "modello": "treno (EIN-3248)",
    "x": -6,
    "y": 0,
    "z": -8,
    "rot": 90,
    "note": "fermo al centro della stazione"
   },
   {
    "n": 4,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -4,
    "y": 0,
    "z": -8,
    "rot": 90,
    "note": ""
   },
   {
    "n": 5,
    "pezzo": "magnete 1",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": -2,
    "y": 0.1,
    "z": -8,
    "rot": 90,
    "note": "polo iniziale **azzurro** in su",
    "magnete": 1,
    "polo": "azzurro",
    "bloccato": false
   },
   {
    "n": 6,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 0,
    "y": 0,
    "z": -8,
    "rot": 90,
    "note": ""
   },
   {
    "n": 7,
    "pezzo": "magnete 2",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": 2,
    "y": 0.1,
    "z": -8,
    "rot": 90,
    "note": "polo iniziale **rosso** in su",
    "magnete": 2,
    "polo": "rosso",
    "bloccato": false
   },
   {
    "n": 8,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 4,
    "y": 0,
    "z": -8,
    "rot": 90,
    "note": ""
   },
   {
    "n": 9,
    "pezzo": "magnete 3",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": 6,
    "y": 0.1,
    "z": -8,
    "rot": 90,
    "note": "polo iniziale **azzurro** in su",
    "magnete": 3,
    "polo": "azzurro",
    "bloccato": false
   },
   {
    "n": 10,
    "pezzo": "curva destra",
    "tipo": "curva-destra",
    "modello": "railroad-corner-small.glb",
    "x": 8,
    "y": 0,
    "z": -8,
    "rot": 90,
    "note": "curva a U"
   },
   {
    "n": 11,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 10,
    "y": 0,
    "z": -6,
    "rot": 0,
    "note": "curva a U"
   },
   {
    "n": 12,
    "pezzo": "curva destra",
    "tipo": "curva-destra",
    "modello": "railroad-corner-small.glb",
    "x": 10,
    "y": 0,
    "z": -2,
    "rot": 0,
    "note": "curva a U"
   },
   {
    "n": 13,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 8,
    "y": 0,
    "z": 0,
    "rot": -90,
    "note": ""
   },
   {
    "n": 14,
    "pezzo": "cancello",
    "tipo": "cancello",
    "modello": "cancello (magneti.md)",
    "x": 6,
    "y": 0.1,
    "z": 0,
    "rot": -90,
    "note": "arco **azzurro**: dopo il cancello la pancia è azzurra",
    "arco": "azzurro"
   },
   {
    "n": 15,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 4,
    "y": 0,
    "z": 0,
    "rot": -90,
    "note": ""
   },
   {
    "n": 16,
    "pezzo": "magnete 4",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": 2,
    "y": 0.1,
    "z": 0,
    "rot": -90,
    "note": "polo iniziale **azzurro** in su **bloccato** (lucchetto verso la camera)",
    "magnete": 4,
    "polo": "azzurro",
    "bloccato": true
   },
   {
    "n": 17,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 0,
    "y": 0,
    "z": 0,
    "rot": -90,
    "note": ""
   },
   {
    "n": 18,
    "pezzo": "magnete 5",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": -2,
    "y": 0.1,
    "z": 0,
    "rot": -90,
    "note": "polo iniziale **rosso** in su",
    "magnete": 5,
    "polo": "rosso",
    "bloccato": false
   },
   {
    "n": 19,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -4,
    "y": 0,
    "z": 0,
    "rot": -90,
    "note": ""
   },
   {
    "n": 20,
    "pezzo": "magnete 6",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": -6,
    "y": 0.1,
    "z": 0,
    "rot": -90,
    "note": "polo iniziale **rosso** in su",
    "magnete": 6,
    "polo": "rosso",
    "bloccato": false
   },
   {
    "n": 21,
    "pezzo": "curva sinistra",
    "tipo": "curva-sinistra",
    "modello": "railroad-corner-small.glb",
    "x": -10,
    "y": 0,
    "z": 2,
    "rot": 180,
    "note": "curva a U (il file girato, binari.md)"
   },
   {
    "n": 22,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -10,
    "y": 0,
    "z": 2,
    "rot": 0,
    "note": "curva a U"
   },
   {
    "n": 23,
    "pezzo": "curva sinistra",
    "tipo": "curva-sinistra",
    "modello": "railroad-corner-small.glb",
    "x": -8,
    "y": 0,
    "z": 8,
    "rot": -90,
    "note": "curva a U (il file girato, binari.md)"
   },
   {
    "n": 24,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -8,
    "y": 0,
    "z": 8,
    "rot": 90,
    "note": ""
   },
   {
    "n": 25,
    "pezzo": "cancello",
    "tipo": "cancello",
    "modello": "cancello (magneti.md)",
    "x": -6,
    "y": 0.1,
    "z": 8,
    "rot": 90,
    "note": "arco **rosso**: dopo il cancello la pancia è rossa",
    "arco": "rosso"
   },
   {
    "n": 26,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -4,
    "y": 0,
    "z": 8,
    "rot": 90,
    "note": ""
   },
   {
    "n": 27,
    "pezzo": "magnete 7",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": -2,
    "y": 0.1,
    "z": 8,
    "rot": 90,
    "note": "polo iniziale **azzurro** in su",
    "magnete": 7,
    "polo": "azzurro",
    "bloccato": false
   },
   {
    "n": 28,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 0,
    "y": 0,
    "z": 8,
    "rot": 90,
    "note": ""
   },
   {
    "n": 29,
    "pezzo": "magnete 8",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": 2,
    "y": 0.1,
    "z": 8,
    "rot": 90,
    "note": "polo iniziale **rosso** in su",
    "magnete": 8,
    "polo": "rosso",
    "bloccato": false
   },
   {
    "n": 30,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 4,
    "y": 0,
    "z": 8,
    "rot": 90,
    "note": ""
   },
   {
    "n": 31,
    "pezzo": "stazione di arrivo + bandierina + respingente",
    "tipo": "stazione-arrivo",
    "modello": "forme semplici (binari.md)",
    "x": 4,
    "y": 0,
    "z": 8,
    "rot": 90,
    "note": "la banchina sta dietro il binario",
    "specchiata": false
   }
  ],
  "forme": [],
  "decorazioni": [
   {
    "n": 1,
    "nome": "lampione",
    "file": "quaternius-streetlight.glb",
    "x": 9.5,
    "z": -13.5,
    "rot": 15,
    "altezza": 2.6
   },
   {
    "n": 2,
    "nome": "albero basso",
    "file": "kenney-tree_fat.glb",
    "x": -8,
    "z": -12.5,
    "rot": 165,
    "altezza": 2.5
   },
   {
    "n": 3,
    "nome": "lampione",
    "file": "quaternius-streetlight.glb",
    "x": -11,
    "z": -12,
    "rot": 45,
    "altezza": 2.6
   },
   {
    "n": 4,
    "nome": "albero basso",
    "file": "kenney-tree_fat.glb",
    "x": 8.5,
    "z": -12,
    "rot": 150,
    "altezza": 2.5
   },
   {
    "n": 5,
    "nome": "albero basso",
    "file": "kenney-tree_fat.glb",
    "x": -3.5,
    "z": -11.5,
    "rot": -90,
    "altezza": 2.5
   },
   {
    "n": 6,
    "nome": "casa tonda",
    "file": "quaternius-house-single.glb",
    "x": -10,
    "z": -9.5,
    "rot": 150,
    "altezza": 2.8
   },
   {
    "n": 7,
    "nome": "roccia piccola",
    "file": "quaternius-rock-small.glb",
    "x": -13,
    "z": -8,
    "rot": 30,
    "altezza": 0.5
   },
   {
    "n": 8,
    "nome": "albero basso",
    "file": "kenney-tree_fat.glb",
    "x": 13,
    "z": -8,
    "rot": 135,
    "altezza": 2.5
   },
   {
    "n": 9,
    "nome": "casa tonda",
    "file": "quaternius-house-single.glb",
    "x": -10.5,
    "z": -6,
    "rot": -135,
    "altezza": 2.8
   },
   {
    "n": 10,
    "nome": "cespuglio 2",
    "file": "quaternius-bush-b.glb",
    "x": 2,
    "z": -4.5,
    "rot": -30,
    "altezza": 0.7
   },
   {
    "n": 11,
    "nome": "cespuglio 2",
    "file": "quaternius-bush-b.glb",
    "x": -5.5,
    "z": -4,
    "rot": -60,
    "altezza": 0.7
   },
   {
    "n": 12,
    "nome": "cespuglio 2",
    "file": "quaternius-bush-b.glb",
    "x": 7.5,
    "z": -4,
    "rot": 90,
    "altezza": 0.7
   },
   {
    "n": 13,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": -12.5,
    "z": -3.5,
    "rot": 150,
    "altezza": 0.35
   },
   {
    "n": 14,
    "nome": "roccia piccola",
    "file": "quaternius-rock-small.glb",
    "x": -11,
    "z": -3,
    "rot": 30,
    "altezza": 0.5
   },
   {
    "n": 15,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": -1.5,
    "z": -3,
    "rot": 45,
    "altezza": 0.35
   },
   {
    "n": 16,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": 2.5,
    "z": -3,
    "rot": -15,
    "altezza": 0.35
   },
   {
    "n": 17,
    "nome": "roccia piccola",
    "file": "quaternius-rock-small.glb",
    "x": -9.5,
    "z": -2.5,
    "rot": -150,
    "altezza": 0.5
   },
   {
    "n": 18,
    "nome": "lampione",
    "file": "quaternius-streetlight.glb",
    "x": -0.5,
    "z": -2.5,
    "rot": 15,
    "altezza": 2.6
   },
   {
    "n": 19,
    "nome": "cespuglio 2",
    "file": "quaternius-bush-b.glb",
    "x": 5,
    "z": -2.5,
    "rot": 105,
    "altezza": 0.7
   },
   {
    "n": 20,
    "nome": "lampione",
    "file": "quaternius-streetlight.glb",
    "x": 13,
    "z": -2,
    "rot": 30,
    "altezza": 2.6
   },
   {
    "n": 21,
    "nome": "roccia piccola",
    "file": "quaternius-rock-small.glb",
    "x": 13.5,
    "z": -1,
    "rot": -135,
    "altezza": 0.5
   },
   {
    "n": 22,
    "nome": "cespuglio 2",
    "file": "quaternius-bush-b.glb",
    "x": 10.5,
    "z": 4.5,
    "rot": -60,
    "altezza": 0.7
   },
   {
    "n": 23,
    "nome": "lampione",
    "file": "quaternius-streetlight.glb",
    "x": 12.5,
    "z": 4.5,
    "rot": 120,
    "altezza": 2.6
   },
   {
    "n": 24,
    "nome": "lampione",
    "file": "quaternius-streetlight.glb",
    "x": -12.5,
    "z": 8,
    "rot": 45,
    "altezza": 2.6
   },
   {
    "n": 25,
    "nome": "casa tonda",
    "file": "quaternius-house-single.glb",
    "x": 10,
    "z": 8,
    "rot": 90,
    "altezza": 2.8
   },
   {
    "n": 26,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": -3.5,
    "z": 11.5,
    "rot": 105,
    "altezza": 0.35
   },
   {
    "n": 27,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": 9.5,
    "z": 11.5,
    "rot": 45,
    "altezza": 0.35
   }
  ],
  "livelliMd": {
   "lettere": "S A R A C a R R C A R F",
   "soluzione": [
    1,
    3,
    5,
    6,
    7
   ],
   "tocchi": 5,
   "secondi": 50,
   "impara": "il bloccato dopo il primo cancello conferma: qui serve azzurro.",
   "magneti": [
    {
     "magnete": 1,
     "inizio": "azzurro",
     "pancia": "rosso",
     "cosa": "girare"
    },
    {
     "magnete": 2,
     "inizio": "rosso",
     "pancia": "rosso",
     "cosa": "lasciare"
    },
    {
     "magnete": 3,
     "inizio": "azzurro",
     "pancia": "rosso",
     "cosa": "girare"
    },
    {
     "magnete": 4,
     "inizio": "azzurro (bloccato)",
     "pancia": "azzurro",
     "cosa": "bloccato, già giusto"
    },
    {
     "magnete": 5,
     "inizio": "rosso",
     "pancia": "azzurro",
     "cosa": "girare"
    },
    {
     "magnete": 6,
     "inizio": "rosso",
     "pancia": "azzurro",
     "cosa": "girare"
    },
    {
     "magnete": 7,
     "inizio": "azzurro",
     "pancia": "rosso",
     "cosa": "girare"
    },
    {
     "magnete": 8,
     "inizio": "rosso",
     "pancia": "rosso",
     "cosa": "lasciare"
    }
   ]
  }
 },
 {
  "numero": 9,
  "lettere": "S A R > A R C R A < A C A R A F",
  "luce": "giorno",
  "aspetto": "altopiano: il treno sale sulla collina e scende",
  "plastico": {
   "largo": 38,
   "profondo": 28,
   "x0": -19,
   "x1": 19,
   "z0": -15,
   "z1": 13,
   "spessore": 2.8
  },
  "mappa": " ·  S  A  R  >  A  R  ╮\n ·  ·  ·  ·  ·  ·  ·  │\n ╭  C  A  <  A  R  C  ╯\n │  ·  ·  ·  ·  ·  ·  ·\n ╰  A  R  A  F  ·  ·  ·",
  "pezzi": [
   {
    "n": 1,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -12,
    "y": 0,
    "z": -8,
    "rot": 90,
    "note": ""
   },
   {
    "n": 2,
    "pezzo": "stazione di partenza",
    "tipo": "stazione-partenza",
    "modello": "forme semplici (binari.md)",
    "x": -12,
    "y": 0,
    "z": -8,
    "rot": 90,
    "note": "la banchina sta dietro il binario",
    "specchiata": false
   },
   {
    "n": 3,
    "pezzo": "treno, pancia rossa",
    "tipo": "treno",
    "modello": "treno (EIN-3248)",
    "x": -10,
    "y": 0,
    "z": -8,
    "rot": 90,
    "note": "fermo al centro della stazione"
   },
   {
    "n": 4,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -8,
    "y": 0,
    "z": -8,
    "rot": 90,
    "note": ""
   },
   {
    "n": 5,
    "pezzo": "magnete 1",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": -6,
    "y": 0.1,
    "z": -8,
    "rot": 90,
    "note": "polo iniziale **azzurro** in su",
    "magnete": 1,
    "polo": "azzurro",
    "bloccato": false
   },
   {
    "n": 6,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -4,
    "y": 0,
    "z": -8,
    "rot": 90,
    "note": ""
   },
   {
    "n": 7,
    "pezzo": "magnete 2",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": -2,
    "y": 0.1,
    "z": -8,
    "rot": 90,
    "note": "polo iniziale **rosso** in su",
    "magnete": 2,
    "polo": "rosso",
    "bloccato": false
   },
   {
    "n": 8,
    "pezzo": "salita",
    "tipo": "salita",
    "modello": "railroad-straight-hill-complete.glb",
    "x": 0,
    "y": 0,
    "z": -8,
    "rot": 90,
    "note": "sale da 0 a 1 m"
   },
   {
    "n": 9,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 4,
    "y": 1,
    "z": -8,
    "rot": 90,
    "note": ""
   },
   {
    "n": 10,
    "pezzo": "magnete 3",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": 6,
    "y": 1.1,
    "z": -8,
    "rot": 90,
    "note": "polo iniziale **azzurro** in su",
    "magnete": 3,
    "polo": "azzurro",
    "bloccato": false
   },
   {
    "n": 11,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 8,
    "y": 1,
    "z": -8,
    "rot": 90,
    "note": ""
   },
   {
    "n": 12,
    "pezzo": "magnete 4",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": 10,
    "y": 1.1,
    "z": -8,
    "rot": 90,
    "note": "polo iniziale **rosso** in su",
    "magnete": 4,
    "polo": "rosso",
    "bloccato": false
   },
   {
    "n": 13,
    "pezzo": "curva destra",
    "tipo": "curva-destra",
    "modello": "railroad-corner-small.glb",
    "x": 12,
    "y": 1,
    "z": -8,
    "rot": 90,
    "note": "curva a U"
   },
   {
    "n": 14,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 14,
    "y": 1,
    "z": -6,
    "rot": 0,
    "note": "curva a U"
   },
   {
    "n": 15,
    "pezzo": "curva destra",
    "tipo": "curva-destra",
    "modello": "railroad-corner-small.glb",
    "x": 14,
    "y": 1,
    "z": -2,
    "rot": 0,
    "note": "curva a U"
   },
   {
    "n": 16,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 12,
    "y": 1,
    "z": 0,
    "rot": -90,
    "note": ""
   },
   {
    "n": 17,
    "pezzo": "cancello",
    "tipo": "cancello",
    "modello": "cancello (magneti.md)",
    "x": 10,
    "y": 1.1,
    "z": 0,
    "rot": -90,
    "note": "arco **azzurro**: dopo il cancello la pancia è azzurra",
    "arco": "azzurro"
   },
   {
    "n": 18,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 8,
    "y": 1,
    "z": 0,
    "rot": -90,
    "note": ""
   },
   {
    "n": 19,
    "pezzo": "magnete 5",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": 6,
    "y": 1.1,
    "z": 0,
    "rot": -90,
    "note": "polo iniziale **rosso** in su",
    "magnete": 5,
    "polo": "rosso",
    "bloccato": false
   },
   {
    "n": 20,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 4,
    "y": 1,
    "z": 0,
    "rot": -90,
    "note": ""
   },
   {
    "n": 21,
    "pezzo": "magnete 6",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": 2,
    "y": 1.1,
    "z": 0,
    "rot": -90,
    "note": "polo iniziale **azzurro** in su",
    "magnete": 6,
    "polo": "azzurro",
    "bloccato": false
   },
   {
    "n": 22,
    "pezzo": "discesa",
    "tipo": "discesa",
    "modello": "railroad-straight-hill-complete.glb",
    "x": -4,
    "y": 0,
    "z": 0,
    "rot": 90,
    "note": "scende da 1 a 0 m"
   },
   {
    "n": 23,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -4,
    "y": 0,
    "z": 0,
    "rot": -90,
    "note": ""
   },
   {
    "n": 24,
    "pezzo": "magnete 7",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": -6,
    "y": 0.1,
    "z": 0,
    "rot": -90,
    "note": "polo iniziale **azzurro** in su",
    "magnete": 7,
    "polo": "azzurro",
    "bloccato": false
   },
   {
    "n": 25,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -8,
    "y": 0,
    "z": 0,
    "rot": -90,
    "note": ""
   },
   {
    "n": 26,
    "pezzo": "cancello",
    "tipo": "cancello",
    "modello": "cancello (magneti.md)",
    "x": -10,
    "y": 0.1,
    "z": 0,
    "rot": -90,
    "note": "arco **rosso**: dopo il cancello la pancia è rossa",
    "arco": "rosso"
   },
   {
    "n": 27,
    "pezzo": "curva sinistra",
    "tipo": "curva-sinistra",
    "modello": "railroad-corner-small.glb",
    "x": -14,
    "y": 0,
    "z": 2,
    "rot": 180,
    "note": "curva a U (il file girato, binari.md)"
   },
   {
    "n": 28,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -14,
    "y": 0,
    "z": 2,
    "rot": 0,
    "note": "curva a U"
   },
   {
    "n": 29,
    "pezzo": "curva sinistra",
    "tipo": "curva-sinistra",
    "modello": "railroad-corner-small.glb",
    "x": -12,
    "y": 0,
    "z": 8,
    "rot": -90,
    "note": "curva a U (il file girato, binari.md)"
   },
   {
    "n": 30,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -12,
    "y": 0,
    "z": 8,
    "rot": 90,
    "note": ""
   },
   {
    "n": 31,
    "pezzo": "magnete 8",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": -10,
    "y": 0.1,
    "z": 8,
    "rot": 90,
    "note": "polo iniziale **azzurro** in su",
    "magnete": 8,
    "polo": "azzurro",
    "bloccato": false
   },
   {
    "n": 32,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -8,
    "y": 0,
    "z": 8,
    "rot": 90,
    "note": ""
   },
   {
    "n": 33,
    "pezzo": "magnete 9",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": -6,
    "y": 0.1,
    "z": 8,
    "rot": 90,
    "note": "polo iniziale **rosso** in su",
    "magnete": 9,
    "polo": "rosso",
    "bloccato": false
   },
   {
    "n": 34,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -4,
    "y": 0,
    "z": 8,
    "rot": 90,
    "note": ""
   },
   {
    "n": 35,
    "pezzo": "magnete 10",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": -2,
    "y": 0.1,
    "z": 8,
    "rot": 90,
    "note": "polo iniziale **azzurro** in su",
    "magnete": 10,
    "polo": "azzurro",
    "bloccato": false
   },
   {
    "n": 36,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 0,
    "y": 0,
    "z": 8,
    "rot": 90,
    "note": ""
   },
   {
    "n": 37,
    "pezzo": "stazione di arrivo + bandierina + respingente",
    "tipo": "stazione-arrivo",
    "modello": "forme semplici (binari.md)",
    "x": 0,
    "y": 0,
    "z": 8,
    "rot": 90,
    "note": "la banchina sta dietro il binario",
    "specchiata": false
   }
  ],
  "forme": [
   {
    "pezzo": "rialzo (altopiano)",
    "forma": "cubo arrotondato, spigoli 0,3",
    "x": 2,
    "z": 0,
    "misure": "4 × 1 × 4, da y 0 a y 1",
    "numeri": [
     4,
     1,
     4,
     0,
     1
    ],
    "colore": "sopra `#F9D59C`, fianchi `#D5B68B`",
    "colori": [
     "#F9D59C",
     "#D5B68B"
    ]
   },
   {
    "pezzo": "rialzo (altopiano)",
    "forma": "cubo arrotondato, spigoli 0,3",
    "x": 6,
    "z": -8,
    "misure": "4 × 1 × 4, da y 0 a y 1",
    "numeri": [
     4,
     1,
     4,
     0,
     1
    ],
    "colore": "sopra `#F9D59C`, fianchi `#D5B68B`",
    "colori": [
     "#F9D59C",
     "#D5B68B"
    ]
   },
   {
    "pezzo": "rialzo (altopiano)",
    "forma": "cubo arrotondato, spigoli 0,3",
    "x": 6,
    "z": -4,
    "misure": "4 × 1 × 4, da y 0 a y 1",
    "numeri": [
     4,
     1,
     4,
     0,
     1
    ],
    "colore": "sopra `#F9D59C`, fianchi `#D5B68B`",
    "colori": [
     "#F9D59C",
     "#D5B68B"
    ]
   },
   {
    "pezzo": "rialzo (altopiano)",
    "forma": "cubo arrotondato, spigoli 0,3",
    "x": 6,
    "z": 0,
    "misure": "4 × 1 × 4, da y 0 a y 1",
    "numeri": [
     4,
     1,
     4,
     0,
     1
    ],
    "colore": "sopra `#F9D59C`, fianchi `#D5B68B`",
    "colori": [
     "#F9D59C",
     "#D5B68B"
    ]
   },
   {
    "pezzo": "rialzo (altopiano)",
    "forma": "cubo arrotondato, spigoli 0,3",
    "x": 10,
    "z": -8,
    "misure": "4 × 1 × 4, da y 0 a y 1",
    "numeri": [
     4,
     1,
     4,
     0,
     1
    ],
    "colore": "sopra `#F9D59C`, fianchi `#D5B68B`",
    "colori": [
     "#F9D59C",
     "#D5B68B"
    ]
   },
   {
    "pezzo": "rialzo (altopiano)",
    "forma": "cubo arrotondato, spigoli 0,3",
    "x": 10,
    "z": -4,
    "misure": "4 × 1 × 4, da y 0 a y 1",
    "numeri": [
     4,
     1,
     4,
     0,
     1
    ],
    "colore": "sopra `#F9D59C`, fianchi `#D5B68B`",
    "colori": [
     "#F9D59C",
     "#D5B68B"
    ]
   },
   {
    "pezzo": "rialzo (altopiano)",
    "forma": "cubo arrotondato, spigoli 0,3",
    "x": 10,
    "z": 0,
    "misure": "4 × 1 × 4, da y 0 a y 1",
    "numeri": [
     4,
     1,
     4,
     0,
     1
    ],
    "colore": "sopra `#F9D59C`, fianchi `#D5B68B`",
    "colori": [
     "#F9D59C",
     "#D5B68B"
    ]
   },
   {
    "pezzo": "rialzo (altopiano)",
    "forma": "cubo arrotondato, spigoli 0,3",
    "x": 14,
    "z": -8,
    "misure": "4 × 1 × 4, da y 0 a y 1",
    "numeri": [
     4,
     1,
     4,
     0,
     1
    ],
    "colore": "sopra `#F9D59C`, fianchi `#D5B68B`",
    "colori": [
     "#F9D59C",
     "#D5B68B"
    ]
   },
   {
    "pezzo": "rialzo (altopiano)",
    "forma": "cubo arrotondato, spigoli 0,3",
    "x": 14,
    "z": -4,
    "misure": "4 × 1 × 4, da y 0 a y 1",
    "numeri": [
     4,
     1,
     4,
     0,
     1
    ],
    "colore": "sopra `#F9D59C`, fianchi `#D5B68B`",
    "colori": [
     "#F9D59C",
     "#D5B68B"
    ]
   },
   {
    "pezzo": "rialzo (altopiano)",
    "forma": "cubo arrotondato, spigoli 0,3",
    "x": 14,
    "z": 0,
    "misure": "4 × 1 × 4, da y 0 a y 1",
    "numeri": [
     4,
     1,
     4,
     0,
     1
    ],
    "colore": "sopra `#F9D59C`, fianchi `#D5B68B`",
    "colori": [
     "#F9D59C",
     "#D5B68B"
    ]
   },
   {
    "pezzo": "rampa sotto la salita",
    "forma": "cuneo (forma estrusa a triangolo), solo se il modello Kenney non ha già il sostegno",
    "x": 2,
    "z": -8,
    "misure": "4 lungo, alto da 0 a 1, largo 4",
    "numeri": [
     4,
     0,
     1,
     4
    ],
    "colore": "fianchi `#D5B68B`",
    "colori": [
     "#D5B68B"
    ]
   },
   {
    "pezzo": "rampa sotto la discesa",
    "forma": "cuneo (forma estrusa a triangolo), solo se il modello Kenney non ha già il sostegno",
    "x": -2,
    "z": 0,
    "misure": "4 lungo, alto da 0 a 1, largo 4",
    "numeri": [
     4,
     0,
     1,
     4
    ],
    "colore": "fianchi `#D5B68B`",
    "colori": [
     "#D5B68B"
    ]
   }
  ],
  "decorazioni": [
   {
    "n": 1,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": -14.5,
    "z": -13.5,
    "rot": 15,
    "altezza": 0.35
   },
   {
    "n": 2,
    "nome": "cespuglio 1",
    "file": "quaternius-bush-a.glb",
    "x": 15.5,
    "z": -13.5,
    "rot": -15,
    "altezza": 0.8
   },
   {
    "n": 3,
    "nome": "roccia grande",
    "file": "quaternius-rock-large.glb",
    "x": 0,
    "z": -13,
    "rot": -165,
    "altezza": 1.2
   },
   {
    "n": 4,
    "nome": "roccia media",
    "file": "quaternius-rock-medium.glb",
    "x": 9,
    "z": -13,
    "rot": 45,
    "altezza": 0.8
   },
   {
    "n": 5,
    "nome": "albero a cono",
    "file": "kenney-tree_cone.glb",
    "x": -9.5,
    "z": -12,
    "rot": -105,
    "altezza": 3.8
   },
   {
    "n": 6,
    "nome": "albero tondo",
    "file": "kenney-tree_default.glb",
    "x": -4,
    "z": -12,
    "rot": -105,
    "altezza": 3.5
   },
   {
    "n": 7,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": -6.5,
    "z": -11.5,
    "rot": -30,
    "altezza": 0.3
   },
   {
    "n": 8,
    "nome": "roccia media",
    "file": "quaternius-rock-medium.glb",
    "x": -13,
    "z": -11,
    "rot": -150,
    "altezza": 0.8
   },
   {
    "n": 9,
    "nome": "albero a cono",
    "file": "kenney-tree_cone.glb",
    "x": 4.5,
    "z": -11,
    "rot": -45,
    "altezza": 3.8
   },
   {
    "n": 10,
    "nome": "roccia grande",
    "file": "quaternius-rock-large.glb",
    "x": 13.5,
    "z": -11,
    "rot": 90,
    "altezza": 1.2
   },
   {
    "n": 11,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": 17,
    "z": -8,
    "rot": -120,
    "altezza": 0.35
   },
   {
    "n": 12,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": -17,
    "z": -6,
    "rot": -90,
    "altezza": 0.35
   },
   {
    "n": 13,
    "nome": "albero a cono",
    "file": "kenney-tree_cone.glb",
    "x": -15,
    "z": -6,
    "rot": 45,
    "altezza": 3.8
   },
   {
    "n": 14,
    "nome": "albero tondo",
    "file": "kenney-tree_default.glb",
    "x": 17,
    "z": -4,
    "rot": -135,
    "altezza": 3.5
   },
   {
    "n": 15,
    "nome": "albero tondo",
    "file": "kenney-tree_default.glb",
    "x": -17,
    "z": 1,
    "rot": 150,
    "altezza": 3.5
   },
   {
    "n": 16,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": -7,
    "z": 3,
    "rot": -105,
    "altezza": 0.3
   },
   {
    "n": 17,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": -2,
    "z": 3,
    "rot": 0,
    "altezza": 0.3
   },
   {
    "n": 18,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": 1,
    "z": 3,
    "rot": -30,
    "altezza": 0.3
   },
   {
    "n": 19,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": 3,
    "z": 3,
    "rot": -180,
    "altezza": 0.35
   },
   {
    "n": 20,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": 4,
    "z": 3,
    "rot": -105,
    "altezza": 0.3
   },
   {
    "n": 21,
    "nome": "cespuglio 1",
    "file": "quaternius-bush-a.glb",
    "x": 9.5,
    "z": 4,
    "rot": 60,
    "altezza": 0.8
   },
   {
    "n": 22,
    "nome": "roccia media",
    "file": "quaternius-rock-medium.glb",
    "x": -10,
    "z": 5,
    "rot": -60,
    "altezza": 0.8
   },
   {
    "n": 23,
    "nome": "cespuglio 1",
    "file": "quaternius-bush-a.glb",
    "x": -4.5,
    "z": 5.5,
    "rot": 150,
    "altezza": 0.8
   },
   {
    "n": 24,
    "nome": "albero a cono",
    "file": "kenney-tree_cone.glb",
    "x": 14.5,
    "z": 6.5,
    "rot": 165,
    "altezza": 3.8
   },
   {
    "n": 25,
    "nome": "cespuglio 1",
    "file": "quaternius-bush-a.glb",
    "x": 7.5,
    "z": 7,
    "rot": 135,
    "altezza": 0.8
   },
   {
    "n": 26,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": 7,
    "z": 10,
    "rot": 45,
    "altezza": 0.3
   },
   {
    "n": 27,
    "nome": "albero tondo",
    "file": "kenney-tree_default.glb",
    "x": 13,
    "z": 10,
    "rot": 105,
    "altezza": 3.5
   },
   {
    "n": 28,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": -17,
    "z": 11,
    "rot": -105,
    "altezza": 0.35
   },
   {
    "n": 29,
    "nome": "roccia media",
    "file": "quaternius-rock-medium.glb",
    "x": -13.5,
    "z": 11.5,
    "rot": 15,
    "altezza": 0.8
   },
   {
    "n": 30,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": -5.5,
    "z": 11.5,
    "rot": -105,
    "altezza": 0.35
   },
   {
    "n": 31,
    "nome": "roccia grande",
    "file": "quaternius-rock-large.glb",
    "x": 9.5,
    "z": 11.5,
    "rot": 150,
    "altezza": 1.2
   },
   {
    "n": 32,
    "nome": "albero a cono",
    "file": "kenney-tree_cone.glb",
    "x": 15,
    "z": 11.5,
    "rot": 75,
    "altezza": 3.8
   }
  ],
  "livelliMd": {
   "lettere": "S A R > A R C R A < A C A R A F",
   "soluzione": [
    1,
    3,
    5,
    8,
    10
   ],
   "tocchi": 5,
   "secondi": 55,
   "impara": "in salita e in discesa la regola non cambia.",
   "magneti": [
    {
     "magnete": 1,
     "inizio": "azzurro",
     "pancia": "rosso",
     "cosa": "girare"
    },
    {
     "magnete": 2,
     "inizio": "rosso",
     "pancia": "rosso",
     "cosa": "lasciare"
    },
    {
     "magnete": 3,
     "inizio": "azzurro",
     "pancia": "rosso",
     "cosa": "girare"
    },
    {
     "magnete": 4,
     "inizio": "rosso",
     "pancia": "rosso",
     "cosa": "lasciare"
    },
    {
     "magnete": 5,
     "inizio": "rosso",
     "pancia": "azzurro",
     "cosa": "girare"
    },
    {
     "magnete": 6,
     "inizio": "azzurro",
     "pancia": "azzurro",
     "cosa": "lasciare"
    },
    {
     "magnete": 7,
     "inizio": "azzurro",
     "pancia": "azzurro",
     "cosa": "lasciare"
    },
    {
     "magnete": 8,
     "inizio": "azzurro",
     "pancia": "rosso",
     "cosa": "girare"
    },
    {
     "magnete": 9,
     "inizio": "rosso",
     "pancia": "rosso",
     "cosa": "lasciare"
    },
    {
     "magnete": 10,
     "inizio": "azzurro",
     "pancia": "rosso",
     "cosa": "girare"
    }
   ]
  }
 },
 {
  "numero": 10,
  "lettere": "S A R A T C R a A P C R A A C A R A F",
  "luce": "tramonto",
  "aspetto": "tunnel nella collina, ponte sul sentiero, paese",
  "plastico": {
   "largo": 42,
   "profondo": 36,
   "x0": -21,
   "x1": 21,
   "z0": -19,
   "z1": 17,
   "spessore": 3.6
  },
  "mappa": " ·  ·  S  A  R  A  T  T  ╮\n ·  ·  ·  ·  ·  ·  ·  ·  │\n ╭  <  P  >  A  a  R  C  ╯\n │  ·  ·  ·  ·  ·  ·  ·  ·\n ╰  C  R  A  A  C  ╮  ·  ·\n ·  ·  ·  ·  ·  ·  │  ·  ·\n ·  ·  F  A  R  A  ╯  ·  ·",
  "pezzi": [
   {
    "n": 1,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -10,
    "y": 0,
    "z": -12,
    "rot": 90,
    "note": ""
   },
   {
    "n": 2,
    "pezzo": "stazione di partenza",
    "tipo": "stazione-partenza",
    "modello": "forme semplici (binari.md)",
    "x": -10,
    "y": 0,
    "z": -12,
    "rot": 90,
    "note": "la banchina sta dietro il binario",
    "specchiata": false
   },
   {
    "n": 3,
    "pezzo": "treno, pancia rossa",
    "tipo": "treno",
    "modello": "treno (EIN-3248)",
    "x": -8,
    "y": 0,
    "z": -12,
    "rot": 90,
    "note": "fermo al centro della stazione"
   },
   {
    "n": 4,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -6,
    "y": 0,
    "z": -12,
    "rot": 90,
    "note": ""
   },
   {
    "n": 5,
    "pezzo": "magnete 1",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": -4,
    "y": 0.1,
    "z": -12,
    "rot": 90,
    "note": "polo iniziale **azzurro** in su",
    "magnete": 1,
    "polo": "azzurro",
    "bloccato": false
   },
   {
    "n": 6,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -2,
    "y": 0,
    "z": -12,
    "rot": 90,
    "note": ""
   },
   {
    "n": 7,
    "pezzo": "magnete 2",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": 0,
    "y": 0.1,
    "z": -12,
    "rot": 90,
    "note": "polo iniziale **rosso** in su",
    "magnete": 2,
    "polo": "rosso",
    "bloccato": false
   },
   {
    "n": 8,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 2,
    "y": 0,
    "z": -12,
    "rot": 90,
    "note": ""
   },
   {
    "n": 9,
    "pezzo": "magnete 3",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": 4,
    "y": 0.1,
    "z": -12,
    "rot": 90,
    "note": "polo iniziale **azzurro** in su",
    "magnete": 3,
    "polo": "azzurro",
    "bloccato": false
   },
   {
    "n": 10,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 6,
    "y": 0,
    "z": -12,
    "rot": 90,
    "note": ""
   },
   {
    "n": 11,
    "pezzo": "tunnel, entrata",
    "tipo": "tunnel-entrata",
    "modello": "tunnel (binari.md)",
    "x": 6,
    "y": 0,
    "z": -12,
    "rot": 90,
    "note": ""
   },
   {
    "n": 12,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 10,
    "y": 0,
    "z": -12,
    "rot": 90,
    "note": ""
   },
   {
    "n": 13,
    "pezzo": "tunnel, uscita",
    "tipo": "tunnel-uscita",
    "modello": "tunnel (binari.md)",
    "x": 14,
    "y": 0,
    "z": -12,
    "rot": -90,
    "note": ""
   },
   {
    "n": 14,
    "pezzo": "curva destra",
    "tipo": "curva-destra",
    "modello": "railroad-corner-small.glb",
    "x": 14,
    "y": 0,
    "z": -12,
    "rot": 90,
    "note": "curva a U"
   },
   {
    "n": 15,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 16,
    "y": 0,
    "z": -10,
    "rot": 0,
    "note": "curva a U"
   },
   {
    "n": 16,
    "pezzo": "curva destra",
    "tipo": "curva-destra",
    "modello": "railroad-corner-small.glb",
    "x": 16,
    "y": 0,
    "z": -6,
    "rot": 0,
    "note": "curva a U"
   },
   {
    "n": 17,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 14,
    "y": 0,
    "z": -4,
    "rot": -90,
    "note": ""
   },
   {
    "n": 18,
    "pezzo": "cancello",
    "tipo": "cancello",
    "modello": "cancello (magneti.md)",
    "x": 12,
    "y": 0.1,
    "z": -4,
    "rot": -90,
    "note": "arco **azzurro**: dopo il cancello la pancia è azzurra",
    "arco": "azzurro"
   },
   {
    "n": 19,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 10,
    "y": 0,
    "z": -4,
    "rot": -90,
    "note": ""
   },
   {
    "n": 20,
    "pezzo": "magnete 4",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": 8,
    "y": 0.1,
    "z": -4,
    "rot": -90,
    "note": "polo iniziale **rosso** in su",
    "magnete": 4,
    "polo": "rosso",
    "bloccato": false
   },
   {
    "n": 21,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 6,
    "y": 0,
    "z": -4,
    "rot": -90,
    "note": ""
   },
   {
    "n": 22,
    "pezzo": "magnete 5",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": 4,
    "y": 0.1,
    "z": -4,
    "rot": -90,
    "note": "polo iniziale **azzurro** in su **bloccato** (lucchetto verso la camera)",
    "magnete": 5,
    "polo": "azzurro",
    "bloccato": true
   },
   {
    "n": 23,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 2,
    "y": 0,
    "z": -4,
    "rot": -90,
    "note": ""
   },
   {
    "n": 24,
    "pezzo": "magnete 6",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": 0,
    "y": 0.1,
    "z": -4,
    "rot": -90,
    "note": "polo iniziale **azzurro** in su",
    "magnete": 6,
    "polo": "azzurro",
    "bloccato": false
   },
   {
    "n": 25,
    "pezzo": "salita",
    "tipo": "salita",
    "modello": "railroad-straight-hill-complete.glb",
    "x": -2,
    "y": 0,
    "z": -4,
    "rot": -90,
    "note": "sale da 0 a 1 m"
   },
   {
    "n": 26,
    "pezzo": "ponte",
    "tipo": "ponte",
    "modello": "ponte (binari.md) con railroad-straight.glb",
    "x": -6,
    "y": 1,
    "z": -4,
    "rot": -90,
    "note": "sotto passa il sentiero"
   },
   {
    "n": 27,
    "pezzo": "discesa",
    "tipo": "discesa",
    "modello": "railroad-straight-hill-complete.glb",
    "x": -14,
    "y": 0,
    "z": -4,
    "rot": 90,
    "note": "scende da 1 a 0 m"
   },
   {
    "n": 28,
    "pezzo": "curva sinistra",
    "tipo": "curva-sinistra",
    "modello": "railroad-corner-small.glb",
    "x": -16,
    "y": 0,
    "z": -2,
    "rot": 180,
    "note": "curva a U (il file girato, binari.md)"
   },
   {
    "n": 29,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -16,
    "y": 0,
    "z": -2,
    "rot": 0,
    "note": "curva a U"
   },
   {
    "n": 30,
    "pezzo": "curva sinistra",
    "tipo": "curva-sinistra",
    "modello": "railroad-corner-small.glb",
    "x": -14,
    "y": 0,
    "z": 4,
    "rot": -90,
    "note": "curva a U (il file girato, binari.md)"
   },
   {
    "n": 31,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -14,
    "y": 0,
    "z": 4,
    "rot": 90,
    "note": ""
   },
   {
    "n": 32,
    "pezzo": "cancello",
    "tipo": "cancello",
    "modello": "cancello (magneti.md)",
    "x": -12,
    "y": 0.1,
    "z": 4,
    "rot": 90,
    "note": "arco **rosso**: dopo il cancello la pancia è rossa",
    "arco": "rosso"
   },
   {
    "n": 33,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -10,
    "y": 0,
    "z": 4,
    "rot": 90,
    "note": ""
   },
   {
    "n": 34,
    "pezzo": "magnete 7",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": -8,
    "y": 0.1,
    "z": 4,
    "rot": 90,
    "note": "polo iniziale **rosso** in su",
    "magnete": 7,
    "polo": "rosso",
    "bloccato": false
   },
   {
    "n": 35,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -6,
    "y": 0,
    "z": 4,
    "rot": 90,
    "note": ""
   },
   {
    "n": 36,
    "pezzo": "magnete 8",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": -4,
    "y": 0.1,
    "z": 4,
    "rot": 90,
    "note": "polo iniziale **azzurro** in su",
    "magnete": 8,
    "polo": "azzurro",
    "bloccato": false
   },
   {
    "n": 37,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -2,
    "y": 0,
    "z": 4,
    "rot": 90,
    "note": ""
   },
   {
    "n": 38,
    "pezzo": "magnete 9",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": 0,
    "y": 0.1,
    "z": 4,
    "rot": 90,
    "note": "polo iniziale **azzurro** in su",
    "magnete": 9,
    "polo": "azzurro",
    "bloccato": false
   },
   {
    "n": 39,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 2,
    "y": 0,
    "z": 4,
    "rot": 90,
    "note": ""
   },
   {
    "n": 40,
    "pezzo": "cancello",
    "tipo": "cancello",
    "modello": "cancello (magneti.md)",
    "x": 4,
    "y": 0.1,
    "z": 4,
    "rot": 90,
    "note": "arco **azzurro**: dopo il cancello la pancia è azzurra",
    "arco": "azzurro"
   },
   {
    "n": 41,
    "pezzo": "curva destra",
    "tipo": "curva-destra",
    "modello": "railroad-corner-small.glb",
    "x": 6,
    "y": 0,
    "z": 4,
    "rot": 90,
    "note": "curva a U"
   },
   {
    "n": 42,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 8,
    "y": 0,
    "z": 6,
    "rot": 0,
    "note": "curva a U"
   },
   {
    "n": 43,
    "pezzo": "curva destra",
    "tipo": "curva-destra",
    "modello": "railroad-corner-small.glb",
    "x": 8,
    "y": 0,
    "z": 10,
    "rot": 0,
    "note": "curva a U"
   },
   {
    "n": 44,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 6,
    "y": 0,
    "z": 12,
    "rot": -90,
    "note": ""
   },
   {
    "n": 45,
    "pezzo": "magnete 10",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": 4,
    "y": 0.1,
    "z": 12,
    "rot": -90,
    "note": "polo iniziale **azzurro** in su",
    "magnete": 10,
    "polo": "azzurro",
    "bloccato": false
   },
   {
    "n": 46,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": 2,
    "y": 0,
    "z": 12,
    "rot": -90,
    "note": ""
   },
   {
    "n": 47,
    "pezzo": "magnete 11",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": 0,
    "y": 0.1,
    "z": 12,
    "rot": -90,
    "note": "polo iniziale **rosso** in su",
    "magnete": 11,
    "polo": "rosso",
    "bloccato": false
   },
   {
    "n": 48,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -2,
    "y": 0,
    "z": 12,
    "rot": -90,
    "note": ""
   },
   {
    "n": 49,
    "pezzo": "magnete 12",
    "tipo": "magnete",
    "modello": "magnete (magneti.md)",
    "x": -4,
    "y": 0.1,
    "z": 12,
    "rot": -90,
    "note": "polo iniziale **azzurro** in su",
    "magnete": 12,
    "polo": "azzurro",
    "bloccato": false
   },
   {
    "n": 50,
    "pezzo": "binario dritto",
    "tipo": "binario",
    "modello": "railroad-straight.glb",
    "x": -6,
    "y": 0,
    "z": 12,
    "rot": -90,
    "note": ""
   },
   {
    "n": 51,
    "pezzo": "stazione di arrivo + bandierina + respingente",
    "tipo": "stazione-arrivo",
    "modello": "forme semplici (binari.md)",
    "x": -6,
    "y": 0,
    "z": 12,
    "rot": -90,
    "note": "specchiata: scale.x = −1, così sta dietro il binario",
    "specchiata": true
   }
  ],
  "forme": [
   {
    "pezzo": "collina a strati",
    "forma": "mezza sfera schiacciata",
    "x": -15.5,
    "z": -15.4,
    "misure": "8 × 2,5 × 6",
    "numeri": [
     8,
     2.5,
     6
    ],
    "colore": "sotto `#6B752D`, sopra `#7A8435`",
    "colori": [
     "#6B752D",
     "#7A8435"
    ]
   },
   {
    "pezzo": "sentiero sotto il ponte",
    "forma": "striscia piatta, spessore 0,02",
    "x": -8,
    "z": -4,
    "misure": "1,2 largo × 10 lungo (lungo z), da z −9 a z 1",
    "numeri": [
     1.2,
     10,
     -9,
     1
    ],
    "colore": "terra `#E1C18E`",
    "colori": [
     "#E1C18E"
    ]
   }
  ],
  "decorazioni": [
   {
    "n": 1,
    "nome": "quercia",
    "file": "kenney-tree_oak.glb",
    "x": 9.5,
    "z": -17,
    "rot": 75,
    "altezza": 3
   },
   {
    "n": 2,
    "nome": "albero a cono",
    "file": "kenney-tree_cone.glb",
    "x": 14,
    "z": -17,
    "rot": -150,
    "altezza": 3.8
   },
   {
    "n": 3,
    "nome": "casa tonda",
    "file": "quaternius-house-single.glb",
    "x": -8,
    "z": -16.5,
    "rot": -90,
    "altezza": 2.8
   },
   {
    "n": 4,
    "nome": "roccia grande",
    "file": "quaternius-rock-large.glb",
    "x": -3.5,
    "z": -16.5,
    "rot": 135,
    "altezza": 1.2
   },
   {
    "n": 5,
    "nome": "quercia",
    "file": "kenney-tree_oak.glb",
    "x": 3,
    "z": -16,
    "rot": -60,
    "altezza": 3
   },
   {
    "n": 6,
    "nome": "quercia",
    "file": "kenney-tree_oak.glb",
    "x": 0,
    "z": -15.5,
    "rot": -105,
    "altezza": 3
   },
   {
    "n": 7,
    "nome": "cespuglio 2",
    "file": "quaternius-bush-b.glb",
    "x": -16,
    "z": -9.5,
    "rot": -45,
    "altezza": 0.7
   },
   {
    "n": 8,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": -5.5,
    "z": -9,
    "rot": 90,
    "altezza": 0.35
   },
   {
    "n": 9,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": 0,
    "z": -8.5,
    "rot": 60,
    "altezza": 0.3
   },
   {
    "n": 10,
    "nome": "cespuglio 2",
    "file": "quaternius-bush-b.glb",
    "x": -12.5,
    "z": -7.5,
    "rot": -15,
    "altezza": 0.7
   },
   {
    "n": 11,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": 8,
    "z": -7,
    "rot": -30,
    "altezza": 0.3
   },
   {
    "n": 12,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": 13.5,
    "z": -7,
    "rot": 45,
    "altezza": 0.35
   },
   {
    "n": 13,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": -5,
    "z": -6.5,
    "rot": 15,
    "altezza": 0.35
   },
   {
    "n": 14,
    "nome": "cespuglio 2",
    "file": "quaternius-bush-b.glb",
    "x": 18.5,
    "z": -2,
    "rot": 165,
    "altezza": 0.7
   },
   {
    "n": 15,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": -12.5,
    "z": 0.5,
    "rot": -90,
    "altezza": 0.35
   },
   {
    "n": 16,
    "nome": "lampione",
    "file": "quaternius-streetlight.glb",
    "x": -10,
    "z": 1,
    "rot": -105,
    "altezza": 2.6
   },
   {
    "n": 17,
    "nome": "lampione",
    "file": "quaternius-streetlight.glb",
    "x": -0.5,
    "z": 1,
    "rot": 90,
    "altezza": 2.6
   },
   {
    "n": 18,
    "nome": "quercia",
    "file": "kenney-tree_oak.glb",
    "x": 11.5,
    "z": 3,
    "rot": -45,
    "altezza": 3
   },
   {
    "n": 19,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": 18.5,
    "z": 3.5,
    "rot": -120,
    "altezza": 0.3
   },
   {
    "n": 20,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": 17.5,
    "z": 5.5,
    "rot": -30,
    "altezza": 0.3
   },
   {
    "n": 21,
    "nome": "lampione",
    "file": "quaternius-streetlight.glb",
    "x": 16,
    "z": 7,
    "rot": -90,
    "altezza": 2.6
   },
   {
    "n": 22,
    "nome": "cespuglio 2",
    "file": "quaternius-bush-b.glb",
    "x": -20,
    "z": 8,
    "rot": -105,
    "altezza": 0.7
   },
   {
    "n": 23,
    "nome": "roccia grande",
    "file": "quaternius-rock-large.glb",
    "x": 3,
    "z": 8.5,
    "rot": 120,
    "altezza": 1.2
   },
   {
    "n": 24,
    "nome": "cespuglio 2",
    "file": "quaternius-bush-b.glb",
    "x": -12.5,
    "z": 9,
    "rot": 90,
    "altezza": 0.7
   },
   {
    "n": 25,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": -8,
    "z": 9.5,
    "rot": -105,
    "altezza": 0.3
   },
   {
    "n": 26,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": 13,
    "z": 10,
    "rot": -15,
    "altezza": 0.35
   },
   {
    "n": 27,
    "nome": "casetta 1",
    "file": "quaternius-hut-a.glb",
    "x": 18,
    "z": 10,
    "rot": 150,
    "altezza": 2.6
   },
   {
    "n": 28,
    "nome": "albero a cono",
    "file": "kenney-tree_cone.glb",
    "x": -14,
    "z": 10.5,
    "rot": 90,
    "altezza": 3.8
   },
   {
    "n": 29,
    "nome": "roccia grande",
    "file": "quaternius-rock-large.glb",
    "x": -16,
    "z": 12,
    "rot": 0,
    "altezza": 1.2
   },
   {
    "n": 30,
    "nome": "albero a cono",
    "file": "kenney-tree_cone.glb",
    "x": 14,
    "z": 12,
    "rot": 135,
    "altezza": 3.8
   },
   {
    "n": 31,
    "nome": "lampione",
    "file": "quaternius-streetlight.glb",
    "x": 12,
    "z": 12.5,
    "rot": -135,
    "altezza": 2.6
   },
   {
    "n": 32,
    "nome": "albero a cono",
    "file": "kenney-tree_cone.glb",
    "x": -19,
    "z": 14,
    "rot": 90,
    "altezza": 3.8
   },
   {
    "n": 33,
    "nome": "ciuffo d'erba",
    "file": "quaternius-tall-grass.glb",
    "x": 15.5,
    "z": 14,
    "rot": -45,
    "altezza": 0.3
   },
   {
    "n": 34,
    "nome": "albero a cono",
    "file": "kenney-tree_cone.glb",
    "x": -13,
    "z": 14.5,
    "rot": 135,
    "altezza": 3.8
   },
   {
    "n": 35,
    "nome": "fiori",
    "file": "quaternius-flower-group.glb",
    "x": -5.5,
    "z": 15,
    "rot": -15,
    "altezza": 0.35
   }
  ],
  "livelliMd": {
   "lettere": "S A R A T C R a A P C R A A C A R A F",
   "soluzione": [
    1,
    3,
    4,
    8,
    9,
    11
   ],
   "tocchi": 6,
   "secondi": 60,
   "impara": "tre cancelli, tunnel e ponte: conto i cancelli per sapere il polo.",
   "magneti": [
    {
     "magnete": 1,
     "inizio": "azzurro",
     "pancia": "rosso",
     "cosa": "girare"
    },
    {
     "magnete": 2,
     "inizio": "rosso",
     "pancia": "rosso",
     "cosa": "lasciare"
    },
    {
     "magnete": 3,
     "inizio": "azzurro",
     "pancia": "rosso",
     "cosa": "girare"
    },
    {
     "magnete": 4,
     "inizio": "rosso",
     "pancia": "azzurro",
     "cosa": "girare"
    },
    {
     "magnete": 5,
     "inizio": "azzurro (bloccato)",
     "pancia": "azzurro",
     "cosa": "bloccato, già giusto"
    },
    {
     "magnete": 6,
     "inizio": "azzurro",
     "pancia": "azzurro",
     "cosa": "lasciare"
    },
    {
     "magnete": 7,
     "inizio": "rosso",
     "pancia": "rosso",
     "cosa": "lasciare"
    },
    {
     "magnete": 8,
     "inizio": "azzurro",
     "pancia": "rosso",
     "cosa": "girare"
    },
    {
     "magnete": 9,
     "inizio": "azzurro",
     "pancia": "rosso",
     "cosa": "girare"
    },
    {
     "magnete": 10,
     "inizio": "azzurro",
     "pancia": "azzurro",
     "cosa": "lasciare"
    },
    {
     "magnete": 11,
     "inizio": "rosso",
     "pancia": "azzurro",
     "cosa": "girare"
    },
    {
     "magnete": 12,
     "inizio": "azzurro",
     "pancia": "azzurro",
     "cosa": "lasciare"
    }
   ]
  }
 }
];
