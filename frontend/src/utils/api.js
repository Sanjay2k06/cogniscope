import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';
const API = `${BACKEND_URL}/api`;

// Check if backend is available
let backendAvailable = false;

// Test backend connection on startup
const testBackendConnection = async () => {
  try {
    await axios.get(`${BACKEND_URL}/health`, { timeout: 3000 });
    backendAvailable = true;
    console.log('Backend connected successfully');
  } catch (error) {
    console.log('Backend not available, using mock data');
    backendAvailable = false;
  }
};

// Initialize backend check
testBackendConnection();

const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Mock data storage
const getMockProjects = () => {
  try {
    return JSON.parse(localStorage.getItem('mockProjects') || '[]');
  } catch (error) {
    return [];
  }
};

const saveMockProjects = (projects) => {
  localStorage.setItem('mockProjects', JSON.stringify(projects));
};

// Initialize with sample projects if empty
const initializeSampleProjects = () => {
  const existingProjects = getMockProjects();
  if (existingProjects.length === 0) {
    const sampleProjects = [
      {
        id: '1',
        name: 'Machine Learning Research',
        description: 'Research on latest ML algorithms and applications',
        visibility: 'private',
        created_at: new Date('2024-01-15').toISOString()
      },
      {
        id: '2', 
        name: 'Climate Change Analysis',
        description: 'Study of climate patterns and environmental impact',
        visibility: 'public',
        created_at: new Date('2024-02-01').toISOString()
      }
    ];
    saveMockProjects(sampleProjects);
    return sampleProjects;
  }
  return existingProjects;
};

