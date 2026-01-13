import { useState, useEffect } from 'react';
import { 
  Search, 
  BookOpen, 
  FileText, 
  Loader2,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Alert, AlertDescription } from '../components/ui/alert';
import { Separator } from '../components/ui/separator';
// import { searchDocuments } from '../services/api';
import { initializeSearch, search, type SearchResult } from '../utils/search/bm25';
import { isOllamaAvailable, summarizeProtocolResults } from '../services/ollama';
import type { AIAssistance } from '../types';

const suggestedSearches = [
  'physical abuse indicators',
  'mandatory reporting requirements',
  'safety assessment criteria',
  'neglect signs and symptoms',
  'emotional abuse indicators',
  'protective factors',
];

export default function ManualSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<AIAssistance | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchInitialized, setSearchInitialized] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [ollamaAvailable, setOllamaAvailable] = useState(false);
  const [expandedCitations, setExpandedCitations] = useState<Record<number, boolean>>({});

  // Initialize search on mount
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

  const handleSearch = async (searchQuery?: string) => {
    const q = searchQuery || query;
    if (!q.trim()) return;

    setLoading(true);
    setError(null);

    try {
      // Client-side BM25 search (Phase 1)
      const searchResults: SearchResult[] = search(q, 20);
      
      // Transform to match AIAssistance format
      const aiResults: AIAssistance = {
        query: q,
        results: searchResults.map(r => ({
          content: r.content,
          documentTitle: r.document_title,
          documentType: r.document_type,
          pageNumber: r.page_number,
          relevanceScore: r.relevance_score
        }))
      };
      
      setResults(aiResults);
      setSummary(null);
      setSummaryError(null);
      setExpandedCitations({});
      
      /*
      // Original API search (commented out for Phase 1)
      const data = await searchDocuments(q, 5);
      setResults(data);
      */
    } catch (err) {
      setError('Failed to search documents.');
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestedSearch = (suggestion: string) => {
    setQuery(suggestion);
    handleSearch(suggestion);
  };

  const handleSummarize = async () => {
    if (!results || results.results.length === 0) return;

    if (!ollamaAvailable) {
      setSummaryError('Summarization is not available in this environment.');
      return;
    }

    setSummaryLoading(true);
    setSummaryError(null);
    try {
      const text = await summarizeProtocolResults({
        query: results.query,
        results: results.results,
      });
      setSummary(text);
    } catch (e) {
      setSummaryError(e instanceof Error ? e.message : 'Failed to summarize with Ollama.');
    } finally {
      setSummaryLoading(false);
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

    // Only trust the leading number if it looks like a header/footer artifact.
    const looksLikeHeader =
      /^\d{1,4}$/.test(firstLine) ||
      /©\s*\d{4}/i.test(firstLine) ||
      /all rights reserved/i.test(firstLine);

    return looksLikeHeader ? n : fallback;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Protocol Search</h1>
        <p className="text-gray-500 mt-1">
          Search protocol documents for guidance and reference information
        </p>
      </div>

      {/* Search Box */}
      <div className="space-y-4">
        {!searchInitialized && (
          <Alert>
            <Loader2 className="h-4 w-4 animate-spin" />
            <AlertDescription>Loading search index...</AlertDescription>
          </Alert>
        )}
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="What are you looking for?"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="pl-10 h-11 bg-white"
              disabled={!searchInitialized}
            />
          </div>
          <Button 
            onClick={() => handleSearch()} 
            disabled={loading || !query.trim() || !searchInitialized}
            className="h-11 px-6"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Searching...
              </>
            ) : (
              'Search'
            )}
          </Button>
        </div>

        {/* Suggested Searches */}
        {!results && (
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-1.5 text-sm text-gray-500">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Try:</span>
            </div>
            {suggestedSearches.map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => handleSuggestedSearch(suggestion)}
                className="text-sm px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-colors"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Results */}
      {results && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Found <span className="font-medium text-gray-900">{results.results.length}</span> results for "{results.query}"
            </p>
            <button 
              onClick={() => { setResults(null); setQuery(''); }}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Clear results
            </button>
          </div>

          <div className="flex items-center justify-end gap-2">
            {!summary && (
              <Button
                variant="outline"
                onClick={handleSummarize}
                disabled={summaryLoading || results.results.length === 0 || !ollamaAvailable}
              >
                {summaryLoading ? 'Summarizing…' : 'Summarize search results'}
              </Button>
            )}
          </div>

          {summaryError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{summaryError}</AlertDescription>
            </Alert>
          )}

          {summary && (
            <Card className="border-gray-200">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-3">
                  <FileText className="h-4 w-4 text-gray-600" />
                  <h3 className="font-medium text-gray-900">Summary</h3>
                </div>
                <div className="whitespace-pre-wrap text-sm text-gray-700 leading-relaxed">
                  {summary}
                </div>
              </CardContent>
            </Card>
          )}

          {summary && results.results.length > 0 && (
            <Card className="border-gray-200">
              <CardContent className="py-5">
                <div className="flex items-center gap-2 mb-3">
                  <FileText className="h-4 w-4 text-gray-600" />
                  <h2 className="font-semibold text-gray-900">Citations</h2>
                </div>

                <div className="space-y-2">
                  {(() => {
                    const cited = getCitedResultIndices(summary);
                    const items = cited.size
                      ? Array.from(cited)
                          .filter((idx) => idx >= 0 && idx < results.results.length)
                          .map((idx) => ({ idx, r: results.results[idx] }))
                      : results.results.map((r, idx) => ({ idx, r }));

                    return items.map(({ r, idx }) => {
                      const isExpanded = !!expandedCitations[idx];
                    const content = normalizeExcerpt(r.content || 'No content preview available');
                    const displayPageNumber = getDisplayPageNumber(r.content, r.pageNumber);
                    return (
                      <div key={idx} className="border border-gray-200 rounded-lg bg-white p-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-gray-900">
                              [{idx + 1}] {r.documentTitle} (Page {displayPageNumber})
                            </div>
                            <div className="text-xs text-gray-500 mt-0.5">
                              {r.documentType === 'screening_guide' ? 'Screening Guide' : 'Reporting Guide'}
                            </div>
                          </div>
                        </div>

                        <div
                          className="mt-1 text-sm text-gray-700 leading-relaxed whitespace-pre-wrap"
                          style={
                            isExpanded
                              ? undefined
                              : {
                                  display: '-webkit-box',
                                  WebkitBoxOrient: 'vertical',
                                  WebkitLineClamp: 5,
                                  overflow: 'hidden',
                                }
                          }
                        >
                          {content}
                        </div>

                        <div className="flex justify-end mt-1">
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
              </CardContent>
            </Card>
          )}

          {results.results.length > 0 ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Search className="h-4 w-4 text-gray-600" />
                  <h2 className="text-base font-semibold text-gray-900">Search Results</h2>
                </div>
                <div className="flex-1 h-px bg-gray-200 ml-4" />
              </div>
              {results.results.map((result, index) => (
                <Card 
                  key={index} 
                  className="group hover:shadow-md hover:border-gray-300 transition-all duration-200"
                >
                  <CardContent className="p-4">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-gray-900 truncate">
                          {result.documentTitle}
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          {result.documentType === 'screening_guide' ? 'Screening Guide' : 'Reporting Guide'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">
                          Page {getDisplayPageNumber(result.content, result.pageNumber)}
                        </Badge>
                        <Badge variant={result.relevanceScore > 0.5 ? 'success' : 'secondary'}>
                          {Math.round(result.relevanceScore * 100)}%
                        </Badge>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="bg-gray-50 border border-gray-100 rounded-lg p-2">
                      <div
                        className="text-sm text-gray-700 leading-snug whitespace-pre-wrap"
                        style={
                          expandedCitations[index]
                            ? undefined
                            : {
                                display: '-webkit-box',
                                WebkitBoxOrient: 'vertical',
                                WebkitLineClamp: 5,
                                overflow: 'hidden',
                              }
                        }
                      >
                        {normalizeExcerpt(result.content || 'No content preview available')}
                      </div>

                      {result.content && (
                        <div className="flex justify-end mt-1">
                          <Button
                            type="button"
                            variant="ghost"
                            className="h-7 px-2 text-sm"
                            onClick={() => toggleCitationExpanded(index)}
                          >
                            {expandedCitations[index] ? 'less' : 'more…'}
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="border-dashed">
              <CardContent className="py-12 text-center">
                <div className="h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                  <Search className="h-6 w-6 text-gray-400" />
                </div>
                <h3 className="text-base font-medium text-gray-900 mb-1">
                  No results found
                </h3>
                <p className="text-sm text-gray-500">
                  Try different keywords or check your spelling
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Empty State */}
      {!results && !loading && !error && (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <div className="h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
              <BookOpen className="h-6 w-6 text-gray-400" />
            </div>
            <h3 className="text-base font-medium text-gray-900 mb-1">
              Search Protocol Documents
            </h3>
            <p className="text-sm text-gray-500 max-w-sm mx-auto">
              Enter a search query to find relevant sections from screening and reporting protocols
            </p>
          </CardContent>
        </Card>
      )}

      <Separator />

      {/* Document Info */}
      <div className="flex items-start gap-3 text-sm">
        <FileText className="h-4 w-4 text-gray-400 mt-0.5" />
        <div className="text-gray-500">
          <span className="font-medium text-gray-600">Available documents:</span>{' '}
          SSSG July 2019 (Screening Guide) • CARG July 2019 (Reporting Guide)
        </div>
      </div>
    </div>
  );
}
