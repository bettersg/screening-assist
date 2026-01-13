import { useState, useEffect } from 'react';
import { BookOpen, FileText, Loader } from 'lucide-react';
import { Button } from './ui/button';
import { initializeSearch, search, type SearchResult } from '../utils/search/bm25';
import { isOllamaAvailable, summarizeProtocolResults } from '../services/ollama';
import type { AIAssistance } from '../types';

interface ProtocolSearchPanelProps {
  query: string;
  autoSearch?: boolean;
}

export default function ProtocolSearchPanel({ query, autoSearch = false }: ProtocolSearchPanelProps) {
  const [assistance, setAssistance] = useState<AIAssistance | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchInitialized, setSearchInitialized] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [ollamaAvailable, setOllamaAvailable] = useState(false);
  const [expandedCitations, setExpandedCitations] = useState<Record<number, boolean>>({});
  const [expandedResults, setExpandedResults] = useState<Record<number, boolean>>({});

  useEffect(() => {
    initializeSearch()
      .then(() => setSearchInitialized(true))
      .catch(err => {
        console.error('Failed to initialize search:', err);
        setError(err instanceof Error ? err.message : 'Failed to initialize search.');
      });
  }, []);

  useEffect(() => {
    isOllamaAvailable().then(setOllamaAvailable);
  }, []);

  useEffect(() => {
    if (autoSearch && query) {
      handleSearch();
    }
  }, [query, autoSearch]);

  const handleSearch = async () => {
    if (!query.trim()) {
      setError('Select a question (or click "Search Protocol") to load a query first.');
      return;
    }

    if (!searchInitialized) {
      setError('Search index is still loading. Please try again in a moment.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const searchResults: SearchResult[] = search(query, 20);

      const aiResults: AIAssistance = {
        query,
        results: searchResults.map(r => ({
          content: r.content,
          documentTitle: r.document_title,
          documentType: r.document_type,
          pageNumber: r.page_number,
          relevanceScore: r.relevance_score,
        })),
      };

      setAssistance(aiResults);
      setSummary(null);
      setSummaryError(null);
      setExpandedCitations({});
      setExpandedResults({});

      /*
      // Original API search (commented out for Phase 1)
      const results = await searchDocuments(query, 3);
      setAssistance(results);
      */
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to search protocol documents.');
      console.error('AI assistance error:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleCitationExpanded = (index: number) => {
    setExpandedCitations(prev => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const getCitedResultIndices = (text: string | null): Set<number> => {
    const indices = new Set<number>();
    if (!text) return indices;
    const re = /\[(\d+)\]/g;
    let match: RegExpExecArray | null;
    while ((match = re.exec(text)) !== null) {
      const n = Number(match[1]);
      if (Number.isFinite(n) && n >= 1) indices.add(n - 1);
    }
    return indices;
  };

  const normalizeExcerpt = (text: string): string => {
    const normalized = text
      .replace(/\r\n/g, '\n')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    const lines = normalized.split('\n');
    const isPageOnly = (s: string) => /^\d{1,4}$/.test(s.trim());
    const isCopyrightLine = (s: string) =>
      /^©\s*\d{4}.*all rights reserved\.?$/i.test(s.trim()) ||
      /^\d{1,4}\s+©\s*\d{4}.*all rights reserved\.?$/i.test(s.trim()) ||
      /^\d{1,4}\s+©\s*\d{4}.*rights reserved\.?$/i.test(s.trim());

    while (lines.length > 0 && (isPageOnly(lines[0]) || isCopyrightLine(lines[0]))) {
      lines.shift();
    }

    return lines.join('\n').trim();
  };

  const getDisplayPageNumber = (rawContent: string | null | undefined, fallback: number): number => {
    if (!rawContent) return fallback;
    const normalized = rawContent.replace(/\r\n/g, '\n').trim();
    const firstLine = normalized.split('\n')[0]?.trim() ?? '';

    const match = firstLine.match(/^(\d{1,4})\b/);
    if (!match) return fallback;
    const n = Number(match[1]);
    if (!Number.isFinite(n)) return fallback;

    const looksLikeHeader =
      /^\d{1,4}$/.test(firstLine) ||
      /©\s*\d{4}/i.test(firstLine) ||
      /all rights reserved/i.test(firstLine);

    return looksLikeHeader ? n : fallback;
  };

  const toggleResultExpanded = (index: number) => {
    setExpandedResults(prev => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const handleSummarize = async () => {
    if (!assistance || assistance.results.length === 0) return;

    if (!ollamaAvailable) {
      setSummaryError('Summarization is not available in this environment.');
      return;
    }

    setSummaryLoading(true);
    setSummaryError(null);
    try {
      const text = await summarizeProtocolResults({
        query: assistance.query,
        results: assistance.results,
      });
      setSummary(text);
    } catch (e) {
      setSummaryError(e instanceof Error ? e.message : 'Failed to summarize with Ollama.');
    } finally {
      setSummaryLoading(false);
    }
  };

  return (
    <div className="card" style={{ backgroundColor: '#f0f9ff', borderColor: '#bfdbfe' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
        <BookOpen size={20} style={{ color: 'var(--color-primary)' }} />
        <h3 style={{ margin: 0 }}>Protocol Search</h3>
      </div>

      {!autoSearch && (
        <div style={{ marginBottom: '1rem' }}>
          <Button type="button" onClick={handleSearch} disabled={loading || !searchInitialized} className="w-full">
            {loading ? (
              <>
                <Loader size={16} className="spinner" />
                Searching...
              </>
            ) : (
              <>
                <BookOpen size={16} />
                Search Protocol Documents
              </>
            )}
          </Button>
        </div>
      )}

      {assistance && assistance.results.length > 0 && (
        <div style={{ marginBottom: '1rem' }}>
          {!summary && (
            <Button
              type="button"
              variant="outline"
              onClick={handleSummarize}
              disabled={summaryLoading || !searchInitialized || !ollamaAvailable}
              className="w-full"
            >
              {summaryLoading ? 'Summarizing…' : 'Summarize search results'}
            </Button>
          )}
        </div>
      )}

      {!searchInitialized && !error && (
        <div style={{
          padding: '1rem',
          backgroundColor: '#fff7ed',
          borderRadius: '0.375rem',
          color: '#9a3412',
          marginBottom: '1rem'
        }}>
          Loading search index...
        </div>
      )}

      {loading && autoSearch && (
        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-secondary)' }}>
          <Loader size={32} className="spinner" style={{ margin: '0 auto 1rem' }} />
          <p>Searching protocol documents...</p>
        </div>
      )}

      {error && (
        <div style={{ 
          padding: '1rem', 
          backgroundColor: '#fee2e2', 
          borderRadius: '0.375rem',
          color: '#991b1b',
          marginBottom: '1rem'
        }}>
          {error}
        </div>
      )}

      {summaryError && (
        <div style={{
          padding: '1rem',
          backgroundColor: '#fee2e2',
          borderRadius: '0.375rem',
          color: '#991b1b',
          marginBottom: '1rem'
        }}>
          {summaryError}
        </div>
      )}

      {summary && (
        <div style={{
          padding: '0.75rem',
          backgroundColor: 'white',
          borderRadius: '0.375rem',
          border: '1px solid var(--color-border)',
          marginBottom: '1rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <FileText size={16} style={{ color: 'var(--color-primary)' }} />
            <span className="font-semibold text-sm">Summary</span>
          </div>
          <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }} className="text-sm">
            {summary}
          </div>
        </div>
      )}

      {summary && assistance && assistance.results.length > 0 && (
        <div style={{
          padding: '0.75rem',
          backgroundColor: 'white',
          borderRadius: '0.375rem',
          border: '1px solid var(--color-border)',
          marginBottom: '1rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <FileText size={16} style={{ color: 'var(--color-primary)' }} />
            <span className="font-semibold text-sm">Citations</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {(() => {
              const cited = getCitedResultIndices(summary);
              const items = cited.size
                ? Array.from(cited)
                    .filter((idx) => idx >= 0 && idx < assistance.results.length)
                    .map((idx) => ({ idx, r: assistance.results[idx] }))
                : assistance.results.map((r, idx) => ({ idx, r }));

              return items.map(({ r, idx }) => {
                const isExpanded = !!expandedCitations[idx];
                const content = normalizeExcerpt(r.content || 'No content preview available');
                const displayPageNumber = getDisplayPageNumber(r.content, r.pageNumber);
                return (
                  <div
                    key={idx}
                    style={{
                      padding: '0.625rem',
                      backgroundColor: 'white',
                      borderRadius: '0.375rem',
                      border: '1px solid var(--color-border)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem' }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="text-sm font-semibold">[{idx + 1}] {r.documentTitle} (Page {displayPageNumber})</div>
                        <div className="text-sm text-gray">
                          {r.documentType === 'screening_guide' ? 'Screening Guide' : 'Reporting Guide'}
                        </div>
                      </div>
                    </div>

                    <div
                      className="text-sm"
                      style={
                        isExpanded
                          ? { marginTop: '0.5rem', whiteSpace: 'pre-wrap', lineHeight: '1.6' }
                          : {
                              marginTop: '0.5rem',
                              whiteSpace: 'pre-wrap',
                              lineHeight: '1.6',
                              display: '-webkit-box',
                              WebkitBoxOrient: 'vertical',
                              WebkitLineClamp: 5,
                              overflow: 'hidden',
                            }
                      }
                    >
                      {content}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                      <Button
                        type="button"
                        variant="ghost"
                        className="h-7 px-2 text-sm"
                        onClick={() => toggleCitationExpanded(idx)}
                      >
                        {isExpanded ? 'less' : 'more…'}
                      </Button>
                    </div>
                  </div>
                );
              });
            })()}
          </div>
        </div>
      )}

      {assistance && assistance.results.length > 0 && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <BookOpen size={16} style={{ color: 'var(--color-primary)' }} />
            <span className="font-semibold text-sm">Search Results</span>
            <div style={{ flex: 1, height: 1, backgroundColor: 'var(--color-border)', marginLeft: '0.75rem' }} />
          </div>

          <p className="text-sm text-gray" style={{ marginBottom: '1rem' }}>
            Found {assistance.results.length} relevant sections from your protocol documents:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {assistance.results.map((result, index) => (
              <div 
                key={index}
                style={{
                  padding: '0.75rem',
                  backgroundColor: 'white',
                  borderRadius: '0.375rem',
                  border: '1px solid var(--color-border)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'start', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <BookOpen size={16} style={{ color: 'var(--color-primary)', marginTop: '0.25rem' }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="font-semibold text-sm">{result.documentTitle}</span>
                      <span className="badge" style={{ backgroundColor: '#dbeafe', color: '#1e40af' }}>
                        Page {getDisplayPageNumber(result.content, result.pageNumber)}
                      </span>
                    </div>
                    <span className="text-sm text-gray">
                      {result.documentType === 'screening_guide' ? 'Screening Guide' : 'Reporting Guide'}
                    </span>
                  </div>
                </div>

                {result.content && (
                  <div style={{
                    marginTop: '0.25rem',
                    padding: '0.5rem',
                    backgroundColor: 'var(--color-bg-secondary)',
                    borderRadius: '0.25rem',
                  }}>
                    <div
                      className="text-sm"
                      style={
                        expandedResults[index]
                          ? { whiteSpace: 'pre-wrap', lineHeight: '1.45' }
                          : {
                              whiteSpace: 'pre-wrap',
                              lineHeight: '1.45',
                              display: '-webkit-box',
                              WebkitBoxOrient: 'vertical',
                              WebkitLineClamp: 5,
                              overflow: 'hidden',
                            }
                      }
                    >
                      {normalizeExcerpt(result.content)}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                      <Button
                        type="button"
                        variant="ghost"
                        className="h-7 px-2 text-sm"
                        onClick={() => toggleResultExpanded(index)}
                      >
                        {expandedResults[index] ? 'less' : 'more…'}
                      </Button>
                    </div>
                  </div>
                )}

                <div style={{ marginTop: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="text-sm text-gray">
                    Relevance: {(result.relevanceScore * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {assistance && assistance.results.length === 0 && (
        <div style={{ 
          textAlign: 'center', 
          padding: '2rem',
          color: 'var(--color-text-secondary)'
        }}>
          <BookOpen size={32} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
          <p>No relevant protocol sections found for this query.</p>
          <p className="text-sm">Try rephrasing your question or search term.</p>
        </div>
      )}

      {!assistance && !loading && !error && (
        <div style={{ 
          textAlign: 'center', 
          padding: '2rem',
          color: 'var(--color-text-secondary)'
        }}>
          <BookOpen size={32} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
          <p>Search your uploaded protocol documents</p>
          <p className="text-sm">Click "Search Protocol Documents" to find relevant sections</p>
        </div>
      )}
    </div>
  );
}
