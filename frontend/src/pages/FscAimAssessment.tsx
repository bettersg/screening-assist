import { useReducer, useCallback, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, ChevronRight } from 'lucide-react';
import { Button } from '../components/ui/button';

import WizardShell from '../components/fsc-aim/WizardShell';
import StepCssrsScreening from '../components/fsc-aim/StepCssrsScreening';
import StepNegativeResult from '../components/fsc-aim/StepNegativeResult';
import StepRiskFactors from '../components/fsc-aim/StepRiskFactors';
import StepAcuteRisk from '../components/fsc-aim/StepAcuteRisk';
import StepChronicRisk from '../components/fsc-aim/StepChronicRisk';
import StepChronicStratification from '../components/fsc-aim/StepChronicStratification';
import StepIntervention from '../components/fsc-aim/StepIntervention';
import StepSafetyPlan from '../components/fsc-aim/StepSafetyPlan';
import StepStabilizationPlan from '../components/fsc-aim/StepStabilizationPlan';
import StepForeseeableChanges from '../components/fsc-aim/StepForeseeableChanges';
import StepMonitor from '../components/fsc-aim/StepMonitor';
import StepSummary from '../components/fsc-aim/StepSummary';

import type {
  FscAimState,
  FscAimAction,
  WizardStep,
  CssrsAnswers,
  RiskFactorsData,
} from '../types/fsc-aim';

// ============================================================
// Initial state
// ============================================================
const initialState: FscAimState = {
  currentStep: 'cssrs',
  stepHistory: ['cssrs'],
  cssrs: {},
  screeningResult: null,
  riskFactors: {
    distalNonModifiable: [],
    distalModifiable: [],
    proximal: [],
    warningSigns: [],
    reasonsForLiving: [],
    deterrents: [],
    copingSkills: '',
    weighing: [],
  },
  acuteRisk: { level: null },
  chronicRisk: { level: null },
  intervention: {
    consultedSupervisor: false,
    psychoeducationProvided: false,
    safetyPlanningCompleted: false,
  },
  safetyPlan: {
    step1WarningSigns: [''],
    step2CopingStrategies: [''],
    step3PeopleAndPlaces: [{ name: '', contact: '' }],
    step4FamilyFriends: [{ name: '', contact: '' }],
    step5Professionals: [{ name: '', phone: '', emergencyContact: '' }],
    step6EnvironmentSafety: [''],
  },
  stabilizationPlan: {
    firearmsSafety: [],
    firearmsPlan: '',
    medicationSafety: [],
    otherMeansSafety: '',
    reasonsForLivingReminders: '',
    copingStrategies: '',
    supportiveWords: '',
    supportPeople: '',
    riskPeople: '',
    lifeAffirmingActivities: '',
  },
  foreseeableChanges: {
    change1Description: '',
    change1Plan: '',
    change2Description: '',
    change2Plan: '',
  },
  monitor: {
    referOut: null,
    referralDetails: '',
    clinicalContactFrequency: '',
    additionalNotes: '',
  },
};

// ============================================================
// Reducer
// ============================================================
function toggleInArray(arr: string[], item: string): string[] {
  return arr.includes(item) ? arr.filter((i) => i !== item) : [...arr, item];
}

function reducer(state: FscAimState, action: FscAimAction): FscAimState {
  switch (action.type) {
    case 'SET_CSSRS_ANSWER':
      return { ...state, cssrs: { ...state.cssrs, [action.key]: action.value } };

    case 'TOGGLE_RISK_FACTOR': {
      const category = action.category as keyof RiskFactorsData;
      const current = state.riskFactors[category];
      if (typeof current === 'string') return state;
      return {
        ...state,
        riskFactors: {
          ...state.riskFactors,
          [category]: toggleInArray(current as string[], action.item),
        },
      };
    }

    case 'SET_RISK_FACTOR_TEXT':
      return {
        ...state,
        riskFactors: { ...state.riskFactors, [action.category]: action.value },
      };

    case 'SET_ACUTE_RISK':
      return { ...state, acuteRisk: { level: action.level } };

    case 'SET_CHRONIC_RISK':
      return { ...state, chronicRisk: { level: action.level } };

    case 'SET_INTERVENTION_FIELD':
      return {
        ...state,
        intervention: { ...state.intervention, [action.key]: action.value },
      };

    case 'UPDATE_SAFETY_PLAN':
      return { ...state, safetyPlan: { ...state.safetyPlan, ...action.data } };

    case 'UPDATE_STABILIZATION_PLAN':
      return { ...state, stabilizationPlan: { ...state.stabilizationPlan, ...action.data } };

    case 'UPDATE_FORESEEABLE_CHANGES':
      return { ...state, foreseeableChanges: { ...state.foreseeableChanges, ...action.data } };

    case 'UPDATE_MONITOR':
      return { ...state, monitor: { ...state.monitor, ...action.data } };

    case 'NAVIGATE_TO':
      return {
        ...state,
        currentStep: action.step,
        stepHistory: [...state.stepHistory, action.step],
        screeningResult:
          action.step === 'negativeResult'
            ? 'negative'
            : action.step === 'riskFactors'
              ? 'positive'
              : state.screeningResult,
      };

    case 'GO_BACK': {
      if (state.stepHistory.length <= 1) return state;
      const newHistory = state.stepHistory.slice(0, -1);
      return {
        ...state,
        currentStep: newHistory[newHistory.length - 1],
        stepHistory: newHistory,
      };
    }

    case 'RESET':
      return initialState;

    default:
      return state;
  }
}

