import type { AIAssistance } from '../types';

interface OllamaGenerateResponse {
  response: string;
}

export async function isOllamaAvailable(): Promise<boolean> {
  try {
    const resp = await fetch('/ollama/api/tags', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!resp.ok) return false;

    const contentType = resp.headers.get('content-type') || '';
    if (!contentType.toLowerCase().includes('application/json')) return false;

    // Ollama responds with JSON like: { models: [...] }
    const data = (await resp.json()) as unknown;
    if (!data || typeof data !== 'object') return false;

    const maybeModels = (data as { models?: unknown }).models;
    return Array.isArray(maybeModels);
  } catch {
    return false;
  }
}

export async function summarizeProtocolResults(params: {
  query: string;
  results: AIAssistance['results'];
  model?: string;
}): Promise<string> {
  const { query, results, model } = params;

  const MAX_SUMMARY_SOURCES = 8;

  const citations = results
    .slice(0, MAX_SUMMARY_SOURCES)
    .map((r, i) => {
      const excerpt = (r.content || '').replace(/\s+/g, ' ').trim().slice(0, 800);
      return `[${i + 1}] ${r.documentTitle} (p.${r.pageNumber})\n${excerpt}`;
    })
    .join('\n\n');

  const prompt = `You are helping a case worker. Summarize and organize the following protocol excerpts.

User query: ${query}

Write a concise, caseworker-friendly answer in plain Markdown.

Requirements:
- Use clear headings and bullet points.
- Do NOT use Roman numerals (I., II., III.) or weird numbering schemes.
- Do NOT include the source excerpt labels in the output.
- Do NOT invent facts. Only use the provided excerpts.
- Use inline citations exactly like [1], [2] (no parentheses) whenever you reference information.
- If the excerpts are insufficient, say what is missing.

Use this exact section structure (include a section only if you have enough info):

## Summary
- (2-4 bullets)

## Key guidance from protocol
- (bullets)

## Suggested next steps
1. (short, actionable)
2. ...

## Reporting / documentation considerations
- (bullets)

## What to clarify / ask next
- (bullets)

Excerpts:\n\n${citations}\n`;

  let resp: Response;
  try {
    resp = await fetch('/ollama/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: model || import.meta.env.VITE_OLLAMA_MODEL || 'llama3.1:latest',
        prompt,
        stream: false,
        options: {
          temperature: 0.2,
          num_predict: 300,
        },
      }),
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : '';
    const isNetworkError = e instanceof TypeError || /fetch/i.test(message);
    if (isNetworkError) {
      throw new Error(
        'Summarization is not available right now. Start Ollama locally (run `ollama serve`) and try again.'
      );
    }
    throw e;
  }

  if (!resp.ok) {
    if (resp.status === 404) {
      throw new Error(
        'Summarization is not available in this environment.'
      );
    }

    if (resp.status === 502 || resp.status === 503 || resp.status === 504) {
      throw new Error(
        'Summarization service is unavailable. Make sure Ollama is running locally (run `ollama serve`) and try again.'
      );
    }

    const text = (await resp.text()).slice(0, 500);
    throw new Error(`Ollama request failed (${resp.status} ${resp.statusText}): ${text}`);
  }

  const contentType = resp.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    // Firebase Hosting SPA rewrites can return index.html with 200 OK.
    throw new Error('Summarization is not available in this environment.');
  }

  try {
    const data = (await resp.json()) as OllamaGenerateResponse;
    return (data.response || '').trim();
  } catch {
    // If parsing fails (e.g. HTML returned), show a friendly message.
    throw new Error('Summarization is not available in this environment.');
  }
}
