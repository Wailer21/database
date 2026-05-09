import { runQuery } from './neo4j'

export async function seedDatabase(): Promise<{ success: boolean; message: string }> {
  try {
    await createSchema()

    return {
      success: true,
      message: 'Database schema initialized successfully',
    }
  } catch (error) {
    console.error('Schema initialization error:', error)
    return {
      success: false,
      message: `Failed to initialize database schema: ${error instanceof Error ? error.message : 'Unknown error'}`,
    }
  }
}

async function createSchema(): Promise<void> {
  await runQuery(`
    CREATE CONSTRAINT customer_id IF NOT EXISTS
    FOR (c:Customer) REQUIRE c.customerId IS UNIQUE
  `)
  await runQuery(`
    CREATE CONSTRAINT account_id IF NOT EXISTS
    FOR (a:Account) REQUIRE a.accountId IS UNIQUE
  `)
  await runQuery(`
    CREATE CONSTRAINT transaction_id IF NOT EXISTS
    FOR (t:Transaction) REQUIRE t.transactionId IS UNIQUE
  `)
  await runQuery(`
    CREATE CONSTRAINT device_id IF NOT EXISTS
    FOR (d:Device) REQUIRE d.deviceId IS UNIQUE
  `)
  await runQuery(`
    CREATE CONSTRAINT location_id IF NOT EXISTS
    FOR (l:Location) REQUIRE l.locationId IS UNIQUE
  `)
  await runQuery(`
    CREATE CONSTRAINT alert_id IF NOT EXISTS
    FOR (a:FraudAlert) REQUIRE a.alertId IS UNIQUE
  `)

  await runQuery('CREATE INDEX customer_risk IF NOT EXISTS FOR (c:Customer) ON (c.riskScore)')
  await runQuery('CREATE INDEX transaction_flagged IF NOT EXISTS FOR (t:Transaction) ON (t.isFlagged)')
  await runQuery('CREATE INDEX transaction_timestamp IF NOT EXISTS FOR (t:Transaction) ON (t.timestamp)')
}

export async function clearDatabase(): Promise<{ success: boolean; message: string }> {
  try {
    await runQuery('MATCH (n) DETACH DELETE n')
    return { success: true, message: 'Database cleared successfully' }
  } catch (error) {
    return {
      success: false,
      message: `Failed to clear database: ${error instanceof Error ? error.message : 'Unknown error'}`,
    }
  }
}
