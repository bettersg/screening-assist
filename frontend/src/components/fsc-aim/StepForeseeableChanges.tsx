import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Textarea } from '../ui/textarea';
import { Alert, AlertDescription } from '../ui/alert';
import type { ForeseeableChangeData, FscAimAction } from '../../types/fsc-aim';

interface Props {
  data: ForeseeableChangeData;
  dispatch: React.Dispatch<FscAimAction>;
}

export default function StepForeseeableChanges({ data, dispatch }: Props) {
  const update = (partial: Partial<ForeseeableChangeData>) => {
    dispatch({ type: 'UPDATE_FORESEEABLE_CHANGES', data: partial });
  };

  return (
    <div className="space-y-4">
      <Alert variant="info">
        <AlertDescription>
          <strong>Foreseeable Changes (FCs)</strong> are events which, if they occurred, could quickly and significantly increase suicide risk. Identify two changes that could quickly increase the patient's suicide risk, focusing especially on FCs that would make the person feel out of control, alone, worthless, humiliated, or trapped.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Foreseeable Change #1</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <label className="text-xs font-medium text-slate-600">Description of the change</label>
            <Textarea
              placeholder="Describe a specific event that could quickly increase suicide risk..."
              value={data.change1Description}
              onChange={(e) => update({ change1Description: e.target.value })}
              rows={3}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Contingency plan</label>
            <Textarea
              placeholder="What will the patient/support persons do if this change occurs?"
              value={data.change1Plan}
              onChange={(e) => update({ change1Plan: e.target.value })}
              rows={3}
              className="mt-1"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Foreseeable Change #2</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <label className="text-xs font-medium text-slate-600">Description of the change</label>
            <Textarea
              placeholder="Describe a second specific event..."
              value={data.change2Description}
              onChange={(e) => update({ change2Description: e.target.value })}
              rows={3}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Contingency plan</label>
            <Textarea
              placeholder="What will the patient/support persons do if this change occurs?"
              value={data.change2Plan}
              onChange={(e) => update({ change2Plan: e.target.value })}
              rows={3}
              className="mt-1"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
