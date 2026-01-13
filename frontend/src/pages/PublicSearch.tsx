import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { 
  Search, 
  FileText, 
  BookOpen, 
  ArrowRight,
  ExternalLink,
  Loader2,
  Shield,
  ChevronRight,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Card, CardContent } from '../components/ui/card';
// import { searchDocuments } from '../services/api';
import { initializeSearch, search, type SearchResult } from '../utils/search/bm25';
import { isOllamaAvailable, summarizeProtocolResults } from '../services/ollama';
import type { AIAssistance } from '../types';

// Form recommendations based on search context
const formRecommendations: Record<string, { name: string; description: string; url: string; agency: string }[]> = {
  'abuse': [
    { name: 'CPS-1 Child Abuse Report', description: 'Initial report form for suspected child abuse', url: 'https://www.childwelfare.gov/topics/systemwide/laws-policies/state/', agency: 'Child Protective Services' },
    { name: 'SS-8572 Suspected Child Abuse Report', description: 'Mandated reporter form', url: 'https://oag.ca.gov/childabuse/forms', agency: 'Department of Justice' },
  ],
  'neglect': [
    { name: 'CPS-2 Neglect Investigation Form', description: 'Documentation for neglect cases', url: 'https://www.childwelfare.gov/topics/systemwide/laws-policies/state/', agency: 'Child Protective Services' },
    { name: 'Family Assessment Form', description: 'Comprehensive family evaluation', url: 'https://www.childwelfare.gov/topics/systemwide/laws-policies/state/', agency: 'Department of Social Services' },
  ],
  'mandatory': [
    { name: 'Mandated Reporter Form', description: 'Required form for mandated reporters', url: 'https://www.childwelfare.gov/topics/responding/reporting/mandated/', agency: 'State Agency' },
  ],
  'safety': [
    { name: 'Safety Assessment Checklist', description: 'Immediate safety evaluation tool', url: 'https://www.childwelfare.gov/topics/systemwide/assessment/', agency: 'Child Welfare' },
    { name: 'Risk Assessment Form', description: 'Long-term risk evaluation', url: 'https://www.childwelfare.gov/topics/systemwide/assessment/', agency: 'Child Welfare' },
  ],
  'default': [
    { name: 'General Intake Form', description: 'Initial case documentation', url: 'https://www.childwelfare.gov/topics/systemwide/laws-policies/state/', agency: 'Child Protective Services' },
  ],
};

function getRecommendedForms(query: string) {
  const lowerQuery = query.toLowerCase();
  if (lowerQuery.includes('abuse') || lowerQuery.includes('physical') || lowerQuery.includes('sexual')) {
    return formRecommendations['abuse'];
  }
  if (lowerQuery.includes('neglect') || lowerQuery.includes('hygiene') || lowerQuery.includes('supervision')) {
    return formRecommendations['neglect'];
  }
  if (lowerQuery.includes('mandatory') || lowerQuery.includes('report')) {
    return formRecommendations['mandatory'];
  }
  if (lowerQuery.includes('safety') || lowerQuery.includes('risk') || lowerQuery.includes('assessment')) {
    return formRecommendations['safety'];
  }
  return formRecommendations['default'];
}

