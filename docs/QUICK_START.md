# Quick Start Guide - RAG Implementation

This guide provides immediate next steps to begin implementing the RAG architecture.

## Prerequisites

- Python 3.8+ with backend dependencies installed
- Node.js 18+ for frontend
- PDFs located in `docs/` or `backend/api/docs/`

---

## Step 1: Generate Corpus JSON (5 minutes)

Run the corpus generation script to create the client-side search data:

```bash
cd /Users/ssekaran/CascadeProjects/social-service-screening-assistant

# Activate Python virtual environment if needed
source backend/venv/bin/activate  # or venv\Scripts\activate on Windows

# Generate corpus
python backend/scripts/generate_corpus_json.py
```

**Expected output:**
- File created: `frontend/public/protocol_corpus.json`
- Console shows: number of chunks, document types, file size

**Verify:**
```bash
ls -lh frontend/public/protocol_corpus.json
```

---

## Step 2: Install Frontend Dependencies

```bash
cd frontend

# Add BM25 search library
npm install wink-bm25-text-search

# Optional (Phase 3): Add semantic rerank capability
# npm install @xenova/transformers
```

---

## Step 3: Create Dev Branch

```bash
cd /Users/ssekaran/CascadeProjects/social-service-screening-assistant

# Create and switch to dev branch
git checkout -b develop

# Stage new files
git add docs/rag-architecture-roadmap.md
git add docs/QUICK_START.md
git add backend/scripts/generate_corpus_json.py
git add frontend/public/protocol_corpus.json  # if generated

# Commit
git commit -m "Add RAG architecture roadmap and corpus generation"

# Push to remote
git push -u origin develop
```

---

## Step 4: Implement Client-Side Search (Phase 1)

### A. Create search module

**File: `frontend/src/lib/search/bm25.ts`**

```typescript
import BM25 from 'wink-bm25-text-search';

export interface SearchResult {
  chunk_id: string;
  content: string;
  document_title: string;
  document_type: string;
  page_number: number;
  relevance_score: number;
}

interface CorpusEntry {
  chunk_id: string;
  content: string;
  document_title: string;
  document_type: string;
  page_number: number;
}

let bm25Instance: BM25 | null = null;
let corpus: CorpusEntry[] = [];

export async function initializeSearch(): Promise<void> {
  if (bm25Instance) return; // Already initialized

  // Load corpus
  const response = await fetch('/protocol_corpus.json');
  corpus = await response.json();

  // Initialize BM25
  bm25Instance = BM25();
  
  // Configure
  bm25Instance.defineConfig({ fldWeights: { content: 1 } });
  bm25Instance.definePrepTasks([
    bm25Instance.prepTask.lowercase,
    bm25Instance.prepTask.removeElisions,
    bm25Instance.prepTask.removePunctuations,
    bm25Instance.prepTask.tokenize,
    bm25Instance.prepTask.stem,
    bm25Instance.prepTask.removeStopWords
  ]);

  // Add documents
  corpus.forEach((doc, idx) => {
    bm25Instance!.addDoc({ content: doc.content }, idx);
  });

  bm25Instance.consolidate();
}

export function search(
  query: string,
  topK: number = 20,
  documentTypes?: string[]
): SearchResult[] {
  if (!bm25Instance) {
    throw new Error('Search not initialized. Call initializeSearch() first.');
  }

  // Search
  const results = bm25Instance.search(query, topK * 2); // Get extra for filtering

  // Map to corpus entries and filter
  const searchResults: SearchResult[] = results
    .map((result: any) => {
      const doc = corpus[result[0]];
      return {
        ...doc,
        relevance_score: result[1]
      };
    })
    .filter((result: SearchResult) => {
      if (!documentTypes || documentTypes.length === 0) return true;
      return documentTypes.includes(result.document_type);
    })
    .slice(0, topK);

  return searchResults;
}
```

### B. Update Search UI

**File: `frontend/src/pages/ProtocolSearch.tsx`** (create or update)

```typescript
import { useState, useEffect } from 'react';
import { initializeSearch, search, SearchResult } from '../lib/search/bm25';

export default function ProtocolSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    // Initialize search on mount
    initializeSearch()
      .then(() => setInitialized(true))
      .catch(err => console.error('Failed to initialize search:', err));
  }, []);

  const handleSearch = () => {
    if (!query.trim()) return;
    
    setLoading(true);
    try {
      const searchResults = search(query, 20);
      setResults(searchResults);
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Protocol Search</h1>
      
      {!initialized && (
        <div className="mb-4 text-gray-600">Loading search index...</div>
      )}

      <div className="mb-6">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          placeholder="Search protocols..."
          className="w-full px-4 py-2 border rounded-lg"
          disabled={!initialized}
        />
        <button
          onClick={handleSearch}
          disabled={!initialized || loading}
          className="mt-2 px-6 py-2 bg-blue-500 text-white rounded-lg disabled:opacity-50"
        >
          {loading ? 'Searching...' : 'Search'}
        </button>
      </div>

      <div className="space-y-4">
        {results.map((result) => (
          <div key={result.chunk_id} className="border rounded-lg p-4">
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-semibold">{result.document_title}</h3>
              <span className="text-sm text-gray-500">Page {result.page_number}</span>
            </div>
            <p className="text-gray-700 text-sm">{result.content}</p>
            <div className="mt-2 text-xs text-gray-500">
              Relevance: {result.relevance_score.toFixed(2)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
```

---

## Step 5: Test Locally

```bash
cd frontend
npm run dev
```

Navigate to the search page and verify:
- [ ] Search index loads
- [ ] Search returns relevant results
- [ ] Citations show correct document + page
- [ ] Results are ranked by relevance

---

## Step 6: Deploy to Vercel

```bash
cd /Users/ssekaran/CascadeProjects/social-service-screening-assistant

# Build frontend
cd frontend
npm run build

# Deploy (if Vercel CLI installed)
vercel --prod

# Or push to GitHub and let Vercel auto-deploy
git add .
git commit -m "Implement Phase 1: Client-side BM25 search"
git push origin develop
```

---

## Next Steps (Phase 2)

After Phase 1 is working:

1. **Set up Ollama locally**
   ```bash
   # Install Ollama: https://ollama.ai
   ollama pull llama3.1
   ```

2. **Create LLM provider abstraction**
   - See roadmap document for detailed structure

3. **Add `/api/generate` endpoint**
   - Vercel serverless function
   - Calls Ollama (local) or OpenAI (prod)

4. **Update UI for RAG responses**
   - "Get Guidance" button
   - Structured output display

---

## Troubleshooting

### Corpus generation fails
- Check that PDFs exist in `docs/` or `backend/api/docs/`
- Verify Python dependencies: `pip install pypdf`

### Search not working
- Check browser console for errors
- Verify `protocol_corpus.json` is in `frontend/public/`
- Check file size isn't too large (should be < 10MB for 2-4 PDFs)

### Vercel deployment issues
- Ensure `protocol_corpus.json` is committed to git
- Check build logs in Vercel dashboard
- Verify `frontend/dist` is being generated correctly

---

## Reference Documents

- **Full Roadmap**: `docs/rag-architecture-roadmap.md`
- **Backend Decision**: `docs/backend-deployment-decision-fastapi-faiss.md`

---

## Support

For questions or issues, refer to the detailed roadmap document or check:
- Vercel docs: https://vercel.com/docs
- wink-bm25 docs: https://github.com/winkjs/wink-bm25-text-search
