// src/pages/admin/Products.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { productAPI, categoryAPI } from '../../api/services';
import { useToast } from '../../context/AppContext';
import { Spinner, fmt } from '../../components/index';

const EMPTY = { name:'', brand:'', category:'', price:'', mrp:'', stock:'', emoji:'📦', description:'', assured:false, isFeatured:false };

export default function AdminProducts() {
  const navigate  = useNavigate();
  const { show }  = useToast();
  const [products,   setProducts]   = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [showForm,   setShowForm]   = useState(false);
  const [editing,    setEditing]    = useState(null);
  const [form,       setForm]       = useState(EMPTY);
  const [saving,     setSaving]     = useState(false);
  const [search,     setSearch]     = useState('');
  const [page,       setPage]       = useState(1);
  const [meta,       setMeta]       = useState({ total:0, pages:1 });

  const load = () => {
    setLoading(true);
    productAPI.getAll({ q: search, page, limit: 15 })
      .then(r => { setProducts(r.data.products||[]); setMeta({ total:r.data.total, pages:r.data.pages }); })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [search, page]); // eslint-disable-line
  useEffect(() => { categoryAPI.getAll().then(r => setCategories(r.data.categories||[])).catch(()=>{}); }, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setShowForm(true); };
  const openEdit   = p => { setEditing(p._id); setForm({ name:p.name, brand:p.brand, category:p.category?._id||p.category, price:p.price, mrp:p.mrp, stock:p.stock, emoji:p.emoji||'📦', description:p.description||'', assured:p.assured||false, isFeatured:p.isFeatured||false }); setShowForm(true); };

  const save = async () => {
    setSaving(true);
    try {
      const body = { ...form, price:+form.price, mrp:+form.mrp, stock:+form.stock };
      if (editing) await productAPI.update(editing, body);
      else         await productAPI.create(body);
      show(editing ? 'Product updated!' : 'Product created!', 'success', '✅');
      setShowForm(false);
      load();
    } catch(e) { show(e.response?.data?.message||'Save failed','error'); }
    finally { setSaving(false); }
  };

  const deactivate = async id => {
    if (!window.confirm('Deactivate this product?')) return;
    try { await productAPI.delete(id); show('Product deactivated','success'); load(); }
    catch(e) { show('Failed','error'); }
  };

  return (
    <div style={{ padding: 20, maxWidth: 1200, margin: '0 auto' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20, flexWrap:'wrap', gap:10 }}>
        <div>
          <div style={{ fontSize:22, fontWeight:700 }}>🛍️ Products</div>
          <div style={{ fontSize:13, color:'#878787' }}>{meta.total.toLocaleString()} products total</div>
        </div>
        <button onClick={openCreate} style={{ padding:'10px 20px', background:'#2874f0', color:'#fff', border:'none', borderRadius:4, cursor:'pointer', fontWeight:600, fontSize:14 }}>
          + Add Product
        </button>
      </div>

      {/* Search */}
      <div style={{ display:'flex', gap:10, marginBottom:14 }}>
        <input value={search} onChange={e=>{ setSearch(e.target.value); setPage(1); }} placeholder="Search products by name or brand..."
          style={{ flex:1, padding:'10px 14px', border:'1px solid #e0e0e0', borderRadius:4, fontSize:14 }}/>
      </div>

      {/* Table */}
      {loading ? <Spinner/> : (
        <div style={{ background:'#fff', borderRadius:8, border:'1px solid #e0e0e0', overflow:'hidden' }}>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
            <thead style={{ background:'#f5f7ff' }}>
              <tr>
                {['Product','Brand','Category','Price','MRP','Stock','Status','Actions'].map(h=>(
                  <th key={h} style={{ padding:'12px 14px', textAlign:'left', fontSize:12, fontWeight:700, color:'#878787', textTransform:'uppercase', letterSpacing:.5 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p._id} style={{ borderBottom:'1px solid #f5f5f5' }}
                  onMouseEnter={e=>e.currentTarget.style.background='#fafafa'}
                  onMouseLeave={e=>e.currentTarget.style.background=''}>
                  <td style={{ padding:'12px 14px' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                      <span style={{ fontSize:24 }}>{p.emoji||'📦'}</span>
                      <div>
                        <div style={{ fontWeight:500, maxWidth:200, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{p.name}</div>
                        {p.assured && <span style={{ fontSize:10, background:'#2874f0', color:'#fff', padding:'1px 5px', borderRadius:2 }}>Assured</span>}
                      </div>
                    </div>
                  </td>
                  <td style={{ padding:'12px 14px', color:'#555' }}>{p.brand}</td>
                  <td style={{ padding:'12px 14px', color:'#555' }}>{p.category?.name||'—'}</td>
                  <td style={{ padding:'12px 14px', fontWeight:600 }}>{fmt(p.price)}</td>
                  <td style={{ padding:'12px 14px', color:'#878787', textDecoration:'line-through' }}>{fmt(p.mrp)}</td>
                  <td style={{ padding:'12px 14px' }}>
                    <span style={{ color: p.stock > 10 ? '#388e3c' : p.stock > 0 ? '#e65100' : '#c62828', fontWeight:600 }}>{p.stock}</span>
                  </td>
                  <td style={{ padding:'12px 14px' }}>
                    <span style={{ fontSize:11, padding:'3px 10px', borderRadius:12, background: p.isActive ? '#e8f5e9' : '#ffebee', color: p.isActive ? '#388e3c' : '#c62828', fontWeight:600 }}>
                      {p.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td style={{ padding:'12px 14px' }}>
                    <div style={{ display:'flex', gap:6 }}>
                      <button onClick={()=>navigate(`/product/${p._id}`)} style={{ padding:'5px 10px', border:'1px solid #e0e0e0', background:'#fff', borderRadius:3, cursor:'pointer', fontSize:12 }}>View</button>
                      <button onClick={()=>openEdit(p)} style={{ padding:'5px 10px', border:'1px solid #2874f0', color:'#2874f0', background:'#fff', borderRadius:3, cursor:'pointer', fontSize:12 }}>Edit</button>
                      <button onClick={()=>deactivate(p._id)} style={{ padding:'5px 10px', border:'1px solid #c62828', color:'#c62828', background:'#fff', borderRadius:3, cursor:'pointer', fontSize:12 }}>Del</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {products.length === 0 && <div style={{ padding:40, textAlign:'center', color:'#878787' }}>No products found</div>}
        </div>
      )}

      {/* Pagination */}
      {meta.pages > 1 && (
        <div style={{ display:'flex', gap:6, justifyContent:'center', marginTop:16 }}>
          {Array.from({length:meta.pages},(_,i)=>(
            <button key={i} onClick={()=>setPage(i+1)} style={{ padding:'7px 13px', background:page===i+1?'#2874f0':'#fff', color:page===i+1?'#fff':'#333', border:'1px solid #e0e0e0', borderRadius:3, cursor:'pointer' }}>{i+1}</button>
          ))}
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.5)', zIndex:500, display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}
          onClick={e=>e.target===e.currentTarget&&setShowForm(false)}>
          <div style={{ background:'#fff', borderRadius:8, padding:24, width:560, maxWidth:'100%', maxHeight:'90vh', overflowY:'auto' }}>
            <div style={{ fontSize:18, fontWeight:700, marginBottom:20 }}>{editing ? 'Edit Product' : 'Add New Product'}</div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
              {[['name','Product Name'],['brand','Brand'],['price','Selling Price'],['mrp','MRP'],['stock','Stock Qty'],['emoji','Emoji (icon)']].map(([k,l])=>(
                <div key={k} style={{ gridColumn: k==='name' ? '1/3' : 'auto' }}>
                  <label style={{ display:'block', fontSize:12, color:'#878787', marginBottom:4 }}>{l}</label>
                  <input value={form[k]} onChange={e=>setForm(f=>({...f,[k]:e.target.value}))} type={['price','mrp','stock'].includes(k)?'number':'text'}
                    style={{ width:'100%', padding:'9px 11px', border:'1px solid #e0e0e0', borderRadius:3, fontSize:13 }}/>
                </div>
              ))}
              <div style={{ gridColumn:'1/3' }}>
                <label style={{ display:'block', fontSize:12, color:'#878787', marginBottom:4 }}>Category</label>
                <select value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))}
                  style={{ width:'100%', padding:'9px 11px', border:'1px solid #e0e0e0', borderRadius:3, fontSize:13 }}>
                  <option value="">Select category</option>
                  {categories.map(c=><option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div style={{ gridColumn:'1/3' }}>
                <label style={{ display:'block', fontSize:12, color:'#878787', marginBottom:4 }}>Description</label>
                <textarea value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} rows={3}
                  style={{ width:'100%', padding:'9px 11px', border:'1px solid #e0e0e0', borderRadius:3, fontSize:13, resize:'vertical' }}/>
              </div>
              <div style={{ display:'flex', gap:20 }}>
                <label style={{ display:'flex', alignItems:'center', gap:6, fontSize:13, cursor:'pointer' }}>
                  <input type="checkbox" checked={form.assured} onChange={e=>setForm(f=>({...f,assured:e.target.checked}))}/> Assured
                </label>
                <label style={{ display:'flex', alignItems:'center', gap:6, fontSize:13, cursor:'pointer' }}>
                  <input type="checkbox" checked={form.isFeatured} onChange={e=>setForm(f=>({...f,isFeatured:e.target.checked}))}/> Featured
                </label>
              </div>
            </div>
            <div style={{ display:'flex', gap:10, marginTop:20, justifyContent:'flex-end' }}>
              <button onClick={()=>setShowForm(false)} style={{ padding:'10px 20px', border:'1px solid #e0e0e0', background:'#fff', borderRadius:3, cursor:'pointer' }}>Cancel</button>
              <button onClick={save} disabled={saving} style={{ padding:'10px 24px', background:'#2874f0', color:'#fff', border:'none', borderRadius:3, cursor:'pointer', fontWeight:600 }}>
                {saving ? 'Saving...' : editing ? 'Update Product' : 'Create Product'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
