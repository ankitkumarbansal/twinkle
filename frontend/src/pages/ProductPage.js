// src/pages/ProductPage.js
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProduct } from '../hooks/index';
import { useCart }    from '../context/AppContext';
import { useWishlist }from '../context/AppContext';
import { useAuth }    from '../context/AppContext';
import { useToast }   from '../context/AppContext';
import { ProductCard, Spinner, fmt } from '../components/index';
import { reviewAPI }  from '../api/services';

const disc = (mrp,p) => mrp>0 ? Math.round((mrp-p)/mrp*100) : 0;

export default function ProductPage() {
  const { id }     = useParams();
  const navigate   = useNavigate();
  const { product, reviews, similar, loading, error } = useProduct(id);
  const { addToCart } = useCart();
  const { toggle, isWished } = useWishlist();
  const { user }   = useAuth();
  const { show }   = useToast();

  const [qty,       setQty]      = useState(1);
  const [tab,       setTab]      = useState('specs');
  const [pin,       setPin]      = useState('');
  const [delivery,  setDelivery] = useState('');
  const [selColor,  setSelColor] = useState('');
  const [thumbIdx,  setThumbIdx] = useState(0);

  // Review form
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [rForm, setRForm] = useState({ rating:5, title:'', body:'' });
  const [submitting, setSubmitting] = useState(false);

  if (loading) return <Spinner/>;
  if (error)   return <div style={{textAlign:'center',padding:60}}><h2>Product not found</h2></div>;
  if (!product) return null;

  const wished   = isWished(product._id);
  const d        = disc(product.mrp, product.price);
  const inStock  = product.stock > 0;
  const varColor = selColor || product.variants?.[0]?.attrs?.color || '';

  const checkPin = () => {
    if (pin.length !== 6) { setDelivery('Enter a valid 6-digit pincode'); return; }
    const date = new Date(Date.now() + 3*86400000).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});
    setDelivery(`Delivery by ${date} — FREE`);
  };

  const submitReview = async () => {
    if (!user) { show('Please login to submit a review','error'); return; }
    setSubmitting(true);
    try {
      await reviewAPI.create(product._id, rForm);
      show('Review submitted!','success','⭐');
      setShowReviewForm(false);
      setRForm({ rating:5, title:'', body:'' });
    } catch(e) {
      show(e.response?.data?.message || 'Failed to submit review','error');
    } finally { setSubmitting(false); }
  };

  return (
    <div style={{background:'#f1f3f6'}}>
      {/* Breadcrumb */}
      <div style={{padding:'12px 16px',fontSize:13,color:'#878787',background:'#fff',display:'flex',gap:6,flexWrap:'wrap'}}>
        <span onClick={()=>navigate('/')} style={{color:'#2874f0',cursor:'pointer'}}>Home</span> ›
        <span onClick={()=>navigate(`/search?cat=${product.category?._id}`)} style={{color:'#2874f0',cursor:'pointer'}}>{product.category?.name}</span> ›
        <span style={{color:'#212121'}}>{product.brand}</span> ›
        <span style={{overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',maxWidth:300}}>{product.name}</span>
      </div>

      {/* Main layout */}
      <div style={{display:'flex',gap:14,padding:14,flexWrap:'wrap',maxWidth:1280,margin:'0 auto'}}>
        {/* Gallery */}
        <div style={{width:340,minWidth:300,background:'#fff',padding:16,height:'fit-content',position:'sticky',top:56}}>
          <div style={{width:'100%',height:300,background:'linear-gradient(135deg,#f5f7ff,#e8eeff)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:120,borderRadius:4,border:'1px solid #e0e0e0'}}>
            {product.emoji || '📦'}
          </div>
          {/* Thumbnails */}
          <div style={{display:'flex',gap:8,marginTop:10}}>
            {[0,1,2,3].map(i=>(
              <div key={i} onClick={()=>setThumbIdx(i)}
                style={{width:56,height:56,background:'#f5f7ff',border:`2px solid ${i===thumbIdx?'#2874f0':'#e0e0e0'}`,borderRadius:3,display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,cursor:'pointer'}}>
                {product.emoji||'📦'}
              </div>
            ))}
          </div>
          {/* CTA buttons */}
          <div style={{display:'flex',gap:10,marginTop:20}}>
            <button onClick={()=>addToCart(product._id,qty)} disabled={!inStock}
              style={{flex:1,padding:14,background:inStock?'#FFD700':'#ccc',border:'none',borderRadius:3,fontWeight:700,fontSize:14,cursor:inStock?'pointer':'default'}}>
              🛒 Add to Cart
            </button>
            <button onClick={()=>{if(inStock){addToCart(product._id,qty);navigate('/checkout');}}} disabled={!inStock}
              style={{flex:1,padding:14,background:inStock?'#ff6161':'#ccc',color:'#fff',border:'none',borderRadius:3,fontWeight:700,fontSize:14,cursor:inStock?'pointer':'default'}}>
              ⚡ Buy Now
            </button>
          </div>
          <button onClick={()=>toggle(product._id)}
            style={{marginTop:10,width:'100%',padding:11,border:'1px solid #e0e0e0',background:'#fff',borderRadius:3,fontSize:14,cursor:'pointer',fontWeight:600,color:wished?'#e53935':'#212121'}}>
            {wished?'❤️ Wishlisted':'♡ Save to Wishlist'}
          </button>
        </div>

        {/* Info */}
        <div style={{flex:1,minWidth:280,background:'#fff',padding:16}}>
          <div style={{fontSize:13,color:'#878787'}}>{product.brand}</div>
          <h1 style={{fontSize:20,fontWeight:400,lineHeight:1.4,margin:'4px 0 10px'}}>{product.name}</h1>

          {/* Rating */}
          <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:12,flexWrap:'wrap'}}>
            <div style={{background:'#388e3c',color:'#fff',padding:'3px 8px',borderRadius:3,fontSize:13,display:'flex',alignItems:'center',gap:4}}>
              ⭐ {product.ratings?.average?.toFixed(1)||'4.0'} ★
            </div>
            <div style={{fontSize:13,color:'#878787'}}>{(product.ratings?.count||0).toLocaleString()} Ratings & Reviews</div>
            {product.assured&&<span style={{background:'#2874f0',color:'#fff',fontSize:11,padding:'2px 7px',borderRadius:2,fontWeight:600}}>✓ Flipkart Assured</span>}
          </div>

          {/* Bank offer */}
          <div style={{background:'#fffde7',padding:'10px 14px',borderRadius:4,marginBottom:12,fontSize:13}}>
            🏦 <b>Bank Offer:</b> 10% off on HDFC Bank Credit Card, up to ₹1500.{' '}
            <span style={{color:'#2874f0',cursor:'pointer'}}>3 more offers →</span>
          </div>

          {/* Price */}
          <div style={{marginBottom:14}}>
            <div style={{fontSize:28,fontWeight:700}}>{fmt(product.price * qty)}</div>
            <div style={{display:'flex',gap:12,alignItems:'center',marginTop:4,flexWrap:'wrap'}}>
              {d>0 && <>
                <span style={{fontSize:15,color:'#878787',textDecoration:'line-through'}}>{fmt(product.mrp * qty)}</span>
                <span style={{fontSize:15,color:'#388e3c',fontWeight:700}}>{d}% off</span>
              </>}
            </div>
          </div>

          {/* Color selector */}
          {product.variants?.length > 0 && (
            <div style={{marginBottom:14}}>
              <div style={{fontSize:13,fontWeight:600,marginBottom:8}}>Color: <span style={{fontWeight:400}}>{varColor}</span></div>
              <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
                {[...new Set(product.variants.map(v=>v.attrs?.color).filter(Boolean))].map(c=>(
                  <div key={c} onClick={()=>setSelColor(c)}
                    style={{padding:'6px 14px',border:`2px solid ${selColor===c?'#2874f0':'#e0e0e0'}`,borderRadius:3,fontSize:12,cursor:'pointer',background:selColor===c?'#f0f4ff':'#fff',transition:'all .2s'}}>
                    {c}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Qty + Stock */}
          <div style={{display:'flex',alignItems:'center',gap:20,marginBottom:14,flexWrap:'wrap'}}>
            <div style={{display:'flex',alignItems:'center',gap:10}}>
              <span style={{fontSize:13,fontWeight:600}}>Qty:</span>
              <div style={{display:'flex',alignItems:'center',gap:8}}>
                {['-',qty,'+'].map((v,i)=>(
                  i===1
                    ? <span key="qty" style={{fontSize:15,fontWeight:600,minWidth:28,textAlign:'center'}}>{v}</span>
                    : <button key={v} onClick={()=>setQty(q=>i===0?Math.max(1,q-1):Math.min(product.stock,q+1))}
                        style={{width:28,height:28,borderRadius:'50%',border:'1px solid #e0e0e0',background:'#fff',fontSize:18,display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',fontWeight:600}}>
                        {v}
                      </button>
                ))}
              </div>
            </div>
            <span style={{fontSize:13,fontWeight:600,color:product.stock>5?'#388e3c':product.stock>0?'#e65100':'#c62828'}}>
              {product.stock===0?'❌ Out of Stock':product.stock<=3?`⚠️ Only ${product.stock} left!`:'✓ In Stock'}
            </span>
          </div>

          {/* Delivery checker */}
          <div style={{marginBottom:14}}>
            <div style={{fontSize:13,fontWeight:600,marginBottom:6}}>📍 Delivery</div>
            <div style={{display:'flex',gap:8,alignItems:'center'}}>
              <input value={pin} onChange={e=>setPin(e.target.value.replace(/\D/,'').slice(0,6))}
                placeholder="Enter 6-digit pincode"
                style={{padding:'8px 12px',border:'1px solid #e0e0e0',borderRadius:3,fontSize:13,width:160}}/>
              <button onClick={checkPin} style={{color:'#2874f0',background:'none',border:'none',cursor:'pointer',fontSize:13,fontWeight:600}}>Check</button>
            </div>
            {delivery && <div style={{fontSize:12,color:delivery.includes('Delivery')?'#388e3c':'#c62828',marginTop:4}}>{delivery}</div>}
          </div>

          <div style={{fontSize:13,marginBottom:14}}>
            <b>Sold by:</b> <span style={{color:'#2874f0',cursor:'pointer'}}>{product.seller?.name||product.brand+' Official'}</span>
            {'  '}<span style={{background:'#e8f5e9',color:'#388e3c',fontSize:11,padding:'2px 7px',borderRadius:10,fontWeight:600}}>✓ Fulfilled by Flipkart</span>
          </div>

          {/* Tabs */}
          <div style={{borderBottom:'1px solid #e0e0e0',display:'flex',marginBottom:0}}>
            {['specs','description','reviews'].map(t=>(
              <button key={t} onClick={()=>setTab(t)}
                style={{padding:'10px 20px',fontSize:14,fontWeight:500,cursor:'pointer',border:'none',background:'none',borderBottom:`2px solid ${tab===t?'#2874f0':'transparent'}`,color:tab===t?'#2874f0':'#212121'}}>
                {t==='specs'?'Specifications':t==='description'?'Description':'Reviews'}
              </button>
            ))}
          </div>
          <div style={{border:'1px solid #e0e0e0',borderTop:'none',padding:16}}>
            {tab==='specs' && (
              <table style={{width:'100%',fontSize:13,borderCollapse:'collapse'}}>
                <tbody>
                  {Object.entries(product.specs||{}).map(([k,v])=>(
                    <tr key={k} style={{borderBottom:'1px solid #f5f5f5'}}>
                      <td style={{padding:'10px 12px',color:'#878787',width:'35%',background:'#fafafa'}}>{k}</td>
                      <td style={{padding:'10px 12px'}}>{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {tab==='description' && <p style={{lineHeight:1.8,color:'#555',fontSize:14}}>{product.description}</p>}
            {tab==='reviews' && (
              <div>
                {/* Summary */}
                <div style={{display:'flex',gap:24,marginBottom:20,alignItems:'flex-start',flexWrap:'wrap'}}>
                  <div style={{textAlign:'center',minWidth:80}}>
                    <div style={{fontSize:48,fontWeight:700,lineHeight:1}}>{product.ratings?.average?.toFixed(1)||'0'}</div>
                    <div style={{color:'#FFD700',fontSize:18,margin:'4px 0'}}>
                      {'★'.repeat(Math.floor(product.ratings?.average||0))}{'☆'.repeat(5-Math.floor(product.ratings?.average||0))}
                    </div>
                    <div style={{fontSize:12,color:'#878787'}}>{(product.ratings?.count||0).toLocaleString()} ratings</div>
                  </div>
                  <div style={{flex:1,minWidth:160}}>
                    {[5,4,3,2,1].map(s=>{
                      const cnt = product.ratings?.dist?.[s]||0;
                      const pct = product.ratings?.count ? cnt/product.ratings.count*100 : 0;
                      return (
                        <div key={s} style={{display:'flex',alignItems:'center',gap:8,marginBottom:6}}>
                          <span style={{fontSize:12,minWidth:20,textAlign:'right'}}>{s}★</span>
                          <div style={{flex:1,background:'#e0e0e0',borderRadius:10,height:6,overflow:'hidden'}}>
                            <div style={{width:pct+'%',height:'100%',background:s>=4?'#388e3c':s>=3?'#FFD700':'#ff6161',transition:'width .5s'}}/>
                          </div>
                          <span style={{fontSize:11,color:'#878787',minWidth:24}}>{cnt}</span>
                        </div>
                      );
                    })}
                  </div>
                  <button onClick={()=>setShowReviewForm(v=>!v)}
                    style={{padding:'10px 20px',border:'1px solid #2874f0',color:'#2874f0',background:'#fff',borderRadius:3,cursor:'pointer',fontWeight:600,fontSize:13,alignSelf:'flex-start'}}>
                    + Write Review
                  </button>
                </div>

                {/* Review form */}
                {showReviewForm && (
                  <div style={{background:'#f5f7ff',padding:16,borderRadius:4,marginBottom:16}}>
                    <div style={{fontSize:14,fontWeight:600,marginBottom:10}}>Your Review</div>
                    <div style={{display:'flex',gap:6,marginBottom:10}}>
                      {[1,2,3,4,5].map(s=>(
                        <span key={s} onClick={()=>setRForm(f=>({...f,rating:s}))}
                          style={{fontSize:28,cursor:'pointer',color:s<=rForm.rating?'#FFD700':'#ccc'}}>★</span>
                      ))}
                    </div>
                    <input value={rForm.title} onChange={e=>setRForm(f=>({...f,title:e.target.value}))}
                      placeholder="Review Title" style={{width:'100%',padding:'9px 12px',border:'1px solid #e0e0e0',borderRadius:3,fontSize:13,marginBottom:8}}/>
                    <textarea value={rForm.body} onChange={e=>setRForm(f=>({...f,body:e.target.value}))}
                      placeholder="Write your review..." rows={3}
                      style={{width:'100%',padding:'9px 12px',border:'1px solid #e0e0e0',borderRadius:3,fontSize:13,resize:'vertical',marginBottom:10}}/>
                    <div style={{display:'flex',gap:8}}>
                      <button onClick={submitReview} disabled={submitting||!rForm.title||!rForm.body}
                        style={{padding:'9px 20px',background:'#2874f0',color:'#fff',border:'none',borderRadius:3,cursor:'pointer',fontWeight:600,fontSize:13}}>
                        {submitting?'Submitting...':'Submit Review'}
                      </button>
                      <button onClick={()=>setShowReviewForm(false)}
                        style={{padding:'9px 20px',border:'1px solid #e0e0e0',background:'#fff',borderRadius:3,cursor:'pointer',fontSize:13}}>
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* Review list */}
                {reviews.length===0
                  ? <div style={{textAlign:'center',padding:32,color:'#878787'}}>No reviews yet. Be the first to review!</div>
                  : reviews.map(r=>(
                    <div key={r._id} style={{borderTop:'1px solid #f0f0f0',paddingTop:14,marginBottom:14}}>
                      <div style={{display:'flex',gap:8,alignItems:'center',marginBottom:6}}>
                        <span style={{background:'#388e3c',color:'#fff',fontSize:11,padding:'2px 6px',borderRadius:3}}>⭐ {r.rating}</span>
                        <b style={{fontSize:13}}>{r.title}</b>
                        {r.verified&&<span style={{fontSize:11,color:'#388e3c'}}>✓ Verified Purchase</span>}
                      </div>
                      <div style={{fontSize:13,color:'#555',lineHeight:1.6,marginBottom:6}}>{r.body}</div>
                      <div style={{fontSize:12,color:'#878787'}}>
                        {r.user?.name} · {new Date(r.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}
                        {'  '}<span style={{color:'#2874f0',cursor:'pointer'}}>👍 {r.helpful?.length||0} Helpful</span>
                      </div>
                    </div>
                  ))
                }
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Similar products */}
      {similar.length>0 && (
        <div style={{background:'#fff',margin:'10px 0 80px',padding:16,maxWidth:1280,marginLeft:'auto',marginRight:'auto'}}>
          <div style={{fontSize:18,fontWeight:700,marginBottom:14}}>Similar Products</div>
          <div style={{display:'flex',overflowX:'auto',scrollbarWidth:'none',gap:0}}>
            {similar.map(p=>(
              <div key={p._id} style={{minWidth:180,maxWidth:180,flexShrink:0,borderRight:'1px solid #e0e0e0'}}>
                <ProductCard product={p}/>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
