import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import { API_URL } from '../../config';
import AltiusLogo from '../../components/AltiusLogo';

const NAV_LINKS = ['Buy Medicines', 'Find Doctors', 'Lab Tests', 'Wellness', 'Health Records'];

const CATEGORIES = [
  'Personal Care', 'Women Care', 'Baby Care', 'Nutrition & Supplements',
  'Ayurveda', 'Health Devices', 'Home Essentials', 'Health Conditions',
];

// Placeholder products. Replace with real catalogue data later.
const PRODUCTS = [
  { id: 1, icon: '🧴', name: 'Daily Moisturising Lotion', size: '473 ml Bottle', tags: 'Normal to dry skin', rating: 4.4, mrp: 1949, price: 1559, off: '20% off' },
  { id: 2, icon: '🧼', name: 'Foaming Face Cleanser', size: '473 ml Bottle', tags: 'Oily skin • Dry skin', rating: 4.5, mrp: 1799, price: 1349, off: '25% off' },
  { id: 3, icon: '🫙', name: 'Barrier Repair Cream', size: '454 g Jar', tags: 'Dry skin • Ceramides', rating: 4.4, mrp: 2099, price: 1679, off: '20% off' },
  { id: 4, icon: '🧪', name: 'Blood Glucose Test Strips', size: 'Pack of 50', tags: 'Diabetes care', rating: 4.6, mrp: 1200, price: 999, off: '17% off' },
  { id: 5, icon: '💊', name: 'Daily Multivitamin Tablets', size: '30 tablets', tags: 'Immunity support', rating: 4.3, mrp: 450, price: 360, off: '20% off' },
  { id: 6, icon: '🌿', name: 'Ashwagandha Capsules', size: '60 capsules', tags: 'Stress & sleep', rating: 4.5, mrp: 899, price: 719, off: '20% off' },
];

const BRANDS = [
  { name: 'Ayurvedic Care', icon: '🌿', from: '#d1fae5', to: '#6ee7b7', off: 'UP TO 15% OFF' },
  { name: 'Herbal Labs', icon: '🍃', from: '#e0f2fe', to: '#7dd3fc', off: 'UP TO 15% OFF' },
  { name: 'Wellness Plus', icon: '💚', from: '#ede9fe', to: '#c4b5fd', off: 'UP TO 50% OFF' },
  { name: 'Derma Care', icon: '✨', from: '#fef9c3', to: '#fde68a', off: 'FLAT 5% OFF' },
  { name: 'Baby Essentials', icon: '🍼', from: '#fce7f3', to: '#f9a8d4', off: 'UP TO 15% OFF' },
  { name: 'Fit & Strong', icon: '🏋️', from: '#e2e8f0', to: '#94a3b8', off: 'UP TO 20% OFF' },
];

