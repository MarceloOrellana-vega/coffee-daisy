import { useEffect, useState } from 'react';
import { listOrders, updateOrder, getOrderItems, deleteOrder } from '../services/ordersService';

function OrdersAdmin() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await listOrders();
      console.log('Raw orders data:', data);
      const list = Array.isArray(data) ? data : (data?.items || []);
      console.log('Orders list:', list);
      
      // Obtener lista de usuarios para mostrar nombres
      let usersMap = {};
      try {
        const { listUsers } = await import('../services/usersService');
        const users = await listUsers();
        usersMap = users.reduce((acc, u) => {
          acc[u.id] = u;
          return acc;
        }, {});
      } catch (err) {
        console.warn('Could not fetch users:', err);
      }
      
      // Para cada orden, intentar calcular el total desde los items si total_price es 0
      const enrichedOrders = await Promise.all(
        list.map(async (order) => {
          let enrichedOrder = { ...order };
          
          // Agregar información del usuario
          if (order.user_id && order.user_id !== 0 && usersMap[order.user_id]) {
            enrichedOrder.user = usersMap[order.user_id];
          }
          
          // Calcular total desde items si es necesario
          if (!order.total_price || order.total_price === 0) {
            try {
              const items = await getOrderItems(order.id);
              const calculatedTotal = items.reduce((sum, item) => {
                return sum + (item.price_at_purchase * item.quantity);
              }, 0);
              enrichedOrder.total_price = calculatedTotal;
              enrichedOrder.items = items;
            } catch (err) {
              enrichedOrder.items = [];
            }
          }
          
          return enrichedOrder;
        })
      );
      
      setOrders(enrichedOrders);
    } catch (err) {
      setError(err.message || 'Error cargando pedidos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  const setStatus = async (id, status) => {
    try {
      await updateOrder(id, { status });
      // Refrescar la lista automáticamente
      await fetchOrders();
    } catch (err) {
      setError(err.message || 'Error actualizando estado');
    }
  };

  const deleteOrderHandler = async (id) => {
    if (!confirm('¿Estás seguro de que quieres eliminar esta orden?')) {
      return;
    }
    try {
      await deleteOrder(id);
      // Refrescar la lista automáticamente
      await fetchOrders();
    } catch (err) {
      setError(err.message || 'Error eliminando orden');
    }
  };

  return (
    <div className="container mt-4">
      <h2>Órdenes / Pagos</h2>
      {loading ? (
        <p>Cargando pedidos...</p>
      ) : orders.length === 0 ? (
        <p>No hay pedidos.</p>
      ) : (
        <div className="table-responsive">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Usuario</th>
                <th>Total</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>{o.id}</td>
                  <td>
                    {o.user?.name || o.user?.email || (o.user_id && o.user_id !== 0 ? `ID: ${o.user_id}` : '-')}
                  </td>
                  <td>$ {Number(o.total_price ?? o.totalPrice ?? o.total ?? 0).toFixed(2)}</td>
                  <td>
                    <span className={`badge ${o.status === 'accepted' ? 'bg-success' : o.status === 'rejected' ? 'bg-danger' : 'bg-warning text-dark'}`}>{o.status || 'pending'}</span>
                  </td>
                  <td className="d-flex gap-2">
                    <button className="btn btn-sm btn-outline-success" onClick={() => setStatus(o.id, 'accepted')}>Aceptar (enviado)</button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => setStatus(o.id, 'rejected')}>Rechazar</button>
                    <button className="btn btn-sm btn-outline-secondary" onClick={() => deleteOrderHandler(o.id)}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {error && <div className="alert alert-danger mt-3">{error}</div>}
    </div>
  );
}

export default OrdersAdmin;