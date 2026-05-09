// Sample dataset for the Datamak Technologies FraudGuard assignment.
// Run neo4j-aura-import.cypher first so constraints and indexes exist.
// The dataset uses Lesotho-context customers, LSL currency, and fraud patterns required by the brief.

MERGE (c1:Customer {customerId: 'CUST-LS-001'})
SET c1.name = 'Mpho Mokoena',
    c1.email = 'mpho.mokoena@datamak.example',
    c1.phone = '+26650010001',
    c1.dateOfBirth = '1988-04-12',
    c1.registrationDate = '2025-01-15',
    c1.riskScore = 24,
    c1.isFlagged = false;

MERGE (c2:Customer {customerId: 'CUST-LS-002'})
SET c2.name = 'Lerato Letsie',
    c2.email = 'lerato.letsie@datamak.example',
    c2.phone = '+26650010002',
    c2.dateOfBirth = '1992-08-03',
    c2.registrationDate = '2025-02-08',
    c2.riskScore = 83,
    c2.isFlagged = true,
    c2.flagReason = 'Shared device and high-frequency transfer pattern';

MERGE (c3:Customer {customerId: 'CUST-LS-003'})
SET c3.name = 'Thabo Mohapi',
    c3.email = 'thabo.mohapi@datamak.example',
    c3.phone = '+26650010003',
    c3.dateOfBirth = '1984-11-21',
    c3.registrationDate = '2025-03-18',
    c3.riskScore = 76,
    c3.isFlagged = true,
    c3.flagReason = 'Shared account and flagged network connection';

MERGE (c4:Customer {customerId: 'CUST-LS-004'})
SET c4.name = 'Lineo Mokhethi',
    c4.email = 'lineo.mokhethi@datamak.example',
    c4.phone = '+26650010004',
    c4.dateOfBirth = '1996-01-09',
    c4.registrationDate = '2025-04-02',
    c4.riskScore = 46,
    c4.isFlagged = false;

MERGE (c5:Customer {customerId: 'CUST-LS-005'})
SET c5.name = 'Teboho Rantsho',
    c5.email = 'teboho.rantsho@datamak.example',
    c5.phone = '+26650010005',
    c5.dateOfBirth = '1979-06-30',
    c5.registrationDate = '2025-05-11',
    c5.riskScore = 91,
    c5.isFlagged = true,
    c5.flagReason = 'Unusual transfer amount and flagged destination account';

MERGE (c6:Customer {customerId: 'CUST-LS-006'})
SET c6.name = 'Palesa Ramokhele',
    c6.email = 'palesa.ramokhele@datamak.example',
    c6.phone = '+26650010006',
    c6.dateOfBirth = '1990-09-16',
    c6.registrationDate = '2025-06-19',
    c6.riskScore = 68,
    c6.isFlagged = false;

MERGE (c7:Customer {customerId: 'CUST-LS-007'})
SET c7.name = 'Neo Mothibi',
    c7.email = 'neo.mothibi@datamak.example',
    c7.phone = '+26650010007',
    c7.dateOfBirth = '1986-12-02',
    c7.registrationDate = '2025-07-03',
    c7.riskScore = 34,
    c7.isFlagged = false;

MERGE (c8:Customer {customerId: 'CUST-LS-008'})
SET c8.name = 'Kabelo Lephoto',
    c8.email = 'kabelo.lephoto@datamak.example',
    c8.phone = '+26650010008',
    c8.dateOfBirth = '1998-02-25',
    c8.registrationDate = '2025-08-14',
    c8.riskScore = 72,
    c8.isFlagged = false;