// ============================================================
// Step validation
// ============================================================
function isStepValid(state: FscAimState): boolean {
  const { currentStep, cssrs } = state;

  switch (currentStep) {
    case 'cssrs': {
      const needQ1 = cssrs.q1_wishToDie !== undefined;
      const needQ2 = cssrs.q2_activeIdeation !== undefined;
      const needQ6 = cssrs.q6_suicidalBehavior !== undefined;
      const showConditional = cssrs.q1_wishToDie === true || cssrs.q2_activeIdeation === true;
      if (!needQ1 || !needQ2 || !needQ6) return false;
      if (showConditional) {
        return (
          cssrs.q3_ideationWithMethod !== undefined &&
          cssrs.q4_ideationWithIntent !== undefined &&
          cssrs.q5_ideationWithPlan !== undefined
        );
      }
      return true;
    }
    case 'negativeResult':
      return true;
    case 'riskFactors':
      return true;
    case 'acuteRisk':
      return state.acuteRisk.level !== null;
    case 'chronicRisk':
      return state.chronicRisk.level !== null;
    case 'chronicStratification':
      return true;
    case 'intervention': {
      const { consultedSupervisor, psychoeducationProvided, safetyPlanningCompleted } = state.intervention;
      if (!consultedSupervisor || !psychoeducationProvided || !safetyPlanningCompleted) return false;
      const isModerateOrHigh = state.acuteRisk.level === 'moderate' || state.acuteRisk.level === 'high';
      if (isModerateOrHigh && state.intervention.canMaintainSafety === undefined) return false;
      return true;
    }
    case 'safetyPlan':
      return state.safetyPlan.step1WarningSigns.some((s) => s.trim() !== '');
    case 'stabilizationPlan':
      return state.stabilizationPlan.supportPeople.trim() !== '';
    case 'foreseeableChanges':
      return (
        state.foreseeableChanges.change1Description.trim() !== '' ||
        state.foreseeableChanges.change2Description.trim() !== ''
      );
    case 'monitor':
      return state.monitor.referOut !== null;
    case 'summary':
      return true;
    default:
      return false;
  }
}

// ============================================================
// Step flow logic
// ============================================================
function getNextStep(state: FscAimState): WizardStep | null {
  const { currentStep, cssrs, acuteRisk, intervention } = state;

  switch (currentStep) {
    case 'cssrs': {
      const isNegative = isScreeningNegative(cssrs);
      return isNegative ? 'negativeResult' : 'riskFactors';
    }
    case 'negativeResult':
      return 'summary';
    case 'riskFactors':
      return 'acuteRisk';
    case 'acuteRisk':
      return 'chronicRisk';
    case 'chronicRisk':
      return 'chronicStratification';
    case 'chronicStratification':
      return 'intervention';
    case 'intervention':
      return 'safetyPlan';
    case 'safetyPlan': {
      const isModerateOrHigh = acuteRisk.level === 'moderate' || acuteRisk.level === 'high';
      const canMaintain = intervention.canMaintainSafety === true;
      if (isModerateOrHigh && canMaintain) return 'stabilizationPlan';
      return 'monitor';
    }
    case 'stabilizationPlan':
      return 'foreseeableChanges';
    case 'foreseeableChanges':
      return 'monitor';
    case 'monitor':
      return 'summary';
    case 'summary':
      return null;
    default:
      return null;
  }
}