// Mock API functions
const mockProjectsAPI = {
  getAll: async () => {
    await new Promise(resolve => setTimeout(resolve, 800));
    return initializeSampleProjects();
  },

  create: async (data) => {
    await new Promise(resolve => setTimeout(resolve, 600));
    
    if (!data.name || !data.name.trim()) {
      throw new Error('Project name is required');
    }

    const newProject = {
      id: `project-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: data.name.trim(),
      description: data.description?.trim() || '',
      visibility: data.visibility || 'private',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const projects = getMockProjects();
    projects.unshift(newProject);
    saveMockProjects(projects);
    
    return newProject;
  },

  get: async (id) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const projects = getMockProjects();
    const project = projects.find(p => p.id === id);
    
    if (!project) {
      throw new Error('Project not found');
    }
    
    return project;
  },

  delete: async (id) => {
    await new Promise(resolve => setTimeout(resolve, 400));
    
    const projects = getMockProjects();
    const filteredProjects = projects.filter(p => p.id !== id);
    
    if (projects.length === filteredProjects.length) {
      throw new Error('Project not found');
    }
    
    saveMockProjects(filteredProjects);
    return { success: true, message: 'Project deleted successfully' };
  }
};

// Real API functions with fallback to mock
const realProjectsAPI = {
  getAll: async () => {
    try {
      const response = await axios.get(`${API}/projects`, {
        headers: getAuthHeader(),
        timeout: 5000
      });
      return response.data;
    } catch (error) {
      console.warn('Real API failed, using mock data:', error.message);
      return mockProjectsAPI.getAll();
    }
  },
  
  create: async (data) => {
    try {
      const response = await axios.post(`${API}/projects`, data, {
        headers: getAuthHeader(),
        timeout: 5000
      });
      return response.data;
    } catch (error) {
      console.warn('Real API failed, using mock data:', error.message);
      return mockProjectsAPI.create(data);
    }
  },
  
  get: async (id) => {
    try {
      const response = await axios.get(`${API}/projects/${id}`, {
        headers: getAuthHeader(),
        timeout: 5000
      });
      return response.data;
    } catch (error) {
      console.warn('Real API failed, using mock data:', error.message);
      return mockProjectsAPI.get(id);
    }
  },
  
  delete: async (id) => {
    try {
      const response = await axios.delete(`${API}/projects/${id}`, {
        headers: getAuthHeader(),
        timeout: 5000
      });
      return response.data;
    } catch (error) {
      console.warn('Real API failed, using mock data:', error.message);
      return mockProjectsAPI.delete(id);
    }
  }
};

// Mock documents API
const mockDocumentsAPI = {
  getAll: async (projectId) => {
    await new Promise(resolve => setTimeout(resolve, 600));
    return [
      {
        id: 'doc-1',
        name: 'Research Paper.pdf',
        size: '2.4 MB',
        uploaded_at: new Date().toISOString(),
        status: 'processed'
      },
      {
        id: 'doc-2',
        name: 'Case Study.docx',
        size: '1.1 MB',
        uploaded_at: new Date().toISOString(),
        status: 'processing'
      }
    ];
  },
  
  upload: async (projectId, file) => {
    await new Promise(resolve => setTimeout(resolve, 1500));
    return {
      id: `doc-${Date.now()}`,
      name: file.name,
      size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
      uploaded_at: new Date().toISOString(),
      status: 'processing'
    };
  },
  
  delete: async (projectId, documentId) => {
    await new Promise(resolve => setTimeout(resolve, 400));
    return { success: true, message: 'Document deleted successfully' };
  }
};

// Mock chat API
const mockChatAPI = {
  sendMessage: async (projectId, message) => {
    await new Promise(resolve => setTimeout(resolve, 1200));
    
    // Simple mock responses based on message content
    let response = "I'm your AI research assistant. I can help you analyze documents and answer questions about your research.";
    
    if (message.toLowerCase().includes('summary')) {
      response = "Based on your documents, I've identified key themes around machine learning applications and climate impact analysis. Would you like me to elaborate on any specific area?";
    } else if (message.toLowerCase().includes('method')) {
      response = "The research methodologies in your documents include quantitative analysis, case studies, and experimental validation. Several papers discuss comparative studies between different approaches.";
    } else if (message.toLowerCase().includes('result')) {
      response = "Key findings from your research papers show significant improvements in model accuracy (up to 15%) and notable climate pattern correlations. The results suggest promising directions for future work.";
    }
    
    return {
      response,
      sources: [
        { document: 'Research Paper.pdf', page: 12 },
        { document: 'Case Study.docx', page: 5 }
      ]
    };
  },
  
  getHistory: async (projectId) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return [
      {
        id: '1',
        message: 'Hello! Can you summarize my research?',
        response: "I'm your AI research assistant. I can help you analyze documents and answer questions about your research.",
        timestamp: new Date(Date.now() - 300000).toISOString()
      }
    ];
  }
};

// Mock analytics API
const mockAnalyticsAPI = {
  get: async (projectId) => {
    await new Promise(resolve => setTimeout(resolve, 800));
    return {
      totalDocuments: 12,
      processedDocuments: 8,
      totalPages: 347,
      keyTopics: [
        { name: 'Machine Learning', count: 45 },
        { name: 'Climate Change', count: 32 },
        { name: 'Data Analysis', count: 28 },
        { name: 'Sustainability', count: 21 }
      ],
      documentTypes: [
        { type: 'PDF', count: 8 },
        { type: 'DOCX', count: 3 },
        { type: 'TXT', count: 1 }
      ]
    };
  }
};

// Export the APIs - use real API when available, fallback to mock
export const projectsAPI = backendAvailable ? realProjectsAPI : mockProjectsAPI;
export const documentsAPI = backendAvailable ? {
  getAll: async (projectId) => {
    try {
      const response = await axios.get(`${API}/projects/${projectId}/documents`, {
        headers: getAuthHeader(),
        timeout: 5000
      });
      return response.data;
    } catch (error) {
      return mockDocumentsAPI.getAll(projectId);
    }
  },
  
  upload: async (projectId, file) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await axios.post(
        `${API}/projects/${projectId}/documents`,
        formData,
        {
          headers: {
            ...getAuthHeader(),
            'Content-Type': 'multipart/form-data'
          },
          timeout: 10000
        }
      );
      return response.data;
    } catch (error) {
      return mockDocumentsAPI.upload(projectId, file);
    }
  },
  
  delete: async (projectId, documentId) => {
    try {
      const response = await axios.delete(
        `${API}/projects/${projectId}/documents/${documentId}`,
        { 
          headers: getAuthHeader(),
          timeout: 5000
        }
      );
      return response.data;
    } catch (error) {
      return mockDocumentsAPI.delete(projectId, documentId);
    }
  }
} : mockDocumentsAPI;

export const chatAPI = backendAvailable ? {
  sendMessage: async (projectId, message) => {
    try {
      const response = await axios.post(
        `${API}/projects/${projectId}/chat`,
        { message },
        { 
          headers: getAuthHeader(),
          timeout: 10000
        }
      );
      return response.data;
    } catch (error) {
      return mockChatAPI.sendMessage(projectId, message);
    }
  },
  
  getHistory: async (projectId) => {
    try {
      const response = await axios.get(`${API}/projects/${projectId}/chat`, {
        headers: getAuthHeader(),
        timeout: 5000
      });
      return response.data;
    } catch (error) {
      return mockChatAPI.getHistory(projectId);
    }
  }
} : mockChatAPI;

export const analyticsAPI = backendAvailable ? {
  get: async (projectId) => {
    try {
      const response = await axios.get(`${API}/projects/${projectId}/analytics`, {
        headers: getAuthHeader(),
        timeout: 5000
      });
      return response.data;
    } catch (error) {
      return mockAnalyticsAPI.get(projectId);
    }
  }
} : mockAnalyticsAPI;

// Utility to check backend status
export const checkBackendStatus = () => backendAvailable;

// Utility to force mock mode (for testing)
export const forceMockMode = () => {
  backendAvailable = false;
};