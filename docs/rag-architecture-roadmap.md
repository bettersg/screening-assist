# RAG Architecture & Implementation Roadmap
**Social Service Screening Assistant**  
*Document Version: 1.0*  
*Last Updated: January 2, 2026*

---

## Executive Summary

This document outlines the evolution of the Social Service Screening Assistant from a basic protocol search system to a full RAG (Retrieval-Augmented Generation) architecture capable of generating decision-tree summaries and suggested approaches for caseworkers.

**Key Decisions:**
- **Local Development**: Ollama for LLM inference
- **Production (Vercel)**: Managed LLM API (OpenAI/Anthropic/etc.)
- **Retrieval**: BM25/keyword search (Phase 1) → Hybrid with semantic rerank (Phase 2) → Optional vector DB (Phase 3)
- **Deployment**: Vercel for frontend + serverless API functions

---

## Current State (Baseline)

### What Exists
- **Frontend**: React + TypeScript + Vite
- **Backend**: FastAPI + Python
  - PDF processing (`pypdf`)
  - FAISS vector store with sentence-transformers embeddings
  - BM25 keyword search (recently added)
- **Data**: 2-4 public PDF protocol documents (CARG, VARG, NAVH)
- **Search API**: `POST /api/documents/search`
  - Returns: `{chunk_id, content, document_title, document_type, relevance_score, page_number}`
  - Default `top_k=20`

### Current Limitations
- Search only (no generation)
- Backend requires Python runtime (not Vercel-friendly)
- No decision-tree guidance or suggested approaches
- No structured output for caseworkers

---

## Target Architecture (Full RAG)

### High-Level Flow
```
User Question + Case Context
    ↓
[1] Retrieval (BM25/Hybrid)
    ↓
Top 20 relevant chunks with citations
    ↓
[2] Prompt Assembly
    ↓
[3] LLM Generation (Ollama local / Managed API prod)
    ↓
Structured Response:
  - Summary
  - Decision-tree guidance
  - Suggested approaches
  - Citations (doc + page)
  - Follow-up questions
  - Safety disclaimers
```

### Core Components

#### 1. Retrieval Layer
- **Phase 1 (MVP)**: BM25 keyword search
- **Phase 2**: Hybrid (BM25 + client-side semantic rerank)
- **Phase 3**: Optional vector DB if corpus scales

#### 2. Generation Layer
- **Interface**: Single abstraction for LLM calls
- **Local**: Ollama HTTP API (`http://localhost:11434`)
- **Production**: Managed LLM API with secrets in Vercel env vars

#### 3. Output Schema (Structured JSON)
```typescript
interface RagResponse {
  summary: string;
  suggested_approaches: SuggestedApproach[];
  decision_tree_summary: DecisionNode[];
  follow_up_questions: string[];
  citations: Citation[];
  disclaimer: string;
  confidence?: number;
  uncertainties?: string[];
}

interface SuggestedApproach {
  step: number;
  action: string;
  rationale: string;
  citations: string[]; // chunk_ids
}

interface DecisionNode {
  condition: string;
  then_action: string;
  else_action?: string;
  citations: string[];
}

interface Citation {
  chunk_id: string;
  document_title: string;
  page_number: number;
  snippet: string;
}
```

---

## Implementation Roadmap

### Phase 1: Vercel-Ready Retrieval (MVP)
**Goal**: Deploy search to Vercel without Python backend dependency

**Tasks:**
1. **Generate static corpus JSON**
   - Run Python script to process PDFs → `frontend/public/protocol_corpus.json`
   - Schema: `{chunk_id, content, document_title, document_type, page_number}[]`
   - Commit to repo (public PDFs, so OK to version)

2. **Implement client-side BM25 search**
   - Add `wink-bm25-text-search` or `minisearch` to frontend
   - Create `src/lib/search/bm25.ts` module
   - Load corpus on Search page mount
   - Return top 20 results

3. **Update UI**
   - Remove backend API calls for search
   - Display results with citations (doc title + page number)
   - Add loading states

4. **Deploy to Vercel**
   - Frontend only (static + client JS)
   - No backend needed for Phase 1

**Deliverables:**
- ✅ Working keyword search on Vercel
- ✅ No external backend dependency
- ✅ Page-level citations

**Timeline**: 1-2 days

---

### Phase 2: Add RAG Generation
**Goal**: Generate decision-tree summaries and suggested approaches

**Tasks:**
1. **Create LLM provider abstraction**
   - File: `backend/llm/provider.ts` (or `.py` if keeping Python)
   - Interface: `generateRagResponse(question, caseContext, chunks)`
   - Implementations:
     - `OllamaProvider` (local dev)
     - `OpenAIProvider` (or Anthropic/Gemini for prod)