MERGE (a1:Account {accountId: 'ACC-LS-001'})
SET a1.accountNumber = 'LS100000001', a1.accountType = 'checking', a1.balance = 14250.50, a1.currency = 'LSL', a1.status = 'active', a1.openedDate = '2025-01-16', a1.riskLevel = 'low', a1.riskScore = 20, a1.isFlagged = false;
MERGE (a2:Account {accountId: 'ACC-LS-002'})
SET a2.accountNumber = 'LS100000002', a2.accountType = 'checking', a2.balance = 2200.00, a2.currency = 'LSL', a2.status = 'active', a2.openedDate = '2025-02-09', a2.riskLevel = 'high', a2.riskScore = 88, a2.isFlagged = true;
MERGE (a3:Account {accountId: 'ACC-LS-003'})
SET a3.accountNumber = 'LS100000003', a3.accountType = 'savings', a3.balance = 715.25, a3.currency = 'LSL', a3.status = 'active', a3.openedDate = '2025-02-10', a3.riskLevel = 'critical', a3.riskScore = 92, a3.isFlagged = true;
MERGE (a4:Account {accountId: 'ACC-LS-004'})
SET a4.accountNumber = 'LS100000004', a4.accountType = 'checking', a4.balance = 5320.75, a4.currency = 'LSL', a4.status = 'active', a4.openedDate = '2025-03-20', a4.riskLevel = 'high', a4.riskScore = 74, a4.isFlagged = false;
MERGE (a5:Account {accountId: 'ACC-LS-005'})
SET a5.accountNumber = 'LS100000005', a5.accountType = 'credit', a5.balance = 18000.00, a5.currency = 'LSL', a5.status = 'active', a5.openedDate = '2025-04-04', a5.riskLevel = 'medium', a5.riskScore = 52, a5.isFlagged = false;
MERGE (a6:Account {accountId: 'ACC-LS-006'})
SET a6.accountNumber = 'LS100000006', a6.accountType = 'checking', a6.balance = 955.00, a6.currency = 'LSL', a6.status = 'suspended', a6.openedDate = '2025-05-12', a6.riskLevel = 'critical', a6.riskScore = 96, a6.isFlagged = true;
MERGE (a7:Account {accountId: 'ACC-LS-007'})
SET a7.accountNumber = 'LS100000007', a7.accountType = 'checking', a7.balance = 4200.00, a7.currency = 'LSL', a7.status = 'active', a7.openedDate = '2025-06-20', a7.riskLevel = 'medium', a7.riskScore = 61, a7.isFlagged = false;
MERGE (a8:Account {accountId: 'ACC-LS-008'})
SET a8.accountNumber = 'LS100000008', a8.accountType = 'savings', a8.balance = 9800.00, a8.currency = 'LSL', a8.status = 'active', a8.openedDate = '2025-06-21', a8.riskLevel = 'medium', a8.riskScore = 55, a8.isFlagged = false;
MERGE (a9:Account {accountId: 'ACC-LS-009'})
SET a9.accountNumber = 'LS100000009', a9.accountType = 'checking', a9.balance = 3300.00, a9.currency = 'LSL', a9.status = 'active', a9.openedDate = '2025-06-22', a9.riskLevel = 'high', a9.riskScore = 73, a9.isFlagged = false;
MERGE (a10:Account {accountId: 'ACC-LS-010'})
SET a10.accountNumber = 'LS100000010', a10.accountType = 'investment', a10.balance = 45500.00, a10.currency = 'LSL', a10.status = 'active', a10.openedDate = '2025-07-04', a10.riskLevel = 'low', a10.riskScore = 28, a10.isFlagged = false;
MERGE (a11:Account {accountId: 'ACC-LS-011'})
SET a11.accountNumber = 'LS100000011', a11.accountType = 'checking', a11.balance = 1180.00, a11.currency = 'LSL', a11.status = 'active', a11.openedDate = '2025-08-15', a11.riskLevel = 'high', a11.riskScore = 79, a11.isFlagged = false;

MERGE (d1:Device {deviceId: 'DEV-LS-001'})
SET d1.deviceType = 'mobile', d1.fingerprint = 'ls-mobile-001', d1.ipAddress = '196.10.10.21', d1.userAgent = 'Android Chrome', d1.lastSeen = '2026-05-05T08:20:00', d1.isTrusted = true, d1.isFlagged = false, d1.riskScore = 15;
MERGE (d2:Device {deviceId: 'DEV-LS-002'})
SET d2.deviceType = 'desktop', d2.fingerprint = 'ls-shared-002', d2.ipAddress = '196.10.55.88', d2.userAgent = 'Windows Chrome', d2.lastSeen = '2026-05-05T08:35:00', d2.isTrusted = false, d2.isFlagged = true, d2.riskScore = 85;
MERGE (d3:Device {deviceId: 'DEV-LS-003'})
SET d3.deviceType = 'mobile', d3.fingerprint = 'ls-mobile-003', d3.ipAddress = '41.77.120.45', d3.userAgent = 'iOS Safari', d3.lastSeen = '2026-05-04T22:10:00', d3.isTrusted = false, d3.isFlagged = false, d3.riskScore = 58;
MERGE (d4:Device {deviceId: 'DEV-LS-004'})
SET d4.deviceType = 'tablet', d4.fingerprint = 'ls-tablet-004', d4.ipAddress = '102.220.12.19', d4.userAgent = 'Android Tablet', d4.lastSeen = '2026-05-03T18:10:00', d4.isTrusted = true, d4.isFlagged = false, d4.riskScore = 18;

