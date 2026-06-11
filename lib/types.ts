export type UserRole = 
  | 'super_admin' 
  | 'operations' 
  | 'collection_manager' 
  | 'telecaller' 
  | 'auditor' 
  | 'compliance' 
  | 'agency_user' 
  | 'field_executive'

export type CaseStatus = 
  | 'open' 
  | 'in_progress' 
  | 'resolved' 
  | 'escalated' 
  | 'closed' 
  | 'legal'

export type DPDBucket = 
  | 'current' 
  | '1-30' 
  | '31-60' 
  | '61-90' 
  | '90+'

export type RiskCategory = 
  | 'low' 
  | 'medium' 
  | 'high' 
  | 'critical'

export type StrategyStatus = 
  | 'draft' 
  | 'pending_approval' 
  | 'approved' 
  | 'rejected' 
  | 'published'

export type CommunicationChannel = 
  | 'sms' 
  | 'whatsapp' 
  | 'email' 
  | 'ai_call' 
  | 'manual_call' 
  | 'field_visit'

export interface User {
  id: string
  name: string
  email: string
  phone: string
  role: UserRole
  status: 'active' | 'inactive' | 'suspended'
  branch: string
  zone: string
  createdAt: Date
  lastLogin: Date
}

export interface CollectionCase {
  id: string
  prNumber: string
  customerId: string
  customerName: string
  mobile: string
  alternateMobile?: string
  email: string
  dpd: number
  bucket: DPDBucket
  emiAmount: number
  outstandingAmount: number
  remainingDues: number
  lastPaymentDate: Date
  disbursalDate: Date
  state: string
  city: string
  branch: string
  productType: string
  loanStatus: string
  riskCategory: RiskCategory
  bounceReason?: string
  zone: string
  pincode: string
  assignedTo?: string
  status: CaseStatus
  strategyId?: string
  communicationHistory: CommunicationEvent[]
}

export interface CommunicationEvent {
  id: string
  channel: CommunicationChannel
  timestamp: Date
  status: 'sent' | 'delivered' | 'read' | 'failed'
  message: string
  response?: string
}

export interface Strategy {
  id: string
  name: string
  description: string
  bucket: DPDBucket
  riskCategory: RiskCategory
  status: StrategyStatus
  steps: StrategyStep[]
  createdBy: string
  createdAt: Date
  approvedBy?: string
  approvedAt?: Date
}

export interface StrategyStep {
  id: string
  order: number
  channel: CommunicationChannel
  delayDays: number
  templateId: string
  retryCount: number
  escalateOnFailure: boolean
}

export interface ApprovalRequest {
  id: string
  type: 'strategy' | 'user' | 'allocation'
  entityId: string
  entityName: string
  requestedBy: string
  requestedAt: Date
  status: 'pending' | 'approved' | 'rejected'
  approvedBy?: string
  approvedAt?: Date
  comments?: string
}
