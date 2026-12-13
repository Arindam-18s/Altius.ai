import React from 'react';

export default function AltiusLogo({ light = false }) {
  return (
    <div style={st.wrap}>
      <div style={st.icon}>
        <span style={{ fontSize: '1.8rem' }}>🦚</span>
      </div>
      <div>
        <div style={{ ...st.text, color: light ? '#ffffff' : '#1e3a2f' }}>Altius</div>
        <div style={{ ...st.sub, color: light ? 'rgba(255,255,255,0.85)' : '#737878' }}>A Platform for the new</div>
        <div style={{ ...st.sub, color: light ? 'rgba(255,255,255,0.85)' : '#737878' }}> Age of Wellness</div>
      </div>
    </div>
  );
}

const st = {
  wrap: { display: 'flex', alignItems: 'center', gap: 14, justifyContent: 'center' },
  icon: {
    width: 56, height: 56, borderRadius: 18,
    background: 'linear-gradient(135deg, #1948ae, #7dd3fc)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: '0 8px 24px rgba(188, 22, 22, 0.35)',
  },
  text: { fontFamily: 'Georgia,serif', fontSize: '2rem', fontWeight: 900, lineHeight: 1.1 },
  sub: { fontSize: '0.72rem', fontWeight: 600, letterSpacing: 0.5 },
};