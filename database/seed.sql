-- ============================================================
-- SBFC Digital Collections Platform
-- PostgreSQL Seed Data
-- ============================================================

-- ============================================================
-- STATES MASTER
-- ============================================================

INSERT INTO states (code, name, zone) VALUES
  ('MH', 'Maharashtra', 'West'),
  ('DL', 'Delhi', 'North'),
  ('KA', 'Karnataka', 'South'),
  ('GJ', 'Gujarat', 'West'),
  ('TN', 'Tamil Nadu', 'South'),
  ('TS', 'Telangana', 'South'),
  ('RJ', 'Rajasthan', 'North'),
  ('WB', 'West Bengal', 'East'),
  ('UP', 'Uttar Pradesh', 'North'),
  ('MP', 'Madhya Pradesh', 'Central'),
  ('PB', 'Punjab', 'North'),
  ('HR', 'Haryana', 'North'),
  ('AP', 'Andhra Pradesh', 'South'),
  ('OR', 'Odisha', 'East'),
  ('KL', 'Kerala', 'South');

-- ============================================================
-- PRODUCTS MASTER
-- ============================================================

INSERT INTO products (code, name, category, interest_rate) VALUES
  ('HL', 'Home Loan', 'Secured', 8.50),
  ('AL', 'Auto Loan', 'Secured', 9.75),
  ('PL', 'Personal Loan', 'Unsecured', 13.50),
  ('BL', 'Business Loan', 'Unsecured', 14.00),
  ('GL', 'Gold Loan', 'Secured', 11.00),
  ('EL', 'Education Loan', 'Secured', 8.00),
  ('LAP', 'Loan Against Property', 'Secured', 10.50),
  ('CL', 'Consumer Loan', 'Unsecured', 15.00);

-- ============================================================
-- BUCKETS MASTER
-- ============================================================

INSERT INTO buckets (name, label, min_dpd, max_dpd, risk_level, description) VALUES
  ('current', 'Current (0 DPD)', 0, 0, 'low', 'No overdue days - preventive collection'),
  ('1-30', '1-30 DPD', 1, 30, 'low', 'Early delinquency - soft collection'),
  ('31-60', '31-60 DPD', 31, 60, 'medium', 'Moderate delinquency - escalated follow-up'),
  ('61-90', '61-90 DPD', 61, 90, 'high', 'High delinquency - aggressive recovery'),
  ('90+', '90+ DPD', 91, 9999, 'critical', 'NPA risk - legal and agency action');

-- ============================================================
-- AGENCIES MASTER
-- ============================================================

INSERT INTO agencies (code, name, contact_person, contact_phone, contact_email, zone, commission_pct) VALUES
  ('ABC', 'ABC Recovery Agency', 'Vinod Shah', '+91 98000 11111', 'vinod@abcrecovery.com', 'West', 8.00),
  ('XYZ', 'XYZ Collections Ltd', 'Sunil Mohan', '+91 98000 22222', 'sunil@xyzcollect.com', 'North', 7.50),
  ('FPL', 'FastRecover Pvt Ltd', 'Asha Menon', '+91 98000 33333', 'asha@fastrecover.com', 'South', 9.00);

-- ============================================================
-- COMMUNICATION TEMPLATES MASTER
-- ============================================================

