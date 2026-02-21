import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Button } from '../ui/button';
import { Plus, Trash2 } from 'lucide-react';
import type { SafetyPlanData, FscAimAction } from '../../types/fsc-aim';

interface Props {
  data: SafetyPlanData;
  dispatch: React.Dispatch<FscAimAction>;
}

export default function StepSafetyPlan({ data, dispatch }: Props) {
  const update = (partial: Partial<SafetyPlanData>) => {
    dispatch({ type: 'UPDATE_SAFETY_PLAN', data: partial });
  };

  const updateListItem = (
    field: 'step1WarningSigns' | 'step2CopingStrategies' | 'step6EnvironmentSafety',
    index: number,
    value: string
  ) => {
    const list = [...data[field]];
    list[index] = value;
    update({ [field]: list });
  };

  const addListItem = (field: 'step1WarningSigns' | 'step2CopingStrategies' | 'step6EnvironmentSafety') => {
    update({ [field]: [...data[field], ''] });
  };

  const removeListItem = (
    field: 'step1WarningSigns' | 'step2CopingStrategies' | 'step6EnvironmentSafety',
    index: number
  ) => {
    const list = data[field].filter((_, i) => i !== index);
    update({ [field]: list.length ? list : [''] });
  };

  const updateContact = (
    field: 'step3PeopleAndPlaces' | 'step4FamilyFriends',
    index: number,
    key: 'name' | 'contact',
    value: string
  ) => {
    const list = [...data[field]];
    list[index] = { ...list[index], [key]: value };
    update({ [field]: list });
  };

  const addContact = (field: 'step3PeopleAndPlaces' | 'step4FamilyFriends') => {
    update({ [field]: [...data[field], { name: '', contact: '' }] });
  };

  const removeContact = (field: 'step3PeopleAndPlaces' | 'step4FamilyFriends', index: number) => {
    const list = data[field].filter((_, i) => i !== index);
    update({ [field]: list.length ? list : [{ name: '', contact: '' }] });
  };

  const updateProfessional = (
    index: number,
    key: 'name' | 'phone' | 'emergencyContact',
    value: string
  ) => {
    const list = [...data.step5Professionals];
    list[index] = { ...list[index], [key]: value };
    update({ step5Professionals: list });
  };

  const addProfessional = () => {
    update({ step5Professionals: [...data.step5Professionals, { name: '', phone: '', emergencyContact: '' }] });
  };

  const removeProfessional = (index: number) => {
    const list = data.step5Professionals.filter((_, i) => i !== index);
    update({ step5Professionals: list.length ? list : [{ name: '', phone: '', emergencyContact: '' }] });
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        Stanley-Brown Safety Plan — Work through each step with the client.
      </p>

      {/* Step 1: Warning Signs */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Step 1: Warning Signs</CardTitle>
          <p className="text-xs text-slate-500">What warning signs indicate a crisis is developing?</p>
        </CardHeader>
        <CardContent className="space-y-2">
          {data.step1WarningSigns.map((item, i) => (
            <div key={i} className="flex gap-2">
              <Input
                value={item}
                onChange={(e) => updateListItem('step1WarningSigns', i, e.target.value)}
                placeholder={`Warning sign ${i + 1}`}
              />
              <Button variant="ghost" size="icon" onClick={() => removeListItem('step1WarningSigns', i)}>
                <Trash2 className="h-4 w-4 text-slate-400" />
              </Button>
            </div>
          ))}
          <Button variant="outline" size="sm" onClick={() => addListItem('step1WarningSigns')}>
            <Plus className="h-3 w-3 mr-1" /> Add
          </Button>
        </CardContent>
      </Card>

      {/* Step 2: Coping Strategies */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Step 2: Internal Coping Strategies</CardTitle>
          <p className="text-xs text-slate-500">Things I can do on my own to take my mind off my problems</p>
        </CardHeader>
        <CardContent className="space-y-2">
          {data.step2CopingStrategies.map((item, i) => (
            <div key={i} className="flex gap-2">
              <Input
                value={item}
                onChange={(e) => updateListItem('step2CopingStrategies', i, e.target.value)}
                placeholder={`Strategy ${i + 1}`}
              />
              <Button variant="ghost" size="icon" onClick={() => removeListItem('step2CopingStrategies', i)}>
                <Trash2 className="h-4 w-4 text-slate-400" />
              </Button>
            </div>
          ))}
          <Button variant="outline" size="sm" onClick={() => addListItem('step2CopingStrategies')}>
            <Plus className="h-3 w-3 mr-1" /> Add
          </Button>
        </CardContent>
      </Card>

      {/* Step 3: People/Places for Distraction */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Step 3: People and Social Settings for Distraction</CardTitle>
          <p className="text-xs text-slate-500">People and places that provide distraction</p>
        </CardHeader>
        <CardContent className="space-y-3">
          {data.step3PeopleAndPlaces.map((entry, i) => (
            <div key={i} className="flex gap-2 items-start">
              <div className="flex-1 grid grid-cols-2 gap-2">
                <Input
                  value={entry.name}
                  onChange={(e) => updateContact('step3PeopleAndPlaces', i, 'name', e.target.value)}
                  placeholder="Name / Place"
                />
                <Input
                  value={entry.contact}
                  onChange={(e) => updateContact('step3PeopleAndPlaces', i, 'contact', e.target.value)}
                  placeholder="Contact / Address"
                />
              </div>
              <Button variant="ghost" size="icon" onClick={() => removeContact('step3PeopleAndPlaces', i)}>
                <Trash2 className="h-4 w-4 text-slate-400" />
              </Button>
            </div>
          ))}
          <Button variant="outline" size="sm" onClick={() => addContact('step3PeopleAndPlaces')}>
            <Plus className="h-3 w-3 mr-1" /> Add
          </Button>
        </CardContent>
      </Card>

      {/* Step 4: Family/Friends for Help */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Step 4: People I Can Ask for Help</CardTitle>
          <p className="text-xs text-slate-500">Family members or friends who can help during a crisis</p>
        </CardHeader>
        <CardContent className="space-y-3">
          {data.step4FamilyFriends.map((entry, i) => (
            <div key={i} className="flex gap-2 items-start">
              <div className="flex-1 grid grid-cols-2 gap-2">
                <Input
                  value={entry.name}
                  onChange={(e) => updateContact('step4FamilyFriends', i, 'name', e.target.value)}
                  placeholder="Name"
                />
                <Input
                  value={entry.contact}
                  onChange={(e) => updateContact('step4FamilyFriends', i, 'contact', e.target.value)}
                  placeholder="Contact"
                />
              </div>
              <Button variant="ghost" size="icon" onClick={() => removeContact('step4FamilyFriends', i)}>
                <Trash2 className="h-4 w-4 text-slate-400" />
              </Button>
            </div>
          ))}
          <Button variant="outline" size="sm" onClick={() => addContact('step4FamilyFriends')}>
            <Plus className="h-3 w-3 mr-1" /> Add
          </Button>
        </CardContent>
      </Card>

      {/* Step 5: Professionals/Agencies */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Step 5: Professionals or Agencies to Contact During Crisis</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {data.step5Professionals.map((entry, i) => (
            <div key={i} className="flex gap-2 items-start">
              <div className="flex-1 grid grid-cols-3 gap-2">
                <Input
                  value={entry.name}
                  onChange={(e) => updateProfessional(i, 'name', e.target.value)}
                  placeholder="Name / Service"
                />
                <Input
                  value={entry.phone}
                  onChange={(e) => updateProfessional(i, 'phone', e.target.value)}
                  placeholder="Phone"
                />
                <Input
                  value={entry.emergencyContact}
                  onChange={(e) => updateProfessional(i, 'emergencyContact', e.target.value)}
                  placeholder="Emergency Contact"
                />
              </div>
              <Button variant="ghost" size="icon" onClick={() => removeProfessional(i)}>
                <Trash2 className="h-4 w-4 text-slate-400" />
              </Button>
            </div>
          ))}
          <Button variant="outline" size="sm" onClick={() => addProfessional()}>
            <Plus className="h-3 w-3 mr-1" /> Add
          </Button>
        </CardContent>
      </Card>

      {/* Step 6: Environment Safety */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Step 6: Making the Environment Safer</CardTitle>
          <p className="text-xs text-slate-500">Plan for lethal means safety</p>
        </CardHeader>
        <CardContent className="space-y-2">
          {data.step6EnvironmentSafety.map((item, i) => (
            <div key={i} className="flex gap-2">
              <Textarea
                value={item}
                onChange={(e) => updateListItem('step6EnvironmentSafety', i, e.target.value)}
                placeholder={`Safety measure ${i + 1}`}
                rows={2}
              />
              <Button variant="ghost" size="icon" onClick={() => removeListItem('step6EnvironmentSafety', i)}>
                <Trash2 className="h-4 w-4 text-slate-400" />
              </Button>
            </div>
          ))}
          <Button variant="outline" size="sm" onClick={() => addListItem('step6EnvironmentSafety')}>
            <Plus className="h-3 w-3 mr-1" /> Add
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
