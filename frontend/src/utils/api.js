import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const projectsAPI = {
  getAll: async () => {
    const response = await axios.get(`${API}/projects`, {
      headers: getAuthHeader()
    });
    return response.data;
  },
  
  create: async (data) => {
    const response = await axios.post(`${API}/projects`, data, {
      headers: getAuthHeader()
    });
    return response.data;
  },
  
  get: async (id) => {
    const response = await axios.get(`${API}/projects/${id}`, {
      headers: getAuthHeader()
    });
    return response.data;
  },
  
  delete: async (id) => {
    const response = await axios.delete(`${API}/projects/${id}`, {
      headers: getAuthHeader()
    });
    return response.data;
  }
};

export const documentsAPI = {
  getAll: async (projectId) => {
    const response = await axios.get(`${API}/projects/${projectId}/documents`, {
      headers: getAuthHeader()
    });
    return response.data;
  },
  
  upload: async (projectId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await axios.post(
      `${API}/projects/${projectId}/documents`,
      formData,
      {
        headers: {
          ...getAuthHeader(),
          'Content-Type': 'multipart/form-data'
        }
      }
    );
    return response.data;
  },
  
  delete: async (projectId, documentId) => {
    const response = await axios.delete(
      `${API}/projects/${projectId}/documents/${documentId}`,
      { headers: getAuthHeader() }
    );
    return response.data;
  }
};

export const chatAPI = {
  sendMessage: async (projectId, message) => {
    const response = await axios.post(
      `${API}/projects/${projectId}/chat`,
      { message },
      { headers: getAuthHeader() }
    );
    return response.data;
  },
  
  getHistory: async (projectId) => {
    const response = await axios.get(`${API}/projects/${projectId}/chat`, {
      headers: getAuthHeader()
    });
    return response.data;
  }
};

export const analyticsAPI = {
  get: async (projectId) => {
    const response = await axios.get(`${API}/projects/${projectId}/analytics`, {
      headers: getAuthHeader()
    });
    return response.data;
  }
};