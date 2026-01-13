# 🤖 Future Enhancement: True AI Assistance with LLM

## Current State: Protocol Search ✅

**What we have now:**
- Semantic search using vector embeddings
- Returns relevant document sections
- Shows page numbers and relevance scores
- Fast and accurate retrieval

**What it doesn't do:**
- Generate summaries
- Answer questions in natural language
- Synthesize information from multiple sources
- Provide reasoning or recommendations

---

## Future Enhancement: Add LLM Layer

### Architecture

```
User Question
    ↓
[1] Semantic Search (Current - DONE ✅)
    ↓
Retrieved Protocol Sections (3-5 chunks)
    ↓
[2] LLM Processing (Future - TODO 📝)
    ↓
Generated Summary/Answer
    ↓
Display to User
```

---

## Implementation Plan

### Phase 1: Backend LLM Integration

#### 1.1 Add LLM Service
Create `/backend/api/llm_service.py`:

```python
import requests
import os
from typing import List, Dict

class LLMService:
    """Service for LLM-based summarization using LM Studio"""
    
    def __init__(self):
        self.endpoint = os.getenv("LMSTUDIO_ENDPOINT", "http://127.0.0.1:11434")
        self.model = "deepseek-r1"  # User's preferred model
        self.timeout = 180  # 3 minutes
    
    def summarize_protocol_sections(
        self, 
        question: str, 
        sections: List[Dict]
    ) -> str:
        """
        Generate a summary from protocol sections
        
        Args:
            question: The user's question
            sections: List of retrieved protocol sections
        
        Returns:
            Generated summary/answer
        """
        # Build context from sections
        context = self._build_context(sections)
        
        # Create prompt
        prompt = self._create_prompt(question, context)
        
        # Call LLM
        response = self._call_llm(prompt)
        
        return response
    
    def _build_context(self, sections: List[Dict]) -> str:
        """Build context string from protocol sections"""
        context_parts = []
        for i, section in enumerate(sections, 1):
            context_parts.append(
                f"[Section {i} - {section['document_title']}, "
                f"Page {section['page_number']}]\n"
                f"{section['content']}\n"
            )
        return "\n".join(context_parts)
    
    def _create_prompt(self, question: str, context: str) -> str:
        """Create prompt for LLM"""
        return f"""You are an expert social worker assistant helping with child abuse screening and reporting protocols.

Based on the following protocol sections, provide a clear, concise answer to the question.

PROTOCOL SECTIONS:
{context}

QUESTION: {question}

INSTRUCTIONS:
- Provide a direct, actionable answer
- Reference specific protocol sections when relevant
- If the protocols indicate mandatory reporting, emphasize this
- Keep the response focused and professional
- If the information is insufficient, say so clearly

ANSWER:"""
    
    def _call_llm(self, prompt: str) -> str:
        """Call LM Studio API"""
        payload = {
            "model": self.model,
            "messages": [
                {"role": "system", "content": "You are a helpful social work protocol assistant."},
                {"role": "user", "content": prompt}
            ],
            "temperature": 0.3,  # Lower for more consistent answers
            "max_tokens": 1000
        }
        
        try:
            response = requests.post(
                f"{self.endpoint}/v1/chat/completions",
                json=payload,
                timeout=self.timeout
            )
            response.raise_for_status()
            
            result = response.json()
            return result["choices"][0]["message"]["content"]
        
        except Exception as e:
            return f"Error generating summary: {str(e)}"

# Global instance
llm_service = LLMService()
```

#### 1.2 Update API Endpoint
Modify `/backend/api/main.py`:

```python
from api.llm_service import llm_service

@app.post("/api/documents/search-with-summary")
async def search_with_summary(query: SearchQuery):
    """Search protocol documents and generate AI summary"""
    try:
        # Step 1: Semantic search (existing)
        results = vector_store.search(
            query=query.query,
            top_k=query.top_k,
            document_types=query.document_types
        )
        
        # Step 2: Format results
        search_results = []
        for result in results:
            metadata = result["metadata"]
            search_results.append({
                "content": metadata.get("text", ""),
                "document_title": metadata.get("title", "Unknown"),
                "document_type": metadata.get("document_type", "unknown"),
                "relevance_score": result["relevance_score"],
                "page_number": metadata.get("page_number")
            })
        
        # Step 3: Generate AI summary (NEW)
        summary = llm_service.summarize_protocol_sections(
            question=query.query,
            sections=search_results
        )
        
        return {
            "query": query.query,
            "summary": summary,
            "sources": search_results
        }
    
    except Exception as e:
        logger.error(f"Error in search with summary: {e}")
        raise HTTPException(status_code=500, detail=str(e))
```

---

### Phase 2: Frontend Integration

#### 2.1 Update API Service
Add to `/frontend/src/services/api.ts`:

```typescript
export interface ProtocolSearchWithSummary {
  query: string;
  summary: string;
  sources: {
    content: string;
    documentTitle: string;
    documentType: string;
    pageNumber: number;
    relevanceScore: number;
  }[];
}

export const searchDocumentsWithSummary = async (
  query: string, 
  topK: number = 3
): Promise<ProtocolSearchWithSummary> => {
  const response = await api.post('/api/documents/search-with-summary', {
    query,
    top_k: topK,
  });
  return response.data;
};
```

#### 2.2 Update Protocol Search Panel
Modify `/frontend/src/components/AIAssistancePanel.tsx`:

```typescript
// Add toggle for AI summary
const [useAISummary, setUseAISummary] = useState(false);
const [summary, setSummary] = useState<string | null>(null);

const handleSearch = async () => {
  if (!query.trim()) return;
  
  setLoading(true);
  setError(null);
  
  try {
    if (useAISummary) {
      // Use new endpoint with AI summary
      const result = await searchDocumentsWithSummary(query, 3);
      setSummary(result.summary);
      setAssistance({
        query: result.query,
        results: result.sources
      });
    } else {
      // Use existing semantic search
      const results = await searchDocuments(query, 3);
      setAssistance(results);
      setSummary(null);
    }
  } catch (err) {
    setError('Failed to search protocol documents.');
  } finally {
    setLoading(false);
  }
};

// In render, add summary display
{summary && (
  <div style={{ 
    padding: '1rem', 
    backgroundColor: '#f0fdf4', 
    borderRadius: '0.375rem',
    marginBottom: '1rem',
    border: '1px solid #86efac'
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
      <Sparkles size={16} style={{ color: '#16a34a' }} />
      <span className="font-semibold" style={{ color: '#16a34a' }}>
        AI Summary
      </span>
    </div>
    <p style={{ margin: 0, lineHeight: '1.6' }}>{summary}</p>
  </div>
)}
```

---

### Phase 3: UI Enhancements

#### 3.1 Add Toggle Switch
```tsx
<div style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
  <input
    type="checkbox"
    id="ai-summary"
    checked={useAISummary}
    onChange={(e) => setUseAISummary(e.target.checked)}
  />
  <label htmlFor="ai-summary" className="text-sm">
    Generate AI Summary (requires LM Studio)
  </label>
</div>
```

#### 3.2 Update Button Text
```tsx
<button className="btn-primary" onClick={handleSearch}>
  {useAISummary ? (
    <>
      <Sparkles size={16} />
      Get AI Guidance
    </>
  ) : (
    <>
      <BookOpen size={16} />
      Search Protocol Documents
    </>
  )}
</button>
```

---

## Configuration

### Environment Variables

Add to `/backend/.env`:
```bash
LMSTUDIO_ENDPOINT=http://127.0.0.1:11434
LLM_MODEL=deepseek-r1
LLM_TIMEOUT=180
```

Add to `/frontend/.env`:
```bash
VITE_AI_SUMMARY_ENABLED=true
```

---

## Benefits of Adding LLM Layer

### 1. **Better User Experience**
- Natural language answers instead of raw text chunks
- Synthesized information from multiple sources
- Actionable guidance

### 2. **Improved Accuracy**
- LLM can interpret context
- Can identify contradictions
- Provides reasoning

### 3. **Time Savings**
- No need to read through multiple sections
- Direct answers to questions
- Highlighted key points

### 4. **Flexibility**
- Can ask follow-up questions
- Can request clarification
- Can get examples

---

## Example Usage

### Before (Protocol Search Only):
**User**: "What are physical abuse indicators?"

**System Returns**:
- 3 document sections with raw text
- User must read and interpret

### After (With AI Summary):
**User**: "What are physical abuse indicators?"

**AI Summary**:
> "According to the screening protocol (SSSG July 2019, Page 15), key physical abuse indicators include:
> 
> 1. **Visible injuries**: Bruises, burns, fractures in various stages of healing
> 2. **Injury patterns**: Injuries inconsistent with the explanation provided
> 3. **Behavioral signs**: Child appears fearful, withdrawn, or overly compliant
> 4. **Developmental concerns**: Delays or regression in development
> 
> The protocol emphasizes that if multiple indicators are present, particularly with unexplained injuries, this may meet the threshold for mandatory reporting. Refer to the decision tree on page 13 for reporting guidance."

**Plus**: Original source sections shown below for reference

---

## Testing Plan

1. **Unit Tests**: Test LLM service with mock responses
2. **Integration Tests**: Test full search → summarize flow
3. **User Testing**: Get feedback from social workers
4. **Performance Testing**: Measure response times
5. **Accuracy Testing**: Verify summaries against protocols

---

## Rollout Strategy

### Phase 1: Optional Feature
- Add as opt-in toggle
- Keep protocol search as default
- Gather user feedback

### Phase 2: Gradual Adoption
- Make AI summary default for experienced users
- Keep both options available
- Monitor usage patterns

### Phase 3: Full Integration
- AI summary becomes primary interface
- Protocol search available as "Show Sources"
- Continuous improvement based on feedback

---

## Estimated Effort

- **Backend LLM Integration**: 4-6 hours
- **Frontend Updates**: 2-3 hours
- **Testing & Refinement**: 3-4 hours
- **Documentation**: 1-2 hours

**Total**: ~10-15 hours

---

## Prerequisites

1. ✅ LM Studio running with DeepSeek R1
2. ✅ Backend API functional
3. ✅ Vector store with documents loaded
4. ✅ Frontend protocol search working

---

## Next Steps

1. **Immediate**: Test current protocol search thoroughly
2. **Short-term**: Set up LM Studio with DeepSeek R1
3. **Medium-term**: Implement LLM service backend
4. **Long-term**: Add frontend AI summary toggle

---

**Status**: 📝 Planning Phase  
**Priority**: Medium (after core features stable)  
**Complexity**: Medium  
**Value**: High (significantly improves UX)
