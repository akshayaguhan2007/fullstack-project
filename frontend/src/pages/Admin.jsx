import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { io } from 'socket.io-client';

const API = 'http://localhost:5000/api';
const STATUS_NEXT = { PENDING: 'ACCEPTED', ACCEPTED: 'PREPARING', PREPARING: 'READY', READY: 'PICKED_UP', PICKED_UP: 'DELIVERED' };
const STATUS_COLOR = { PENDING: '#f59e0b', ACCEPTED: '#3b82f6', PREPARING: '#8b5cf6', READY: '#10b981', PICKED_UP: '#f43f5e', DELIVERED: '#22c55e', CANCELLED: '#64748b' };

function Admin() {
  const { token } = useAuth();
  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', description: '', price: '', imageUrl: '', category: '', isBestSeller: false });
  const [saving, setSaving] = useState(false);

  const headers = { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) };

  useEffect(() => {
    if (activeTab === 'orders') {
      setLoading(true);
      fetch(`${API}/orders`).then(r => r.json()).then(data => { setOrders(data); setLoading(false); });
    } else {
      setLoading(true);
      fetch(`${API}/menu`).then(r => r.json()).then(data => { setMenuItems(data); setLoading(false); });
    }
  }, [activeTab]);

  // Live order updates via WebSocket
  useEffect(() => {
    const socket = io('http://localhost:5000');
    socket.on('order:new', (order) => setOrders(prev => [order, ...prev]));
    orders.forEach(o => {
      socket.on(`order:${o.id}:status`, (updated) => {
        setOrders(prev => prev.map(x => x.id === updated.id ? updated : x));
      });
    });
    return () => socket.disconnect();
  }, [orders.length]);

  const advanceStatus = async (order) => {
    const next = STATUS_NEXT[order.status];
    if (!next) return;
    const res = await fetch(`${API}/orders/${order.id}/status`, { method: 'PATCH', headers, body: JSON.stringify({ status: next }) });
    if (res.ok) {
      const updated = await res.json();
      setOrders(prev => prev.map(o => o.id === updated.id ? updated : o));
    }
  };

  const cancelOrder = async (order) => {
    const res = await fetch(`${API}/orders/${order.id}/status`, { method: 'PATCH', headers, body: JSON.stringify({ status: 'CANCELLED' }) });
    if (res.ok) {
      const updated = await res.json();
      setOrders(prev => prev.map(o => o.id === updated.id ? updated : o));
    }
  };

  const toggleStock = async (item) => {
    const res = await fetch(`${API}/menu/${item.id}`, { method: 'PATCH', headers, body: JSON.stringify({ inStock: !item.inStock }) });
    if (res.ok) {
      const updated = await res.json();
      setMenuItems(prev => prev.map(m => m.id === updated.id ? updated : m));
    }
  };

  const deleteItem = async (id) => {
    if (!confirm('Delete this item?')) return;
    await fetch(`${API}/menu/${id}`, { method: 'DELETE', headers });
    setMenuItems(prev => prev.filter(m => m.id !== id));
  };

  const submitMenuItem = async (e) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch(`${API}/menu`, { method: 'POST', headers, body: JSON.stringify({ ...form, price: parseFloat(form.price) }) });
    if (res.ok) {
      const item = await res.json();
      setMenuItems(prev => [...prev, item]);
      setForm({ name: '', description: '', price: '', imageUrl: '', category: '', isBestSeller: false });
    }
    setSaving(false);
  };

  const handle = e => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm(f => ({ ...f, [e.target.name]: val }));
  };

  return (
    <div className="container animate-fade-in" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
      <h1 style={{ marginBottom: '2rem' }}>Admin Dashboard</h1>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        {['orders', 'menu'].map(tab => (
          <button key={tab} className={`btn ${activeTab === tab ? '' : 'btn-secondary'}`} onClick={() => setActiveTab(tab)}>
            {tab === 'orders' ? 'Manage Orders' : 'Manage Menu'}
          </button>
        ))}
      </div>

      {activeTab === 'orders' && (
        <div>
          {loading ? <p>Loading orders...</p> : orders.length === 0 ? (
            <p style={{ color: '#94a3b8' }}>No orders yet.</p>
          ) : orders.map(o => (
            <div key={o.id} className="glass" style={{ padding: '1.5rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h3>Order #{o.id} — <span style={{ color: '#f43f5e' }}>${o.total.toFixed(2)}</span></h3>
                  <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>{o.customerName} · {o.customerEmail}</p>
                  {o.deliveryAddress && <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>📍 {o.deliveryAddress}</p>}
                  <ul style={{ marginLeft: '1.5rem', marginTop: '0.5rem', color: '#cbd5e1', fontSize: '0.9rem' }}>
                    {o.items.map(i => <li key={i.id}>{i.quantity}× {i.menuItem?.name}</li>)}
                  </ul>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                  <span style={{ background: STATUS_COLOR[o.status] || '#64748b', color: 'white', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.8rem', fontWeight: '700' }}>
                    {o.status}
                  </span>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {STATUS_NEXT[o.status] && (
                      <button className="btn" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }} onClick={() => advanceStatus(o)}>
                        → {STATUS_NEXT[o.status]}
                      </button>
                    )}
                    {['PENDING', 'ACCEPTED'].includes(o.status) && (
                      <button className="btn btn-secondary" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem', borderColor: '#64748b', color: '#64748b' }} onClick={() => cancelOrder(o)}>
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'menu' && (
        <div>
          {/* Add Item Form */}
          <div className="glass" style={{ padding: '2rem', marginBottom: '2rem', maxWidth: '560px' }}>
            <h2 style={{ marginBottom: '1.5rem' }}>Add New Item</h2>
            <form onSubmit={submitMenuItem}>
              <input name="name" placeholder="Item Name" value={form.name} onChange={handle} required />
              <textarea name="description" rows="2" placeholder="Description" value={form.description} onChange={handle} required />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <input name="price" type="number" step="0.01" placeholder="Price" value={form.price} onChange={handle} required />
                <input name="category" placeholder="Category (e.g. Mains)" value={form.category} onChange={handle} required />
              </div>
              <input name="imageUrl" type="url" placeholder="Image URL (optional)" value={form.imageUrl} onChange={handle} />
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', cursor: 'pointer' }}>
                <input name="isBestSeller" type="checkbox" checked={form.isBestSeller} onChange={handle} style={{ width: 'auto', margin: 0 }} />
                Mark as Best Seller
              </label>
              <button className="btn" type="submit" disabled={saving}>{saving ? 'Saving...' : 'Add Item'}</button>
            </form>
          </div>

          {/* Menu Items List */}
          {loading ? <p>Loading menu...</p> : (
            <div className="grid-3">
              {menuItems.map(item => (
                <div key={item.id} className="glass" style={{ padding: '1.25rem', opacity: item.inStock ? 1 : 0.6 }}>
                  {item.imageUrl && <img src={item.imageUrl} alt={item.name} style={{ width: '100%', height: '140px', objectFit: 'cover', borderRadius: '8px', marginBottom: '0.75rem' }} />}
                  <h3 style={{ marginBottom: '0.25rem' }}>{item.name}</h3>
                  <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '0.5rem' }}>{item.category} · ${item.price.toFixed(2)}</p>
                  {item.isBestSeller && <span style={{ color: '#f43f5e', fontSize: '0.8rem' }}>⭐ Best Seller</span>}
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                    <button className={`btn ${item.inStock ? 'btn-secondary' : ''}`} style={{ flex: 1, padding: '0.4rem', fontSize: '0.8rem' }} onClick={() => toggleStock(item)}>
                      {item.inStock ? 'Mark Out of Stock' : 'Mark In Stock'}
                    </button>
                    <button className="btn btn-secondary" style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem', borderColor: '#ef4444', color: '#ef4444' }} onClick={() => deleteItem(item.id)}>
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Admin;
