import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { pixService, purchaseService } from '../services/api';
import { useApp } from '../context/AppContext';
import BrandMark from '../components/BrandMark';
import { PixQrResponse } from '../types';
import '../styles/Payment.css';

const Payment: React.FC = () => {
  const navigate = useNavigate();
  const { cart, currentUser, getTotalPrice, clearCart } = useApp();
  const [paymentMethod, setPaymentMethod] = useState<'PIX' | 'OUTROS'>('PIX');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [pixData, setPixData] = useState<PixQrResponse | null>(null);
  const [pixLoading, setPixLoading] = useState(false);
  const [pixError, setPixError] = useState('');
  const totalPrice = getTotalPrice();

  useEffect(() => {
    const generatePix = async () => {
      if (paymentMethod !== 'PIX') {
        setPixData(null);
        setPixError('');
        return;
      }

      if (totalPrice <= 0) {
        setPixData(null);
        setPixError('Total invalido para gerar o Pix.');
        return;
      }

      try {
        setPixLoading(true);
        setPixError('');

        const response = await pixService.generateDynamicQr({
          amount: Number(totalPrice.toFixed(2)),
          description: `Compra geladeira - ${currentUser?.name || 'Cliente'}`,
        });

        setPixData(response.data);
      } catch (err: any) {
        const message = err?.response?.data?.message;
        setPixError(typeof message === 'string' ? message : 'Nao foi possivel gerar o Pix dinamico.');
        setPixData(null);
      } finally {
        setPixLoading(false);
      }
    };

    generatePix();
  }, [paymentMethod, totalPrice, currentUser?.name]);

  if (!currentUser || cart.length === 0) {
    navigate('/products');
    return null;
  }

  const handleConfirmPayment = async () => {
    try {
      setLoading(true);
      setError('');

      // Criar compras para cada produto no carrinho
      for (const item of cart) {
        const purchase = {
          userId: currentUser.id!,
          productId: item.product.id!,
          quantity: item.quantity,
          totalPrice: item.product.price * item.quantity,
          paymentMethod: paymentMethod,
          completed: false,
        };

        const createdPurchase = await purchaseService.createPurchase(purchase);
        await purchaseService.completePurchase(createdPurchase.data.id!);
      }

      // Limpar carrinho e redirecionar para confirmação
      clearCart();
      navigate('/confirmation', { 
        state: { 
          totalPrice: getTotalPrice(), 
          paymentMethod,
          itemCount: cart.length
        } 
      });
    } catch (err) {
      setError('Erro ao processar pagamento. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="payment-container">
      <header className="payment-header">
        <div className="payment-header__brand">
          <BrandMark size="sm" natyApp showSubtitle={false} />
          <h1>Confirmar pagamento</h1>
        </div>
        <button className="btn-secondary" onClick={() => navigate('/products')}>Voltar</button>
      </header>

      <main className="payment-main container">
        <div className="payment-layout">
          {/* Resumo da Compra */}
          <div className="payment-summary">
            <h2>Resumo da Compra</h2>
            <div className="summary-items">
              {cart.map((item) => (
                <div key={item.product.id} className="summary-item">
                  <span className="item-name">{item.product.name}</span>
                  <span className="item-qty">x{item.quantity}</span>
                  <span className="item-price">R$ {(item.product.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="summary-total">
              <h3>Total: R$ {totalPrice.toFixed(2)}</h3>
            </div>
          </div>

          {/* Seleção de Pagamento */}
          <div className="payment-method">
            <h2>Método de Pagamento</h2>
            
            {error && <div className="alert alert-error">{error}</div>}

            <div className="payment-options">
              <label className="payment-option">
                <input
                  type="radio"
                  value="PIX"
                  checked={paymentMethod === 'PIX'}
                  onChange={(e) => setPaymentMethod(e.target.value as 'PIX')}
                />
                <span className="option-label">
                  <span className="option-icon">📱</span>
                  <span className="option-text">
                    <strong>Pix</strong>
                    <small>Transferência instantânea</small>
                  </span>
                </span>
              </label>

              <label className="payment-option">
                <input
                  type="radio"
                  value="OUTROS"
                  checked={paymentMethod === 'OUTROS'}
                  onChange={(e) => setPaymentMethod(e.target.value as 'OUTROS')}
                />
                <span className="option-label">
                  <span className="option-icon">💳</span>
                  <span className="option-text">
                    <strong>Outros</strong>
                    <small>Outros métodos de pagamento</small>
                  </span>
                </span>
              </label>
            </div>

            {paymentMethod === 'PIX' && (
              <div className="pix-payment-panel">
                <h3>Pague com Pix</h3>

                {pixLoading && (
                  <div className="pix-payment-placeholder">Gerando QR Code Pix...</div>
                )}

                {!pixLoading && pixError && (
                  <div className="pix-payment-placeholder pix-payment-placeholder--error">
                    {pixError}
                  </div>
                )}

                {!pixLoading && !pixError && pixData && (
                  <>
                    <img
                      src={`data:image/png;base64,${pixData.qrCodeBase64}`}
                      alt="QR Code Pix"
                      className="pix-payment-image"
                    />
                  </>
                )}

                {!pixLoading && !pixError && !pixData && (
                  <div className="pix-payment-placeholder">
                    Ainda nao foi possivel gerar o Pix para este pagamento.
                  </div>
                )}
              </div>
            )}

            <div className="payment-actions">
              <button
                className="btn-success btn-large"
                onClick={handleConfirmPayment}
                disabled={loading || (paymentMethod === 'PIX' && (!!pixError || !pixData || pixLoading))}
              >
                {loading ? 'Processando...' : 'Confirmar Pagamento'}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Payment;
