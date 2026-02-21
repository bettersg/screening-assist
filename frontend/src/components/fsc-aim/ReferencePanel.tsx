import { useState } from 'react';
import { ChevronDown, ChevronRight, BookOpen } from 'lucide-react';
import { Card, CardContent } from '../ui/card';

interface ReferencePanelProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

export default function ReferencePanel({ title, children, defaultOpen = false }: ReferencePanelProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <Card className="border-slate-200 bg-slate-50">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center gap-3 p-4 text-left hover:bg-slate-100 transition-colors rounded-xl"
      >
        <BookOpen className="h-4 w-4 text-slate-500 flex-shrink-0" />
        <span className="text-sm font-medium text-slate-700 flex-1">{title}</span>
        {isOpen ? (
          <ChevronDown className="h-4 w-4 text-slate-400" />
        ) : (
          <ChevronRight className="h-4 w-4 text-slate-400" />
        )}
      </button>
      {isOpen && (
        <CardContent className="pt-0 pb-4 px-4">
          <div className="border-t border-slate-200 pt-4 text-sm text-slate-600 space-y-3">
            {children}
          </div>
        </CardContent>
      )}
    </Card>
  );
}
