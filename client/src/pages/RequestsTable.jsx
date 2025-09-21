import React, { useState, useEffect } from 'react';
import { useRequest } from '../contexts/RequestContext';
import toast from 'react-hot-toast';

const RequestsTable = () => {
  const { requests, pagination, loading, fetchRequests, updateRequestStatus } = useRequest();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('all');
  const [editingRequest, setEditingRequest] = useState(null);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    loadRequests();
  }, [currentPage, sortBy, sortOrder, statusFilter]);

  const loadRequests = async () => {
    const params = {
      page: currentPage,
      limit: 10,
      sortBy,
      sortOrder,
      ...(searchTerm && { search: searchTerm }),
      ...(statusFilter !== 'all' && { status: statusFilter })
    };

    const result = await fetchRequests(params);
    if (!result.success) {
      toast.error(result.message);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    loadRequests();
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
    setCurrentPage(1);
  };

  const handleStatusChange = async (requestId, newStatus) => {
    const result = await updateRequestStatus(requestId, newStatus, notes);
    if (result.success) {
      toast.success('Статус заявки обновлен');
      setEditingRequest(null);
      setNotes('');
      loadRequests();
    } else {
      toast.error(result.message);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('ru-RU', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusText = (status) => {
    const statusMap = {
      new: 'Новая',
      in_progress: 'В работе',
      completed: 'Завершена'
    };
    return statusMap[status] || status;
  };

  const getStatusClass = (status) => {
    return `status status-${status}`;
  };

  const renderPagination = () => {
    const { currentPage, totalPages } = pagination;
    const pages = [];
    
    for (let i = 1; i <= totalPages; i++) {
      if (
        i === 1 ||
        i === totalPages ||
        (i >= currentPage - 2 && i <= currentPage + 2)
      ) {
        pages.push(i);
      } else if (i === currentPage - 3 || i === currentPage + 3) {
        pages.push('...');
      }
    }

    return (
      <div className="pagination">
        <button
          onClick={() => setCurrentPage(currentPage - 1)}
          disabled={currentPage === 1}
        >
          ←
        </button>
        
        {pages.map((page, index) => (
          <button
            key={index}
            onClick={() => typeof page === 'number' && setCurrentPage(page)}
            disabled={page === '...'}
            className={page === currentPage ? 'active' : ''}
          >
            {page}
          </button>
        ))}
        
        <button
          onClick={() => setCurrentPage(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          →
        </button>
      </div>
    );
  };

  if (loading && requests.length === 0) {
    return (
      <div className="container">
        <div className="loading">Загрузка заявок...</div>
      </div>
    );
  }

  return (
    <div className="container">
      <h1 style={{ marginBottom: '32px', color: '#1f2937' }}>
        Управление заявками
      </h1>

      {/* Поиск и фильтры */}
      <div className="search-container">
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '16px', flex: 1 }}>
          <input
            type="text"
            className="search-input"
            placeholder="Поиск по ФИО, телефону или описанию..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            Найти
          </button>
        </form>
        
        <div className="filters">
          <select
            className="select"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="all">Все статусы</option>
            <option value="new">Новые</option>
            <option value="in_progress">В работе</option>
            <option value="completed">Завершенные</option>
          </select>
        </div>
      </div>

      {/* Таблица */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {requests.length === 0 ? (
          <div className="empty-state">
            <h3>Заявки не найдены</h3>
            <p>Попробуйте изменить параметры поиска</p>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th onClick={() => handleSort('createdAt')}>
                  Дата и время
                  {sortBy === 'createdAt' && (
                    <span>{sortOrder === 'asc' ? ' ↑' : ' ↓'}</span>
                  )}
                </th>
                <th onClick={() => handleSort('fullName')}>
                  ФИО
                  {sortBy === 'fullName' && (
                    <span>{sortOrder === 'asc' ? ' ↑' : ' ↓'}</span>
                  )}
                </th>
                <th>Телефон</th>
                <th>Проблема</th>
                <th onClick={() => handleSort('status')}>
                  Статус
                  {sortBy === 'status' && (
                    <span>{sortOrder === 'asc' ? ' ↑' : ' ↓'}</span>
                  )}
                </th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((request) => (
                <tr key={request._id}>
                  <td>{formatDate(request.createdAt)}</td>
                  <td>{request.fullName}</td>
                  <td>{request.phone}</td>
                  <td style={{ maxWidth: '200px', wordWrap: 'break-word' }}>
                    {request.problem || '—'}
                  </td>
                  <td>
                    <span className={getStatusClass(request.status)}>
                      {getStatusText(request.status)}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <select
                        className="select"
                        value={request.status}
                        onChange={(e) => {
                          setEditingRequest(request._id);
                          setNotes(request.notes || '');
                          handleStatusChange(request._id, e.target.value);
                        }}
                        style={{ fontSize: '12px', padding: '4px 8px' }}
                      >
                        <option value="new">Новая</option>
                        <option value="in_progress">В работе</option>
                        <option value="completed">Завершена</option>
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Пагинация */}
      {pagination.totalPages > 1 && renderPagination()}

      {/* Статистика */}
      <div style={{ 
        marginTop: '24px', 
        padding: '16px', 
        backgroundColor: '#f9fafb', 
        borderRadius: '8px',
        fontSize: '14px',
        color: '#6b7280'
      }}>
        Показано {requests.length} из {pagination.totalItems} заявок
        {pagination.totalPages > 1 && (
          <span> • Страница {pagination.currentPage} из {pagination.totalPages}</span>
        )}
      </div>
    </div>
  );
};

export default RequestsTable;

