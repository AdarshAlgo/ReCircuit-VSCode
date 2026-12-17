import api from './axios';

export const getCitizenAnalytics = async () => {
  const response = await api.get('/analytics/citizen');
  return response.data;
};

export const getCenterAnalytics = async () => {
  const response = await api.get('/analytics/center');
  return response.data;
};

export const getAdminAnalytics = async () => {
  const response = await api.get('/analytics/admin');
  return response.data;
};
