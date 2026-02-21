// FSC-AIM Static Data - All appendix content digitalized

// ============================================================
// Appendix 1: C-SSRS Questions
// ============================================================
export interface CssrsQuestion {
  key: string;
  label: string;
  text: string;
  description?: string;
  alwaysAsk: boolean;
}

export const cssrsQuestions: CssrsQuestion[] = [
  {
    key: 'q1_wishToDie',
    label: 'Q1 – Wish to die',
    text: 'Have you ever wished you were dead or wished you could go to sleep and not wake up?',
    description: 'Assesses passive suicidal ideation.',
    alwaysAsk: true,
  },
  {
    key: 'q2_activeIdeation',
    label: 'Q2 – Active suicidal ideation',
    text: 'Have you actually had any thoughts of killing yourself?',
    description: 'Assesses active suicidal ideation.',
    alwaysAsk: true,
  },
  {
    key: 'q3_ideationWithMethod',
    label: 'Q3 – Suicidal ideation with method',
    text: 'Have you been thinking about how you might do this?',
    description: 'Only ask if Yes to Q1 or Q2.',
    alwaysAsk: false,
  },
  {
    key: 'q4_ideationWithIntent',
    label: 'Q4 – Suicidal ideation with intent',
    text: 'Have you had these thoughts and had some intention of acting on them?',
    description: 'Only ask if Yes to Q1 or Q2.',
    alwaysAsk: false,
  },
  {
    key: 'q5_ideationWithPlan',
    label: 'Q5 – Suicidal ideation with intent and plan',
    text: 'Have you started to work or worked out the details of how to kill yourself? Do you intend to carry out this plan?',
    description: 'Only ask if Yes to Q1 or Q2.',
    alwaysAsk: false,
  },
  {
    key: 'q6_suicidalBehavior',
    label: 'Q6 – Suicidal behavior',
    text: 'Have you done anything, started to do anything, or prepared to do anything to end your life?',
    description: 'Always ask. Assesses suicidal behavior.',
    alwaysAsk: true,
  },
];

export const cssrsScriptGuide =
  "Often, when things don't go the way we want them to, it's natural to feel helpless and wish to end everything so that we can be freed from our problems. Have you ever wished that you were dead or wished that you could go to sleep and not wake up? …";

// ============================================================
// Appendix 2: Script Guide for Negative Screening
// ============================================================
export const negativeScreeningScript = {
  title: 'Script Guide for Negative Suicide Risk Screening',
  sections: [
    {
      heading: 'Elicit coping skills',
      text: "Thank you for sharing with me about this. I understand that it may be difficult to talk about suicide. Sometimes when we're going through stressful situations, it's helpful to have some coping strategies in our toolbox. What do you usually do when you feel down?",
    },
    {
      heading: 'Elicit protective factors',
      text: "It may help to contact a helpline or speak to a person around you if you're struggling. Is there anything or anyone whom you can turn to for support?",
    },
    {
      heading: 'Share community resources',
      text: 'There are people who will be able to guide you and offer support through this tough time. Are you aware of the Samaritans of Singapore (SOS)? … Hotline 1767…',
    },
    {
      heading: 'Continue intake assessment / case management',
      text: 'There are some other questions that I wish to go through with you to fully understand your situation. May I proceed?',
    },
  ],
};

// ============================================================
// Appendix 3: Risk & Protective Factors
// ============================================================
export const riskFactorItems = {
  distalNonModifiable: [
    'Adolescents/young adults',
    'Males (4:1 male:female)',
    'Gender and/or Sexual Minority (LGBTQ+)',
    'History of child abuse',
    'Previous suicide attempts',
    'Family history of suicide',
  ],
  distalModifiable: [
    'Psychiatric diagnosis',
  ],
  proximal: [
    'Current psychiatric symptoms: aggressive or impulsive behaviors and negative mood states',
    'Bullying, victimization, or trauma',
    'Interpersonal, job, or financial loss',
    'Substance misuse',
    'Negative life circumstances',
    'Recent medical diagnosis',
    'Access to means',
  ],
  warningSigns: [
    'Spike in suicidal thoughts',
    'Planning for a suicide attempt',
    'Preparatory behaviors',
    'Communicating the possibility of not being around',
    'Giving away prized possessions/pets',
    'Increased isolation',
    'Sleep disturbance',
    'Agitation',
    'Hopelessness',
    'Substance use',
  ],
  reasonsForLiving: [
    'Responsibility to family',
    'Children & pets',
    'Looking forward to events in the future',
  ],
  deterrents: [
    'Fear of death',
    'Spiritual values',
    'Worries about severe injury',
    'Fear of consequences',
  ],
  weighing: [
    'Current presentation of suicidal ideation or recent suicidal behavior',
    'Access to lethal means',
    'Current mood state—agitation, mania, psychosis, aggression, mixed mood state',
    'Recent high-risk precipitants or changes in status',
  ],
};

