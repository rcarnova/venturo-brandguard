# Brand Assistant — Template

Chat web per assistenti brand identity. Un file da modificare per ogni cliente, deploy in 5 minuti.

## File

- `server.js` — backend Node.js, chiama API Anthropic
- `index.html` — frontend chat, servito dal backend
- `package.json` — configurazione Node

## Setup rapido

### 1. Personalizza il brand

In `server.js`, modifica la sezione `BRAND_SYSTEM_PROMPT`:
- Sostituisci tutti i `[PLACEHOLDER]` con i dati del cliente
- Il system prompt viene da un documento di brand identity sviluppato con il cliente

In `index.html`, personalizza le variabili CSS in `:root`:
- `--accent` — colore principale del brand
- `--accent-light` — tono chiaro per i messaggi bot
- Modifica `BRAND_LABEL` nello script JS con il nome del brand

### 2. Deploy su Replit (più veloce)

1. Vai su replit.com → New Repl → Import from file
2. Carica i tre file
3. Aggiungi `ANTHROPIC_API_KEY` nei Secrets
4. Clicca Run

### 3. Deploy su Render (gratuito, stabile)

1. Crea account su render.com
2. New → Web Service → Connect a GitHub repo (o upload diretto)
3. Build command: `npm install`
4. Start command: `node server.js`
5. Aggiungi variabile d'ambiente: `ANTHROPIC_API_KEY=sk-ant-...`
6. Deploy

### 4. Deploy su Railway

1. railway.app → New Project → Deploy from GitHub
2. Aggiungi variabile: `ANTHROPIC_API_KEY`
3. Deploy automatico

## Variabili d'ambiente richieste

| Variabile | Descrizione |
|-----------|-------------|
| `ANTHROPIC_API_KEY` | API key Anthropic (mai nel codice, sempre come env var) |
| `PORT` | Porta del server (opzionale, default 3000) |

## Costi indicativi

Con Claude Sonnet: ~$0.003 per conversazione media.
100 dipendenti che usano l'assistente 3 volte/settimana = ~$4/mese.

## Per ogni nuovo cliente

1. Duplica la cartella
2. Sostituisci il system prompt in `server.js`
3. Aggiorna colori e nome in `index.html`
4. Deploy su un nuovo servizio con la stessa API key (o una dedicata)
