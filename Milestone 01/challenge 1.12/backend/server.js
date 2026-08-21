const path = require('path');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const fetch = require('node-fetch');

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const OPENROUTER_URL = process.env.OPENROUTER_URL || 'https://openrouter.ai/api/v1/chat/completions';
const MODEL = process.env.OPENROUTER_MODEL || 'openai/gpt-4o-mini';

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, '..', 'frontend')));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.post('/chat', async (req, res) => {
  const { messages } = req.body || {};

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({
      error: 'messages must be a non-empty array of conversation messages.'
    });
  }

  const validMessages = messages.every(
    (message) =>
      message &&
      ['system', 'user', 'assistant'].includes(message.role) &&
      typeof message.content === 'string' &&
      message.content.trim().length > 0
  );

  if (!validMessages) {
    return res.status(400).json({
      error: 'Each message must include a valid role and non-empty content.'
    });
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: 'The server is not configured with an OpenRouter API key.'
    });
  }

  try {
    const response = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.APP_URL || 'http://localhost:3000',
        'X-Title': 'AI Chatbot Challenge'
      },
      body: JSON.stringify({
        model: MODEL,
        messages
      })
    });

    const data = await response.json();

    if (!response.ok) {
      const providerError = data?.error?.message || 'OpenRouter request failed.';
      return res.status(response.status >= 400 && response.status < 500 ? response.status : 502).json({
        error: providerError
      });
    }

    const reply = data?.choices?.[0]?.message?.content;
    if (typeof reply !== 'string' || reply.trim().length === 0) {
      return res.status(502).json({ error: 'OpenRouter returned no assistant message.' });
    }

    return res.json({ reply: reply.trim(), model: MODEL });
  } catch (error) {
    console.error('Chat request failed:', error);
    return res.status(502).json({
      error: 'Unable to reach the AI provider. Please try again shortly.'
    });
  }
});

app.listen(PORT, () => {
  console.log(`AI Chatbot server is running on port ${PORT}`);
});
