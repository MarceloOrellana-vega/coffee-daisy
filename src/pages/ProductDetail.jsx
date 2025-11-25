import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { listProducts } from '../services/productsService';
import { useCart } from '../context/CartContext';
import styles from './ProductDetail.module.css';

function ProductDetail() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const products = await listProducts();
        const found = products.find(p => p.id === Number(id));
        setProduct(found);
        
        // Simular productos relacionados (excluyendo el actual)
        const related = products.filter(p => p.id !== Number(id)).slice(0, 3);
        setRelatedProducts(related);
      } catch (error) {
        console.error("Error fetching product:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
    window.scrollTo(0, 0);
  }, [id]);

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>;
  if (!product) return <div className="text-center py-5"><h3>Producto no encontrado</h3><Link to="/products" className="btn btn-primary">Volver a Productos</Link></div>;

  const images = product.images && product.images.length > 0 
    ? product.images.map(img => img.url || img.path || img)
    : ['https://via.placeholder.com/500x500?text=No+Image'];

  return (
    <div className={styles.container}>
      <div className="container py-5">
        <nav aria-label="breadcrumb">
          <ol className="breadcrumb">
            <li className="breadcrumb-item"><Link to="/">Inicio</Link></li>
            <li className="breadcrumb-item"><Link to="/products">Productos</Link></li>
            <li className="breadcrumb-item active" aria-current="page">{product.name}</li>
          </ol>
        </nav>

        <div className="row g-5 mt-2">
          {/* Galería de Imágenes */}
          <div className="col-md-6">
            <div className={styles.mainImageWrapper}>
              <img src={images[selectedImage]} alt={product.name} className={styles.mainImage} />
            </div>
            {images.length > 1 && (
              <div className={styles.thumbnailGrid}>
                {images.map((img, idx) => (
                  <img 
                    key={idx} 
                    src={img} 
                    alt={`Thumbnail ${idx}`} 
                    className={`${styles.thumbnail} ${selectedImage === idx ? styles.activeThumbnail : ''}`}
                    onClick={() => setSelectedImage(idx)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Info del Producto */}
          <div className="col-md-6">
            <h1 className={styles.productTitle}>{product.name}</h1>
            <div className={styles.priceTag}>${Number(product.price).toFixed(2)}</div>
            
            <p className={styles.description}>{product.description}</p>
            
            <div className={styles.metaInfo}>
              <div className={styles.metaItem}>
                <i className="bi bi-globe-americas"></i>
                <span><strong>Origen:</strong> {product.origin || 'Selección Especial'}</span>
              </div>
              <div className={styles.metaItem}>
                <i className="bi bi-fire"></i>
                <span><strong>Tueste:</strong> {product.roast || 'Medio'}</span>
              </div>
              <div className={styles.metaItem}>
                <i className="bi bi-bag-check"></i>
                <span><strong>Stock:</strong> {product.stock > 0 ? 'Disponible' : 'Agotado'}</span>
              </div>
            </div>

            <div className="d-grid gap-2 mt-4">
              <button 
                className="btn btn-primary btn-lg"
                onClick={() => addToCart(product)}
                disabled={product.stock <= 0}
              >
                {product.stock > 0 ? 'Agregar al Carrito' : 'Sin Stock'}
              </button>
            </div>
          </div>
        </div>

        {/* Productos Relacionados */}
        {relatedProducts.length > 0 && (
          <div className="mt-5 pt-5 border-top">
            <h3 className="mb-4 fw-bold">También te podría gustar</h3>
            <div className="row g-4">
              {relatedProducts.map(p => (
                <div key={p.id} className="col-md-4">
                  <Link to={`/product/${p.id}`} className="text-decoration-none text-dark">
                    <div className="card h-100 border-0 shadow-sm product-card-hover">
                      <img 
                        src={p.images?.[0]?.url || 'https://via.placeholder.com/300'} 
                        className="card-img-top" 
                        alt={p.name}
                        style={{ height: '200px', objectFit: 'cover' }}
                      />
                      <div className="card-body">
                        <h5 className="card-title">{p.name}</h5>
                        <p className="card-text text-primary fw-bold">${Number(p.price).toFixed(2)}</p>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductDetail;
