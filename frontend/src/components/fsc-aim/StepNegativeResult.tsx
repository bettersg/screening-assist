import { CheckCircle } from 'lucide-react';
import { Alert, AlertTitle, AlertDescription } from '../ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { negativeScreeningScript } from '../../data/fscAimData';

export default function StepNegativeResult() {
  return (
    <div className="space-y-4">
      <Alert variant="success">
        <CheckCircle className="h-4 w-4" />
        <AlertTitle>Negative Screening Result</AlertTitle>
        <AlertDescription>
          The client screened negative for suicide risk. Use the script guide below to conclude the screening and continue with intake assessment or case management.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{negativeScreeningScript.title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {negativeScreeningScript.sections.map((section, i) => (
            <div key={i}>
              <p className="text-sm font-medium text-blue-700 mb-1">[{section.heading}]</p>
              <p className="text-sm text-slate-700 leading-relaxed">{section.text}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
