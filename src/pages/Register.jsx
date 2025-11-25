import { useState } from 'react';
import { register as xanoRegister } from '../services/authService';
import bgImage from '../assets/register.jpg'; // tu imagen de fondo
import "../App.css"; // asegúrate de tener los estilos

function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  const handleRegister = async () => {
    setMessage(null);
    setError(null);

    if (!email.trim() || !password.trim()) {
      setError('Por favor completa todos los campos.');
      return;
    }

    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setLoading(true);
    try {
      await xanoRegister(email, password);
      setMessage('¡Registro exitoso! Ahora puedes iniciar sesión.');
      setEmail('');
      setPassword('');
    } catch (err) {
      setError(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home-hero-container">
      <img className="video-background" src={bgImage} alt="fondo registro" />
      <div className="overlay"></div>

      <div className="position-absolute top-50 start-50 translate-middle text-center hero-content login-card">
        <h3 className="mb-4 fw-bold">Crear Cuenta</h3>

        {error && <div className="alert alert-danger">{error}</div>}
        {message && <div className="alert alert-success">{message}</div>}

        <div className="form-group mb-3 text-start">
          <label htmlFor="email" className="form-label">Correo electrónico</label>
          <input
            id="email"
            className="form-control"
            type="email"
            placeholder="correo@ejemplo.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            disabled={loading}
          />
        </div>

        <div className="form-group mb-4 text-start">
          <label htmlFor="password" className="form-label">Contraseña</label>
          <input
            id="password"
            className="form-control"
            type="password"
            placeholder="Mínimo 6 caracteres"
            value={password}
            onChange={e => setPassword(e.target.value)}
            disabled={loading}
          />
        </div>

        <button
          className="btn btn-primary w-100"
          onClick={handleRegister}
          disabled={loading}
        >
          {loading ? 'Registrando...' : 'Registrarse'}
        </button>
      </div>
    </div>
  );
}

export default Register;
