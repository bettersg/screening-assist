import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { chronicRiskCriteria } from '../../data/fscAimData';
import type { RiskLevel, FscAimAction } from '../../types/fsc-aim';

interface Props {
  selectedLevel: RiskLevel | null;
  dispatch: React.Dispatch<FscAimAction>;
}

const levelStyles: Record<RiskLevel, { bg: string; border: string; text: string; btn: string }> = {
  high: { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-800', btn: 'bg-red-600 hover:bg-red-700 text-white' },
  moderate: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-800', btn: 'bg-amber-600 hover:bg-amber-700 text-white' },
  low: { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-800', btn: 'bg-green-600 hover:bg-green-700 text-white' },
};

export default function StepChronicRisk({ selectedLevel, dispatch }: Props) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        Assign a chronic risk level based on the results of the screening, risk assessment, chart and collateral review (if possible), and your clinical judgement.
      </p>

      <div className="space-y-4">
        {(['high', 'moderate', 'low'] as RiskLevel[]).map((level) => {
          const criteria = chronicRiskCriteria[level];
          const styles = levelStyles[level];
          const isSelected = selectedLevel === level;

          return (
            <Card key={level} className={isSelected ? `${styles.border} ${styles.bg} ring-2 ring-offset-1 ring-${level === 'high' ? 'red' : level === 'moderate' ? 'amber' : 'green'}-400` : ''}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className={`text-sm ${styles.text}`}>{criteria.label}</CardTitle>
                  <Button
                    size="sm"
                    className={isSelected ? styles.btn : ''}
                    variant={isSelected ? 'default' : 'outline'}
                    onClick={() => dispatch({ type: 'SET_CHRONIC_RISK', level })}
                  >
                    {isSelected ? 'Selected' : 'Select'}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-1">
                  {criteria.items.map((item, i) => (
                    <li key={i} className="text-xs text-slate-600 flex items-start gap-2">
                      <span className="text-slate-400 mt-0.5">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
