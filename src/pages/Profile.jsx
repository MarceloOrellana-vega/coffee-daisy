import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { updateUser } from '../services/usersService';
import { listOrders } from '../services/ordersService';

function Profile() {
  const [user, setUser] = useState(null);
  const auth = useAuth();

  useEffect(() => {
    setUser(auth?.user || null);
  }, [auth?.user]);

  // Forzar actualización al entrar al perfil
  useEffect(() => {
    auth.refreshMe?.();
  }, []);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
    }
  }, [user]);

  const save = async () => {
    setError(null);
    setNotice(null);
    if (!user) return;
    setLoading(true);
    try {
      const updated = await updateUser(user.id, { name, email });
      // refrescar en contexto si fuera necesario
      localStorage.setItem('auth', JSON.stringify({ token: auth.token, user: { ...user, ...updated } }));
      // intenta refrescar desde backend si hay endpoint /auth/me
      try { await auth.refreshMe?.(); } catch (_) {}
      setNotice('Perfil actualizado');
    } catch (err) {
      setError(err.message || 'Error actualizando perfil');
    } finally {
      setLoading(false);
    }
  };

  const refreshProfile = async () => {
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      const success = await auth.refreshMe?.();
      if (success) {
        setNotice('Perfil sincronizado correctamente');
      } else {
        setError('No se pudo sincronizar el perfil');
      }
    } catch (err) {
      setError('Error sincronizando perfil');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-4">
      <h2>Mi Perfil</h2>
      {user ? (
        <div className="mt-3" style={{ maxWidth: 480 }}>
          <div className="mb-2"><strong>ID:</strong> {user.id}</div>
          <div className="mb-3">
            <label className="form-label">Nombre</label>
            <input className="form-control" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="mb-3">
            <label className="form-label">Email</label>
            <input type="email" className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="mb-3"><strong>Rol:</strong> {user.role || 'client'}</div>
          <div className="d-flex gap-2">
            <button className="btn btn-primary" onClick={save} disabled={loading}>{loading ? 'Guardando...' : 'Guardar cambios'}</button>
            <button className="btn btn-outline-secondary" onClick={refreshProfile} disabled={loading} title="Sincronizar datos del servidor">
              🔄 Actualizar
            </button>
          </div>
          {notice && <div className="alert alert-success mt-3">{notice}</div>}
          {error && <div className="alert alert-danger mt-3">{error}</div>}
        </div>
      ) : (
        <p>No estás logueado.</p>
      )}

      {user && <UserOrders userId={user.id} />}
    </div>
  );
}

function UserOrders({ userId }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  // listOrders is imported at the top level

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        // Asumiendo que listOrders puede filtrar por user_id, si no, habría que filtrar en cliente
        // Xano suele permitir ?user_id=X
        const all = await listOrders({ user_id: userId });
        // Si la API no filtra, filtramos aquí:
        const myOrders = Array.isArray(all) ? all.filter(o => o.user_id === userId) : [];
        setOrders(myOrders);
      } catch (err) {
        console.error('Error fetching orders:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [userId]);

  if (loading) return <div className="mt-5"><p>Cargando pedidos...</p></div>;
  if (orders.length === 0) return <div className="mt-5"><h4>Mis Pedidos</h4><p>No tienes pedidos aún.</p></div>;

  return (
    <div className="mt-5">
      <h4>Mis Pedidos</h4>
      <div className="table-responsive">
        <table className="table table-striped">
          <thead>
            <tr>
              <th>ID</th>
              <th>Fecha</th>
              <th>Total</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(o => (
              <tr key={o.id}>
                <td>#{o.id}</td>
                <td>{new Date(o.created_at || Date.now()).toLocaleDateString()}</td>
                <td>$ {Number(o.total_price).toFixed(2)}</td>
                <td>
                  <span className={`badge bg-${o.status === 'pending' ? 'warning' : o.status === 'approved' ? 'success' : 'danger'}`}>
                    {o.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Profile;
