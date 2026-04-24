import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { appConfigService, productService } from '../services/api';
import { Product } from '../types';
import { useApp } from '../context/AppContext';
import BrandMark from '../components/BrandMark';
import '../styles/Admin.css';

const Admin: React.FC = () => {
  const navigate = useNavigate();
  const { setCompanyLogoUrl: setGlobalCompanyLogoUrl } = useApp();
  const [products, setProducts] = useState<Product[]>([]);
  const [formData, setFormData] = useState<Product>({
    name: '',
    description: '',
    imageUrl: '',
    price: 0,
    quantity: 0,
  });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [pixKey, setPixKey] = useState('');
  const [pixMerchantName, setPixMerchantName] = useState('');
  const [pixMerchantCity, setPixMerchantCity] = useState('');
  const [companyLogoUrl, setCompanyLogoUrl] = useState('');
  const [savingPixSettings, setSavingPixSettings] = useState(false);
  const [savingCompanyLogo, setSavingCompanyLogo] = useState(false);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);

  useEffect(() => {
    const hasAdminAccess = localStorage.getItem('adminAccessGranted') === 'true';
    if (!hasAdminAccess) {
      navigate('/products');
      return;
    }

    fetchProducts();
    fetchConfig();
  }, [navigate]);

  const handleExitAdmin = () => {
    localStorage.removeItem('adminAccessGranted');
    navigate('/products');
  };

  const fetchConfig = async () => {
    try {
      const response = await appConfigService.getConfig();
      setPixKey(response.data.pixKey || '');
      setPixMerchantName(response.data.pixMerchantName || '');
      setPixMerchantCity(response.data.pixMerchantCity || '');
      setCompanyLogoUrl(response.data.companyLogoUrl || '');
      setGlobalCompanyLogoUrl(response.data.companyLogoUrl || '');
    } catch (err) {
      console.error(err);
    }
  };

  const handleCompanyLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith('image/')) {
      setError('Selecione um arquivo de imagem válido para a logo.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      setCompanyLogoUrl(result);
    };
    reader.readAsDataURL(file);
  };

  const fetchProducts = async () => {
    try {
      const response = await productService.getAllProducts();
      setProducts(response.data);
      setLoading(false);
    } catch (err) {
      setError('Erro ao carregar produtos');
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'price'
        ? parseFloat(value)
        : name === 'quantity'
          ? parseInt(value)
          : value,
    }));
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError('');
      await productService.createProduct(formData);
      setSuccess('Produto criado com sucesso!');
      setFormData({ name: '', description: '', imageUrl: '', price: 0, quantity: 0 });
      setIsProductModalOpen(false);
      setEditingId(null);
      fetchProducts();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Erro ao criar produto');
    }
  };

  const handleUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    try {
      setError('');
      await productService.updateProduct(editingId, formData);
      setSuccess('Produto atualizado com sucesso!');
      setFormData({ name: '', description: '', imageUrl: '', price: 0, quantity: 0 });
      setEditingId(null);
      setIsProductModalOpen(false);
      fetchProducts();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Erro ao atualizar produto');
    }
  };

  const handleEditProduct = (product: Product) => {
    setFormData(product);
    setEditingId(product.id!);
    setIsProductModalOpen(true);
  };

  const handleDeleteProduct = async (id: number) => {
    if (window.confirm('Tem certeza que deseja deletar este produto?')) {
      try {
        setError('');
        await productService.deleteProduct(id);
        setSuccess('Produto deletado com sucesso!');
        fetchProducts();
        setTimeout(() => setSuccess(''), 3000);
      } catch (err: any) {
        const apiMessage = err?.response?.data;
        setError(typeof apiMessage === 'string' ? apiMessage : 'Erro ao deletar produto');
      }
    }
  };

  const handleCancel = () => {
    setFormData({ name: '', description: '', imageUrl: '', price: 0, quantity: 0 });
    setEditingId(null);
    setIsProductModalOpen(false);
  };

  const handleOpenCreateProduct = () => {
    setFormData({ name: '', description: '', imageUrl: '', price: 0, quantity: 0 });
    setEditingId(null);
    setIsProductModalOpen(true);
  };

  const handleSavePixSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSavingPixSettings(true);
      setError('');
      await appConfigService.updatePixSettings(pixKey.trim(), pixMerchantName.trim(), pixMerchantCity.trim());
      setSuccess('Dados Pix atualizados com sucesso!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      const apiMessage = err?.response?.data?.message;
      setError(typeof apiMessage === 'string' ? apiMessage : 'Erro ao salvar dados Pix');
    } finally {
      setSavingPixSettings(false);
    }
  };

  const handleSaveCompanyLogo = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSavingCompanyLogo(true);
      setError('');
      await appConfigService.updateCompanyLogoUrl(companyLogoUrl);
      setGlobalCompanyLogoUrl(companyLogoUrl);
      setSuccess('Logo da empresa atualizada com sucesso!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Erro ao salvar logo da empresa');
    } finally {
      setSavingCompanyLogo(false);
    }
  };

  if (loading) return <div className="container"><p>Carregando...</p></div>;

  return (
    <div className="admin-container">
      <header className="admin-header">
        <div className="admin-header__brand">
          <BrandMark size="sm" natyApp showSubtitle={false} />
          <h1>Painel de administração</h1>
        </div>
        <div className="admin-header__actions">
          <button className="btn-primary" onClick={() => navigate('/logs')}>Logs de vendas</button>
          <button className="btn-secondary" onClick={handleExitAdmin}>Sair do admin</button>
          <button className="btn-secondary" onClick={() => navigate('/')}>Voltar</button>
        </div>
      </header>

      <main className="admin-main container">
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <div className="admin-layout">
          <div className="admin-sidebar">
            <div className="admin-form admin-config-card">
              <h2>Configurações do pagamento</h2>
              <form onSubmit={handleSavePixSettings}>
                <div className="form-group">
                  <label htmlFor="pixKey">Chave Pix</label>
                  <input
                    type="text"
                    id="pixKey"
                    name="pixKey"
                    value={pixKey}
                    onChange={(e) => setPixKey(e.target.value)}
                    placeholder="Ex: email@empresa.com ou chave aleatoria"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="pixMerchantName">Nome do recebedor</label>
                  <input
                    type="text"
                    id="pixMerchantName"
                    name="pixMerchantName"
                    value={pixMerchantName}
                    onChange={(e) => setPixMerchantName(e.target.value)}
                    placeholder="Ex: NATY APP LTDA"
                    maxLength={25}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="pixMerchantCity">Cidade do recebedor</label>
                  <input
                    type="text"
                    id="pixMerchantCity"
                    name="pixMerchantCity"
                    value={pixMerchantCity}
                    onChange={(e) => setPixMerchantCity(e.target.value)}
                    placeholder="Ex: CASCAVEL"
                    maxLength={15}
                    required
                  />
                </div>

                <div className="form-buttons">
                  <button type="submit" className="btn-secondary" disabled={savingPixSettings}>
                    {savingPixSettings ? 'Salvando...' : 'Salvar dados Pix'}
                  </button>
                </div>
              </form>

              <form onSubmit={handleSaveCompanyLogo} className="admin-config-divider">
                <div className="form-group">
                  <label htmlFor="companyLogoFile">Logo da empresa</label>
                  <input
                    type="file"
                    id="companyLogoFile"
                    name="companyLogoFile"
                    accept="image/*"
                    onChange={handleCompanyLogoUpload}
                  />
                </div>

                {companyLogoUrl && (
                  <div className="company-logo-preview">
                    <img src={companyLogoUrl} alt="Prévia da logo da empresa" />
                  </div>
                )}

                <div className="form-buttons">
                  <button type="submit" className="btn-secondary" disabled={savingCompanyLogo}>
                    {savingCompanyLogo ? 'Salvando...' : 'Salvar logo da empresa'}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Lista de Produtos */}
          <div className="admin-list">
            <div className="admin-list-header">
              <h2>Produtos cadastrados</h2>
              <button className="btn-primary" onClick={handleOpenCreateProduct}>Novo produto</button>
            </div>
            {products.length === 0 ? (
              <p className="empty-message">Nenhum produto cadastrado</p>
            ) : (
              <div className="products-table-wrapper">
                <table className="products-table">
                  <thead>
                    <tr>
                      <th>Imagem</th>
                      <th>Nome</th>
                      <th>Preço</th>
                      <th>Estoque</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map(product => (
                      <tr key={product.id}>
                        <td>
                          {product.imageUrl ? (
                            <div className="table-product-thumb">
                              <img src={product.imageUrl} alt={product.name} />
                            </div>
                          ) : (
                            <div className="table-product-thumb table-product-thumb--empty">
                              Sem imagem
                            </div>
                          )}
                        </td>
                        <td>{product.name}</td>
                        <td>R$ {product.price.toFixed(2)}</td>
                        <td>{product.quantity}</td>
                        <td className="actions-cell">
                          <button
                            className="btn-warning btn-small"
                            onClick={() => handleEditProduct(product)}
                          >
                            Editar
                          </button>
                          <button
                            className="btn-danger btn-small"
                            onClick={() => handleDeleteProduct(product.id!)}
                          >
                            Deletar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>

      {isProductModalOpen && (
        <div className="admin-modal-overlay" onClick={handleCancel}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2>{editingId ? 'Editar Produto' : 'Criar Novo Produto'}</h2>
              <button type="button" className="btn-ghost btn-small" onClick={handleCancel}>Fechar</button>
            </div>

            <form onSubmit={editingId ? handleUpdateProduct : handleAddProduct}>
              <div className="form-group">
                <label htmlFor="name">Nome do Produto</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Digite o nome do produto"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="description">Descrição</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Digite a descrição do produto"
                  rows={4}
                />
              </div>

              <div className="form-group">
                <label htmlFor="imageUrl">Imagem do produto</label>
                <input
                  type="url"
                  id="imageUrl"
                  name="imageUrl"
                  value={formData.imageUrl || ''}
                  onChange={handleInputChange}
                  placeholder="Cole uma URL externa da imagem"
                />
                {formData.imageUrl && (
                  <div className="product-image-preview">
                    <img src={formData.imageUrl} alt={formData.name || 'Prévia do produto'} />
                  </div>
                )}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="price">Preço (R$)</label>
                  <input
                    type="number"
                    id="price"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    placeholder="0.00"
                    step="0.01"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="quantity">Quantidade</label>
                  <input
                    type="number"
                    id="quantity"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleInputChange}
                    placeholder="0"
                    required
                  />
                </div>
              </div>

              <div className="form-buttons">
                <button type="submit" className="btn-primary">
                  {editingId ? 'Atualizar' : 'Criar'}
                </button>
                <button type="button" className="btn-secondary" onClick={handleCancel}>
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

export default Admin;
