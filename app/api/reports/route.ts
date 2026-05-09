import { NextResponse } from 'next/server'
import { generateRiskReport } from '@/lib/fraud-queries'

export async function GET() {
  try {
    const report = await generateRiskReport()
    return NextResponse.json(report)
  } catch (error) {
    console.error('Error generating report:', error)
    return NextResponse.json(
      { error: 'Failed to generate risk report' },
      { status: 500 }
    )
  }
}
