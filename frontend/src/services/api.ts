// API service for backend communication
import axios from 'axios';
import type { AIAssistance } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Health check
export const checkHealth = async () => {
  const response = await api.get('/health');
  return response.data;
};

// Document search (AI assistance)
export const searchDocuments = async (query: string, topK: number = 3): Promise<AIAssistance> => {
  const response = await api.post('/api/documents/search', {
    query,
    top_k: topK,
  });
  
  // Transform snake_case response to camelCase
  const results = response.data.map((item: {
    content: string;
    document_title: string;
    document_type: string;
    page_number: number;
    relevance_score: number;
  }) => ({
    content: item.content,
    documentTitle: item.document_title,
    documentType: item.document_type,
    pageNumber: item.page_number,
    relevanceScore: item.relevance_score,
  }));

  return {
    query,
    results,
  };
};

// Get document stats
export const getDocumentStats = async () => {
  const response = await api.get('/api/documents/stats');
  return response.data;
};

// Screening endpoints (stubbed for now)
export const getScreeningQuestions = async (_caseId: string) => {
  // TODO: Connect to real API
  return [];
};

export const submitScreeningResponse = async (_caseId: string, _responses: unknown) => {
  // TODO: Connect to real API
  return { success: true };
};

// Decision tree endpoints (stubbed for now)
export const getDecisionTreeNode = async (_nodeId: string) => {
  // TODO: Connect to real API
  return null;
};

export const submitReportingAction = async (_action: unknown) => {
  // TODO: Connect to real API
  return { success: true };
};

export default api;
