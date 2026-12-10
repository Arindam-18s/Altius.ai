const express = require('express');
const Groq = require('groq-sdk');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Browser audio type -> file extension Groq accepts
const EXT = {
  'audio/webm': 'webm',
  'audio/ogg': 'ogg',
  'audio/mp4': 'm4a',
  'audio/mpeg': 'mp3',
  'audio/wav': 'wav',
};

// Your app's language codes -> Whisper language codes
const LANG = { en: 'en', hi: 'hi', ben: 'bn' };

// POST /api/stt?language=ben   (body = raw audio blob)
router.post(
  '/',
  requireAuth,
  express.raw({ type: 'audio/*', limit: '4mb' }),
  async (req, res) => {
    try {
      if (!req.body || req.body.length === 0) {
        return res.status(400).json({ error: 'No audio received' });
      }

      const mime = (req.headers['content-type'] || 'audio/webm').split(';')[0].trim();
      const ext = EXT[mime] || 'webm';
      const file = new File([req.body], `speech.${ext}`, { type: mime });

      const options = {
        file,
        model: 'whisper-large-v3',   // better for Bengali than the turbo model
        temperature: 0,
        response_format: 'json',
      };
      const lang = LANG[req.query.language];
      if (lang) options.language = lang;

      const result = await groq.audio.transcriptions.create(options);
      res.json({ text: result.text || '' });
    } catch (err) {
      console.error('STT error:', err.message);
      res.status(500).json({ error: 'Transcription failed' });
    }
  }
);

module.exports = router;