// ============================================================
// Appendix 4: Acute Risk Determination
// ============================================================
export const acuteRiskCriteria = {
  high: {
    label: 'High Risk',
    items: [
      'Suicidal ideation with intent and plan, especially if the plan is imminent or lethal',
      'Has access or could easily obtain access to lethal means',
      'Recent suicidal behavior (attempt, interrupted/aborted attempt, preparatory behavior)',
      'Persistent ideation that feels uncontrollable, strong, or intensely fluctuating intent or suicide rehearsal',
      'History of prior attempt with lethal method or impulsive attempt with little planning, especially if the circumstances around the prior attempt resemble current or anticipated triggers',
      'Few or no protective factors—particularly a sense of being a burden on others or extreme isolation with little support',
      'Many acute/proximal risk factors and warning signs outweigh protective factors',
      'Psychiatric disorders with severe symptoms',
      'Recent or anticipated acute precipitating event (such as trauma or loss)',
      'Distressing change in situation or treatment',
    ],
  },
  moderate: {
    label: 'Moderate Risk',
    items: [
      'Suicidal ideation with plan but no intent',
      'No recent suicidal behavior',
      'No immediate access to means, but may be able to obtain them',
      'Multiple risk factors, but more distal/chronic than proximal/acute (suicide attempt in distant past, psychiatric diagnoses, trauma history)',
      'Few or weak protective factors',
      'More intact problem solving or coping skills',
      'Can anticipate a possible precipitant soon but not imminent',
      'Has social supports that may be able to assist in maintaining safety',
    ],
  },
  low: {
    label: 'Low Risk',
    items: [
      'May have thoughts of death or even active suicidal thoughts but with no plan or intent',
      'No recent history of suicidal behavior',
      'None or minimal acute/proximal risk factors or warning signs',
      'Good social supports',
      'Risk factors are modifiable or mostly distal/chronic',
      'Strong protective factors, including reason for living',
    ],
  },
};

// ============================================================
// Appendix 5: Chronic Risk Determination
// ============================================================
export const chronicRiskCriteria = {
  high: {
    label: 'High Risk',
    items: [
      'Chronic suicidal ideation',
      'History of prior suicide attempt(s)',
      'Chronic major mental illness and/or personality disorder',
      'History of substance use disorders',
      'Chronic medical condition',
      'Chronic pain',
      'Limited coping skills',
      'Unstable or turbulent psychosocial status (e.g. unstable housing, erratic relationships, marginal employment)',
      'Limited ability to identify reasons for living',
    ],
  },
  moderate: {
    label: 'Moderate Risk',
    items: [
      'Some psychiatric condition(s)',
      'Some substance use',
      'Some medical and pain disorders',
      'Some level of psychosocial stability',
      'Has some coping skills',
      'Has some protective factors',
      'Has reasons for living',
    ],
  },
  low: {
    label: 'Low Risk',
    items: [
      'Little/No mental health diagnosis',
      'Little/No substance use',
      'Isolated/No history of self-directed violence',
      'No chronic suicide ideation',
      'Adequate psychosocial functioning',
      'Stressors have historically been endured absent suicidal ideation',
      'Abundant strengths/resources',
      'Isolated/No risky behaviours',
      'No tendency of being impulsive',
    ],
  },
};

