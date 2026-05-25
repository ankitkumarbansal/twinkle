// src/pages/OrderDetail.js
import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useOrder } from '../hooks/index';
import { useToast } from '../context/AppContext';
import { Spinner, fmt } from '../components/index';

const STATUS_LABELS = {
  pending: 'Pending', confirmed: 'Confirmed', processing: 'Processing',
  shipped: 'Shipped', out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered', cancelled: 'Cancelled', returned: 'Returned',
};
const STATUS_COLOR = {
  delivered: '#388e3c', cancelled: '#c62828', returned: '#e65100',
  shipped: '#1565c0', out_for_delivery: '#1565c0', pending: '#878787',
  confirmed: '#2874f0', processing: '#ff8f00',
};
const TIMELINE_STEPS = ['pending', 'confirmed', 'shipped', 'out_for_delivery', 'delivered'];

export default function OrderDetail() {
  const { id }   = useParams();
  const navigate = useNavigate();
  const { show } = useToast();
  const { order, loading, cancel } = useOrder(id);

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    try {
      await cancel('Cancelled by customer');
      show('Order cancelled successfully', 'success', '✅');
    } catch (e) {
      show(e.response?.data?.message || 'Failed to cancel', 'error');
    }
  };

  if (loading) return <Spinner />;
  if (!order)  return (
    <div style={{ textAlign: 'center', padding: 80 }}>
      <h2>Order not found</h2>
      <button onClick={() => navigate('/orders')} style={{ marginTop: 16, padding: '10px 24px', background: '#2874f0', color: '#fff', border: 'none', borderRadius: 3, cursor: 'pointer' }}>
        Back to Orders
      </button>
    </div>
  );

  const currentStep = TIMELINE_STEPS.indexOf(order.status);

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '14px 14px 80px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
        <button onClick={() => navigate('/orders')}
          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: '#2874f0', padding: '4px 0' }}>
          ← Back
        </button>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 18, fontWeight: 700 }}>Order Details</div>
          <div style={{ fontSize: 12, color: '#878787', marginTop: 2 }}>Order ID: <b>{order._id}</b></div>
        </div>
        <span style={{ fontSize: 13, fontWeight: 700, color: STATUS_COLOR[order.status] || '#212121', padding: '4px 12px', background: '#f5f5f5', borderRadius: 20 }}>
          {STATUS_LABELS[order.status]}
        </span>
      </div>

      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'flex-start' }}>
        {/* Left column */}
        <div style={{ flex: 1, minWidth: 280 }}>
          {/* Timeline */}
          <div style={{ background: '#fff', padding: 20, borderRadius: 4, border: '1px solid #e0e0e0', marginBottom: 14 }}>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>Order Tracking</div>
            <div style={{ display: 'flex', alignItems: 'flex-start', overflowX: 'auto', paddingBottom: 8 }}>
              {TIMELINE_STEPS.map((s, i) => {
                const done   = currentStep > i;
                const active = currentStep === i;
                return (
                  <React.Fragment key={s}>
                    {i > 0 && (
                      <div style={{ flex: 1, height: 2, background: done ? '#388e3c' : '#e0e0e0', marginTop: 10, minWidth: 20 }} />
                    )}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 70 }}>
                      <div style={{
                        width: 22, height: 22, borderRadius: '50%',
                        background: done ? '#388e3c' : active ? '#2874f0' : '#e0e0e0',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: '#fff', fontSize: 12, fontWeight: 700,
                        boxShadow: active ? '0 0 0 3px #bbdefb' : 'none',
                      }}>
                        {done ? '✓' : i + 1}
                      </div>
                      <div style={{ fontSize: 10, textAlign: 'center', marginTop: 5, maxWidth: 64, lineHeight: 1.3, color: done || active ? '#212121' : '#878787', fontWeight: active ? 700 : 400 }}>
                        {STATUS_LABELS[s]}
                      </div>
                    </div>
                  </React.Fragment>
                );
              })}
            </div>

            {/* Status history */}
            {order.statusHistory?.length > 0 && (
              <div style={{ marginTop: 16, borderTop: '1px solid #f0f0f0', paddingTop: 14 }}>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10, color: '#878787' }}>STATUS HISTORY</div>
                {[...order.statusHistory].reverse().map((h, i) => (
                  <div key={i} style={{ display: 'flex', gap: 12, marginBottom: 10, alignItems: 'flex-start' }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: STATUS_COLOR[h.status] || '#878787', marginTop: 5, flexShrink: 0 }} />
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{STATUS_LABELS[h.status]}</div>
                      {h.note && <div style={{ fontSize: 12, color: '#878787' }}>{h.note}</div>}
                      <div style={{ fontSize: 11, color: '#aaa', marginTop: 2 }}>
                        {new Date(h.timestamp).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Items */}
          <div style={{ background: '#fff', padding: 16, borderRadius: 4, border: '1px solid #e0e0e0', marginBottom: 14 }}>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>Items Ordered ({order.items?.length})</div>
            {order.items?.map((item, i) => (
              <div key={i} style={{ display: 'flex', gap: 14, padding: '12px 0', borderBottom: '1px solid #f5f5f5', alignItems: 'center' }}>
                <div style={{ fontSize: 36, width: 60, height: 60, background: '#f5f7ff', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 4, flexShrink: 0 }}>
                  📦
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 3 }}>{item.name}</div>
                  <div style={{ fontSize: 12, color: '#878787' }}>Qty: {item.qty}</div>
                  {item.variant && <div style={{ fontSize: 11, color: '#878787' }}>
                    {Object.entries(item.variant).map(([k, v]) => `${k}: ${v}`).join(' · ')}
                  </div>}
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontWeight: 700 }}>{fmt(item.price * item.qty)}</div>
                  <div style={{ fontSize: 12, color: '#878787' }}>{fmt(item.price)} × {item.qty}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {['pending', 'confirmed', 'processing'].includes(order.status) && (
              <button onClick={handleCancel}
                style={{ padding: '10px 20px', border: '1px solid #c62828', color: '#c62828', background: '#fff', borderRadius: 3, cursor: 'pointer', fontWeight: 600, fontSize: 13 }}>
                Cancel Order
              </button>
            )}
            {order.status === 'delivered' && (
              <>
                <button style={{ padding: '10px 20px', border: '1px solid #e0e0e0', background: '#fff', borderRadius: 3, cursor: 'pointer', fontSize: 13 }}>
                  Return / Exchange
                </button>
                <button style={{ padding: '10px 20px', border: '1px solid #2874f0', color: '#2874f0', background: '#fff', borderRadius: 3, cursor: 'pointer', fontWeight: 600, fontSize: 13 }}>
                  Write Review
                </button>
              </>
            )}
            <button onClick={() => navigate('/')}
              style={{ padding: '10px 20px', background: '#FFD700', border: 'none', borderRadius: 3, cursor: 'pointer', fontWeight: 600, fontSize: 13 }}>
              Continue Shopping
            </button>
          </div>
        </div>

        {/* Right column */}
        <div style={{ width: 280, minWidth: 250 }}>
          {/* Price summary */}
          <div style={{ background: '#fff', padding: 16, borderRadius: 4, border: '1px solid #e0e0e0', marginBottom: 14 }}>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 14, paddingBottom: 10, borderBottom: '1px solid #f0f0f0' }}>PRICE DETAILS</div>
            {[
              ['Items Total',   fmt(order.pricing?.itemsTotal || 0), ''],
              ['Discount',      `− ${fmt(order.pricing?.discount || 0)}`, '#388e3c'],
              ...(order.pricing?.couponDisc > 0 ? [['Coupon Discount', `− ${fmt(order.pricing.couponDisc)}`, '#388e3c']] : []),
              ['Delivery',      order.pricing?.delivery === 0 ? 'FREE' : fmt(order.pricing?.delivery || 0), order.pricing?.delivery === 0 ? '#388e3c' : ''],
            ].map(([l, v, c]) => (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '8px 0', borderBottom: '1px solid #f9f9f9' }}>
                <span>{l}</span><span style={{ color: c || 'inherit' }}>{v}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, fontWeight: 700, padding: '12px 0' }}>
              <span>Total</span><span>{fmt(order.pricing?.total || 0)}</span>
            </div>
            {order.couponCode && (
              <div style={{ background: '#e8f5e9', padding: '8px 10px', borderRadius: 4, fontSize: 12, color: '#388e3c' }}>
                🏷️ Coupon <b>{order.couponCode}</b> applied
              </div>
            )}
          </div>

          {/* Delivery address */}
          <div style={{ background: '#fff', padding: 16, borderRadius: 4, border: '1px solid #e0e0e0', marginBottom: 14 }}>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>DELIVERY ADDRESS</div>
            <div style={{ fontSize: 13 }}>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{order.shippingAddress?.fullName}</div>
              <div style={{ color: '#555', lineHeight: 1.6 }}>
                {order.shippingAddress?.line1}{order.shippingAddress?.line2 ? ', ' + order.shippingAddress.line2 : ''},{' '}
                {order.shippingAddress?.city}, {order.shippingAddress?.state} — {order.shippingAddress?.pincode}
              </div>
              <div style={{ color: '#878787', marginTop: 4 }}>📱 {order.shippingAddress?.phone}</div>
            </div>
          </div>

          {/* Payment */}
          <div style={{ background: '#fff', padding: 16, borderRadius: 4, border: '1px solid #e0e0e0' }}>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>PAYMENT METHOD</div>
            <div style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 20 }}>
                {{ cod: '💵', card: '💳', upi: '📱', netbanking: '🏦', wallet: '👛' }[order.paymentMethod] || '💳'}
              </span>
              <span style={{ textTransform: 'capitalize' }}>
                {{ cod: 'Cash on Delivery', card: 'Credit/Debit Card', upi: 'UPI', netbanking: 'Net Banking', wallet: 'Wallet' }[order.paymentMethod] || order.paymentMethod}
              </span>
            </div>
            <div style={{ marginTop: 8, fontSize: 12, color: order.isPaid ? '#388e3c' : '#e65100', fontWeight: 600 }}>
              {order.isPaid ? `✓ Paid on ${new Date(order.paidAt).toLocaleDateString('en-IN')}` : '⏳ Payment Pending'}
            </div>
          </div>

          {/* Estimated delivery */}
          {order.estimatedDelivery && !['delivered', 'cancelled', 'returned'].includes(order.status) && (
            <div style={{ background: '#e8f5e9', padding: 14, borderRadius: 4, border: '1px solid #c8e6c9', marginTop: 14 }}>
              <div style={{ fontSize: 12, color: '#388e3c', fontWeight: 600 }}>📅 ESTIMATED DELIVERY</div>
              <div style={{ fontSize: 14, fontWeight: 700, marginTop: 4 }}>
                {new Date(order.estimatedDelivery).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
              </div>
            </div>
          )}

          {order.trackingId && (
            <div style={{ background: '#fff', padding: 14, borderRadius: 4, border: '1px solid #e0e0e0', marginTop: 14 }}>
              <div style={{ fontSize: 12, color: '#878787', marginBottom: 4 }}>TRACKING ID</div>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#2874f0' }}>{order.trackingId}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
