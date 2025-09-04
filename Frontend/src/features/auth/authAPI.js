import api from '../../utils/api';

const authAPI = {
  loginAPI: async (credentials) => {
    const response = await api.post("/auth/login", credentials);
    return response.data;
  },

  registerAPI: async (userData) => {
    const response = await api.post("/auth/register", userData);
    return response.data;
  },

  logoutAPI: async () => {
    // Typically logout is handled client-side, but if you have a server-side logout endpoint:
    // const response = await api.post("/auth/logout");
    // return response.data;
    return Promise.resolve(); // For client-side only logout
  }
};

export default authAPI;