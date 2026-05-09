# Graph Design: Fraud Detection and Risk Monitoring System

## Purpose

FraudGuard models financial activity as a Neo4j property graph for Datamak Technologies. The design focuses on relationship traversal, fraud pattern detection, and risk monitoring across customers, accounts, transactions, devices, and locations.

## ER-to-Graph Mapping

| Relational/ER Entity | Graph Label | Key Property | Important Properties |
| --- | --- | --- | --- |
| Customer | `Customer` | `customerId` | `name`, `email`, `phone`, `registrationDate`, `riskScore`, `isFlagged`, `flagReason` |
| Account | `Account` | `accountId` | `accountNumber`, `accountType`, `balance`, `currency`, `status`, `riskLevel`, `riskScore`, `isFlagged` |
| Transaction | `Transaction` | `transactionId` | `amount`, `currency`, `type`, `timestamp`, `status`, `description`, `riskScore`, `isFlagged`, `flagReason` |
| Device | `Device` | `deviceId` | `deviceType`, `fingerprint`, `ipAddress`, `userAgent`, `lastSeen`, `isTrusted`, `isFlagged`, `riskScore` |
| Location | `Location` | `locationId` | `country`, `city`, `latitude`, `longitude`, `ipRange`, `riskLevel` |
| Fraud Alert | `FraudAlert` | `alertId` | `severity`, `type`, `description`, `entities`, `timestamp`, `status` |

## Relationship Mapping

| ER Relationship | Graph Relationship | Direction | Properties | Reason |
| --- | --- | --- | --- | --- |
| Customer owns Account | `(:Customer)-[:OWNS]->(:Account)` | Customer to Account | `since`, `isPrimary` | Supports account ownership and shared account analysis. |
| Customer uses Device | `(:Customer)-[:USES_DEVICE]->(:Device)` | Customer to Device | `firstUsed`, `lastUsed`, `loginCount` | Detects identity fraud through shared device usage. |
| Account makes Transaction | `(:Account)-[:MAKES_TRANSACTION]->(:Transaction)` | Account to Transaction | `timestamp` | Supports transaction flow and velocity analysis. |
| Transaction transfers to Account | `(:Transaction)-[:TRANSFER_TO]->(:Account)` | Transaction to Account | `amount`, `timestamp` | Models money movement between accounts. |
| Transaction occurs at Location | `(:Transaction)-[:OCCURRED_AT]->(:Location)` | Transaction to Location | `timestamp`, `ipAddress` | Supports location and IP risk analysis. |

## Graph Schema Summary

```mermaid
graph LR
  Customer["Customer"] -->|OWNS| Account["Account"]
  Customer -->|USES_DEVICE| Device["Device"]
  Account -->|MAKES_TRANSACTION| Transaction["Transaction"]
  Transaction -->|TRANSFER_TO| Account
  Transaction -->|OCCURRED_AT| Location["Location"]
  FraudAlert["FraudAlert"] -.references entity IDs.-> Customer
  FraudAlert -.references entity IDs.-> Account
  FraudAlert -.references entity IDs.-> Transaction
  FraudAlert -.references entity IDs.-> Device
```

## Constraints and Indexes

Unique constraints prevent duplicate core entities:

- `Customer.customerId`
- `Account.accountId`
- `Transaction.transactionId`
- `Device.deviceId`
- `Location.locationId`
- `FraudAlert.alertId`

Indexes improve query performance for monitoring:

- `Customer.riskScore`
- `Account.riskScore`
- `Transaction.isFlagged`
- `Transaction.timestamp`
- `FraudAlert.status`
- `FraudAlert.timestamp`

## Fraud Detection Rules

The system implements the following pattern-based rules:

1. Multiple linked accounts: identifies customers with unusually many owned or shared accounts.
2. Shared devices: identifies devices used by multiple customers.
3. High-frequency transfers: identifies accounts sending many transfers in a short period.
4. Flagged connections: identifies customers connected within one to three hops to flagged entities.
5. Unusual amounts: compares transaction amounts against each account's historical average and standard deviation.
6. Velocity abuse: detects rapid transaction sequences occurring within a configured minute window.
7. Risk auto-flagging: flags customers, accounts, and transactions whose risk score crosses the configured threshold.

## Query Optimization Choices

- Unique constraints are used for all imported node identifiers.
- Time-sensitive rules use indexed `Transaction.timestamp`.
- Flagged transaction lookups use indexed `Transaction.isFlagged`.
- Risk dashboards use independent subqueries so one empty metric does not erase the dashboard result.
- Parameterized Cypher is used by the application to avoid query string injection and support reusable thresholds.

