-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Cases table
CREATE TABLE cases (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  case_worker_id UUID REFERENCES auth.users(id),
  case_number TEXT UNIQUE NOT NULL,
  child_age INTEGER,
  child_gender TEXT,
  concern_type TEXT NOT NULL,
  initial_description TEXT,
  severity_level TEXT CHECK (severity_level IN ('low', 'medium', 'high', 'critical')),
  status TEXT CHECK (status IN ('screening', 'reporting', 'completed', 'closed')) DEFAULT 'screening',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Screening responses (linear protocol)
CREATE TABLE screening_responses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  case_id UUID REFERENCES cases(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL,
  question_text TEXT NOT NULL,
  question_order INTEGER NOT NULL,
  response JSONB NOT NULL,
  risk_score INTEGER DEFAULT 0,
  ai_suggestion TEXT,
  case_worker_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Decision tree nodes (for reporting workflow)
CREATE TABLE decision_tree_nodes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  node_id TEXT UNIQUE NOT NULL,
  node_type TEXT CHECK (node_type IN ('question', 'action', 'end')) NOT NULL,
  content JSONB NOT NULL,
  parent_node_id TEXT,
  conditions JSONB,
  version INTEGER DEFAULT 1,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Reporting actions
CREATE TABLE reporting_actions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  case_id UUID REFERENCES cases(id) ON DELETE CASCADE,
  decision_path JSONB NOT NULL,
  agency_name TEXT NOT NULL,
  report_date TIMESTAMPTZ DEFAULT NOW(),
  report_reference TEXT,
  report_details JSONB,
  follow_up_required BOOLEAN DEFAULT false,
  follow_up_date DATE,
  status TEXT CHECK (status IN ('pending', 'submitted', 'acknowledged', 'closed')) DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Admin-editable screening rules
CREATE TABLE screening_rules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  rule_type TEXT CHECK (rule_type IN ('screening_question', 'risk_threshold', 'mandatory_trigger', 'decision_node')) NOT NULL,
  rule_data JSONB NOT NULL,
  version INTEGER DEFAULT 1,
  is_active BOOLEAN DEFAULT true,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Document metadata
CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  document_type TEXT CHECK (document_type IN ('screening_guide', 'reporting_guide', 'protocol', 'reference')) NOT NULL,
  title TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size INTEGER,
  version TEXT,
  is_active BOOLEAN DEFAULT true,
  uploaded_by UUID REFERENCES auth.users(id),
  uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

-- Audit logs
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id),
  case_id UUID REFERENCES cases(id),
  action_type TEXT NOT NULL,
  details JSONB,
  ip_address INET,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Decision tree traversal history
CREATE TABLE decision_tree_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  case_id UUID REFERENCES cases(id) ON DELETE CASCADE,
  node_id TEXT NOT NULL,
  response JSONB,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_cases_case_worker ON cases(case_worker_id);
CREATE INDEX idx_cases_status ON cases(status);
CREATE INDEX idx_cases_created ON cases(created_at DESC);
CREATE INDEX idx_screening_responses_case ON screening_responses(case_id);
CREATE INDEX idx_reporting_actions_case ON reporting_actions(case_id);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_case ON audit_logs(case_id);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at DESC);

-- Enable Row Level Security
ALTER TABLE cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE screening_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE reporting_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE screening_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for cases
CREATE POLICY "Case workers can view their own cases"
  ON cases FOR SELECT
  USING (auth.uid() = case_worker_id);

CREATE POLICY "Case workers can create cases"
  ON cases FOR INSERT
  WITH CHECK (auth.uid() = case_worker_id);

CREATE POLICY "Case workers can update their own cases"
  ON cases FOR UPDATE
  USING (auth.uid() = case_worker_id);

-- RLS Policies for screening responses
CREATE POLICY "Case workers can view responses for their cases"
  ON screening_responses FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM cases
      WHERE cases.id = screening_responses.case_id
      AND cases.case_worker_id = auth.uid()
    )
  );

CREATE POLICY "Case workers can insert responses for their cases"
  ON screening_responses FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM cases
      WHERE cases.id = screening_responses.case_id
      AND cases.case_worker_id = auth.uid()
    )
  );

-- RLS Policies for reporting actions
CREATE POLICY "Case workers can view reporting actions for their cases"
  ON reporting_actions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM cases
      WHERE cases.id = reporting_actions.case_id
      AND cases.case_worker_id = auth.uid()
    )
  );

CREATE POLICY "Case workers can create reporting actions for their cases"
  ON reporting_actions FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM cases
      WHERE cases.id = reporting_actions.case_id
      AND cases.case_worker_id = auth.uid()
    )
  );

-- RLS Policies for screening rules (read-only for case workers, admin can edit)
CREATE POLICY "All authenticated users can view active rules"
  ON screening_rules FOR SELECT
  USING (is_active = true);

-- RLS Policies for documents (all authenticated users can view)
CREATE POLICY "All authenticated users can view active documents"
  ON documents FOR SELECT
  USING (is_active = true);

-- RLS Policies for audit logs (users can view their own logs)
CREATE POLICY "Users can view their own audit logs"
  ON audit_logs FOR SELECT
  USING (auth.uid() = user_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_cases_updated_at
  BEFORE UPDATE ON cases
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_decision_tree_nodes_updated_at
  BEFORE UPDATE ON decision_tree_nodes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_screening_rules_updated_at
  BEFORE UPDATE ON screening_rules
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
