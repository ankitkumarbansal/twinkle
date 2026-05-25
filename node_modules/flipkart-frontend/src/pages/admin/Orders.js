// src/pages/admin/Orders.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderAPI } from '../../api/services';
import { useToast } from '../../context/AppContext';
import { Spinner, fmt } from '../../components/index';

const STATUS_LIST = ['pending','confirmed','processing','shipped','out_for_delivery','delivered','cancelled','returned'];
const STATUS_COLOR = { delivered:'#388e3c', cancelled:'#c62828', returned:'#e65100', shipped:'#1565c0', out_for_delivery:'#1565c0', pending:'#878787', confirmed:'#2874f0', processing:'#ff8f00' };

export default function AdminOrders() {
  const navigate  = useNavigate();
  const { show }  = useToast();
  const [orders,   setOrders]   = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [filter,   setFilter]   = useState('');
  const [page,     setPage]     = useState(1);
  const [meta,     setMeta]     = useState({ total:0, pages:1 });
  const [updating, setUpdating] = useState(null);

  const load = () => {
    setLoading(true);
    orderAPI.getAll({ ...(filter && { status: filter }), page, limit: 15 })
      .then(r => { setOrders(r.data.orders||[]); setMeta({ total:r.data.total, pages:r.data.pages }); })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filter, page]); // eslint-disable-line

  const updateStatus = async (orderId, status) => {
    setUpdating(orderId);
    try {
      await orderAPI.updateStatus(orderId, { status });
      show(`Order status updated to ${status}`, 'success', '✅');
      load();
    } catch(e) { show(e.response?.data?.message||'Update failed', 'error'); }
    finally { setUpdating(null); }
  };

  return (
    <div style={{ padding:20, maxWidth:1200, margin:'0 auto' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20, flexWrap:'wrap', gap:10 }}>
        <div>
          <div style={{ fontSize:22, fontWeight:700 }}>📦 Orders</div>
          <div style={{ fontSize:13, color:'#878787' }}>{meta.total.toLocaleString()} orders total</div>
        </div>
        {/* Status filter tabs */}
        <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
          {['', ...STATUS_LIST.slice(0,6)].map(s => (
            <button key={s} onClick={()=>{ setFilter(s); setPage(1); }}
              style={{ padding:'6px 14px', border:`1px solid ${filter===s?'#2874f0':'#e0e0e0'}`, background:filter===s?'#2874f0':'#fff', color:filter===s?'#fff':'#555', borderRadius:20, cursor:'pointer', fontSize:12, fontWeight:filter===s?600:400, textTransform:'capitalize' }}>
              {s || 'All'}
            </button>
          ))}
        </div>
      </div>

      {loading ? <Spinner/> : (
        <div style={{ background:'#fff', borderRadius:8, border:'1px solid #e0e0e0', overflow:'auto' }}>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13, minWidth:800 }}>
            <thead style={{ background:'#f5f7ff' }}>
              <tr>
                {['Order ID','Customer','Items','Total','Payment','Status','Date','Actions'].map(h=>(
                  <th key={h} style={{ padding:'12px 14px', textAlign:'left', fontSize:12, fontWeight:700, color:'#878787', textTransform:'uppercase', letterSpacing:.5, whiteSpace:'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.map(o=>(
                <tr key={o._id} style={{ borderBottom:'1px solid #f5f5f5' }}
                  onMouseEnter={e=>e.currentTarget.style.background='#fafafa'}
                  onMouseLeave={e=>e.currentTarget.style.background=''}>
                  <td style={{ padding:'12px 14px' }}>
                    <span style={{ color:'#2874f0', fontWeight:500, cursor:'pointer' }} onClick={()=>navigate(`/orders/${o._id}`)}>
                      #{o._id?.slice(-8)}
                    </span>
                  </td>
                  <td style={{ padding:'12px 14px' }}>
                    <div style={{ fontWeight:500 }}>{o.user?.name||'—'}</div>
                    <div style={{ fontSize:11, color:'#878787' }}>{o.user?.email}</div>
                  </td>
                  <td style={{ padding:'12px 14px', color:'#555' }}>{o.items?.length} item{o.items?.length!==1?'s':''}</td>
                  <td style={{ padding:'12px 14px', fontWeight:600 }}>{fmt(o.pricing?.total||0)}</td>
                  <td style={{ padding:'12px 14px' }}>
                    <div style={{ fontSize:12, textTransform:'capitalize' }}>{o.paymentMethod}</div>
                    <div style={{ fontSize:11, color:o.isPaid?'#388e3c':'#e65100' }}>{o.isPaid?'Paid':'Unpaid'}</div>
                  </td>
                  <td style={{ padding:'12px 14px' }}>
                    <select value={o.status} disabled={updating===o._id}
                      onChange={e=>updateStatus(o._id, e.target.value)}
                      style={{ padding:'5px 10px', border:`1px solid ${STATUS_COLOR[o.status]||'#e0e0e0'}`, borderRadius:12, fontSize:11, cursor:'pointer', background:'#fff', color:STATUS_COLOR[o.status]||'#555', fontWeight:600 }}>
                      {STATUS_LIST.map(s=><option key={s} value={s}>{s.replace('_',' ')}</option>)}
                    </select>
                  </td>
                  <td style={{ padding:'12px 14px', color:'#878787', whiteSpace:'nowrap' }}>
                    {new Date(o.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}
                  </td>
                  <td style={{ padding:'12px 14px' }}>
                    <button onClick={()=>navigate(`/orders/${o._id}`)}
                      style={{ padding:'5px 12px', border:'1px solid #2874f0', color:'#2874f0', background:'#fff', borderRadius:3, cursor:'pointer', fontSize:12 }}>
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {orders.length===0 && <div style={{ padding:40, textAlign:'center', color:'#878787' }}>No orders found</div>}
        </div>
      )}

      {meta.pages > 1 && (
        <div style={{ display:'flex', gap:6, justifyContent:'center', marginTop:16 }}>
          <button onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1} style={{ padding:'7px 13px', background:'#fff', border:'1px solid #e0e0e0', borderRadius:3, cursor:'pointer' }}>‹</button>
          {Array.from({length:Math.min(7,meta.pages)},(_,i)=>(
            <button key={i} onClick={()=>setPage(i+1)} style={{ padding:'7px 13px', background:page===i+1?'#2874f0':'#fff', color:page===i+1?'#fff':'#333', border:'1px solid #e0e0e0', borderRadius:3, cursor:'pointer' }}>{i+1}</button>
          ))}
          <button onClick={()=>setPage(p=>Math.min(meta.pages,p+1))} disabled={page===meta.pages} style={{ padding:'7px 13px', background:'#fff', border:'1px solid #e0e0e0', borderRadius:3, cursor:'pointer' }}>›</button>
        </div>
      )}
    </div>
  );
}
