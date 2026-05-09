// Removes the test records that were previously imported.
// Run this in Neo4j Aura if those records are still present in the database.

MATCH (n)
WHERE n.customerId IN ['CUST-001', 'CUST-002', 'CUST-003', 'CUST-004', 'CUST-005']
   OR n.customerId IN ['CUST-LS-001', 'CUST-LS-002', 'CUST-LS-003', 'CUST-LS-004', 'CUST-LS-005', 'CUST-LS-006', 'CUST-LS-007', 'CUST-LS-008']
   OR n.accountId IN ['ACC-001', 'ACC-002', 'ACC-003', 'ACC-004', 'ACC-005', 'ACC-006']
   OR n.accountId IN ['ACC-LS-001', 'ACC-LS-002', 'ACC-LS-003', 'ACC-LS-004', 'ACC-LS-005', 'ACC-LS-006', 'ACC-LS-007', 'ACC-LS-008', 'ACC-LS-009', 'ACC-LS-010', 'ACC-LS-011']
   OR n.transactionId IN ['TXN-001', 'TXN-002', 'TXN-003', 'TXN-004', 'TXN-005', 'TXN-006']
   OR n.transactionId IN ['TXN-LS-001', 'TXN-LS-002', 'TXN-LS-003', 'TXN-LS-004', 'TXN-LS-005', 'TXN-LS-006', 'TXN-LS-007', 'TXN-LS-008', 'TXN-LS-009', 'TXN-LS-010', 'TXN-LS-011', 'TXN-LS-012', 'TXN-LS-013', 'TXN-LS-014', 'TXN-LS-015', 'TXN-LS-016']
   OR n.deviceId IN ['DEV-001', 'DEV-002', 'DEV-003']
   OR n.deviceId IN ['DEV-LS-001', 'DEV-LS-002', 'DEV-LS-003', 'DEV-LS-004']
   OR n.locationId IN ['LOC-001', 'LOC-002']
   OR n.locationId IN ['LOC-LS-001', 'LOC-LS-002', 'LOC-LS-003', 'LOC-LS-004']
   OR n.alertId IN ['ALERT-001', 'ALERT-002', 'ALERT-003']
   OR n.alertId IN ['ALERT-LS-001', 'ALERT-LS-002', 'ALERT-LS-003', 'ALERT-LS-004']
DETACH DELETE n;

MATCH (n)
RETURN labels(n)[0] AS label, count(n) AS total
ORDER BY label;
