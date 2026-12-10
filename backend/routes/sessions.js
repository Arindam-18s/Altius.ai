const express  = require('express');
const router   = express.Router();
const supabase = require('../supabase');
const { requireAuth, requireOwnStudent, requireRole } = require('../middleware/auth');

// ── POST /api/sessions/book
router.post('/book', requireAuth, requireOwnStudent, async (req, res) => {
  const { altius_id, counselor_id, date, time, type, urgent } = req.body;

  if (!altius_id || !counselor_id || !date || !time || !type) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  // Stored lowercase so every screen reads the same value ('video' or 'chat')
  const sessionType = String(type).toLowerCase();
  if (!['video', 'chat'].includes(sessionType)) {
    return res.status(400).json({ error: "type must be 'video' or 'chat'" });
  }

  try {
    const { data, error } = await supabase
      .from('sessions')
      .insert([{
        altius_id,
        counselor_id,
        date,
        time,
        type:      sessionType,
        urgent:    urgent || false,
        status:    'upcoming',
        booked_at: new Date(),
      }])
      .select()
      .single();

    if (error) throw error;

    res.json({ success: true, session: data });
  } catch (err) {
    console.error('Book session error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

  // ── Jitsi video (public meet.jit.si, opened in its own tab) ─────────────────
  const nodeCrypto = require('crypto');

  // One shared demo room. The name is derived from your JWT secret, so it is stable,
  // hard to guess, and never written into your code or your GitHub repo.
  function demoRoomName() {
    const hash = nodeCrypto
      .createHash('sha256')
      .update(`${process.env.JWT_SECRET || 'altius'}-demo-room`)
      .digest('hex')
      .slice(0, 20);
    return `altius-${hash}`;
  }

  // ── GET /api/sessions/demo-room
  // Returns a JaaS (8x8.vc) join link with a token signed for this user.
  // Users are not asked to log in.
  router.get('/demo-room', requireAuth, async (req, res) => {
    try {
      const appId = process.env.JAAS_APP_ID;
      const keyId = process.env.JAAS_KEY_ID;
      const privateKey = (process.env.JAAS_PRIVATE_KEY || '').replace(/\\n/g, '\n');

      if (!appId || !keyId || !privateKey) {
        return res.status(500).json({ error: 'Video service is not configured' });
      }

      const jwt = require('jsonwebtoken');
      let name = req.user.altius_id || 'Guest';
      let isModerator = false;

      if (req.user.role === 'counselor') {
        const { data } = await supabase
          .from('counselors')
          .select('name')
          .eq('id', req.user.id)
          .single();
        name = (data && data.name) || 'Counselor';
        isModerator = true;
      } else if (req.user.role === 'admin') {
        name = 'Admin';
        isModerator = true;
      }

      const room = demoRoomName();
      const now = Math.floor(Date.now() / 1000);

      const token = jwt.sign(
        {
          aud: 'jitsi',
          iss: 'chat',
          sub: appId,
          room,
          nbf: now - 10,
          exp: now + 2 * 60 * 60,   // valid for 2 hours
          context: {
            user: {
              id: req.user.altius_id || req.user.id || 'guest',
              name,
              moderator: isModerator ? 'true' : 'false',
            },
            features: {
              recording: 'false',
              livestreaming: 'false',
              transcription: 'false',
              'outbound-call': 'false',
            },
          },
        },
        privateKey,
        { algorithm: 'RS256', keyid: keyId, header: { typ: 'JWT' } }
      );

      res.json({ url: `https://8x8.vc/${appId}/${room}?jwt=${token}` });
    } catch (err) {
      console.error('Video room error:', err.message);
      res.status(500).json({ error: err.message });
    }
  });

// ── GET /api/sessions/counselors
// Any logged-in user can list counselors, so students can book with a real counselor id
router.get('/counselors', requireAuth, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('counselors')
      .select('id, name, title, avatar, available')
      .order('id', { ascending: true });

    if (error) throw error;
    res.json({ counselors: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/sessions/student/:altius_id
router.get('/student/:altius_id', requireAuth, requireOwnStudent, async (req, res) => {
  const { altius_id } = req.params;

  try {
    const { data, error } = await supabase
      .from('sessions')
      .select('*')
      .eq('altius_id', altius_id)
      .order('booked_at', { ascending: false });

    if (error) throw error;
    res.json({ sessions: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/sessions/counselor/:counselor_id
router.get('/counselor/:counselor_id', requireAuth, requireRole('counselor', 'admin'), async (req, res) => {
  const { counselor_id } = req.params;

  // Each session row carries a private video room_id, so counselors must not read each other's rows
  if (req.user.role === 'counselor' && String(req.user.id) !== String(counselor_id)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  try {
    const { data, error } = await supabase
      .from('sessions')
      .select('*')
      .eq('counselor_id', counselor_id)
      .order('date', { ascending: true });

    if (error) throw error;
    res.json({ sessions: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── PATCH /api/sessions/:id/status
// Update session status: upcoming → completed / cancelled
router.patch('/:id/status', requireAuth, requireRole('counselor', 'admin'), async (req, res) => {
  const { id }     = req.params;
  const { status } = req.body; // 'completed' or 'cancelled'

  try {
    const { data, error } = await supabase
      .from('sessions')
      .update({ status })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    res.json({ success: true, session: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/sessions/all  (for admin)
router.get('/all', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('sessions')
      .select('*')
      .order('booked_at', { ascending: false })
      .limit(100);

    if (error) throw error;
    res.json({ sessions: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;