MERGE (l1:Location {locationId: 'LOC-LS-001'})
SET l1.country = 'Lesotho', l1.city = 'Maseru', l1.latitude = -29.3151, l1.longitude = 27.4869, l1.ipRange = '196.10.10.0/24', l1.riskLevel = 'low';
MERGE (l2:Location {locationId: 'LOC-LS-002'})
SET l2.country = 'Lesotho', l2.city = 'Mafeteng', l2.latitude = -29.8220, l2.longitude = 27.2374, l2.ipRange = '196.10.55.0/24', l2.riskLevel = 'high';
MERGE (l3:Location {locationId: 'LOC-LS-003'})
SET l3.country = 'Lesotho', l3.city = 'Leribe', l3.latitude = -28.8718, l3.longitude = 28.0450, l3.ipRange = '41.77.120.0/24', l3.riskLevel = 'medium';
MERGE (l4:Location {locationId: 'LOC-LS-004'})
SET l4.country = 'South Africa', l4.city = 'Johannesburg', l4.latitude = -26.2041, l4.longitude = 28.0473, l4.ipRange = '102.220.12.0/24', l4.riskLevel = 'high';

MATCH (c1:Customer {customerId: 'CUST-LS-001'}), (a1:Account {accountId: 'ACC-LS-001'}) MERGE (c1)-[:OWNS {since: '2025-01-16', isPrimary: true}]->(a1);
MATCH (c2:Customer {customerId: 'CUST-LS-002'}), (a2:Account {accountId: 'ACC-LS-002'}) MERGE (c2)-[:OWNS {since: '2025-02-09', isPrimary: true}]->(a2);
MATCH (c2:Customer {customerId: 'CUST-LS-002'}), (a3:Account {accountId: 'ACC-LS-003'}) MERGE (c2)-[:OWNS {since: '2025-02-10', isPrimary: false}]->(a3);
MATCH (c3:Customer {customerId: 'CUST-LS-003'}), (a3:Account {accountId: 'ACC-LS-003'}) MERGE (c3)-[:OWNS {since: '2025-03-01', isPrimary: false}]->(a3);
MATCH (c3:Customer {customerId: 'CUST-LS-003'}), (a4:Account {accountId: 'ACC-LS-004'}) MERGE (c3)-[:OWNS {since: '2025-03-20', isPrimary: true}]->(a4);
MATCH (c4:Customer {customerId: 'CUST-LS-004'}), (a5:Account {accountId: 'ACC-LS-005'}) MERGE (c4)-[:OWNS {since: '2025-04-04', isPrimary: true}]->(a5);
MATCH (c5:Customer {customerId: 'CUST-LS-005'}), (a6:Account {accountId: 'ACC-LS-006'}) MERGE (c5)-[:OWNS {since: '2025-05-12', isPrimary: true}]->(a6);
MATCH (c6:Customer {customerId: 'CUST-LS-006'}), (a7:Account {accountId: 'ACC-LS-007'}) MERGE (c6)-[:OWNS {since: '2025-06-20', isPrimary: true}]->(a7);
MATCH (c6:Customer {customerId: 'CUST-LS-006'}), (a8:Account {accountId: 'ACC-LS-008'}) MERGE (c6)-[:OWNS {since: '2025-06-21', isPrimary: false}]->(a8);
MATCH (c6:Customer {customerId: 'CUST-LS-006'}), (a9:Account {accountId: 'ACC-LS-009'}) MERGE (c6)-[:OWNS {since: '2025-06-22', isPrimary: false}]->(a9);
MATCH (c7:Customer {customerId: 'CUST-LS-007'}), (a10:Account {accountId: 'ACC-LS-010'}) MERGE (c7)-[:OWNS {since: '2025-07-04', isPrimary: true}]->(a10);
MATCH (c8:Customer {customerId: 'CUST-LS-008'}), (a11:Account {accountId: 'ACC-LS-011'}) MERGE (c8)-[:OWNS {since: '2025-08-15', isPrimary: true}]->(a11);

