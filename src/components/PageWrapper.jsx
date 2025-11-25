import { useLocation } from 'react-router-dom';

function PageWrapper({ children }) {
  const location = useLocation();
  
  // No usar container en la página de inicio
  const noContainer = location.pathname === '/';
  
  if (noContainer) {
    return <>{children}</>;
  }
  
  return (
    <div className="container mt-4">
      {children}
    </div>
  );
}

export default PageWrapper;
