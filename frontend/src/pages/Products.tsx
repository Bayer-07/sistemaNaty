import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAccessService, productService } from '../services/api';
import { Product } from '../types';
import { useApp } from '../context/AppContext';
import BrandMark from '../components/BrandMark';
import '../styles/Products.css';

const Products: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, cart, addToCart, updateCartQuantity, removeFromCart, getTotalPrice, getTotalItems } = useApp();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCart, setShowCart] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState('');

  useEffect(() => {
    if (!currentUser) {
      navigate('/');
      return;
    }
    fetchProducts();
  }, [currentUser, navigate]);

  useEffect(() => {
    if (cart.length > 0 && !showCart) {
      setShowCart(true);
    }

    if (cart.length === 0 && showCart) {
      setShowCart(false);
    }
  }, [cart.length, showCart]);

  const fetchProducts = async () => {
    try {
      const response = await productService.getAllProducts();
      setProducts(response.data.filter((p: Product) => p.quantity > 0));
      setLoading(false);
    } catch (err) {
      setError('Erro ao carregar produtos');
      setLoading(false);
    }
  };

  const handleAddToCart = (product: Product) => {
    addToCart(product, 1);
  };

  const handleCheckout = () => {
    if (cart.length === 0) {
      alert('Carrinho vazio!');
      return;
    }
    navigate('/payment');
  };

  const handleBack = () => {
    navigate('/select-user');
  };

  const handleGoToAdmin = () => {
    setAdminError('');
    setAdminPassword('');
    setIsAdminModalOpen(true);
  };

  const handleCloseAdminModal = () => {
    if (adminLoading) {
      return;
    }
    setIsAdminModalOpen(false);
  };

  const handleAdminAuthenticate = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setAdminLoading(true);
      setAdminError('');

      const response = await adminAccessService.authenticate(adminPassword);
      if (!response.data.authorized) {
        setAdminError('Nao foi possivel autorizar acesso ao admin.');
        return;
      }

      localStorage.setItem('adminAccessGranted', 'true');
      setIsAdminModalOpen(false);
      navigate('/admin');
    } catch (err: any) {
      const apiMessage = err?.response?.data?.message;
      setAdminError(typeof apiMessage === 'string' ? apiMessage : 'Senha de admin invalida.');
    } finally {
      setAdminLoading(false);
    }
  };

  if (loading) return <div className="container"><p>Carregando...</p></div>;
  if (error) return <div className="container alert alert-error">{error}</div>;

  return (
    <div className="products-container">
      <header className="products-header">
        <button className="btn-back" onClick={handleBack}>← Voltar</button>
        <div className="products-header__brand">
          <BrandMark size="sm" natyApp showSubtitle={false} />
          <h1>Produtos disponíveis</h1>
        </div>
        <div className="products-header-actions">
          <button className="btn-admin" onClick={handleGoToAdmin}>
            Admin
          </button>
          <button className="cart-toggle" onClick={() => setShowCart(!showCart)}>
            🛒 {getTotalItems() > 0 && <span className="cart-badge">{getTotalItems()}</span>}
          </button>
        </div>
      </header>

      <main className="products-main container">
{products.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">📦</span>
            <p>Nenhum produto disponível</p>
          </div>
        ) : (
          <div className="products-layout">
            <div className="products-grid">
              {products.map((product) => {
                const cartItem = cart.find((item) => item.product.id === product.id);
                const quantity = cartItem?.quantity || 0;

                return (
                  <div key={product.id} className="product-card">
                    <div className="product-media">
                      {product.imageUrl ? (
                        <img src={product.imageUrl} alt={product.name} className="product-image" />
                      ) : (
                        <div className="product-image product-image--empty">
                          Sem imagem
                        </div>
                      )}
                    </div>
                    <div className="product-header">
                      <h3>{product.name}</h3>
                      <span className="product-price">R$ {product.price.toFixed(2)}</span>
                    </div>
                    <p className="product-description">{product.description}</p>
                    <div className="product-footer">
                      <span className="product-quantity">Estoque: {product.quantity}</span>
                      {quantity === 0 ? (
                        <button
                          className="btn-primary"
                          onClick={() => handleAddToCart(product)}
                          disabled={product.quantity === 0}
                        >
                          + Adicionar
                        </button>
                      ) : (
                        <div className="product-counter">
                          <button
                            className="counter-btn"
                            onClick={() => updateCartQuantity(product.id!, quantity - 1)}
                          >
                            −
                          </button>
                          <span className="counter-value">{quantity}</span>
                          <button
                            className="counter-btn"
                            onClick={() => updateCartQuantity(product.id!, quantity + 1)}
                            disabled={quantity >= product.quantity}
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Drawer de Carrinho */}
            {showCart && cart.length > 0 && (
              <div className="cart-drawer">
                <div className="cart-header">
                  <h2>Carrinho</h2>
                  <button className="close-btn" onClick={() => setShowCart(false)}>✕</button>
                </div>
                <ul className="cart-items">
                  {cart.map((item) => (
                    <li key={item.product.id} className="cart-item">
                      <div className="cart-item-info">
                        <h4>{item.product.name}</h4>
                        <p className="cart-item-price">R$ {item.product.price.toFixed(2)}</p>
                      </div>
                      <div className="cart-item-actions">
                        <div className="mini-counter">
                          <button onClick={() => updateCartQuantity(item.product.id!, item.quantity - 1)}>−</button>
                          <span>{item.quantity}</span>
                          <button
                            onClick={() => updateCartQuantity(item.product.id!, item.quantity + 1)}
                            disabled={item.quantity >= item.product.quantity}
                          >
                            +
                          </button>
                        </div>
                        <button
                          className="btn-danger btn-small"
                          onClick={() => removeFromCart(item.product.id!)}
                        >
                          Remover
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="cart-summary">
                  <div className="cart-total">
                    <span>Total:</span>
                    <strong>R$ {getTotalPrice().toFixed(2)}</strong>
                  </div>
                  <button className="btn-success btn-full" onClick={handleCheckout}>
                    Ir para Pagamento
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {isAdminModalOpen && (
        <div className="admin-access-modal-overlay" onClick={handleCloseAdminModal}>
          <div className="admin-access-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-access-modal-header">
              <h2>Acesso ao admin</h2>
              <button type="button" className="btn-ghost btn-small" onClick={handleCloseAdminModal}>
                Fechar
              </button>
            </div>

            <form onSubmit={handleAdminAuthenticate}>
              <div className="form-group">
                <label htmlFor="adminPassword">Senha</label>
                <input
                  type="password"
                  id="adminPassword"
                  name="adminPassword"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Digite a senha do admin"
                  required
                />
              </div>

              {adminError && <div className="alert alert-error">{adminError}</div>}

              <div className="form-buttons">
                <button type="submit" className="btn-primary" disabled={adminLoading}>
                  {adminLoading ? 'Validando...' : 'Entrar no admin'}
                </button>
                <button type="button" className="btn-secondary" onClick={handleCloseAdminModal}>
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
