import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowRight, AlertTriangle, CheckCircle, ChevronRight } from 'lucide-react';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';
import { mockDecisionTree } from '../data/mockData';

export default function DecisionTree() {
  const { caseId } = useParams();
  const navigate = useNavigate();
  const [currentNodeId, setCurrentNodeId] = useState('start');
  const [path, setPath] = useState<string[]>(['start']);

  const currentNode = mockDecisionTree[currentNodeId];

  const handleChoice = (nextNodeId: string) => {
    setCurrentNodeId(nextNodeId);
    setPath([...path, nextNodeId]);
  };

  const handleComplete = () => {
    navigate(`/app/case/${caseId}/reporting`);
  };

  if (!currentNode) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Error: Decision node not found</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <p className="text-sm text-gray-500 mb-1">Case: {caseId}</p>
        <h1 className="text-2xl font-semibold text-gray-900">Decision Tree</h1>
        <p className="text-gray-500 mt-1">
          Follow the decision path to determine the appropriate action
        </p>
      </div>

      {/* Path Breadcrumb */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-sm text-gray-500">Path:</span>
        {path.map((_, index) => (
          <div key={index} className="flex items-center gap-1">
            {index > 0 && <ChevronRight className="h-3 w-3 text-gray-300" />}
            <Badge 
              variant={index === path.length - 1 ? "default" : "secondary"}
              className="text-xs"
            >
              Step {index + 1}
            </Badge>
          </div>
        ))}
      </div>

      {/* Mandatory Alert */}
      {currentNode.isMandatory && (
        <Alert variant="warning">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Mandatory Reporting Required</AlertTitle>
          <AlertDescription>
            This situation requires immediate reporting to authorities
          </AlertDescription>
        </Alert>
      )}

      {/* Current Node */}
      <Card>
        <CardContent className="p-6 space-y-6">
          {/* Question/Content */}
          <h2 className="text-lg font-medium text-gray-900 leading-relaxed">
            {currentNode.content}
          </h2>

          {/* Options */}
          {currentNode.nodeType === 'question' && currentNode.options && (
            <div className="space-y-3">
              {currentNode.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleChoice(option.nextNodeId)}
                  className="w-full flex items-center justify-between p-4 rounded-lg border-2 border-gray-200 bg-white text-left hover:border-gray-300 hover:bg-gray-50 transition-all group"
                >
                  <span className="font-medium text-gray-700 group-hover:text-gray-900">
                    {option.text}
                  </span>
                  <ArrowRight className="h-4 w-4 text-gray-400 group-hover:text-gray-600" />
                </button>
              ))}
            </div>
          )}

          {/* Action Result */}
          {currentNode.nodeType === 'action' && (
            <div className="space-y-4">
              <div className={`p-6 rounded-xl text-center ${
                currentNode.isMandatory 
                  ? 'bg-red-50 border border-red-100' 
                  : 'bg-emerald-50 border border-emerald-100'
              }`}>
                <div className={`h-12 w-12 rounded-full flex items-center justify-center mx-auto mb-3 ${
                  currentNode.isMandatory ? 'bg-red-100' : 'bg-emerald-100'
                }`}>
                  <CheckCircle className={`h-6 w-6 ${
                    currentNode.isMandatory ? 'text-red-600' : 'text-emerald-600'
                  }`} />
                </div>
                <p className={`text-lg font-semibold ${
                  currentNode.isMandatory ? 'text-red-700' : 'text-emerald-700'
                }`}>
                  {currentNode.actionType === 'report' && 'File Report'}
                  {currentNode.actionType === 'refer' && 'Refer for Investigation'}
                  {currentNode.actionType === 'monitor' && 'Continue Monitoring'}
                  {currentNode.actionType === 'close' && 'Close Case'}
                </p>
                <p className={`text-sm mt-1 ${
                  currentNode.isMandatory ? 'text-red-600' : 'text-emerald-600'
                }`}>
                  Decision complete
                </p>
              </div>

              <Button 
                onClick={handleComplete}
                className="w-full h-11"
              >
                Proceed to Reporting
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Back Option */}
      {path.length > 1 && currentNode.nodeType === 'question' && (
        <div className="text-center">
          <button
            onClick={() => {
              const newPath = path.slice(0, -1);
              setPath(newPath);
              setCurrentNodeId(newPath[newPath.length - 1]);
            }}
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            ← Go back to previous step
          </button>
        </div>
      )}
    </div>
  );
}
