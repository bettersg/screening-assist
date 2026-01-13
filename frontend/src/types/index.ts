// Type definitions for the application

export interface Case {
  id: string;
  caseNumber: string;
  childAge?: number;
  childGender?: string;
  concernType: string;
  initialDescription?: string;
  severityLevel?: 'low' | 'medium' | 'high' | 'critical';
  status: 'screening' | 'reporting' | 'completed' | 'closed';
  createdAt: string;
  updatedAt: string;
}

export interface ScreeningQuestion {
  id: string;
  questionText: string;
  questionType: 'yes_no' | 'multiple_choice' | 'text' | 'scale';
  category: string;
  riskWeight: number;
  options?: string[];
  order: number;
}

export interface ScreeningResponse {
  questionId: string;
  answer: string | number | boolean;
  notes?: string;
}

export interface DecisionTreeNode {
  id: string;
  nodeType: 'question' | 'action' | 'end';
  content: string;
  options?: {
    text: string;
    nextNodeId: string;
    condition?: string;
  }[];
  actionType?: 'report' | 'refer' | 'monitor' | 'close';
  isMandatory?: boolean;
}

export interface AIAssistance {
  query: string;
  results: {
    content: string;
    documentTitle: string;
    documentType: string;
    pageNumber: number;
    relevanceScore: number;
  }[];
}

export interface ReportingAction {
  caseId: string;
  actionType: string;
  agencyName?: string;
  reportDetails: string;
  urgency: 'immediate' | 'within_24h' | 'within_week' | 'routine';
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'case_worker' | 'supervisor' | 'admin';
}
