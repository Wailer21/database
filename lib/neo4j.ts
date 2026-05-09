import neo4j, { Driver, Session } from 'neo4j-driver'

const NEO4J_URI = process.env.NEO4J_URI || 'neo4j+s://b5f8c58f.databases.neo4j.io'
const NEO4J_USER = process.env.NEO4J_USERNAME || process.env.NEO4J_USER || 'b5f8c58f'
const NEO4J_PASSWORD = process.env.NEO4J_PASSWORD || '8T5kY4N1DTV2lsVRvfFJM7GIRKVT4NgvbI3SkeqUQ6g'
const NEO4J_DATABASE = process.env.NEO4J_DATABASE || 'b5f8c58f'

let driver: Driver | null = null

export function getDriver(): Driver {
  if (!driver) {
    driver = neo4j.driver(
      NEO4J_URI,
      neo4j.auth.basic(NEO4J_USER, NEO4J_PASSWORD),
      {
        maxConnectionPoolSize: 50,
        connectionTimeout: 30000,
      }
    )
  }
  return driver
}

export function getSession(): Session {
  return getDriver().session(NEO4J_DATABASE ? { database: NEO4J_DATABASE } : undefined)
}

export async function closeDriver(): Promise<void> {
  if (driver) {
    await driver.close()
    driver = null
  }
}

export async function runQuery<T>(
  cypher: string,
  params: Record<string, unknown> = {}
): Promise<T[]> {
  const session = getSession()
  try {
    const result = await session.run(cypher, serializeParams(params))
    return result.records.map((record) => {
      const obj: Record<string, unknown> = {}
      record.keys.forEach((key) => {
        const value = record.get(key)
        obj[key as string] = parseNeo4jValue(value)
      })
      return obj as T
    })
  } finally {
    await session.close()
  }
}

function serializeParams(params: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(params).map(([key, value]) => [key, serializeParamValue(value)])
  )
}

function serializeParamValue(value: unknown): unknown {
  if (typeof value === 'number' && Number.isInteger(value)) {
    return neo4j.int(value)
  }

  if (Array.isArray(value)) {
    return value.map(serializeParamValue)
  }

  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, item]) => [
        key,
        serializeParamValue(item),
      ])
    )
  }

  return value
}

function parseNeo4jValue(value: unknown): unknown {
  if (value === null || value === undefined) {
    return value
  }
  
  // Handle Neo4j Integer
  if (neo4j.isInt(value)) {
    return neo4j.integer.toNumber(value)
  }
  
  // Handle Node
  if (value && typeof value === 'object' && 'properties' in value) {
    const node = value as { properties: Record<string, unknown>; labels?: string[]; identity?: unknown }
    const props: Record<string, unknown> = {}
    for (const [key, val] of Object.entries(node.properties)) {
      props[key] = parseNeo4jValue(val)
    }
    if (node.labels) {
      props._labels = node.labels
    }
    if (node.identity !== undefined) {
      props._id = parseNeo4jValue(node.identity)
    }
    return props
  }
  
  // Handle Relationship
  if (value && typeof value === 'object' && 'type' in value && 'properties' in value) {
    const rel = value as { type: string; properties: Record<string, unknown> }
    const props: Record<string, unknown> = { _type: rel.type }
    for (const [key, val] of Object.entries(rel.properties)) {
      props[key] = parseNeo4jValue(val)
    }
    return props
  }
  
  // Handle Array
  if (Array.isArray(value)) {
    return value.map(parseNeo4jValue)
  }
  
  // Handle Date
  if (value && typeof value === 'object' && 'toString' in value) {
    const dateValue = value as { toString: () => string }
    if (dateValue.constructor.name.includes('Date') || dateValue.constructor.name.includes('DateTime')) {
      return dateValue.toString()
    }
  }
  
  return value
}

export async function verifyConnection(): Promise<boolean> {
  const session = getSession()
  try {
    await session.run('RETURN 1')
    return true
  } catch (error) {
    console.error('Neo4j connection failed:', error)
    return false
  } finally {
    await session.close()
  }
}
