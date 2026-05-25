// src/pages/SearchPage.js
import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productAPI, categoryAPI } from '../api/services';
import { ProductCard, SkeletonCard } from '../components/index';

const fmt = n => '₹' + Number(n).toLocaleString('en-IN');

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q   = searchParams.get('q')   || '';
  const cat = searchParams.get('cat') || '';

  const [products,   setProducts]   = useState([]);
  const [brands,     setBrands]     = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [meta,       setMeta]       = useState({ total:0, pages:1, page:1 });

  const [filters, setFilters] = useState({
    brands:[], minRating:0, minDisc:0, maxPrice:200000, inStock:false,
  });
  const [sort,    setSort]  = useState('relevance');
  const [view,    setView]  = useState('grid');
  const [page,    setPage]  = useState(1);

  // Load brands + categories once
  useEffect(() => {
    productAPI.getBrands().then(r => setBrands(r.data.brands || [])).catch(()=>{});
    categoryAPI.getAll().then(r => setCategories(r.data.categories || [])).catch(()=>{});
  }, []);

  // Fetch products on filter/sort/page change
  useEffect(() => {
    setLoading(true);
    const params = {
      ...(q   && { q }),
      ...(cat && { category: cat }),
      ...(filters.brands.length && { brand: filters.brands.join(',') }),
      ...(filters.minRating && { minRating: filters.minRating }),
      ...(filters.minDisc   && { minDisc: filters.minDisc }),
      maxPrice: filters.maxPrice,
      ...(filters.inStock && { inStock: 'true' }),
      ...(sort !== 'relevance' && { sort }),
      page,
      limit: 20,
    };

    productAPI.getAll(params)
      .then(r => {
        setProducts(r.data.products || []);
        setMeta({ total: r.data.total, pages: r.data.pages, page: r.data.page });
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [q, cat, filters, sort, page]); // eslint-disable-line

  const toggleBrand = b => setFilters(f => ({
    ...f, brands: f.brands.includes(b) ? f.brands.filter(x=>x!==b) : [...f.brands, b]
  }));

  return (
    <div style={{display:'flex',minHeight:'100vh'}}>
      {/* ── Sidebar ── */}
      <aside style={{width:220,minWidth:220,background:'#fff',padding:16,height:'fit-content',position:'sticky',top:56}}>
        <div style={{fontSize:16,fontWeight:700,marginBottom:14,paddingBottom:10,borderBottom:'1px solid #e0e0e0'}}>Filters</div>

        {/* Price Range */}
        <FilterSection title="Price Range">
          <input type="range" min={0} max={200000} step={500} value={filters.maxPrice}
            onChange={e=>setFilters(f=>({...f,maxPrice:+e.target.value}))} style={{width:'100%'}}/>
          <div style={{fontSize:12,color:'#878787',marginTop:4}}>Up to {fmt(filters.maxPrice)}</div>
        </FilterSection>

        {/* Category */}
        {!cat && (
          <FilterSection title="Category">
            {categories.slice(0,8).map(c=>(
              <label key={c._id} style={{display:'flex',alignItems:'center',gap:8,fontSize:13,marginBottom:7,cursor:'pointer'}}>
                <input type="radio" name="cat" checked={searchParams.get('cat')===c._id}
                  onChange={()=>setSearchParams(p=>{p.set('cat',c._id);return p;})}/> {c.emoji} {c.name}
              </label>
            ))}
            {searchParams.get('cat') && (
              <span style={{color:'#2874f0',fontSize:12,cursor:'pointer'}}
                onClick={()=>setSearchParams(p=>{p.delete('cat');return p;})}>Clear ✕</span>
            )}
          </FilterSection>
        )}

        {/* Brand */}
        <FilterSection title="Brand">
          {brands.slice(0,12).map(b=>(
            <label key={b} style={{display:'flex',alignItems:'center',gap:8,fontSize:13,marginBottom:7,cursor:'pointer'}}>
              <input type="checkbox" checked={filters.brands.includes(b)} onChange={()=>toggleBrand(b)}/> {b}
            </label>
          ))}
        </FilterSection>

        {/* Rating */}
        <FilterSection title="Customer Rating">
          {[4,3,2].map(r=>(
            <label key={r} style={{display:'flex',alignItems:'center',gap:8,fontSize:13,marginBottom:7,cursor:'pointer'}}>
              <input type="radio" name="rating" checked={filters.minRating===r}
                onChange={()=>setFilters(f=>({...f,minRating:r}))}/> {r}★ & above
            </label>
          ))}
          <label style={{display:'flex',alignItems:'center',gap:8,fontSize:13,cursor:'pointer'}}>
            <input type="radio" name="rating" checked={filters.minRating===0}
              onChange={()=>setFilters(f=>({...f,minRating:0}))}/> All Ratings
          </label>
        </FilterSection>

        {/* Discount */}
        <FilterSection title="Discount">
          {[10,20,30,40,50].map(d=>(
            <label key={d} style={{display:'flex',alignItems:'center',gap:8,fontSize:13,marginBottom:7,cursor:'pointer'}}>
              <input type="radio" name="disc" checked={filters.minDisc===d}
                onChange={()=>setFilters(f=>({...f,minDisc:d}))}/> {d}% or more
            </label>
          ))}
          <label style={{display:'flex',alignItems:'center',gap:8,fontSize:13,cursor:'pointer'}}>
            <input type="radio" name="disc" checked={filters.minDisc===0}
              onChange={()=>setFilters(f=>({...f,minDisc:0}))}/> All
          </label>
        </FilterSection>

        {/* Availability */}
        <FilterSection title="Availability">
          <label style={{display:'flex',alignItems:'center',gap:8,fontSize:13,cursor:'pointer'}}>
            <input type="checkbox" checked={filters.inStock}
              onChange={e=>setFilters(f=>({...f,inStock:e.target.checked}))}/> In Stock Only
          </label>
        </FilterSection>

        <button onClick={()=>{setFilters({brands:[],minRating:0,minDisc:0,maxPrice:200000,inStock:false});setPage(1);}}
          style={{width:'100%',padding:'8px',background:'#fff',border:'1px solid #2874f0',color:'#2874f0',borderRadius:3,cursor:'pointer',fontSize:13,marginTop:8}}>
          Clear All Filters
        </button>
      </aside>

      {/* ── Results ── */}
      <div style={{flex:1,padding:14,minWidth:0}}>
        {/* Toolbar */}
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',background:'#fff',padding:'12px 16px',marginBottom:10,flexWrap:'wrap',gap:10}}>
          <div style={{fontSize:13,color:'#878787'}}>
            {q ? <>Showing results for <b>"{q}"</b></> : cat ? <b>Products</b> : <b>All Products</b>}
            {' '}&mdash; <b style={{color:'#212121'}}>{meta.total.toLocaleString()} items</b>
          </div>
          <div style={{display:'flex',alignItems:'center',gap:12}}>
            <div style={{display:'flex',alignItems:'center',gap:6,fontSize:13}}>
              Sort:
              <select value={sort} onChange={e=>{setSort(e.target.value);setPage(1);}}
                style={{border:'none',outline:'none',fontWeight:600,color:'#2874f0',cursor:'pointer',background:'transparent',fontSize:13}}>
                <option value="relevance">Relevance</option>
                <option value="price_asc">Price: Low → High</option>
                <option value="price_desc">Price: High → Low</option>
                <option value="rating">Highest Rated</option>
                <option value="popular">Most Popular</option>
                <option value="newest">Newest First</option>
              </select>
            </div>
            <div style={{display:'flex',gap:3}}>
              {[['⊞','grid'],['☰','list']].map(([icon,v])=>(
                <button key={v} onClick={()=>setView(v)}
                  style={{padding:'4px 8px',background:view===v?'#2874f0':'#f1f3f6',color:view===v?'#fff':'#333',border:'none',borderRadius:3,cursor:'pointer',fontSize:14}}>
                  {icon}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Products */}
        {loading ? (
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))',gap:0}}>
            {Array(12).fill(null).map((_,i)=><SkeletonCard key={i}/>)}
          </div>
        ) : products.length === 0 ? (
          <div style={{textAlign:'center',padding:'80px 20px',background:'#fff'}}>
            <div style={{fontSize:64,marginBottom:16}}>🔍</div>
            <h2 style={{marginBottom:8}}>No results found</h2>
            <p style={{color:'#878787',marginBottom:20}}>Try adjusting your filters or searching for something else</p>
            <button onClick={()=>setFilters({brands:[],minRating:0,minDisc:0,maxPrice:200000,inStock:false})}
              style={{padding:'10px 24px',background:'#2874f0',color:'#fff',border:'none',borderRadius:3,cursor:'pointer',fontWeight:600}}>
              Clear Filters
            </button>
          </div>
        ) : view === 'grid' ? (
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))',gap:0}}>
            {products.map(p=><ProductCard key={p._id} product={p}/>)}
          </div>
        ) : (
          <div style={{display:'flex',flexDirection:'column',gap:0}}>
            {products.map(p=><ProductCard key={p._id} product={p} horizontal/>)}
          </div>
        )}

        {/* Pagination */}
        {meta.pages > 1 && (
          <div style={{display:'flex',gap:6,justifyContent:'center',marginTop:20,flexWrap:'wrap'}}>
            <button onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1}
              style={{padding:'8px 14px',background:'#fff',border:'1px solid #e0e0e0',borderRadius:3,cursor:'pointer'}}>‹ Prev</button>
            {Array.from({length:Math.min(7,meta.pages)},(_,i)=>{
              const pg = meta.pages <= 7 ? i+1 : page <= 4 ? i+1 : page >= meta.pages-3 ? meta.pages-6+i : page-3+i;
              return (
                <button key={pg} onClick={()=>setPage(pg)}
                  style={{padding:'8px 14px',background:page===pg?'#2874f0':'#fff',color:page===pg?'#fff':'#333',border:'1px solid #e0e0e0',borderRadius:3,cursor:'pointer',fontWeight:page===pg?700:400}}>
                  {pg}
                </button>
              );
            })}
            <button onClick={()=>setPage(p=>Math.min(meta.pages,p+1))} disabled={page===meta.pages}
              style={{padding:'8px 14px',background:'#fff',border:'1px solid #e0e0e0',borderRadius:3,cursor:'pointer'}}>Next ›</button>
          </div>
        )}
      </div>
    </div>
  );
}

function FilterSection({ title, children }) {
  const [open, setOpen] = useState(true);
  return (
    <div style={{marginBottom:16,borderBottom:'1px solid #e0e0e0',paddingBottom:14}}>
      <div onClick={()=>setOpen(v=>!v)}
        style={{display:'flex',justifyContent:'space-between',alignItems:'center',cursor:'pointer',marginBottom:open?10:0}}>
        <div style={{fontSize:13,fontWeight:700,textTransform:'uppercase',letterSpacing:.5}}>{title}</div>
        <span style={{fontSize:12,color:'#878787'}}>{open?'▲':'▼'}</span>
      </div>
      {open && children}
    </div>
  );
}
