import { useState } from 'react';

function Newsletter() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState(''); // 'success' | 'error' | ''
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validación básica
    if (!email || !email.includes('@')) {
      setStatus('error');
      setMessage('Por favor ingresa un email válido');
      return;
    }

    // Aquí podrías integrar con un servicio de email marketing
    // Por ahora solo simulamos el éxito
    try {
      // Simular llamada API
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setStatus('success');
      setMessage('¡Gracias por suscribirte! Pronto recibirás nuestras novedades.');
      setEmail('');
      
      // Limpiar mensaje después de 5 segundos
      setTimeout(() => {
        setStatus('');
        setMessage('');
      }, 5000);
    } catch (err) {
      setStatus('error');
      setMessage('Hubo un error. Por favor intenta de nuevo.');
    }
  };

  return (
    <section className="py-5" style={{ 
      background: 'linear-gradient(135deg, #6a4c3a 0%, #4a3428 100%)',
      color: 'white'
    }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8 text-center">
            <i className="bi bi-envelope-heart" style={{ fontSize: '3rem', marginBottom: '1rem' }}></i>
            <h2 className="mb-3 fw-bold">Suscríbete a Nuestro Newsletter</h2>
            <p className="lead mb-4">
              Recibe ofertas exclusivas, novedades y tips sobre café directamente en tu inbox
            </p>
            
            <form onSubmit={handleSubmit} className="row g-3 justify-content-center">
              <div className="col-md-8">
                <input
                  type="email"
                  className="form-control form-control-lg"
                  placeholder="tu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={status === 'success'}
                />
              </div>
              <div className="col-md-4">
                <button 
                  type="submit" 
                  className="btn btn-warning btn-lg w-100"
                  disabled={status === 'success'}
                >
                  Suscribirme
                </button>
              </div>
            </form>

            {message && (
              <div className={`alert ${status === 'success' ? 'alert-success' : 'alert-danger'} mt-3`} role="alert">
                {message}
              </div>
            )}

            <p className="mt-3 small opacity-75">
              <i className="bi bi-shield-check me-1"></i>
              No compartimos tu información. Puedes darte de baja en cualquier momento.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Newsletter;