// ============================================================
// Appendix 6: Chronic Risk Stratification
// ============================================================
export const chronicStratification = {
  high: {
    label: 'High Chronic Risk',
    features: [
      'Chronic suicidal ideation',
      'Chronic major mental illness and/or personality disorder',
      'History of prior suicide attempt(s)',
      'History of substance use disorders',
      'Chronic pain',
      'Chronic medical condition',
      'Limited coping skills',
      'Unstable or turbulent psychosocial status (e.g. unstable housing, erratic relationships, marginal employment)',
      'Limited ability to identify reasons for living',
    ],
    description:
      'These individuals are considered to be at chronic risk for becoming acutely suicidal, often in the context of unpredictable situational contingencies (e.g. job loss, loss of relationships, relapse on drugs).',
    actions: [
      'Routine mental health follow-up',
      'A well-articulated safety plan, including lethal means safety (e.g. no access to guns, limited medical supply)',
      'Routine suicide risk screening',
      'Coping skills building',
      'Management of co-occurring conditions',
    ],
  },
  moderate: {
    label: 'Intermediate Chronic Risk',
    features: [
      'May feature similar chronicity as those at high chronic risk with respect to psychiatric, substance use, medical and pain disorders',
      'Protective factors, coping skills, reasons for living, and relative psychosocial stability suggest enhanced ability to endure future crisis without engaging in self-directed violence',
    ],
    description: '',
    actions: [
      'Routine mental health care to optimize psychiatric conditions and maintain/enhance coping skills and protective factors',
      'A well-articulated safety plan, including lethal means safety (e.g. safe storage of lethal means, medication disposal, blister packaging)',
      'Management of co-occurring conditions',
    ],
  },
  low: {
    label: 'Low Chronic Risk',
    features: [
      'May range from persons with no or little in the way of mental health or substance use problems, to persons with significant mental illness that is associated with relatively abundant strengths/resources',
      'Stressors historically have typically been endured absent suicidal ideation',
      'Generally missing: history of self-directed violence, chronic suicidal ideation, tendency towards being highly impulsive, risky behaviors, marginal psychosocial functioning',
    ],
    description: '',
    actions: [
      'Appropriate for mental health care on an as-needed basis; some may be managed in primary care setting',
      'Others may require mental health follow-up to continue successful treatments',
    ],
  },
};

// ============================================================
// Appendix 7: Psychoeducation for Families
// ============================================================
export const psychoeducationContent = {
  title: 'Suicide Prevention: Risk Factors and Warning Signs (Appendix 7)',
  intro:
    'If you think a loved one is suicidal, you may be feeling scared and helpless. But because you are a family member or caregiver, you are often able to tell when a loved one is in crisis, because you know that person best. This guide will help you recognize when someone is at risk of suicide and know the actions you can take to help.',
  riskFactors: [
    'Current or past depression or other mental health condition',
    'Substance use disorders',
    'Prior suicide attempt',
    'Recent transition of care (e.g. discharge from inpatient facility, change in medication)',
    'Exposure to a traumatic event',
    'Social isolation',
    'Loss of a relationship',
    'Legal or disciplinary issues',
    'Financial problems',
    'History of moderate to severe traumatic brain injury',
    'Access to lethal means',
    'Risk of unstable housing',
    'Serious/life threatening illness, including chronic severe pain',
  ],
  warningSigns: [
    'Seeking access to lethal means such as medications and sharp objects',
    'Saying final goodbyes to friends and family',
    'Putting personal affairs in order (e.g. giving away possessions or making a will)',
    'Hopelessness',
    'Agitation',
    'Shame',
    'Insomnia',
  ],
  emergencyResources: [
    { name: 'SOS 24/7 Hotline', contact: '1767' },
    { name: 'SOS 24/7 CareText (WhatsApp)', contact: '91511767' },
    { name: 'SOS CareMail', contact: 'pat@sos.org.sg' },
    { name: 'IMH 24/7 Helpline', contact: '6389 2222' },
    { name: 'Emergency', contact: '995' },
  ],
};

