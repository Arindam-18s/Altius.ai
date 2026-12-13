import React from 'react';

export default function SideToggle({ marketplace, onChange }) {
  return (
    <div
      role="switch"
      aria-checked={marketplace}
      onClick={() => onChange(!marketplace)}
      style={st.track}
    >
      <span style={st.thumb(marketplace)} />
      <span style={{ ...st.label, color: marketplace ? '#6b8f7e' : '#ffffff' }}>Mental Wellness</span>
      <span style={{ ...st.label, color: marketplace ? '#ffffff' : '#6b8f7e' }}>Altius Marketplace</span>
    </div>
  );
}

const st = {
  track: {
    position: 'relative', display: 'grid', gridTemplateColumns: '1fr 1fr',
    width: 340, maxWidth: '100%', height: 44, margin: '0 auto 22px',
    borderRadius: 999, background: '#e8f7f1', border: '1px solid rgba(74,186,142,0.3)',
    padding: 4, boxSizing: 'border-box', cursor: 'pointer', userSelect: 'none',
  },
  thumb: (right) => ({
    position: 'absolute', top: 4, bottom: 4, left: 4, width: 'calc(50% - 4px)',
    borderRadius: 999, background: 'linear-gradient(135deg,#4aba8e,#2d9e6e)',
    boxShadow: '0 4px 12px rgba(74,186,142,0.3)',
    transform: right ? 'translateX(100%)' : 'translateX(0)',
    transition: 'transform 0.35s ease',
  }),
  label: {
    position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center',
    justifyContent: 'center', fontSize: '0.82rem', fontWeight: 700, transition: 'color 0.3s',
  },
};