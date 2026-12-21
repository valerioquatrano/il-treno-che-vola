# Treno 3D: ascolto delle 59 voci (EIN-3312)

Le 59 voci V01-V59 vengono dal ramo `claude/treno-3d-voci` (ElevenLabs, registrate da Valerio) e sono in `gioco/voci/`.

- **durata:** misurata sul file con `afinfo`.
- **attesa:** quanto il gioco pensa che duri la frase: 0,6 s più 0,45 s per parola (`durataStimata` in `gioco.js`).
- **in più:** quanto la voce dura oltre l'attesa. Due voci non parlano mai insieme: `audio.js` le mette in coda, quindi la voce dopo parte più tardi di questo tempo.
- **ascolto:** si fa a mano, con le cuffie. Scrivi «ok» oppure «da rifare» e il perché (parola sbagliata, accento non italiano, troppo veloce, rumore).

| file | frase esatta | quando | chi | durata | attesa | in più | ascolto |
|---|---|---|---|---|---|---|---|
| V01 | «Guarda: il treno ha la pancia rossa.» | tutorial, secondo 0 | narratore | 3,1 s | 3,75 s |  |  |
| V02 | «Questo magnete è azzurro. Lo giro.» | tutorial, secondo 2,5 | narratore | 2,7 s | 3,30 s |  |  |
| V03 | «Ora sono rossi, come la pancia.» | tutorial, secondo 6 | narratore | 2,6 s | 3,30 s |  |  |
| V04 | «Rosso con rosso si spinge via: vola!» | tutorial, secondo 8,5 | narratore | 3,6 s | 3,75 s |  |  |
| V05 | «Adesso tocca a te.» | tutorial, secondo 18,5 | narratore | 1,4 s | 2,40 s |  |  |
| V06 | «Tocca il magnete che non è rosso.» | dopo 15 secondi fermi | narratore | 2,4 s | 3,75 s |  |  |
| V07 | «Questo. Toccalo e diventa rosso.» | dopo 30 secondi fermi | narratore | 2,8 s | 2,85 s |  |  |
| V08 | «Se vuoi, guarda ancora come si fa.» | dopo 33 secondi, con la freccia sul pulsante (dopo V07, mai insieme) | narratore | 2,4 s | 3,75 s |  |  |
| V09 | «Ecco! Ora fai partire il treno.» | dopo il tocco giusto | narratore | 2,4 s | 3,30 s |  |  |
| V10 | «Ora è azzurro. Guarda la pancia.» | se gira un magnete rosso | narratore | 2,5 s | 3,30 s |  |  |
| V11 | «Il magnete ora è rosso, come la pancia.» | livello 1, successo | narratore | 3,0 s | 4,20 s |  |  |
| V12 | «Il magnete azzurro tira giù il treno.» | livello 1, il treno si attacca | narratore | 2,8 s | 3,75 s |  |  |
| V13 | «Giralo: deve diventare rosso.» | livello 1, il treno si attacca, come fare | narratore | 2,5 s | 2,40 s | +0,1 s |  |
| V14 | «Poli uguali si spingono via.» | livello 1, teoria 1 | narratore | 2,3 s | 2,85 s |  |  |
| V15 | «Rosso con rosso: il treno si alza.» | livello 1, teoria 2 | narratore | 3,2 s | 3,75 s |  |  |
| V16 | «Tutti rossi: il treno vola sopra.» | livello 2, successo | narratore | 3,2 s | 3,30 s |  |  |
| V17 | «Gira i magneti azzurri, diventano rossi.» | livello 2, il treno si attacca | narratore | 3,0 s | 3,30 s |  |  |
| V18 | «Poli diversi si tirano vicino.» | livello 2, teoria 1 | narratore | 2,8 s | 2,85 s |  |  |
| V19 | «Rosso e azzurro si attaccano.» | livello 2, teoria 2 | narratore | 2,0 s | 2,85 s |  |  |
| V20 | «Hai copiato il magnete con il lucchetto.» | livello 3, successo | narratore | 2,7 s | 3,75 s |  |  |
| V21 | «Guarda il lucchetto: lui è già giusto.» | livello 3, il treno si attacca | narratore | 2,8 s | 3,75 s |  |  |
| V22 | «Ogni magnete ha due poli.» | livello 3, teoria 1 | narratore | 2,0 s | 2,85 s |  |  |
| V23 | «Se lo giri, cambia il polo in su.» | livello 3, teoria 2 | narratore | 2,9 s | 4,20 s |  |  |
| V24 | «Tre magneti girati: strada libera!» | livello 4, successo | narratore | 2,9 s | 2,85 s | +0,1 s |  |
| V25 | «Un magnete era ancora azzurro.» | livello 4, il treno si attacca | narratore | 2,4 s | 2,85 s |  |  |
| V26 | «Gira tutti gli azzurri: devono diventare rossi.» | livello 4, il treno si attacca, come fare | narratore | 3,4 s | 3,75 s |  |  |
| V27 | «Il treno è un magnete anche lui.» | livello 4, teoria 1 | narratore | 2,6 s | 3,75 s |  |  |
| V28 | «La sua pancia ha un polo.» | livello 4, teoria 2 | narratore | 2,4 s | 3,30 s |  |  |
| V29 | «Dopo il cancello servono magneti azzurri.» | livello 5, successo | narratore | 3,2 s | 3,30 s |  |  |
| V30 | «Dopo il cancello la pancia è azzurra.» | livello 5, il treno si attacca | narratore | 2,9 s | 3,75 s |  |  |
| V31 | «Prima del cancello rossi, dopo azzurri.» | livello 5, il treno si attacca, come fare | narratore | 3,3 s | 3,30 s | +0,0 s |  |
| V32 | «Il cancello cambia il polo del treno.» | livello 5, teoria 1 | narratore | 2,4 s | 3,75 s |  |  |
| V33 | «Prima rosso, poi azzurro.» | livello 5, teoria 2 | narratore | 2,3 s | 2,40 s |  |  |
| V34 | «Rossi prima, azzurri dopo: perfetto!» | livello 6, successo | narratore | 3,0 s | 2,85 s | +0,2 s |  |
| V35 | «Guarda il colore della pancia, poi gira.» | livello 6, il treno si attacca | narratore | 3,0 s | 3,75 s |  |  |
| V36 | «Un magnete spinge anche senza toccare.» | livello 6, teoria 1 | narratore | 3,0 s | 3,30 s |  |  |
| V37 | «Tra treno e binario c'è aria.» | livello 6, teoria 2 | narratore | 2,8 s | 3,30 s |  |  |
| V38 | «Due cancelli: rosso, azzurro, di nuovo rosso.» | livello 7, successo | narratore | 4,1 s | 3,75 s | +0,4 s |  |
| V39 | «Conta i cancelli: la pancia cambia.» | livello 7, il treno si attacca | narratore | 2,7 s | 3,30 s |  |  |
| V40 | «Tra i due cancelli metti gli azzurri.» | livello 7, il treno si attacca, come fare | narratore | 2,3 s | 3,75 s |  |  |
| V41 | «Quando vola, il treno non tocca il binario.» | livello 7, teoria 1 | narratore | 3,6 s | 4,20 s |  |  |
| V42 | «Così scivola via veloce.» | livello 7, teoria 2 | narratore | 1,9 s | 2,40 s |  |  |
| V43 | «Il lucchetto azzurro ti ha aiutato.» | livello 8, successo | narratore | 2,4 s | 3,30 s |  |  |
| V44 | «Dopo il primo cancello serve azzurro.» | livello 8, il treno si attacca | narratore | 2,7 s | 3,30 s |  |  |
| V45 | «Copia il lucchetto azzurro nel tratto di mezzo.» | livello 8, il treno si attacca, come fare | narratore | 2,8 s | 4,20 s |  |  |
| V46 | «I Maglev veri si alzano con i magneti.» | livello 8, teoria 1 | narratore | 3,3 s | 4,20 s |  |  |
| V47 | «Ce ne sono in Cina, Giappone e Corea.» | livello 8, teoria 2 | narratore | 2,8 s | 4,20 s |  |  |
| V48 | «In salita e in discesa, sempre uguale.» | livello 9, successo | narratore | 3,2 s | 3,75 s |  |  |
| V49 | «La regola non cambia in salita.» | livello 9, il treno si attacca | narratore | 2,8 s | 3,30 s |  |  |
| V50 | «Guarda la pancia e gira come sempre.» | livello 9, il treno si attacca, come fare | narratore | 2,7 s | 3,75 s |  |  |
| V51 | «In Cina un Maglev porta le persone.» | livello 9, teoria 1 | narratore | 2,7 s | 3,75 s |  |  |
| V52 | «Corre nella città di Shanghai.» | livello 9, teoria 2 | narratore | 2,0 s | 2,85 s |  |  |
| V53 | «Tunnel, ponte, tre cancelli: fatto!» | livello 10, successo | narratore | 3,0 s | 2,85 s | +0,2 s |  |
| V54 | «Conta i cancelli prima di girare.» | livello 10, il treno si attacca | narratore | 2,3 s | 3,30 s |  |  |
| V55 | «Un Maglev di prova ha fatto un record.» | livello 10, teoria 1 | narratore | 2,9 s | 4,20 s |  |  |
| V56 | «Più di seicento chilometri all'ora!» | livello 10, teoria 2 | narratore | 2,4 s | 2,85 s |  |  |
| V57 | «Hai fatto volare il treno dieci volte!» | fine gioco, Einstein 1 | Einstein | 2,4 s | 3,75 s |  |  |
| V58 | «Poli uguali si spingono via: l'hai scoperto.» | fine gioco, Einstein 2 | Einstein | 3,3 s | 3,75 s |  |  |
| V59 | «Ora sei Pilota del treno che vola.» | fine gioco, Einstein 3 | Einstein | 2,7 s | 3,75 s |  |  |

