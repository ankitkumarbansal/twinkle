// src/pages/CheckoutPage.js
import React, { useState } from 'react';
import { useNavigate }   from 'react-router-dom';
import { useCart }       from '../context/AppContext';
import { useAuth }       from '../context/AppContext';
import { useToast }      from '../context/AppContext';
import { useAddresses }  from '../hooks/index';
import { orderAPI }      from '../api/services';
import { Spinner, fmt }  from '../components/index';

const STEPS = ['Address','Order Summary','Payment','Confirmation'];

export default function CheckoutPage() {
  const navigate     = useNavigate();
  const { cart, cartTotal, clearCart } = useCart();
  const { user }     = useAuth();
  const { show }     = useToast();
  const { addresses, loading: addrLoading, add: addAddress } = useAddresses();

  const [step,      setStep]     = useState(1);
  const [selAddr,   setSelAddr]  = useState(0);
  const [showForm,  setShowForm] = useState(false);
  const [newAddr,   setNewAddr]  = useState({ label:'Home',fullName:'',phone:'',line1:'',city:'',state:'',pincode:'' });
  const [payMethod, setPayMethod]= useState('cod');
  const [cardNum,   setCardNum]  = useState('');
  const [upi,       setUpi]      = useState('');
  const [placing,   setPlacing]  = useState(false);
  const [orderId,   setOrderId]  = useState('');

  const delivery = cartTotal > 499 ? 0 : 40;
  const final    = cartTotal + delivery;

  const placeOrder = async () => {
    setPlacing(true);
    try {
      const items = cart.items.map(i => ({
        product: i.product._id, qty: i.qty, price: i.price || i.product.price, variant: i.variant,
      }));
      const addr = addresses[selAddr];
      const r = await orderAPI.create({
        items,
        shippingAddress: { fullName:addr.fullName, phone:addr.phone, line1:addr.line1, line2:addr.line2, city:addr.city, state:addr.state, pincode:addr.pincode },
        paymentMethod,
      });
      setOrderId(r.data.order._id);
      clearCart();
      setStep(4);
    } catch(e) {
      show(e.response?.data?.message||'Failed to place order','error');
    } finally { setPlacing(false); }
  };

  const saveAddr = async () => {
    const addr = await addAddress(newAddr);
    setSelAddr(addr.length-1);
    setShowForm(false);
    setNewAddr({ label:'Home',fullName:'',phone:'',line1:'',city:'',state:'',pincode:'' });
    show('Address saved!','success','📍');
  };

  if (addrLoading) return <Spinner/>;

  return (
    <div style={{maxWidth:800,margin:'0 auto',padding:'14px 14px 80px'}}>
      {/* Step bar */}
      <div style={{display:'flex',background:'#2874f0',marginBottom:14}}>
        {STEPS.map((s,i)=>(
          <div key={s} style={{flex:1,padding:'13px 10px',color:step===i+1?'#fff':step>i+1?'rgba(255,255,255,.85)':'rgba(255,255,255,.5)',fontSize:13,fontWeight:600,display:'flex',alignItems:'center',gap:6,background:step===i+1?'rgba(255,255,255,.1)':'transparent'}}>
            <div style={{width:22,height:22,borderRadius:'50%',background:step>i+1?'#388e3c':step===i+1?'#FFD700':'rgba(255,255,255,.25)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:12,color:step===i+1?'#222':'#fff',fontWeight:700,flexShrink:0}}>
              {step>i+1?'✓':i+1}
            </div>
            <span style={{whiteSpace:'nowrap'}}>{s}</span>
          </div>
        ))}
      </div>

      {/* Step 1 — Address */}
      {step===1 && (
        <div style={{background:'#fff',padding:16}}>
          <div style={{fontSize:16,fontWeight:600,marginBottom:14}}>Select Delivery Address</div>
          {addresses.map((a,i)=>(
            <div key={i} onClick={()=>setSelAddr(i)}
              style={{border:`1px solid ${i===selAddr?'#2874f0':'#e0e0e0'}`,borderRadius:4,padding:14,marginBottom:10,cursor:'pointer',background:i===selAddr?'#f0f4ff':'#fff'}}>
              <div style={{display:'flex',gap:10}}>
                <input type="radio" readOnly checked={i===selAddr} style={{marginTop:4}}/>
                <div style={{flex:1}}>
                  <div style={{display:'flex',gap:10,alignItems:'center',marginBottom:4,flexWrap:'wrap'}}>
                    <b style={{fontSize:14}}>{a.fullName}</b>
                    <span style={{fontSize:11,background:a.label==='Home'?'#e8f5e9':'#e3f2fd',color:a.label==='Home'?'#2e7d32':'#1565c0',padding:'1px 8px',borderRadius:10}}>{a.label}</span>
                  </div>
                  <div style={{fontSize:13,color:'#555'}}>{a.line1}{a.line2?', '+a.line2:''}, {a.city}, {a.state} - {a.pincode}</div>
                  <div style={{fontSize:13,color:'#878787',marginTop:2}}>📱 {a.phone}</div>
                </div>
              </div>
              {i===selAddr&&!showForm&&(
                <button onClick={()=>setStep(2)}
                  style={{marginTop:12,padding:'10px 24px',background:'#ff6161',color:'#fff',border:'none',borderRadius:3,cursor:'pointer',fontWeight:600,fontSize:14}}>
                  Deliver Here
                </button>
              )}
            </div>
          ))}

          {!showForm?(
            <button onClick={()=>setShowForm(true)}
              style={{width:'100%',padding:12,border:'2px dashed #2874f0',background:'#f0f4ff',color:'#2874f0',borderRadius:3,cursor:'pointer',fontWeight:600,fontSize:14,marginTop:4}}>
              + Add New Address
            </button>
          ):(
            <div style={{border:'1px solid #e0e0e0',borderRadius:4,padding:16,marginTop:8}}>
              <div style={{fontSize:14,fontWeight:600,marginBottom:12}}>Add New Address</div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
                {[['fullName','Full Name'],['phone','Phone'],['line1','Address Line 1'],['city','City'],['state','State'],['pincode','Pincode (6 digits)']].map(([k,l])=>(
                  <div key={k} style={{gridColumn:k==='line1'?'1/3':'auto'}}>
                    <label style={{fontSize:12,color:'#878787',display:'block',marginBottom:3}}>{l}</label>
                    <input value={newAddr[k]} onChange={e=>setNewAddr(a=>({...a,[k]:e.target.value}))}
                      style={{width:'100%',padding:'9px 11px',border:'1px solid #e0e0e0',borderRadius:3,fontSize:13}}/>
                  </div>
                ))}
              </div>
              <div style={{display:'flex',gap:12,marginTop:12}}>
                {['Home','Work','Other'].map(t=>(
                  <label key={t} style={{display:'flex',alignItems:'center',gap:6,fontSize:13,cursor:'pointer'}}>
                    <input type="radio" checked={newAddr.label===t} onChange={()=>setNewAddr(a=>({...a,label:t}))}/> {t}
                  </label>
                ))}
              </div>
              <div style={{display:'flex',gap:10,marginTop:14}}>
                <button onClick={saveAddr} style={{padding:'10px 20px',background:'#2874f0',color:'#fff',border:'none',borderRadius:3,cursor:'pointer',fontWeight:600}}>Save Address</button>
                <button onClick={()=>setShowForm(false)} style={{padding:'10px 20px',border:'1px solid #e0e0e0',background:'#fff',borderRadius:3,cursor:'pointer'}}>Cancel</button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Step 2 — Summary */}
      {step===2 && (
        <div style={{background:'#fff',padding:16}}>
          <div style={{fontSize:16,fontWeight:600,marginBottom:14}}>Order Summary</div>
          {cart.items.map(item=>{
            const p = item.product||{};
            return (
              <div key={item._id} style={{display:'flex',gap:12,padding:'12px 0',borderBottom:'1px solid #f5f5f5',alignItems:'center'}}>
                <div style={{fontSize:36,flexShrink:0}}>{p.emoji||'📦'}</div>
                <div style={{flex:1}}>
                  <div style={{fontSize:13,fontWeight:500}}>{p.name}</div>
                  <div style={{fontSize:12,color:'#878787'}}>Qty: {item.qty}</div>
                </div>
                <div style={{fontWeight:700}}>{fmt((item.price||p.price)*item.qty)}</div>
              </div>
            );
          })}
          <div style={{marginTop:12,padding:'12px 0',display:'flex',justifyContent:'space-between',fontSize:15,fontWeight:700,borderTop:'2px solid #e0e0e0'}}>
            <span>Total (incl. delivery)</span><span>{fmt(final)}</span>
          </div>
          <div style={{display:'flex',gap:10,marginTop:14}}>
            <button onClick={()=>setStep(1)} style={{padding:'11px 20px',border:'1px solid #e0e0e0',background:'#fff',borderRadius:3,cursor:'pointer',fontSize:14}}>‹ Back</button>
            <button onClick={()=>setStep(3)} style={{flex:1,padding:'11px',background:'#ff6161',color:'#fff',border:'none',borderRadius:3,cursor:'pointer',fontWeight:700,fontSize:14}}>Continue to Payment</button>
          </div>
        </div>
      )}

      {/* Step 3 — Payment */}
      {step===3 && (
        <div style={{background:'#fff',padding:16}}>
          <div style={{fontSize:16,fontWeight:600,marginBottom:14}}>Payment Method</div>
          {[
            {id:'cod',       icon:'💵', label:'Cash on Delivery',  sub:'Pay when delivered'},
            {id:'upi',       icon:'📱', label:'UPI',               sub:'Google Pay, PhonePe, Paytm'},
            {id:'card',      icon:'💳', label:'Credit/Debit Card', sub:'Visa, Mastercard, RuPay'},
            {id:'netbanking',icon:'🏦', label:'Net Banking',        sub:'All major banks'},
            {id:'wallet',    icon:'👛', label:'Wallets',            sub:'Paytm, PhonePe, Amazon Pay'},
          ].map(m=>(
            <div key={m.id} onClick={()=>setPayMethod(m.id)}
              style={{border:`1px solid ${payMethod===m.id?'#2874f0':'#e0e0e0'}`,borderRadius:4,padding:14,marginBottom:10,cursor:'pointer',display:'flex',alignItems:'center',gap:12,background:payMethod===m.id?'#f0f4ff':'#fff'}}>
              <div style={{width:18,height:18,borderRadius:'50%',border:`2px solid ${payMethod===m.id?'#2874f0':'#ccc'}`,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                {payMethod===m.id&&<div style={{width:10,height:10,borderRadius:'50%',background:'#2874f0'}}/>}
              </div>
              <span style={{fontSize:18}}>{m.icon}</span>
              <div>
                <div style={{fontSize:14,fontWeight:500}}>{m.label}</div>
                <div style={{fontSize:12,color:'#878787'}}>{m.sub}</div>
              </div>
            </div>
          ))}

          {payMethod==='card'&&(
            <div style={{background:'#f5f7ff',padding:14,borderRadius:4,marginBottom:10}}>
              <input value={cardNum} onChange={e=>setCardNum(e.target.value.replace(/\D/g,'').slice(0,16).replace(/(.{4})/g,'$1 ').trim())}
                placeholder="Card Number" style={{width:'100%',padding:'10px 12px',border:'1px solid #e0e0e0',borderRadius:3,fontSize:14,marginBottom:10}}/>
              <div style={{display:'flex',gap:10}}>
                <input placeholder="MM/YY" style={{flex:1,padding:'10px 12px',border:'1px solid #e0e0e0',borderRadius:3,fontSize:14}}/>
                <input placeholder="CVV" style={{flex:1,padding:'10px 12px',border:'1px solid #e0e0e0',borderRadius:3,fontSize:14}}/>
              </div>
              <input placeholder="Name on Card" style={{width:'100%',padding:'10px 12px',border:'1px solid #e0e0e0',borderRadius:3,fontSize:14,marginTop:10}}/>
            </div>
          )}
          {payMethod==='upi'&&(
            <input value={upi} onChange={e=>setUpi(e.target.value)}
              placeholder="Enter UPI ID (e.g. name@upi)"
              style={{width:'100%',padding:'10px 12px',border:'1px solid #e0e0e0',borderRadius:3,fontSize:14,marginBottom:10}}/>
          )}

          <div style={{background:'#f5f5f5',padding:12,borderRadius:4,display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:4,flexWrap:'wrap',gap:10}}>
            <span style={{fontWeight:600,fontSize:15}}>Total: {fmt(final)}</span>
            <div style={{display:'flex',gap:10}}>
              <button onClick={()=>setStep(2)} style={{padding:'11px 20px',border:'1px solid #e0e0e0',background:'#fff',borderRadius:3,cursor:'pointer'}}>‹ Back</button>
              <button onClick={placeOrder} disabled={placing}
                style={{padding:'11px 32px',background:placing?'#ccc':'#ff6161',color:'#fff',border:'none',borderRadius:3,fontWeight:700,fontSize:15,cursor:placing?'default':'pointer'}}>
                {placing?'Placing...':'Pay '+fmt(final)}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 4 — Success */}
      {step===4 && (
        <div style={{background:'#fff',padding:'60px 20px',textAlign:'center'}}>
          <div style={{fontSize:80,marginBottom:16,animation:'bounce .5s ease'}}>🎉</div>
          <h1 style={{color:'#388e3c',fontSize:28,marginBottom:8}}>Order Placed Successfully!</h1>
          <p style={{color:'#878787',marginBottom:24,fontSize:15}}>Your order has been confirmed and is being processed.</p>
          <div style={{background:'#f0f4ff',padding:24,borderRadius:8,maxWidth:380,margin:'0 auto 24px'}}>
            <div style={{fontSize:12,color:'#878787',marginBottom:4}}>Order ID</div>
            <div style={{fontSize:16,fontWeight:700,color:'#2874f0',marginBottom:12,wordBreak:'break-all'}}>{orderId}</div>
            <div style={{fontSize:12,color:'#878787',marginBottom:4}}>Estimated Delivery</div>
            <div style={{fontSize:15,fontWeight:600}}>{new Date(Date.now()+4*86400000).toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</div>
          </div>
          <div style={{display:'flex',gap:12,justifyContent:'center',flexWrap:'wrap'}}>
            <button onClick={()=>navigate('/orders')}
              style={{padding:'12px 24px',border:'1px solid #2874f0',background:'#fff',color:'#2874f0',borderRadius:3,cursor:'pointer',fontWeight:600,fontSize:14}}>
              View My Orders
            </button>
            <button onClick={()=>navigate('/')}
              style={{padding:'12px 28px',background:'#FFD700',border:'none',borderRadius:3,fontWeight:700,fontSize:14,cursor:'pointer'}}>
              Continue Shopping
            </button>
          </div>
          <style>{`@keyframes bounce{0%,100%{transform:scale(1)}50%{transform:scale(1.2)}}`}</style>
        </div>
      )}
    </div>
  );
}
