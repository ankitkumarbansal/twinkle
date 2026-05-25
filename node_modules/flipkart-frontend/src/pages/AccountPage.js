// src/pages/AccountPage.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth }     from '../context/AppContext';
import { useToast }    from '../context/AppContext';
import { useAddresses }from '../hooks/index';
import { couponAPI }   from '../api/services';
import { Spinner, fmt }from '../components/index';

export default function AccountPage() {
  const navigate = useNavigate();
  const { user, updateProfile, logout } = useAuth();
  const { show } = useToast();
  const { addresses, add, remove } = useAddresses();
  const [tab,     setTab]    = useState('profile');
  const [profile, setProfile]= useState({ name:user?.name||'', email:user?.email||'', phone:user?.phone||'', gender:user?.gender||'', dob:user?.dob?.slice(0,10)||'' });
  const [saving,  setSaving] = useState(false);
  const [coupons, setCoupons]= useState([]);
  const [coupsLoaded, setCoupsLoaded] = useState(false);

  const saveProfile = async () => {
    setSaving(true);
    try { await updateProfile(profile); show('Profile updated!','success','✅'); }
    catch(e) { show(e.response?.data?.message||'Failed to update','error'); }
    finally { setSaving(false); }
  };

  const loadCoupons = async () => {
    if (coupsLoaded) return;
    const r = await couponAPI.getActive();
    setCoupons(r.data.coupons||[]);
    setCoupsLoaded(true);
  };

  const TABS = [
    {id:'profile',icon:'👤',label:'My Profile'},
    {id:'orders', icon:'📦',label:'My Orders'},
    {id:'addresses',icon:'📍',label:'Addresses'},
    {id:'payments',icon:'💳',label:'Payments'},
    {id:'coupons',icon:'🏷️',label:'Coupons', onSelect:loadCoupons},
    {id:'notifications',icon:'🔔',label:'Notifications'},
  ];

  return (
    <div style={{display:'flex',minHeight:'calc(100vh - 116px)',flexWrap:'wrap'}}>
      {/* Sidebar */}
      <aside style={{width:260,background:'#fff',flexShrink:0}}>
        <div style={{padding:'20px 16px',background:'#2874f0',color:'#fff'}}>
          <div style={{fontSize:36,marginBottom:8}}>👤</div>
          <div style={{fontWeight:700,fontSize:15}}>{user?.name}</div>
          <div style={{fontSize:12,opacity:.8}}>{user?.email}</div>
        </div>
        {TABS.map(t=>(
          <div key={t.id} onClick={()=>{setTab(t.id);t.onSelect?.();}}
            style={{padding:'13px 20px',display:'flex',alignItems:'center',gap:10,fontSize:14,cursor:'pointer',borderBottom:'1px solid #f5f5f5',background:tab===t.id?'#f0f4ff':'#fff',color:tab===t.id?'#2874f0':'#212121',fontWeight:tab===t.id?600:400}}>
            {t.icon} {t.label}
          </div>
        ))}
        <div onClick={()=>{logout();navigate('/');}}
          style={{padding:'13px 20px',display:'flex',alignItems:'center',gap:10,fontSize:14,cursor:'pointer',color:'#c62828',borderTop:'1px solid #f0f0f0'}}>
          🚪 Logout
        </div>
      </aside>

      {/* Content */}
      <div style={{flex:1,padding:20,background:'#f1f3f6',minWidth:0}}>
        {/* Profile */}
        {tab==='profile' && (
          <div style={{background:'#fff',padding:20,borderRadius:4,maxWidth:520}}>
            <div style={{fontSize:18,fontWeight:700,marginBottom:20}}>Personal Information</div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14}}>
              {[['name','Full Name','text'],['email','Email','email'],['phone','Mobile','tel'],['gender','Gender','text'],['dob','Date of Birth','date']].map(([k,l,type])=>(
                <div key={k} style={{gridColumn:k==='email'?'1/3':'auto'}}>
                  <label style={{display:'block',fontSize:12,color:'#878787',marginBottom:4}}>{l}</label>
                  <input value={profile[k]} onChange={e=>setProfile(p=>({...p,[k]:e.target.value}))} type={type}
                    style={{width:'100%',padding:'10px 12px',border:'1px solid #e0e0e0',borderRadius:3,fontSize:14}}/>
                </div>
              ))}
            </div>
            <button onClick={saveProfile} disabled={saving}
              style={{marginTop:16,padding:'11px 28px',background:'#2874f0',color:'#fff',border:'none',borderRadius:3,cursor:'pointer',fontWeight:600,fontSize:14}}>
              {saving?'Saving...':'Save Changes'}
            </button>
          </div>
        )}

        {/* Orders */}
        {tab==='orders' && (
          <div>
            <div style={{fontSize:18,fontWeight:700,marginBottom:14}}>My Orders</div>
            <button onClick={()=>navigate('/orders')}
              style={{padding:'11px 24px',background:'#2874f0',color:'#fff',border:'none',borderRadius:3,cursor:'pointer',fontWeight:600}}>
              View All Orders
            </button>
          </div>
        )}

        {/* Addresses */}
        {tab==='addresses' && (
          <div style={{maxWidth:520}}>
            <div style={{fontSize:18,fontWeight:700,marginBottom:14}}>Saved Addresses</div>
            {addresses.map((a,i)=>(
              <div key={i} style={{background:'#fff',border:'1px solid #e0e0e0',borderRadius:4,padding:14,marginBottom:10}}>
                <div style={{display:'flex',gap:8,alignItems:'center',marginBottom:6}}>
                  <b>{a.fullName}</b>
                  <span style={{fontSize:11,background:a.label==='Home'?'#e8f5e9':'#e3f2fd',color:a.label==='Home'?'#2e7d32':'#1565c0',padding:'1px 8px',borderRadius:10}}>{a.label}</span>
                  {a.isDefault&&<span style={{fontSize:11,color:'#878787'}}>Default</span>}
                </div>
                <div style={{fontSize:13,color:'#555'}}>{a.line1}, {a.city}, {a.state} − {a.pincode}</div>
                <div style={{fontSize:13,color:'#878787',marginTop:2}}>{a.phone}</div>
                <div style={{display:'flex',gap:8,marginTop:10}}>
                  <button style={{padding:'6px 14px',border:'1px solid #2874f0',color:'#2874f0',background:'#fff',borderRadius:3,cursor:'pointer',fontSize:12}}>Edit</button>
                  <button onClick={()=>remove(a._id)} style={{padding:'6px 14px',border:'1px solid #e0e0e0',background:'#fff',borderRadius:3,cursor:'pointer',fontSize:12,color:'#c62828'}}>Remove</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Payments */}
        {tab==='payments' && (
          <div style={{maxWidth:520}}>
            <div style={{fontSize:18,fontWeight:700,marginBottom:14}}>Saved Payment Methods</div>
            {[{icon:'💳',label:'HDFC Credit Card',sub:'•••• •••• •••• 4832'},{icon:'📱',label:'UPI',sub:'rahul@upi'},{icon:'👛',label:'Paytm Wallet',sub:'₹250 balance'}].map((m,i)=>(
              <div key={i} style={{background:'#fff',border:'1px solid #e0e0e0',borderRadius:4,padding:14,marginBottom:10,display:'flex',alignItems:'center',gap:14}}>
                <div style={{fontSize:28}}>{m.icon}</div>
                <div style={{flex:1}}>
                  <div style={{fontSize:14,fontWeight:500}}>{m.label}</div>
                  <div style={{fontSize:12,color:'#878787'}}>{m.sub}</div>
                </div>
                <button style={{padding:'6px 14px',border:'1px solid #e0e0e0',background:'#fff',borderRadius:3,cursor:'pointer',fontSize:12,color:'#c62828'}}>Remove</button>
              </div>
            ))}
          </div>
        )}

        {/* Coupons */}
        {tab==='coupons' && (
          <div style={{maxWidth:520}}>
            <div style={{fontSize:18,fontWeight:700,marginBottom:14}}>Available Coupons</div>
            {coupons.map(c=>(
              <div key={c._id} style={{border:'2px dashed #2874f0',borderRadius:6,padding:14,background:'#f0f4ff',display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10,flexWrap:'wrap',gap:10}}>
                <div>
                  <div style={{fontWeight:700,fontSize:16,color:'#2874f0'}}>{c.code}</div>
                  <div style={{fontSize:13,marginTop:2}}>{c.description}</div>
                  <div style={{fontSize:11,color:'#878787',marginTop:2}}>Min order: {fmt(c.minOrderValue)} · Valid till {new Date(c.validTill).toLocaleDateString('en-IN')}</div>
                </div>
                <button onClick={()=>{try{navigator.clipboard.writeText(c.code);}catch(e){}show('Copied: '+c.code,'success','📋');}}
                  style={{padding:'7px 16px',background:'#2874f0',color:'#fff',border:'none',borderRadius:3,cursor:'pointer',fontSize:12,fontWeight:600}}>
                  Copy Code
                </button>
              </div>
            ))}
            {coupsLoaded && coupons.length===0 && <p style={{color:'#878787'}}>No active coupons available.</p>}
          </div>
        )}

        {/* Notifications */}
        {tab==='notifications' && (
          <div style={{maxWidth:520}}>
            <div style={{fontSize:18,fontWeight:700,marginBottom:14}}>Notifications</div>
            <p style={{color:'#878787',fontSize:13}}>Your notifications appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
}


// ─────────────────────────────────────────────────────────────────────────────
//  src/pages/OrdersPage.js
// ─────────────────────────────────────────────────────────────────────────────
export function OrdersPage() {
  const navigate = useNavigate();
  const { orders, loading } = require('../hooks/index').useOrders();

  const STATUS_LABELS = {
    pending:'Pending',confirmed:'Confirmed',processing:'Processing',
    shipped:'Shipped',out_for_delivery:'Out for Delivery',delivered:'Delivered',
    cancelled:'Cancelled',returned:'Returned',
  };
  const STATUS_COLOR = {
    delivered:'#388e3c', cancelled:'#c62828', returned:'#e65100',
    shipped:'#1565c0', out_for_delivery:'#1565c0',
  };
  const TIMELINE = ['pending','confirmed','shipped','out_for_delivery','delivered'];

  if (loading) return <Spinner/>;

  return (
    <div style={{maxWidth:900,margin:'0 auto',padding:'14px 14px 80px'}}>
      <div style={{fontSize:18,fontWeight:700,marginBottom:14}}>My Orders</div>
      {orders.length===0 ? (
        <div style={{textAlign:'center',padding:'80px 20px',background:'#fff',borderRadius:4}}>
          <div style={{fontSize:64}}>📦</div>
          <h2 style={{margin:'16px 0 8px'}}>No orders yet</h2>
          <button onClick={()=>navigate('/')} style={{padding:'12px 28px',background:'#FFD700',border:'none',borderRadius:3,fontWeight:700,cursor:'pointer'}}>Start Shopping</button>
        </div>
      ) : orders.map(o=>(
        <div key={o._id} style={{background:'#fff',border:'1px solid #e0e0e0',borderRadius:4,padding:16,marginBottom:12}}>
          <div style={{display:'flex',justifyContent:'space-between',marginBottom:8,flexWrap:'wrap',gap:8}}>
            <div style={{fontSize:12,color:'#878787'}}>
              Order ID: <b style={{color:'#212121',fontSize:13}}>{o._id}</b>
            </div>
            <div style={{fontSize:12,color:'#878787'}}>{new Date(o.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</div>
          </div>
          {o.items?.slice(0,2).map((item,i)=>(
            <div key={i} style={{display:'flex',gap:12,alignItems:'center',margin:'8px 0'}}>
              <div style={{fontSize:28}}>{item.image?'':'📦'}</div>
              <div style={{flex:1,fontSize:13}}>{item.name}</div>
              <div style={{fontWeight:700,fontSize:13}}>{fmt(item.price*item.qty)}</div>
            </div>
          ))}

          {/* Timeline */}
          <div style={{display:'flex',alignItems:'center',margin:'14px 0',overflowX:'auto'}}>
            {TIMELINE.map((s,i)=>{
              const stepIdx = TIMELINE.indexOf(o.status);
              const done  = i < stepIdx;
              const active= i === stepIdx;
              return (
                <React.Fragment key={s}>
                  {i>0 && <div style={{flex:1,height:2,background:done||active?'#388e3c':'#e0e0e0',minWidth:20}}/>}
                  <div style={{display:'flex',flexDirection:'column',alignItems:'center',minWidth:60}}>
                    <div style={{width:12,height:12,borderRadius:'50%',background:done?'#388e3c':active?'#2874f0':'#e0e0e0',border:`2px solid ${done?'#388e3c':active?'#2874f0':'#e0e0e0'}`}}/>
                    <div style={{fontSize:9,color:done||active?'#212121':'#878787',marginTop:4,textAlign:'center',maxWidth:60,lineHeight:1.3}}>
                      {STATUS_LABELS[s]}
                    </div>
                  </div>
                </React.Fragment>
              );
            })}
          </div>

          <div style={{display:'flex',gap:8,marginTop:8,flexWrap:'wrap',alignItems:'center'}}>
            <span style={{fontSize:12,fontWeight:600,color:STATUS_COLOR[o.status]||'#212121'}}>
              {STATUS_LABELS[o.status]}
            </span>
            <span style={{fontSize:12,color:'#878787'}}>· Total: {fmt(o.pricing?.total||0)}</span>
            <div style={{marginLeft:'auto',display:'flex',gap:8}}>
              <button onClick={()=>navigate(`/orders/${o._id}`)}
                style={{padding:'6px 14px',border:'1px solid #2874f0',color:'#2874f0',background:'#fff',borderRadius:3,cursor:'pointer',fontSize:12}}>
                View Details
              </button>
              {['pending','confirmed','processing'].includes(o.status) && (
                <button style={{padding:'6px 14px',border:'1px solid #e0e0e0',background:'#fff',borderRadius:3,cursor:'pointer',fontSize:12}}>
                  Cancel
                </button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}


// ─────────────────────────────────────────────────────────────────────────────
//  src/pages/WishlistPage.js
// ─────────────────────────────────────────────────────────────────────────────
export function WishlistPage() {
  const navigate = useNavigate();
  const { wishlist, toggle } = require('../context/AppContext').useWishlist();
  const { addToCart }        = require('../context/AppContext').useCart();

  const items = wishlist?.products || [];

  return (
    <div style={{maxWidth:1280,margin:'0 auto',padding:'14px 14px 80px'}}>
      <div style={{fontSize:18,fontWeight:700,marginBottom:14}}>My Wishlist ({items.length})</div>
      {items.length===0 ? (
        <div style={{textAlign:'center',padding:'80px 20px',background:'#fff',borderRadius:4}}>
          <div style={{fontSize:64}}>♡</div>
          <h2 style={{margin:'16px 0 8px'}}>Your wishlist is empty</h2>
          <p style={{color:'#878787',marginBottom:20}}>Save items that you like.</p>
          <button onClick={()=>navigate('/')} style={{padding:'12px 28px',background:'#FFD700',border:'none',borderRadius:3,fontWeight:700,cursor:'pointer'}}>
            Continue Shopping
          </button>
        </div>
      ) : (
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))',gap:14}}>
          {items.map(p=>(
            <div key={p._id} style={{background:'#fff',border:'1px solid #e0e0e0',borderRadius:4,padding:14}}>
              <div onClick={()=>navigate(`/product/${p._id}`)}
                style={{width:'100%',height:160,background:'linear-gradient(135deg,#f5f7ff,#e8eeff)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:56,cursor:'pointer',marginBottom:10,borderRadius:4}}>
                {p.emoji||'📦'}
              </div>
              <div onClick={()=>navigate(`/product/${p._id}`)} style={{fontSize:13,fontWeight:500,marginBottom:6,cursor:'pointer',display:'-webkit-box',WebkitLineClamp:2,WebkitBoxOrient:'vertical',overflow:'hidden'}}>
                {p.name}
              </div>
              <div style={{fontSize:15,fontWeight:700,marginBottom:4}}>
                {fmt(p.price)} {p.mrp>p.price&&<span style={{fontSize:11,color:'#388e3c',fontWeight:600}}>{Math.round((p.mrp-p.price)/p.mrp*100)}% off</span>}
              </div>
              <div style={{display:'flex',gap:8,marginTop:10}}>
                <button onClick={()=>addToCart(p._id)} style={{flex:1,padding:'9px',background:'#FFD700',border:'none',borderRadius:3,fontWeight:600,fontSize:12,cursor:'pointer'}}>Add to Cart</button>
                <button onClick={()=>toggle(p._id)} style={{padding:'9px 12px',border:'1px solid #e0e0e0',background:'#fff',borderRadius:3,cursor:'pointer',fontSize:16}}>🗑</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


// ─────────────────────────────────────────────────────────────────────────────
//  src/pages/LoginPage.js
// ─────────────────────────────────────────────────────────────────────────────
export function LoginPage() {
  const navigate = useNavigate();
  const { login } = require('../context/AppContext').useAuth();
  const { show }  = require('../context/AppContext').useToast();

  const [email,   setEmail]   = useState('');
  const [password,setPassword]= useState('');
  const [loading, setLoading] = useState(false);
  const [errors,  setErrors]  = useState({});

  const validate = () => {
    const e = {};
    if (!email)                       e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Invalid email';
    if (!password)                    e.password = 'Password is required';
    else if (password.length < 6)     e.password = 'Min 6 characters';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const submit = async e => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const user = await login(email, password);
      show(`Welcome back, ${user.name.split(' ')[0]}!`,'success','👋');
      navigate('/');
    } catch(err) {
      show(err.response?.data?.message||'Login failed','error');
    } finally { setLoading(false); }
  };

  return (
    <div style={{minHeight:'80vh',display:'flex',alignItems:'center',justifyContent:'center',background:'#f1f3f6'}}>
      <div style={{background:'#fff',borderRadius:6,overflow:'hidden',display:'flex',width:680,maxWidth:'95vw',boxShadow:'0 4px 24px rgba(0,0,0,.1)'}}>
        {/* Left */}
        <div style={{background:'#2874f0',color:'#fff',padding:'40px 30px',flex:1,display:'flex',flexDirection:'column',justifyContent:'space-between'}}>
          <div>
            <div style={{fontSize:24,fontWeight:700,marginBottom:8}}>Login</div>
            <div style={{fontSize:13,opacity:.8}}>Get access to your Orders, Wishlist and Recommendations</div>
          </div>
          <div style={{opacity:.7,fontSize:13}}>
            ✓ 100% Secure Payments<br/>✓ Easy Returns<br/>✓ Superfast Delivery
          </div>
        </div>
        {/* Right */}
        <div style={{padding:30,width:300}}>
          <form onSubmit={submit}>
            <div style={{marginBottom:14}}>
              <input value={email} onChange={e=>setEmail(e.target.value)} type="email" placeholder="Email Address"
                style={{width:'100%',padding:12,border:'none',borderBottom:'1px solid #e0e0e0',fontSize:14,outline:'none'}}/>
              {errors.email&&<div style={{color:'red',fontSize:12,marginTop:3}}>{errors.email}</div>}
            </div>
            <div style={{marginBottom:14}}>
              <input value={password} onChange={e=>setPassword(e.target.value)} type="password" placeholder="Password"
                style={{width:'100%',padding:12,border:'none',borderBottom:'1px solid #e0e0e0',fontSize:14,outline:'none'}}/>
              {errors.password&&<div style={{color:'red',fontSize:12,marginTop:3}}>{errors.password}</div>}
            </div>
            <div style={{fontSize:12,color:'#2874f0',cursor:'pointer',marginBottom:16,textAlign:'right'}} onClick={()=>navigate('/forgot-password')}>
              Forgot Password?
            </div>
            <button type="submit" disabled={loading}
              style={{width:'100%',padding:13,background:loading?'#ccc':'#ff6161',color:'#fff',border:'none',borderRadius:3,fontWeight:700,fontSize:15,cursor:loading?'default':'pointer'}}>
              {loading?'Logging in...':'Login'}
            </button>
            <div style={{textAlign:'center',margin:'16px 0',fontSize:12,color:'#878787'}}>— or —</div>
            {['🌐 Continue with Google','📘 Continue with Facebook'].map(s=>(
              <button type="button" key={s} style={{width:'100%',padding:10,border:'1px solid #e0e0e0',borderRadius:3,background:'#fff',fontSize:13,cursor:'pointer',marginBottom:8,display:'flex',alignItems:'center',justifyContent:'center',gap:8}}>
                {s}
              </button>
            ))}
            <div style={{textAlign:'center',marginTop:14,fontSize:13}}>
              New user? <span style={{color:'#2874f0',cursor:'pointer',fontWeight:600}} onClick={()=>navigate('/register')}>Create account</span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}


// ─────────────────────────────────────────────────────────────────────────────
//  src/pages/RegisterPage.js
// ─────────────────────────────────────────────────────────────────────────────
export function RegisterPage() {
  const navigate = useNavigate();
  const { register } = require('../context/AppContext').useAuth();
  const { show }     = require('../context/AppContext').useToast();
  const [form, setForm]   = useState({ name:'', email:'', phone:'', password:'', confirm:'' });
  const [errors,setErrors]= useState({});
  const [loading,setLoading]=useState(false);

  const validate = () => {
    const e = {};
    if (!form.name)                       e.name    = 'Name required';
    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Valid email required';
    if (!form.phone || form.phone.length!==10) e.phone = '10-digit phone required';
    if (!form.password || form.password.length<6) e.password = 'Min 6 characters';
    if (form.password !== form.confirm)   e.confirm = 'Passwords do not match';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const submit = async ev => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const user = await register(form.name, form.email, form.phone, form.password);
      show(`Welcome, ${user.name.split(' ')[0]}! 🎉`,'success','🎉');
      navigate('/');
    } catch(err) { show(err.response?.data?.message||'Registration failed','error'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{minHeight:'80vh',display:'flex',alignItems:'center',justifyContent:'center',background:'#f1f3f6',padding:20}}>
      <div style={{background:'#fff',borderRadius:6,overflow:'hidden',display:'flex',width:680,maxWidth:'100%',boxShadow:'0 4px 24px rgba(0,0,0,.1)'}}>
        <div style={{background:'#2874f0',color:'#fff',padding:'40px 30px',flex:1,display:'flex',flexDirection:'column',justifyContent:'space-between'}}>
          <div>
            <div style={{fontSize:24,fontWeight:700,marginBottom:8}}>Looks like you're new here!</div>
            <div style={{fontSize:13,opacity:.8}}>Sign up with your email or mobile number</div>
          </div>
          <div style={{opacity:.7,fontSize:13}}>✓ Track orders ✓ Save addresses ✓ Earn Plus coins</div>
        </div>
        <div style={{padding:30,width:320}}>
          <form onSubmit={submit}>
            {[['name','Full Name','text'],['email','Email Address','email'],['phone','Mobile Number','tel'],['password','Password','password'],['confirm','Confirm Password','password']].map(([k,l,type])=>(
              <div key={k} style={{marginBottom:14}}>
                <input value={form[k]} onChange={e=>setForm(f=>({...f,[k]:e.target.value}))} type={type} placeholder={l}
                  style={{width:'100%',padding:12,border:'none',borderBottom:'1px solid #e0e0e0',fontSize:14,outline:'none'}}/>
                {errors[k]&&<div style={{color:'red',fontSize:12,marginTop:3}}>{errors[k]}</div>}
              </div>
            ))}
            <button type="submit" disabled={loading}
              style={{width:'100%',padding:13,background:loading?'#ccc':'#ff6161',color:'#fff',border:'none',borderRadius:3,fontWeight:700,fontSize:15,cursor:loading?'default':'pointer'}}>
              {loading?'Creating...':'Create Account'}
            </button>
            <div style={{textAlign:'center',marginTop:14,fontSize:13}}>
              Already have an account? <span style={{color:'#2874f0',cursor:'pointer',fontWeight:600}} onClick={()=>navigate('/login')}>Login</span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}


// ─────────────────────────────────────────────────────────────────────────────
//  src/pages/NotFoundPage.js
// ─────────────────────────────────────────────────────────────────────────────
export function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <div style={{textAlign:'center',padding:'100px 20px',background:'#fff',margin:10}}>
      <div style={{fontSize:80,marginBottom:16}}>🔍</div>
      <h1 style={{marginBottom:8}}>Page Not Found</h1>
      <p style={{color:'#878787',marginBottom:24}}>The page you're looking for doesn't exist.</p>
      <button onClick={()=>navigate('/')} style={{padding:'12px 28px',background:'#2874f0',color:'#fff',border:'none',borderRadius:3,fontWeight:700,cursor:'pointer',fontSize:14}}>
        Go to Home
      </button>
    </div>
  );
}


// ─────────────────────────────────────────────────────────────────────────────
//  src/pages/ForgotPasswordPage.js
// ─────────────────────────────────────────────────────────────────────────────
export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const { show } = require('../context/AppContext').useToast();
  const { authAPI } = require('../api/services');
  const [email,   setEmail]   = useState('');
  const [sent,    setSent]    = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      await authAPI.forgotPassword(email);
      setSent(true);
      show('Reset link sent!','success','📧');
    } catch(err) { show(err.response?.data?.message||'Failed','error'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{minHeight:'80vh',display:'flex',alignItems:'center',justifyContent:'center',background:'#f1f3f6'}}>
      <div style={{background:'#fff',padding:40,borderRadius:6,width:380,boxShadow:'0 4px 20px rgba(0,0,0,.1)'}}>
        <h2 style={{marginBottom:8}}>Forgot Password?</h2>
        <p style={{color:'#878787',fontSize:13,marginBottom:20}}>Enter your email and we'll send a reset link.</p>
        {sent ? (
          <div style={{textAlign:'center',padding:20}}>
            <div style={{fontSize:48,marginBottom:12}}>📧</div>
            <p style={{color:'#388e3c',fontWeight:600}}>Reset link sent to {email}</p>
            <button onClick={()=>navigate('/login')} style={{marginTop:16,padding:'10px 24px',background:'#2874f0',color:'#fff',border:'none',borderRadius:3,cursor:'pointer',fontWeight:600}}>Back to Login</button>
          </div>
        ) : (
          <form onSubmit={submit}>
            <input value={email} onChange={e=>setEmail(e.target.value)} type="email" placeholder="Email Address"
              style={{width:'100%',padding:'11px 12px',border:'1px solid #e0e0e0',borderRadius:3,fontSize:14,marginBottom:14}}/>
            <button type="submit" disabled={loading}
              style={{width:'100%',padding:13,background:'#ff6161',color:'#fff',border:'none',borderRadius:3,fontWeight:700,fontSize:15,cursor:'pointer'}}>
              {loading?'Sending...':'Send Reset Link'}
            </button>
            <div style={{textAlign:'center',marginTop:14,fontSize:13}}>
              <span style={{color:'#2874f0',cursor:'pointer'}} onClick={()=>navigate('/login')}>Back to Login</span>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
