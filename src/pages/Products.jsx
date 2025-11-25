import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { listProducts } from '../services/productsService';

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [sortOrder, setSortOrder] = useState(''); // '' | 'asc' | 'desc'
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const cart = useCart();

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const list = await listProducts();
      setProducts(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error('Error cargando productos:', err);
      setError(err.message || 'Error cargando productos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const filtered = products.filter((p) => {
    const name = p.name ?? p.title ?? '';
    const desc = p.description ?? p.details ?? '';
    const text = `${name} ${desc}`.toLowerCase();
    return text.includes(query.toLowerCase());
  }).sort((a, b) => {
    if (!sortOrder) return 0;
    const priceA = Number(a.price ?? a.amount ?? 0);
    const priceB = Number(b.price ?? b.amount ?? 0);
    return sortOrder === 'asc' ? priceA - priceB : priceB - priceA;
  });

  const handleImageError = () => {
    // En Xano, asumimos imágenes como URLs públicas; si falla, mostramos placeholder.
  };

  const addToCart = (p) => {
    cart.addItem({ id: p.id, name: p.name || p.title, price: p.price ?? p.amount, image_url: p.image_url || p.image }, 1);
    setNotice('Producto agregado al carrito.');
    setTimeout(() => setNotice(null), 2000);
  };

  return (
    <div className="container mt-4">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h2 className="m-0">Productos</h2>
        <div className="d-flex">
            <input
            className="form-control"
            style={{ maxWidth: 280 }}
            placeholder="Buscar productos..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            />
            <select
            className="form-select ms-2"
            style={{ maxWidth: 200 }}
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            >
            <option value="">Ordenar por...</option>
            <option value="asc">Precio: Menor a Mayor</option>
            <option value="desc">Precio: Mayor a Menor</option>
            </select>
        </div>
      </div>

      {loading ? (
        <p>Cargando productos...</p>
      ) : filtered.length === 0 ? (
        <p>No hay productos para mostrar.</p>
      ) : (
        <div className="row row-cols-1 row-cols-md-3 g-4">
          {filtered.map((p) => (
            <div className="col" key={p.id}>
              <div className="card h-100 shadow-sm">
                {p.images && p.images.length > 1 ? (
                  <div id={`carousel-${p.id}`} className="carousel slide" data-bs-ride="carousel">
                    <div className="carousel-inner">
                      {p.images.map((img, idx) => (
                        <div className={`carousel-item ${idx === 0 ? 'active' : ''}`} key={idx}>
                          <Link to={`/product/${p.id}`}>
                            <img
                              src={img.url || img.path || img}
                              className="d-block w-100"
                              alt={p.name}
                              style={{ objectFit: 'cover', height: 200 }}
                              onError={handleImageError}
                            />
                          </Link>
                        </div>
                      ))}
                    </div>
                    <button className="carousel-control-prev" type="button" data-bs-target={`#carousel-${p.id}`} data-bs-slide="prev">
                      <span className="carousel-control-prev-icon" aria-hidden="true"></span>
                      <span className="visually-hidden">Anterior</span>
                    </button>
                    <button className="carousel-control-next" type="button" data-bs-target={`#carousel-${p.id}`} data-bs-slide="next">
                      <span className="carousel-control-next-icon" aria-hidden="true"></span>
                      <span className="visually-hidden">Siguiente</span>
                    </button>
                  </div>
                ) : (
                  <Link to={`/product/${p.id}`} className="text-decoration-none">
                    {(p.images && p.images.length > 0) || p.image_url || p.image ? (
                      <img
                        src={(p.images && p.images[0]?.url) || (p.images && p.images[0]) || p.image_url || p.image}
                        alt={p.name || p.title || 'Producto'}
                        className="card-img-top"
                        style={{ objectFit: 'cover', height: 200, width: '100%' }}
                        onError={handleImageError}
                      />
                    ) : (
                      <div
                        className="bg-secondary text-white d-flex align-items-center justify-content-center"
                        style={{ height: 200 }}
                      >
                        Sin imagen
                      </div>
                    )}
                  </Link>
                )}
                <div className="card-body">
                  <Link to={`/product/${p.id}`} className="text-decoration-none text-dark">
                    <h5 className="card-title">{p.name || p.title}</h5>
                  </Link>
                  {(p.description || p.details) && (
                    <p className="card-text" style={{ minHeight: 48 }}>{p.description || p.details}</p>
                  )}
                  <div className="d-flex gap-3 align-items-center">
                    {typeof (p.price ?? p.amount) !== 'undefined' && (
                      <span className="badge bg-primary">$ {Number(p.price ?? p.amount).toFixed(2)}</span>
                    )}
                    {typeof p.stock !== 'undefined' && (
                      <span className="badge bg-dark">Stock: {p.stock}</span>
                    )}
                    <button className="btn btn-sm btn-success ms-auto" onClick={() => addToCart(p)}>Agregar al carrito</button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {error && <div className="alert alert-danger mt-3">{error}</div>}
      {notice && <div className="alert alert-success mt-3">{notice}</div>}
    </div>
  );
}

export default Products;