MATCH (c1:Customer {customerId: 'CUST-LS-001'}), (d1:Device {deviceId: 'DEV-LS-001'}) MERGE (c1)-[:USES_DEVICE {firstUsed: '2025-01-16', lastUsed: '2026-05-05T08:20:00', loginCount: 42}]->(d1);
MATCH (c2:Customer {customerId: 'CUST-LS-002'}), (d2:Device {deviceId: 'DEV-LS-002'}) MERGE (c2)-[:USES_DEVICE {firstUsed: '2025-02-09', lastUsed: '2026-05-05T08:35:00', loginCount: 28}]->(d2);
MATCH (c3:Customer {customerId: 'CUST-LS-003'}), (d2:Device {deviceId: 'DEV-LS-002'}) MERGE (c3)-[:USES_DEVICE {firstUsed: '2025-03-20', lastUsed: '2026-05-05T08:34:00', loginCount: 16}]->(d2);
MATCH (c5:Customer {customerId: 'CUST-LS-005'}), (d2:Device {deviceId: 'DEV-LS-002'}) MERGE (c5)-[:USES_DEVICE {firstUsed: '2025-05-12', lastUsed: '2026-05-05T08:32:00', loginCount: 11}]->(d2);
MATCH (c4:Customer {customerId: 'CUST-LS-004'}), (d3:Device {deviceId: 'DEV-LS-003'}) MERGE (c4)-[:USES_DEVICE {firstUsed: '2025-04-04', lastUsed: '2026-05-04T22:10:00', loginCount: 19}]->(d3);
MATCH (c6:Customer {customerId: 'CUST-LS-006'}), (d4:Device {deviceId: 'DEV-LS-004'}) MERGE (c6)-[:USES_DEVICE {firstUsed: '2025-06-20', lastUsed: '2026-05-03T18:10:00', loginCount: 8}]->(d4);
MATCH (c8:Customer {customerId: 'CUST-LS-008'}), (d2:Device {deviceId: 'DEV-LS-002'}) MERGE (c8)-[:USES_DEVICE {firstUsed: '2025-08-15', lastUsed: '2026-05-05T08:31:00', loginCount: 7}]->(d2);

UNWIND [
  ['TXN-LS-001', 250.00, 'transfer', '2026-05-05T07:00:00', 'completed', 'Normal transfer', 22, false, null],
  ['TXN-LS-002', 4750.00, 'transfer', '2026-05-05T07:04:00', 'flagged', 'Rapid transfer sequence', 82, true, 'Velocity threshold exceeded'],
  ['TXN-LS-003', 4950.00, 'transfer', '2026-05-05T07:08:00', 'flagged', 'Rapid transfer sequence', 86, true, 'Velocity threshold exceeded'],
  ['TXN-LS-004', 5100.00, 'transfer', '2026-05-05T07:11:00', 'flagged', 'Rapid transfer sequence', 89, true, 'Velocity threshold exceeded'],
  ['TXN-LS-005', 6200.00, 'transfer', '2026-05-05T07:17:00', 'flagged', 'High-frequency transfer', 78, true, 'High transfer frequency'],
  ['TXN-LS-006', 5900.00, 'transfer', '2026-05-05T07:24:00', 'flagged', 'High-frequency transfer', 77, true, 'High transfer frequency'],
  ['TXN-LS-007', 62500.00, 'transfer', '2026-05-04T19:30:00', 'flagged', 'Unusually large transfer', 96, true, 'Amount far above account history'],
  ['TXN-LS-008', 700.00, 'payment', '2026-05-04T12:10:00', 'completed', 'Merchant payment', 35, false, null],
  ['TXN-LS-009', 880.00, 'transfer', '2026-05-03T10:15:00', 'completed', 'Baseline transfer', 28, false, null],
  ['TXN-LS-010', 920.00, 'transfer', '2026-05-02T10:15:00', 'completed', 'Baseline transfer', 30, false, null],
  ['TXN-LS-011', 860.00, 'transfer', '2026-05-01T10:15:00', 'completed', 'Baseline transfer', 27, false, null],
  ['TXN-LS-012', 910.00, 'transfer', '2026-04-30T10:15:00', 'completed', 'Baseline transfer', 29, false, null],
  ['TXN-LS-013', 1200.00, 'deposit', '2026-05-04T09:00:00', 'completed', 'Salary deposit', 12, false, null],
  ['TXN-LS-014', 3300.00, 'withdrawal', '2026-05-03T16:45:00', 'completed', 'Cash withdrawal', 44, false, null],
  ['TXN-LS-015', 8100.00, 'transfer', '2026-05-05T06:30:00', 'flagged', 'Transfer to flagged account', 80, true, 'Flagged destination account'],
  ['TXN-LS-016', 1500.00, 'refund', '2026-05-02T14:15:00', 'completed', 'Refund received', 18, false, null]
] AS row
MERGE (t:Transaction {transactionId: row[0]})
SET t.amount = row[1],
    t.currency = 'LSL',
    t.type = row[2],
    t.timestamp = row[3],
    t.status = row[4],
    t.description = row[5],
    t.riskScore = row[6],
    t.isFlagged = row[7],
    t.flagReason = row[8];

