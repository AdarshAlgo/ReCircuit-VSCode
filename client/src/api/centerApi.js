import api from './axios';

export const getVerifiedCenters = async (params = {}) => {
  const response = await api.get('/centers', { params });
  return response.data;
};

export const getNearbyCenters = async (params) => {
  const response = await api.get('/centers/nearby', { params });
  return response.data;
};

export const getCenterById = async (id) => {
  const response = await api.get(`/centers/${id}`);
  return response.data;
};

export const createCenter = async (centerData) => {
  const response = await api.post('/centers', centerData);
  return response.data;
};

export const updateCenter = async (id, centerData) => {
  const response = await api.patch(`/centers/${id}`, centerData);
  return response.data;
};