2. **Add Vercel API route for generation**
   - File: `api/generate.ts` (Vercel serverless function)
   - Endpoint: `POST /api/generate`
   - Request body:
     ```json
     {
       "question": "string",
       "case_context": {
         "child_age": number,
         "concern_type": "string",
         "severity": "string"
       },
       "retrieved_chunks": [...] // optional, or do retrieval server-side
     }
     ```
   - Response: `RagResponse` (structured JSON)

3. **Implement prompt engineering**
   - System prompt for caseworker assistance
   - Few-shot examples for decision-tree format
   - Citation enforcement (must reference chunk_ids)
   - Safety disclaimers

4. **Environment configuration**
   - **Local** (`.env.local`):
     ```
     LLM_PROVIDER=ollama
     OLLAMA_BASE_URL=http://localhost:11434
     OLLAMA_MODEL=llama3.1
     ```
   - **Vercel** (env vars in dashboard):
     ```
     LLM_PROVIDER=openai
     OPENAI_API_KEY=<secret>
     OPENAI_MODEL=gpt-4o-mini
     ```

5. **Update frontend UI**
   - Add "Get Guidance" button on search results
   - Show structured response:
     - Summary section
     - Decision-tree visualization
     - Suggested approaches (numbered steps)
     - Citations as footnotes
     - Disclaimer at bottom

**Deliverables:**
- ✅ Working RAG generation locally (Ollama)
- ✅ Working RAG generation on Vercel (managed API)
- ✅ Structured, user-friendly output
- ✅ Proper citations

**Timeline**: 3-5 days

---

### Phase 3: Semantic Rerank (Optional Quality Boost)
**Goal**: Improve retrieval quality without full vector DB

**Tasks:**
1. **Add Transformers.js to frontend**
   - Dependency: `@xenova/transformers`
   - Model: `Xenova/all-MiniLM-L6-v2` (small, fast)

2. **Implement rerank in WebWorker**
   - File: `src/workers/rerank.worker.ts`
   - Load model lazily (only on Search page)
   - Embed query + top 50 BM25 candidates
   - Rerank and return top 20

3. **Progressive enhancement**
   - Show BM25 results immediately
   - Display "Refining results..." indicator
   - Reorder when rerank completes (Option A)
   - Fallback to BM25-only if WebGPU unavailable or timeout

**Deliverables:**
- ✅ Better semantic matching
- ✅ Works on desktop (WebGPU)
- ✅ Graceful degradation on mobile

**Timeline**: 2-3 days

---

### Phase 4: Scale & Optimize (Future)
**Goal**: Handle larger corpus and higher traffic

**Considerations:**
- **Vector DB**: If corpus grows beyond 10-20 PDFs, consider:
  - Pinecone / Weaviate / Qdrant (managed)
  - Or self-hosted FAISS on a separate backend (Render/Fly/Railway)
- **Caching**: Cache LLM responses for common questions
- **Rate limiting**: Protect against abuse
- **Authentication**: Restrict generation to logged-in caseworkers
- **Monitoring**: Track LLM costs, latency, error rates

**Timeline**: TBD based on usage

---

## Technical Specifications

### Dependencies

#### Frontend (Phase 1-3)
```json
{
  "dependencies": {
    "wink-bm25-text-search": "^2.1.0",
    "@xenova/transformers": "^2.17.0"
  }
}
```

#### Backend/API (Phase 2)
**If using Node/TS for Vercel functions:**
```json
{
  "dependencies": {
    "openai": "^4.0.0",
    "anthropic": "^0.20.0"
  }
}
```

**If keeping Python (separate host):**
```txt
httpx
openai
anthropic
```

### File Structure (Proposed)

```
social-service-screening-assistant/
├── frontend/
│   ├── public/
│   │   └── protocol_corpus.json          # Generated from PDFs
│   ├── src/
│   │   ├── lib/
│   │   │   └── search/
│   │   │       ├── bm25.ts               # Client-side BM25
│   │   │       └── types.ts              # SearchResult, RagResponse
│   │   ├── workers/
│   │   │   └── rerank.worker.ts          # Semantic rerank (Phase 3)
│   │   └── pages/
│   │       └── ProtocolSearch.tsx        # Updated UI
│   └── package.json
├── api/                                   # Vercel serverless functions
│   ├── generate.ts                        # RAG generation endpoint
│   └── lib/
│       └── llm/
│           ├── provider.ts                # LLM abstraction
│           ├── ollama.ts                  # Local provider
│           └── openai.ts                  # Prod provider
├── backend/                               # Python (optional, for corpus generation)
│   ├── scripts/
│   │   └── generate_corpus.py            # PDF → JSON
│   └── (existing FastAPI code)
├── docs/
│   ├── rag-architecture-roadmap.md       # This document
│   └── backend-deployment-decision-fastapi-faiss.md
└── vercel.json                            # Vercel config
```

### API Contracts

