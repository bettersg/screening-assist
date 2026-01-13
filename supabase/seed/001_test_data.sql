-- Insert test users (case workers)
-- Note: In production, these would be created through Supabase Auth
-- For local testing, we'll create placeholder user IDs

-- Insert screening rules (linear protocol questions)
INSERT INTO screening_rules (rule_type, rule_data, version, is_active) VALUES
('screening_question', '{
  "question_id": "q1",
  "order": 1,
  "text": "Are there visible injuries on the child?",
  "type": "yes_no",
  "risk_score_yes": 5,
  "risk_score_no": 0,
  "follow_up": {
    "if_yes": "Please describe the injuries (location, size, color, pattern)"
  }
}', 1, true),

('screening_question', '{
  "question_id": "q2",
  "order": 2,
  "text": "Does the explanation for injuries match the physical findings?",
  "type": "yes_no",
  "risk_score_yes": 0,
  "risk_score_no": 7,
  "context": "Consider child''s developmental stage and injury mechanism"
}', 1, true),

('screening_question', '{
  "question_id": "q3",
  "order": 3,
  "text": "Are there signs of neglect (poor hygiene, malnutrition, inadequate clothing)?",
  "type": "yes_no",
  "risk_score_yes": 6,
  "risk_score_no": 0
}', 1, true),

('screening_question', '{
  "question_id": "q4",
  "order": 4,
  "text": "Has the child disclosed abuse or expressed fear of caregiver?",
  "type": "yes_no",
  "risk_score_yes": 8,
  "risk_score_no": 0,
  "follow_up": {
    "if_yes": "Document the child''s exact words if possible"
  }
}', 1, true),

('screening_question', '{
  "question_id": "q5",
  "order": 5,
  "text": "Are there concerning behavioral indicators (withdrawal, aggression, fear)?",
  "type": "multiple_choice",
  "options": ["None", "Mild", "Moderate", "Severe"],
  "risk_scores": [0, 3, 5, 7]
}', 1, true),

('screening_question', '{
  "question_id": "q6",
  "order": 6,
  "text": "Is there a history of prior CPS involvement with this family?",
  "type": "yes_no",
  "risk_score_yes": 4,
  "risk_score_no": 0
}', 1, true),

('screening_question', '{
  "question_id": "q7",
  "order": 7,
  "text": "Are there immediate safety concerns requiring urgent intervention?",
  "type": "yes_no",
  "risk_score_yes": 10,
  "risk_score_no": 0,
  "mandatory_action": {
    "if_yes": "immediate_report"
  }
}', 1, true);

-- Insert risk thresholds
INSERT INTO screening_rules (rule_type, rule_data, version, is_active) VALUES
('risk_threshold', '{
  "low": {"min": 0, "max": 10, "action": "document_and_monitor"},
  "medium": {"min": 11, "max": 20, "action": "supervisor_consultation"},
  "high": {"min": 21, "max": 30, "action": "report_recommended"},
  "critical": {"min": 31, "max": 100, "action": "immediate_report_required"}
}', 1, true);

-- Insert mandatory reporting triggers
INSERT INTO screening_rules (rule_type, rule_data, version, is_active) VALUES
('mandatory_trigger', '{
  "triggers": [
    {
      "condition": "visible_injuries_unexplained",
      "description": "Visible injuries with no plausible explanation",
      "action": "mandatory_report"
    },
    {
      "condition": "child_disclosure",
      "description": "Child discloses abuse",
      "action": "mandatory_report"
    },
    {
      "condition": "immediate_danger",
      "description": "Child is in immediate danger",
      "action": "emergency_response"
    },
    {
      "condition": "severe_neglect",
      "description": "Severe neglect affecting child''s health/safety",
      "action": "mandatory_report"
    }
  ]
}', 1, true);

-- Insert decision tree nodes for reporting workflow
INSERT INTO decision_tree_nodes (node_id, node_type, content, parent_node_id, conditions, version, is_active) VALUES
('start', 'question', '{
  "text": "Based on screening results, what is the severity level?",
  "options": ["Low", "Medium", "High", "Critical"]
}', NULL, NULL, 1, true),

