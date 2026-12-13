const express    = require('express');
const cors       = require('cors');
const dotenv     = require('dotenv');

dotenv.config();

const { requireAuth, requireRole } = require('./middleware/auth');

const app = express();

// ── Middleware
// FRONTEND_URL = our deployed site, e.g. https://altius.vercel.app (several can be comma-separated).
const allowed = [
  'http://localhost:4001',
  ...(process.env.FRONTEND_URL || '').split(',').map(u => u.trim().replace(/\/$/, '')).filter(Boolean),
];
const allowAnyVercel = !process.env.FRONTEND_URL;

app.use(cors({
  origin: function(origin, callback) {
    const ok = !origin || allowed.includes(origin) || (allowAnyVercel && origin.endsWith('.vercel.app'));
    callback(null, ok);
  },
  credentials: true
}));
app.use(express.json());

// ── Routes
app.use('/api/auth',       require('./routes/auth'));
app.use('/api/chatbot',    require('./routes/chatbot'));
app.use('/api/assessment', require('./routes/assessment'));
app.use('/api/sessions',   require('./routes/sessions'));
app.use('/api/mood',       require('./routes/mood'));
app.use('/api/admin',      requireAuth, requireRole('admin'), require('./routes/admin'));
app.use('/api/tts',        require('./routes/bengali_tts'));
app.use('/api/stt',        require('./routes/stt'));
app.use('/api/marketplace',require('./routes/marketplace'));

// ── Health check
app.get('/', (req, res) => {
  res.json({ status: '🦚 Altius backend is running!', time: new Date() });
});

// ── Keep-alive ping (hits Supabase to prevent pausing)
const supabase = require('./supabase');
app.get('/ping', async (req, res) => {
  try {
    await supabase.from('students').select('altius_id').limit(1);
    res.json({ status: '✅ alive', time: new Date() });
  } catch (err) {
    res.json({ status: '⚠️ ping failed', error: err.message });
  }
});

// ── Start server
// Only start our own server when run directly (node server.js).
// On Vercel the app is exported below and Vercel runs it as a function.
if (require.main === module) {
  const PORT = process.env.PORT || 4000;
  app.listen(PORT, () => {
    console.log(`\n🦚 Altius backend running on http://localhost:${PORT}`);
    console.log(`   Groq AI   : ${process.env.GROQ_API_KEY ? '✅ Connected' : '❌ Missing key'}`);
    console.log(`   Supabase  : ${process.env.SUPABASE_URL ? '✅ Connected' : '❌ Missing key'}\n`);
  });
}

module.exports = app;