export default function PublicSearch() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialQuery = searchParams.get('q') || '';
  
  const [query, setQuery] = useState(initialQuery);
  const [searchInput, setSearchInput] = useState(initialQuery);
  const [results, setResults] = useState<AIAssistance | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'guidance' | 'forms'>('guidance');
  const [searchInitialized, setSearchInitialized] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [ollamaAvailable, setOllamaAvailable] = useState(false);
  const [expandedCitations, setExpandedCitations] = useState<Record<number, boolean>>({});
  const [expandedResults, setExpandedResults] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (initialQuery) {
      performSearch(initialQuery);
    }
  }, [initialQuery]);

  useEffect(() => {
    setActiveTab('guidance');
  }, [query]);

  // Initialize search on mount
  useEffect(() => {
    initializeSearch()
      .then(() => setSearchInitialized(true))
      .catch(err => {
        console.error('Failed to initialize search:', err);
        setError(err instanceof Error ? err.message : 'Search initialization failed.');
      });
  }, []);

  useEffect(() => {
    isOllamaAvailable().then(setOllamaAvailable);
  }, []);

  const performSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) return;
    
    setLoading(true);
    setError(null);
    setQuery(searchQuery);

    try {
      // Client-side BM25 search (Phase 1)
      const searchResults: SearchResult[] = search(searchQuery, 20);
      
      // Transform to match AIAssistance format
      const aiResults: AIAssistance = {
        query: searchQuery,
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
      setExpandedResults({});
      
      /*
      // Original API search (commented out for Phase 1)
      const data = await searchDocuments(searchQuery, 20);
      setResults(data);
      */
    } catch (err) {
      setError('Unable to search documents. Please try again later.');
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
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

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchInput.trim())}`);
      performSearch(searchInput.trim());
    }
  };

  const recommendedForms = query ? getRecommendedForms(query) : [];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                <Shield className="h-4 w-4 text-white" />
              </div>
              <span className="text-lg font-bold text-slate-900">
                ScreeningAssist
              </span>
            </Link>
            <div className="flex items-center gap-3">
              <Button 
                variant="ghost" 
                onClick={() => navigate('/forms')}
                className="text-slate-600"
              >
                Forms Directory
              </Button>
              <Button 
                variant="outline"
                onClick={() => navigate('/login')}
              >
                Caseworker Login
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Search Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-6">
          <form onSubmit={handleSearch}>
            <div className="flex items-center gap-3 p-2 bg-slate-50 rounded-xl border border-slate-200 focus-within:border-indigo-300 focus-within:ring-2 focus-within:ring-indigo-100 transition-all">
              <div className="flex-1 flex items-center gap-3 pl-3">
                <Search className="h-5 w-5 text-slate-400" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search protocols, guidelines, or ask a question..."
                  className="flex-1 text-base bg-transparent border-0 outline-none placeholder:text-slate-400"
                  disabled={!searchInitialized}
                />
              </div>
              <Button 
                type="submit"
                className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white"
                disabled={!searchInitialized}
              >
                Search
              </Button>
            </div>
          </form>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        {!searchInitialized && (
          <Card className="border-amber-200 bg-amber-50 mb-6">
            <CardContent className="py-4 text-center">
              <Loader2 className="h-4 w-4 text-amber-600 animate-spin inline mr-2" />
              <span className="text-amber-700">Loading search index...</span>
            </CardContent>
          </Card>
        )}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="h-8 w-8 text-indigo-600 animate-spin mb-4" />
            <p className="text-slate-600">Searching protocols...</p>
          </div>
        ) : error ? (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="py-8 text-center">
              <AlertCircle className="h-8 w-8 text-red-500 mx-auto mb-3" />
              <p className="text-red-700">{error}</p>
            </CardContent>
          </Card>
        ) : results ? (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div>
                <h1 className="text-xl font-semibold text-slate-900">
                  Results for "{query}"
                </h1>
                <p className="text-sm text-slate-500 mt-1">
                  Found {results.results.length} relevant sections
                </p>
              </div>

              <div className="flex items-center gap-3">
                {!summary && (
                  <Button
                    variant="outline"
                    onClick={handleSummarize}
                    disabled={summaryLoading || results.results.length === 0 || !ollamaAvailable}
                  >
                    {summaryLoading ? 'Summarizing…' : 'Summarize search results'}
                  </Button>
                )}

              {/* Tabs */}
              <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
                <button
                  type="button"
                  onClick={() => setActiveTab('guidance')}
                  className={`px-4 py-2 text-sm rounded-lg transition-colors ${
                    activeTab === 'guidance'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Guidance
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('forms')}
                  className={`px-4 py-2 text-sm rounded-lg transition-colors ${
                    activeTab === 'forms'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Forms
                </button>
              </div>
              </div>
            </div>

            {summaryError && (
              <Card className="border-red-200 bg-red-50">
                <CardContent className="py-4">
                  <p className="text-red-700 text-sm">{summaryError}</p>
                </CardContent>
              </Card>
            )}

            {summary && (
              <Card className="border-slate-200">
                <CardContent className="py-5">
                  <div className="flex items-center gap-2 mb-3">
                    <FileText className="h-4 w-4 text-slate-600" />
                    <h2 className="font-semibold text-slate-900">Summary</h2>
                  </div>
                  <div className="whitespace-pre-wrap text-sm text-slate-700 leading-relaxed">
                    {summary}
                  </div>
                </CardContent>
              </Card>
            )}

            {summary && results.results.length > 0 && (
              <Card className="border-slate-200">
                <CardContent className="py-5">
                  <div className="flex items-center gap-2 mb-3">
                    <FileText className="h-4 w-4 text-slate-600" />
                    <h2 className="font-semibold text-slate-900">Citations</h2>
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
                          <div key={idx} className="border border-slate-200 rounded-lg bg-white p-3">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <div className="text-sm font-medium text-slate-900">
                                  [{idx + 1}] {r.documentTitle} (Page {displayPageNumber})
                                </div>
                                <div className="text-xs text-slate-500 mt-0.5">
                                  {r.documentType === 'screening_guide' ? 'Screening Guide' : 'Reporting Guide'}
                                </div>
                              </div>
                            </div>

                            <div
                              className="mt-1 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap"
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

            {activeTab === 'guidance' ? (
              <div className="grid lg:grid-cols-3 gap-8">
                {/* Search Results */}
                <div className="lg:col-span-2 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Search className="h-4 w-4 text-slate-600" />
                      <h2 className="text-base font-semibold text-slate-900">Search Results</h2>
                    </div>
                    <div className="flex-1 h-px bg-slate-200 ml-4" />
                  </div>
                  {results.results.length > 0 ? (
                    results.results.map((result, index) => (
                      <Card 
                        key={index}
                        className="overflow-hidden hover:shadow-lg hover:border-indigo-200 transition-all duration-300"
                      >
                        <CardContent className="p-0">
                          {/* Header */}
                          <div className="px-5 py-3 bg-gradient-to-r from-slate-50 to-white border-b border-slate-100">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-lg bg-indigo-100 flex items-center justify-center">
                                  <BookOpen className="h-5 w-5 text-indigo-600" />
                                </div>
                                <div>
                                  <h3 className="font-semibold text-slate-900">
                                    {result.documentTitle}
                                  </h3>
                                  <p className="text-sm text-slate-500">
                                    {result.documentType === 'screening_guide' 
                                      ? 'Screening Guide' 
                                      : 'Reporting Guide'}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className="bg-white">
                                  Page {getDisplayPageNumber(result.content, result.pageNumber)}
                                </Badge>
                                <Badge 
                                  className={`${
                                    result.relevanceScore > 0.7 
                                      ? 'bg-emerald-100 text-emerald-700 border-emerald-200' 
                                      : result.relevanceScore > 0.5
                                      ? 'bg-amber-100 text-amber-700 border-amber-200'
                                      : 'bg-slate-100 text-slate-600 border-slate-200'
                                  }`}
                                >
                                  {Math.round(result.relevanceScore * 100)}% match
                                </Badge>
                              </div>
                            </div>
                          </div>

                          {/* Content */}
                          <div className="px-5 py-2">
                            <div className="prose prose-slate prose-sm max-w-none">
                              <div
                                className="text-slate-700 leading-snug whitespace-pre-wrap"
                                style={
                                  expandedResults[index]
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
                                    onClick={() => toggleResultExpanded(index)}
                                  >
                                    {expandedResults[index] ? 'less' : 'more…'}
                                  </Button>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Footer */}
                          <div className="px-5 py-2 bg-slate-50 border-t border-slate-100">
                            <div className="flex items-center gap-2 text-xs text-slate-500">
                              <FileText className="h-3.5 w-3.5" />
                              <span>
                                Reference: {result.documentTitle}, Page {result.pageNumber}
                              </span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <Card className="border-dashed">
                      <CardContent className="py-12 text-center">
                        <Search className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-slate-900 mb-2">
                          No results found
                        </h3>
                        <p className="text-slate-500">
                          Try different keywords or browse the forms directory
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </div>

                {/* Sidebar - Form Recommendations */}
                <div className="space-y-6">
                  {/* Recommended Forms */}
                  <Card className="overflow-hidden">
                    <div className="px-5 py-4 bg-gradient-to-r from-indigo-500 to-purple-600">
                      <div className="flex items-center gap-2 text-white">
                        <Sparkles className="h-4 w-4" />
                        <h2 className="font-semibold">Recommended Forms</h2>
                      </div>
                      <p className="text-sm text-indigo-100 mt-1">
                        Based on your search
                      </p>
                    </div>
                    <CardContent className="p-4 space-y-3">
                      {recommendedForms.map((form, index) => (
                        <a
                          key={index}
                          href={form.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block p-4 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition-all group"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1">
                              <h3 className="font-medium text-slate-900 group-hover:text-indigo-700 transition-colors">
                                {form.name}
                              </h3>
                              <p className="text-sm text-slate-500 mt-1">
                                {form.description}
                              </p>
                              <p className="text-xs text-slate-400 mt-2">
                                {form.agency}
                              </p>
                            </div>
                            <ExternalLink className="h-4 w-4 text-slate-400 group-hover:text-indigo-600 transition-colors flex-shrink-0 mt-1" />
                          </div>
                        </a>
                      ))}
                    </CardContent>
                  </Card>

                  {/* View All Forms */}
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => navigate('/forms')}
                  >
                    View All Forms
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>

                  {/* Caseworker CTA */}
                  <Card className="bg-slate-900 text-white border-0">
                    <CardContent className="p-5">
                      <h3 className="font-semibold mb-2">Need full access?</h3>
                      <p className="text-sm text-slate-300 mb-4">
                        Sign in to access screening workflows, decision trees, and case management.
                      </p>
                      <Button 
                        variant="secondary"
                        className="w-full bg-white text-slate-900 hover:bg-slate-100"
                        onClick={() => navigate('/login')}
                      >
                        Caseworker Login
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </div>
            ) : (
              <div className="max-w-3xl">
                <Card className="overflow-hidden">
                  <div className="px-6 py-5 bg-gradient-to-r from-indigo-500 to-purple-600">
                    <div className="flex items-center gap-2 text-white">
                      <Sparkles className="h-4 w-4" />
                      <h2 className="font-semibold">Recommended forms for your next step</h2>
                    </div>
                    <p className="text-sm text-indigo-100 mt-1">
                      These links open official external websites
                    </p>
                  </div>
                  <CardContent className="p-5 space-y-3">
                    {recommendedForms.map((form, index) => (
                      <a
                        key={index}
                        href={form.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block p-4 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition-all group"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <h3 className="font-medium text-slate-900 group-hover:text-indigo-700 transition-colors">
                              {form.name}
                            </h3>
                            <p className="text-sm text-slate-500 mt-1">
                              {form.description}
                            </p>
                            <p className="text-xs text-slate-400 mt-2">
                              {form.agency}
                            </p>
                          </div>
                          <ExternalLink className="h-4 w-4 text-slate-400 group-hover:text-indigo-600 transition-colors flex-shrink-0 mt-1" />
                        </div>
                      </a>
                    ))}

                    <div className="pt-2">
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => navigate('/forms')}
                      >
                        Browse full forms directory
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-20">
            <Search className="h-16 w-16 text-slate-300 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-slate-900 mb-2">
              Search Protocol Documents
            </h2>
            <p className="text-slate-500 max-w-md mx-auto">
              Enter a search query to find relevant sections from screening and reporting protocols
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
