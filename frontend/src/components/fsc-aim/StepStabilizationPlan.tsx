import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Textarea } from '../ui/textarea';
import { Checkbox } from '../ui/checkbox';
import type { StabilizationPlanData, FscAimAction } from '../../types/fsc-aim';

interface Props {
  data: StabilizationPlanData;
  dispatch: React.Dispatch<FscAimAction>;
}

const firearmOptions = [
  'Store all firearms away from home (e.g., with family member, gun shop, police department)',
  'Store all firearms at home in a tamper-proof safe the patient cannot unlock',
  'Store ammunition locked up and separate from firearms',
  'Remove a key part of all firearms (bolt, slide, firing pin)',
  'Use cable lock or other external locks for added protection',
  'Not applicable — no firearms at home',
];

const medicationOptions = [
  'Discard expired or unused prescription meds, especially for pain (opioids), sleep, or anxiety',
  'Reduce quantities of over-the-counter pain relievers and sleeping pills to safe quantities',
  'For necessary current prescription meds, limit to safe quantities and lock up the rest',
  'Request prescriptions be written or filled in smaller quantities (e.g., weekly instead of 90-day)',
];

export default function StepStabilizationPlan({ data, dispatch }: Props) {
  const update = (partial: Partial<StabilizationPlanData>) => {
    dispatch({ type: 'UPDATE_STABILIZATION_PLAN', data: partial });
  };

  const toggleItem = (field: 'firearmsSafety' | 'medicationSafety', item: string) => {
    const list = data[field];
    const next = list.includes(item)
      ? list.filter((i) => i !== item)
      : [...list, item];
    update({ [field]: next });
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        Stabilization Support Plan — Help reduce access to lethal means and build a support network.
      </p>

      {/* 1a: Firearms */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">1a. Reduce Access to Firearms</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {firearmOptions.map((item) => (
            <label key={item} className="flex items-start gap-2 cursor-pointer">
              <Checkbox
                checked={data.firearmsSafety.includes(item)}
                onCheckedChange={() => toggleItem('firearmsSafety', item)}
                className="mt-0.5"
              />
              <span className="text-sm text-slate-700">{item}</span>
            </label>
          ))}
          <Textarea
            placeholder="Additional firearms safety plan details..."
            value={data.firearmsPlan}
            onChange={(e) => update({ firearmsPlan: e.target.value })}
            rows={2}
            className="mt-2"
          />
        </CardContent>
      </Card>

      {/* 1b: Medications */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">1b. Reduce Access to Medications</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {medicationOptions.map((item) => (
            <label key={item} className="flex items-start gap-2 cursor-pointer">
              <Checkbox
                checked={data.medicationSafety.includes(item)}
                onCheckedChange={() => toggleItem('medicationSafety', item)}
                className="mt-0.5"
              />
              <span className="text-sm text-slate-700">{item}</span>
            </label>
          ))}
        </CardContent>
      </Card>

      {/* 1c: Other means */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">1c. Reduce Access to Other Suicide Methods</CardTitle>
          <p className="text-xs text-slate-500">
            Focus only on methods the patient says they would use or have used before.
          </p>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Describe plan for reducing access to other methods..."
            value={data.otherMeansSafety}
            onChange={(e) => update({ otherMeansSafety: e.target.value })}
            rows={3}
          />
        </CardContent>
      </Card>

      {/* 1e: Reasons for living reminders */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">1e. Reasons for Living Reminders</CardTitle>
          <p className="text-xs text-slate-500">
            Visual, tangible reminders of reasons for living and sources of meaning.
          </p>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Describe plan for positive cues for resilience..."
            value={data.reasonsForLivingReminders}
            onChange={(e) => update({ reasonsForLivingReminders: e.target.value })}
            rows={2}
          />
        </CardContent>
      </Card>

      {/* 2: Coping */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">2. Things to Cope Differently Before a Suicidal Crisis</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Describe coping strategies..."
            value={data.copingStrategies}
            onChange={(e) => update({ copingStrategies: e.target.value })}
            rows={3}
          />
        </CardContent>
      </Card>

      {/* 3: Supportive words */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">3. Encouraging/Supportive Words and Actions for a Crisis</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Specific encouraging words and actions to use in a crisis..."
            value={data.supportiveWords}
            onChange={(e) => update({ supportiveWords: e.target.value })}
            rows={3}
          />
        </CardContent>
      </Card>

      {/* 4: Additional Considerations */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">4. Additional Considerations</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <label className="text-xs font-medium text-slate-600">People who can provide support and keep an eye on the patient</label>
            <Textarea
              placeholder="Names of supportive people..."
              value={data.supportPeople}
              onChange={(e) => update({ supportPeople: e.target.value })}
              rows={2}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">People who increase risk — discourage contact with</label>
            <Textarea
              placeholder="Names of people to discourage contact with..."
              value={data.riskPeople}
              onChange={(e) => update({ riskPeople: e.target.value })}
              rows={2}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Life-affirming and healthy activities</label>
            <Textarea
              placeholder="Encourage good nutrition, exercise, sleep habits, fun activities..."
              value={data.lifeAffirmingActivities}
              onChange={(e) => update({ lifeAffirmingActivities: e.target.value })}
              rows={2}
              className="mt-1"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
