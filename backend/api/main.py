from fastapi import FastAPI, HTTPException, UploadFile, File, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import os
from dotenv import load_dotenv
import logging
from typing import List, Optional
import sys

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from models.schemas import (
    CaseCreate, CaseResponse, ScreeningSubmit, ScreeningQuestionResponse,
    AIAssistanceRequest, AIAssistanceResponse, DecisionTreeTraversal,
    ReportingAction, ScreeningRule, ScreeningRuleUpdate, DocumentUpload,
    SearchQuery, SearchResult, CaseAnalysis
)
from api.ollama_service import ollama_service
from document_processor.pdf_processor import pdf_processor
from vector_store.faiss_store import vector_store

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="Social Service Screening Assistant API",
    description="API for child abuse screening and reporting workflow",
    version="1.0.0"
)

# CORS configuration
allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,http://localhost:5173").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Health check endpoint
@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "version": "1.0.0",
        "services": {
            "ollama": "connected",  # TODO: Add actual health check
            "vector_store": "ready"
        }
    }

# Screening endpoints
@app.post("/api/screening/questions")
async def get_screening_questions():
    """Get all screening questions from rules"""
    # TODO: Implement Supabase query
    return {
        "questions": [],
        "message": "Supabase integration pending"
    }

@app.post("/api/screening/submit")
async def submit_screening_response(submission: ScreeningSubmit):
    """Submit a screening question response"""
    # TODO: Implement Supabase storage
    # TODO: Calculate risk score
    # TODO: Check for mandatory triggers
    return {
        "success": True,
        "risk_score": 0,
        "message": "Response recorded"
    }

@app.post("/api/screening/ai-assist", response_model=AIAssistanceResponse)
async def get_ai_assistance(request: AIAssistanceRequest):
    """Get AI assistance for a screening question"""
    try:
        # Get relevant context from vector store
        protocol_context = vector_store.get_context_for_question(
            question=request.context,
            document_types=["screening_guide", "protocol"],
            top_k=3
        )
        
        # Get AI suggestion from Ollama
        assistance = await ollama_service.get_screening_assistance(
            question_text=request.context,
            case_details=request.case_details,
            protocol_context=protocol_context
        )
        
        # Search for relevant protocol sections
        relevant_protocols = await ollama_service.search_protocols(
            query=request.context,
            context_documents=[protocol_context]
        )
        
        return AIAssistanceResponse(
            suggestion=assistance["suggestion"],
            relevant_protocols=relevant_protocols[:3],
            confidence=assistance["confidence"]
        )
    
    except Exception as e:
        logger.error(f"Error getting AI assistance: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/screening/analyze")
async def analyze_case(case_id: str):
    """Analyze case and provide risk assessment"""
    # TODO: Fetch screening responses from Supabase
    # TODO: Calculate total risk
    # TODO: Get AI analysis
    return {
        "message": "Analysis endpoint - implementation pending"
    }

# Decision tree endpoints
@app.post("/api/decision-tree/traverse")
async def traverse_decision_tree(traversal: DecisionTreeTraversal):
    """Traverse decision tree based on response"""
    # TODO: Implement decision tree logic
    # TODO: Store traversal history
    return {
        "next_node": None,
        "message": "Decision tree traversal - implementation pending"
    }

@app.get("/api/decision-tree/start")
async def get_start_node():
    """Get the starting node of decision tree"""
    # TODO: Fetch from Supabase
    return {
        "node_id": "start",
        "message": "Start node - implementation pending"
    }

# Reporting endpoints
@app.post("/api/reporting/submit")
async def submit_report(action: ReportingAction):
    """Submit a reporting action"""
    # TODO: Store in Supabase
    # TODO: Generate report reference
    # TODO: Send notifications
    return {
        "success": True,
        "report_reference": "REP-2024-001",
        "message": "Report submitted"
    }

