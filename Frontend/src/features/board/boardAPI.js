import api from '../../utils/api';

const boardAPI = {
  getAllBoardsAPI: async (params = {}) => {
    const res = await api.get('/boards', { params });
    return res.data;
  },

  getBoardByIdAPI: async (id) => {
    const res = await api.get(`/boards/${id}`);
    return res.data;
  },

  createBoardAPI: async (data) => {
    const res = await api.post('/boards', data);
    return res.data;
  },

  updateBoardAPI: async ({ id, data }) => {
    const res = await api.put(`/boards/${id}`, data);
    return res.data;
  },

  deleteBoardAPI: async (id) => {
    const res = await api.delete(`/boards/${id}`);
    return res.data;
  },

  setBoardActiveAPI: async (id) => {
    const res = await api.put(`/boards/${id}/active`);
    return res.data;
  }
};

export default boardAPI;