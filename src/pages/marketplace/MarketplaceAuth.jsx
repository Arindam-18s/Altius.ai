import React, { useState } from 'react';
import { supabase } from '../../supabaseClient';
import SideToggle from '../../components/SideToggle';
import AltiusLogo from '../../components/AltiusLogo';

const CHIPS = ['🩺 Doctors', '💊 Medicines', '🧪 Lab tests', '🧘 Wellness'];

export default function MarketplaceAuth({ flipped, onFlip }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function signInWithGoogle() {
    setLoading(true);
    setError('');
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/marketplace` },
    });
    if (error) {
      setError(error.message);
      setLoading(false);
    }
  }

  return (
    <div style={st.card}>
      {/* Decorative glow orbs */}
      <div style={{ ...st.orb, top: -90, right: -70, background: 'radial-gradient(circle,#a78bfa,transparent 70%)' }} />
      <div style={{ ...st.orb, bottom: -90, left: -70, background: 'radial-gradient(circle,#4aba8e,transparent 70%)' }} />

      <div style={st.content}>
        <SideToggle marketplace={true} onChange={onFlip} />

        <AltiusLogo light />

        <h2 style={st.title}>Altius Marketplace</h2>
        <p style={st.desc}>Physical health care, doctors, medicines and lab tests in one place.</p>

        <div style={st.chips}>
          {CHIPS.map(c => <span key={c} style={st.chip}>{c}</span>)}
        </div>

        <button onClick={signInWithGoogle} disabled={loading} style={st.googleBtn}>
          <span style={st.gLogo}>G</span>
          {loading ? 'Redirecting…' : 'Continue with Google'}
        </button>

        <p style={st.note}>
          One step to sign in or create an account. Your first Google sign-in creates your account.
        </p>
        {error && <div style={st.error}>{error}</div>}
      </div>
    </div>
  );
}

const st = {
  card: {
    position: 'relative', width: '100%', boxSizing: 'border-box',
    padding: '32px 30px', borderRadius: 28, overflow: 'hidden',
    background: 'linear-gradient(135deg, rgba(255,255,255,0.32), rgba(255,255,255,0.08))',
    backdropFilter: 'blur(22px) saturate(160%)',
    WebkitBackdropFilter: 'blur(22px) saturate(160%)',
    border: '1px solid rgba(255,255,255,0.45)',
    boxShadow: '0 24px 60px rgba(31,61,51,0.25), inset 0 1px 0 rgba(255,255,255,0.5)',
    textAlign: 'center', color: '#fff',
  },
  orb: {
    position: 'absolute', width: 220, height: 220, borderRadius: '50%',
    opacity: 0.55, pointerEvents: 'none',
  },
  content: { position: 'relative', zIndex: 1 },
  title: {
    margin: '22px 0 6px', fontSize: '1.7rem', fontFamily: 'Georgia, serif', fontWeight: 800,
    textShadow: '0 2px 14px rgba(0,0,0,0.2)',
  },
  desc: { margin: '0 0 18px', color: 'rgba(255,255,255,0.9)', fontSize: '0.92rem', lineHeight: 1.5 },
  chips: { display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginBottom: 24 },
  chip: {
    padding: '6px 12px', borderRadius: 999, fontSize: '0.78rem', fontWeight: 600,
    background: 'rgba(255,255,255,0.18)', border: '1px solid rgba(255,255,255,0.35)',
  },
  googleBtn: {
    width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
    padding: '14px 16px', borderRadius: 14, border: 'none',
    background: 'rgba(255,255,255,0.96)', color: '#1f2937',
    fontSize: '0.98rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit',
    boxShadow: '0 12px 28px rgba(0,0,0,0.18)',
  },
  gLogo: { fontWeight: 800, color: '#4285F4', fontSize: '1.15rem' },
  note: { margin: '18px 0 0', color: 'rgba(255,255,255,0.8)', fontSize: '0.8rem', lineHeight: 1.5 },
  error: {
    marginTop: 14, padding: '10px 12px', borderRadius: 10,
    background: 'rgba(254,226,226,0.9)', color: '#b91c1c', fontSize: '0.85rem',
  },
};