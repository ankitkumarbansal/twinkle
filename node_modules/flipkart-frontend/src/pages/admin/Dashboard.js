// src/pages/admin/Dashboard.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { productAPI } from '../../api/services';
import { orderAPI }   from '../../api/services';
import { Spinner, fmt } from '../../components/index';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats,   setStats]   = useState(null);
  const [recent,  setRecent]  = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      orderAPI.getAll({ limit: 5 }),
      productAPI.getAll({ limit: 1 }),
    ]).then(([ordRes, prodRes]) => {
      setRecent(ordRes.data.orders || []);
      setStats({
        orders:   ordRes.data.total || 0,
        products: prodRes.data.total || 0,
        revenue:  (ordRes.data.orders || []).reduce((s, o) => s + (o.pricing?.total || 0), 0),
      });
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  const STATUS_COLOR = { delivered:'#388e3c', cancelled:'#c62828', shipped:'#1565c0', pending:'#878787', confirmed:'#2874f0' };

  return (
    <div style={{ padding: 20, maxWidth: 1200, margin: '0 auto' }}>
      <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 20 }}>🏠 Admin Dashboard</div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 14, marginBottom: 24 }}>
        {[
          { label: 'Total Orders',   value: stats?.orders?.toLocaleString(),   icon: '📦', color: '#2874f0', bg: '#e3f2fd' },
          { label: 'Total Products', value: stats?.products?.toLocaleString(),  icon: '🛍️', color: '#388e3c', bg: '#e8f5e9' },
          { label: 'Revenue',        value: fmt(stats?.revenue || 0),           icon: '💰', color: '#ff8f00', bg: '#fff3e0' },
          { label: 'Avg Order',      value: stats?.orders ? fmt(Math.round(stats.revenue / stats.orders)) : '₹0', icon: '📊', color: '#7b1fa2', bg: '#f3e5f5' },
        ].map(s => (
          <div key={s.label} style={{ background: '#fff', padding: 20, borderRadius: 8, border: '1px solid #e0e0e0', display: 'flex', gap: 14, alignItems: 'center' }}>
            <div style={{ width: 48, height: 48, borderRadius: '50%', background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>
              {s.icon}
            </div>
            <div>
              <div style={{ fontSize: 22, fontWeight: 700, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 12, color: '#878787' }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick links */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(180px,1fr))', gap: 10, marginBottom: 24 }}>
        {[
          { label: 'Manage Products', icon: '🛍️', path: '/admin/products' },
          { label: 'Manage Orders',   icon: '📦', path: '/admin/orders'   },
          { label: 'Manage Users',    icon: '👥', path: '/admin/users'    },
        ].map(l => (
          <button key={l.label} onClick={() => navigate(l.path)}
            style={{ padding: '16px', background: '#2874f0', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 22 }}>{l.icon}</span> {l.label}
          </button>
        ))}
      </div>

      {/* Recent orders */}
      <div style={{ background: '#fff', padding: 16, borderRadius: 8, border: '1px solid #e0e0e0' }}>
        <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 14 }}>Recent Orders</div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #e0e0e0' }}>
              {['Order ID', 'Customer', 'Items', 'Total', 'Status', 'Date'].map(h => (
                <th key={h} style={{ padding: '10px 12px', textAlign: 'left', color: '#878787', fontWeight: 600, fontSize: 12, textTransform: 'uppercase' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {recent.map(o => (
              <tr key={o._id} style={{ borderBottom: '1px solid #f5f5f5', cursor: 'pointer' }}
                onClick={() => navigate(`/orders/${o._id}`)}
                onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                onMouseLeave={e => e.currentTarget.style.background = ''}>
                <td style={{ padding: '12px' }}><span style={{ color: '#2874f0', fontWeight: 500 }}>{o._id?.slice(-8)}</span></td>
                <td style={{ padding: '12px' }}>{o.user?.name || '—'}</td>
                <td style={{ padding: '12px' }}>{o.items?.length || 0}</td>
                <td style={{ padding: '12px', fontWeight: 600 }}>{fmt(o.pricing?.total || 0)}</td>
                <td style={{ padding: '12px' }}>
                  <span style={{ background: STATUS_COLOR[o.status] + '22', color: STATUS_COLOR[o.status] || '#212121', padding: '3px 10px', borderRadius: 12, fontSize: 11, fontWeight: 600 }}>
                    {o.status?.replace('_', ' ').toUpperCase()}
                  </span>
                </td>
                <td style={{ padding: '12px', color: '#878787' }}>{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <button onClick={() => navigate('/admin/orders')}
          style={{ marginTop: 14, padding: '9px 20px', border: '1px solid #2874f0', color: '#2874f0', background: '#fff', borderRadius: 3, cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
          View All Orders →
        </button>
      </div>
    </div>
  );
}
