// src/pages/admin/Users.js
import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import { useToast } from '../../context/AppContext';
import { Spinner } from '../../components/index';

export default function AdminUsers() {
  const { show }  = useToast();
  const [users,   setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState('');
  const [page,    setPage]    = useState(1);
  const [meta,    setMeta]    = useState({ total:0, pages:1 });

  const load = () => {
    setLoading(true);
    api.get('/users', { params: { q: search, page, limit:15 } })
      .then(r => { setUsers(r.data.users||[]); setMeta({ total:r.data.total, pages:r.data.pages }); })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [search, page]); // eslint-disable-line

  const toggleActive = async (userId, isActive) => {
    try {
      await api.put(`/users/${userId}`, { isActive: !isActive });
      show(isActive ? 'User deactivated' : 'User activated', 'success', '✅');
      load();
    } catch(e) { show('Failed', 'error'); }
  };

  const changeRole = async (userId, role) => {
    try {
      await api.put(`/users/${userId}`, { role });
      show('Role updated', 'success', '✅');
      load();
    } catch(e) { show('Failed', 'error'); }
  };

  const ROLE_COLOR = { admin:'#c62828', seller:'#1565c0', user:'#388e3c' };

  return (
    <div style={{ padding:20, maxWidth:1200, margin:'0 auto' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20, flexWrap:'wrap', gap:10 }}>
        <div>
          <div style={{ fontSize:22, fontWeight:700 }}>👥 Users</div>
          <div style={{ fontSize:13, color:'#878787' }}>{meta.total.toLocaleString()} registered users</div>
        </div>
      </div>

      {/* Search */}
      <div style={{ marginBottom:14 }}>
        <input value={search} onChange={e=>{ setSearch(e.target.value); setPage(1); }} placeholder="Search by name or email..."
          style={{ width:'100%', maxWidth:400, padding:'10px 14px', border:'1px solid #e0e0e0', borderRadius:4, fontSize:14 }}/>
      </div>

      {loading ? <Spinner/> : (
        <div style={{ background:'#fff', borderRadius:8, border:'1px solid #e0e0e0', overflow:'auto' }}>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13, minWidth:700 }}>
            <thead style={{ background:'#f5f7ff' }}>
              <tr>
                {['User','Email','Phone','Role','Joined','Status','Actions'].map(h=>(
                  <th key={h} style={{ padding:'12px 14px', textAlign:'left', fontSize:12, fontWeight:700, color:'#878787', textTransform:'uppercase', letterSpacing:.5 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map(u=>(
                <tr key={u._id} style={{ borderBottom:'1px solid #f5f5f5' }}
                  onMouseEnter={e=>e.currentTarget.style.background='#fafafa'}
                  onMouseLeave={e=>e.currentTarget.style.background=''}>
                  <td style={{ padding:'12px 14px' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                      <div style={{ width:34, height:34, borderRadius:'50%', background:'#e3f2fd', display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, flexShrink:0 }}>
                        {u.name?.[0]?.toUpperCase()||'?'}
                      </div>
                      <div style={{ fontWeight:500 }}>{u.name}</div>
                    </div>
                  </td>
                  <td style={{ padding:'12px 14px', color:'#555' }}>{u.email}</td>
                  <td style={{ padding:'12px 14px', color:'#555' }}>{u.phone||'—'}</td>
                  <td style={{ padding:'12px 14px' }}>
                    <select value={u.role} onChange={e=>changeRole(u._id, e.target.value)}
                      style={{ padding:'4px 8px', border:`1px solid ${ROLE_COLOR[u.role]||'#e0e0e0'}`, borderRadius:12, fontSize:11, cursor:'pointer', background:'#fff', color:ROLE_COLOR[u.role]||'#555', fontWeight:600 }}>
                      {['user','seller','admin'].map(r=><option key={r} value={r}>{r}</option>)}
                    </select>
                  </td>
                  <td style={{ padding:'12px 14px', color:'#878787' }}>
                    {new Date(u.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}
                  </td>
                  <td style={{ padding:'12px 14px' }}>
                    <span style={{ fontSize:11, padding:'3px 10px', borderRadius:12, background:u.isActive?'#e8f5e9':'#ffebee', color:u.isActive?'#388e3c':'#c62828', fontWeight:600 }}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td style={{ padding:'12px 14px' }}>
                    <button onClick={()=>toggleActive(u._id, u.isActive)}
                      style={{ padding:'5px 12px', border:`1px solid ${u.isActive?'#c62828':'#388e3c'}`, color:u.isActive?'#c62828':'#388e3c', background:'#fff', borderRadius:3, cursor:'pointer', fontSize:12 }}>
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {users.length===0 && <div style={{ padding:40, textAlign:'center', color:'#878787' }}>No users found</div>}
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
