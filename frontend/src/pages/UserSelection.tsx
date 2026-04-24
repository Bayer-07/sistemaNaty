import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { userService } from '../services/api';
import { User } from '../types';
import { useApp } from '../context/AppContext';
import BrandMark from '../components/BrandMark';
import '../styles/UserSelection.css';

const UserSelection: React.FC = () => {
  const navigate = useNavigate();
  const { setCurrentUser } = useApp();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [creatingUser, setCreatingUser] = useState(false);
  const [newUser, setNewUser] = useState<User>({
    name: '',
    phone: '',
    isNatyAppMember: false,
    isActive: true,
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setError('');
      const response = await userService.getAllUsers();
      setUsers((response.data || []).filter((user) => user.isActive !== false));
    } catch (err) {
      setError('Erro ao carregar usuários. Tente novamente.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectUser = (user: User) => {
    setSelectedUserId(user.id || null);
  };

  const handleConfirmSelection = () => {
    const selected = users.find((u) => u.id === selectedUserId);
    if (selected) {
      localStorage.setItem('currentUser', JSON.stringify(selected));
      setCurrentUser(selected);
      navigate('/products');
    }
  };

  const handleBackHome = () => {
    navigate('/');
  };

  const handleOpenCreateUser = () => {
    setError('');
    setNewUser({ name: '', phone: '', isNatyAppMember: false, isActive: true });
    setIsCreateModalOpen(true);
  };

  const handleCloseCreateUser = () => {
    setIsCreateModalOpen(false);
  };

  const handleNewUserChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setNewUser((prev) => ({
      ...prev,
      [name]: type === 'checkbox'
        ? checked
        : name === 'phone'
          ? value.replace(/\D/g, '').slice(0, 13)
          : value,
    }));
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!/^\d{13}$/.test(newUser.phone)) {
        setError('O telefone deve ter exatamente 13 dígitos no formato 5545999999999.');
        return;
      }

      setCreatingUser(true);
      setError('');
      const response = await userService.createUser(newUser);
      const createdUser = response.data;

      setIsCreateModalOpen(false);
      setNewUser({ name: '', phone: '', isNatyAppMember: false, isActive: true });

      await fetchUsers();
      if (createdUser?.id) {
        setSelectedUserId(createdUser.id);
      }
    } catch (err) {
      setError('Erro ao criar usuário. Tente novamente.');
      console.error(err);
    } finally {
      setCreatingUser(false);
    }
  };

  if (loading) {
    return (
      <div className="user-selection-container">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Carregando usuários...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="user-selection-container">
      <div className="user-selection-header">
        <button className="btn-back" onClick={handleBackHome}>
          ← Voltar
        </button>
        <div className="user-selection-header__brand">
          <BrandMark size="sm" natyApp showSubtitle={false} />
          <h1>Selecione seu perfil</h1>
        </div>
        <button className="btn-secondary" onClick={handleOpenCreateUser}>
          Novo usuário
        </button>
      </div>

      <div className="user-selection-content">
        {error && <div className="alert alert-error">{error}</div>}

        {users.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">👥</span>
            <p>Nenhum usuário disponível</p>
            <button className="btn-secondary" onClick={fetchUsers}>
              Tentar novamente
            </button>
          </div>
        ) : (
          <>
            <div className="users-grid">
              {users.map((user) => (
                <div
                  key={user.id}
                  className={`user-card ${selectedUserId === user.id ? 'selected' : ''}`}
                  onClick={() => handleSelectUser(user)}
                >
                  <div className="user-avatar">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="user-info">
                    <h3 className="user-name">{user.name}</h3>
                    <p className="user-phone">{user.phone}</p>
                    {user.isNatyAppMember && (
                      <span className="badge-member">⭐ Funcionário</span>
                    )}
                  </div>
                  {selectedUserId === user.id && (
                    <div className="selection-checkmark">✓</div>
                  )}
                </div>
              ))}
            </div>

            <div className="user-selection-actions">
              <button
                className="btn-primary btn-large"
                onClick={handleConfirmSelection}
                disabled={selectedUserId === null}
              >
                Continuar com seleção
              </button>
            </div>
          </>
        )}
      </div>

      {isCreateModalOpen && (
        <div className="user-modal-overlay" onClick={handleCloseCreateUser}>
          <div className="user-modal" onClick={(e) => e.stopPropagation()}>
            <div className="user-modal-header">
              <h2>Novo usuário</h2>
              <button type="button" className="btn-ghost btn-small" onClick={handleCloseCreateUser}>
                Fechar
              </button>
            </div>

            <form onSubmit={handleCreateUser}>
              <div className="form-group">
                <label htmlFor="name">Nome</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={newUser.name}
                  onChange={handleNewUserChange}
                  placeholder="Digite o nome"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Telefone</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={newUser.phone}
                  onChange={handleNewUserChange}
                  placeholder="5545999999999"
                  inputMode="numeric"
                  maxLength={13}
                  pattern="[0-9]{13}"
                  title="Digite 13 dígitos: DDD + número, por exemplo 5545999999999"
                  required
                />
                <small className="field-hint">Use 13 dígitos: DDD + número, sem espaços ou símbolos.</small>
              </div>

              <div className="form-group user-checkbox-row">
                <label htmlFor="isNatyAppMember">Funcionário Naty App</label>
                <input
                  type="checkbox"
                  id="isNatyAppMember"
                  name="isNatyAppMember"
                  checked={newUser.isNatyAppMember}
                  onChange={handleNewUserChange}
                />
              </div>

              <div className="form-buttons">
                <button type="submit" className="btn-primary" disabled={creatingUser}>
                  {creatingUser ? 'Criando...' : 'Criar usuário'}
                </button>
                <button type="button" className="btn-secondary" onClick={handleCloseCreateUser}>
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

export default UserSelection;