function isScreeningNegative(cssrs: CssrsAnswers): boolean {
  return (
    cssrs.q1_wishToDie === false &&
    cssrs.q2_activeIdeation === false &&
    cssrs.q6_suicidalBehavior === false
  );
}

// Build the steps that will actually be visited for progress tracking
function buildExpectedSteps(state: FscAimState): WizardStep[] {
  const steps: WizardStep[] = ['cssrs'];
  let current: WizardStep = 'cssrs';

  // Use a simulation-safe approach: walk from cssrs using known state
  const tempState = { ...state, currentStep: current };
  for (let i = 0; i < 20; i++) {
    const next = getNextStep({ ...tempState, currentStep: current });
    if (!next) break;
    steps.push(next);
    current = next;
  }
  return steps;
}

// ============================================================
// Main Component
// ============================================================
export default function FscAimAssessment() {
  const navigate = useNavigate();
  const [state, dispatch] = useReducer(reducer, initialState);

  const allSteps = useMemo(() => buildExpectedSteps(state), [state]);

  const handleNext = useCallback(() => {
    const next = getNextStep(state);
    if (next) {
      dispatch({ type: 'NAVIGATE_TO', step: next });
    }
  }, [state]);

  const handleBack = useCallback(() => {
    dispatch({ type: 'GO_BACK' });
  }, []);

  const canGoNext = isStepValid(state);
  const canGoBack = state.stepHistory.length > 1;

  const renderStep = () => {
    switch (state.currentStep) {
      case 'cssrs':
        return <StepCssrsScreening answers={state.cssrs} dispatch={dispatch} />;
      case 'negativeResult':
        return <StepNegativeResult />;
      case 'riskFactors':
        return <StepRiskFactors data={state.riskFactors} dispatch={dispatch} />;
      case 'acuteRisk':
        return <StepAcuteRisk selectedLevel={state.acuteRisk.level} dispatch={dispatch} />;
      case 'chronicRisk':
        return <StepChronicRisk selectedLevel={state.chronicRisk.level} dispatch={dispatch} />;
      case 'chronicStratification':
        return <StepChronicStratification chronicRiskLevel={state.chronicRisk.level!} />;
      case 'intervention':
        return (
          <StepIntervention
            data={state.intervention}
            acuteRiskLevel={state.acuteRisk.level!}
            dispatch={dispatch}
          />
        );
      case 'safetyPlan':
        return <StepSafetyPlan data={state.safetyPlan} dispatch={dispatch} />;
      case 'stabilizationPlan':
        return <StepStabilizationPlan data={state.stabilizationPlan} dispatch={dispatch} />;
      case 'foreseeableChanges':
        return <StepForeseeableChanges data={state.foreseeableChanges} dispatch={dispatch} />;
      case 'monitor':
        return (
          <StepMonitor
            data={state.monitor}
            acuteRiskLevel={state.acuteRisk.level || 'low'}
            dispatch={dispatch}
          />
        );
      case 'summary':
        return <StepSummary state={state} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navigation - same pattern as FormsDirectory */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-slate-200 print:hidden">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-blue-500 flex items-center justify-center">
                <Shield className="h-4 w-4 text-white" />
              </div>
              <span className="text-lg font-bold text-slate-900">ScreeningAssist</span>
            </Link>
            <div className="flex items-center gap-3">
              <Button variant="outline" onClick={() => navigate('/forms')}>
                Back to Forms
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Header */}
      <div className="bg-white border-b border-slate-200 print:hidden">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
            <Link to="/" className="hover:text-blue-600">Home</Link>
            <ChevronRight className="h-4 w-4" />
            <Link to="/forms" className="hover:text-blue-600">Forms</Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-slate-900">FSC-AIM Assessment</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">
            FSC-AIM Suicide Screening & Intervention
          </h1>
          <p className="text-sm text-slate-600">
            Guided assessment following the FSC-AIM framework: Screening, Intervention, and Monitoring.
          </p>
        </div>
      </div>

      {/* Wizard content */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        <WizardShell
          currentStep={state.currentStep}
          allSteps={allSteps}
          canGoBack={canGoBack}
          canGoNext={canGoNext}
          onBack={handleBack}
          onNext={handleNext}
          nextLabel={state.currentStep === 'monitor' ? 'View Summary' : undefined}
        >
          {renderStep()}
        </WizardShell>
      </div>
    </div>
  );
}