// ============================================================
// Appendix 9: Engaging Families Guide
// ============================================================
export const engagingFamiliesContent = {
  title: 'A Guide for Clinicians: Engaging Families and Supportive Others (Appendix 9)',
  intro:
    "When appropriate, family members and other social supports from within a suicidal individual's natural environment can be engaged in the patient's treatment plan, enhancing patient safety by providing support to both the individual and treatment provider.",
  commonConcerns: [
    'Some suicidal individuals are unable to identify people who can support their recovery. Or patients may be experiencing family conflict. Clinicians may fear making the patient\'s situation worse by involving the family.',
    'Patients are sometimes reluctant to give consent to involve loved ones, fearing that personal information may be revealed or they will become a burden to others.',
    'Some families are reluctant to attend sessions or can be defensive when they do attend.',
    'Clinicians may not feel sure about how to balance their focus on the patient\'s safety with the needs and feelings of the patient\'s social support network.',
    'Some families want to help but do not feel equipped to deal with the situation.',
  ],
  guidelines: [
    {
      heading: '1. Engage patient and obtain consent',
      text: 'Help the patient identify people in their lives that may be willing to provide them with a safety net when they are suicidal by weighing the pros and cons of involving that individual in the treatment plan. Consider the possibility of limited consent – sharing some but not all information with supportive others. REMEMBER: In times of imminent risk or life-threatening behavior, it is appropriate to override consent to ensure the patient\'s safety.',
    },
    {
      heading: '2. Address family concerns',
      text: "Family members may feel scared, blamed, or even traumatized by their loved one's suicidal thoughts or behaviors. It is important to approach family members without judgment. Understand that you may be seeing family members at their worst, and they may find it hard to focus and take in information.",
    },
    {
      heading: '3. Provide psychoeducation',
      text: 'Inform social supports about the fluctuating nature of suicide risk: how it comes and goes rather than staying constant and stable. Educate regarding the warning signs for increased suicidal risk. The FACTS acronym helps — Certain Feelings, Actions, Changes, Talking, and Situations indicate increased risk. Debunk myths about suicide.',
    },
    {
      heading: '4. Assess willingness and capacity of loved ones',
      text: 'Some loved ones may be too distraught to make plans for next steps. Explore whether it makes sense for the family to be involved, if they can help, or whether involving them would make the situation more difficult for both parties.',
    },
    {
      heading: '5. Families can help in a variety of ways',
      text: "Consider involvement in treatment: monitoring warning signs, checking in with the patient, reaching out at times of increased risk to the therapist and/or being listed as a contact on the patient's safety plan, and being involved with a plan for reducing lethal means.",
    },
    {
      heading: '6. Help the family reach a shared decision',
      text: 'Use the shared decision-making model to present and explore options for involvement and the pros/cons of each option. The goal is to empower patients and families.',
    },
  ],
};

// ============================================================
// Appendix 12: Structured Follow-Up & Monitoring
// ============================================================
export const structuredFollowUpContent = {
  title: 'A Guide for Clinicians: Structured Follow-Up and Monitoring (Appendix 12)',
  intro:
    'Structured follow-up and monitoring (SFUM) is a best practice intervention used by clinicians to proactively follow and monitor individuals at high risk for suicide. The intervention consists of four steps that guide clinicians regarding how and when to contact and continuously assess individuals who have recently been discharged from a hospital stay or Emergency Department visit due to suicide risk.',
  steps: [
    {
      heading: 'Step 1: Mood check and risk assessment',
      text: 'Get a general idea of how the individual is feeling (specifically with regard to suicidal ideation, depression, anxiety, agitation, substance use, and functioning). You can use the C-SSRS screen to directly assess suicidal ideation, intent, and behavior. If an individual is showing signs of imminent risk, the SFUM format should be halted — shift into crisis intervention and stay on the phone to help de-escalate.',
    },
    {
      heading: 'Step 2: Review and revise the safety plan',
      text: "Review the patient's safety plan together and make sure that it is both useful and being used. Assess and address what is and is not useful about the safety plan, then replace unhelpful items with more beneficial steps. Ensure that both the clinician and the patient have access to the new and revised copy.",
    },
    {
      heading: 'Step 3: Treatment engagement and motivation',
      text: 'Check that your patient is aware of current options for treatment, review plans made for treatment in the past, and remind patients of upcoming treatment sessions. When patients reject treatment, help them to reconsider and try to identify and problem-solve any barriers or obstacles to treatment.',
    },
    {
      heading: 'Step 4: Obtain consent for additional follow-up',
      text: 'Assess whether further calls are warranted. Ensure that you obtain consent and willingness for additional follow-up contacts.',
    },
  ],
  nature: [
    'You must obtain permission prior to reaching out to a client.',
    'SFUM phone calls should be brief — the average follow-up phone call lasts 15 minutes.',
    'SFUM is usually done by telephone but can also be conducted via email, text, or home visits if your organization allows.',
    'Be persistent even if the individual is hard to reach; most high-risk individuals appreciate the effort you have made to check on them.',
    'Keep records of all contacts and follow-ups you make with a high-risk individual and develop a notification system for your next contact.',
    'All calls should be goal-directed and maintain focus on the agenda, not open-ended.',
    'The tone of the call should be kind, professional, respectful, and friendly — mirror and summarize statements said by the client without judgment.',
  ],
};

