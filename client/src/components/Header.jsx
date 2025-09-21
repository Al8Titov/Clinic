import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Header = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <Link to="/" className="logo">
            🏥 Клиника
          </Link>
          
          <nav className="nav">
            <Link 
              to="/" 
              className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
            >
              Подать заявку
            </Link>
            
            {user ? (
              <>
                <Link 
                  to="/admin" 
                  className={`nav-link ${location.pathname === '/admin' ? 'active' : ''}`}
                >
                  Заявки
                </Link>
                <button 
                  onClick={logout}
                  className="btn btn-secondary"
                  style={{ marginLeft: '16px' }}
                >
                  Выйти
                </button>
              </>
            ) : (
              <Link 
                to="/login" 
                className={`nav-link ${location.pathname === '/login' ? 'active' : ''}`}
              >
                Вход
              </Link>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;

