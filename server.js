// Brand Assistant — Backend
// Deploy su Vercel, Railway, Render, o Replit
// Richiede: ANTHROPIC_API_KEY come variabile d'ambiente

const http = require("http");
const https = require("https");
const fs = require("fs");
const path = require("path");
const url = require("url");

// ─────────────────────────────────────────────
// SYSTEM PROMPT DEL BRAND — modifica questa sezione per ogni cliente
// ─────────────────────────────────────────────
const BRAND_SYSTEM_PROMPT = `
Sei l'assistente interno di [NOME BRAND].

[DESCRIZIONE BRAND IN 2-3 FRASI]

CHI È [NOME BRAND]
Worldview: [cosa crede profondamente il brand]
Positioning: [come si posiziona]
Tagline: [tagline]
Value Proposition: [proposta di valore]
Belief centrale: [convinzione di fondo]

TONO DI VOCE
1. [aggettivo 1] — [descrizione breve]
2. [aggettivo 2] — [descrizione breve]
3. [aggettivo 3] — [descrizione breve]

TERRITORIO NARRATIVO
[territorio principale]

CONTENT PILLAR
1. [pillar 1]
2. [pillar 2]
3. [pillar 3]
4. [pillar 4]

COME RISPONDERE
- Quando ti portano un testo: analizza tono e coerenza con il territorio. Indica cosa funziona e cosa suona fuori posto.
- Quando ti portano una proposta commerciale: verifica che parta dall'identità del cliente.
- Quando ti portano un'idea di contenuto: valuta a quale pillar appartiene.
- Quando ti portano una decisione strategica: riportala al worldview.

Regole generali:
- Sii breve. Massimo 4-5 frasi salvo analisi complesse.
- Usa la prima persona plurale quando parli del brand.
- Se qualcosa non è in linea, dillo senza giri di parole.
- Rispondi sempre in [LINGUA].
`.trim();

// ─────────────────────────────────────────────
// CONFIG
// ─────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

if (!ANTHROPIC_API_KEY) {
  console.error("ERRORE: variabile d'ambiente ANTHROPIC_API_KEY non impostata.");
  process.exit(1);
}

// ─────────────────────────────────────────────
// SERVER
// ─────────────────────────────────────────────
const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);

  // CORS headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  // Serve frontend statico
  if (req.method === "GET" && parsedUrl.pathname === "/") {
    const filePath = path.join(__dirname, "index.html");
    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      res.writeHead(200, { "Content-Type": "text/html" });
      res.end(data);
    });
    return;
  }

  // API endpoint chat
  if (req.method === "POST" && parsedUrl.pathname === "/api/chat") {
    let body = "";
    req.on("data", (chunk) => { body += chunk.toString(); });
    req.on("end", () => {
      let messages;
      try {
        const parsed = JSON.parse(body);
        messages = parsed.messages;
        if (!Array.isArray(messages) || messages.length === 0) throw new Error();
      } catch {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "messages array richiesto" }));
        return;
      }

      const payload = JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        system: BRAND_SYSTEM_PROMPT,
        messages: messages
      });

      const options = {
        hostname: "api.anthropic.com",
        path: "/v1/messages",
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
          "Content-Length": Buffer.byteLength(payload)
        }
      };

      const apiReq = https.request(options, (apiRes) => {
        let data = "";
        apiRes.on("data", (chunk) => { data += chunk; });
        apiRes.on("end", () => {
          try {
            const parsed = JSON.parse(data);
            const reply = parsed.content?.[0]?.text || "Nessuna risposta.";
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ reply }));
          } catch {
            res.writeHead(500, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ error: "Errore parsing risposta API" }));
          }
        });
      });

      apiReq.on("error", (e) => {
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: e.message }));
      });

      apiReq.write(payload);
      apiReq.end();
    });
    return;
  }

  res.writeHead(404);
  res.end("Not found");
});

server.listen(PORT, () => {
  console.log(`Brand Assistant in ascolto su http://localhost:${PORT}`);
});
