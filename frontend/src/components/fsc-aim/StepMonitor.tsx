import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Alert, AlertDescription } from '../ui/alert';
import ReferencePanel from './ReferencePanel';
import {
  contactFrequencyGuidance,
  structuredFollowUpContent,
  postDischargeContent,
} from '../../data/fscAimData';
import type { MonitorData, RiskLevel, FscAimAction } from '../../types/fsc-aim';

interface Props {
  data: MonitorData;
  acuteRiskLevel: RiskLevel;
  dispatch: React.Dispatch<FscAimAction>;
}

export default function StepMonitor({ data, acuteRiskLevel, dispatch }: Props) {
  const isModerateOrHigh = acuteRiskLevel === 'moderate' || acuteRiskLevel === 'high';
  const guidance = contactFrequencyGuidance[acuteRiskLevel];

  const update = (partial: Partial<MonitorData>) => {
    dispatch({ type: 'UPDATE_MONITOR', data: partial });
  };

  return (
    <div className="space-y-4">
      <Alert variant="info">
        <AlertDescription>
          <strong>Clinical Contact Frequency Guidance:</strong>
          <p className="mt-1">{guidance}</p>
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Referral Decision</CardTitle>
          <p className="text-xs text-slate-500">Will you refer the client out to another service?</p>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-3">
            <Button
              size="sm"
              variant={data.referOut === true ? 'default' : 'outline'}
              onClick={() => update({ referOut: true })}
            >
              Yes — Refer out
            </Button>
            <Button
              size="sm"
              variant={data.referOut === false ? 'default' : 'outline'}
              onClick={() => update({ referOut: false })}
            >
              No — Continue care
            </Button>
          </div>
          {data.referOut === true && (
            <div>
              <label className="text-xs font-medium text-slate-600">Referral details</label>
              <Textarea
                placeholder="Care transition details: suicide assessment, intervention documentation, recommendations..."
                value={data.referralDetails}
                onChange={(e) => update({ referralDetails: e.target.value })}
                rows={3}
                className="mt-1"
              />
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Clinical Contact Plan</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <label className="text-xs font-medium text-slate-600">Contact frequency / schedule</label>
            <Textarea
              placeholder="Describe planned contact frequency..."
              value={data.clinicalContactFrequency}
              onChange={(e) => update({ clinicalContactFrequency: e.target.value })}
              rows={2}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Additional notes</label>
            <Textarea
              placeholder="Any additional monitoring or follow-up notes..."
              value={data.additionalNotes}
              onChange={(e) => update({ additionalNotes: e.target.value })}
              rows={2}
              className="mt-1"
            />
          </div>
        </CardContent>
      </Card>

      {/* Reference panels for moderate/high only */}
      {isModerateOrHigh && (
        <>
          <ReferencePanel title={structuredFollowUpContent.title}>
            <p>{structuredFollowUpContent.intro}</p>
            <div className="space-y-3">
              {structuredFollowUpContent.steps.map((step, i) => (
                <div key={i}>
                  <p className="font-medium">{step.heading}</p>
                  <p>{step.text}</p>
                </div>
              ))}
            </div>
            <div>
              <p className="font-medium mb-1">Nature of SFUM:</p>
              <ul className="list-disc pl-4 space-y-0.5">
                {structuredFollowUpContent.nature.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </ReferencePanel>

          <ReferencePanel title={postDischargeContent.title}>
            <p>{postDischargeContent.intro}</p>
            <div>
              <p className="font-medium mb-1">Why these calls are important:</p>
              <p>{postDischargeContent.whyImportant}</p>
            </div>
            <div>
              <p className="font-medium mb-1">What you can expect:</p>
              <ul className="list-disc pl-4 space-y-1">
                {postDischargeContent.whatToExpect.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </ReferencePanel>
        </>
      )}
    </div>
  );
}
