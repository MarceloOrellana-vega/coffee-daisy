import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { createOrder, createOrderItem } from '../services/ordersService';

function Cart() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const cart = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  const payCart = async () => {
    setError(null);
    setNotice(null);
    if (!isAuthenticated) {
      setError('Debes iniciar sesión para pagar.');
      return;
    }
    if (!cart.items.length) {
      setError('Tu carrito está vacío.');
      return;
    }
    setLoading(true);
    try {
      // Crear la orden principal
      console.log('User object:', user);
      const userId = user?.id || user?.user_id || user?.userId || user?.user?.id;
      
      // Si no hay userId, continuar de todos modos (será 0 o null en la BD)
      if (!userId) {
        console.warn('No user ID found, order will be created without user_id');
      }
      
      const orderPayload = {
        user_id: userId || 0,
        total_price: Number(cart.total.toFixed(2)),
        status: 'pending',
      };
      console.log('Creating order with payload:', orderPayload);
      const createdOrder = await createOrder(orderPayload);
      console.log('Order created:', createdOrder);
      
      const orderId = createdOrder?.id;
      if (!orderId) {
        throw new Error('No se pudo obtener el ID de la orden creada');
      }

      // Crear los items de la orden
      for (const item of cart.items) {
        const itemPayload = {
          order_id: orderId,
          product_id: item.product.id,
          quantity: item.qty,
          price_at_purchase: Number(item.product.price || 0),
        };
        console.log('Creating order_item:', itemPayload);
        await createOrderItem(itemPayload);
      }

      cart.clearCart();
      setNotice('Pedido creado. Queda pendiente para aprobación del Admin.');
    } catch (err) {
      setError(err.message || 'Error creando el pedido.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-4">
      <h2>Carrito</h2>
      {cart.items.length === 0 ? (
        <p>Tu carrito está vacío.</p>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Producto</th>
                <th style={{ width: 120 }}>Cantidad</th>
                <th>Precio</th>
                <th>Total</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {cart.items.map(({ product, qty }) => (
                <tr key={product.id}>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      {product.image_url && (
                        <img src={product.image_url} alt={product.name} style={{ width: 48, height: 48, objectFit: 'cover' }} />
                      )}
                      <div>
                        <div className="fw-semibold">{product.name}</div>
                        <div className="text-muted small">ID: {product.id}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <input
                      type="number"
                      min={1}
                      max={99}
                      value={qty}
                      onChange={(e) => cart.updateQty(product.id, e.target.value)}
                      className="form-control form-control-sm"
                    />
                  </td>
                  <td>$ {Number(product.price || 0).toFixed(2)}</td>
                  <td>$ {(Number(product.price || 0) * qty).toFixed(2)}</td>
                  <td>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => cart.removeItem(product.id)}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="d-flex justify-content-end align-items-center gap-3">
        <div className="fs-5">Total: $ {cart.total.toFixed(2)}</div>
        <button 
          className="btn btn-success" 
          disabled={cart.items.length === 0} 
          onClick={() => navigate('/checkout')}
        >
          Proceder al Pago
        </button>
      </div>

      {error && <div className="alert alert-danger mt-3">{error}</div>}
      {notice && <div className="alert alert-success mt-3">{notice}</div>}
    </div>
  );
}

export default Cart;