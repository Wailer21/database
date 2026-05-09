import { NextRequest, NextResponse } from 'next/server'
import { getFraudAlerts, updateAlertStatus } from '@/lib/fraud-queries'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const status = searchParams.get('status') || undefined
  
  try {
    const alerts = await getFraudAlerts(status)
    return NextResponse.json(alerts)
  } catch (error) {
    console.error('Error fetching alerts:', error)
    return NextResponse.json(
      { error: 'Failed to fetch fraud alerts' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    const { alertId, status } = body
    
    if (!alertId || !status) {
      return NextResponse.json(
        { error: 'Alert ID and status are required' },
        { status: 400 }
      )
    }
    
    const success = await updateAlertStatus(alertId, status)
    
    if (success) {
      return NextResponse.json({ success: true, message: 'Alert status updated' })
    } else {
      return NextResponse.json(
        { error: 'Alert not found' },
        { status: 404 }
      )
    }
  } catch (error) {
    console.error('Error updating alert:', error)
    return NextResponse.json(
      { error: 'Failed to update alert status' },
      { status: 500 }
    )
  }
}
