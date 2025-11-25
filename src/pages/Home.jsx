import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import introVideo from "../assets/intro.mp4";
import { listProducts } from "../services/productsService";
import Newsletter from "../components/Newsletter";
import styles from "./Home.module.css";

function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const products = await listProducts();
        console.log('Featured products loaded:', products);
        // Mostrar los primeros 3 productos como destacados
        setFeaturedProducts(products.slice(0, 3));
      } catch (err) {
        console.error('Error loading featured products:', err);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <>
      {/* 🎥 Hero con video */}
      <div className={styles.heroContainer}>
        <video className={styles.heroVideo} src={introVideo} autoPlay muted loop playsInline />
        <div className={styles.heroOverlay}></div>

        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>
            Bienvenido a <span className={styles.brandText}>Coffee Daisy</span>
          </h1>
          <p className={styles.heroSubtitle}>
            El mejor café artesanal, directo a tu puerta
          </p>
          <Link to="/products" className={styles.heroCta}>
            Ver Productos
          </Link>
        </div>
      </div>

      {/* ✨ Características */}
      <section className={styles.featuresSection}>
        <div className="container-fluid" style={{ maxWidth: '1600px' }}>
          <h2 className={styles.sectionTitle}>¿Por qué Coffee Daisy?</h2>
          <div className="row g-4 justify-content-center">
            <div className="col-md-4">
              <div className={`card h-100 border-0 shadow-sm text-center p-4 ${styles.featureCard}`}>
                <div className="mb-3">
                  <i className={`bi bi-cup-hot ${styles.featureIcon}`}></i>
                </div>
                <h5 className="card-title fw-bold">Café Premium</h5>
                <p className="card-text text-muted">
                  Granos seleccionados de las mejores regiones cafeteras del mundo
                </p>
              </div>
            </div>
            <div className="col-md-4">
              <div className={`card h-100 border-0 shadow-sm text-center p-4 ${styles.featureCard}`}>
                <div className="mb-3">
                  <i className={`bi bi-truck ${styles.featureIcon}`}></i>
                </div>
                <h5 className="card-title fw-bold">Envío Rápido</h5>
                <p className="card-text text-muted">
                  Recibe tu pedido en la puerta de tu casa en tiempo récord
                </p>
              </div>
            </div>
            <div className="col-md-4">
              <div className={`card h-100 border-0 shadow-sm text-center p-4 ${styles.featureCard}`}>
                <div className="mb-3">
                  <i className={`bi bi-award ${styles.featureIcon}`}></i>
                </div>
                <h5 className="card-title fw-bold">Calidad Garantizada</h5>
                <p className="card-text text-muted">
                  100% satisfacción garantizada o te devolvemos tu dinero
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 🌟 Productos Destacados */}
      {featuredProducts.length > 0 && (
        <section className={styles.productsSection}>
          <div className="container-fluid" style={{ maxWidth: '1600px' }}>
            <h2 className={styles.sectionTitle}>Productos Destacados</h2>
            <div className="row g-4 justify-content-center">
              {featuredProducts.map((product) => {
                return (
                  <div key={product.id} className="col-md-4">
                    <div className={`card h-100 shadow-sm ${styles.productCard}`}>
                      {/* Carrusel de imágenes */}
                      {product.images && product.images.length > 0 ? (
                        <div id={`carousel-home-${product.id}`} className="carousel slide" data-bs-ride="carousel">
                          <div className="carousel-inner">
                            {product.images.map((img, idx) => (
                              <div className={`carousel-item ${idx === 0 ? 'active' : ''}`} key={idx}>
                                <img
                                  src={img.url || img.path || img}
                                  className={`d-block w-100 ${styles.productImage}`}
                                  alt={product.name}
                                  onError={(e) => {
                                    console.error('Image failed to load:', img);
                                    e.target.style.display = 'none';
                                  }}
                                />
                              </div>
                            ))}
                          </div>
                          {product.images.length > 1 && (
                            <>
                              <button className="carousel-control-prev" type="button" data-bs-target={`#carousel-home-${product.id}`} data-bs-slide="prev">
                                <span className="carousel-control-prev-icon" aria-hidden="true"></span>
                                <span className="visually-hidden">Anterior</span>
                              </button>
                              <button className="carousel-control-next" type="button" data-bs-target={`#carousel-home-${product.id}`} data-bs-slide="next">
                                <span className="carousel-control-next-icon" aria-hidden="true"></span>
                                <span className="visually-hidden">Siguiente</span>
                              </button>
                            </>
                          )}
                        </div>
                      ) : (
                        <div className={styles.productImage} style={{ height: '250px', background: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <span className="text-muted">Sin imagen</span>
                        </div>
                      )}
                      <div className="card-body">
                        <h5 className="card-title fw-bold">{product.name}</h5>
                        <p className="card-text text-muted">{product.description}</p>
                        <div className="d-flex justify-content-between align-items-center mt-3">
                          <span className="h5 mb-0 text-success fw-bold">${Number(product.price).toFixed(2)}</span>
                          <Link to={`/product/${product.id}`} className="btn btn-sm btn-outline-primary">
                            Ver más
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="text-center mt-5">
              <Link to="/products" className="btn btn-primary btn-lg px-5 shadow">
                Ver Todos los Productos
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* 📖 Sobre Nosotros */}
      <section className={styles.aboutSection}>
        <div className="container-fluid" style={{ maxWidth: '1600px' }}>
          <div className="row align-items-center">
            <div className="col-md-6 mb-4 mb-md-0">
              <h2 className="mb-4 fw-bold">Sobre Coffee Daisy</h2>
              <p className="lead">
                Desde 2020, Coffee Daisy ha sido tu destino de confianza para el mejor café artesanal.
              </p>
              <p>
                Nos apasiona ofrecer granos de café cuidadosamente seleccionados y tostados a la perfección. 
                Cada taza cuenta una historia de dedicación, calidad y amor por el café.
              </p>
              <p>
                Trabajamos directamente con productores locales para garantizar prácticas sostenibles 
                y un comercio justo, porque creemos que un gran café comienza con grandes relaciones.
              </p>
            </div>
            <div className="col-md-6">
              <div className={styles.valuesBox}>
                <h4 className="mb-3 fw-bold">Nuestros Valores</h4>
                <ul className="list-unstyled">
                  <li className={`mb-3 ${styles.valueItem}`}>
                    <i className="bi bi-check-circle-fill text-warning me-2"></i>
                    Calidad sin compromisos
                  </li>
                  <li className={`mb-3 ${styles.valueItem}`}>
                    <i className="bi bi-check-circle-fill text-warning me-2"></i>
                    Sostenibilidad ambiental
                  </li>
                  <li className={`mb-3 ${styles.valueItem}`}>
                    <i className="bi bi-check-circle-fill text-warning me-2"></i>
                    Comercio justo
                  </li>
                  <li className={`mb-3 ${styles.valueItem}`}>
                    <i className="bi bi-check-circle-fill text-warning me-2"></i>
                    Pasión por el café
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 📧 Newsletter */}
      <Newsletter />

      {/* 🎯 Call to Action Final */}
      <section className={styles.ctaSection}>
        <div className="container-fluid text-white text-center" style={{ maxWidth: '1600px' }}>
          <h2 className="mb-3 fw-bold">¿Listo para disfrutar del mejor café?</h2>
          <p className="lead mb-4">
            Explora nuestra selección y encuentra tu mezcla perfecta
          </p>
          <Link to="/products" className={styles.ctaButton}>
            Comprar Ahora
          </Link>
        </div>
      </section>
    </>
  );
}

export default Home;
