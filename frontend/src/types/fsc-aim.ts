// FSC-AIM Suicide Screening & Intervention Framework Types

export type RiskLevel = 'high' | 'moderate' | 'low';

// C-SSRS Screening (Appendix 1)
export interface CssrsAnswers {
  q1_wishToDie?: boolean;
  q2_activeIdeation?: boolean;
  q3_ideationWithMethod?: boolean;
  q4_ideationWithIntent?: boolean;
  q5_ideationWithPlan?: boolean;
  q6_suicidalBehavior?: boolean;
}

// Risk & Protective Factors (Appendix 3)
export interface RiskFactorsData {
  distalNonModifiable: string[];
  distalModifiable: string[];
  proximal: string[];
  warningSigns: string[];
  reasonsForLiving: string[];
  deterrents: string[];
  copingSkills: string;
  weighing: string[];
}

// Acute Risk Determination (Appendix 4)
export interface AcuteRiskDetermination {
  level: RiskLevel | null;
}

// Chronic Risk Determination (Appendix 5)
export interface ChronicRiskDetermination {
  level: RiskLevel | null;
}

// Safety Plan (Appendix 8) - Stanley-Brown 6-step
export interface SafetyPlanData {
  step1WarningSigns: string[];
  step2CopingStrategies: string[];
  step3PeopleAndPlaces: {
    name: string;
    contact: string;
  }[];
  step4FamilyFriends: {
    name: string;
    contact: string;
  }[];
  step5Professionals: {
    name: string;
    phone: string;
    emergencyContact: string;
  }[];
  step6EnvironmentSafety: string[];
}

// Stabilization Plan (Appendix 10)
export interface StabilizationPlanData {
  firearmsSafety: string[];
  firearmsPlan: string;
  medicationSafety: string[];
  otherMeansSafety: string;
  reasonsForLivingReminders: string;
  copingStrategies: string;
  supportiveWords: string;
  supportPeople: string;
  riskPeople: string;
  lifeAffirmingActivities: string;
}

// Foreseeable Changes (Appendix 11)
export interface ForeseeableChangeData {
  change1Description: string;
  change1Plan: string;
  change2Description: string;
  change2Plan: string;
}

// Intervention (Section 2)
export interface InterventionData {
  consultedSupervisor: boolean;
  psychoeducationProvided: boolean;
  safetyPlanningCompleted: boolean;
  canMaintainSafety?: boolean; // only for moderate/high
}

// Monitor (Section 3)
export interface MonitorData {
  referOut: boolean | null;
  referralDetails: string;
  clinicalContactFrequency: string;
  additionalNotes: string;
}

// Wizard step identifiers
export type WizardStep =
  | 'cssrs'
  | 'negativeResult'
  | 'riskFactors'
  | 'acuteRisk'
  | 'chronicRisk'
  | 'chronicStratification'
  | 'intervention'
  | 'safetyPlan'
  | 'stabilizationPlan'
  | 'foreseeableChanges'
  | 'monitor'
  | 'summary';

// Full form state
export interface FscAimState {
  currentStep: WizardStep;
  stepHistory: WizardStep[];
  cssrs: CssrsAnswers;
  screeningResult: 'positive' | 'negative' | null;
  riskFactors: RiskFactorsData;
  acuteRisk: AcuteRiskDetermination;
  chronicRisk: ChronicRiskDetermination;
  intervention: InterventionData;
  safetyPlan: SafetyPlanData;
  stabilizationPlan: StabilizationPlanData;
  foreseeableChanges: ForeseeableChangeData;
  monitor: MonitorData;
}

// Reducer actions
export type FscAimAction =
  | { type: 'SET_CSSRS_ANSWER'; key: keyof CssrsAnswers; value: boolean }
  | { type: 'TOGGLE_RISK_FACTOR'; category: keyof RiskFactorsData; item: string }
  | { type: 'SET_RISK_FACTOR_TEXT'; category: 'copingSkills'; value: string }
  | { type: 'SET_ACUTE_RISK'; level: RiskLevel }
  | { type: 'SET_CHRONIC_RISK'; level: RiskLevel }
  | { type: 'SET_INTERVENTION_FIELD'; key: keyof InterventionData; value: boolean }
  | { type: 'UPDATE_SAFETY_PLAN'; data: Partial<SafetyPlanData> }
  | { type: 'UPDATE_STABILIZATION_PLAN'; data: Partial<StabilizationPlanData> }
  | { type: 'UPDATE_FORESEEABLE_CHANGES'; data: Partial<ForeseeableChangeData> }
  | { type: 'UPDATE_MONITOR'; data: Partial<MonitorData> }
  | { type: 'NAVIGATE_TO'; step: WizardStep }
  | { type: 'GO_BACK' }
  | { type: 'RESET' };