MATCH (a1:Account {accountId: 'ACC-LS-001'}), (t1:Transaction {transactionId: 'TXN-LS-001'}), (a5:Account {accountId: 'ACC-LS-005'}), (l1:Location {locationId: 'LOC-LS-001'})
MERGE (a1)-[:MAKES_TRANSACTION {timestamp: t1.timestamp}]->(t1) MERGE (t1)-[:TRANSFER_TO {amount: t1.amount, timestamp: t1.timestamp}]->(a5) MERGE (t1)-[:OCCURRED_AT {timestamp: t1.timestamp, ipAddress: '196.10.10.21'}]->(l1);
MATCH (a2:Account {accountId: 'ACC-LS-002'}), (t2:Transaction {transactionId: 'TXN-LS-002'}), (a6:Account {accountId: 'ACC-LS-006'}), (l2:Location {locationId: 'LOC-LS-002'})
MERGE (a2)-[:MAKES_TRANSACTION {timestamp: t2.timestamp}]->(t2) MERGE (t2)-[:TRANSFER_TO {amount: t2.amount, timestamp: t2.timestamp}]->(a6) MERGE (t2)-[:OCCURRED_AT {timestamp: t2.timestamp, ipAddress: '196.10.55.88'}]->(l2);
MATCH (a2:Account {accountId: 'ACC-LS-002'}), (t3:Transaction {transactionId: 'TXN-LS-003'}), (a3:Account {accountId: 'ACC-LS-003'}), (l2:Location {locationId: 'LOC-LS-002'})
MERGE (a2)-[:MAKES_TRANSACTION {timestamp: t3.timestamp}]->(t3) MERGE (t3)-[:TRANSFER_TO {amount: t3.amount, timestamp: t3.timestamp}]->(a3) MERGE (t3)-[:OCCURRED_AT {timestamp: t3.timestamp, ipAddress: '196.10.55.88'}]->(l2);
MATCH (a2:Account {accountId: 'ACC-LS-002'}), (t4:Transaction {transactionId: 'TXN-LS-004'}), (a4:Account {accountId: 'ACC-LS-004'}), (l2:Location {locationId: 'LOC-LS-002'})
MERGE (a2)-[:MAKES_TRANSACTION {timestamp: t4.timestamp}]->(t4) MERGE (t4)-[:TRANSFER_TO {amount: t4.amount, timestamp: t4.timestamp}]->(a4) MERGE (t4)-[:OCCURRED_AT {timestamp: t4.timestamp, ipAddress: '196.10.55.88'}]->(l2);
MATCH (a2:Account {accountId: 'ACC-LS-002'}), (t5:Transaction {transactionId: 'TXN-LS-005'}), (a7:Account {accountId: 'ACC-LS-007'}), (l2:Location {locationId: 'LOC-LS-002'})
MERGE (a2)-[:MAKES_TRANSACTION {timestamp: t5.timestamp}]->(t5) MERGE (t5)-[:TRANSFER_TO {amount: t5.amount, timestamp: t5.timestamp}]->(a7) MERGE (t5)-[:OCCURRED_AT {timestamp: t5.timestamp, ipAddress: '196.10.55.88'}]->(l2);
MATCH (a2:Account {accountId: 'ACC-LS-002'}), (t6:Transaction {transactionId: 'TXN-LS-006'}), (a8:Account {accountId: 'ACC-LS-008'}), (l2:Location {locationId: 'LOC-LS-002'})
MERGE (a2)-[:MAKES_TRANSACTION {timestamp: t6.timestamp}]->(t6) MERGE (t6)-[:TRANSFER_TO {amount: t6.amount, timestamp: t6.timestamp}]->(a8) MERGE (t6)-[:OCCURRED_AT {timestamp: t6.timestamp, ipAddress: '196.10.55.88'}]->(l2);
MATCH (a6:Account {accountId: 'ACC-LS-006'}), (t7:Transaction {transactionId: 'TXN-LS-007'}), (a3:Account {accountId: 'ACC-LS-003'}), (l4:Location {locationId: 'LOC-LS-004'})
MERGE (a6)-[:MAKES_TRANSACTION {timestamp: t7.timestamp}]->(t7) MERGE (t7)-[:TRANSFER_TO {amount: t7.amount, timestamp: t7.timestamp}]->(a3) MERGE (t7)-[:OCCURRED_AT {timestamp: t7.timestamp, ipAddress: '102.220.12.19'}]->(l4);
MATCH (a5:Account {accountId: 'ACC-LS-005'}), (t8:Transaction {transactionId: 'TXN-LS-008'}), (a1:Account {accountId: 'ACC-LS-001'}), (l1:Location {locationId: 'LOC-LS-001'})
MERGE (a5)-[:MAKES_TRANSACTION {timestamp: t8.timestamp}]->(t8) MERGE (t8)-[:TRANSFER_TO {amount: t8.amount, timestamp: t8.timestamp}]->(a1) MERGE (t8)-[:OCCURRED_AT {timestamp: t8.timestamp, ipAddress: '196.10.10.21'}]->(l1);
MATCH (a6:Account {accountId: 'ACC-LS-006'}), (t9:Transaction {transactionId: 'TXN-LS-009'}), (a1:Account {accountId: 'ACC-LS-001'}), (l3:Location {locationId: 'LOC-LS-003'})
MERGE (a6)-[:MAKES_TRANSACTION {timestamp: t9.timestamp}]->(t9) MERGE (t9)-[:TRANSFER_TO {amount: t9.amount, timestamp: t9.timestamp}]->(a1) MERGE (t9)-[:OCCURRED_AT {timestamp: t9.timestamp, ipAddress: '41.77.120.45'}]->(l3);
MATCH (a6:Account {accountId: 'ACC-LS-006'}), (t10:Transaction {transactionId: 'TXN-LS-010'}), (a1:Account {accountId: 'ACC-LS-001'}), (l3:Location {locationId: 'LOC-LS-003'})
MERGE (a6)-[:MAKES_TRANSACTION {timestamp: t10.timestamp}]->(t10) MERGE (t10)-[:TRANSFER_TO {amount: t10.amount, timestamp: t10.timestamp}]->(a1) MERGE (t10)-[:OCCURRED_AT {timestamp: t10.timestamp, ipAddress: '41.77.120.45'}]->(l3);
MATCH (a6:Account {accountId: 'ACC-LS-006'}), (t11:Transaction {transactionId: 'TXN-LS-011'}), (a1:Account {accountId: 'ACC-LS-001'}), (l3:Location {locationId: 'LOC-LS-003'})
MERGE (a6)-[:MAKES_TRANSACTION {timestamp: t11.timestamp}]->(t11) MERGE (t11)-[:TRANSFER_TO {amount: t11.amount, timestamp: t11.timestamp}]->(a1) MERGE (t11)-[:OCCURRED_AT {timestamp: t11.timestamp, ipAddress: '41.77.120.45'}]->(l3);
MATCH (a6:Account {accountId: 'ACC-LS-006'}), (t12:Transaction {transactionId: 'TXN-LS-012'}), (a1:Account {accountId: 'ACC-LS-001'}), (l3:Location {locationId: 'LOC-LS-003'})
MERGE (a6)-[:MAKES_TRANSACTION {timestamp: t12.timestamp}]->(t12) MERGE (t12)-[:TRANSFER_TO {amount: t12.amount, timestamp: t12.timestamp}]->(a1) MERGE (t12)-[:OCCURRED_AT {timestamp: t12.timestamp, ipAddress: '41.77.120.45'}]->(l3);
MATCH (a10:Account {accountId: 'ACC-LS-010'}), (t13:Transaction {transactionId: 'TXN-LS-013'}), (a1:Account {accountId: 'ACC-LS-001'}), (l1:Location {locationId: 'LOC-LS-001'})
MERGE (a10)-[:MAKES_TRANSACTION {timestamp: t13.timestamp}]->(t13) MERGE (t13)-[:TRANSFER_TO {amount: t13.amount, timestamp: t13.timestamp}]->(a1) MERGE (t13)-[:OCCURRED_AT {timestamp: t13.timestamp, ipAddress: '196.10.10.21'}]->(l1);
MATCH (a11:Account {accountId: 'ACC-LS-011'}), (t14:Transaction {transactionId: 'TXN-LS-014'}), (a4:Account {accountId: 'ACC-LS-004'}), (l4:Location {locationId: 'LOC-LS-004'})
MERGE (a11)-[:MAKES_TRANSACTION {timestamp: t14.timestamp}]->(t14) MERGE (t14)-[:TRANSFER_TO {amount: t14.amount, timestamp: t14.timestamp}]->(a4) MERGE (t14)-[:OCCURRED_AT {timestamp: t14.timestamp, ipAddress: '102.220.12.19'}]->(l4);
MATCH (a11:Account {accountId: 'ACC-LS-011'}), (t15:Transaction {transactionId: 'TXN-LS-015'}), (a3:Account {accountId: 'ACC-LS-003'}), (l2:Location {locationId: 'LOC-LS-002'})
MERGE (a11)-[:MAKES_TRANSACTION {timestamp: t15.timestamp}]->(t15) MERGE (t15)-[:TRANSFER_TO {amount: t15.amount, timestamp: t15.timestamp}]->(a3) MERGE (t15)-[:OCCURRED_AT {timestamp: t15.timestamp, ipAddress: '196.10.55.88'}]->(l2);
MATCH (a7:Account {accountId: 'ACC-LS-007'}), (t16:Transaction {transactionId: 'TXN-LS-016'}), (a10:Account {accountId: 'ACC-LS-010'}), (l1:Location {locationId: 'LOC-LS-001'})
MERGE (a7)-[:MAKES_TRANSACTION {timestamp: t16.timestamp}]->(t16) MERGE (t16)-[:TRANSFER_TO {amount: t16.amount, timestamp: t16.timestamp}]->(a10) MERGE (t16)-[:OCCURRED_AT {timestamp: t16.timestamp, ipAddress: '196.10.10.21'}]->(l1);

