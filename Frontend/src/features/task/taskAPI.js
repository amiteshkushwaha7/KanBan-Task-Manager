import api from '../../utils/api';

const taskAPI = {
  getAllTasksAPI: async (params = {}) => {
    const res = await api.get('/tasks', { params });
    return res.data;
  },

  getTaskByIdAPI: async (id) => {
    const res = await api.get(`/tasks/${id}`);
    return res.data;
  },

  createTaskAPI: async (data) => {
    const res = await api.post('/tasks', data);
    return res.data;
  },

  updateTaskAPI: async ({ id, data }) => {
    const res = await api.put(`/tasks/${id}`, data);
    return res.data;
  },

  deleteTaskAPI: async (id) => {
    const res = await api.delete(`/tasks/${id}`);
    return res.data;
  },

  setSubtaskCompletedAPI: async ({ taskId, subtaskId, isCompleted }) => {
    const res = await api.put(`/tasks/${taskId}/subtasks/${subtaskId}`, {
      isCompleted,
    });
    return res.data;
  },

  dragTaskAPI: async ({ taskId, colIndex, prevColIndex }) => {
    const res = await api.put(`/tasks/${taskId}/drag`, {
      colIndex,
      prevColIndex,
    });
    return res.data;
  }
};

export default taskAPI;