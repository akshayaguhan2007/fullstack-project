import { useState, useEffect } from 'react';

function Landing({ addToCart }) {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    fetch('http://localhost:5000/api/menu')
      .then(res => res.json())
      .then(data => {
        setMenuItems(data);
        const cats = ['All', ...new Set(data.map(i => i.category))];
        setCategories(cats);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filtered = activeCategory === 'All' ? menuItems : menuItems.filter(i => i.category === activeCategory);

  return (
    <div>
      <section className="hero animate-fade-in">
        <h1>Delicious Food, Delivered Fast</h1>
        <p>Experience the best gourmet meals cooked by top chefs, delivered right to your doorstep.</p>
        <a href="#menu" className="btn" style={{ padding: '1rem 3rem', fontSize: '1.2rem' }}>Explore Menu</a>
      </section>

      <section className="container" style={{ paddingBottom: '4rem' }} id="menu">
        <h2 style={{ fontSize: '2.5rem', marginBottom: '1.5rem', textAlign: 'center' }}>Our Menu</h2>

        {/* Category Tabs */}
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '2rem' }}>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={activeCategory === cat ? 'btn' : 'btn btn-secondary'}
              style={{ padding: '0.4rem 1.2rem', fontSize: '0.9rem' }}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <p style={{ textAlign: 'center' }}>Loading delicious items...</p>
        ) : filtered.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#94a3b8' }}>No items in this category yet.</p>
        ) : (
          <div className="grid-3">
            {filtered.map(item => (
              <div key={item.id} className="glass menu-card" style={{ opacity: item.inStock ? 1 : 0.5 }}>
                <div style={{ position: 'relative' }}>
                  {item.imageUrl && <img src={item.imageUrl} alt={item.name} />}
                  {item.isBestSeller && (
                    <span style={styles.badge}>⭐ Best Seller</span>
                  )}
                  {!item.inStock && (
                    <span style={{ ...styles.badge, background: '#64748b' }}>Out of Stock</span>
                  )}
                </div>
                <div className="menu-card-content">
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                  <div className="menu-card-footer">
                    <span className="price">${item.price.toFixed(2)}</span>
                    <button
                      className="btn btn-secondary"
                      onClick={() => addToCart(item)}
                      disabled={!item.inStock}
                    >
                      {item.inStock ? 'Add to Cart' : 'Unavailable'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

const styles = {
  badge: {
    position: 'absolute', top: 10, left: 10,
    background: '#f43f5e', color: 'white',
    padding: '0.2rem 0.6rem', borderRadius: '9999px',
    fontSize: '0.75rem', fontWeight: '700'
  }
};

export default Landing;
