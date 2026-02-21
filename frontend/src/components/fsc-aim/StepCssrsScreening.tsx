import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Alert, AlertDescription } from '../ui/alert';
import { Badge } from '../ui/badge';
import { cssrsQuestions, cssrsScriptGuide } from '../../data/fscAimData';
import type { CssrsAnswers, FscAimAction } from '../../types/fsc-aim';

interface Props {
  answers: CssrsAnswers;
  dispatch: React.Dispatch<FscAimAction>;
}

export default function StepCssrsScreening({ answers, dispatch }: Props) {
  const showConditional = answers.q1_wishToDie === true || answers.q2_activeIdeation === true;

  const handleAnswer = (key: keyof CssrsAnswers, value: boolean) => {
    dispatch({ type: 'SET_CSSRS_ANSWER', key, value });
  };

  return (
    <div className="space-y-4">
      <Alert variant="info">
        <AlertDescription>
          <strong>Columbia-Suicide Severity Rating Scale (C-SSRS)</strong>
          <p className="mt-1 text-xs italic">{cssrsScriptGuide}</p>
        </AlertDescription>
      </Alert>

      <p className="text-sm text-slate-600">
        Q1–Q5 assess suicidal ideation; Q6 assesses suicidal behaviour. Answer each question based on the client's responses.
      </p>

      <div className="space-y-3">
        {cssrsQuestions.map((q) => {
          const isConditional = !q.alwaysAsk;
          const isHidden = isConditional && !showConditional;
          if (isHidden) return null;

          const key = q.key as keyof CssrsAnswers;
          const value = answers[key];

          return (
            <Card key={q.key} className={isConditional ? 'border-blue-100 bg-blue-50/30' : ''}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm text-slate-900">{q.label}</span>
                      {!q.alwaysAsk && (
                        <Badge variant="info" className="text-xs">Conditional</Badge>
                      )}
                    </div>
                    <p className="text-sm text-slate-700">{q.text}</p>
                    {q.description && (
                      <p className="text-xs text-slate-500 mt-1">{q.description}</p>
                    )}
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <Button
                      size="sm"
                      variant={value === true ? 'destructive' : 'outline'}
                      onClick={() => handleAnswer(key, true)}
                    >
                      Yes
                    </Button>
                    <Button
                      size="sm"
                      variant={value === false ? 'default' : 'outline'}
                      onClick={() => handleAnswer(key, false)}
                    >
                      No
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {!showConditional && answers.q1_wishToDie === false && answers.q2_activeIdeation === false && (
        <Alert variant="default">
          <AlertDescription className="text-xs">
            Q3–Q5 are skipped because the client answered No to both Q1 and Q2.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
