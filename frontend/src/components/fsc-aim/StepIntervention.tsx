import { Checkbox } from '../ui/checkbox';
import { Button } from '../ui/button';
import { Alert, AlertTitle, AlertDescription } from '../ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import ReferencePanel from './ReferencePanel';
import {
  psychoeducationContent,
  engagingFamiliesContent,
} from '../../data/fscAimData';
import type { InterventionData, RiskLevel, FscAimAction } from '../../types/fsc-aim';

interface Props {
  data: InterventionData;
  acuteRiskLevel: RiskLevel;
  dispatch: React.Dispatch<FscAimAction>;
}

export default function StepIntervention({ data, acuteRiskLevel, dispatch }: Props) {
  const isModerateOrHigh = acuteRiskLevel === 'moderate' || acuteRiskLevel === 'high';

  const handleToggle = (key: keyof InterventionData) => {
    dispatch({ type: 'SET_INTERVENTION_FIELD', key, value: !data[key] as boolean });
  };

  return (
    <div className="space-y-4">
      {isModerateOrHigh && (
        <Alert variant="warning">
          <AlertTitle>Moderate/High Acute Risk — Additional Steps Required</AlertTitle>
          <AlertDescription>
            For clients with moderate or high acute risk, you must assess whether the client can maintain safety independently.
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Compulsory Action Plans</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <label className="flex items-start gap-2 cursor-pointer">
            <Checkbox
              checked={data.consultedSupervisor}
              onCheckedChange={() => handleToggle('consultedSupervisor')}
              className="mt-0.5"
            />
            <span className="text-sm text-slate-700">Consult supervisors (or seniors)</span>
          </label>
          <label className="flex items-start gap-2 cursor-pointer">
            <Checkbox
              checked={data.psychoeducationProvided}
              onCheckedChange={() => handleToggle('psychoeducationProvided')}
              className="mt-0.5"
            />
            <span className="text-sm text-slate-700">Suicide Prevention Psychoeducation provided</span>
          </label>
          <label className="flex items-start gap-2 cursor-pointer">
            <Checkbox
              checked={data.safetyPlanningCompleted}
              onCheckedChange={() => handleToggle('safetyPlanningCompleted')}
              className="mt-0.5"
            />
            <span className="text-sm text-slate-700">Stanley-Brown Safety Planning completed</span>
          </label>
        </CardContent>
      </Card>

      {isModerateOrHigh && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Can the client maintain safety independently?</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3">
              <Button
                size="sm"
                variant={data.canMaintainSafety === true ? 'default' : 'outline'}
                onClick={() => dispatch({ type: 'SET_INTERVENTION_FIELD', key: 'canMaintainSafety', value: true })}
              >
                Yes
              </Button>
              <Button
                size="sm"
                variant={data.canMaintainSafety === false ? 'destructive' : 'outline'}
                onClick={() => dispatch({ type: 'SET_INTERVENTION_FIELD', key: 'canMaintainSafety', value: false })}
              >
                No
              </Button>
            </div>
            {data.canMaintainSafety === false && (
              <Alert variant="destructive" className="mt-3">
                <AlertTitle>Hospitalization Recommended</AlertTitle>
                <AlertDescription>
                  If the client cannot maintain safety independently, consider hospitalization. Upon discharge, reassess whether the client can maintain safety and continue with the intervention plan.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}

      {/* Reference Panels */}
      <ReferencePanel title={psychoeducationContent.title}>
        <p>{psychoeducationContent.intro}</p>
        <div>
          <p className="font-medium mb-1">Risk Factors:</p>
          <ul className="list-disc pl-4 space-y-0.5">
            {psychoeducationContent.riskFactors.map((rf, i) => (
              <li key={i}>{rf}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-medium mb-1">Warning Signs:</p>
          <ul className="list-disc pl-4 space-y-0.5">
            {psychoeducationContent.warningSigns.map((ws, i) => (
              <li key={i}>{ws}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-medium mb-1">Emergency Resources:</p>
          <ul className="space-y-0.5">
            {psychoeducationContent.emergencyResources.map((r, i) => (
              <li key={i}><strong>{r.name}:</strong> {r.contact}</li>
            ))}
          </ul>
        </div>
      </ReferencePanel>

      {isModerateOrHigh && (
        <ReferencePanel title={engagingFamiliesContent.title}>
          <p>{engagingFamiliesContent.intro}</p>
          <div>
            <p className="font-medium mb-1">Common Concerns:</p>
            <ul className="list-disc pl-4 space-y-1">
              {engagingFamiliesContent.commonConcerns.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-medium mb-1">Guidelines:</p>
            {engagingFamiliesContent.guidelines.map((g, i) => (
              <div key={i} className="mb-2">
                <p className="font-medium">{g.heading}</p>
                <p>{g.text}</p>
              </div>
            ))}
          </div>
        </ReferencePanel>
      )}
    </div>
  );
}
