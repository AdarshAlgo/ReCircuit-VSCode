import api from './axios';

export const getAdminCenters = async (params = {}) => {
  const response = await api.get('/admin/centers', { params });
  return response.data;
};

export const verifyCenter = async (id, data) => {
  const response = await api.patch(`/admin/centers/${id}/verify`, data);
  return response.data;
};

export const getUsers = async (params = {}) => {
  const response = await api.get('/admin/users', { params });
  return response.data;
};

export const getAuditLogs = async (params = {}) => {
  const response = await api.get('/admin/audit-logs', { params });
  return response.data;
};

export const getAllPickups = async (params = {}) => {
  const response = await api.get('/admin/pickups', { params });
  return response.data;
};

export const getDatabaseOverview = async () => {
  const response = await api.get('/admin/db/overview');
  return response.data;
};

export const getCollectionData = async (collectionName, params = {}) => {
  const response = await api.get(`/admin/db/collection/${collectionName}`, { params });
  return response.data;
};
