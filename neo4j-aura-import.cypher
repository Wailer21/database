// Neo4j Aura schema import for Fraud Detection and Risk Monitoring System
// This file creates only constraints and indexes. It does not insert records.

CREATE CONSTRAINT customer_id IF NOT EXISTS
FOR (c:Customer) REQUIRE c.customerId IS UNIQUE;

CREATE CONSTRAINT account_id IF NOT EXISTS
FOR (a:Account) REQUIRE a.accountId IS UNIQUE;

CREATE CONSTRAINT transaction_id IF NOT EXISTS
FOR (t:Transaction) REQUIRE t.transactionId IS UNIQUE;

CREATE CONSTRAINT device_id IF NOT EXISTS
FOR (d:Device) REQUIRE d.deviceId IS UNIQUE;

CREATE CONSTRAINT location_id IF NOT EXISTS
FOR (l:Location) REQUIRE l.locationId IS UNIQUE;

CREATE CONSTRAINT alert_id IF NOT EXISTS
FOR (a:FraudAlert) REQUIRE a.alertId IS UNIQUE;

CREATE INDEX customer_risk IF NOT EXISTS
FOR (c:Customer) ON (c.riskScore);

CREATE INDEX transaction_flagged IF NOT EXISTS
FOR (t:Transaction) ON (t.isFlagged);

CREATE INDEX transaction_timestamp IF NOT EXISTS
FOR (t:Transaction) ON (t.timestamp);

CREATE INDEX account_risk IF NOT EXISTS
FOR (a:Account) ON (a.riskScore);

CREATE INDEX alert_status IF NOT EXISTS
FOR (a:FraudAlert) ON (a.status);

CREATE INDEX alert_timestamp IF NOT EXISTS
FOR (a:FraudAlert) ON (a.timestamp);
