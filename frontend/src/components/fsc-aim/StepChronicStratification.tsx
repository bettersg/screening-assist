import { Alert, AlertTitle, AlertDescription } from '../ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { chronicStratification } from '../../data/fscAimData';
import type { RiskLevel } from '../../types/fsc-aim';

interface Props {
  chronicRiskLevel: RiskLevel;
}

const alertVariant: Record<RiskLevel, 'destructive' | 'warning' | 'success'> = {
  high: 'destructive',
  moderate: 'warning',
  low: 'success',
};

export default function StepChronicStratification({ chronicRiskLevel }: Props) {
  const data = chronicStratification[chronicRiskLevel];

  return (
    <div className="space-y-4">
      <Alert variant={alertVariant[chronicRiskLevel]}>
        <AlertTitle>Chronic Risk Level: {data.label}</AlertTitle>
        <AlertDescription>
          Review the essential features and recommended actions for this chronic risk level below.
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Essential Features</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {data.features.map((feature, i) => (
                <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
                  <span className="text-slate-400 mt-0.5">•</span>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            {data.description && (
              <p className="mt-3 text-xs text-slate-500 italic">{data.description}</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Recommended Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {data.actions.map((action, i) => (
                <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
                  <span className="text-blue-500 mt-0.5">→</span>
                  <span>{action}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
