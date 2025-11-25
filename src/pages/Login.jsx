import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import bgImage from '../assets/login.jpg';
import "../App.css";

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const auth = useAuth();

  const handleLogin = async () => {
    setError(null);

    if (!email.trim() || !password.trim()) {
      setError('Por favor completa todos los campos.');
      return;
    }

    setLoading(true);
    try {
      const res = await auth.login(email, password);
      const role = res?.role || auth?.user?.role || 'client';
      if (role === 'admin') navigate('/dashboard');
      else navigate('/products');
    } catch (err) {
      setError(err.message || 'Correo o contraseña incorrectos.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home-hero-container">
      <img className="video-background" src={bgImage} alt="fondo de login" />
      <div className="overlay"></div>

      <div className="position-absolute top-50 start-50 translate-middle hero-content login-card">
        <h3 className="text-center mb-4 fw-bold">Iniciar Sesión</h3>

        {error && <div className="alert alert-danger">{error}</div>}

        <div className="form-group mb-3">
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

        <div className="form-group mb-4">
          <label htmlFor="password" className="form-label">Contraseña</label>
          <input
            id="password"
            className="form-control"
            type="password"
            placeholder="Tu contraseña"
            value={password}
            onChange={e => setPassword(e.target.value)}
            disabled={loading}
          />
        </div>

        <button
          className="btn btn-primary w-100"
          onClick={handleLogin}
          disabled={loading}
        >
          {loading ? 'Ingresando...' : 'Ingresar'}
        </button>
      </div>
    </div>
  );
}

export default Login;
