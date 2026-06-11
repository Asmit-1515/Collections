-- ============================================================
-- SBFC Digital Collections Platform
-- PostgreSQL Schema
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- ENUMS
-- ============================================================

-- ENUMS (moved role to a table)

CREATE TYPE user_status AS ENUM ('active', 'inactive', 'suspended');

CREATE TYPE case_status AS ENUM (
  'open',
  'in_progress',
  'resolved',
  'escalated',
  'closed',
  'legal'
);

CREATE TYPE dpd_bucket AS ENUM ('current', '1-30', '31-60', '61-90', '90+');

CREATE TYPE risk_category AS ENUM ('low', 'medium', 'high', 'critical');

CREATE TYPE strategy_status AS ENUM (
  'draft',
  'pending_approval',
  'approved',
  'rejected',
  'published'
);

CREATE TYPE communication_channel AS ENUM (
  'sms',
  'whatsapp',
  'email',
  'ai_call',
  'manual_call',
  'field_visit'
);

CREATE TYPE communication_status AS ENUM ('sent', 'delivered', 'read', 'failed', 'completed');

CREATE TYPE approval_type AS ENUM ('strategy', 'user', 'allocation');

CREATE TYPE approval_status AS ENUM ('pending', 'approved', 'rejected');

CREATE TYPE payment_mode AS ENUM ('upi', 'neft', 'rtgs', 'cash', 'cheque', 'gateway');
CREATE TYPE payment_status AS ENUM ('pending', 'success', 'failed', 'bounced');
CREATE TYPE ptp_status AS ENUM ('pending', 'kept', 'broken');

CREATE TYPE channel_provider AS ENUM (
  'Twilio',
  'MessageBird',
  'Meta Cloud API',
  'SendGrid',
  'Custom AI Voice',
  'Manual'
);

-- ============================================================
-- MASTER TABLES
-- ============================================================