INSERT INTO communication_templates (code, name, channel, content, bucket) VALUES
  ('TPL001', 'SMS - Payment Reminder (1-30)', 'sms', 'Dear {customer_name}, your EMI of ₹{amount} is overdue by {dpd} days. Please pay immediately to avoid penalties. Call 1800-XXX-XXXX. SBFC', '1-30'),
  ('TPL002', 'WhatsApp - PTP Follow-up (1-30)', 'whatsapp', 'Hi {customer_name} 👋 Your loan EMI of ₹{amount} is pending. Would you like to set up a payment plan? Reply YES to proceed. - SBFC Collections', '1-30'),
  ('TPL003', 'AI Call - Early Reminder', 'ai_call', 'Hello, I am calling from SBFC collections regarding your overdue EMI of rupees {amount}. This is an automated message. Press 1 to speak to an agent.', '1-30'),
  ('TPL004', 'WhatsApp - Demand Notice (31-60)', 'whatsapp', 'IMPORTANT: Dear {customer_name}, your outstanding dues of ₹{amount} have crossed 30 days. Immediate payment required to prevent credit score impact. SBFC', '31-60'),
  ('TPL005', 'AI Call - PTP Generation (31-60)', 'ai_call', 'Hello {customer_name}, this is SBFC collections. Your EMI of rupees {amount} is {dpd} days overdue. Please confirm a promise to pay date to avoid further action.', '31-60'),
  ('TPL006', 'Manual Call Script - 31-60 DPD', 'manual_call', 'Script: Greet, verify identity, state overdue amount, ask for PTP date, offer settlement if applicable.', '31-60'),
  ('TPL007', 'Email - Demand Notice', 'email', 'Subject: Urgent: Overdue EMI Notice - Loan #{pr_number}\n\nDear {customer_name},\n\nThis is to inform you that your EMI of ₹{amount} is overdue by {dpd} days. Please make immediate payment. Failure to pay may result in legal action.\n\nSBFC Finance Limited', '31-60'),
  ('TPL008', 'AI Call - Aggressive (61-90)', 'ai_call', 'This is a final reminder from SBFC Finance. Your overdue amount of rupees {amount} for {dpd} days may lead to legal proceedings. Please contact us immediately.', '61-90'),
  ('TPL009', 'Manual Call - High Pressure', 'manual_call', 'Script: Final reminder call. Mention legal consequences. Offer one-time settlement. Escalate to manager if no response.', '61-90'),
  ('TPL010', 'WhatsApp - Recovery Warning', 'whatsapp', '⚠️ FINAL NOTICE: Dear {customer_name}, outstanding amount ₹{amount} overdue {dpd} days. Legal action will be initiated in 7 days if unpaid. SBFC Finance', '61-90'),
  ('TPL011', 'Email - Pre-Legal Notice', 'email', 'Subject: Pre-Legal Notice - Loan #{pr_number}\n\nThis is a formal pre-legal notice regarding outstanding dues of ₹{amount}. Failure to pay within 7 days will result in legal proceedings under SARFAESI Act.', '61-90'),
  ('TPL012', 'Field Visit Template', 'field_visit', 'Field executive visit checklist: Verify address, meet borrower/co-borrower, collect post-dated cheques if possible, note observations.', '61-90'),
  ('TPL013', 'Email - Legal Notice (90+)', 'email', 'Subject: Legal Notice - Loan #{pr_number}\n\nPlease treat this as a formal legal notice. Immediate repayment of ₹{amount} is demanded.', '90+'),
  ('TPL014', 'Manual Call - Legal Stage', 'manual_call', 'Script: Inform of legal proceedings. Offer final settlement. Document call outcome for legal records.', '90+'),
  ('TPL015', 'Field Visit - NPA Recovery', 'field_visit', 'NPA Recovery visit: Collect asset details, take photographs, serve legal notice, get acknowledgement receipt.', '90+');

-- ============================================================
-- ALLOCATION RULES MASTER
-- ============================================================

INSERT INTO allocation_rules (name, description, rule_type, conditions, priority) VALUES
  ('DPD-based Auto Alloc', 'Automatically assign cases based on DPD bucket severity', 'dpd_based', '{"bucket_30": "telecaller", "bucket_60": "senior_telecaller", "bucket_90plus": "field_executive"}', 1),
  ('Geo-based Assignment', 'Assign field executives based on case geography', 'geo_based', '{"match_field": "state", "match_user_field": "zone"}', 2),
  ('Load Balancing Rule', 'Distribute cases evenly across available telecallers', 'load_balance', '{"max_cases_per_agent": 50, "rebalance_interval_hours": 24}', 3),
  ('Agency Auto-Escalation', 'Send 90+ DPD cases to registered agencies after 5 failed calls', 'dpd_based', '{"trigger_dpd": 90, "failed_attempts": 5, "assign_to": "agency"}', 4),
  ('High-Value Priority', 'Prioritize cases with outstanding > 10 lakhs', 'custom', '{"min_outstanding": 1000000, "assign_role": "collection_manager"}', 5);

-- ============================================================
-- CHANNEL CONFIGURATIONS
-- ============================================================

