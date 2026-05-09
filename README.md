# Fraud Detection and Risk Monitoring System

Neo4j-powered fraud monitoring system for Datamak Technologies. The system models customers, accounts, transactions, devices, locations, and fraud alerts as a property graph, then uses Cypher traversals to detect suspicious relationship patterns.

## Main Features

- Dashboard statistics for customers, transactions, alerts, and risk distribution.
- Network graph showing high-risk connected entities.
- Fraud alerts with investigation status updates.
- Risk analysis for multiple accounts, shared devices, high-frequency transfers, velocity abuse, unusual amounts, and connections to flagged entities.
- Schema initialization endpoint for Neo4j constraints and indexes.

## Run Locally

1. Configure the Neo4j Aura connection in `.env.local`:

```env
NEO4J_URI=neo4j+s://b5f8c58f.databases.neo4j.io
NEO4J_USERNAME=b5f8c58f
NEO4J_PASSWORD=<Aura password>
NEO4J_DATABASE=b5f8c58f
AURA_INSTANCEID=b5f8c58f
AURA_INSTANCENAME=FREE
```

2. Install dependencies if needed:

```powershell
npm install
```

3. Build the production app:

```powershell
npm run build
```

4. Start the production server:

```powershell
npm start
```

5. Open the local URL shown by Next.js. Use **Initialize Schema** only when the Aura database needs constraints and indexes created.

## Aura Scripts

Run these scripts in Neo4j Aura Browser when needed:

- `neo4j-aura-import.cypher`: creates constraints and indexes only.
- `neo4j-sample-dataset.cypher`: imports the Lesotho-context sample dataset required for fraud detection scenarios.
- `neo4j-remove-test-data.cypher`: removes previously imported test records by their fixed IDs.

## Project Structure

- `app/api/*`: API endpoints for connection checks, schema initialization, dashboard stats, fraud analysis, alerts, entities, reports, and graph data.
- `components/*`: dashboard panels and visualization components.
- `docs/graph-design.md`: documented graph design and ER-to-graph mapping.
- `docs/implemented-queries.cypher`: standalone Cypher queries used for analysis and risk detection.
- `lib/neo4j.ts`: Neo4j driver setup and result parsing.
- `lib/seed-data.ts`: graph constraints and indexes.
- `lib/fraud-queries.ts`: implemented Cypher analysis functions.
- `neo4j-aura-import.cypher`: Aura-ready schema script.
- `neo4j-sample-dataset.cypher`: sample graph dataset with customers, accounts, devices, locations, transactions, and alerts.
- `neo4j-remove-test-data.cypher`: cleanup script for test records.

## Submission Checks

- Production build passes with TypeScript validation enabled.
- Aura configuration is loaded from `.env.local`.
- Graph design and ER-to-graph mapping are documented in `docs/graph-design.md`.
- Sample dataset is provided in `neo4j-sample-dataset.cypher`.
- Implemented Cypher queries are provided in `docs/implemented-queries.cypher`.
- Dashboard, alerts, network, transactions, and all risk-analysis rules are wired to API data.
- The report is intentionally not included yet and will be completed after implementation review.

## Detection Rules

The system flags high-risk activity when graph patterns indicate:

- Multiple accounts linked to the same customer or shared by customers.
- Shared devices across customers.
- Rapid or high-frequency transfers within a short time window.
- Transfers to or from already flagged entities.
- Unusual amounts compared with an account's historical transaction profile.
- Multi-hop links to flagged customers, accounts, devices, or transactions.
