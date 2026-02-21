import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { Badge } from '../ui/badge';
import { stepMeta } from '../../data/fscAimData';
import type { WizardStep } from '../../types/fsc-aim';

interface WizardShellProps {
  currentStep: WizardStep;
  children: React.ReactNode;
  canGoBack: boolean;
  canGoNext: boolean;
  onBack: () => void;
  onNext: () => void;
  nextLabel?: string;
  allSteps: WizardStep[];
}

export default function WizardShell({
  currentStep,
  children,
  canGoBack,
  canGoNext,
  onBack,
  onNext,
  nextLabel,
  allSteps,
}: WizardShellProps) {
  const meta = stepMeta[currentStep];
  const currentIndex = allSteps.indexOf(currentStep);
  const progress = allSteps.length > 1 ? ((currentIndex + 1) / allSteps.length) * 100 : 0;

  const sectionBadgeVariant = (section: number) => {
    switch (section) {
      case 1: return 'default' as const;
      case 2: return 'warning' as const;
      case 3: return 'success' as const;
      default: return 'secondary' as const;
    }
  };

  const isSummary = currentStep === 'summary';

  return (
    <div className="space-y-6">
      {/* Progress section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Badge variant={sectionBadgeVariant(meta.section)}>
            Section {meta.section}: {meta.sectionLabel}
          </Badge>
          <span className="text-sm text-slate-500">
            Step {currentIndex + 1} of {allSteps.length}
          </span>
        </div>
        <Progress value={progress} className="h-2" />
        <h2 className="text-xl font-semibold text-slate-900">{meta.title}</h2>
      </div>

      {/* Step content */}
      <div>{children}</div>

      {/* Navigation */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-200">
        <Button
          variant="outline"
          onClick={onBack}
          disabled={!canGoBack}
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back
        </Button>
        {!isSummary && (
          <Button
            onClick={onNext}
            disabled={!canGoNext}
          >
            {nextLabel || 'Next'}
            <ArrowRight className="h-4 w-4 ml-1" />
          </Button>
        )}
      </div>
    </div>
  );
}
