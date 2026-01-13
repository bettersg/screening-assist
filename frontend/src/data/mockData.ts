// Mock data for development and stubbing
import type { Case, ScreeningQuestion, DecisionTreeNode, User } from '../types';

export const mockUser: User = {
  id: '1',
  name: 'Sarah Johnson',
  email: 'sarah.johnson@socialservices.gov',
  role: 'case_worker',
};

export const mockCases: Case[] = [
  {
    id: '1',
    caseNumber: 'CASE-2024-001',
    childAge: 8,
    childGender: 'Female',
    concernType: 'Physical Abuse',
    initialDescription: 'Teacher reported bruising on child\'s arms',
    severityLevel: 'medium',
    status: 'screening',
    createdAt: '2024-11-20T10:00:00Z',
    updatedAt: '2024-11-20T10:00:00Z',
  },
  {
    id: '2',
    caseNumber: 'CASE-2024-002',
    childAge: 5,
    childGender: 'Male',
    concernType: 'Neglect',
    initialDescription: 'Neighbor reported child left alone frequently',
    severityLevel: 'high',
    status: 'reporting',
    createdAt: '2024-11-19T14:30:00Z',
    updatedAt: '2024-11-20T09:15:00Z',
  },
];

export const mockScreeningQuestions: ScreeningQuestion[] = [
  {
    id: 'q1',
    questionText: 'Are there visible physical injuries on the child?',
    questionType: 'yes_no',
    category: 'Physical Indicators',
    riskWeight: 8,
    order: 1,
  },
  {
    id: 'q2',
    questionText: 'How would you describe the severity of any injuries?',
    questionType: 'multiple_choice',
    category: 'Physical Indicators',
    riskWeight: 7,
    options: ['None', 'Minor (bruises, small cuts)', 'Moderate (large bruises, burns)', 'Severe (fractures, head injuries)'],
    order: 2,
  },
  {
    id: 'q3',
    questionText: 'Does the child appear fearful or withdrawn?',
    questionType: 'yes_no',
    category: 'Behavioral Indicators',
    riskWeight: 6,
    order: 3,
  },
  {
    id: 'q4',
    questionText: 'Is there a history of previous reports or concerns?',
    questionType: 'yes_no',
    category: 'History',
    riskWeight: 7,
    order: 4,
  },
  {
    id: 'q5',
    questionText: 'Rate the child\'s overall safety in the current environment (1-10)',
    questionType: 'scale',
    category: 'Safety Assessment',
    riskWeight: 9,
    order: 5,
  },
  {
    id: 'q6',
    questionText: 'Are there any protective factors present? (supportive family members, stable housing, etc.)',
    questionType: 'text',
    category: 'Protective Factors',
    riskWeight: -5,
    order: 6,
  },
];

export const mockDecisionTree: Record<string, DecisionTreeNode> = {
  start: {
    id: 'start',
    nodeType: 'question',
    content: 'Is there immediate danger to the child?',
    options: [
      { text: 'Yes - Child is in immediate danger', nextNodeId: 'immediate_report', condition: 'immediate_danger' },
      { text: 'No - No immediate danger', nextNodeId: 'assess_severity' },
    ],
  },
  immediate_report: {
    id: 'immediate_report',
    nodeType: 'action',
    content: 'IMMEDIATE ACTION REQUIRED: Contact emergency services and file immediate report',
    actionType: 'report',
    isMandatory: true,
  },
  assess_severity: {
    id: 'assess_severity',
    nodeType: 'question',
    content: 'Based on screening, what is the risk level?',
    options: [
      { text: 'High Risk', nextNodeId: 'mandatory_report' },
      { text: 'Medium Risk', nextNodeId: 'assess_evidence' },
      { text: 'Low Risk', nextNodeId: 'monitor' },
    ],
  },
  mandatory_report: {
    id: 'mandatory_report',
    nodeType: 'action',
    content: 'Mandatory reporting threshold met. File report within 24 hours.',
    actionType: 'report',
    isMandatory: true,
  },
  assess_evidence: {
    id: 'assess_evidence',
    nodeType: 'question',
    content: 'Is there credible evidence of abuse or neglect?',
    options: [
      { text: 'Yes - Clear evidence', nextNodeId: 'file_report' },
      { text: 'Uncertain - Needs investigation', nextNodeId: 'refer_investigation' },
      { text: 'No - Insufficient evidence', nextNodeId: 'monitor' },
    ],
  },
  file_report: {
    id: 'file_report',
    nodeType: 'action',
    content: 'File formal report to appropriate agency',
    actionType: 'report',
    isMandatory: false,
  },
  refer_investigation: {
    id: 'refer_investigation',
    nodeType: 'action',
    content: 'Refer case for further investigation',
    actionType: 'refer',
    isMandatory: false,
  },
  monitor: {
    id: 'monitor',
    nodeType: 'action',
    content: 'Continue monitoring. Schedule follow-up within 30 days.',
    actionType: 'monitor',
    isMandatory: false,
  },
};