## Da ascoltare con più attenzione: V23 e V39

Valerio chiede se sono in italiano. Lo si capisce solo ascoltando (a mano). I numeri del file sono normali, come le altre voci:

| file | durata | silenzio all'inizio | silenzio alla fine | picco |
|---|---|---|---|---|
| V23 | 2,93 s | 0,01 s | 0,28 s | −5 dBFS |
| V39 | 2,69 s | 0,07 s | 0,04 s | −2 dBFS |

V23 è un po' più bassa delle altre: il picco delle altre voci sta tra −1 e −2 dBFS.

## V38 al livello 7

V38 dura 4,13 s e il gioco aspetta 3,75 s. Ho fatto la prova con una copia di `prova-suoni.py` che gioca il livello 7 invece del 10. La copia non è nel ramo.

```
   47.42  voce       V38      (successo)
   51.49  voce       V41      (teoria 1)
   55.37  voce       V42      (teoria 2)
```

- V41 parte quando V38 è finita, 0,3 s dopo il momento previsto. Le due voci non si sovrappongono.
- V41 dura 0,6 s meno dell'attesa, quindi il ritardo si recupera. V42 finisce a 57,25 s, prima della fine prevista dal gioco (57,77 s). Per questo Avanti compare a voce finita.
- **Il ritardo si sente poco:** 0,3 s di silenzio in più prima della teoria 1. Per me V38 non è da rifare per la lunghezza.

## Prova dei suoni, livello 10 (`python3 prova-suoni.py`, Chrome --headless --mute-audio)

- **Voci:** tutte quelle chieste partono e nessuna è «mancante» (V53, V54, V55, V56, V57, V58, V59).
- **Suoni che mancano:** S01, S04, S05, S09, S10, S22 e S25. Sono i suoni di Freesound, che vanno scaricati a mano con il login. Non sono voci.
- **Sovrapposizioni:** nessuna. Ogni voce parte quando la precedente è finita.

## Aggiunte il 21/12/2026 (scelta di fine gioco)
| V60 | «Tocca il badge, e lo prendi subito.» | fine gioco, dopo V59; il badge si ingrandisce | Einstein | 3,0 s |
| V61 | «Oppure tocca il video: guardi i treni, e poi prendi il badge.» | dopo V60; il pulsante del video si ingrandisce | Einstein | 4,2 s |
