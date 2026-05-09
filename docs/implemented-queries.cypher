// Implemented Cypher queries for the Datamak Technologies FraudGuard system.
// These queries match the application's fraud-analysis functionality.
// In Neo4j Aura, run one complete numbered query block at a time.
// Start at the MATCH/CALL line and stop at the semicolon for that query.

// 1. Dashboard statistics
CALL {
  MATCH (c:Customer)
  RETURN count(c) AS totalCustomers
}
CALL {
  MATCH (a:Account)
  RETURN count(a) AS totalAccounts
}
CALL {
  MATCH (t:Transaction)
  RETURN count(t) AS totalTransactions
}
CALL {
  MATCH (ft:Transaction)
  WHERE coalesce(ft.isFlagged, false) = true
  RETURN count(ft) AS flaggedTransactions, coalesce(sum(ft.amount), 0) AS totalAmountFlagged
}
CALL {
  MATCH (hrc:Customer)
  WHERE coalesce(hrc.riskScore, 0) >= 70
  RETURN count(hrc) AS highRiskCustomers
}
CALL {
  MATCH (alert:FraudAlert)
  WHERE date(datetime(alert.timestamp)) = date()
  RETURN count(alert) AS alertsToday
}
RETURN totalCustomers, totalAccounts, totalTransactions, flaggedTransactions,
       totalAmountFlagged, highRiskCustomers, alertsToday;

// 2. Transaction risk distribution
MATCH (t:Transaction)
RETURN
  sum(CASE WHEN t.riskScore < 30 THEN 1 ELSE 0 END) AS low,
  sum(CASE WHEN t.riskScore >= 30 AND t.riskScore < 60 THEN 1 ELSE 0 END) AS medium,
  sum(CASE WHEN t.riskScore >= 60 AND t.riskScore < 80 THEN 1 ELSE 0 END) AS high,
  sum(CASE WHEN t.riskScore >= 80 THEN 1 ELSE 0 END) AS critical;

// 3. Multiple linked accounts
MATCH (c:Customer)-[:OWNS]->(a:Account)
WITH c, collect(a) AS accounts, count(a) AS accountCount
WHERE accountCount >= 3
OPTIONAL MATCH (c)-[:OWNS]->(a2:Account)<-[:OWNS]-(other:Customer)
WHERE other <> c
WITH c, accountCount, collect(DISTINCT other) AS linkedCustomers
RETURN
  c.customerId AS entityId,
  'Customer' AS entityType,
  c.riskScore AS riskScore,
  ['Multiple accounts: ' + toString(accountCount)] AS riskFactors,
  size(linkedCustomers) AS connectedHighRiskEntities,
  CASE
    WHEN size(linkedCustomers) > 0 THEN ['Shared accounts with ' + toString(size(linkedCustomers)) + ' other customers']
    ELSE []
  END AS suspiciousPatterns
ORDER BY accountCount DESC;

// 4. Shared devices
MATCH (c1:Customer)-[:USES_DEVICE]->(d:Device)<-[:USES_DEVICE]-(c2:Customer)
WHERE c1 <> c2
WITH d, collect(DISTINCT c1) + collect(DISTINCT c2) AS customers
WHERE size(customers) > 1
UNWIND customers AS c
WITH c, count(DISTINCT d) AS sharedDeviceCount
RETURN
  c.customerId AS entityId,
  'Customer' AS entityType,
  c.riskScore + (sharedDeviceCount * 10) AS riskScore,
  ['Shared devices with other customers'] AS riskFactors,
  sharedDeviceCount AS connectedHighRiskEntities,
  ['Uses ' + toString(sharedDeviceCount) + ' device(s) shared with other customers'] AS suspiciousPatterns
ORDER BY sharedDeviceCount DESC;

// 5. High-frequency transfers in a 24-hour window
MATCH (a:Account)-[:MAKES_TRANSACTION]->(trans:Transaction)-[:TRANSFER_TO]->(target:Account)
WHERE datetime(trans.timestamp) > datetime() - duration({hours: 24})
WITH a, count(trans) AS transferCount, sum(trans.amount) AS totalAmount
WHERE transferCount >= 5
RETURN
  a.accountId AS entityId,
  'Account' AS entityType,
  CASE
    WHEN transferCount >= 10 THEN 90
    WHEN transferCount >= 7 THEN 75
    ELSE 60
  END AS riskScore,
  ['High frequency transfers: ' + toString(transferCount) + ' in 24 hours'] AS riskFactors,
  transferCount AS connectedHighRiskEntities,
  ['Total amount transferred: LSL ' + toString(totalAmount)] AS suspiciousPatterns
ORDER BY transferCount DESC;