INSERT INTO channel_configurations (channel_id, name, provider, webhook_url, from_number, is_active, last_synced_at) VALUES
  ('sms', 'SMS Provider', 'Twilio', 'https://api.sbfc.com/webhooks/sms', '+91 98000 99999', TRUE, NOW() - INTERVAL '2 minutes'),
  ('whatsapp', 'WhatsApp Business', 'Meta Cloud API', 'https://api.sbfc.com/webhooks/whatsapp', '+91 98000 99998', TRUE, NOW() - INTERVAL '5 minutes'),
  ('ai-voice', 'AI Voice Calling', 'Custom AI Voice', NULL, NULL, FALSE, NULL),
  ('email', 'Email Gateway', 'SendGrid', 'https://api.sbfc.com/webhooks/email', 'collections@sbfc.com', TRUE, NOW() - INTERVAL '1 hour');

-- ============================================================
-- USERS
-- ============================================================

INSERT INTO users (id, login_id, password_hash, password_plain, name, email, phone, role, status, branch, zone, created_at, last_login) VALUES
  ('USR001', 'USR001', '$2a$10$tZg/9T/.Z7bK./1.t.z/9O4Jj2Wj9.G0v9H1Gk8tZg/9T/.Z7bK./', 'sbfc123', 'Rajesh Kumar',  'rajesh.kumar@sbfc.com',  '+91 98765 43210', 'super_admin',        'active',   'Mumbai HQ',             'West',  '2023-01-15', '2024-01-28'),
  ('USR002', 'USR002', '$2a$10$tZg/9T/.Z7bK./1.t.z/9O4Jj2Wj9.G0v9H1Gk8tZg/9T/.Z7bK./', 'sbfc123', 'Priya Sharma',  'priya.sharma@sbfc.com',  '+91 98765 43211', 'collection_manager', 'active',   'Delhi NCR',             'North', '2023-03-20', '2024-01-28'),
  ('USR003', 'USR003', '$2a$10$tZg/9T/.Z7bK./1.t.z/9O4Jj2Wj9.G0v9H1Gk8tZg/9T/.Z7bK./', 'sbfc123', 'Amit Patel',    'amit.patel@sbfc.com',    '+91 98765 43212', 'telecaller',         'active',   'Ahmedabad',             'West',  '2023-06-10', '2024-01-27'),
  ('USR004', 'USR004', '$2a$10$tZg/9T/.Z7bK./1.t.z/9O4Jj2Wj9.G0v9H1Gk8tZg/9T/.Z7bK./', 'sbfc123', 'Sneha Reddy',   'sneha.reddy@sbfc.com',   '+91 98765 43213', 'operations',         'active',   'Hyderabad',             'South', '2023-04-05', '2024-01-28'),
  ('USR005', 'USR005', '$2a$10$tZg/9T/.Z7bK./1.t.z/9O4Jj2Wj9.G0v9H1Gk8tZg/9T/.Z7bK./', 'sbfc123', 'Vikram Singh',  'vikram.singh@sbfc.com',  '+91 98765 43214', 'field_executive',    'active',   'Jaipur',                'North', '2023-07-15', '2024-01-26'),
  ('USR006', 'USR006', '$2a$10$tZg/9T/.Z7bK./1.t.z/9O4Jj2Wj9.G0v9H1Gk8tZg/9T/.Z7bK./', 'sbfc123', 'Meera Nair',    'meera.nair@sbfc.com',    '+91 98765 43215', 'auditor',            'active',   'Chennai',               'South', '2023-02-28', '2024-01-25'),
  ('USR007', 'USR007', '$2a$10$tZg/9T/.Z7bK./1.t.z/9O4Jj2Wj9.G0v9H1Gk8tZg/9T/.Z7bK./', 'sbfc123', 'Arjun Mehta',   'arjun.mehta@sbfc.com',   '+91 98765 43216', 'compliance',         'inactive', 'Bangalore',             'South', '2023-05-12', '2024-01-20'),
  ('USR008', 'USR008', '$2a$10$tZg/9T/.Z7bK./1.t.z/9O4Jj2Wj9.G0v9H1Gk8tZg/9T/.Z7bK./', 'sbfc123', 'Kavita Joshi',  'kavita.joshi@sbfc.com',  '+91 98765 43217', 'agency_user',        'active',   'Pune',                  'West',  '2023-08-20', '2024-01-28');

-- ============================================================
-- STRATEGIES
-- ============================================================

