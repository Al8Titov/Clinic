import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';

const Login = () => {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm();

  // Перенаправляем если уже авторизован
  useEffect(() => {
    if (user) {
      navigate('/admin');
    }
  }, [user, navigate]);

  const onSubmit = async (data) => {
    setIsLoading(true);
    
    try {
      const result = await login(data.email, data.password);
      
      if (result.success) {
        toast.success('Вход выполнен успешно!');
        const from = location.state?.from?.pathname || '/admin';
        navigate(from, { replace: true });
      } else {
        toast.error(result.message || 'Ошибка входа');
      }
    } catch (error) {
      toast.error('Произошла ошибка при входе');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container">
      <div style={{ maxWidth: '400px', margin: '60px auto' }}>
        <div className="card">
          <h1 style={{ 
            textAlign: 'center', 
            marginBottom: '32px', 
            color: '#1f2937',
            fontSize: '28px'
          }}>
            Вход в систему
          </h1>
          
          <p style={{ 
            textAlign: 'center', 
            marginBottom: '32px', 
            color: '#6b7280',
            fontSize: '14px'
          }}>
            Доступ только для сотрудников клиники
          </p>

          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Email
              </label>
              <input
                id="email"
                type="email"
                className={`form-input ${errors.email ? 'error' : ''}`}
                placeholder="operator@clinic.com"
                {...register('email', {
                  required: 'Email обязателен для заполнения',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Введите корректный email'
                  }
                })}
              />
              {errors.email && (
                <div className="error-message">{errors.email.message}</div>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Пароль
              </label>
              <input
                id="password"
                type="password"
                className={`form-input ${errors.password ? 'error' : ''}`}
                placeholder="Введите пароль"
                {...register('password', {
                  required: 'Пароль обязателен для заполнения',
                  minLength: {
                    value: 6,
                    message: 'Пароль должен содержать минимум 6 символов'
                  }
                })}
              />
              {errors.password && (
                <div className="error-message">{errors.password.message}</div>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isLoading}
              style={{ width: '100%', marginTop: '16px' }}
            >
              {isLoading ? 'Вход...' : 'Войти'}
            </button>
          </form>

          <div style={{ 
            marginTop: '32px', 
            padding: '16px', 
            backgroundColor: '#fef3c7', 
            borderRadius: '8px',
            border: '1px solid #f59e0b'
          }}>
            <h4 style={{ color: '#92400e', marginBottom: '8px', fontSize: '14px' }}>
              Тестовые данные для входа:
            </h4>
            <p style={{ color: '#92400e', fontSize: '12px', margin: '4px 0' }}>
              Email: <strong>operator@clinic.com</strong>
            </p>
            <p style={{ color: '#92400e', fontSize: '12px', margin: '4px 0' }}>
              Пароль: <strong>operator123</strong>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

