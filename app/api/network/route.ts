import { NextRequest, NextResponse } from 'next/server'
import { getFraudNetwork, getTransactionFlows } from '@/lib/fraud-queries'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const customerId = searchParams.get('customerId') || undefined
  const type = searchParams.get('type') || 'network'
  
  try {
    if (type === 'flows') {
      const flows = await getTransactionFlows()
      return NextResponse.json(flows)
    }
    
    const network = await getFraudNetwork(customerId)
    return NextResponse.json(network)
  } catch (error) {
    console.error('Error fetching network:', error)
    return NextResponse.json(
      { error: 'Failed to fetch fraud network' },
      { status: 500 }
    )
  }
}