INSERT INTO strategies (id, name, description, bucket, risk_category, status, created_by, created_at, approved_by, approved_at) VALUES
  ('STR001', 'Soft Collection - 1-30 DPD',       'Gentle reminder strategy for early delinquency',              '1-30',  'low',      'published',        'USR001', '2023-10-01', 'USR002', '2023-10-05'),
  ('STR002', 'Medium Pressure - 31-60 DPD',      'Escalated communication for moderate delinquency',            '31-60', 'medium',   'published',        'USR002', '2023-10-10', 'USR001', '2023-10-12'),
  ('STR003', 'Aggressive Recovery - 61-90 DPD',  'High-frequency follow-ups for severe delinquency',           '61-90', 'high',     'published',        'USR002', '2023-11-01', 'USR001', '2023-11-03'),
  ('STR004', 'Legal Action - 90+ DPD',           'Legal escalation and agency allocation for NPA accounts',     '90+',   'critical', 'pending_approval', 'USR004', '2024-01-20', NULL, NULL);

INSERT INTO strategy_steps (id, strategy_id, step_order, channel, delay_days, template_id, retry_count, escalate_on_failure) VALUES
  -- STR001 steps
  ('STEP001', 'STR001', 1, 'sms',         0, 'TPL001', 2, FALSE),
  ('STEP002', 'STR001', 2, 'whatsapp',    3, 'TPL002', 2, FALSE),
  ('STEP003', 'STR001', 3, 'ai_call',     7, 'TPL003', 1, TRUE),
  -- STR002 steps
  ('STEP004', 'STR002', 1, 'whatsapp',    0, 'TPL004', 3, FALSE),
  ('STEP005', 'STR002', 2, 'ai_call',     2, 'TPL005', 2, FALSE),
  ('STEP006', 'STR002', 3, 'manual_call', 5, 'TPL006', 3, TRUE),
  ('STEP007', 'STR002', 4, 'email',      10, 'TPL007', 1, TRUE),
  -- STR003 steps
  ('STEP008', 'STR003', 1, 'ai_call',     0, 'TPL008', 3, FALSE),
  ('STEP009', 'STR003', 2, 'manual_call', 1, 'TPL009', 5, FALSE),
  ('STEP010', 'STR003', 3, 'whatsapp',    2, 'TPL010', 3, FALSE),
  ('STEP011', 'STR003', 4, 'email',       5, 'TPL011', 2, TRUE),
  ('STEP012', 'STR003', 5, 'field_visit',10, 'TPL012', 1, TRUE),
  -- STR004 steps
  ('STEP013', 'STR004', 1, 'email',       0, 'TPL013', 1, FALSE),
  ('STEP014', 'STR004', 2, 'manual_call', 1, 'TPL014', 3, FALSE),
  ('STEP015', 'STR004', 3, 'field_visit', 3, 'TPL015', 2, TRUE);

-- ============================================================
-- COLLECTION CASES
-- ============================================================

