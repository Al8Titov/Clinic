import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useRequest } from '../contexts/RequestContext';
import toast from 'react-hot-toast';

const RequestForm = () => {
  const { createRequest } = useRequest();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch
  } = useForm();

  const phoneValue = watch('phone');

  // Форматирование номера телефона
  const formatPhone = (value) => {
    if (!value) return '';
    const cleaned = value.replace(/\D/g, '');
    const match = cleaned.match(/^(\d{0,1})(\d{0,3})(\d{0,3})(\d{0,2})(\d{0,2})$/);
    if (match) {
      let formatted = '';
      if (match[1]) formatted += `+${match[1]}`;
      if (match[2]) formatted += ` (${match[2]}`;
      if (match[3]) formatted += `) ${match[3]}`;
      if (match[4]) formatted += `-${match[4]}`;
      if (match[5]) formatted += `-${match[5]}`;
      return formatted;
    }
    return value;
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    
    try {
      const result = await createRequest(data);
      
      if (result.success) {
        toast.success('Заявка успешно отправлена! Мы свяжемся с вами в ближайшее время.');
        reset();
      } else {
        toast.error(result.message || 'Ошибка отправки заявки');
      }
    } catch (error) {
      toast.error('Произошла ошибка при отправке заявки');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div className="card">
          <h1 style={{ 
            textAlign: 'center', 
            marginBottom: '32px', 
            color: '#1f2937',
            fontSize: '28px'
          }}>
            Записаться на прием
          </h1>
          
          <p style={{ 
            textAlign: 'center', 
            marginBottom: '32px', 
            color: '#6b7280',
            fontSize: '16px'
          }}>
            Заполните форму ниже, и наш оператор свяжется с вами для записи на прием
          </p>

          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="form-group">
              <label htmlFor="fullName" className="form-label">
                ФИО *
              </label>
              <input
                id="fullName"
                type="text"
                className={`form-input ${errors.fullName ? 'error' : ''}`}
                placeholder="Введите ваше полное имя"
                {...register('fullName', {
                  required: 'ФИО обязательно для заполнения',
                  minLength: {
                    value: 2,
                    message: 'ФИО должно содержать минимум 2 символа'
                  },
                  pattern: {
                    value: /^[а-яА-ЯёЁ\s]+$/,
                    message: 'ФИО должно содержать только русские буквы'
                  }
                })}
              />
              {errors.fullName && (
                <div className="error-message">{errors.fullName.message}</div>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="phone" className="form-label">
                Номер телефона *
              </label>
              <input
                id="phone"
                type="tel"
                className={`form-input ${errors.phone ? 'error' : ''}`}
                placeholder="+7 (999) 123-45-67"
                value={formatPhone(phoneValue || '')}
                onChange={(e) => {
                  const formatted = formatPhone(e.target.value);
                  e.target.value = formatted;
                }}
                {...register('phone', {
                  required: 'Номер телефона обязателен для заполнения',
                  pattern: {
                    value: /^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/,
                    message: 'Введите корректный номер телефона'
                  }
                })}
              />
              {errors.phone && (
                <div className="error-message">{errors.phone.message}</div>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="problem" className="form-label">
                Опишите вашу проблему
              </label>
              <textarea
                id="problem"
                className={`form-textarea ${errors.problem ? 'error' : ''}`}
                placeholder="Расскажите о ваших симптомах или проблеме со здоровьем..."
                {...register('problem', {
                  maxLength: {
                    value: 1000,
                    message: 'Описание не должно превышать 1000 символов'
                  }
                })}
              />
              {errors.problem && (
                <div className="error-message">{errors.problem.message}</div>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
              style={{ width: '100%', marginTop: '16px' }}
            >
              {isSubmitting ? 'Отправка...' : 'Отправить заявку'}
            </button>
          </form>
        </div>

        <div style={{ 
          marginTop: '32px', 
          padding: '20px', 
          backgroundColor: '#f0f9ff', 
          borderRadius: '8px',
          border: '1px solid #bae6fd'
        }}>
          <h3 style={{ color: '#0369a1', marginBottom: '12px' }}>
            Что происходит после отправки заявки?
          </h3>
          <ul style={{ color: '#0c4a6e', paddingLeft: '20px' }}>
            <li>Наш оператор свяжется с вами в течение 30 минут</li>
            <li>Мы подберем подходящего врача по вашей проблеме</li>
            <li>Согласуем удобное время приема</li>
            <li>Отправим подтверждение на ваш телефон</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default RequestForm;

