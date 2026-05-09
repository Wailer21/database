// Node Types for Fraud Detection Graph Schema

export interface Customer {
  customerId: string
  name: string
  email: string
  phone: string
  dateOfBirth: string
  registrationDate: string
  riskScore: number
  isFlagged: boolean
  flagReason?: string
}

export interface Account {
  accountId: string
  accountNumber: string
  accountType: 'checking' | 'savings' | 'credit' | 'investment'
  balance: number
  currency: string
  status: 'active' | 'suspended' | 'closed'
  openedDate: string
  riskLevel: 'low' | 'medium' | 'high' | 'critical'
}

export interface Transaction {
  transactionId: string
  amount: number
  currency: string
  type: 'transfer' | 'withdrawal' | 'deposit' | 'payment' | 'refund'
  timestamp: string
  status: 'completed' | 'pending' | 'failed' | 'flagged'
  description: string
  riskScore: number
  isFlagged: boolean
  flagReason?: string
}

export interface Device {
  deviceId: string
  deviceType: 'mobile' | 'desktop' | 'tablet' | 'other'
  fingerprint: string
  ipAddress: string
  userAgent: string
  lastSeen: string
  isTrusted: boolean
  isFlagged: boolean
}

export interface Location {
  locationId: string
  country: string
  city: string
  latitude: number
  longitude: number
  ipRange: string
  riskLevel: 'low' | 'medium' | 'high'
}

export interface Merchant {
  merchantId: string
  name: string
  category: string
  riskLevel: 'low' | 'medium' | 'high'
  isFlagged: boolean
}

// Relationship Types
export interface OwnsAccount {
  since: string
  isPrimary: boolean
}

export interface MakesTransaction {
  timestamp: string
}

export interface UsesDevice {
  firstUsed: string
  lastUsed: string
  loginCount: number
}

export interface TransactionLocation {
  timestamp: string
  ipAddress: string
}

export interface TransferTo {
  amount: number
  timestamp: string
}

// Analytics Types
export interface RiskAnalysis {
  entityId: string
  entityType: string
  riskScore: number
  riskFactors: string[]
  connectedHighRiskEntities: number
  suspiciousPatterns: string[]
}

export interface FraudAlert {
  alertId: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  type: string
  description: string
  entities: string[]
  timestamp: string
  status: 'new' | 'investigating' | 'resolved' | 'false_positive'
}

export interface NetworkAnalysis {
  nodes: NetworkNode[]
  edges: NetworkEdge[]
  clusters: ClusterInfo[]
}

export interface NetworkNode {
  id: string
  label: string
  type: 'customer' | 'account' | 'transaction' | 'device' | 'location' | 'merchant'
  riskScore: number
  isFlagged: boolean
  properties: Record<string, unknown>
}

export interface NetworkEdge {
  source: string
  target: string
  type: string
  properties: Record<string, unknown>
}

export interface ClusterInfo {
  clusterId: string
  memberCount: number
  riskLevel: 'low' | 'medium' | 'high' | 'critical'
  commonPatterns: string[]
}

export interface DashboardStats {
  totalCustomers: number
  totalAccounts: number
  totalTransactions: number
  flaggedTransactions: number
  highRiskCustomers: number
  alertsToday: number
  totalAmountFlagged: number
  riskDistribution: {
    low: number
    medium: number
    high: number
    critical: number
  }
}

export interface TransactionFlow {
  sourceAccount: string
  targetAccount: string
  totalAmount: number
  transactionCount: number
  averageAmount: number
  riskScore: number
}
