import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import BrandMark from '../components/BrandMark';
import '../styles/Home.css';

const Home: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        navigate('/select-user');
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [navigate]);

  return (
    <div className="home-container">
      <div className="home-content">
        <div className="home-hero">
          <div className="logo-box">
            <BrandMark size="lg" centered />
            <h1 className="logo-title">Sistema de vendas da Geladeira Naty</h1>
          </div>

          <div className="hero-description">
            <p className="enter-hint">Pressione Enter para continuar</p>
          </div>
        </div>

        <div className="home-footer">
          <p className="footer-text">© 2026 Naty App. Todos os direitos reservados.</p>
        </div>
      </div>
    </div>
  );
};

export default Home;
