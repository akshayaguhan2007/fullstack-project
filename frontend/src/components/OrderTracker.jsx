import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const STATUS_STEPS = ['PENDING', 'ACCEPTED', 'PREPARING', 'READY', 'PICKED_UP', 'DELIVERED'];
const STATUS_LABELS = {
  PENDING: '⏳ Order Placed',
  ACCEPTED: '✅ Accepted by Restaurant',
  PREPARING: '👨‍🍳 Being Prepared',
  READY: '📦 Ready for Pickup',
  PICKED_UP: '🛵 Rider on the Way',
  DELIVERED: '🎉 Delivered!',
  CANCELLED: '❌ Cancelled'
};

export default function OrderTracker({ orderId, initialStatus, onClose }) {
  const [status, setStatus] = useState(initialStatus);

  useEffect(() => {
    const socket = io('http://localhost:5000');
    socket.on(`order:${orderId}:status`, (order) => setStatus(order.status));
    return () => socket.disconnect();
  }, [orderId]);

  const currentStep = STATUS_STEPS.indexOf(status);

  return (
    <div style={styles.backdrop} onClick={onClose}>
      <div className="glass" style={styles.modal} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2>Order #{orderId}</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'white', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
        </div>
        <p style={{ color: '#94a3b8', marginBottom: '2rem' }}>Live tracking — updates automatically</p>
        {status === 'CANCELLED' ? (
          <p style={{ color: '#f43f5e', fontSize: '1.2rem' }}>{STATUS_LABELS.CANCELLED}</p>
        ) : (
          <div>
            {STATUS_STEPS.map((step, i) => (
              <div key={step} style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <div style={{
                  width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                  background: i <= currentStep ? '#f43f5e' : 'rgba(255,255,255,0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.8rem', fontWeight: 'bold', transition: 'background 0.4s'
                }}>
                  {i < currentStep ? '✓' : i + 1}
                </div>
                <span style={{ color: i <= currentStep ? '#f8fafc' : '#64748b', fontWeight: i === currentStep ? '700' : '400' }}>
                  {STATUS_LABELS[step]}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  backdrop: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  modal: { width: '100%', maxWidth: '480px', padding: '2rem', margin: '1rem' }
};
