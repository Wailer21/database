import { runQuery } from './neo4j'
import type { 
  DashboardStats, 
  FraudAlert, 
  NetworkNode, 
  NetworkEdge,
  RiskAnalysis,
  TransactionFlow,
  Customer,
  Transaction,
  Account
} from './types'

// ==========================================
// DASHBOARD STATISTICS QUERIES
// ==========================================

export async function getDashboardStats(): Promise<DashboardStats> {
  const query = `
    CALL {
      MATCH (c:Customer)
      RETURN count(c) as totalCustomers
    }
    CALL {
      MATCH (a:Account)
      RETURN count(a) as totalAccounts
    }
    CALL {
      MATCH (t:Transaction)
      RETURN count(t) as totalTransactions
    }
    CALL {
      MATCH (ft:Transaction)
      WHERE coalesce(ft.isFlagged, false) = true
      RETURN count(ft) as flaggedTransactions, coalesce(sum(ft.amount), 0) as totalAmountFlagged
    }
    CALL {
      MATCH (hrc:Customer)
      WHERE coalesce(hrc.riskScore, 0) >= 70
      RETURN count(hrc) as highRiskCustomers
    }
    CALL {
      MATCH (alert:FraudAlert)
      WHERE date(datetime(alert.timestamp)) = date()
      RETURN count(alert) as alertsToday
    }
    RETURN 
      totalCustomers, 
      totalAccounts, 
      totalTransactions, 
      flaggedTransactions, 
      totalAmountFlagged,
      highRiskCustomers,
      alertsToday
  `
  
  const riskQuery = `
    MATCH (t:Transaction)
    RETURN 
      sum(CASE WHEN t.riskScore < 30 THEN 1 ELSE 0 END) as low,
      sum(CASE WHEN t.riskScore >= 30 AND t.riskScore < 60 THEN 1 ELSE 0 END) as medium,
      sum(CASE WHEN t.riskScore >= 60 AND t.riskScore < 80 THEN 1 ELSE 0 END) as high,
      sum(CASE WHEN t.riskScore >= 80 THEN 1 ELSE 0 END) as critical
  `
  
  try {
    const [stats] = await runQuery<{
      totalCustomers: number
      totalAccounts: number
      totalTransactions: number
      flaggedTransactions: number
      highRiskCustomers: number
      alertsToday: number
      totalAmountFlagged: number
    }>(query)
    
    const [risk] = await runQuery<{
      low: number
      medium: number
      high: number
      critical: number
    }>(riskQuery)
    
    return {
      totalCustomers: stats?.totalCustomers || 0,
      totalAccounts: stats?.totalAccounts || 0,
      totalTransactions: stats?.totalTransactions || 0,
      flaggedTransactions: stats?.flaggedTransactions || 0,
      highRiskCustomers: stats?.highRiskCustomers || 0,
      alertsToday: stats?.alertsToday || 0,
      totalAmountFlagged: stats?.totalAmountFlagged || 0,
      riskDistribution: {
        low: risk?.low || 0,
        medium: risk?.medium || 0,
        high: risk?.high || 0,
        critical: risk?.critical || 0
      }
    }
  } catch {
    return {
      totalCustomers: 0,
      totalAccounts: 0,
      totalTransactions: 0,
      flaggedTransactions: 0,
      highRiskCustomers: 0,
      alertsToday: 0,
      totalAmountFlagged: 0,
      riskDistribution: { low: 0, medium: 0, high: 0, critical: 0 }
    }
  }
}

// ==========================================
// FRAUD DETECTION QUERIES
// ==========================================

// Detect customers with multiple linked accounts (potential fraud ring)
export async function detectMultipleLinkedAccounts(threshold: number = 3): Promise<RiskAnalysis[]> {
  const query = `
    MATCH (c:Customer)-[:OWNS]->(a:Account)
    WITH c, collect(a) as accounts, count(a) as accountCount
    WHERE accountCount >= $threshold
    OPTIONAL MATCH (c)-[:OWNS]->(a2:Account)<-[:OWNS]-(other:Customer)
    WHERE other <> c
    WITH c, accountCount, collect(DISTINCT other) as linkedCustomers
    RETURN 
      c.customerId as entityId,
      'Customer' as entityType,
      c.riskScore as riskScore,
      ['Multiple accounts: ' + toString(accountCount)] as riskFactors,
      size(linkedCustomers) as connectedHighRiskEntities,
      CASE 
        WHEN size(linkedCustomers) > 0 THEN ['Shared accounts with ' + toString(size(linkedCustomers)) + ' other customers']
        ELSE []
      END as suspiciousPatterns
    ORDER BY accountCount DESC
  `
  
  return runQuery<RiskAnalysis>(query, { threshold })
}

