import api from './axios';

// Citizen methods
export const createPickup = async (pickupData) => {
  const response = await api.post('/pickups', pickupData);
  return response.data;
};

export const getMyPickups = async (params = {}) => {
  const response = await api.get('/pickups/my', { params });
  return response.data;
};

export const getPickupById = async (id) => {
  const response = await api.get(`/pickups/${id}`);
  return response.data;
};

export const cancelPickup = async (id, note) => {
  const response = await api.patch(`/pickups/${id}/cancel`, { note });
  return response.data;
};

// Center methods
export const getCenterPickups = async (params = {}) => {
  const response = await api.get('/center/pickups', { params });
  return response.data;
};

export const updatePickupStatus = async (id, updateData) => {
  const response = await api.patch(`/center/pickups/${id}/status`, updateData);
  return response.data;
};