INSERT INTO collection_cases (id, pr_number, customer_id, customer_name, mobile, alternate_mobile, email, dpd, bucket, emi_amount, outstanding_amount, remaining_dues, last_payment_date, disbursal_date, state, city, branch, product_type, loan_status, risk_category, bounce_reason, zone, pincode, assigned_to, status, strategy_id) VALUES
  ('CASE001', 'PR2024001234', 'CUST001', 'Suresh Verma',    '+91 99887 76655', '+91 88776 65544', 'suresh.verma@email.com',    45,  '31-60',  15000, 285000, 45000,  '2023-12-15', '2023-01-10', 'Maharashtra', 'Mumbai',     'Mumbai Central',         'Personal Loan',  'Active', 'medium',   'Insufficient Funds', 'West',  '400001', 'USR003', 'in_progress', 'STR001'),
  ('CASE002', 'PR2024001235', 'CUST002', 'Anita Deshmukh',  '+91 99887 76656', NULL,              'anita.deshmukh@email.com',  15,  '1-30',   22000, 440000, 22000,  '2024-01-10', '2023-06-15', 'Karnataka',   'Bangalore',  'Bangalore MG Road',      'Business Loan',  'Active', 'low',      NULL,                 'South', '560001', 'USR003', 'open',        NULL),
  ('CASE003', 'PR2024001236', 'CUST003', 'Ramesh Gupta',    '+91 99887 76657', '+91 88776 65545', 'ramesh.gupta@email.com',    75,  '61-90',  18500, 370000, 55500,  '2023-11-20', '2022-12-01', 'Delhi',       'New Delhi',  'Delhi Connaught Place',  'Personal Loan',  'Active', 'high',     'Account Closed',     'North', '110001', 'USR005', 'escalated',   'STR002'),
  ('CASE004', 'PR2024001237', 'CUST004', 'Pooja Agarwal',   '+91 99887 76658', NULL,              'pooja.agarwal@email.com',  120,  '90+',   35000, 875000,140000,  '2023-10-05', '2022-08-20', 'Gujarat',     'Ahmedabad',  'Ahmedabad SG Highway',   'Home Loan',      'NPA',    'critical', 'Payment Stopped',    'West',  '380015', 'USR008', 'legal',       'STR003'),
  ('CASE005', 'PR2024001238', 'CUST005', 'Kiran Rao',       '+91 99887 76659', NULL,              'kiran.rao@email.com',        5,  'current',12000, 144000, 12000,  '2024-01-20', '2023-09-01', 'Telangana',   'Hyderabad',  'Hyderabad Hitech City',  'Personal Loan',  'Active', 'low',      NULL,                 'South', '500081', NULL,     'open',        NULL),
  ('CASE006', 'PR2024001239', 'CUST006', 'Neha Kapoor',     '+91 99887 76660', NULL,              'neha.kapoor@email.com',     35,  '31-60',  28000, 560000, 84000,  '2023-12-20', '2023-03-10', 'Maharashtra', 'Pune',       'Pune Kothrud',           'Business Loan',  'Active', 'medium',   'Technical Issue',    'West',  '411038', 'USR003', 'in_progress', 'STR002'),
  ('CASE007', 'PR2024001240', 'CUST007', 'Dinesh Tiwari',   '+91 99887 76661', '+91 88776 65546', 'dinesh.tiwari@email.com',   92,  '90+',   42000, 840000,168000,  '2023-09-15', '2022-05-01', 'Uttar Pradesh','Lucknow',   'Lucknow Hazratganj',     'Home Loan',      'NPA',    'critical', 'Wilful Default',     'North', '226001', 'USR005', 'legal',       'STR003'),
  ('CASE008', 'PR2024001241', 'CUST008', 'Sunita Pillai',   '+91 99887 76662', NULL,              'sunita.pillai@email.com',   22,  '1-30',   9500, 190000, 19000,  '2024-01-05', '2023-08-20', 'Tamil Nadu',  'Chennai',    'Chennai Anna Nagar',     'Personal Loan',  'Active', 'low',      NULL,                 'South', '600040', 'USR003', 'open',        'STR001');

-- ============================================================
-- COMMUNICATION LOGS
-- ============================================================

INSERT INTO communication_logs (id, case_id, channel, recipient, message_type, status, provider, sent_at, delivered_at) VALUES
  ('MSG-001', 'CASE001', 'sms',         '+91 99887 76655', 'Payment Reminder',  'delivered', 'Twilio',        NOW() - INTERVAL '5 hours',    NOW() - INTERVAL '5 hours' + INTERVAL '30 seconds'),
  ('MSG-002', 'CASE002', 'sms',         '+91 99887 76656', 'Demand Notice',      'failed',    'Twilio',        NOW() - INTERVAL '5.5 hours',  NULL),
  ('MSG-003', 'CASE003', 'ai_call',     '+91 99887 76657', 'PTP Follow-up',      'completed', 'Custom AI Voice', NOW() - INTERVAL '7 hours',  NOW() - INTERVAL '6.5 hours'),
  ('MSG-004', 'CASE004', 'email',       'pooja.agarwal@email.com', 'Welcome Letter', 'delivered', 'SendGrid',  NOW() - INTERVAL '8 hours',  NOW() - INTERVAL '7.9 hours'),
  ('MSG-005', 'CASE001', 'whatsapp',    '+91 99887 76655', 'Settlement Offer',   'read',      'Meta Cloud API', NOW() - INTERVAL '1 day',    NOW() - INTERVAL '23 hours'),
  ('MSG-006', 'CASE006', 'whatsapp',    '+91 99887 76660', 'Payment Reminder',   'delivered', 'Meta Cloud API', NOW() - INTERVAL '2 hours',  NOW() - INTERVAL '2 hours' + INTERVAL '10 seconds'),
  ('MSG-007', 'CASE007', 'manual_call', '+91 99887 76661', 'Legal Notice Call',  'delivered', 'Manual',        NOW() - INTERVAL '3 hours',   NOW() - INTERVAL '3 hours'),
  ('MSG-008', 'CASE008', 'sms',         '+91 99887 76662', 'EMI Due Reminder',   'delivered', 'Twilio',        NOW() - INTERVAL '1 hour',    NOW() - INTERVAL '1 hour' + INTERVAL '15 seconds');

