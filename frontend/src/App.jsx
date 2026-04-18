import { Routes, Route } from 'react-router-dom';
import { useState } from 'react';
import Landing from './pages/Landing';
import Admin from './pages/Admin';
import Header from './components/Header';
import AuthModal from './components/AuthModal';
import OrderTracker from './components/OrderTracker';
import { useAuth } from './context/AuthContext';

function App() {
  const { user } = useAuth();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [showAuth, setShowAuth] = useState(false);
  const [trackedOrder, setTrackedOrder] = useState(null);

  const addToCart = (item) => {
    setCartItems(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const removeFromCart = (id) => setCartItems(prev => prev.filter(i => i.id !== id));
  const cartTotal = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const checkout = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: user?.name || 'Guest',
          customerEmail: user?.email || 'guest@example.com',
          userId: user?.id || null,
          total: parseFloat(cartTotal.toFixed(2)),
          items: cartItems.map(i => ({ menuItemId: i.id, quantity: i.quantity }))
        })
      });
      if (res.ok) {
        const order = await res.json();
        setCartItems([]);
        setIsCartOpen(false);
        setTrackedOrder(order);
      } else {
        alert('Failed to place order.');
      }
    } catch {
      alert('Error placing order. Is the backend running?');
    }
  };

  return (
    <>
      <Header
        toggleCart={() => setIsCartOpen(o => !o)}
        cartCount={cartItems.reduce((acc, i) => acc + i.quantity, 0)}
        onLoginClick={() => setShowAuth(true)}
      />

      <Routes>
        <Route path="/" element={<Landing addToCart={addToCart} />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>

      {/* Auth Modal */}
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}

      {/* Order Tracker */}
      {trackedOrder && (
        <OrderTracker
          orderId={trackedOrder.id}
          initialStatus={trackedOrder.status}
          onClose={() => setTrackedOrder(null)}
        />
      )}

      {/* Cart Overlay */}
      <div className={`cart-overlay ${isCartOpen ? 'open' : ''}`}>
        <div className="cart-header">
          <h2>Your Cart</h2>
          <button className="cart-close" onClick={() => setIsCartOpen(false)}>&times;</button>
        </div>
        <div className="cart-items">
          {cartItems.length === 0 ? <p>Your cart is empty.</p> : cartItems.map(item => (
            <div key={item.id} className="cart-item">
              <div>
                <h4>{item.name}</h4>
                <p style={{ color: '#94a3b8' }}>${item.price.toFixed(2)} × {item.quantity}</p>
              </div>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => removeFromCart(item.id)}>Remove</button>
            </div>
          ))}
        </div>
        <div className="cart-footer">
          <h3>Total: ${cartTotal.toFixed(2)}</h3>
          <button className="btn" style={{ width: '100%', marginTop: '1rem' }} onClick={checkout} disabled={cartItems.length === 0}>
            Place Order
          </button>
        </div>
      </div>
    </>
  );
}

export default App;
