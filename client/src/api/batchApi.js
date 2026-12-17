import api from './axios';

export const createBatch = async (batchData) => {
  const response = await api.post('/batches', batchData);
  return response.data;
};

export const getBatches = async (params = {}) => {
  const response = await api.get('/batches', { params });
  return response.data;
};

export const getBatchById = async (id) => {
  const response = await api.get(`/batches/${id}`);
  return response.data;
};

export const updateBatchRequests = async (id, data) => {
  const response = await api.patch(`/batches/${id}/requests`, data);
  return response.data;
};

export const optimizeBatchRoute = async (id) => {
  const response = await api.post(`/batches/${id}/optimize-route`);
  return response.data;
};

export const startBatch = async (id) => {
  const response = await api.post(`/batches/${id}/start`);
  return response.data;
};

export const completeBatch = async (id) => {
  const response = await api.post(`/batches/${id}/complete`);
  return response.data;
};
