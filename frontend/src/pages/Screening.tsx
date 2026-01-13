import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle, Search } from 'lucide-react';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { Textarea } from '../components/ui/textarea';
import ProtocolSearchPanel from '../components/AIAssistancePanel';
import { mockScreeningQuestions } from '../data/mockData';
import type { ScreeningResponse } from '../types';

export default function Screening() {
  const { caseId } = useParams();
  const navigate = useNavigate();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, ScreeningResponse>>({});
  const [aiQuery, setAiQuery] = useState(mockScreeningQuestions[0]?.questionText ?? '');

  const currentQuestion = mockScreeningQuestions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / mockScreeningQuestions.length) * 100;
  const totalRiskScore = calculateRiskScore();

  useEffect(() => {
    if (!aiQuery.trim() && currentQuestion?.questionText) {
      setAiQuery(currentQuestion.questionText);
    }
  }, [aiQuery, currentQuestion?.id, currentQuestion?.questionText]);

  function calculateRiskScore(): number {
    let score = 0;
    Object.entries(responses).forEach(([questionId, response]) => {
      const question = mockScreeningQuestions.find(q => q.id === questionId);
      if (question && response.answer === true) {
        score += question.riskWeight;
      }
    });
    return score;
  }

  const handleAnswer = (answer: string | number | boolean) => {
    setResponses({
      ...responses,
      [currentQuestion.id]: {
        questionId: currentQuestion.id,
        answer,
      }
    });
  };

  const handleNext = () => {
    if (currentQuestionIndex < mockScreeningQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setAiQuery(mockScreeningQuestions[currentQuestionIndex + 1].questionText);
    } else {
      navigate(`/app/case/${caseId}/decision-tree`);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
      setAiQuery(mockScreeningQuestions[currentQuestionIndex - 1].questionText);
    }
  };

  const handleSearchProtocol = () => {
    setAiQuery(currentQuestion.questionText);
  };

  const currentResponse = responses[currentQuestion.id];
  const canProceed = currentResponse !== undefined;

  const getRiskColor = () => {
    if (totalRiskScore > 30) return 'text-red-600';
    if (totalRiskScore > 15) return 'text-amber-600';
    return 'text-emerald-600';
  };

  const getRiskLabel = () => {
    if (totalRiskScore > 30) return 'High';
    if (totalRiskScore > 15) return 'Medium';
    return 'Low';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 mb-1">Case: {caseId}</p>
          <h1 className="text-2xl font-semibold text-gray-900">Screening Assessment</h1>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-500 mb-1">Risk Score</p>
          <p className={`text-2xl font-semibold ${getRiskColor()}`}>
            {totalRiskScore} <span className="text-sm font-normal">({getRiskLabel()})</span>
          </p>
        </div>
      </div>

      {/* Progress */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">
              Question {currentQuestionIndex + 1} of {mockScreeningQuestions.length}
            </span>
            <span className="text-sm text-gray-500">
              {Math.round(progress)}% complete
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </CardContent>
      </Card>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Question Panel */}
        <div className="space-y-4">
          <Card>
            <CardContent className="p-6 space-y-5">
              {/* Category Badge */}
              <Badge variant="secondary">
                {currentQuestion.category}
              </Badge>
              
              {/* Question */}
              <h2 className="text-lg font-medium text-gray-900 leading-relaxed">
                {currentQuestion.questionText}
              </h2>

              {/* Answer Options */}
              <div className="space-y-3">
                {currentQuestion.questionType === 'yes_no' && (
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => handleAnswer(true)}
                      className={`py-3 px-4 rounded-lg border-2 font-medium transition-all ${
                        currentResponse?.answer === true
                          ? 'border-gray-900 bg-gray-900 text-white'
                          : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      Yes
                    </button>
                    <button
                      onClick={() => handleAnswer(false)}
                      className={`py-3 px-4 rounded-lg border-2 font-medium transition-all ${
                        currentResponse?.answer === false
                          ? 'border-gray-900 bg-gray-900 text-white'
                          : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      No
                    </button>
                  </div>
                )}

                {currentQuestion.questionType === 'multiple_choice' && currentQuestion.options && (
                  <div className="space-y-2">
                    {currentQuestion.options.map((option, index) => (
                      <button
                        key={index}
                        onClick={() => handleAnswer(option)}
                        className={`w-full py-3 px-4 rounded-lg border-2 text-left font-medium transition-all ${
                          currentResponse?.answer === option
                            ? 'border-gray-900 bg-gray-900 text-white'
                            : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                )}

                {currentQuestion.questionType === 'text' && (
                  <Textarea
                    value={(currentResponse?.answer as string) || ''}
                    onChange={(e) => handleAnswer(e.target.value)}
                    rows={4}
                    placeholder="Enter your response..."
                    className="resize-none"
                  />
                )}

                {currentQuestion.questionType === 'scale' && (
                  <div className="space-y-3">
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={(currentResponse?.answer as number) || 5}
                      onChange={(e) => handleAnswer(parseInt(e.target.value))}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-gray-900"
                    />
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">1 (Low)</span>
                      <span className="font-semibold text-gray-900">{currentResponse?.answer || 5}</span>
                      <span className="text-gray-500">10 (High)</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Notes */}
              <div className="pt-2 border-t border-gray-100">
                <label htmlFor="notes" className="text-sm font-medium text-gray-700 mb-1.5 block">
                  Notes <span className="font-normal text-gray-400">(optional)</span>
                </label>
                <Textarea
                  id="notes"
                  rows={2}
                  placeholder="Add any relevant observations..."
                  className="resize-none text-sm"
                />
              </div>
            </CardContent>
          </Card>

          {/* Navigation */}
          <div className="flex items-center justify-between gap-3">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentQuestionIndex === 0}
            >
              <ArrowLeft className="h-4 w-4" />
              Previous
            </Button>

            <Button
              variant="ghost"
              onClick={handleSearchProtocol}
              className="text-gray-600"
            >
              <Search className="h-4 w-4" />
              Search Protocol
            </Button>

            <Button
              onClick={handleNext}
              disabled={!canProceed}
            >
              {currentQuestionIndex === mockScreeningQuestions.length - 1 ? (
                <>
                  <CheckCircle className="h-4 w-4" />
                  Complete
                </>
              ) : (
                <>
                  Next
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Protocol Search Panel */}
        <div>
          <ProtocolSearchPanel 
            query={aiQuery} 
            autoSearch={false}
          />
        </div>
      </div>
    </div>
  );
}
