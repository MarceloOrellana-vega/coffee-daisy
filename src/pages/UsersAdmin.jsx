import { useEffect, useMemo, useState } from 'react';
import { listUsers, blockUser, updateUser, deleteUser } from '../services/usersService';
import { register as authRegister } from '../services/authService';

function UsersAdmin() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState(null);

  // Formulario de creación
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('client');

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await listUsers();
      const list = Array.isArray(data) ? data : (data?.items || []);
      setUsers(list);
    } catch (err) {
      setError(err.message || 'Error cargando usuarios');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return users.filter((u) => `${u.email || ''} ${u.name || ''}`.toLowerCase().includes(q));
  }, [users, query]);

  const toggleBlock = async (u) => {
    try {
      await blockUser(u.id, !u.blocked, { name: u.name || "", email: u.email || "" });
      fetchUsers();
    } catch (err) {
      setError(err.message || 'Error actualizando usuario');
    }
  };

  const setRole = async (u, role) => {
    try {
      await updateUser(u.id, { role, name: u.name || "", email: u.email || "" });
      fetchUsers();
    } catch (err) {
      setError(err.message || 'Error actualizando rol');
    }
  };

  const removeUser = async (u) => {
    try {
      await deleteUser(u.id);
      fetchUsers();
    } catch (err) {
      setError(err.message || 'Error eliminando usuario');
    }
  };

  const createUser = async () => {
    setError(null);
    setNotice(null);
    if (!newEmail || !newPassword) {
      setError('Email y contraseña son obligatorios.');
      return;
    }
    try {
      const created = await authRegister(newEmail, newPassword, newName);
      // Ajustar rol y nombre si el signup no los fija
      const id = created?.id || created?.user?.id;
      if (id) {
        try { await updateUser(id, { role: newRole, name: newName }); } catch (_) {}
      }
      setNotice('Usuario creado');
      setNewEmail('');
      setNewPassword('');
      setNewName('');
      setNewRole('client');
      fetchUsers();
    } catch (err) {
      setError(err.message || 'Error creando usuario');
    }
  };

  return (
    <div className="container mt-4">
      <h2>Usuarios</h2>
      <div className="d-flex align-items-center gap-2 mb-3">
        <input className="form-control" placeholder="Buscar por correo o nombre" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <div className="card mb-3">
        <div className="card-body">
          <h5 className="card-title">Crear nuevo usuario</h5>
          <div className="row g-2">
            <div className="col-md-4">
              <input className="form-control" placeholder="Email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} />
            </div>
            <div className="col-md-4">
              <input type="password" className="form-control" placeholder="Contraseña" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
            </div>
            <div className="col-md-4">
              <input className="form-control" placeholder="Nombre (opcional)" value={newName} onChange={(e) => setNewName(e.target.value)} />
            </div>
            <div className="col-md-3">
              <select className="form-select" value={newRole} onChange={(e) => setNewRole(e.target.value)}>
                <option value="client">client</option>
                <option value="admin">admin</option>
              </select>
            </div>
            <div className="col-md-3">
              <button className="btn btn-primary w-100" onClick={createUser}>Crear usuario</button>
            </div>
          </div>
        </div>
      </div>
      {loading ? (
        <p>Cargando usuarios...</p>
      ) : filtered.length === 0 ? (
        <p>No hay usuarios para mostrar.</p>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>ID</th>
                <th>Correo</th>
                <th>Nombre</th>
                <th>Rol</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.email}</td>
                  <td>{u.name || '-'}</td>
                  <td>
                    <select className="form-select form-select-sm" value={(u.role || 'client')} onChange={(e) => setRole(u, e.target.value)}>
                      <option value="client">client</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td>
                    <span className={`badge ${u.blocked ? 'bg-danger' : 'bg-success'}`}>{u.blocked ? 'Bloqueado' : 'Activo'}</span>
                  </td>
                  <td className="d-flex gap-2">
                    <button className="btn btn-sm btn-outline-warning" onClick={() => toggleBlock(u)}>{u.blocked ? 'Desbloquear' : 'Bloquear'}</button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => removeUser(u)}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {error && <div className="alert alert-danger mt-3">{error}</div>}
      {notice && <div className="alert alert-success mt-3">{notice}</div>}
    </div>
  );
}

export default UsersAdmin;