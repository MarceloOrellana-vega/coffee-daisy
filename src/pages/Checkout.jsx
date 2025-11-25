import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { createOrder, createOrderItem } from '../services/ordersService';

function Checkout() {
  const navigate = useNavigate();
  const { items, clearCart, total } = useCart(); // Usar 'items' y 'total' del contexto
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  const [shippingData, setShippingData] = useState({
    fullName: '',
    address: '',
    city: '',
    zip: '',
    phone: ''
  });

  const [paymentData, setPaymentData] = useState({
    cardNumber: '',
    expiry: '',
    cvv: '',
    cardName: ''
  });

  const handleShippingChange = (e) => {
    setShippingData({ ...shippingData, [e.target.name]: e.target.value });
  };

  const handlePaymentChange = (e) => {
    setPaymentData({ ...paymentData, [e.target.name]: e.target.value });
  };

  const nextStep = (e) => {
    e.preventDefault();
    setStep(step + 1);
  };

  const prevStep = () => {
    setStep(step - 1);
  };

  const { user } = useAuth(); // Obtener usuario para el ID

  const placeOrder = async () => {
    setLoading(true);
    try {
      // 1. Crear la orden principal
      const userId = user?.id || user?.user_id || 0;
      const orderPayload = {
        user_id: userId,
        total_price: Number(total.toFixed(2)),
        status: 'pending',
      };
      
      console.log('Creating order:', orderPayload);
      const createdOrder = await createOrder(orderPayload);
      
      if (!createdOrder || !createdOrder.id) {
        throw new Error('Error al crear la orden: No se recibió ID');
      }

      // 2. Crear los items de la orden
      for (const item of items) {
        const itemPayload = {
          order_id: createdOrder.id,
          product_id: item.product.id,
          quantity: item.qty,
          price_at_purchase: Number(item.product.price || 0),
        };
        await createOrderItem(itemPayload);
      }
      
      console.log('Order completed successfully');
      clearCart();
      navigate('/order-confirmation');
    } catch (err) {
      console.error('Error placing order:', err);
      alert('Hubo un error al procesar tu pedido. Por favor intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container py-5 text-center">
        <h2>Tu carrito está vacío</h2>
        <button className="btn btn-primary mt-3" onClick={() => navigate('/products')}>
          Volver a la tienda
        </button>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          {/* Stepper Header */}
          <div className="d-flex justify-content-between mb-5 position-relative">
            <div className="position-absolute top-50 start-0 w-100 bg-light" style={{ height: '2px', zIndex: 0 }}></div>
            {[1, 2, 3].map((s) => (
              <div key={s} className="text-center position-relative" style={{ zIndex: 1 }}>
                <div 
                  className={`rounded-circle d-flex align-items-center justify-content-center mx-auto mb-2 ${step >= s ? 'bg-primary text-white' : 'bg-light text-muted border'}`}
                  style={{ width: '40px', height: '40px', fontWeight: 'bold' }}
                >
                  {s}
                </div>
                <small className={step >= s ? 'text-primary fw-bold' : 'text-muted'}>
                  {s === 1 ? 'Envío' : s === 2 ? 'Pago' : 'Revisión'}
                </small>
              </div>
            ))}
          </div>

          <div className="card shadow-sm border-0">
            <div className="card-body p-4">
              {/* Step 1: Shipping */}
              {step === 1 && (
                <form onSubmit={nextStep}>
                  <h3 className="mb-4">Datos de Envío</h3>
                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label">Nombre Completo</label>
                      <input type="text" className="form-control" name="fullName" value={shippingData.fullName} onChange={handleShippingChange} required />
                    </div>
                    <div className="col-12">
                      <label className="form-label">Dirección</label>
                      <input type="text" className="form-control" name="address" value={shippingData.address} onChange={handleShippingChange} required />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Ciudad</label>
                      <input type="text" className="form-control" name="city" value={shippingData.city} onChange={handleShippingChange} required />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Código Postal</label>
                      <input type="text" className="form-control" name="zip" value={shippingData.zip} onChange={handleShippingChange} required />
                    </div>
                    <div className="col-12">
                      <label className="form-label">Teléfono</label>
                      <input type="tel" className="form-control" name="phone" value={shippingData.phone} onChange={handleShippingChange} required />
                    </div>
                  </div>
                  <div className="d-flex justify-content-end mt-4">
                    <button type="submit" className="btn btn-primary px-4">Continuar a Pago</button>
                  </div>
                </form>
              )}

              {/* Step 2: Payment */}
              {step === 2 && (
                <form onSubmit={nextStep}>
                  <h3 className="mb-4">Método de Pago</h3>
                  <div className="alert alert-info mb-4">
                    <i className="bi bi-info-circle me-2"></i>
                    Esta es una simulación. No se realizará ningún cargo real.
                  </div>
                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label">Nombre en la Tarjeta</label>
                      <input type="text" className="form-control" name="cardName" value={paymentData.cardName} onChange={handlePaymentChange} required />
                    </div>
                    <div className="col-12">
                      <label className="form-label">Número de Tarjeta</label>
                      <div className="input-group">
                        <span className="input-group-text"><i className="bi bi-credit-card"></i></span>
                        <input type="text" className="form-control" name="cardNumber" placeholder="0000 0000 0000 0000" value={paymentData.cardNumber} onChange={handlePaymentChange} required maxLength="19" />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Vencimiento (MM/YY)</label>
                      <input type="text" className="form-control" name="expiry" placeholder="MM/YY" value={paymentData.expiry} onChange={handlePaymentChange} required maxLength="5" />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">CVV</label>
                      <input type="text" className="form-control" name="cvv" placeholder="123" value={paymentData.cvv} onChange={handlePaymentChange} required maxLength="3" />
                    </div>
                  </div>
                  <div className="d-flex justify-content-between mt-4">
                    <button type="button" className="btn btn-outline-secondary" onClick={prevStep}>Volver</button>
                    <button type="submit" className="btn btn-primary px-4">Revisar Orden</button>
                  </div>
                </form>
              )}

              {/* Step 3: Review */}
              {step === 3 && (
                <div>
                  <h3 className="mb-4">Resumen de la Orden</h3>
                  
                  <div className="row mb-4">
                    <div className="col-md-6">
                      <h5 className="text-muted mb-3">Envío a:</h5>
                      <p className="mb-0 fw-bold">{shippingData.fullName}</p>
                      <p className="mb-0">{shippingData.address}</p>
                      <p className="mb-0">{shippingData.city}, {shippingData.zip}</p>
                      <p>{shippingData.phone}</p>
                    </div>
                    <div className="col-md-6">
                      <h5 className="text-muted mb-3">Pago con:</h5>
                      <p className="mb-0">Tarjeta terminada en **** {paymentData.cardNumber.slice(-4)}</p>
                      <p>{paymentData.cardName}</p>
                    </div>
                  </div>

                  <h5 className="text-muted mb-3">Productos:</h5>
                  <ul className="list-group mb-4">
                    {items.map(({ product, qty }) => (
                      <li key={product.id} className="list-group-item d-flex justify-content-between align-items-center">
                        <div>
                          <span className="fw-bold">{product.name || product.title}</span>
                          <span className="text-muted ms-2">x{qty}</span>
                        </div>
                        <span>${(Number(product.price || product.amount) * qty).toFixed(2)}</span>
                      </li>
                    ))}
                    <li className="list-group-item d-flex justify-content-between align-items-center bg-light fw-bold">
                      <span>Total</span>
                      <span className="fs-5">${total.toFixed(2)}</span>
                    </li>
                  </ul>

                  <div className="d-flex justify-content-between mt-4">
                    <button type="button" className="btn btn-outline-secondary" onClick={prevStep} disabled={loading}>Volver</button>
                    <button 
                      className="btn btn-success btn-lg px-5" 
                      onClick={placeOrder}
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                          Procesando...
                        </>
                      ) : (
                        'Confirmar Compra'
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
