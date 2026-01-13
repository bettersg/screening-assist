import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Send, CheckCircle, AlertTriangle } from 'lucide-react';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';
import { Separator } from '../components/ui/separator';

export default function Reporting() {
  const { caseId } = useParams();
  const navigate = useNavigate();
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    agencyName: '',
    urgency: 'within_24h',
    reportDetails: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      navigate('/app');
    }, 3000);
  };

  if (submitted) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="max-w-md">
          <CardContent className="pt-8 pb-8 text-center">
            <div className="h-16 w-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="h-8 w-8 text-emerald-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Report Submitted
            </h2>
            <p className="text-gray-500">
              Your report has been filed and the appropriate agency has been notified.
            </p>
            <p className="text-sm text-gray-400 mt-4">
              Redirecting to dashboard...
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <p className="text-sm text-gray-500 mb-1">Case: {caseId}</p>
        <h1 className="text-2xl font-semibold text-gray-900">Submit Report</h1>
        <p className="text-gray-500 mt-1">
          Complete the report details and submit to the appropriate agency
        </p>
      </div>

      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Agency Selection */}
            <div className="space-y-1.5">
              <label htmlFor="agencyName" className="text-sm font-medium text-gray-700">
                Reporting Agency <span className="text-red-500">*</span>
              </label>
              <select
                id="agencyName"
                required
                value={formData.agencyName}
                onChange={(e) => setFormData({ ...formData, agencyName: e.target.value })}
                className="flex h-10 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-1"
              >
                <option value="">Select agency...</option>
                <option value="Child Protective Services">Child Protective Services</option>
                <option value="Law Enforcement">Law Enforcement</option>
                <option value="Department of Social Services">Department of Social Services</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Urgency Level */}
            <div className="space-y-1.5">
              <label htmlFor="urgency" className="text-sm font-medium text-gray-700">
                Urgency Level <span className="text-red-500">*</span>
              </label>
              <select
                id="urgency"
                required
                value={formData.urgency}
                onChange={(e) => setFormData({ ...formData, urgency: e.target.value })}
                className="flex h-10 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-1"
              >
                <option value="immediate">Immediate (Emergency)</option>
                <option value="within_24h">Within 24 Hours</option>
                <option value="within_week">Within 1 Week</option>
                <option value="routine">Routine</option>
              </select>
            </div>

            <Separator />

            {/* Report Details */}
            <div className="space-y-1.5">
              <label htmlFor="reportDetails" className="text-sm font-medium text-gray-700">
                Report Details <span className="text-red-500">*</span>
              </label>
              <Textarea
                id="reportDetails"
                required
                rows={8}
                placeholder="Provide detailed information about the case, screening results, and decision tree outcome..."
                value={formData.reportDetails}
                onChange={(e) => setFormData({ ...formData, reportDetails: e.target.value })}
                className="resize-none"
              />
              <p className="text-xs text-gray-400">
                Include all relevant information from the screening assessment and decision tree
              </p>
            </div>

            {/* Warning */}
            <Alert variant="warning">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Important</AlertTitle>
              <AlertDescription>
                Ensure all information is accurate and complete. This report will be submitted to the selected agency and cannot be edited after submission.
              </AlertDescription>
            </Alert>

            {/* Submit */}
            <div className="pt-2">
              <Button type="submit" className="w-full h-11">
                <Send className="h-4 w-4" />
                Submit Report
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
