import { apiClient } from './client.js';

// 10.67: admin Analytics + AI advisor. Every read returns only the rows it
// reads (one row per day, the paid rows, the newest tasks); AI answers read
// nothing on the server (the page sends the numbers it shows).

export const fetchAnalyticsNumbers = (range = '30') =>
  apiClient.get('/analytics/admin/numbers', { params: { range } }).then((r) => r.data);

export const askAnalyticsAdvisor = (payload) =>
  apiClient.post('/analytics/admin/advice', payload, { timeout: 200000 }).then((r) => r.data);

export const fetchAnalyticsTasks = () =>
  apiClient.get('/analytics/admin/tasks').then((r) => r.data);

export const addAnalyticsTasks = (tasks) =>
  apiClient.post('/analytics/admin/tasks', { tasks }).then((r) => r.data);

export const updateAnalyticsTask = (id, changes) =>
  apiClient.patch(`/analytics/admin/tasks/${id}`, changes).then((r) => r.data);

export const deleteAnalyticsTask = (id) =>
  apiClient.delete(`/analytics/admin/tasks/${id}`).then((r) => r.data);
