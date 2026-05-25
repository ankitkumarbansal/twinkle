// src/components/Navbar.js
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth }          from '../context/AppContext';
import { useCart }          from '../context/AppContext';
import { useWishlist }      from '../context/AppContext';
import { useNotifications } from '../context/AppContext';
import { productAPI }       from '../api/services';

const S = {
  nav: { background:'#2874f0', padding:'0 16px', height:56, display:'flex', alignItems:'center', gap:16, position:'sticky', top:0, zIndex:200, boxShadow:'0 2px 8px rgba(0,0,0,.2)' },
  logo: { color:'#fff', fontWeight:700, fontSize:22, cursor:'pointer', whiteSpace:'nowrap', textDecoration:'none' },
  logoSub: { color:'#FFD700', fontStyle:'italic', fontSize:11, display:'block', lineHeight:1 },
  searchWrap: { flex:1, display:'flex', alignItems:'center', background:'#fff', borderRadius:3, overflow:'hidden', maxWidth:600, position:'relative' },
  searchInput: { flex:1, padding:'9px 14px', fontSize:14, border:'none', outline:'none' },
  searchBtn: { background:'#2874f0', color:'#fff', padding:'9px 16px', fontSize:14, border:'none', cursor:'pointer' },
  navBtn: { color:'#fff', fontSize:13, fontWeight:500, cursor:'pointer', padding:'6px 10px', borderRadius:3, display:'flex', alignItems:'center', gap:5, whiteSpace:'nowrap', background:'none', border:'none', position:'relative' },
  badge: { background:'#FFD700', color:'#222', borderRadius:'50%', width:18, height:18, fontSize:11, display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, position:'absolute', top:2, right:2 },
  dropdown: { position:'absolute', top:'100%', right:0, background:'#fff', boxShadow:'0 4px 20px rgba(0,0,0,.15)', minWidth:200, zIndex:300, borderRadius:'0 0 4px 4px' },
  ddItem: { padding:'11px 16px', cursor:'pointer', fontSize:13, borderBottom:'1px solid #f5f5f5', display:'block', color:'#212121', textDecoration:'none' },
  suggWrap: { position:'absolute', top:'100%', left:0, right:0, background:'#fff', boxShadow:'0 4px 12px rgba(0,0,0,.15)', zIndex:400, borderRadius:'0 0 4px 4px', maxHeight:300, overflowY:'auto' },
  suggItem: { padding:'10px 14px', cursor:'pointer', fontSize:13, display:'flex', alignItems:'center', gap:10, borderBottom:'1px solid #f9f9f9' },
  notifPanel: { position:'fixed', top:56, right:16, width:340, background:'#fff', boxShadow:'0 4px 20px rgba(0,0,0,.15)', zIndex:250, maxHeight:420, overflowY:'auto', borderRadius:'0 0 4px 4px' },
  notifItem: (read) => ({ padding:'12px 16px', borderBottom:'1px solid #f5f5f5', cursor:'pointer', background: read ? '#fff' : '#f0f4ff', display:'flex', gap:10 }),
  bottomBar: { position:'fixed', bottom:0, left:0, right:0, background:'#fff', borderTop:'1px solid #e0e0e0', display:'flex', zIndex:150, boxShadow:'0 -2px 8px rgba(0,0,0,.08)' },
  bottomBtn: { flex:1, padding:'10px 4px', display:'flex', flexDirection:'column', alignItems:'center', gap:2, fontSize:11, fontWeight:500, background:'none', border:'none', cursor:'pointer', color:'#666' },
};

