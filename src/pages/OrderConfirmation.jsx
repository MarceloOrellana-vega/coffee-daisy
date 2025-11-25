import { Link } from 'react-router-dom';

function OrderConfirmation() {
  const orderNumber = Math.floor(Math.random() * 1000000);

  return (
    <div className="container py-5 text-center" style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
      <div className="mb-4 text-success">
        <i className="bi bi-check-circle-fill" style={{ fontSize: '5rem' }}></i>
      </div>
      <h1 className="mb-3 fw-bold">¡Gracias por tu compra!</h1>
      <p className="lead text-muted mb-4">
        Tu orden <span className="fw-bold">#{orderNumber}</span> ha sido confirmada exitosamente.
      </p>
      <p className="mb-5" style={{ maxWidth: '600px' }}>
        Hemos enviado un correo electrónico con los detalles de tu pedido. 
        Tus productos de café artesanal estarán en camino muy pronto.
      </p>
      
      <div className="d-flex gap-3">
        <Link to="/products" className="btn btn-primary btn-lg px-4">
          Seguir Comprando
        </Link>
        <Link to="/profile" className="btn btn-outline-secondary btn-lg px-4">
          Ver mis Pedidos
        </Link>
      </div>
    </div>
  );
}

export default OrderConfirmation;
