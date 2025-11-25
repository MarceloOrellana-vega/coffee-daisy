import { Link } from 'react-router-dom';
import styles from './Footer.module.css';

function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.footerContent}>
          {/* About Section */}
          <div className={styles.column}>
            <h3 className={styles.columnTitle}>Sobre Coffee Daisy</h3>
            <p className={styles.aboutText}>
              Nos dedicamos a traer los mejores granos de café de especialidad directamente a tu taza. 
              Calidad, sostenibilidad y pasión en cada sorbo.
            </p>
            <div className={styles.socialLinks}>
              <a href="#" className={styles.socialIcon} aria-label="Facebook"><i className="bi bi-facebook"></i></a>
              <a href="#" className={styles.socialIcon} aria-label="Instagram"><i className="bi bi-instagram"></i></a>
              <a href="#" className={styles.socialIcon} aria-label="Twitter"><i className="bi bi-twitter-x"></i></a>
            </div>
          </div>

          {/* Quick Links */}
          <div className={styles.column}>
            <h3 className={styles.columnTitle}>Enlaces Rápidos</h3>
            <ul className={styles.linkList}>
              <li className={styles.linkItem}><Link to="/" className={styles.link}>Inicio</Link></li>
              <li className={styles.linkItem}><Link to="/products" className={styles.link}>Productos</Link></li>
              <li className={styles.linkItem}><Link to="/blog" className={styles.link}>Blog</Link></li>
              <li className={styles.linkItem}><Link to="/contact" className={styles.link}>Contacto</Link></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className={styles.column}>
            <h3 className={styles.columnTitle}>Contacto</h3>
            <ul className={styles.contactInfo}>
              <li className={styles.contactItem}>
                <i className={`bi bi-geo-alt-fill ${styles.contactIcon}`}></i>
                <span>Av. Siempre Viva 123,<br />Santiago, Chile</span>
              </li>
              <li className={styles.contactItem}>
                <i className={`bi bi-telephone-fill ${styles.contactIcon}`}></i>
                <span>+56 9 1234 5678</span>
              </li>
              <li className={styles.contactItem}>
                <i className={`bi bi-envelope-fill ${styles.contactIcon}`}></i>
                <span>contacto@coffeedaisy.cl</span>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className={styles.column}>
            <h3 className={styles.columnTitle}>Newsletter</h3>
            <p className={styles.aboutText}>Suscríbete para recibir ofertas exclusivas y novedades.</p>
            <form className={styles.newsletterForm} onSubmit={(e) => e.preventDefault()}>
              <input 
                type="email" 
                placeholder="Tu email" 
                className={styles.newsletterInput}
                required 
              />
              <button type="submit" className={styles.newsletterButton}>
                <i className="bi bi-send-fill"></i>
              </button>
            </form>
          </div>
        </div>

        <div className={styles.copyright}>
          <p>&copy; {new Date().getFullYear()} Coffee Daisy. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
