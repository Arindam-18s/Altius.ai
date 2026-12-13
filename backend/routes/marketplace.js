const express = require('express');
const { createClient } = require('@supabase/supabase-js');

const router = express.Router();

// Service-role client: bypasses RLS so it can write to marketplace_users.
const admin = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } }
);

// POST /api/marketplace/sync
// Called by the marketplace page after Google sign-in. Saves or updates the user row.
router.post('/sync', async (req, res) => {
  try {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Not signed in' });

    const { data: { user }, error } = await admin.auth.getUser(token);
    if (error || !user) return res.status(401).json({ error: 'Invalid session' });

    const { error: upsertError } = await admin
      .from('marketplace_users')
      .upsert({
        id: user.id,
        email: user.email,
        full_name: user.user_metadata?.full_name || user.user_metadata?.name || null,
        avatar_url: user.user_metadata?.avatar_url || user.user_metadata?.picture || null,
        provider: user.app_metadata?.provider || 'google',
        last_login_at: new Date().toISOString(),
      }, { onConflict: 'id' });

    if (upsertError) throw upsertError;
    res.json({ ok: true });
  } catch (err) {
    console.error('Marketplace sync error:', err.message);
    res.status(500).json({ error: 'Could not save account' });
  }
});

module.exports = router;