('low_severity', 'action', '{
  "text": "Document findings and continue monitoring",
  "actions": [
    "Document all observations in case file",
    "Schedule follow-up within 30 days",
    "Provide family with support resources"
  ],
  "next_steps": "Monitor situation and re-assess if concerns increase"
}', 'start', '{"parent_response": "Low"}', 1, true),

('medium_severity', 'question', '{
  "text": "Is there a pattern of concerning incidents or escalating risk?",
  "options": ["Yes", "No"]
}', 'start', '{"parent_response": "Medium"}', 1, true),

('medium_no_pattern', 'action', '{
  "text": "Consult with supervisor and provide family support",
  "actions": [
    "Schedule supervisor consultation within 24 hours",
    "Offer voluntary family support services",
    "Document all interactions",
    "Schedule follow-up within 14 days"
  ]
}', 'medium_severity', '{"parent_response": "No"}', 1, true),

('medium_yes_pattern', 'action', '{
  "text": "Report to CPS recommended",
  "actions": [
    "Prepare detailed report of all incidents",
    "Consult with supervisor before filing",
    "Submit report to CPS within 24 hours",
    "Document report reference number"
  ],
  "agency": "Child Protective Services"
}', 'medium_severity', '{"parent_response": "Yes"}', 1, true),

('high_severity', 'question', '{
  "text": "Are there mandatory reporting triggers present?",
  "options": ["Yes", "No"]
}', 'start', '{"parent_response": "High"}', 1, true),

('high_mandatory', 'action', '{
  "text": "Mandatory report to CPS required immediately",
  "actions": [
    "Contact CPS hotline immediately",
    "Provide all case details and documentation",
    "Follow up with written report within 24 hours",
    "Notify supervisor of report filed",
    "Document CPS case number and worker assigned"
  ],
  "agency": "Child Protective Services",
  "timeline": "Immediate"
}', 'high_severity', '{"parent_response": "Yes"}', 1, true),

('high_no_mandatory', 'action', '{
  "text": "Report to CPS strongly recommended",
  "actions": [
    "Consult with supervisor immediately",
    "Prepare comprehensive report",
    "Submit to CPS within 24 hours",
    "Consider law enforcement notification if appropriate"
  ],
  "agency": "Child Protective Services"
}', 'high_severity', '{"parent_response": "No"}', 1, true),

('critical_severity', 'action', '{
  "text": "Emergency response required - Contact CPS and Law Enforcement",
  "actions": [
    "Call 911 if child is in immediate danger",
    "Contact CPS emergency hotline immediately",
    "Do not leave child in unsafe situation",
    "Notify supervisor immediately",
    "Document all actions taken with timestamps",
    "Ensure child safety is prioritized"
  ],
  "agencies": ["Emergency Services (911)", "Child Protective Services", "Law Enforcement"],
  "timeline": "Immediate - within 1 hour"
}', 'start', '{"parent_response": "Critical"}', 1, true);

-- Insert sample documents metadata
INSERT INTO documents (document_type, title, file_path, version, is_active) VALUES
('screening_guide', 'Child Abuse Screening Protocol', '/docs/screening/child_abuse_screening_protocol.pdf', '2024.1', true),
('reporting_guide', 'Mandatory Reporting Guidelines', '/docs/reporting/mandatory_reporting_guide.pdf', '2024.1', true),
('protocol', 'Physical Abuse Indicators Reference', '/docs/screening/physical_abuse_indicators.pdf', '2024.1', true),
('protocol', 'Neglect Assessment Guidelines', '/docs/screening/neglect_assessment.pdf', '2024.1', true),
('reference', 'Cultural Considerations in Assessment', '/docs/screening/cultural_considerations.pdf', '2024.1', true);

-- Note: Actual test cases with user IDs will be inserted after authentication is set up
-- For now, we'll create a placeholder structure

COMMENT ON TABLE cases IS 'Stores case information for child abuse screening and reporting';
COMMENT ON TABLE screening_responses IS 'Linear screening protocol responses';
COMMENT ON TABLE decision_tree_nodes IS 'Branching decision tree for reporting workflow';
COMMENT ON TABLE screening_rules IS 'Admin-editable rules for screening and reporting protocols';
COMMENT ON TABLE documents IS 'Metadata for PDF protocol documents';
