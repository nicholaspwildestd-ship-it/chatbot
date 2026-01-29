url=https://github.com/nicholaspwildestd-ship-it/calc/blob/main/server.js
// Simple Express server: POST /api/chat -> forwards to OpenAI Chat Completions
// Usage: set OPENAI_API_KEY environment variable, then: node server.js
import express from 'express';
import fetch from 'node-fetch';
import dotenv from 'dotenv';
import cors from 'cors';

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('.')); // serve static files (chat.html, styles.css, etc.)

const OPENAI_KEY = process.env.OPENAI_API_KEY;
if (!OPENAI_KEY) {
  console.warn('OPENAI_API_KEY not set — server will return error for chat requests.');
}

app.post('/api/chat', async (req, res) => {
  const userMessage = req.body?.message;
  if (!userMessage) return res.status(400).json({ error: 'No message provided' });

  if (!OPENAI_KEY) {
    return res.status(500).json({ error: 'Server misconfigured: OPENAI_API_KEY not set' });
  }

  try {
    const payload = {
      model: "gpt-3.5-turbo",
      messages: [
        { role: 'system', content: 'You are a helpful assistant.' },
        { role: 'user', content: userMessage }
      ],
      max_tokens: 400
    };

    const r = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_KEY}`
      },
      body: JSON.stringify(payload)
    });

    const j = await r.json();
    if (!r.ok) {
      console.error('OpenAI error', j);
      return res.status(500).json({ error: j.error?.message ?? 'OpenAI request failed' });
    }

    const reply = j.choices?.[0]?.message?.content ?? '';
    res.json({ reply });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Unexpected server error' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));