// 6. Connections to flagged entities within three hops
MATCH (c:Customer)-[*1..3]-(flagged)
WHERE (flagged:Customer OR flagged:Account OR flagged:Device OR flagged:Transaction)
  AND flagged.isFlagged = true
  AND c.isFlagged = false
WITH c, collect(DISTINCT flagged) AS flaggedEntities, count(DISTINCT flagged) AS flaggedCount
WHERE flaggedCount > 0
RETURN
  c.customerId AS entityId,
  'Customer' AS entityType,
  c.riskScore + (flaggedCount * 15) AS riskScore,
  ['Connected to ' + toString(flaggedCount) + ' flagged entities'] AS riskFactors,
  flaggedCount AS connectedHighRiskEntities,
  ['Review connections for potential fraud network'] AS suspiciousPatterns
ORDER BY flaggedCount DESC;

// 7. Unusual transaction amounts
MATCH (a:Account)-[:MAKES_TRANSACTION]->(t:Transaction)
WITH a, avg(t.amount) AS avgAmount, stDev(t.amount) AS stdAmount, collect(t) AS transactions
WHERE stdAmount > 0
UNWIND transactions AS t
WITH t, a, avgAmount, stdAmount
WHERE abs(t.amount - avgAmount) > (2 * stdAmount)
RETURN
  t.transactionId AS entityId,
  'Transaction' AS entityType,
  CASE
    WHEN t.amount > avgAmount + (3 * stdAmount) THEN 95
    WHEN t.amount > avgAmount + (2 * stdAmount) THEN 75
    ELSE 60
  END AS riskScore,
  ['Unusual amount: LSL ' + toString(t.amount) + ' (avg: LSL ' + toString(round(avgAmount, 2)) + ')'] AS riskFactors,
  0 AS connectedHighRiskEntities,
  ['Deviation: ' + toString(round(abs(t.amount - avgAmount) / stdAmount, 2)) + ' standard deviations'] AS suspiciousPatterns
ORDER BY riskScore DESC
LIMIT 50;

// 8. Velocity abuse in ten minutes
MATCH (a:Account)-[:MAKES_TRANSACTION]->(t:Transaction)
WITH a, t
ORDER BY t.timestamp
WITH a, collect(t) AS transactions
UNWIND range(0, size(transactions) - 3) AS i
WITH a, [j IN range(i, i + 2) | transactions[j]] AS window
WHERE duration.between(datetime(window[0].timestamp), datetime(window[2].timestamp)).minutes <= 10
WITH a, count(*) AS velocityViolations, reduce(total = 0, t IN window | total + coalesce(t.amount, 0)) AS totalAmount
WHERE velocityViolations > 0
RETURN
  a.accountId AS entityId,
  'Account' AS entityType,
  85 AS riskScore,
  ['Velocity abuse: ' + toString(velocityViolations) + ' rapid transaction sequences'] AS riskFactors,
  velocityViolations AS connectedHighRiskEntities,
  ['Total rapid transaction amount: LSL ' + toString(totalAmount)] AS suspiciousPatterns
ORDER BY velocityViolations DESC
LIMIT 50;

// 9. Network graph view for high-risk or flagged entities
MATCH (n)-[r]-(m)
WHERE (n:Customer OR n:Account OR n:Transaction OR n:Device)
  AND (m:Customer OR m:Account OR m:Transaction OR m:Device)
  AND (n.isFlagged = true OR n.riskScore >= 60 OR m.isFlagged = true OR m.riskScore >= 60)
RETURN n, r, m
LIMIT 200;

// 10. Transaction flow summary
MATCH (source:Account)-[:MAKES_TRANSACTION]->(t:Transaction)-[:TRANSFER_TO]->(target:Account)
WITH source, target, collect(t) AS transactions
RETURN
  source.accountNumber AS sourceAccount,
  target.accountNumber AS targetAccount,
  reduce(total = 0, t IN transactions | total + t.amount) AS totalAmount,
  size(transactions) AS transactionCount,
  reduce(total = 0, t IN transactions | total + t.amount) / size(transactions) AS averageAmount,
  reduce(maxRisk = 0, t IN transactions | CASE WHEN t.riskScore > maxRisk THEN t.riskScore ELSE maxRisk END) AS riskScore
ORDER BY totalAmount DESC
LIMIT 50;

// 11. Auto-flag high-risk entities
MATCH (n)
WHERE (n:Customer OR n:Account OR n:Transaction)
  AND n.riskScore >= 70
  AND n.isFlagged = false
SET n.isFlagged = true,
    n.flagReason = 'Auto-flagged: Risk score exceeded threshold (' + toString(n.riskScore) + ')'
RETURN count(n) AS flaggedCount;
