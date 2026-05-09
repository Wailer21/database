import { NextResponse } from 'next/server'
import { verifyConnection } from '@/lib/neo4j'

export async function GET() {
  try {
    const isConnected = await verifyConnection()
    
    return NextResponse.json({
      connected: isConnected,
      uri: process.env.NEO4J_URI || 'neo4j://127.0.0.1:7687',
      user: process.env.NEO4J_USERNAME || process.env.NEO4J_USER || 'neo4j',
      database: process.env.NEO4J_DATABASE || 'neo4j',
    })
  } catch (error) {
    console.error('Error checking connection:', error)
    return NextResponse.json({
      connected: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    })
  }
}
