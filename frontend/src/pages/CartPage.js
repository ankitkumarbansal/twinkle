// src/pages/CartPage.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart }  from '../context/AppContext';
import { useToast } from '../context/AppContext';
import { couponAPI } from '../api/services';
import { Spinner, fmt } from '../components/index';

export default function CartPage() {
  const navigate = useNavigate();
  const { cart, cartTotal, cartMRP, updateItem, removeItem, loading } = useCart();
  const { show } = useToast();

  const [coupon,   setCoupon]   = useState('');
  const [applied,  setApplied]  = useState(null);  // { code, discount }
  const [checking, setChecking] = useState(false);

  const applyCoupon = async () => {
    if (!coupon.trim()) return;
    setChecking(true);
    try {
      const r = await couponAPI.validate(coupon, cartTotal);
      setApplied({ code: r.data.coupon.code, discount: r.data.discount });
      show(`Coupon applied! Saved ${fmt(r.data.discount)}`,'success','🏷️');
    } catch(e) {
      show(e.response?.data?.message||'Invalid coupon','error','❌');
    } finally { setChecking(false); }
  };

  const couponDisc = applied?.discount || 0;
  const delivery   = cartTotal - couponDisc > 499 ? 0 : 40;
  const final      = cartTotal - couponDisc + delivery;
  const savings    = cartMRP - cartTotal + couponDisc;

  if (loading) return <Spinner/>;

  if (!cart.items?.length)
    return (
      <div style={{textAlign:'center',padding:'80px 20px',background:'#fff',margin:10}}>
        <div style={{fontSize:80}}>🛒</div>
        <h2 style={{margin:'16px 0 8px'}}>Your cart is empty!</h2>
        <p style={{color:'#878787',marginBottom:20}}>Add items to it now.</p>
        <button onClick={()=>navigate('/')} style={{padding:'12px 28px',background:'#FFD700',border:'none',borderRadius:3,fontWeight:700,fontSize:15,cursor:'pointer'}}>Shop Now</button>
      </div>
    );

  return (
    <div style={{maxWidth:1280,margin:'0 auto',padding:14}}>
      <div style={{display:'flex',gap:14,alignItems:'flex-start',flexWrap:'wrap'}}>
        {/* Cart items */}
        <div style={{flex:1,minWidth:300,background:'#fff'}}>
          <div style={{padding:'14px 16px',borderBottom:'1px solid #e0e0e0',fontSize:16,fontWeight:600}}>
            My Cart ({cart.items.reduce((a,c)=>a+c.qty,0)} items)
          </div>

          {cart.items.map((item) => {
            const p = item.product || {};
            return (
              <div key={item._id} style={{display:'flex',gap:14,padding:16,borderBottom:'1px solid #f5f5f5',alignItems:'flex-start'}}>
                <div onClick={()=>navigate(`/product/${p._id}`)}
                  style={{width:90,height:90,background:'linear-gradient(135deg,#f5f7ff,#e8eeff)',borderRadius:4,display:'flex',alignItems:'center',justifyContent:'center',fontSize:36,flexShrink:0,cursor:'pointer'}}>
                  {p.emoji||'📦'}
                </div>
                <div style={{flex:1,minWidth:0}}>
                  <div onClick={()=>navigate(`/product/${p._id}`)}
                    style={{fontSize:14,fontWeight:500,marginBottom:4,cursor:'pointer',display:'-webkit-box',WebkitLineClamp:2,WebkitBoxOrient:'vertical',overflow:'hidden'}}>
                    {p.name}
                  </div>
                  <div style={{fontSize:12,color:'#878787',marginBottom:6}}>Seller: {p.brand} Official</div>
                  <div style={{display:'flex',gap:10,alignItems:'center',flexWrap:'wrap'}}>
                    <span style={{fontSize:16,fontWeight:700}}>{fmt(item.price||p.price)}</span>
                    {p.mrp > (item.price||p.price) && <>
                      <span style={{fontSize:12,color:'#878787',textDecoration:'line-through'}}>{fmt(p.mrp)}</span>
                      <span style={{fontSize:12,color:'#388e3c',fontWeight:600}}>
                        {Math.round((p.mrp-(item.price||p.price))/p.mrp*100)}% off
                      </span>
                    </>}
                  </div>
                  <div style={{display:'flex',alignItems:'center',gap:8,marginTop:10,flexWrap:'wrap'}}>
                    <div style={{display:'flex',alignItems:'center',border:'1px solid #e0e0e0',borderRadius:20,overflow:'hidden'}}>
                      <button onClick={()=>updateItem(item._id, item.qty-1)}
                        style={{width:30,height:30,border:'none',background:'#fff',fontSize:18,cursor:'pointer',fontWeight:600}}>−</button>
                      <span style={{padding:'0 12px',fontSize:14,fontWeight:600}}>{item.qty}</span>
                      <button onClick={()=>updateItem(item._id, item.qty+1)}
                        style={{width:30,height:30,border:'none',background:'#fff',fontSize:18,cursor:'pointer',fontWeight:600}}>+</button>
                    </div>
                    <button onClick={()=>removeItem(item._id)}
                      style={{color:'#878787',background:'none',border:'none',cursor:'pointer',fontSize:13}}>Remove</button>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Coupon */}
          <div style={{padding:16,borderTop:'1px solid #f0f0f0'}}>
            <div style={{fontSize:14,fontWeight:600,marginBottom:10}}>🏷️ Apply Coupon</div>
            <div style={{display:'flex',gap:8}}>
              <input value={coupon} onChange={e=>setCoupon(e.target.value.toUpperCase())}
                placeholder="Enter coupon code"
                style={{flex:1,padding:'10px 12px',border:'1px solid #e0e0e0',borderRadius:3,fontSize:13}}/>
              <button onClick={applyCoupon} disabled={checking}
                style={{padding:'10px 20px',background:'#2874f0',color:'#fff',border:'none',borderRadius:3,cursor:'pointer',fontSize:13,fontWeight:600}}>
                {checking?'...':'Apply'}
              </button>
            </div>
            {applied && <div style={{color:'#388e3c',fontSize:12,marginTop:6}}>✓ Coupon {applied.code} applied! Saved {fmt(applied.discount)}</div>}
          </div>

          <div style={{padding:'12px 16px',background:'#e8f5e9',textAlign:'right',fontSize:14,color:'#388e3c',fontWeight:600}}>
            🎉 You will save {fmt(savings)} on this order
          </div>

          <div style={{padding:16,textAlign:'right'}}>
            <button onClick={()=>navigate('/checkout')}
              style={{padding:'14px 48px',background:'#ff6161',color:'#fff',border:'none',borderRadius:3,fontSize:16,fontWeight:700,cursor:'pointer'}}>
              Place Order
            </button>
          </div>
        </div>

        {/* Price summary */}
        <div style={{width:300,minWidth:260,background:'#fff',padding:20,position:'sticky',top:70}}>
          <div style={{fontSize:13,fontWeight:600,color:'#878787',paddingBottom:12,borderBottom:'1px solid #e0e0e0',textTransform:'uppercase',letterSpacing:.5}}>
            Price Details
          </div>
          {[
            ['Price ('+(cart.items.reduce((a,c)=>a+c.qty,0))+' items)', fmt(cartMRP), ''],
            ['Discount', '− '+fmt(cartMRP-cartTotal), '#388e3c'],
            ...(couponDisc?[['Coupon Discount','− '+fmt(couponDisc),'#388e3c']]:[]),
            ['Delivery Charges', delivery===0?'FREE':fmt(delivery), delivery===0?'#388e3c':''],
          ].map(([label,val,color])=>(
            <div key={label} style={{display:'flex',justifyContent:'space-between',fontSize:14,padding:'9px 0',borderBottom:'1px solid #f5f5f5'}}>
              <span>{label}</span><span style={{color:color||'inherit'}}>{val}</span>
            </div>
          ))}
          <div style={{display:'flex',justifyContent:'space-between',fontSize:16,fontWeight:700,padding:'12px 0'}}>
            <span>Total Amount</span><span>{fmt(final)}</span>
          </div>
          <div style={{color:'#388e3c',fontSize:13,fontWeight:600,marginBottom:14}}>
            You will save {fmt(savings)} on this order
          </div>
          <button onClick={()=>navigate('/checkout')}
            style={{width:'100%',padding:13,background:'#ff6161',color:'#fff',border:'none',borderRadius:3,fontSize:15,fontWeight:700,cursor:'pointer'}}>
            Place Order
          </button>
        </div>
      </div>
    </div>
  );
}