// Detect shared devices across customers (identity fraud indicator)
export async function detectSharedDevices(): Promise<RiskAnalysis[]> {
  const query = `
    MATCH (c1:Customer)-[:USES_DEVICE]->(d:Device)<-[:USES_DEVICE]-(c2:Customer)
    WHERE c1 <> c2
    WITH d, collect(DISTINCT c1) + collect(DISTINCT c2) as customers
    WHERE size(customers) > 1
    UNWIND customers as c
    WITH c, count(DISTINCT d) as sharedDeviceCount
    RETURN 
      c.customerId as entityId,
      'Customer' as entityType,
      c.riskScore + (sharedDeviceCount * 10) as riskScore,
      ['Shared devices with other customers'] as riskFactors,
      sharedDeviceCount as connectedHighRiskEntities,
      ['Uses ' + toString(sharedDeviceCount) + ' device(s) shared with other customers'] as suspiciousPatterns
    ORDER BY sharedDeviceCount DESC
  `
  
  return runQuery<RiskAnalysis>(query)
}

// Detect high-frequency transfers (money laundering indicator)
export async function detectHighFrequencyTransfers(
  hoursWindow: number = 24,
  threshold: number = 5
): Promise<RiskAnalysis[]> {
  const query = `
    MATCH (a:Account)-[t:MAKES_TRANSACTION]->(trans:Transaction)-[:TRANSFER_TO]->(target:Account)
    WHERE datetime(trans.timestamp) > datetime() - duration({hours: $hoursWindow})
    WITH a, count(trans) as transferCount, sum(trans.amount) as totalAmount
    WHERE transferCount >= $threshold
    RETURN 
      a.accountId as entityId,
      'Account' as entityType,
      CASE 
        WHEN transferCount >= 10 THEN 90
        WHEN transferCount >= 7 THEN 75
        ELSE 60
      END as riskScore,
      ['High frequency transfers: ' + toString(transferCount) + ' in ' + toString($hoursWindow) + ' hours'] as riskFactors,
      transferCount as connectedHighRiskEntities,
      ['Total amount transferred: $' + toString(totalAmount)] as suspiciousPatterns
    ORDER BY transferCount DESC
  `
  
  return runQuery<RiskAnalysis>(query, { hoursWindow, threshold })
}

// Detect connections to previously flagged entities
export async function detectFlaggedConnections(): Promise<RiskAnalysis[]> {
  const query = `
    MATCH (c:Customer)-[*1..3]-(flagged)
    WHERE (flagged:Customer OR flagged:Account OR flagged:Device OR flagged:Transaction)
      AND flagged.isFlagged = true
      AND c.isFlagged = false
    WITH c, collect(DISTINCT flagged) as flaggedEntities, count(DISTINCT flagged) as flaggedCount
    WHERE flaggedCount > 0
    RETURN 
      c.customerId as entityId,
      'Customer' as entityType,
      c.riskScore + (flaggedCount * 15) as riskScore,
      ['Connected to ' + toString(flaggedCount) + ' flagged entities'] as riskFactors,
      flaggedCount as connectedHighRiskEntities,
      ['Review connections for potential fraud network'] as suspiciousPatterns
    ORDER BY flaggedCount DESC
  `
  
  return runQuery<RiskAnalysis>(query)
}

// Detect unusual transaction amounts
export async function detectUnusualAmounts(stdDevMultiplier: number = 2): Promise<RiskAnalysis[]> {
  const query = `
    MATCH (a:Account)-[:MAKES_TRANSACTION]->(t:Transaction)
    WITH a, avg(t.amount) as avgAmount, stDev(t.amount) as stdAmount, collect(t) as transactions
    WHERE stdAmount > 0
    UNWIND transactions as t
    WITH t, a, avgAmount, stdAmount
    WHERE abs(t.amount - avgAmount) > ($stdDevMultiplier * stdAmount)
    RETURN 
      t.transactionId as entityId,
      'Transaction' as entityType,
      CASE 
        WHEN t.amount > avgAmount + (3 * stdAmount) THEN 95
        WHEN t.amount > avgAmount + (2 * stdAmount) THEN 75
        ELSE 60
      END as riskScore,
      ['Unusual amount: $' + toString(t.amount) + ' (avg: $' + toString(round(avgAmount, 2)) + ')'] as riskFactors,
      0 as connectedHighRiskEntities,
      ['Deviation: ' + toString(round(abs(t.amount - avgAmount) / stdAmount, 2)) + ' standard deviations'] as suspiciousPatterns
    ORDER BY riskScore DESC
    LIMIT 50
  `
  
  return runQuery<RiskAnalysis>(query, { stdDevMultiplier })
}