-- ============================================================
-- APPROVAL REQUESTS
-- ============================================================

INSERT INTO approval_requests (id, type, entity_id, entity_name, requested_by, requested_at, status) VALUES
  ('APR001', 'strategy',   'STR004',  'Legal Action - 90+ DPD',          'USR004', '2024-01-20', 'pending'),
  ('APR002', 'user',       'USR009',  'New Telecaller - Ravi Sharma',     'USR002', '2024-01-25', 'pending'),
  ('APR003', 'allocation', 'ALLOC001','West Zone Agency Reallocation',    'USR004', '2024-01-26', 'pending');

-- ============================================================
-- DASHBOARD STATS CACHE
-- ============================================================

INSERT INTO dashboard_stats_cache (
  stat_date, total_overdue, total_cases, recovery_rate, digital_recovery_rate,
  pending_cases, resolved_this_month, bucket_wise, channel_performance, state_wise, monthly_trend
) VALUES (
  CURRENT_DATE,
  4850000000,
  45678,
  68.5,
  42.3,
  12456,
  3245,
  '{"current": {"cases": 8500, "amount": 850000000}, "1-30": {"cases": 15000, "amount": 1500000000}, "31-60": {"cases": 12000, "amount": 1200000000}, "61-90": {"cases": 6500, "amount": 780000000}, "90+": {"cases": 3678, "amount": 520000000}}',
  '{"sms": {"sent": 125000, "delivered": 118750, "response": 15000}, "whatsapp": {"sent": 85000, "delivered": 82450, "response": 28000}, "ai_call": {"sent": 45000, "delivered": 42750, "response": 18500}, "manual_call": {"sent": 25000, "delivered": 24500, "response": 12000}, "email": {"sent": 65000, "delivered": 58500, "response": 8500}}',
  '[{"month":"Aug","collected":285,"target":320},{"month":"Sep","collected":310,"target":320},{"month":"Oct","collected":295,"target":330},{"month":"Nov","collected":340,"target":330},{"month":"Dec","collected":325,"target":340},{"month":"Jan","collected":355,"target":350}]'
);

-- ============================================================
-- PAYMENT TRANSACTIONS
-- ============================================================

INSERT INTO payment_transactions (id, case_id, transaction_ref, amount, payment_mode, status, payment_date, remarks, recorded_by) VALUES
  ('PAY001', 'CASE001', 'UPI987654321', 15000, 'upi', 'success', NOW() - INTERVAL '2 hours', 'Customer paid directly via UPI link', 'USR003'),
  ('PAY002', 'CASE002', 'NEFT11223344', 22000, 'neft', 'pending', NOW() - INTERVAL '1 day', 'NEFT transfer initiated, pending clearance', 'USR003'),
  ('PAY003', 'CASE003', 'CHQ556677',    18500, 'cheque', 'bounced', NOW() - INTERVAL '5 days', 'Cheque bounced due to insufficient funds', 'USR005'),
  ('PAY004', 'CASE005', 'CASH889900',   12000, 'cash', 'success', NOW() - INTERVAL '10 hours', 'Cash collected during field visit', 'USR005'),
  ('PAY005', 'CASE006', 'PG44556677',   28000, 'gateway', 'failed', NOW() - INTERVAL '3 hours', 'Payment gateway timed out', 'USR003');

-- ============================================================
-- PROMISES TO PAY (PTP)
-- ============================================================

INSERT INTO promises_to_pay (id, case_id, promised_amount, promised_date, status, recorded_by, recorded_at) VALUES
  ('PTP001', 'CASE001', 15000, CURRENT_DATE, 'kept', 'USR003', NOW() - INTERVAL '2 days'),
  ('PTP002', 'CASE003', 18500, CURRENT_DATE - INTERVAL '2 days', 'broken', 'USR005', NOW() - INTERVAL '7 days'),
  ('PTP003', 'CASE004', 35000, CURRENT_DATE + INTERVAL '2 days', 'pending', 'USR008', NOW() - INTERVAL '1 day'),
  ('PTP004', 'CASE006', 28000, CURRENT_DATE, 'pending', 'USR003', NOW() - INTERVAL '12 hours'),
  ('PTP005', 'CASE008', 9500,  CURRENT_DATE - INTERVAL '1 day', 'kept', 'USR003', NOW() - INTERVAL '3 days');
