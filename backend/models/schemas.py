from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum

class SeverityLevel(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"

class CaseStatus(str, Enum):
    SCREENING = "screening"
    REPORTING = "reporting"
    COMPLETED = "completed"
    CLOSED = "closed"

class QuestionType(str, Enum):
    YES_NO = "yes_no"
    MULTIPLE_CHOICE = "multiple_choice"
    TEXT = "text"
    SCALE = "scale"

class NodeType(str, Enum):
    QUESTION = "question"
    ACTION = "action"
    END = "end"

# Request/Response Models
class CaseCreate(BaseModel):
    child_age: int = Field(..., ge=0, le=18)
    child_gender: Optional[str] = None
    concern_type: str
    initial_description: str
    severity_level: Optional[SeverityLevel] = SeverityLevel.LOW

class CaseResponse(BaseModel):
    id: str
    case_number: str
    child_age: int
    child_gender: Optional[str]
    concern_type: str
    initial_description: str
    severity_level: SeverityLevel
    status: CaseStatus
    created_at: datetime
    updated_at: datetime

class ScreeningQuestionResponse(BaseModel):
    question_id: str
    question_text: str
    question_order: int
    response: Dict[str, Any]
    risk_score: int = 0
    case_worker_notes: Optional[str] = None

class ScreeningSubmit(BaseModel):
    case_id: str
    question_id: str
    response: Dict[str, Any]
    case_worker_notes: Optional[str] = None

class AIAssistanceRequest(BaseModel):
    case_id: str
    question_id: str
    context: str
    case_details: Dict[str, Any]

class AIAssistanceResponse(BaseModel):
    suggestion: str
    relevant_protocols: List[str]
    confidence: float

class DecisionTreeNode(BaseModel):
    node_id: str
    node_type: NodeType
    content: Dict[str, Any]
    parent_node_id: Optional[str] = None
    conditions: Optional[Dict[str, Any]] = None

class DecisionTreeTraversal(BaseModel):
    case_id: str
    current_node_id: str
    response: Optional[Dict[str, Any]] = None

class ReportingAction(BaseModel):
    case_id: str
    decision_path: List[str]
    agency_name: str
    report_details: Dict[str, Any]
    follow_up_required: bool = False
    follow_up_date: Optional[datetime] = None

class ScreeningRule(BaseModel):
    rule_type: str
    rule_data: Dict[str, Any]
    version: int = 1
    is_active: bool = True

class ScreeningRuleUpdate(BaseModel):
    rule_data: Dict[str, Any]
    version: Optional[int] = None

class DocumentUpload(BaseModel):
    document_type: str
    title: str
    version: Optional[str] = None

class DocumentMetadata(BaseModel):
    id: str
    document_type: str
    title: str
    file_path: str
    version: Optional[str]
    is_active: bool
    uploaded_at: datetime

class SearchQuery(BaseModel):
    query: str
    document_types: Optional[List[str]] = None
    top_k: int = 20

class SearchResult(BaseModel):
    chunk_id: Optional[str] = None
    content: str
    document_title: str
    document_type: str
    relevance_score: float
    page_number: Optional[int] = None

class CaseAnalysis(BaseModel):
    case_id: str
    total_risk_score: int
    severity_level: SeverityLevel
    mandatory_triggers: List[str]
    recommended_action: str
    reasoning: str