# Document management endpoints
@app.post("/api/documents/upload")
async def upload_document(
    file: UploadFile = File(...),
    document_type: str = "screening_guide",
    title: str = "Untitled Document"
):
    """Upload and process a PDF document"""
    try:
        logger.info(f"Starting upload for: {file.filename}")
        
        # Validate file type
        if not file.filename.endswith('.pdf'):
            raise HTTPException(status_code=400, detail="Only PDF files are supported")
        
        # Save file
        logger.info(f"Saving file to disk...")
        docs_path = os.getenv("DOCS_PATH", "./docs")
        file_path = os.path.join(docs_path, document_type, file.filename)
        os.makedirs(os.path.dirname(file_path), exist_ok=True)
        
        with open(file_path, "wb") as f:
            content = await file.read()
            f.write(content)
        
        logger.info(f"File saved. Starting PDF processing...")
        
        # Process document
        chunks = pdf_processor.process_document(
            pdf_path=file_path,
            document_type=document_type,
            title=title
        )
        
        logger.info(f"PDF processed into {len(chunks)} chunks. Generating embeddings...")
        
        # Add to vector store (this is the slow part)
        vector_store.add_documents(chunks)
        
        logger.info(f"Embeddings generated and stored. Upload complete!")
        
        # TODO: Store metadata in Supabase
        
        return {
            "success": True,
            "file_path": file_path,
            "chunks_processed": len(chunks),
            "message": f"Document '{title}' processed successfully"
        }
    
    except Exception as e:
        logger.error(f"Error uploading document: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/documents/search", response_model=List[SearchResult])
async def search_documents(query: SearchQuery):
    """Search protocol documents (keyword/BM25)"""
    try:
        results = vector_store.search_keyword(
            query=query.query,
            top_k=query.top_k,
            document_types=query.document_types
        )
        
        search_results = []
        for result in results:
            metadata = result["metadata"]

            chunk_id = ":".join(
                [
                    str(metadata.get("title", "Unknown")),
                    str(metadata.get("page_number", "")),
                    str(metadata.get("chunk_index", "")),
                ]
            )
            search_results.append(SearchResult(
                chunk_id=chunk_id,
                content=metadata.get("text", ""),
                document_title=metadata.get("title", "Unknown"),
                document_type=metadata.get("document_type", "unknown"),
                relevance_score=result["relevance_score"],
                page_number=metadata.get("page_number")
            ))
        
        return search_results
    
    except Exception as e:
        logger.error(f"Error searching documents: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/documents/stats")
async def get_document_stats():
    """Get vector store statistics"""
    return vector_store.get_stats()

# Admin endpoints for rule management
@app.get("/api/admin/rules")
async def get_all_rules():
    """Get all screening rules"""
    # TODO: Fetch from Supabase
    return {
        "rules": [],
        "message": "Rules endpoint - implementation pending"
    }

@app.post("/api/admin/rules")
async def create_rule(rule: ScreeningRule):
    """Create a new screening rule"""
    # TODO: Store in Supabase
    return {
        "success": True,
        "message": "Rule created"
    }

@app.put("/api/admin/rules/{rule_id}")
async def update_rule(rule_id: str, update: ScreeningRuleUpdate):
    """Update an existing rule"""
    # TODO: Update in Supabase
    # TODO: Increment version
    return {
        "success": True,
        "message": "Rule updated"
    }

@app.delete("/api/admin/rules/{rule_id}")
async def deactivate_rule(rule_id: str):
    """Deactivate a rule (soft delete)"""
    # TODO: Set is_active = false in Supabase
    return {
        "success": True,
        "message": "Rule deactivated"
    }

# Case management endpoints
@app.post("/api/cases", response_model=CaseResponse)
async def create_case(case: CaseCreate):
    """Create a new case"""
    # TODO: Store in Supabase
    # TODO: Generate case number
    return {
        "message": "Case creation - implementation pending"
    }

@app.get("/api/cases/{case_id}")
async def get_case(case_id: str):
    """Get case details"""
    # TODO: Fetch from Supabase
    return {
        "message": "Case retrieval - implementation pending"
    }

@app.get("/api/cases")
async def list_cases(status: Optional[str] = None):
    """List cases for current user"""
    # TODO: Fetch from Supabase with filters
    return {
        "cases": [],
        "message": "Case listing - implementation pending"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "api.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