-- States Master
CREATE TABLE states (
  id          SERIAL PRIMARY KEY,
  code        VARCHAR(10) UNIQUE NOT NULL,
  name        VARCHAR(100) NOT NULL,
  zone        VARCHAR(50),
  is_active   BOOLEAN DEFAULT TRUE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Products Master
CREATE TABLE products (
  id           SERIAL PRIMARY KEY,
  code         VARCHAR(20) UNIQUE NOT NULL,
  name         VARCHAR(100) NOT NULL,
  category     VARCHAR(50),
  interest_rate DECIMAL(5, 2),
  is_active    BOOLEAN DEFAULT TRUE,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- Buckets Master
CREATE TABLE buckets (
  id              SERIAL PRIMARY KEY,
  name            dpd_bucket UNIQUE NOT NULL,
  label           VARCHAR(50) NOT NULL,
  min_dpd         INT,
  max_dpd         INT,
  risk_level      risk_category,
  description     TEXT,
  is_active       BOOLEAN DEFAULT TRUE,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Agencies Master
CREATE TABLE agencies (
  id              SERIAL PRIMARY KEY,
  code            VARCHAR(20) UNIQUE NOT NULL,
  name            VARCHAR(150) NOT NULL,
  contact_person  VARCHAR(100),
  contact_phone   VARCHAR(20),
  contact_email   VARCHAR(150),
  zone            VARCHAR(50),
  state           VARCHAR(100),
  commission_pct  DECIMAL(5, 2) DEFAULT 0.00,
  is_active       BOOLEAN DEFAULT TRUE,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Communication Templates Master
CREATE TABLE communication_templates (
  id          SERIAL PRIMARY KEY,
  code        VARCHAR(30) UNIQUE NOT NULL,
  name        VARCHAR(150) NOT NULL,
  channel     communication_channel NOT NULL,
  content     TEXT NOT NULL,
  variables   JSONB DEFAULT '[]',   -- e.g. ["{customer_name}", "{amount}"]
  bucket      dpd_bucket,
  is_active   BOOLEAN DEFAULT TRUE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Allocation Rules Master
CREATE TABLE allocation_rules (
  id               SERIAL PRIMARY KEY,
  name             VARCHAR(150) NOT NULL,
  description      TEXT,
  rule_type        VARCHAR(50),   -- 'dpd_based', 'geo_based', 'load_balance'
  conditions       JSONB DEFAULT '{}',
  priority         INT DEFAULT 1,
  is_active        BOOLEAN DEFAULT TRUE,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ROLES
-- ============================================================

CREATE TABLE roles (
  code        VARCHAR(50) PRIMARY KEY,
  label       VARCHAR(100) NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- USERS
-- ============================================================

CREATE TABLE users (
  id            VARCHAR(20) PRIMARY KEY,
  login_id      VARCHAR(50) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  password_plain VARCHAR(255),
  name          VARCHAR(150) NOT NULL,
  email         VARCHAR(150) UNIQUE NOT NULL,
  phone         VARCHAR(20),
  role          VARCHAR(50) NOT NULL REFERENCES roles(code),
  status        user_status NOT NULL DEFAULT 'active',
  branch        VARCHAR(100),
  zone          VARCHAR(50),
  agency_id     INT REFERENCES agencies(id) ON DELETE SET NULL,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  last_login    TIMESTAMPTZ
);

CREATE TABLE auth_sessions (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     VARCHAR(20) REFERENCES users(id) ON DELETE CASCADE,
  expires_at  TIMESTAMPTZ NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE role_permissions (
  id          SERIAL PRIMARY KEY,
  role        VARCHAR(50) NOT NULL REFERENCES roles(code),
  screen_name VARCHAR(100) NOT NULL,
  is_allowed  BOOLEAN DEFAULT FALSE,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(role, screen_name)
);

-- ============================================================
-- COLLECTION CASES
-- ============================================================

CREATE TABLE collection_cases (
  id                  VARCHAR(20) PRIMARY KEY,
  pr_number           VARCHAR(30) UNIQUE NOT NULL,
  customer_id         VARCHAR(20) NOT NULL,
  customer_name       VARCHAR(150) NOT NULL,
  mobile              VARCHAR(20) NOT NULL,
  alternate_mobile    VARCHAR(20),
  email               VARCHAR(150),
  dpd                 INT NOT NULL DEFAULT 0,
  bucket              dpd_bucket NOT NULL,
  emi_amount          DECIMAL(15, 2) NOT NULL,
  outstanding_amount  DECIMAL(15, 2) NOT NULL,
  remaining_dues      DECIMAL(15, 2) NOT NULL,
  last_payment_date   DATE,
  disbursal_date      DATE,
  state               VARCHAR(100),
  city                VARCHAR(100),
  branch              VARCHAR(100),
  product_type        VARCHAR(100),
  loan_status         VARCHAR(50),
  risk_category       risk_category NOT NULL DEFAULT 'low',
  bounce_reason       VARCHAR(200),
  zone                VARCHAR(50),
  pincode             VARCHAR(10),
  assigned_to         VARCHAR(20) REFERENCES users(id) ON DELETE SET NULL,
  agency_id           INT REFERENCES agencies(id) ON DELETE SET NULL,
  status              case_status NOT NULL DEFAULT 'open',
  strategy_id         VARCHAR(20),
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_cases_bucket ON collection_cases(bucket);
CREATE INDEX idx_cases_status ON collection_cases(status);
CREATE INDEX idx_cases_assigned_to ON collection_cases(assigned_to);
CREATE INDEX idx_cases_risk ON collection_cases(risk_category);
CREATE INDEX idx_cases_state ON collection_cases(state);

-- ============================================================
-- STRATEGIES
-- ============================================================

CREATE TABLE strategies (
  id            VARCHAR(20) PRIMARY KEY,
  name          VARCHAR(200) NOT NULL,
  description   TEXT,
  bucket        dpd_bucket NOT NULL,
  risk_category risk_category NOT NULL,
  status        strategy_status NOT NULL DEFAULT 'draft',
  created_by    VARCHAR(20) REFERENCES users(id) ON DELETE SET NULL,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  approved_by   VARCHAR(20) REFERENCES users(id) ON DELETE SET NULL,
  approved_at   TIMESTAMPTZ
);

CREATE TABLE strategy_steps (
  id                  VARCHAR(20) PRIMARY KEY,
  strategy_id         VARCHAR(20) NOT NULL REFERENCES strategies(id) ON DELETE CASCADE,
  step_order          INT NOT NULL,
  channel             communication_channel NOT NULL,
  delay_days          INT NOT NULL DEFAULT 0,
  template_id         VARCHAR(20),
  retry_count         INT NOT NULL DEFAULT 1,
  escalate_on_failure BOOLEAN DEFAULT FALSE,
  created_at          TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- APPROVAL REQUESTS
-- ============================================================

CREATE TABLE approval_requests (
  id            VARCHAR(20) PRIMARY KEY,
  type          approval_type NOT NULL,
  entity_id     VARCHAR(20) NOT NULL,
  entity_name   VARCHAR(200) NOT NULL,
  requested_by  VARCHAR(20) REFERENCES users(id) ON DELETE SET NULL,
  requested_at  TIMESTAMPTZ DEFAULT NOW(),
  status        approval_status NOT NULL DEFAULT 'pending',
  approved_by   VARCHAR(20) REFERENCES users(id) ON DELETE SET NULL,
  approved_at   TIMESTAMPTZ,
  comments      TEXT
);

-- ============================================================
-- COMMUNICATION LOGS
-- ============================================================

CREATE TABLE communication_logs (
  id            VARCHAR(20) PRIMARY KEY,
  case_id       VARCHAR(20) REFERENCES collection_cases(id) ON DELETE CASCADE,
  channel       communication_channel NOT NULL,
  recipient     VARCHAR(150) NOT NULL,
  message_type  VARCHAR(100),
  message_body  TEXT,
  status        communication_status NOT NULL DEFAULT 'sent',
  provider      VARCHAR(100),
  sent_at       TIMESTAMPTZ DEFAULT NOW(),
  delivered_at  TIMESTAMPTZ,
  response      TEXT,
  cost          DECIMAL(8, 4) DEFAULT 0
);

CREATE INDEX idx_comm_logs_case ON communication_logs(case_id);
CREATE INDEX idx_comm_logs_channel ON communication_logs(channel);
CREATE INDEX idx_comm_logs_status ON communication_logs(status);
CREATE INDEX idx_comm_logs_sent_at ON communication_logs(sent_at);

-- ============================================================
-- CHANNEL CONFIGURATIONS
-- ============================================================

CREATE TABLE channel_configurations (
  id            SERIAL PRIMARY KEY,
  channel_id    VARCHAR(30) UNIQUE NOT NULL,  -- e.g. 'sms', 'whatsapp'
  name          VARCHAR(100) NOT NULL,
  provider      VARCHAR(100),
  api_key       TEXT,    -- encrypted in production
  api_secret    TEXT,    -- encrypted in production
  webhook_url   TEXT,
  from_number   VARCHAR(30),
  is_active     BOOLEAN DEFAULT TRUE,
  extra_config  JSONB DEFAULT '{}',
  last_synced_at TIMESTAMPTZ,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- DASHBOARD STATS (materialized for performance)
-- ============================================================

CREATE TABLE dashboard_stats_cache (
  id                   SERIAL PRIMARY KEY,
  stat_date            DATE UNIQUE NOT NULL DEFAULT CURRENT_DATE,
  total_overdue        BIGINT,
  total_cases          INT,
  recovery_rate        DECIMAL(5, 2),
  digital_recovery_rate DECIMAL(5, 2),
  pending_cases        INT,
  resolved_this_month  INT,
  bucket_wise          JSONB DEFAULT '{}',
  channel_performance  JSONB DEFAULT '{}',
  state_wise           JSONB DEFAULT '[]',
  monthly_trend        JSONB DEFAULT '[]',
  updated_at           TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- PAYMENT TRANSACTIONS
-- ============================================================

CREATE TABLE payment_transactions (
  id               VARCHAR(20) PRIMARY KEY,
  case_id          VARCHAR(20) REFERENCES collection_cases(id) ON DELETE CASCADE,
  transaction_ref  VARCHAR(100) UNIQUE,
  amount           DECIMAL(15, 2) NOT NULL,
  payment_mode     payment_mode NOT NULL,
  status           payment_status NOT NULL DEFAULT 'pending',
  payment_date     TIMESTAMPTZ DEFAULT NOW(),
  remarks          TEXT,
  recorded_by      VARCHAR(20) REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX idx_payments_case ON payment_transactions(case_id);
CREATE INDEX idx_payments_date ON payment_transactions(payment_date);

-- ============================================================
-- PROMISES TO PAY (PTP)
-- ============================================================

CREATE TABLE promises_to_pay (
  id               VARCHAR(20) PRIMARY KEY,
  case_id          VARCHAR(20) REFERENCES collection_cases(id) ON DELETE CASCADE,
  promised_amount  DECIMAL(15, 2) NOT NULL,
  promised_date    DATE NOT NULL,
  status           ptp_status NOT NULL DEFAULT 'pending',
  recorded_by      VARCHAR(20) REFERENCES users(id) ON DELETE SET NULL,
  recorded_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_ptp_case ON promises_to_pay(case_id);
CREATE INDEX idx_ptp_date ON promises_to_pay(promised_date);

-- ============================================================
-- AUTO-UPDATE TIMESTAMP TRIGGER
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_cases_updated_at
  BEFORE UPDATE ON collection_cases
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_channel_config_updated_at
  BEFORE UPDATE ON channel_configurations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
