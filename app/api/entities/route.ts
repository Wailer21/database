import { NextRequest, NextResponse } from 'next/server'
import { getCustomers, getTransactions, getAccounts } from '@/lib/fraud-queries'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const type = searchParams.get('type') || 'customers'
  const limit = parseInt(searchParams.get('limit') || '50')
  const flaggedOnly = searchParams.get('flaggedOnly') === 'true'
  
  try {
    let data
    
    switch (type) {
      case 'customers':
        data = await getCustomers(limit, flaggedOnly)
        break
      case 'transactions':
        data = await getTransactions(limit, flaggedOnly)
        break
      case 'accounts':
        data = await getAccounts(limit)
        break
      default:
        return NextResponse.json(
          { error: 'Invalid entity type' },
          { status: 400 }
        )
    }
    
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error fetching entities:', error)
    return NextResponse.json(
      { error: 'Failed to fetch entities' },
      { status: 500 }
    )
  }
}
