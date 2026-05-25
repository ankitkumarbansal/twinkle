// src/pages/CategoryPage.js
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { productAPI, categoryAPI } from '../api/services';
import { ProductCard, SkeletonCard } from '../components/index';

export default function CategoryPage() {
  const { slug }   = useParams();
  const navigate   = useNavigate();
  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [sort,     setSort]     = useState('popular');
  const [page,     setPage]     = useState(1);
  const [meta,     setMeta]     = useState({ total:0, pages:1 });

  useEffect(() => {
    categoryAPI.getAll()
      .then(r => {
        const cat = (r.data.categories||[]).find(c => c.slug === slug);
        setCategory(cat || null);
        if (cat) {
          productAPI.getAll({ category: cat._id, sort, page, limit:20 })
            .then(pr => {
              setProducts(pr.data.products||[]);
              setMeta({ total: pr.data.total, pages: pr.data.pages });
            })
            .finally(() => setLoading(false));
        } else { setLoading(false); }
      })
      .catch(() => setLoading(false));
  }, [slug, sort, page]); // eslint-disable-line

  const SUBCATS = {
    Electronics: ['Mobiles','Laptops','TVs','Headphones','Cameras','Printers'],
    Fashion:     ['Men','Women','Kids','Footwear','Accessories'],
    Home:        ['Furniture','Decor','Kitchen','Bedding','Storage'],
    Appliances:  ['Air Conditioners','Washing Machines','Refrigerators','Fans','Mixers'],
    Beauty:      ['Skincare','Makeup','Haircare','Fragrances'],
    Toys:        ['Building Blocks','Board Games','Action Figures','Puzzles'],
    Sports:      ['Cricket','Football','Badminton','Fitness','Cycling'],
  };

  const subcats = category ? (SUBCATS[category.name] || []) : [];

  return (
    <div>
      {/* Banner */}
      <div style={{
        background: `linear-gradient(135deg, #1a237e, #283593)`,
        padding: '40px 24px', marginBottom: 10, color: '#fff',
        display: 'flex', alignItems: 'center', gap: 24,
      }}>
        <span style={{ fontSize: 64 }}>{category?.emoji || '📦'}</span>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 6 }}>
            {category?.name || 'Category'}
          </h1>
          <p style={{ opacity: 0.8, fontSize: 14 }}>
            {meta.total.toLocaleString()} products available
          </p>
        </div>
      </div>

      {/* Subcategory chips */}
      {subcats.length > 0 && (
        <div style={{ background: '#fff', padding: '12px 16px', marginBottom: 10, display: 'flex', gap: 10, overflowX: 'auto', scrollbarWidth: 'none' }}>
          {subcats.map(s => (
            <div key={s} onClick={() => navigate(`/search?q=${s}&cat=${category?._id}`)}
              style={{ padding: '7px 18px', border: '1px solid #e0e0e0', borderRadius: 20, fontSize: 13, cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all .2s' }}
              onMouseEnter={e => { e.currentTarget.style.background = '#2874f0'; e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = '#2874f0'; }}
              onMouseLeave={e => { e.currentTarget.style.background = ''; e.currentTarget.style.color = ''; e.currentTarget.style.borderColor = '#e0e0e0'; }}>
              {s}
            </div>
          ))}
        </div>
      )}

      {/* Toolbar */}
      <div style={{ background: '#fff', padding: '12px 16px', marginBottom: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <span style={{ fontSize: 13, color: '#878787' }}>
          <b style={{ color: '#212121' }}>{meta.total.toLocaleString()}</b> products in <b>{category?.name}</b>
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
          <span style={{ color: '#878787' }}>Sort:</span>
          <select value={sort} onChange={e => { setSort(e.target.value); setPage(1); }}
            style={{ border: 'none', outline: 'none', fontWeight: 600, color: '#2874f0', cursor: 'pointer', background: 'transparent', fontSize: 13 }}>
            <option value="popular">Popularity</option>
            <option value="price_asc">Price: Low → High</option>
            <option value="price_desc">Price: High → Low</option>
            <option value="rating">Highest Rated</option>
            <option value="newest">Newest First</option>
          </select>
        </div>
      </div>

      {/* Grid */}
      <div style={{ background: '#fff', padding: 0 }}>
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 0 }}>
            {Array(12).fill(null).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 20px', color: '#878787' }}>
            <div style={{ fontSize: 64 }}>📭</div>
            <h2 style={{ margin: '16px 0 8px', color: '#212121' }}>No products found</h2>
            <button onClick={() => navigate('/')} style={{ marginTop: 8, padding: '10px 24px', background: '#2874f0', color: '#fff', border: 'none', borderRadius: 3, cursor: 'pointer', fontWeight: 600 }}>
              Go Home
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 0 }}>
            {products.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        )}
      </div>

      {/* Pagination */}
      {meta.pages > 1 && (
        <div style={{ display: 'flex', gap: 6, justifyContent: 'center', padding: '20px 0 80px', flexWrap: 'wrap' }}>
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
            style={{ padding: '8px 14px', background: '#fff', border: '1px solid #e0e0e0', borderRadius: 3, cursor: 'pointer' }}>‹ Prev</button>
          {Array.from({ length: Math.min(7, meta.pages) }, (_, i) => i + 1).map(pg => (
            <button key={pg} onClick={() => setPage(pg)}
              style={{ padding: '8px 14px', background: page === pg ? '#2874f0' : '#fff', color: page === pg ? '#fff' : '#333', border: '1px solid #e0e0e0', borderRadius: 3, cursor: 'pointer', fontWeight: page === pg ? 700 : 400 }}>
              {pg}
            </button>
          ))}
          <button onClick={() => setPage(p => Math.min(meta.pages, p + 1))} disabled={page === meta.pages}
            style={{ padding: '8px 14px', background: '#fff', border: '1px solid #e0e0e0', borderRadius: 3, cursor: 'pointer' }}>Next ›</button>
        </div>
      )}
    </div>
  );
}