MERGE (fa1:FraudAlert {alertId: 'ALERT-LS-001'})
SET fa1.severity = 'critical', fa1.type = 'velocity-abuse', fa1.description = 'Account ACC-LS-002 made multiple transfers within a short period', fa1.entities = ['ACC-LS-002', 'TXN-LS-002', 'TXN-LS-003', 'TXN-LS-004'], fa1.timestamp = '2026-05-05T07:12:00', fa1.status = 'new';
MERGE (fa2:FraudAlert {alertId: 'ALERT-LS-002'})
SET fa2.severity = 'high', fa2.type = 'shared-device', fa2.description = 'Device DEV-LS-002 is shared by multiple high-risk customers', fa2.entities = ['DEV-LS-002', 'CUST-LS-002', 'CUST-LS-003', 'CUST-LS-005', 'CUST-LS-008'], fa2.timestamp = '2026-05-05T08:40:00', fa2.status = 'investigating';
MERGE (fa3:FraudAlert {alertId: 'ALERT-LS-003'})
SET fa3.severity = 'critical', fa3.type = 'unusual-amount', fa3.description = 'Transaction TXN-LS-007 is significantly larger than normal account activity', fa3.entities = ['ACC-LS-006', 'TXN-LS-007'], fa3.timestamp = '2026-05-04T19:35:00', fa3.status = 'new';
MERGE (fa4:FraudAlert {alertId: 'ALERT-LS-004'})
SET fa4.severity = 'high', fa4.type = 'flagged-connection', fa4.description = 'Customer CUST-LS-008 transferred funds to a flagged account', fa4.entities = ['CUST-LS-008', 'ACC-LS-011', 'ACC-LS-003', 'TXN-LS-015'], fa4.timestamp = '2026-05-05T06:35:00', fa4.status = 'new';

MATCH (n)
RETURN labels(n)[0] AS label, count(n) AS total
ORDER BY label;
