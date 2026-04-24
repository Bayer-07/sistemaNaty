import { useLocation, useNavigate } from 'react-router-dom';
import BrandMark from '../components/BrandMark';
import '../styles/Confirmation.css';

const Confirmation: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { totalPrice, paymentMethod } = location.state || {};

  if (!totalPrice) {
    navigate('/');
    return null;
  }

  return (
    <div className="confirmation-container">
      <div className="confirmation-content">
        <BrandMark size="md" centered />
        <div className="confirmation-icon">✓</div>
        <h1>Compra Realizada com Sucesso!</h1>
        <p className="confirmation-message">Sua compra foi processada com sucesso.</p>

        <div className="confirmation-details">
          <div className="detail-item">
            <span className="detail-label">Total Pago:</span>
            <span className="detail-value">R$ {totalPrice.toFixed(2)}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Método de Pagamento:</span>
            <span className="detail-value">{paymentMethod === 'PIX' ? 'Pix' : 'Outros'}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Data e Hora:</span>
            <span className="detail-value">{new Date().toLocaleString('pt-BR')}</span>
          </div>
        </div>

        <div className="confirmation-actions">
          <button className="btn-primary btn-large" onClick={() => navigate('/')}>
            Voltar para Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default Confirmation;
