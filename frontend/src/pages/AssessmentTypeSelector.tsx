import { useNavigate } from 'react-router-dom';
import { 
  AlertTriangle, 
  Heart, 
  Phone,
  ArrowLeft,
  ArrowRight,
  Clock,
  FileText
} from 'lucide-react';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';

// Assessment types with their associated forms and decision trees
const assessmentTypes = [
  {
    id: 'abuse-neglect',
    title: 'Abuse / Neglect Concern',
    description: 'Physical, emotional, sexual abuse or neglect requiring formal assessment',
    icon: AlertTriangle,
    iconBg: 'bg-red-50',
    iconColor: 'text-red-600',
    borderColor: 'hover:border-red-200',
    form: 'SDM Screening Tool',
    decisionTree: 'CARG Decision Tree',
    estimatedTime: '10-15 min',
    questionCount: 15,
    href: '/app/assessment/abuse-neglect/start',
  },
  {
    id: 'family-support',
    title: 'Family Support Referral',
    description: 'Voluntary support services, no immediate safety concern identified',
    icon: Heart,
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-600',
    borderColor: 'hover:border-blue-200',
    form: 'Family Assessment Form',
    decisionTree: 'Support Services Tree',
    estimatedTime: '5-8 min',
    questionCount: 8,
    href: '/app/assessment/family-support/start',
  },
  {
    id: 'information-only',
    title: 'Information Only',
    description: 'General inquiry or information request, no assessment needed',
    icon: Phone,
    iconBg: 'bg-gray-100',
    iconColor: 'text-gray-600',
    borderColor: 'hover:border-gray-300',
    form: 'Quick Log Form',
    decisionTree: null,
    estimatedTime: '1-2 min',
    questionCount: 3,
    href: '/app/assessment/info-only/start',
  },
];

export default function AssessmentTypeSelector() {
  const navigate = useNavigate();

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => navigate('/app')}
          className="text-gray-500"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
      </div>

      <div>
        <h1 className="text-2xl font-semibold text-gray-900">New Assessment</h1>
        <p className="text-gray-500 mt-1">What type of concern are you assessing?</p>
      </div>

      {/* Assessment Type Cards */}
      <div className="space-y-4">
        {assessmentTypes.map((type) => {
          const Icon = type.icon;
          return (
            <Card 
              key={type.id}
              className={`cursor-pointer transition-all hover:shadow-md border-2 border-transparent ${type.borderColor}`}
              onClick={() => navigate(type.href)}
            >
              <CardContent className="p-6">
                <div className="flex gap-5">
                  {/* Icon */}
                  <div className={`h-12 w-12 rounded-xl ${type.iconBg} flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`h-6 w-6 ${type.iconColor}`} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-medium text-gray-900 text-lg">{type.title}</h3>
                        <p className="text-gray-500 text-sm mt-1">{type.description}</p>
                      </div>
                      <ArrowRight className="h-5 w-5 text-gray-400 flex-shrink-0 mt-1" />
                    </div>

                    {/* Metadata */}
                    <div className="flex flex-wrap items-center gap-4 mt-4 text-sm">
                      <div className="flex items-center gap-1.5 text-gray-500">
                        <FileText className="h-4 w-4" />
                        <span>{type.form}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-gray-500">
                        <Clock className="h-4 w-4" />
                        <span>{type.estimatedTime}</span>
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {type.questionCount} questions
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Help Text */}
      <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-600">
        <p className="font-medium text-gray-700 mb-1">Not sure which to choose?</p>
        <p>
          If there's any indication of harm or risk to a child, select <strong>Abuse / Neglect Concern</strong>. 
          The screening tool will help determine the appropriate response level.
        </p>
      </div>
    </div>
  );
}