// Detect velocity abuse (rapid successive transactions)
export async function detectVelocityAbuse(
  minutesWindow: number = 10,
  threshold: number = 3
): Promise<RiskAnalysis[]> {
  const query = `
    MATCH (a:Account)-[:MAKES_TRANSACTION]->(t:Transaction)
    WITH a, t
    ORDER BY t.timestamp
    WITH a, collect(t) as transactions
    UNWIND range(0, size(transactions) - $threshold) as i
    WITH a, [j IN range(i, i + $threshold - 1) | transactions[j]] as window
    WHERE duration.between(datetime(window[0].timestamp), datetime(window[$threshold - 1].timestamp)).minutes <= $minutesWindow
    WITH a, count(*) as velocityViolations, reduce(total = 0, t IN window | total + coalesce(t.amount, 0)) as totalAmount
    WHERE velocityViolations > 0
    RETURN 
      a.accountId as entityId,
      'Account' as entityType,
      85 as riskScore,
      ['Velocity abuse: ' + toString(velocityViolations) + ' rapid transaction sequences'] as riskFactors,
      velocityViolations as connectedHighRiskEntities,
      ['Total rapid transaction amount: $' + toString(totalAmount)] as suspiciousPatterns
    ORDER BY velocityViolations DESC
    LIMIT 50
  `
  
  return runQuery<RiskAnalysis>(query, { minutesWindow, threshold })
}

// ==========================================
// NETWORK ANALYSIS QUERIES
// ==========================================

export async function getFraudNetwork(customerId?: string): Promise<{ nodes: NetworkNode[], edges: NetworkEdge[] }> {
  let query: string
  
  if (customerId) {
    query = `
      MATCH path = (c:Customer {customerId: $customerId})-[*1..2]-(connected)
      WHERE connected:Customer OR connected:Account OR connected:Transaction OR connected:Device
      WITH collect(path) as paths
      UNWIND paths as p
      UNWIND nodes(p) as n
      WITH collect(DISTINCT n) as allNodes
      UNWIND allNodes as node
      WITH node, 
        CASE labels(node)[0]
          WHEN 'Customer' THEN node.customerId
          WHEN 'Account' THEN node.accountId
          WHEN 'Transaction' THEN node.transactionId
          WHEN 'Device' THEN node.deviceId
          ELSE toString(id(node))
        END as nodeId,
        labels(node)[0] as nodeType
      RETURN 
        nodeId as id,
        CASE nodeType
          WHEN 'Customer' THEN node.name
          WHEN 'Account' THEN node.accountNumber
          WHEN 'Transaction' THEN '$' + toString(node.amount)
          WHEN 'Device' THEN node.deviceType
          ELSE nodeType
        END as label,
        toLower(nodeType) as type,
        coalesce(node.riskScore, 0) as riskScore,
        coalesce(node.isFlagged, false) as isFlagged,
        properties(node) as properties
    `
  } else {
    query = `
      MATCH (n)
      WHERE (n:Customer OR n:Account OR n:Transaction OR n:Device)
        AND (n.isFlagged = true OR n.riskScore >= 60)
      WITH n LIMIT 100
      WITH n,
        CASE labels(n)[0]
          WHEN 'Customer' THEN n.customerId
          WHEN 'Account' THEN n.accountId
          WHEN 'Transaction' THEN n.transactionId
          WHEN 'Device' THEN n.deviceId
          ELSE toString(id(n))
        END as nodeId,
        labels(n)[0] as nodeType
      RETURN 
        nodeId as id,
        CASE nodeType
          WHEN 'Customer' THEN n.name
          WHEN 'Account' THEN n.accountNumber
          WHEN 'Transaction' THEN '$' + toString(n.amount)
          WHEN 'Device' THEN n.deviceType
          ELSE nodeType
        END as label,
        toLower(nodeType) as type,
        coalesce(n.riskScore, 0) as riskScore,
        coalesce(n.isFlagged, false) as isFlagged,
        properties(n) as properties
    `
  }
  
  const edgeQuery = customerId ? `
    MATCH (c:Customer {customerId: $customerId})-[r*1..2]-(connected)
    WHERE connected:Customer OR connected:Account OR connected:Transaction OR connected:Device
    UNWIND r as rel
    WITH startNode(rel) as source, endNode(rel) as target, rel
    RETURN DISTINCT
      CASE labels(source)[0]
        WHEN 'Customer' THEN source.customerId
        WHEN 'Account' THEN source.accountId
        WHEN 'Transaction' THEN source.transactionId
        WHEN 'Device' THEN source.deviceId
        ELSE toString(id(source))
      END as source,
      CASE labels(target)[0]
        WHEN 'Customer' THEN target.customerId
        WHEN 'Account' THEN target.accountId
        WHEN 'Transaction' THEN target.transactionId
        WHEN 'Device' THEN target.deviceId
        ELSE toString(id(target))
      END as target,
      type(rel) as type,
      properties(rel) as properties
  ` : `
    MATCH (n)-[r]-(m)
    WHERE (n:Customer OR n:Account OR n:Transaction OR n:Device)
      AND (m:Customer OR m:Account OR m:Transaction OR m:Device)
      AND (n.isFlagged = true OR n.riskScore >= 60 OR m.isFlagged = true OR m.riskScore >= 60)
    WITH n, r, m LIMIT 200
    RETURN DISTINCT
      CASE labels(n)[0]
        WHEN 'Customer' THEN n.customerId
        WHEN 'Account' THEN n.accountId
        WHEN 'Transaction' THEN n.transactionId
        WHEN 'Device' THEN n.deviceId
        ELSE toString(id(n))
      END as source,
      CASE labels(m)[0]
        WHEN 'Customer' THEN m.customerId
        WHEN 'Account' THEN m.accountId
        WHEN 'Transaction' THEN m.transactionId
        WHEN 'Device' THEN m.deviceId
        ELSE toString(id(m))
      END as target,
      type(r) as type,
      properties(r) as properties
  `
  
  const nodes = await runQuery<NetworkNode>(query, { customerId })
  const edges = await runQuery<NetworkEdge>(edgeQuery, { customerId })
  
  return { nodes, edges }
}

