import { NextRequest, NextResponse } from 'next/server'
import { 
  detectMultipleLinkedAccounts,
  detectSharedDevices,
  detectHighFrequencyTransfers,
  detectFlaggedConnections,
  detectUnusualAmounts,
  detectVelocityAbuse,
  flagHighRiskEntities
} from '@/lib/fraud-queries'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const type = searchParams.get('type') || 'all'
  
  try {
    let results
    
    switch (type) {
      case 'multiple-accounts':
        results = await detectMultipleLinkedAccounts()
        break
      case 'shared-devices':
        results = await detectSharedDevices()
        break
      case 'high-frequency':
        results = await detectHighFrequencyTransfers()
        break
      case 'flagged-connections':
        results = await detectFlaggedConnections()
        break
      case 'unusual-amounts':
        results = await detectUnusualAmounts()
        break
      case 'velocity-abuse':
        results = await detectVelocityAbuse()
        break
      case 'all':
      default:
        const [multipleAccounts, sharedDevices, highFrequency, flaggedConnections, unusualAmounts, velocityAbuse] = 
          await Promise.all([
            detectMultipleLinkedAccounts(),
            detectSharedDevices(),
            detectHighFrequencyTransfers(),
            detectFlaggedConnections(),
            detectUnusualAmounts(),
            detectVelocityAbuse()
          ])
        
        results = {
          multipleAccounts,
          sharedDevices,
          highFrequency,
          flaggedConnections,
          unusualAmounts,
          velocityAbuse,
          combined: [...multipleAccounts, ...sharedDevices, ...highFrequency, ...flaggedConnections, ...unusualAmounts, ...velocityAbuse]
            .sort((a, b) => b.riskScore - a.riskScore)
        }
    }
    
    return NextResponse.json(results)
  } catch (error) {
    console.error('Error detecting fraud:', error)
    return NextResponse.json(
      { error: 'Failed to run fraud detection' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action, threshold } = body
    
    if (action === 'flag-high-risk') {
      const flaggedCount = await flagHighRiskEntities(threshold || 70)
      return NextResponse.json({ 
        success: true, 
        flaggedCount,
        message: `Flagged ${flaggedCount} high-risk entities` 
      })
    }
    
    return NextResponse.json(
      { error: 'Invalid action' },
      { status: 400 }
    )
  } catch (error) {
    console.error('Error in fraud action:', error)
    return NextResponse.json(
      { error: 'Failed to perform fraud action' },
      { status: 500 }
    )
  }
}