// ============================================================
// Appendix 13: Post-Discharge Patient Handout
// ============================================================
export const postDischargeContent = {
  title: 'Sample Post-Discharge Phone Follow-Up Program Patient Handout (Appendix 13)',
  intro:
    'In recognition that people often struggle in the days after they leave the hospital, we want to provide you with phone follow-up services. Just as a person with an infection would be prescribed an antibiotic medication, a follow-up phone call is provided to anyone who develops a safety plan in the hospital.',
  whyImportant:
    'When an individual is discharged from an ED visit or inpatient stay, there is a break in continuity of care during an increased risk period for patients who have recently experienced a suicide crisis. During the period between discharge and beginning outpatient care, we want these calls to be a safety net in order to provide support for maintained safety and engagement in outpatient care.',
  whatToExpect: [
    'A staff person will call you within a day or two after you leave the hospital. We will ask how you\'re doing and will review with you the Safety Plan that you created when you were in the ED or Inpatient unit.',
    'We will also ask about the date of your first outpatient appointment. This appointment is so important because we want to provide you with support after being discharged from the hospital.',
    'We will offer a second call to be scheduled after your first appointment to ensure that it was a good fit for you. If not, we will navigate any barriers that you encountered and make another referral if needed.',
    'These calls will be brief (10-15 minutes) and are designed to provide you with support during this time of transition. We want to encourage you to continue engaging in ongoing care.',
  ],
};

// ============================================================
// Step metadata
// ============================================================
export const stepMeta: Record<
  string,
  { title: string; section: number; sectionLabel: string }
> = {
  cssrs: { title: 'C-SSRS Screening', section: 1, sectionLabel: 'Screening & Assessment' },
  negativeResult: { title: 'Negative Screening Result', section: 1, sectionLabel: 'Screening & Assessment' },
  riskFactors: { title: 'Risk & Protective Factors', section: 1, sectionLabel: 'Screening & Assessment' },
  acuteRisk: { title: 'Acute Risk Determination', section: 1, sectionLabel: 'Screening & Assessment' },
  chronicRisk: { title: 'Chronic Risk Determination', section: 1, sectionLabel: 'Screening & Assessment' },
  chronicStratification: { title: 'Chronic Risk Stratification', section: 1, sectionLabel: 'Screening & Assessment' },
  intervention: { title: 'Intervention Planning', section: 2, sectionLabel: 'Intervention' },
  safetyPlan: { title: 'Safety Plan', section: 2, sectionLabel: 'Intervention' },
  stabilizationPlan: { title: 'Stabilization Plan', section: 2, sectionLabel: 'Intervention' },
  foreseeableChanges: { title: 'Foreseeable Changes', section: 2, sectionLabel: 'Intervention' },
  monitor: { title: 'Monitoring & Follow-Up', section: 3, sectionLabel: 'Monitor' },
  summary: { title: 'Summary', section: 3, sectionLabel: 'Monitor' },
};

// Contact frequency guidance based on risk level
export const contactFrequencyGuidance = {
  low: 'Minimum one face-to-face session every month. Monitoring and screening at ACP review or as per caseworker\'s judgement.',
  moderate: 'Clinical contact within 72 hours (face-to-face or phone). Weekly face-to-face when acute risk is moderate/high; can adjust to bi-weekly/monthly as risk subsides. Same-day follow-up if client missed session. Frequent supervision or consultation. Monitoring at every clinical contact.',
  high: 'Clinical contact within 72 hours (face-to-face or phone). Weekly face-to-face when acute risk is moderate/high; can adjust to bi-weekly/monthly as risk subsides. Same-day follow-up if client missed session. Frequent supervision or consultation. Monitoring at every clinical contact.',
};
