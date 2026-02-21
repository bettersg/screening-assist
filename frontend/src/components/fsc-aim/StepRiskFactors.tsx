import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Checkbox } from '../ui/checkbox';
import { Textarea } from '../ui/textarea';
import { riskFactorItems } from '../../data/fscAimData';
import type { RiskFactorsData, FscAimAction } from '../../types/fsc-aim';

interface Props {
  data: RiskFactorsData;
  dispatch: React.Dispatch<FscAimAction>;
}

function ChecklistSection({
  title,
  description,
  items,
  checked,
  category,
  dispatch,
}: {
  title: string;
  description?: string;
  items: string[];
  checked: string[];
  category: keyof RiskFactorsData;
  dispatch: React.Dispatch<FscAimAction>;
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">{title}</CardTitle>
        {description && <p className="text-xs text-slate-500">{description}</p>}
      </CardHeader>
      <CardContent className="space-y-2">
        {items.map((item) => (
          <label key={item} className="flex items-start gap-2 cursor-pointer">
            <Checkbox
              checked={checked.includes(item)}
              onCheckedChange={() => dispatch({ type: 'TOGGLE_RISK_FACTOR', category, item })}
              className="mt-0.5"
            />
            <span className="text-sm text-slate-700">{item}</span>
          </label>
        ))}
      </CardContent>
    </Card>
  );
}

export default function StepRiskFactors({ data, dispatch }: Props) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        Conduct a comprehensive risk assessment. Check all factors that apply to the client.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-red-700">Risk Factors</h3>
          <ChecklistSection
            title="Distal Risk Factors (Non-Modifiable)"
            description="Longstanding background factors that elevate chronic risk"
            items={riskFactorItems.distalNonModifiable}
            checked={data.distalNonModifiable}
            category="distalNonModifiable"
            dispatch={dispatch}
          />
          <ChecklistSection
            title="Distal Risk Factors (Modifiable)"
            items={riskFactorItems.distalModifiable}
            checked={data.distalModifiable}
            category="distalModifiable"
            dispatch={dispatch}
          />
          <ChecklistSection
            title="Proximal Risk Factors"
            description="Current, acute factors that elevate imminent risk"
            items={riskFactorItems.proximal}
            checked={data.proximal}
            category="proximal"
            dispatch={dispatch}
          />
          <ChecklistSection
            title="Warning Signs"
            description="May indicate increasing suicide risk"
            items={riskFactorItems.warningSigns}
            checked={data.warningSigns}
            category="warningSigns"
            dispatch={dispatch}
          />
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-green-700">Protective Factors</h3>
          <ChecklistSection
            title="Reasons for Living"
            items={riskFactorItems.reasonsForLiving}
            checked={data.reasonsForLiving}
            category="reasonsForLiving"
            dispatch={dispatch}
          />
          <ChecklistSection
            title="Deterrents"
            items={riskFactorItems.deterrents}
            checked={data.deterrents}
            category="deterrents"
            dispatch={dispatch}
          />

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Coping Skills</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Describe client's coping skills..."
                value={data.copingSkills}
                onChange={(e) =>
                  dispatch({ type: 'SET_RISK_FACTOR_TEXT', category: 'copingSkills', value: e.target.value })
                }
                rows={3}
              />
            </CardContent>
          </Card>

          <ChecklistSection
            title="Weighing Risk & Protective Factors"
            description="The strongest risk factors are those that are most acute/proximal"
            items={riskFactorItems.weighing}
            checked={data.weighing}
            category="weighing"
            dispatch={dispatch}
          />
        </div>
      </div>
    </div>
  );
}