// ==========================================
// TRANSACTION FLOW ANALYSIS
// ==========================================

export async function getTransactionFlows(): Promise<TransactionFlow[]> {
  const query = `
    MATCH (source:Account)-[:MAKES_TRANSACTION]->(t:Transaction)-[:TRANSFER_TO]->(target:Account)
    WITH source, target, collect(t) as transactions
    RETURN 
      source.accountNumber as sourceAccount,
      target.accountNumber as targetAccount,
      reduce(total = 0, t IN transactions | total + t.amount) as totalAmount,
      size(transactions) as transactionCount,
      reduce(total = 0, t IN transactions | total + t.amount) / size(transactions) as averageAmount,
      reduce(maxRisk = 0, t IN transactions | CASE WHEN t.riskScore > maxRisk THEN t.riskScore ELSE maxRisk END) as riskScore
    ORDER BY totalAmount DESC
    LIMIT 50
  `
  
  return runQuery<TransactionFlow>(query)
}

// ==========================================
// FRAUD ALERTS
// ==========================================

export async function getFraudAlerts(status?: string): Promise<FraudAlert[]> {
  const query = status 
    ? `
      MATCH (alert:FraudAlert {status: $status})
      RETURN 
        alert.alertId as alertId,
        alert.severity as severity,
        alert.type as type,
        alert.description as description,
        alert.entities as entities,
        alert.timestamp as timestamp,
        alert.status as status
      ORDER BY alert.timestamp DESC
      LIMIT 100
    `
    : `
      MATCH (alert:FraudAlert)
      RETURN 
        alert.alertId as alertId,
        alert.severity as severity,
        alert.type as type,
        alert.description as description,
        alert.entities as entities,
        alert.timestamp as timestamp,
        alert.status as status
      ORDER BY alert.timestamp DESC
      LIMIT 100
    `
  
  return runQuery<FraudAlert>(query, { status })
}

export async function updateAlertStatus(alertId: string, status: string): Promise<boolean> {
  const query = `
    MATCH (alert:FraudAlert {alertId: $alertId})
    SET alert.status = $status
    RETURN alert
  `
  
  const result = await runQuery(query, { alertId, status })
  return result.length > 0
}

// ==========================================
// ENTITY QUERIES
// ==========================================

export async function getCustomers(limit: number = 50, flaggedOnly: boolean = false): Promise<Customer[]> {
  const query = flaggedOnly
    ? `
      MATCH (c:Customer)
      WHERE c.isFlagged = true OR c.riskScore >= 60
      RETURN c
      ORDER BY c.riskScore DESC
      LIMIT $limit
    `
    : `
      MATCH (c:Customer)
      RETURN c
      ORDER BY c.riskScore DESC
      LIMIT $limit
    `
  
  const result = await runQuery<{ c: Customer }>(query, { limit })
  return result.map(r => r.c)
}