export default function Navbar() {
  const navigate      = useNavigate();
  const [params]      = useSearchParams();
  const { user, logout } = useAuth();
  const { cartCount }    = useCart();
  const { wishlist }     = useWishlist();
  const { notifications, unreadCount, markRead } = useNotifications();

  const [q,          setQ]          = useState(params.get('q') || '');
  const [suggestions,setSugg]       = useState([]);
  const [showAcc,    setShowAcc]    = useState(false);
  const [showNotif,  setShowNotif]  = useState(false);
  const accRef   = useRef();
  const notifRef = useRef();

  // Autocomplete
  useEffect(() => {
    if (q.length < 2) { setSugg([]); return; }
    const t = setTimeout(() => {
      productAPI.suggest(q)
        .then(r => setSugg(r.data.suggestions || []))
        .catch(() => setSugg([]));
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = e => {
      if (accRef.current   && !accRef.current.contains(e.target))   setShowAcc(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotif(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const search = () => { if (q.trim()) { setSugg([]); navigate(`/search?q=${encodeURIComponent(q)}`); } };
  const wishCount = wishlist?.products?.length || 0;

  return (
    <>
      <nav style={S.nav}>
        {/* Logo */}
        <Link to="/" style={S.logo}>
          Flipkart<span style={S.logoSub}>Explore <b>Plus</b> ✦</span>
        </Link>

        {/* Search */}
        <div style={S.searchWrap}>
          <input
            style={S.searchInput}
            value={q}
            placeholder="Search for products, brands and more"
            onChange={e => setQ(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && search()}
          />
          <button style={S.searchBtn} onClick={search}>🔍 Search</button>
          {suggestions.length > 0 && (
            <div style={S.suggWrap}>
              {suggestions.map(s => (
                <div key={s._id} style={S.suggItem}
                  onClick={() => { navigate(`/product/${s._id}`); setQ(''); setSugg([]); }}>
                  <span style={{fontSize:20}}>{s.emoji || '📦'}</span>
                  <div>
                    <div style={{fontSize:13,fontWeight:500}}>{s.name}</div>
                    <div style={{fontSize:11,color:'#878787'}}>{s.brand}</div>
                  </div>
                  <span style={{marginLeft:'auto',fontWeight:700,fontSize:13}}>
                    ₹{s.price?.toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div style={{display:'flex',alignItems:'center',gap:8,marginLeft:'auto'}}>
          {/* Account */}
          <div ref={accRef} style={{position:'relative'}}>
            <button style={S.navBtn} onClick={() => { setShowAcc(v=>!v); setShowNotif(false); }}>
              👤 {user ? user.name.split(' ')[0] : 'Login'} ▾
            </button>
            {showAcc && (
              <div style={S.dropdown}>
                {user ? (
                  <>
                    <div style={{padding:'12px 16px',borderBottom:'1px solid #eee'}}>
                      <div style={{fontSize:13,fontWeight:700}}>{user.name}</div>
                      <div style={{fontSize:11,color:'#878787'}}>{user.email}</div>
                    </div>
                    <Link to="/account"  style={S.ddItem} onClick={()=>setShowAcc(false)}>My Profile</Link>
                    <Link to="/orders"   style={S.ddItem} onClick={()=>setShowAcc(false)}>My Orders</Link>
                    <Link to="/wishlist" style={S.ddItem} onClick={()=>setShowAcc(false)}>Wishlist</Link>
                    {user.role === 'admin' && <Link to="/admin" style={S.ddItem} onClick={()=>setShowAcc(false)}>Admin Panel</Link>}
                    <div style={{...S.ddItem,color:'#c62828'}} onClick={()=>{logout();setShowAcc(false);navigate('/');}}>Logout</div>
                  </>
                ) : (
                  <div style={{padding:16}}>
                    <div style={{fontSize:13,color:'#878787',marginBottom:10}}>New Customer?</div>
                    <button onClick={()=>{navigate('/login');setShowAcc(false);}}
                      style={{width:'100%',padding:'9px',background:'#2874f0',color:'#fff',border:'none',borderRadius:3,cursor:'pointer',fontSize:13,fontWeight:600}}>
                      Login / Sign Up
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Notifications */}
          {user && (
            <div ref={notifRef} style={{position:'relative'}}>
              <button style={S.navBtn} onClick={()=>{setShowNotif(v=>!v);setShowAcc(false);}}>
                🔔
                {unreadCount > 0 && <div style={S.badge}>{unreadCount}</div>}
              </button>
              {showNotif && (
                <div style={S.notifPanel}>
                  <div style={{padding:'12px 16px',borderBottom:'1px solid #eee',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                    <span style={{fontWeight:700,fontSize:14}}>Notifications</span>
                    {unreadCount>0 && <span style={{color:'#2874f0',fontSize:12,cursor:'pointer'}} onClick={()=>markRead('all')}>Mark all read</span>}
                  </div>
                  {notifications.length === 0
                    ? <div style={{padding:24,textAlign:'center',color:'#878787',fontSize:13}}>No notifications</div>
                    : notifications.map(n => (
                      <div key={n._id} style={S.notifItem(n.read)} onClick={()=>markRead(n._id)}>
                        <span style={{fontSize:22,flexShrink:0}}>{n.emoji}</span>
                        <div style={{flex:1}}>
                          <div style={{fontSize:13,fontWeight:n.read?400:600,lineHeight:1.4}}>{n.body}</div>
                          <div style={{fontSize:11,color:'#878787',marginTop:3}}>{new Date(n.createdAt).toLocaleDateString('en-IN')}</div>
                        </div>
                        {!n.read && <div style={{width:8,height:8,borderRadius:'50%',background:'#2874f0',flexShrink:0,marginTop:4}}/>}
                      </div>
                    ))
                  }
                </div>
              )}
            </div>
          )}

          {/* Wishlist */}
          <button style={S.navBtn} onClick={()=>navigate('/wishlist')}>
            ♡ Wishlist {wishCount > 0 && <div style={S.badge}>{wishCount}</div>}
          </button>

          {/* Cart */}
          <button style={S.navBtn} onClick={()=>navigate('/cart')}>
            🛒 Cart {cartCount > 0 && <div style={S.badge}>{cartCount}</div>}
          </button>
        </div>
      </nav>

      {/* Mobile Bottom Tab Bar */}
      <div style={S.bottomBar}>
        {[
          { icon:'🏠', label:'Home',    path:'/'         },
          { icon:'🔍', label:'Search',  path:'/search'   },
          { icon:'❤️', label:`Wish${wishCount?` (${wishCount})`:''}`, path:'/wishlist' },
          { icon:'🛒', label:`Cart${cartCount?` (${cartCount})`:''}`, path:'/cart'     },
          { icon:'👤', label:'Account', path: user ? '/account' : '/login' },
        ].map(b => (
          <button key={b.label} style={S.bottomBtn} onClick={()=>navigate(b.path)}>
            <span style={{fontSize:20}}>{b.icon}</span>
            <span>{b.label}</span>
          </button>
        ))}
      </div>
    </>
  );
}
