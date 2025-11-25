import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { listProducts, createProduct, updateProduct, deleteProduct } from '../services/productsService';

function Dashboard() {
  const [products, setProducts] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [search, setSearch] = useState('');
  const [loadingUser, setLoadingUser] = useState(true);
  const [error, setError] = useState(null);
  const auth = useAuth();
  const user = auth?.user || null;
  const isAdmin = (user?.role === 'admin');

  // Estados para edición
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editStock, setEditStock] = useState('');
  const [editImageFiles, setEditImageFiles] = useState([]);
  const [imageFiles, setImageFiles] = useState([]);

  useEffect(() => {
    setLoadingUser(false);
    if (user) fetchProducts();
  }, [user?.id]);

  const fetchProducts = async () => {
    try {
      setError(null);
      const data = await listProducts();
      // Si el esquema tiene owner, filtramos aquí por user.id
      const list = Array.isArray(data) ? data : [];
      if (isAdmin) {
        setProducts(list);
      } else {
        setProducts(user?.id ? list.filter(p => (p.owner ?? p.user_id) === user.id) : list);
      }
    } catch (err) {
      setError(err.message || 'Error cargando productos');
    }
  };

  const handleAddProduct = async () => {
    if (!name) return alert('El nombre es obligatorio');

    // Validaciones de imágenes (múltiples)
    if (imageFiles?.length) {
      for (const file of imageFiles) {
        if (!file.type?.startsWith('image/')) {
          alert('El archivo seleccionado no es una imagen.');
          return;
        }
        if (file.size > 10 * 1024 * 1024) {
          alert('Una imagen supera el límite de 10MB.');
          return;
        }
      }
    }
    try {
      await createProduct({
        name,
        description,
        price: parseFloat(price),
        stock: parseInt(stock),
        owner: user?.id,
        images: imageFiles,
      });
    } catch (err) {
      console.error('Error al agregar producto:', err.message);
      alert(err.message || 'Error al agregar producto');
      return;
    }

    // Limpiar campos y recargar productos
    setName('');
    setDescription('');
    setPrice('');
    setStock('');
    setImageFiles([]);
    fetchProducts();
  };

  const handleSearch = async () => {
    try {
      const data = await listProducts({ q: search });
      const list = Array.isArray(data) ? data : [];
      if (isAdmin) {
        setProducts(list);
      } else {
        setProducts(user?.id ? list.filter(p => (p.owner ?? p.user_id) === user.id) : list);
      }
    } catch (err) {
      console.error('Error en búsqueda:', err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteProduct(id);
      fetchProducts();
    } catch (err) {
      console.error('Error al eliminar:', err.message);
      alert(err.message || 'Error al eliminar');
    }
  };

  const startEdit = (product) => {
    setEditingId(product.id);
    setEditName(product.name);
    setEditDescription(product.description);
    setEditPrice(product.price);
    setEditStock(product.stock);
    setEditImageFiles([]);
  };

  const handleUpdate = async () => {
    try {
      await updateProduct(editingId, {
        name: editName,
        description: editDescription,
        price: parseFloat(editPrice),
        stock: parseInt(editStock),
        images: editImageFiles,
      });
      setEditingId(null);
      fetchProducts();
    } catch (err) {
      console.error('Error al actualizar:', err.message);
      alert(err.message || 'Error al actualizar');
    }
  };

  if (loadingUser) return <p>Cargando...</p>;
  if (!user) return <p>No has iniciado sesión</p>;

  return (
    <div className="container mt-4">
      <h2>{isAdmin ? 'Panel de Administración' : 'Mis Productos'}</h2>
      {error && <div className="alert alert-danger">{error}</div>}

      {/* Formulario de creación */}
      <div className="mb-4">
        <input
          className="form-control mb-2"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nombre del producto"
        />
        <textarea
          className="form-control mb-2"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Descripción"
        />
        <input
          className="form-control mb-2"
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="Precio"
        />
        <input
          className="form-control mb-2"
          type="number"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          placeholder="Stock"
        />
        <input
          type="file"
          className="form-control mb-2"
          accept="image/*"
          multiple
          onChange={(e) => setImageFiles(Array.from(e.target.files || []))}
        />
        {imageFiles?.length > 0 && (
          <div className="small text-muted mb-2">
            Imágenes seleccionadas: {imageFiles.length}
          </div>
        )}
        <button className="btn btn-primary" onClick={handleAddProduct}>
          Agregar
        </button>
      </div>

      {/* Búsqueda */}
      <div className="mb-4">
        <input
          className="form-control mb-2"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nombre"
        />
        <button className="btn btn-secondary" onClick={handleSearch}>
          Buscar
        </button>
      </div>

      {/* Lista de productos */}
      <ul className="list-group">
        {products.map((p) => (
          <li className="list-group-item" key={p.id}>
            {editingId === p.id ? (
              <>
                <input
                  className="form-control mb-1"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                />
                <textarea
                  className="form-control mb-1"
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                />
                <input
                  className="form-control mb-1"
                  type="number"
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                />
                <input
                  className="form-control mb-1"
                  type="number"
                  value={editStock}
                  onChange={(e) => setEditStock(e.target.value)}
                />
                <div className="mb-2">
                    <label className="small text-muted">Agregar imágenes extra:</label>
                    <input
                        type="file"
                        className="form-control form-control-sm"
                        accept="image/*"
                        multiple
                        onChange={(e) => setEditImageFiles(Array.from(e.target.files || []))}
                    />
                </div>
                <button
                  className="btn btn-success btn-sm me-2"
                  onClick={handleUpdate}
                >
                  Guardar
                </button>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setEditingId(null)}
                >
                  Cancelar
                </button>
              </>
            ) : (
              <>
                {/* Mostrar imagen si existe */}
                {p.images && p.images.length > 0 ? (
                  <div className="d-flex gap-2 mb-2 overflow-auto">
                    {p.images.map((img, idx) => (
                      <img
                        key={idx}
                        src={img.url || img.path || img}
                        alt={p.name}
                        style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '4px' }}
                      />
                    ))}
                  </div>
                ) : (p.images && p.images.length > 0) || p.image_url ? (
                  <img
                    src={(p.images && p.images[0]?.url) || (p.images && p.images[0]) || p.image_url}
                    alt={p.name}
                    style={{ width: '150px', height: 'auto', marginBottom: '10px' }}
                  />
                ) : null}
                <strong>{p.name}</strong>
                <br />
                {p.description}
                <br />
                <span>💵 Precio: ${p.price}</span>
                <br />
                <span>📦 Stock: {p.stock}</span>
                <br />
                <button
                  className="btn btn-warning btn-sm me-2 mt-2"
                  onClick={() => startEdit(p)}
                >
                  Editar
                </button>
                <button
                  className="btn btn-danger btn-sm mt-2"
                  onClick={() => handleDelete(p.id)}
                >
                  Eliminar
                </button>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Dashboard;