export async function getTransactions(
  limit: number = 50, 
  flaggedOnly: boolean = false
): Promise<Transaction[]> {
  const query = flaggedOnly
    ? `
      MATCH (t:Transaction)
      WHERE t.isFlagged = true OR t.riskScore >= 60
      RETURN t
      ORDER BY t.timestamp DESC
      LIMIT $limit
    `
    : `
      MATCH (t:Transaction)
      RETURN t
      ORDER BY t.timestamp DESC
      LIMIT $limit
    `
  
  const result = await runQuery<{ t: Transaction }>(query, { limit })
  return result.map(r => r.t)
}

export async function getAccounts(limit: number = 50): Promise<Account[]> {
  const query = `
    MATCH (a:Account)
    RETURN a
    ORDER BY a.balance DESC
    LIMIT $limit
  `
  
  const result = await runQuery<{ a: Account }>(query, { limit })
  return result.map(r => r.a)
}

// ==========================================
// RISK SCORING
// ==========================================

export async function calculateCustomerRiskScore(customerId: string): Promise<number> {
  const query = `
    MATCH (c:Customer {customerId: $customerId})
    
    // Factor 1: Number of accounts
    OPTIONAL MATCH (c)-[:OWNS]->(a:Account)
    WITH c, count(a) as accountCount
    
    // Factor 2: Flagged transactions
    OPTIONAL MATCH (c)-[:OWNS]->(a:Account)-[:MAKES_TRANSACTION]->(t:Transaction {isFlagged: true})
    WITH c, accountCount, count(t) as flaggedTransactions
    
    // Factor 3: Shared devices
    OPTIONAL MATCH (c)-[:USES_DEVICE]->(d:Device)<-[:USES_DEVICE]-(other:Customer)
    WHERE other <> c
    WITH c, accountCount, flaggedTransactions, count(DISTINCT d) as sharedDevices
    
    // Factor 4: Connections to flagged entities
    OPTIONAL MATCH (c)-[*1..2]-(flagged)
    WHERE flagged.isFlagged = true
    WITH c, accountCount, flaggedTransactions, sharedDevices, count(DISTINCT flagged) as flaggedConnections
    
    // Calculate composite risk score
    WITH c,
      CASE WHEN accountCount > 5 THEN 20 WHEN accountCount > 3 THEN 10 ELSE 0 END as accountRisk,
      flaggedTransactions * 15 as transactionRisk,
      sharedDevices * 25 as deviceRisk,
      flaggedConnections * 10 as connectionRisk
    
    WITH c, accountRisk + transactionRisk + deviceRisk + connectionRisk as calculatedRisk
    
    SET c.riskScore = CASE WHEN calculatedRisk > 100 THEN 100 ELSE calculatedRisk END
    
    RETURN c.riskScore as riskScore
  `
  
  const result = await runQuery<{ riskScore: number }>(query, { customerId })
  return result[0]?.riskScore || 0
}

export async function flagHighRiskEntities(threshold: number = 70): Promise<number> {
  const query = `
    MATCH (n)
    WHERE (n:Customer OR n:Account OR n:Transaction)
      AND n.riskScore >= $threshold
      AND n.isFlagged = false
    SET n.isFlagged = true,
        n.flagReason = 'Auto-flagged: Risk score exceeded threshold (' + toString(n.riskScore) + ')'
    RETURN count(n) as flaggedCount
  `
  
  const result = await runQuery<{ flaggedCount: number }>(query, { threshold })
  return result[0]?.flaggedCount || 0
}

// ==========================================
// REPORTING QUERIES  
// ==========================================

export async function generateRiskReport(): Promise<{
  summary: DashboardStats
  topRisks: RiskAnalysis[]
  recentAlerts: FraudAlert[]
  transactionFlows: TransactionFlow[]
}> {
  const [summary, multipleAccounts, sharedDevices, highFrequency, recentAlerts, transactionFlows] = await Promise.all([
    getDashboardStats(),
    detectMultipleLinkedAccounts(),
    detectSharedDevices(),
    detectHighFrequencyTransfers(),
    getFraudAlerts('new'),
    getTransactionFlows()
  ])
  
  const topRisks = [...multipleAccounts, ...sharedDevices, ...highFrequency]
    .sort((a, b) => b.riskScore - a.riskScore)
    .slice(0, 20)
  
  return {
    summary,
    topRisks,
    recentAlerts: recentAlerts.slice(0, 10),
    transactionFlows: transactionFlows.slice(0, 10)
  }
}
