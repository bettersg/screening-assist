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

let corpus: CorpusEntry[] = [];

type Term = string;

let docsTokens: Term[][] = [];
let docTermFreqs: Array<Map<Term, number>> = [];
let docLengths: number[] = [];
let avgDocLength = 0;
let docFreq: Map<Term, number> = new Map();
let corpusReady = false;

const BM25_K1 = 1.2;
const BM25_B = 0.75;

function tokenize(text: string): Term[] {
  if (!text) return [];
  return (text.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter(Boolean);
}

function buildIndex(): void {
  docsTokens = [];
  docTermFreqs = [];
  docLengths = [];
  avgDocLength = 0;
  docFreq = new Map();

  for (const doc of corpus) {
    const tokens = tokenize(doc.content);
    docsTokens.push(tokens);
    docLengths.push(tokens.length);

    const tf = new Map<Term, number>();
    for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + 1);
    docTermFreqs.push(tf);

    // doc frequency: count each term once per document
    for (const term of new Set(tokens)) {
      docFreq.set(term, (docFreq.get(term) ?? 0) + 1);
    }
  }

  const totalLen = docLengths.reduce((a, b) => a + b, 0);
  avgDocLength = corpus.length > 0 ? totalLen / corpus.length : 0;
  corpusReady = true;
}

export async function initializeSearch(): Promise<void> {
  if (corpusReady) return; // Already initialized

  // Load corpus
  const baseUrl = new URL(import.meta.env.BASE_URL ?? '/', window.location.origin);
  const corpusUrl = new URL('protocol_corpus.json', baseUrl).toString();
  const response = await fetch(corpusUrl);
  if (!response.ok) {
    let responseSnippet = '';
    try {
      responseSnippet = (await response.text()).slice(0, 300);
    } catch {
      // Ignore
    }
    throw new Error(
      `Failed to load search corpus (${response.status} ${response.statusText}) from ${corpusUrl}${
        responseSnippet ? `: ${responseSnippet}` : ''
      }`
    );
  }

  try {
    corpus = (await response.json()) as CorpusEntry[];
  } catch (e) {
    throw new Error(`Failed to parse search corpus JSON from ${corpusUrl}: ${String(e)}`);
  }

  if (!Array.isArray(corpus) || corpus.length === 0) {
    throw new Error(`Search corpus JSON from ${corpusUrl} was empty or invalid`);
  }

  buildIndex();
}

export function search(
  query: string,
  topK: number = 20,
  documentTypes?: string[]
): SearchResult[] {
  if (!corpusReady) throw new Error('Search not initialized. Call initializeSearch() first.');

  if (!query.trim()) {
    return [];
  }

  const queryTerms = tokenize(query);
  if (queryTerms.length === 0) return [];

  const N = corpus.length;
  const scores: Array<{ idx: number; score: number }> = [];

  for (let i = 0; i < N; i++) {
    const meta = corpus[i];
    if (documentTypes && documentTypes.length > 0 && !documentTypes.includes(meta.document_type)) {
      continue;
    }

    const dl = docLengths[i] || 0;
    const tf = docTermFreqs[i];
    let score = 0;

    for (const term of queryTerms) {
      const f = tf.get(term) ?? 0;
      if (f === 0) continue;

      const df = docFreq.get(term) ?? 0;
      // IDF with BM25+ smoothing
      const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));

      const denom = f + BM25_K1 * (1 - BM25_B + BM25_B * (dl / (avgDocLength || 1)));
      score += idf * ((f * (BM25_K1 + 1)) / (denom || 1));
    }

    if (score > 0) scores.push({ idx: i, score });
  }

  scores.sort((a, b) => b.score - a.score);

  // Normalize scores to 0-1 for UI match badge
  const max = scores.length > 0 ? scores[0].score : 1;

  return scores.slice(0, topK).map(({ idx, score }) => {
    const doc = corpus[idx];
    return {
      ...doc,
      relevance_score: max > 0 ? Math.min(1, score / max) : 0,
    };
  });
}

export function getCorpusStats(): {
  totalChunks: number;
  documentTypes: Record<string, number>;
} {
  const docTypes: Record<string, number> = {};
  
  corpus.forEach((entry) => {
    docTypes[entry.document_type] = (docTypes[entry.document_type] || 0) + 1;
  });

  return {
    totalChunks: corpus.length,
    documentTypes: docTypes
  };
}
