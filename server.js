// ═══════════════════════════════════════
//  server.js — Lance avec : node server.js
// ═══════════════════════════════════════

const express = require('express');
const cors    = require('cors');
const fetch   = require('node-fetch');
const path    = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// ══════════════════════════════════════
//  🔑 TA CLÉ API GROQ (gratuit)
//  Obtiens ta clé sur console.groq.com → API Keys
// ══════════════════════════════════════
const GROQ_API_KEY = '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';

// Sert les fichiers statiques (HTML, CSS, JS)
app.use(express.static(path.join(__dirname)));

// Route proxy vers Groq
app.post('/api/generate', async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) return res.status(400).json({ error: 'Prompt manquant' });

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type':  'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model:      'llama-3.1-8b-instant',
        max_tokens: 1024,
        messages:   [{ role: 'user', content: prompt }]
      })
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      return res.status(response.status).json({ error: err?.error?.message || 'Erreur API' });
    }

    const data = await response.json();
    res.json({ text: data?.choices?.[0]?.message?.content || '' });

  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`✅ AITools Hub lancé sur http://localhost:${PORT}`);
  console.log(`   Ouvre http://localhost:${PORT}/ai-saas-hub.html dans ton navigateur`);
});
