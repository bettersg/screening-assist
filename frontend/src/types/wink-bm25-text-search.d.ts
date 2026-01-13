declare module 'wink-bm25-text-search' {
  type PrepTask = (input: string) => unknown;

  interface PrepTasks {
    lowercase: PrepTask;
    removeElisions: PrepTask;
    removePunctuations: PrepTask;
    tokenize: PrepTask;
    stem: PrepTask;
    removeStopWords: PrepTask;
  }

  interface BM25Instance {
    prepTask: PrepTasks;
    defineConfig: (config: { fldWeights: Record<string, number> }) => void;
    definePrepTasks: (tasks: PrepTask[]) => void;
    addDoc: (doc: Record<string, unknown>, id: number) => void;
    consolidate: () => void;
    search: (query: string, limit: number) => Array<[number, number]>;
  }

  export default function BM25(): BM25Instance;
}
