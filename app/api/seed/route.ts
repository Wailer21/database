import { NextResponse } from 'next/server'
import { seedDatabase, clearDatabase } from '@/lib/seed-data'
import { verifyConnection } from '@/lib/neo4j'

export async function POST() {
  try {
    // First verify connection
    const isConnected = await verifyConnection()
    
    if (!isConnected) {
      return NextResponse.json(
        { error: 'Cannot connect to Neo4j database. Please check your connection settings.' },
        { status: 503 }
      )
    }
    
    const result = await seedDatabase()
    
    if (result.success) {
      return NextResponse.json(result)
    } else {
      return NextResponse.json(result, { status: 500 })
    }
  } catch (error) {
    console.error('Error initializing database schema:', error)
    return NextResponse.json(
      { error: 'Failed to initialize database schema', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

export async function DELETE() {
  try {
    const result = await clearDatabase()
    
    if (result.success) {
      return NextResponse.json(result)
    } else {
      return NextResponse.json(result, { status: 500 })
    }
  } catch (error) {
    console.error('Error clearing database:', error)
    return NextResponse.json(
      { error: 'Failed to clear database' },
      { status: 500 }
    )
  }
}
