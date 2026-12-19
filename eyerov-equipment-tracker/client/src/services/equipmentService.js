import api from './api';

export const equipmentService = {
  async getAll(params = {}) {
    const { data } = await api.get('/equipment', { params });
    return data.data;
  },

  async getById(id) {
    const { data } = await api.get(`/equipment/${id}`);
    return data.data;
  },

  async create(payload) {
    const { data } = await api.post('/equipment', payload);
    return data.data;
  },

  async update(id, payload) {
    const { data } = await api.put(`/equipment/${id}`, payload);
    return data.data;
  },

  async remove(id) {
    const { data } = await api.delete(`/equipment/${id}`);
    return data.data;
  },
};