export default function Marketplace() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState({});
  const synced = useRef(false);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        setUser(session.user);
        if (!synced.current) {
          synced.current = true;
          fetch(`${API_URL}/api/marketplace/sync`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${session.access_token}` },
          }).catch(err => console.error('Account sync failed:', err));
        }
      } else if (event === 'INITIAL_SESSION' || event === 'SIGNED_OUT') {
        navigate('/');
      }
    });
    return () => data.subscription.unsubscribe();
  }, [navigate]);

  async function signOut() {
    await supabase.auth.signOut();
    navigate('/');
  }

  function addToCart(id) {
    setCart(c => ({ ...c, [id]: (c[id] || 0) + 1 }));
  }

  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const name = user?.user_metadata?.full_name || user?.user_metadata?.name || user?.email || '';
  const avatar = user?.user_metadata?.avatar_url || user?.user_metadata?.picture;

  return (
    <div style={st.page}>
      {/* ── Top header */}
      <header style={st.header}>
        <div style={st.headerInner}>
          <AltiusLogo />

          <div style={st.delivery}>
            <span style={{ fontSize: '1.2rem' }}>📍</span>
            <div>
              <div style={st.deliverLabel}>Delivery Address</div>
              <div style={st.deliverValue}>Select Address ⌄</div>
            </div>
          </div>

          <input style={st.search} placeholder="Search medicines, doctors, lab tests…" />

          <div style={st.cart}>
            🛒
            {cartCount > 0 && <span style={st.cartBadge}>{cartCount}</span>}
          </div>

          <div style={st.userBox}>
            {avatar && <img src={avatar} alt="" style={st.avatar} referrerPolicy="no-referrer" />}
            <span style={st.userName}>{name}</span>
            <button onClick={signOut} style={st.signOut}>Sign out</button>
          </div>
        </div>
      </header>

      {/* ── Main nav */}
      <nav style={st.nav}>
        {NAV_LINKS.map((l, i) => (
          <span key={l} style={{ ...st.navLink, ...(i === 0 ? st.navActive : {}) }}>{l}</span>
        ))}
      </nav>

      {/* ── Category bar */}
      <div style={st.catBar}>
        {CATEGORIES.map(c => <span key={c} style={st.catItem}>{c}</span>)}
      </div>

      <main style={st.main}>
        {/* ── Banner */}
        <section style={st.banner}>
          <div>
            <div style={st.bannerKicker}>Altius Marketplace</div>
            <h1 style={st.bannerTitle}>Healthcare essentials, delivered.</h1>
            <p style={st.bannerDesc}>Medicines, skincare, supplements and lab tests at up to 25% off.</p>
            <button style={st.bannerBtn}>Shop now</button>
          </div>
          <div style={st.bannerIcon}>🩺</div>
        </section>

        {/* ── Products */}
        <section>
          <div style={st.sectionHead}>
            <h2 style={st.sectionTitle}>Top picks for you</h2>
            <span style={st.viewAll}>View all ›</span>
          </div>
          <div style={st.productGrid}>
            {PRODUCTS.map(p => (
              <ProductCard key={p.id} p={p} count={cart[p.id] || 0} onAdd={() => addToCart(p.id)} />
            ))}
          </div>
        </section>

        {/* ── Brands */}
        <section style={{ marginTop: 40 }}>
          <h2 style={st.sectionTitle}>Popular brands</h2>
          <div style={st.brandGrid}>
            {BRANDS.map(b => (
              <div key={b.name} style={st.brandCard}>
                <div style={{ ...st.brandTile, background: `linear-gradient(160deg, ${b.from}, ${b.to})` }}>
                  <span style={{ fontSize: '3rem' }}>{b.icon}</span>
                  <span style={st.brandOff}>{b.off}</span>
                </div>
                <div style={st.brandName}>{b.name}</div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer style={st.footer}>
        <div style={st.footerInner}>
          <div>
            <div style={st.footerBrand}>🦚 Altius</div>
            <div style={st.footerSmall}>Physical health care, one platform.</div>
          </div>
          <div style={st.footerSmall}>© {new Date().getFullYear()} Altius Marketplace</div>
        </div>
      </footer>

      <button style={st.help} aria-label="Help">💬</button>
    </div>
  );
}

function ProductCard({ p, count, onAdd }) {
  return (
    <div style={st.pCard}>
      <div style={st.pImg}>
        <span style={{ fontSize: '3.6rem' }}>{p.icon}</span>
        <span style={st.rating}>★ {p.rating}</span>
        <button onClick={onAdd} style={{ ...st.addBtn, ...(count ? st.addBtnDone : {}) }}>
          {count ? `Added · ${count}` : 'Add'}
        </button>
      </div>
      <div style={st.pSize}>{p.size}</div>
      <div style={st.pName}>{p.name}</div>
      <div style={st.pTags}>{p.tags}</div>
      <div style={st.pCoupon}>Extra 5% off with coupons</div>
      <div style={st.pMrpRow}>
        <span style={st.mrp}>MRP ₹{p.mrp}</span>
        <span style={st.offBadge}>{p.off}</span>
      </div>
      <div style={st.price}>₹{p.price}.00</div>
    </div>
  );
}

const GREEN = '#2d9e6e';
const TEAL = '#0f4c45';

const st = {
  page: { minHeight: '100vh', background: '#f4f7f6', fontFamily: 'system-ui, -apple-system, sans-serif', color: '#1f2d2a', position: 'relative' },

  header: { background: '#fff', borderBottom: '1px solid #e5ece9' },
  headerInner: { maxWidth: 1240, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 22, padding: '12px 24px', flexWrap: 'wrap' },
  delivery: { display: 'flex', alignItems: 'center', gap: 8, paddingRight: 18, borderRight: '1px solid #e5ece9' },
  deliverLabel: { fontSize: '0.72rem', color: '#6b7f78' },
  deliverValue: { fontSize: '0.92rem', fontWeight: 700 },
  search: { flex: 1, minWidth: 220, padding: '12px 18px', borderRadius: 12, border: '1px solid #dbe5e1', background: '#f7faf9', fontSize: '0.95rem', fontFamily: 'inherit', outline: 'none' },
  cart: { position: 'relative', fontSize: '1.5rem', cursor: 'pointer', padding: '4px 6px' },
  cartBadge: { position: 'absolute', top: -4, right: -6, background: '#e11d48', color: '#fff', fontSize: '0.68rem', fontWeight: 700, borderRadius: 999, minWidth: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px' },
  userBox: { display: 'flex', alignItems: 'center', gap: 10 },
  avatar: { width: 34, height: 34, borderRadius: '50%' },
  userName: { fontSize: '0.88rem', fontWeight: 600, maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  signOut: { padding: '8px 14px', borderRadius: 10, border: `1px solid ${GREEN}`, background: '#fff', color: GREEN, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600, fontSize: '0.82rem' },

  nav: { background: '#fff', display: 'flex', justifyContent: 'center', gap: 40, padding: '14px 24px', borderBottom: '1px solid #e5ece9', flexWrap: 'wrap' },
  navLink: { fontWeight: 600, fontSize: '0.95rem', color: '#33463f', cursor: 'pointer', paddingBottom: 4 },
  navActive: { color: TEAL, borderBottom: `2px solid ${TEAL}` },

  catBar: { background: TEAL, display: 'flex', justifyContent: 'center', gap: 34, padding: '13px 24px', flexWrap: 'wrap' },
  catItem: { color: '#fff', fontSize: '0.88rem', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' },

  main: { maxWidth: 1240, margin: '0 auto', padding: '26px 24px 40px' },

  banner: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20, padding: '40px 44px', borderRadius: 22, background: 'linear-gradient(120deg,#0ea5e9,#6366f1 60%,#8b5cf6)', color: '#fff', marginBottom: 34, flexWrap: 'wrap' },
  bannerKicker: { fontSize: '0.78rem', fontWeight: 700, letterSpacing: 1, opacity: 0.85, textTransform: 'uppercase' },
  bannerTitle: { margin: '8px 0 10px', fontSize: '2.1rem', fontFamily: 'Georgia, serif', lineHeight: 1.15 },
  bannerDesc: { margin: '0 0 20px', opacity: 0.9, maxWidth: 480 },
  bannerBtn: { padding: '12px 26px', borderRadius: 12, border: 'none', background: '#fff', color: '#4338ca', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.95rem' },
  bannerIcon: { fontSize: '6rem', opacity: 0.95 },

  sectionHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 16 },
  sectionTitle: { margin: '0 0 16px', fontSize: '1.5rem', fontWeight: 800, fontFamily: 'Georgia, serif' },
  viewAll: { color: GREEN, fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer' },

  productGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 18 },
  pCard: { background: '#fff', borderRadius: 16, border: '1px solid #e5ece9', padding: 14, display: 'flex', flexDirection: 'column', boxShadow: '0 4px 14px rgba(0,0,0,0.03)' },
  pImg: { position: 'relative', height: 170, borderRadius: 12, background: 'linear-gradient(160deg,#f0fdf4,#dcfce7)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  rating: { position: 'absolute', bottom: 8, left: 8, background: GREEN, color: '#fff', fontSize: '0.72rem', fontWeight: 700, borderRadius: 6, padding: '3px 7px' },
  addBtn: { position: 'absolute', bottom: 8, right: 8, padding: '7px 18px', borderRadius: 10, border: `1.5px solid ${GREEN}`, background: '#fff', color: GREEN, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.88rem' },
  addBtnDone: { background: GREEN, color: '#fff' },
  pSize: { display: 'inline-block', alignSelf: 'flex-start', fontSize: '0.7rem', background: '#f1f5f4', borderRadius: 6, padding: '3px 8px', color: '#49605a', marginBottom: 8 },
  pName: { fontWeight: 700, fontSize: '0.95rem', lineHeight: 1.35, marginBottom: 4 },
  pTags: { fontSize: '0.8rem', color: '#6b7f78', marginBottom: 8 },
  pCoupon: { fontSize: '0.78rem', color: GREEN, fontWeight: 700, marginBottom: 8 },
  pMrpRow: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 },
  mrp: { fontSize: '0.78rem', color: '#8aa097', textDecoration: 'line-through' },
  offBadge: { fontSize: '0.78rem', color: GREEN, fontWeight: 700 },
  price: { fontSize: '1.2rem', fontWeight: 800 },

  brandGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(160px,1fr))', gap: 18, marginTop: 12 },
  brandCard: { textAlign: 'center' },
  brandTile: { height: 160, borderRadius: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, position: 'relative' },
  brandOff: { position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(15,76,69,0.85)', color: '#fff', fontSize: '0.72rem', fontWeight: 800, padding: '7px 0', borderBottomLeftRadius: 16, borderBottomRightRadius: 16 },
  brandName: { marginTop: 10, fontWeight: 600, fontSize: '0.95rem' },

  footer: { background: TEAL, color: '#d1fae5', marginTop: 20 },
  footerInner: { maxWidth: 1240, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 20, padding: '28px 24px', flexWrap: 'wrap' },
  footerBrand: { fontWeight: 800, fontSize: '1.1rem', color: '#fff' },
  footerSmall: { fontSize: '0.85rem', opacity: 0.85, marginTop: 4 },

  help: { position: 'fixed', right: 22, bottom: 22, width: 54, height: 54, borderRadius: '50%', border: 'none', background: GREEN, color: '#fff', fontSize: '1.3rem', cursor: 'pointer', boxShadow: '0 10px 24px rgba(45,158,110,0.4)' },
};