#### POST /api/generate
**Request:**
```json
{
  "question": "What should I do if I suspect physical abuse of a 7-year-old?",
  "case_context": {
    "child_age": 7,
    "concern_type": "physical_abuse",
    "severity": "medium"
  },
  "retrieved_chunks": [
    {
      "chunk_id": "CARG:12:0",
      "content": "...",
      "document_title": "CARG July 2019",
      "page_number": 12
    }
  ]
}
```

**Response:**
```json
{
  "summary": "Based on the case details and protocol guidance...",
  "suggested_approaches": [
    {
      "step": 1,
      "action": "Document observable indicators",
      "rationale": "Physical evidence must be recorded...",
      "citations": ["CARG:12:0"]
    }
  ],
  "decision_tree_summary": [
    {
      "condition": "If visible injuries are present",
      "then_action": "Immediate report to NAVH required",
      "citations": ["CARG:15:2"]
    }
  ],
  "follow_up_questions": [
    "Are there any witnesses to the incident?",
    "Has the child disclosed any information?"
  ],
  "citations": [
    {
      "chunk_id": "CARG:12:0",
      "document_title": "CARG July 2019",
      "page_number": 12,
      "snippet": "Physical abuse indicators include..."
    }
  ],
  "disclaimer": "This guidance is based on official protocols but does not replace professional judgment. Always escalate urgent cases immediately.",
  "confidence": 0.85
}
```

---

## Environment Variables Reference

### Local Development
```bash
# .env.local
LLM_PROVIDER=ollama
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.1

# Optional: if testing managed API locally
# LLM_PROVIDER=openai
# OPENAI_API_KEY=sk-...
```

### Vercel Production
```bash
# Set in Vercel Dashboard → Settings → Environment Variables
LLM_PROVIDER=openai
OPENAI_API_KEY=<secret>
OPENAI_MODEL=gpt-4o-mini

# Or for Anthropic:
# LLM_PROVIDER=anthropic
# ANTHROPIC_API_KEY=<secret>
# ANTHROPIC_MODEL=claude-3-haiku-20240307
```

---

## Testing Strategy

### Phase 1 (Search)
- [ ] Corpus JSON generates correctly with all metadata
- [ ] BM25 search returns relevant results for sample queries
- [ ] Citations display correctly (doc title + page)
- [ ] Works on mobile and desktop

### Phase 2 (RAG)
- [ ] Ollama integration works locally
- [ ] Managed API integration works on Vercel
- [ ] Structured output matches schema
- [ ] Citations are accurate and traceable
- [ ] Disclaimer always present
- [ ] Error handling for LLM failures

### Phase 3 (Semantic Rerank)
- [ ] Model loads without blocking UI
- [ ] Rerank improves result quality (manual eval)
- [ ] Graceful fallback on unsupported devices
- [ ] Performance acceptable on mobile

---

## Risk Mitigation

### Technical Risks
| Risk | Mitigation |
|------|-----------|
| LLM API costs exceed budget | Start with rate limiting; use cheaper models (gpt-4o-mini, claude-haiku); cache common queries |
| Semantic rerank too slow on mobile | Make it optional; timeout after 1.5s; show BM25 results immediately |
| Corpus JSON too large for browser | Lazy-load by document type; or move retrieval server-side |
| LLM generates incorrect guidance | Add confidence scores; require citations; prominent disclaimers; human review for critical cases |

### Operational Risks
| Risk | Mitigation |
|------|-----------|
| Abuse of generation endpoint | Rate limiting (per IP/user); require auth for production |
| Outdated protocol documents | Version corpus JSON; add "last updated" timestamp; periodic review process |
| Liability concerns | Clear disclaimers; log all generations; don't replace human judgment |

---

## Success Metrics

### Phase 1
- Search latency < 200ms on desktop
- Search works offline (after initial load)
- 100% of chunks have valid citations

### Phase 2
- Generation latency < 5s (p95)
- 90%+ of responses include valid citations
- User feedback: "helpful" rating > 70%

### Phase 3
- Semantic rerank improves relevance (A/B test or manual eval)
- No degradation in mobile UX

---

## Next Steps (Immediate)

1. **Create dev branch**: `develop` or `rag-mvp`
2. **Generate corpus JSON**: Run Python script to create `protocol_corpus.json`
3. **Implement Phase 1**: Client-side BM25 search
4. **Deploy to Vercel**: Validate search works in production
5. **Begin Phase 2**: LLM provider abstraction + `/api/generate` endpoint

---

## References

- [Backend Deployment Decision Doc](./backend-deployment-decision-fastapi-faiss.md)
- [Vercel Serverless Functions](https://vercel.com/docs/functions/serverless-functions)
- [Transformers.js Documentation](https://huggingface.co/docs/transformers.js)
- [Ollama API Reference](https://github.com/ollama/ollama/blob/main/docs/api.md)

---

## Document History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-01-02 | Initial roadmap and architecture definition |

