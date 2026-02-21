import { Printer } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { cssrsQuestions } from '../../data/fscAimData';
import type { FscAimState, RiskLevel } from '../../types/fsc-aim';

interface Props {
  state: FscAimState;
}

function RiskBadge({ level }: { level: RiskLevel | null }) {
  if (!level) return <Badge variant="secondary">Not assessed</Badge>;
  const variant = level === 'high' ? 'destructive' : level === 'moderate' ? 'warning' : 'success';
  return <Badge variant={variant}>{level.charAt(0).toUpperCase() + level.slice(1)}</Badge>;
}

function DefinitionItem({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="py-2">
      <dt className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</dt>
      <dd className="mt-1 text-sm text-slate-800">{children}</dd>
    </div>
  );
}

export default function StepSummary({ state }: Props) {
  const isNegative = state.screeningResult === 'negative';

  return (
    <div className="space-y-4 print:space-y-2">
      <div className="flex items-center justify-between print:hidden">
        <p className="text-sm text-slate-600">Review all assessment data below.</p>
        <Button variant="outline" size="sm" onClick={() => window.print()}>
          <Printer className="h-4 w-4 mr-1" /> Print
        </Button>
      </div>

      {/* Section 1: Screening */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Section 1: Screening & Assessment</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1">
          <DefinitionItem label="Screening Result">
            <Badge variant={isNegative ? 'success' : 'destructive'}>
              {isNegative ? 'Negative' : 'Positive'}
            </Badge>
          </DefinitionItem>

          <Separator />

          <DefinitionItem label="C-SSRS Responses">
            <dl className="space-y-1">
              {cssrsQuestions.map((q) => {
                const key = q.key as keyof typeof state.cssrs;
                const answer = state.cssrs[key];
                if (answer === undefined) return null;
                return (
                  <div key={q.key} className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 w-8">{q.label.split(' ')[0]}</span>
                    <span className={`text-xs font-medium ${answer ? 'text-red-600' : 'text-green-600'}`}>
                      {answer ? 'Yes' : 'No'}
                    </span>
                    <span className="text-xs text-slate-400">— {q.text.slice(0, 60)}...</span>
                  </div>
                );
              })}
            </dl>
          </DefinitionItem>

          {!isNegative && (
            <>
              <Separator />
              <DefinitionItem label="Risk Factors Identified">
                <div className="space-y-1">
                  {state.riskFactors.distalNonModifiable.length > 0 && (
                    <p className="text-xs"><strong>Distal (non-modifiable):</strong> {state.riskFactors.distalNonModifiable.join(', ')}</p>
                  )}
                  {state.riskFactors.distalModifiable.length > 0 && (
                    <p className="text-xs"><strong>Distal (modifiable):</strong> {state.riskFactors.distalModifiable.join(', ')}</p>
                  )}
                  {state.riskFactors.proximal.length > 0 && (
                    <p className="text-xs"><strong>Proximal:</strong> {state.riskFactors.proximal.join(', ')}</p>
                  )}
                  {state.riskFactors.warningSigns.length > 0 && (
                    <p className="text-xs"><strong>Warning signs:</strong> {state.riskFactors.warningSigns.join(', ')}</p>
                  )}
                </div>
              </DefinitionItem>

              <DefinitionItem label="Protective Factors">
                <div className="space-y-1">
                  {state.riskFactors.reasonsForLiving.length > 0 && (
                    <p className="text-xs"><strong>Reasons for living:</strong> {state.riskFactors.reasonsForLiving.join(', ')}</p>
                  )}
                  {state.riskFactors.deterrents.length > 0 && (
                    <p className="text-xs"><strong>Deterrents:</strong> {state.riskFactors.deterrents.join(', ')}</p>
                  )}
                  {state.riskFactors.copingSkills && (
                    <p className="text-xs"><strong>Coping skills:</strong> {state.riskFactors.copingSkills}</p>
                  )}
                </div>
              </DefinitionItem>

              <Separator />
              <DefinitionItem label="Acute Risk Level">
                <RiskBadge level={state.acuteRisk.level} />
              </DefinitionItem>
              <DefinitionItem label="Chronic Risk Level">
                <RiskBadge level={state.chronicRisk.level} />
              </DefinitionItem>
            </>
          )}
        </CardContent>
      </Card>

      {/* Section 2: Intervention */}
      {!isNegative && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Section 2: Intervention</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            <DefinitionItem label="Compulsory Actions">
              <ul className="space-y-0.5 text-xs">
                <li>{state.intervention.consultedSupervisor ? '✓' : '✗'} Consulted supervisors</li>
                <li>{state.intervention.psychoeducationProvided ? '✓' : '✗'} Psychoeducation provided</li>
                <li>{state.intervention.safetyPlanningCompleted ? '✓' : '✗'} Safety planning completed</li>
              </ul>
            </DefinitionItem>

            {state.intervention.canMaintainSafety !== undefined && (
              <DefinitionItem label="Can maintain safety independently">
                <Badge variant={state.intervention.canMaintainSafety ? 'success' : 'destructive'}>
                  {state.intervention.canMaintainSafety ? 'Yes' : 'No'}
                </Badge>
              </DefinitionItem>
            )}

            <Separator />
            <DefinitionItem label="Safety Plan">
              <div className="space-y-1 text-xs">
                <p><strong>Warning signs:</strong> {state.safetyPlan.step1WarningSigns.filter(Boolean).join(', ') || 'None specified'}</p>
                <p><strong>Coping strategies:</strong> {state.safetyPlan.step2CopingStrategies.filter(Boolean).join(', ') || 'None specified'}</p>
                <p><strong>People/places for distraction:</strong> {state.safetyPlan.step3PeopleAndPlaces.filter(e => e.name).map(e => `${e.name} (${e.contact})`).join(', ') || 'None'}</p>
                <p><strong>Family/friends for help:</strong> {state.safetyPlan.step4FamilyFriends.filter(e => e.name).map(e => `${e.name} (${e.contact})`).join(', ') || 'None'}</p>
                <p><strong>Professionals:</strong> {state.safetyPlan.step5Professionals.filter(e => e.name).map(e => `${e.name} (${e.phone})`).join(', ') || 'None'}</p>
                <p><strong>Environment safety:</strong> {state.safetyPlan.step6EnvironmentSafety.filter(Boolean).join('; ') || 'None specified'}</p>
              </div>
            </DefinitionItem>

            {/* Stabilization plan (moderate/high only) */}
            {(state.acuteRisk.level === 'moderate' || state.acuteRisk.level === 'high') &&
              state.intervention.canMaintainSafety === true && (
              <>
                <Separator />
                <DefinitionItem label="Stabilization Plan">
                  <div className="space-y-1 text-xs">
                    {state.stabilizationPlan.firearmsSafety.length > 0 && (
                      <p><strong>Firearms safety:</strong> {state.stabilizationPlan.firearmsSafety.join('; ')}</p>
                    )}
                    {state.stabilizationPlan.medicationSafety.length > 0 && (
                      <p><strong>Medication safety:</strong> {state.stabilizationPlan.medicationSafety.join('; ')}</p>
                    )}
                    {state.stabilizationPlan.otherMeansSafety && (
                      <p><strong>Other means:</strong> {state.stabilizationPlan.otherMeansSafety}</p>
                    )}
                    {state.stabilizationPlan.supportPeople && (
                      <p><strong>Support people:</strong> {state.stabilizationPlan.supportPeople}</p>
                    )}
                  </div>
                </DefinitionItem>

                <DefinitionItem label="Foreseeable Changes">
                  <div className="space-y-1 text-xs">
                    {state.foreseeableChanges.change1Description && (
                      <p><strong>Change 1:</strong> {state.foreseeableChanges.change1Description} — <em>Plan:</em> {state.foreseeableChanges.change1Plan || 'Not specified'}</p>
                    )}
                    {state.foreseeableChanges.change2Description && (
                      <p><strong>Change 2:</strong> {state.foreseeableChanges.change2Description} — <em>Plan:</em> {state.foreseeableChanges.change2Plan || 'Not specified'}</p>
                    )}
                  </div>
                </DefinitionItem>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Section 3: Monitor */}
      {!isNegative && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Section 3: Monitoring & Follow-Up</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            <DefinitionItem label="Referral Decision">
              {state.monitor.referOut === null
                ? 'Not decided'
                : state.monitor.referOut
                  ? 'Refer out'
                  : 'Continue care'}
            </DefinitionItem>
            {state.monitor.referOut && state.monitor.referralDetails && (
              <DefinitionItem label="Referral Details">
                {state.monitor.referralDetails}
              </DefinitionItem>
            )}
            {state.monitor.clinicalContactFrequency && (
              <DefinitionItem label="Clinical Contact Frequency">
                {state.monitor.clinicalContactFrequency}
              </DefinitionItem>
            )}
            {state.monitor.additionalNotes && (
              <DefinitionItem label="Additional Notes">
                {state.monitor.additionalNotes}
              </DefinitionItem>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
