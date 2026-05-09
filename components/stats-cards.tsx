"use client"

import { Users, CreditCard, AlertTriangle, DollarSign, Activity, ShieldAlert } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import type { DashboardStats } from "@/lib/types"

interface StatsCardsProps {
  stats?: DashboardStats
  isLoading?: boolean
}

export function StatsCards({ stats, isLoading }: StatsCardsProps) {
  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-LS", {
      style: "currency",
      currency: "LSL",
      maximumFractionDigits: 0,
    }).format(value)

  const cards = [
    {
      title: "Total Customers",
      value: stats?.totalCustomers ?? 0,
      icon: Users,
      description: "Registered customers",
      color: "text-blue-500",
    },
    {
      title: "Total Accounts",
      value: stats?.totalAccounts ?? 0,
      icon: CreditCard,
      description: "Active accounts",
      color: "text-green-500",
    },
    {
      title: "Total Transactions",
      value: stats?.totalTransactions ?? 0,
      icon: Activity,
      description: "All time transactions",
      color: "text-purple-500",
    },
    {
      title: "Flagged Transactions",
      value: stats?.flaggedTransactions ?? 0,
      icon: AlertTriangle,
      description: "Requires review",
      color: "text-orange-500",
    },
    {
      title: "High Risk Customers",
      value: stats?.highRiskCustomers ?? 0,
      icon: ShieldAlert,
      description: "Risk score >= 70",
      color: "text-red-500",
    },
    {
      title: "Amount Flagged",
      value: formatCurrency(stats?.totalAmountFlagged ?? 0),
      icon: DollarSign,
      description: "Total flagged amount",
      color: "text-amber-500",
    },
  ]

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-16 mb-1" />
              <Skeleton className="h-3 w-20" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {card.title}
            </CardTitle>
            <card.icon className={`h-4 w-4 ${card.color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{card.value}</div>
            <p className="text-xs text-muted-foreground">{card.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
