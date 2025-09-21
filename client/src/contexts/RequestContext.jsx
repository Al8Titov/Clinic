import React, { createContext, useContext, useState } from 'react';
import axios from 'axios';

const RequestContext = createContext();

export const useRequest = () => {
  const context = useContext(RequestContext);
  if (!context) {
    throw new Error('useRequest must be used within a RequestProvider');
  }
  return context;
};

export const RequestProvider = ({ children }) => {
  const [requests, setRequests] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 0,
    totalItems: 0,
    itemsPerPage: 10
  });
  const [loading, setLoading] = useState(false);

  const createRequest = async (requestData) => {
    try {
      const response = await axios.post('/api/requests', requestData);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Ошибка создания заявки' 
      };
    }
  };

  const fetchRequests = async (params = {}) => {
    setLoading(true);
    try {
      const response = await axios.get('/api/requests', { params });
      setRequests(response.data.requests);
      setPagination(response.data.pagination);
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Ошибка загрузки заявок' 
      };
    } finally {
      setLoading(false);
    }
  };

  const updateRequestStatus = async (id, status, notes = '') => {
    try {
      const response = await axios.patch(`/api/requests/${id}/status`, { status, notes });
      // Обновляем заявку в локальном состоянии
      setRequests(prev => 
        prev.map(req => 
          req._id === id 
            ? { ...req, status: response.data.request.status, notes: response.data.request.notes }
            : req
        )
      );
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Ошибка обновления заявки' 
      };
    }
  };

  const value = {
    requests,
    pagination,
    loading,
    createRequest,
    fetchRequests,
    updateRequestStatus
  };

  return (
    <RequestContext.Provider value={value}>
      {children}
    </RequestContext.Provider>
  );
};

