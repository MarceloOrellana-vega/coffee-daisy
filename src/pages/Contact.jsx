import { useState } from 'react';
import styles from './Contact.module.css';

function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Aquí iría la lógica real de envío
    console.log('Formulario enviado:', formData);
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className={styles.contactSection}>
      <div className="container">
        <h1 className={styles.sectionTitle}>Contáctanos</h1>

        <div className="row g-5 mb-5">
          {/* Información de Contacto */}
          <div className="col-md-4">
            <div className="d-flex flex-column gap-4">
              <div className={styles.infoCard}>
                <div className={styles.iconWrapper}>
                  <i className={`bi bi-geo-alt-fill ${styles.icon}`}></i>
                </div>
                <h4 className={styles.infoTitle}>Nuestra Ubicación</h4>
                <p className={styles.infoText}>
                  Av. Siempre Viva 123<br />
                  Providencia, Santiago<br />
                  Chile
                </p>
              </div>

              <div className={styles.infoCard}>
                <div className={styles.iconWrapper}>
                  <i className={`bi bi-telephone-fill ${styles.icon}`}></i>
                </div>
                <h4 className={styles.infoTitle}>Llámanos</h4>
                <p className={styles.infoText}>
                  +56 9 1234 5678<br />
                  Lunes a Viernes: 9am - 6pm
                </p>
              </div>

              <div className={styles.infoCard}>
                <div className={styles.iconWrapper}>
                  <i className={`bi bi-envelope-fill ${styles.icon}`}></i>
                </div>
                <h4 className={styles.infoTitle}>Escríbenos</h4>
                <p className={styles.infoText}>
                  contacto@coffeedaisy.cl<br />
                  ventas@coffeedaisy.cl
                </p>
              </div>
            </div>
          </div>

          {/* Formulario */}
          <div className="col-md-8">
            <div className={styles.formCard}>
              <h3 className="mb-4 fw-bold">Envíanos un Mensaje</h3>
              {submitted && (
                <div className="alert alert-success mb-4">
                  ¡Gracias por tu mensaje! Te responderemos a la brevedad.
                </div>
              )}
              <form onSubmit={handleSubmit}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className={styles.formLabel}>Nombre</label>
                    <input
                      type="text"
                      name="name"
                      className={styles.formControl}
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className={styles.formLabel}>Email</label>
                    <input
                      type="email"
                      name="email"
                      className={styles.formControl}
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="col-12">
                    <label className={styles.formLabel}>Asunto</label>
                    <input
                      type="text"
                      name="subject"
                      className={styles.formControl}
                      value={formData.subject}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="col-12">
                    <label className={styles.formLabel}>Mensaje</label>
                    <textarea
                      name="message"
                      rows="5"
                      className={styles.formControl}
                      value={formData.message}
                      onChange={handleChange}
                      required
                    ></textarea>
                  </div>
                  <div className="col-12 mt-4">
                    <button type="submit" className={styles.submitButton}>
                      Enviar Mensaje
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Mapa */}
        <div className={styles.mapContainer}>
          <iframe 
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3329.605868735666!2d-70.6125!3d-33.4372!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9662cf7095c7e39b%3A0x6c3c1c0a0f0f0f0f!2sCostanera%20Center!5e0!3m2!1ses!2scl!4v1620000000000!5m2!1ses!2scl" 
            width="100%" 
            height="100%" 
            style={{ border: 0 }} 
            allowFullScreen="" 
            loading="lazy"
            title="Mapa de Ubicación"
          ></iframe>
        </div>
      </div>
    </div>
  );
}

export default Contact;
