// src/components/index.js  —  Shared UI components

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart }     from '../context/AppContext';
import { useWishlist } from '../context/AppContext';

// ── helpers ───────────────────────────────────────────────────────────────────
export const fmt  = n  => '₹' + Number(n).toLocaleString('en-IN');
export const disc = (mrp, p) => mrp > 0 ? Math.round((mrp - p) / mrp * 100) : 0;

// ── ProductCard ───────────────────────────────────────────────────────────────
export function ProductCard({ product: p, horizontal }) {
  const navigate  = useNavigate();
  const { addToCart } = useCart();
  const { toggle, isWished } = useWishlist();
  const wished = isWished(p._id);
  const d      = disc(p.mrp, p.price);

  if (horizontal) {
    return (
      <div onClick={()=>navigate(`/product/${p._id}`)} style={{
        display:'flex', gap:16, background:'#fff', padding:16, cursor:'pointer',
        border:'1px solid #e0e0e0', transition:'box-shadow .2s',
      }}
        onMouseEnter={e=>e.currentTarget.style.boxShadow='0 2px 16px rgba(0,0,0,.12)'}
        onMouseLeave={e=>e.currentTarget.style.boxShadow='none'}
      >
        <div style={{width:160,height:160,background:'linear-gradient(135deg,#f5f7ff,#e8eeff)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:56,flexShrink:0,borderRadius:4}}>
          {p.emoji || '📦'}
        </div>
        <div style={{flex:1}}>
          <div style={{fontSize:15,fontWeight:500,marginBottom:6,lineHeight:1.4}}>{p.name}</div>
          <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:8}}>
            <span style={{background:'#388e3c',color:'#fff',fontSize:11,padding:'2px 6px',borderRadius:3}}>⭐ {p.ratings?.average?.toFixed(1) || '4.0'}</span>
            <span style={{fontSize:11,color:'#878787'}}>({(p.ratings?.count || 0).toLocaleString()})</span>
            {p.assured && <span style={{background:'#2874f0',color:'#fff',fontSize:10,padding:'1px 5px',borderRadius:2,fontWeight:600}}>✓ Assured</span>}
          </div>
          <div style={{display:'flex',gap:10,alignItems:'center'}}>
            <span style={{fontSize:20,fontWeight:700}}>{fmt(p.price)}</span>
            {d > 0 && <><span style={{fontSize:12,color:'#878787',textDecoration:'line-through'}}>{fmt(p.mrp)}</span>
            <span style={{fontSize:12,color:'#388e3c',fontWeight:600}}>{d}% off</span></>}
          </div>
          {p.specs && <div style={{fontSize:12,color:'#878787',marginTop:6}}>
            {Object.entries(p.specs).slice(0,3).map(([k,v])=>`${k}: ${v}`).join('  ·  ')}
          </div>}
        </div>
        <div style={{display:'flex',flexDirection:'column',gap:8,justifyContent:'center',flexShrink:0}}>
          <button onClick={e=>{e.stopPropagation();addToCart(p._id);}}
            style={{padding:'10px 20px',background:'#FFD700',border:'none',borderRadius:3,fontWeight:600,fontSize:13,cursor:'pointer'}}>
            Add to Cart
          </button>
          <button onClick={e=>{e.stopPropagation();toggle(p._id);}}
            style={{padding:'10px 20px',border:'1px solid #2874f0',background:'#fff',color:'#2874f0',borderRadius:3,cursor:'pointer',fontWeight:600,fontSize:13}}>
            {wished?'❤ Wishlisted':'♡ Wishlist'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div onClick={()=>navigate(`/product/${p._id}`)} style={{
      padding:16, border:'1px solid #e0e0e0', background:'#fff',
      cursor:'pointer', position:'relative', transition:'box-shadow .2s',
    }}
      onMouseEnter={e=>e.currentTarget.style.boxShadow='0 4px 20px rgba(0,0,0,.14)'}
      onMouseLeave={e=>e.currentTarget.style.boxShadow='none'}
    >
      <button onClick={e=>{e.stopPropagation();toggle(p._id);}}
        style={{position:'absolute',top:10,right:10,background:'none',border:'none',fontSize:20,cursor:'pointer',zIndex:1}}>
        {wished?'❤️':'🤍'}
      </button>
      <div style={{width:'100%',height:180,background:'linear-gradient(135deg,#f5f7ff,#e8eeff)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:56,borderRadius:4}}>
        {p.emoji || '📦'}
      </div>
      <div style={{marginTop:8,fontSize:13,fontWeight:500,display:'-webkit-box',WebkitLineClamp:2,WebkitBoxOrient:'vertical',overflow:'hidden',lineHeight:1.4,minHeight:36}}>
        {p.name}
      </div>
      <div style={{display:'flex',alignItems:'center',gap:6,marginTop:5}}>
        <span style={{background:'#388e3c',color:'#fff',fontSize:11,padding:'1px 5px',borderRadius:3}}>⭐ {p.ratings?.average?.toFixed(1)||'4.0'}</span>
        <span style={{fontSize:11,color:'#878787'}}>({(p.ratings?.count||0).toLocaleString()})</span>
        {p.assured&&<span style={{background:'#2874f0',color:'#fff',fontSize:10,padding:'1px 4px',borderRadius:2,fontWeight:600}}>✓</span>}
      </div>
      <div style={{marginTop:6,display:'flex',alignItems:'center',gap:6,flexWrap:'wrap'}}>
        <span style={{fontSize:15,fontWeight:700}}>{fmt(p.price)}</span>
        {d>0&&<><span style={{fontSize:11,color:'#878787',textDecoration:'line-through'}}>{fmt(p.mrp)}</span>
        <span style={{fontSize:11,color:'#388e3c',fontWeight:600}}>{d}% off</span></>}
      </div>
      <button onClick={e=>{e.stopPropagation();addToCart(p._id);}}
        style={{marginTop:10,width:'100%',padding:'8px',background:'#FFD700',border:'none',borderRadius:3,fontWeight:600,fontSize:13,cursor:'pointer'}}>
        Add to Cart
      </button>
    </div>
  );
}

// ── SkeletonCard ──────────────────────────────────────────────────────────────
export function SkeletonCard() {
  return (
    <div style={{padding:16,border:'1px solid #e0e0e0',background:'#fff'}}>
      <div style={{width:'100%',height:180,background:'linear-gradient(90deg,#f0f0f0 25%,#e0e0e0 50%,#f0f0f0 75%)',backgroundSize:'200% 100%',animation:'shimmer 1.5s infinite',borderRadius:4}}/>
      {[100,80,60].map(w=>(
        <div key={w} style={{marginTop:10,height:14,width:`${w}%`,background:'linear-gradient(90deg,#f0f0f0 25%,#e0e0e0 50%,#f0f0f0 75%)',backgroundSize:'200% 100%',animation:'shimmer 1.5s infinite',borderRadius:4}}/>
      ))}
      <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
    </div>
  );
}

// ── Spinner ───────────────────────────────────────────────────────────────────
export function Spinner({ size = 40 }) {
  return (
    <div style={{display:'flex',justifyContent:'center',alignItems:'center',padding:40}}>
      <div style={{width:size,height:size,border:`4px solid #e0e0e0`,borderTop:`4px solid #2874f0`,borderRadius:'50%',animation:'spin .8s linear infinite'}}/>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
export default Spinner;

// ── RatingStars ───────────────────────────────────────────────────────────────
export function RatingStars({ rating, size = 14 }) {
  return (
    <span style={{color:'#FFD700',fontSize:size}}>
      {'★'.repeat(Math.floor(rating))}{'☆'.repeat(5-Math.floor(rating))}
    </span>
  );
}

// ── Footer ────────────────────────────────────────────────────────────────────
export function Footer() {
  return (
    <footer style={{background:'#172337',color:'#fff',padding:'30px 20px 80px',marginTop:20}}>
      <div style={{maxWidth:1280,margin:'0 auto',display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',gap:24,marginBottom:24}}>
        {[
          {h:'About',  ls:['About Us','Careers','Press','Flipkart Stories','Investors']},
          {h:'Help',   ls:['Payments','Shipping','FAQ','Returns','Report Infringement']},
          {h:'Policy', ls:['Return Policy','Terms of Use','Security','Privacy','Sitemap']},
          {h:'Social', ls:['📘 Facebook','🐦 Twitter','📷 Instagram','▶ YouTube']},
        ].map(col=>(
          <div key={col.h}>
            <h4 style={{fontSize:12,color:'#9e9e9e',marginBottom:10,textTransform:'uppercase',letterSpacing:.5}}>{col.h}</h4>
            {col.ls.map(l=><div key={l} style={{fontSize:13,color:'#b0bec5',marginBottom:6,cursor:'pointer'}}>{l}</div>)}
          </div>
        ))}
        <div>
          <h4 style={{fontSize:12,color:'#9e9e9e',marginBottom:10,textTransform:'uppercase',letterSpacing:.5}}>Download App</h4>
          {['📱 App Store','🤖 Google Play'].map(a=>(
            <div key={a} style={{background:'#37474f',padding:'8px 12px',borderRadius:4,fontSize:12,cursor:'pointer',marginBottom:8}}>{a}</div>
          ))}
        </div>
      </div>
      <div style={{borderTop:'1px solid #37474f',paddingTop:16,textAlign:'center',fontSize:12,color:'#607d8b',maxWidth:1280,margin:'0 auto'}}>
        © 2024 Flipkart Clone — Full-stack demo with React + Node.js/Express + MongoDB
      </div>
    </footer>
  );
}
