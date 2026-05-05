# Pubblicare Il Chicco online

Il sito ora puo funzionare online, ma per essere visibile da qualsiasi rete deve essere caricato su un hosting pubblico.

## File importanti

- `server.js`: server del sito e API articoli
- `data/articles.json`: database semplice degli articoli
- `admin.html`: pannello per creare, modificare ed eliminare articoli
- `cliente.html`: pagina pubblica dove si vedono gli articoli

## Avvio locale

```bash
npm start
```

Poi apri:

- `http://localhost:8001/admin.html`
- `http://localhost:8001/cliente.html`

## Deploy consigliato

Usa un hosting Node.js come Render, Railway, Fly.io o un VPS.

Impostazioni:

- Build command: nessuno oppure `npm install`
- Start command: `npm start`
- Port: usa la variabile automatica dell'hosting, il server legge `PORT`
- Per non perdere gli articoli dopo riavvii, configura uno storage persistente e imposta `DATA_DIR`

Esempio variabili ambiente:

```text
PORT=8001
DATA_DIR=/var/data/il-chicco
```

Quando il sito e online, usa l'URL pubblico dell'hosting:

- `https://tuo-sito.example.com/admin.html`
- `https://tuo-sito.example.com/cliente.html`

Gli articoli creati da `admin.html` saranno visibili da qualsiasi rete su `cliente.html`.
