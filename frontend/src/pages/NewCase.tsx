import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Separator } from '../components/ui/separator';

export default function NewCase() {
  const navigate = useNavigate();
  const { type } = useParams();
  const [formData, setFormData] = useState({
    childAge: '',
    childGender: '',
    concernType: '',
    initialDescription: ''
  });

  const assessmentTypeLabels: Record<string, string> = {
    'abuse-neglect': 'Abuse / Neglect Concern',
    'family-support': 'Family Support Referral',
    'info-only': 'Information Only',
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Stubbed: In real app, this would create case in database
    const newCaseId = 'CASE-2024-003';
    navigate(`/app/case/${newCaseId}/screening`);
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      {/* Back Button */}
      <Button 
        variant="ghost" 
        size="sm" 
        onClick={() => navigate('/app/assessment/new')}
        className="text-gray-500 -ml-2"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </Button>

      {/* Header */}
      <div>
        <p className="text-sm font-medium text-gray-500 mb-1">
          {assessmentTypeLabels[type || ''] || 'New Assessment'}
        </p>
        <h1 className="text-2xl font-semibold text-gray-900">Case Information</h1>
        <p className="text-gray-500 mt-1">
          Enter the initial details to begin the assessment
        </p>
      </div>

      {/* Form */}
      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Concern Type */}
            <div className="space-y-1.5">
              <label htmlFor="concernType" className="text-sm font-medium text-gray-700">
                Concern Type <span className="text-red-500">*</span>
              </label>
              <select
                id="concernType"
                required
                value={formData.concernType}
                onChange={(e) => setFormData({ ...formData, concernType: e.target.value })}
                className="flex h-10 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-1"
              >
                <option value="">Select concern type...</option>
                <option value="Physical Abuse">Physical Abuse</option>
                <option value="Sexual Abuse">Sexual Abuse</option>
                <option value="Emotional Abuse">Emotional Abuse</option>
                <option value="Neglect">Neglect</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <Separator />

            {/* Child Info */}
            <div>
              <p className="text-sm font-medium text-gray-700 mb-3">Child Information</p>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="childAge" className="text-sm text-gray-600">
                    Age
                  </label>
                  <Input
                    id="childAge"
                    type="number"
                    min="0"
                    max="18"
                    placeholder="Years"
                    value={formData.childAge}
                    onChange={(e) => setFormData({ ...formData, childAge: e.target.value })}
                    className="h-10"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="childGender" className="text-sm text-gray-600">
                    Gender
                  </label>
                  <select
                    id="childGender"
                    value={formData.childGender}
                    onChange={(e) => setFormData({ ...formData, childGender: e.target.value })}
                    className="flex h-10 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-1"
                  >
                    <option value="">Select...</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Non-binary">Non-binary</option>
                    <option value="Unknown">Unknown</option>
                  </select>
                </div>
              </div>
            </div>

            <Separator />

            {/* Description */}
            <div className="space-y-1.5">
              <label htmlFor="initialDescription" className="text-sm font-medium text-gray-700">
                Initial Description <span className="text-red-500">*</span>
              </label>
              <Textarea
                id="initialDescription"
                required
                rows={4}
                placeholder="Describe the initial concern or report..."
                value={formData.initialDescription}
                onChange={(e) => setFormData({ ...formData, initialDescription: e.target.value })}
                className="resize-none"
              />
              <p className="text-xs text-gray-400">
                Include relevant details about the source of the report and circumstances
              </p>
            </div>

            {/* Submit */}
            <div className="pt-2">
              <Button type="submit" className="w-full h-11">
                Continue to Screening
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
