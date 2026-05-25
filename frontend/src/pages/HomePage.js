// src/pages/HomePage.js
import React, { useState, useEffect } from 'react';
import { useNavigate }  from 'react-router-dom';
import { productAPI, categoryAPI } from '../api/services';
import { ProductCard, SkeletonCard, Footer, fmt } from '../components/index';

const BANNERS = [
  { bg:'linear-gradient(135deg,#1a237e,#3949ab)', title:'Big Billion Days', sub:'Up to 80% off on Electronics', emoji:'📱' },
  { bg:'linear-gradient(135deg,#b71c1c,#e53935)', title:'Fashion Fiesta',   sub:'Upto 70% off on Top Brands',  emoji:'👗' },
  { bg:'linear-gradient(135deg,#1b5e20,#388e3c)', title:'Home Makeover',    sub:'Starting at just ₹99',         emoji:'🏠' },
  { bg:'linear-gradient(135deg,#e65100,#ff8f00)', title:'Appliance Bonanza',sub:'Extra 10% Bank Discount',      emoji:'🔌' },
];
const BRANDS = ['Samsung','Apple','Nike','Sony','LG','Dell','Adidas','LEGO','Philips','Dyson','Bose','Milton'];

export default function HomePage() {
  const navigate   = useNavigate();
  const [slide, setSlide]           = useState(0);
  const [timer, setTimer]           = useState({ h:5, m:30, s:0 });
  const [categories, setCategories] = useState([]);
  const [featured,   setFeatured]   = useState([]);
  const [electronics,setElectronics]= useState([]);
  const [fashion,    setFashion]    = useState([]);
  const [homeAppl,   setHomeAppl]   = useState([]);
  const [loading,    setLoading]    = useState(true);

  // Auto-slide
  useEffect(() => {
    const t = setInterval(() => setSlide(s => (s+1) % BANNERS.length), 3500);
    return () => clearInterval(t);
  }, []);

  // Deal countdown
  useEffect(() => {
    const t = setInterval(() => setTimer(tm => {
      let { h, m, s } = tm;
      s--; if(s<0){s=59;m--;} if(m<0){m=59;h--;} if(h<0){h=23;m=59;s=59;}
      return { h, m, s };
    }), 1000);
    return () => clearInterval(t);
  }, []);

  // Fetch data
  useEffect(() => {
    const load = async () => {
      try {
        const [catRes, featRes, elecRes, fashRes, haRes] = await Promise.all([
          categoryAPI.getAll(),
          productAPI.getAll({ featured:'true', limit:8 }),
          productAPI.getAll({ q:'', limit:8, sort:'popular' }),
          productAPI.getAll({ limit:6, sort:'newest' }),
          productAPI.getAll({ limit:8 }),
        ]);
        setCategories(catRes.data.categories || []);
        setFeatured(featRes.data.products   || []);
        setElectronics(elecRes.data.products || []);
        setFashion(fashRes.data.products    || []);
        setHomeAppl(haRes.data.products     || []);
      } catch(e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const pad = n => String(n).padStart(2,'0');

  return (
    <div>
      {/* ── Category Bar ── */}
      <div style={{background:'#fff',display:'flex',overflowX:'auto',borderBottom:'1px solid #e0e0e0',scrollbarWidth:'none'}}>
        {categories.map(c => (
          <div key={c._id} onClick={() => navigate(`/category/${c.slug}`)}
            style={{padding:'12px 18px',fontSize:13,fontWeight:500,cursor:'pointer',whiteSpace:'nowrap',display:'flex',flexDirection:'column',alignItems:'center',gap:4,minWidth:80,borderBottom:'2px solid transparent',transition:'all .2s'}}
            onMouseEnter={e=>{e.currentTarget.style.color='#2874f0';e.currentTarget.style.borderBottomColor='#2874f0';}}
            onMouseLeave={e=>{e.currentTarget.style.color='';e.currentTarget.style.borderBottomColor='transparent';}}>
            <span style={{fontSize:22}}>{c.emoji}</span>
            <span>{c.name}</span>
          </div>
        ))}
      </div>

      {/* ── Hero Carousel ── */}
      <div style={{position:'relative',overflow:'hidden',marginBottom:10}}>
        {BANNERS.map((b,i) => (
          <div key={i} style={{display:i===slide?'flex':'none',background:b.bg,padding:'50px 60px',minHeight:220,alignItems:'center',gap:40}}>
            <div style={{fontSize:80}}>{b.emoji}</div>
            <div>
              <div style={{fontSize:32,fontWeight:700,color:'#fff',marginBottom:8}}>{b.title}</div>
              <div style={{fontSize:17,color:'rgba(255,255,255,.85)',marginBottom:16}}>{b.sub}</div>
              <button onClick={()=>navigate('/search')}
                style={{padding:'10px 28px',background:'#fff',color:'#222',border:'none',borderRadius:3,fontWeight:700,fontSize:14,cursor:'pointer'}}>
                Shop Now
              </button>
            </div>
          </div>
        ))}
        {/* dots */}
        <div style={{position:'absolute',bottom:10,left:'50%',transform:'translateX(-50%)',display:'flex',gap:6}}>
          {BANNERS.map((_,i)=>(
            <div key={i} onClick={()=>setSlide(i)}
              style={{width:8,height:8,borderRadius:'50%',background:i===slide?'#fff':'rgba(255,255,255,.5)',cursor:'pointer'}}/>
          ))}
        </div>
        <button onClick={()=>setSlide(s=>(s-1+BANNERS.length)%BANNERS.length)}
          style={{position:'absolute',top:'50%',left:0,transform:'translateY(-50%)',background:'rgba(0,0,0,.35)',color:'#fff',border:'none',padding:'14px 8px',fontSize:20,cursor:'pointer'}}>‹</button>
        <button onClick={()=>setSlide(s=>(s+1)%BANNERS.length)}
          style={{position:'absolute',top:'50%',right:0,transform:'translateY(-50%)',background:'rgba(0,0,0,.35)',color:'#fff',border:'none',padding:'14px 8px',fontSize:20,cursor:'pointer'}}>›</button>
      </div>

      {/* ── Deal of the Day ── */}
      <Section title="Deal of the Day" extra={
        <div style={{display:'flex',alignItems:'center',gap:8}}>
          <span style={{fontSize:12,color:'#878787'}}>Ends in</span>
          {[pad(timer.h),pad(timer.m),pad(timer.s)].map((v,i)=>(
            <React.Fragment key={i}>
              {i>0&&<span style={{fontWeight:700,color:'#333'}}>:</span>}
              <div style={{background:'#333',color:'#fff',padding:'5px 10px',borderRadius:4,fontSize:16,fontWeight:700,minWidth:36,textAlign:'center'}}>{v}</div>
            </React.Fragment>
          ))}
        </div>
      }>
        <ProductRow products={featured} loading={loading} />
      </Section>

      {/* ── Top Offers ── */}
      <Section title="🔥 Top Offers" sub="Best deals handpicked for you">
        <ProductRow products={electronics} loading={loading} />
      </Section>

      {/* ── Fashion ── */}
      <Section title="👗 Fashion Picks" style={{background:'linear-gradient(135deg,#fce4ec,#f8bbd0)'}}>
        <ProductRow products={fashion} loading={loading} />
      </Section>

      {/* ── Flash Sale ── */}
      <div style={{background:'linear-gradient(135deg,#1a237e,#283593)',padding:20,margin:'10px 0'}}>
        <div style={{maxWidth:1280,margin:'0 auto'}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
            <div style={{fontSize:20,fontWeight:700,color:'#fff'}}>⚡ Flash Sale</div>
            <div style={{color:'#FFD700',fontSize:13,fontWeight:500}}>Limited Time Only!</div>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))',gap:12}}>
            {(loading ? Array(4).fill(null) : homeAppl.slice(0,4)).map((p,i)=>(
              loading
                ? <div key={i} style={{background:'rgba(255,255,255,.1)',padding:14,borderRadius:6,height:180}}/>
                : <div key={p._id} onClick={()=>navigate(`/product/${p._id}`)}
                    style={{background:'#fff',padding:14,borderRadius:6,textAlign:'center',cursor:'pointer',transition:'transform .2s'}}
                    onMouseEnter={e=>e.currentTarget.style.transform='translateY(-3px)'}
                    onMouseLeave={e=>e.currentTarget.style.transform=''}>
                    <div style={{fontSize:40,marginBottom:6}}>{p.emoji||'📦'}</div>
                    <div style={{fontSize:12,fontWeight:500,display:'-webkit-box',WebkitLineClamp:2,WebkitBoxOrient:'vertical',overflow:'hidden',marginBottom:6}}>{p.name}</div>
                    <div style={{color:'#ff6161',fontWeight:700,fontSize:15}}>{fmt(p.price)}</div>
                    <div style={{fontSize:11,color:'#388e3c',fontWeight:600}}>
                      {p.mrp>p.price?Math.round((p.mrp-p.price)/p.mrp*100)+'% off':''}
                    </div>
                    <div style={{background:'#eee',borderRadius:10,height:5,overflow:'hidden',marginTop:6}}>
                      <div style={{height:'100%',background:'#ff6161',width:(30+i*15)+'%'}}/>
                    </div>
                    <div style={{fontSize:10,color:'#878787',marginTop:3}}>Few left!</div>
                  </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Brand Strip ── */}
      <Section title="Top Brands">
        <div style={{display:'flex',gap:14,overflowX:'auto',padding:'4px 0',scrollbarWidth:'none'}}>
          {BRANDS.map(b=>(
            <div key={b} onClick={()=>navigate(`/search?q=${b}`)}
              style={{minWidth:90,height:56,background:'#f1f3f6',borderRadius:8,display:'flex',alignItems:'center',justifyContent:'center',fontSize:12,fontWeight:700,cursor:'pointer',border:'1px solid #e0e0e0',flexShrink:0,transition:'all .2s'}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor='#2874f0';e.currentTarget.style.color='#2874f0';}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor='#e0e0e0';e.currentTarget.style.color='';}}>{b}</div>
          ))}
        </div>
      </Section>

      {/* ── Flipkart Plus ── */}
      <Section>
        <div style={{background:'linear-gradient(135deg,#1a237e,#283593)',color:'#fff',padding:24,borderRadius:8,display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:20}}>
          <div>
            <div style={{fontSize:22,fontWeight:700,marginBottom:6}}>✦ Flipkart Plus</div>
            <div style={{fontSize:14,opacity:.85,marginBottom:14}}>Your loyalty rewards program. Earn coins on every purchase!</div>
            <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
              {['Free Delivery','Early Access','Members-Only Deals','Exclusive Coins'].map(f=>(
                <span key={f} style={{background:'rgba(255,255,255,.15)',padding:'5px 12px',borderRadius:20,fontSize:12}}>✓ {f}</span>
              ))}
            </div>
          </div>
          <div style={{textAlign:'center'}}>
            <div style={{fontSize:40,fontWeight:900,color:'#FFD700'}}>250</div>
            <div style={{fontSize:12,opacity:.8,marginBottom:8}}>Your Plus Coins</div>
            <button style={{padding:'8px 20px',background:'#FFD700',color:'#222',border:'none',borderRadius:3,fontWeight:700,fontSize:13,cursor:'pointer'}}>
              Redeem Now
            </button>
          </div>
        </div>
      </Section>

      <Footer />
    </div>
  );
}

// ── Section wrapper ───────────────────────────────────────────────────────────
function Section({ title, sub, extra, children, style={} }) {
  return (
    <div style={{background:'#fff',margin:'10px 0',padding:16,...style}}>
      {(title||extra) && (
        <div style={{display:'flex',alignItems:'center',gap:16,marginBottom:14,flexWrap:'wrap'}}>
          <div>
            {title && <div style={{fontSize:18,fontWeight:700,color:'#212121'}}>{title}</div>}
            {sub   && <div style={{fontSize:13,color:'#878787',marginTop:2}}>{sub}</div>}
          </div>
          {extra && <div style={{marginLeft:'auto'}}>{extra}</div>}
        </div>
      )}
      {children}
    </div>
  );
}

// ── Horizontal product row ────────────────────────────────────────────────────
function ProductRow({ products, loading }) {
  if (loading) return (
    <div style={{display:'flex',gap:0,overflowX:'auto'}}>
      {Array(6).fill(null).map((_,i)=>(
        <div key={i} style={{minWidth:180,maxWidth:180,padding:12,borderRight:'1px solid #e0e0e0'}}>
          <SkeletonCard/>
        </div>
      ))}
    </div>
  );
  return (
    <div style={{display:'flex',overflowX:'auto',scrollbarWidth:'none'}}>
      {products.map(p=>(
        <div key={p._id} style={{minWidth:180,maxWidth:180,borderRight:'1px solid #e0e0e0',flexShrink:0}}>
          <ProductCard product={p}/>
        </div>
      ))}
    </div>
  );
}
