import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { purchaseService, userService, productService } from '../services/api';
import BrandMark from '../components/BrandMark';
import '../styles/Logs.css';

interface PurchaseLogDetail {
  id: number;
  userName: string;
  productName: string;
  quantity: number;
  totalPrice: number;
  paymentMethod: string;
  date: string;
}

const Logs: React.FC = () => {
  const navigate = useNavigate();
  const [logs, setLogs] = useState<PurchaseLogDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (!storedUser) {
      navigate('/');
      return;
    }
    fetchLogs();
  }, [navigate]);

  const fetchLogs = async () => {
    try {
      setError('');
      const purchasesResponse = await purchaseService.getPurchaseLogs();
      
      // Enriquecer os dados das compras com informações de usuário e produto
      const enrichedLogs = await Promise.all(
        purchasesResponse.data.map(async (purchase) => {
          const userResponse = await userService.getUserById(purchase.userId);
          const productResponse = await productService.getProductById(purchase.productId);
          
          return {
            id: purchase.id,
            userName: userResponse.data.name,
            productName: productResponse.data.name,
            quantity: purchase.quantity,
            totalPrice: purchase.totalPrice,
            paymentMethod: purchase.paymentMethod,
            date: new Date(purchase.createdAt).toLocaleString('pt-BR'),
          };
        })
      );

      setLogs(enrichedLogs);
      setLoading(false);
    } catch (err) {
      setError('Erro ao carregar histórico de compras');
      setLoading(false);
    }
  };

  if (loading) return <div className="container"><p>Carregando...</p></div>;
  if (error) return <div className="container alert alert-error">{error}</div>;

  const totalRevenue = logs.reduce((sum, log) => sum + log.totalPrice, 0);

  return (
    <div className="logs-container">
      <header className="logs-header">
        <div className="logs-header__brand">
          <BrandMark size="sm" natyApp showSubtitle={false} />
          <h1>Histórico de compras</h1>
        </div>
        <button className="btn-secondary" onClick={() => navigate('/')}>Voltar</button>
      </header>

      <main className="logs-main container">
        {logs.length === 0 ? (
          <div className="card">
            <p className="empty-message">Nenhuma compra registrada ainda</p>
          </div>
        ) : (
          <>
            <div className="logs-summary card">
              <div className="summary-stat">
                <span className="stat-label">Total de Compras:</span>
                <span className="stat-value">{logs.length}</span>
              </div>
              <div className="summary-stat">
                <span className="stat-label">Receita Total:</span>
                <span className="stat-value">R$ {totalRevenue.toFixed(2)}</span>
              </div>
            </div>

            <div className="logs-table-wrapper">
              <table className="logs-table">
                <thead>
                  <tr>
                    <th>Data/Hora</th>
                    <th>Usuário</th>
                    <th>Produto</th>
                    <th>Qtd</th>
                    <th>Valor Total</th>
                    <th>Método de Pagamento</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map(log => (
                    <tr key={log.id}>
                      <td>{log.date}</td>
                      <td>{log.userName}</td>
                      <td>{log.productName}</td>
                      <td className="qty-cell">{log.quantity}</td>
                      <td className="price-cell">R$ {log.totalPrice.toFixed(2)}</td>
                      <td>
                        <span className={`payment-badge ${log.paymentMethod.toLowerCase()}`}>
                          {log.paymentMethod === 'PIX' ? '📱 Pix' : '💳 Outros'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default Logs;
