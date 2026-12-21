# Banditore fantacalcio

Web app per il banditore di un'asta del fantacalcio **dal vivo**. I rilanci si fanno a voce: l'app è solo il contatore "1, 2, 3, assegnato!".

Interfaccia, commenti e testi sono in italiano.

## Comportamento richiesto

1. Qualcuno offre e il banditore tocca lo schermo: compare subito **1**.
2. Senza altri tocchi il conteggio prosegue: **2**, **3**, **Assegnato!**
3. A ogni rilancio il banditore tocca di nuovo e il conteggio **riparte subito da 1**, anche se era sul 3.
4. Dopo "Assegnato!" il tocco successivo apre l'asta del giocatore seguente, sempre da 1.

### Fuori dallo scopo

L'app non gestisce cifre, crediti, squadre, rose o listone dei giocatori. È una scelta voluta: non aggiungerli senza una richiesta esplicita.

## Avvio

HTML, CSS e JavaScript puri: nessuna dipendenza, nessuna build. Basta aprire `index.html` nel browser.

Per provarla dal telefono serve un server statico raggiungibile in rete, per esempio l'estensione Live Server di VS Code.

## Struttura

| File | Contenuto |
|---|---|
| `index.html` | Struttura: pulsante a tutto schermo, barra in basso, finestra delle impostazioni |
| `css/style.css` | Stili e colori dei vari stati |
| `js/app.js` | Disegno del campo, conteggio, suono, voce, impostazioni |

`app.js` è uno script classico, non un modulo, così funziona anche con il doppio clic su `index.html` (`file://`).

## Stati

Lo stato è nell'attributo `data-s` di `<body>`, che decide anche i colori.

| `data-s` | Schermata | Sfondo |
|---|---|---|
| `idle` | Via all'asta | verde |
| `1` | 1 | giallo |
| `2` | 2 | arancione |
| `3` | 3 | rosso |
| `sold` | Assegnato! | bianco |

## Funzioni principali in `js/app.js`

- `bid()`: offerta o rilancio. Azzera il timer e riparte da 1.
- `next(i, sec)`: programma il passo successivo.
- `steps`: cosa mostrare e dire a ogni passo.
- `stop()`: ferma il conteggio e torna a `idle`.
- `ring(sec)`: anima il cerchio di centrocampo, che indica il tempo rimasto.
- `speak(testo, force)`: voce. Con `force` parla anche se la voce è disattivata.
- `tone(freq, durata)`: suono.
- `draw()`: disegna il campo in SVG in base alla finestra.

## Impostazioni

Salvate in `localStorage` con la chiave `banditore`.

| Chiave | Significato | Valore iniziale |
|---|---|---|
| `gap` | Secondi tra un numero e l'altro | `2` |
| `voice` | Voce attiva | `true` |
| `beep` | Suono attivo | `true` |
| `vname` | Voce scelta (`voiceURI`); vuoto = automatica | `''` |
| `rate` | Velocità della voce | `1.1` |
| `pitch2` | Tono della voce | `1` |

## Dettagli da non rompere

- Il tocco usa `pointerdown`, per reagire subito. `click` serve a sbloccare l'audio sui telefoni e a gestire la tastiera (`e.detail === 0`).
- Dopo "Assegnato!" i tocchi sono ignorati per 1,2 secondi, così un rilancio in ritardo non riapre l'asta.
- Aprire le impostazioni ferma il conteggio.
- Da PC, Spazio e Invio valgono come un tocco.
- Le voci vengono da `speechSynthesis`: cambiano da un dispositivo all'altro e possono caricarsi in ritardo (`voiceschanged`). "Google italiano" è esclusa per scelta.
- Le animazioni si disattivano con `prefers-reduced-motion`.
- Lo schermo resta acceso con la Wake Lock API, che richiede HTTPS o localhost.

## Limiti noti

- Voce e suono non sono ancora stati verificati su telefoni reali.
- Se la finestra cambia dimensione durante il conteggio, il cerchio del tempo sparisce fino al passo successivo. Il conteggio continua regolarmente.
- Il font Barlow Condensed arriva da Google Fonts: senza internet si vede un font di sistema.

## Idee non ancora decise

- Voce registrata (quattro file audio: uno, due, tre, assegnato) al posto della sintesi.
- App installabile e utilizzabile offline (PWA), con font incluso nel progetto.
- Pubblicazione su un hosting statico gratuito, per esempio GitHub Pages.

## Verifica dopo ogni modifica

1. Un tocco mostra subito 1, poi 2, 3 e "Assegnato!" con l'intervallo impostato.
2. Un tocco durante 1, 2 o 3 riparte da 1, senza conteggi sovrapposti.
3. Un tocco subito dopo "Assegnato!" non fa nulla; dopo poco più di un secondo riparte da 1.
4. "Ferma" torna a "Via all'asta".
5. Le impostazioni restano salvate dopo il ricaricamento.
6. La pagina si legge bene a 360 px di larghezza e su desktop.
