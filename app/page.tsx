"use client"

import { useState, useEffect } from "react"
import useSWR from "swr"
import { Header } from "@/components/header"
import { StatsCards } from "@/components/stats-cards"
import { RiskDistributionChart } from "@/components/risk-distribution-chart"
import { FraudAlertsPanel } from "@/components/fraud-alerts-panel"
import { NetworkGraph } from "@/components/network-graph"
import { TransactionsTable } from "@/components/transactions-table"
import { RiskAnalysisPanel } from "@/components/risk-analysis-panel"
import { ConnectionStatus } from "@/components/connection-status"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { DashboardStats, FraudAlert, NetworkNode, NetworkEdge, Transaction, RiskAnalysis } from "@/lib/types"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function FraudDashboard() {
  const [activeTab, setActiveTab] = useState("overview")
  const [isConnected, setIsConnected] = useState<boolean | null>(null)

  const { data: stats, isLoading: statsLoading, mutate: mutateStats } = useSWR<DashboardStats>(
    "/api/stats",
    fetcher,
    { refreshInterval: 30000 }
  )

  const { data: alerts, mutate: mutateAlerts } = useSWR<FraudAlert[]>(
    "/api/alerts",
    fetcher,
    { refreshInterval: 30000 }
  )

  const { data: networkData, mutate: mutateNetwork } = useSWR<{ nodes: NetworkNode[]; edges: NetworkEdge[] }>(
    "/api/network",
    fetcher
  )

  const { data: transactions, mutate: mutateTransactions } = useSWR<Transaction[]>(
    "/api/entities?type=transactions&limit=50",
    fetcher
  )

  const { data: fraudAnalysis, mutate: mutateFraudAnalysis } = useSWR<{
    multipleAccounts: RiskAnalysis[]
    sharedDevices: RiskAnalysis[]
    highFrequency: RiskAnalysis[]
    flaggedConnections: RiskAnalysis[]
    unusualAmounts: RiskAnalysis[]
    velocityAbuse: RiskAnalysis[]
    combined: RiskAnalysis[]
  }>("/api/fraud?type=all", fetcher)

  useEffect(() => {
    fetch("/api/connection")
      .then((res) => res.json())
      .then((data) => {
        setIsConnected(data.connected)
      })
      .catch(() => {
        setIsConnected(false)
      })
  }, [])

  const handleSeedDatabase = async () => {
    try {
      const res = await fetch("/api/seed", { method: "POST" })
      const data = await res.json()
      if (data.success) {
        window.location.reload()
      } else {
        alert("Failed to initialize database: " + data.message)
      }
    } catch {
      alert("Failed to initialize database")
    }
  }

  const handleUpdateAlertStatus = async (alertId: string, status: string) => {
    try {
      await fetch("/api/alerts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ alertId, status }),
      })
      mutateAlerts()
    } catch {
      console.error("Failed to update alert")
    }
  }

  const handleRefreshData = () => {
    mutateStats()
    mutateAlerts()
    mutateNetwork()
    mutateTransactions()
    mutateFraudAnalysis()
  }

  const displayAlerts = Array.isArray(alerts) ? alerts : []
  const displayTransactions = Array.isArray(transactions) ? transactions : []
  const displayNetworkNodes = networkData?.nodes || []
  const displayNetworkEdges = networkData?.edges || []

  return (
    <div className="min-h-screen bg-background">
      <Header
        alerts={displayAlerts}
        isConnected={isConnected}
        onNavigate={setActiveTab}
        onRefresh={handleRefreshData}
        onInitializeSchema={handleSeedDatabase}
      />
      
      <main className="container mx-auto px-4 py-6 space-y-6">
        <ConnectionStatus 
          isConnected={isConnected} 
          onSeed={handleSeedDatabase}
        />
        
        <StatsCards stats={stats} isLoading={statsLoading} />

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-flex">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="alerts">Alerts</TabsTrigger>
            <TabsTrigger value="network">Network</TabsTrigger>
            <TabsTrigger value="transactions">Transactions</TabsTrigger>
            <TabsTrigger value="analysis">Risk Analysis</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <RiskDistributionChart distribution={stats?.riskDistribution} />
              <FraudAlertsPanel 
                alerts={displayAlerts.slice(0, 5)} 
                onUpdateStatus={handleUpdateAlertStatus}
                onViewAll={() => setActiveTab("alerts")}
                compact
              />
            </div>
            <TransactionsTable 
              transactions={displayTransactions.slice(0, 10)} 
              title="Recent Transactions"
            />
          </TabsContent>

          <TabsContent value="alerts">
            <FraudAlertsPanel 
              alerts={displayAlerts} 
              onUpdateStatus={handleUpdateAlertStatus}
            />
          </TabsContent>

          <TabsContent value="network">
            <NetworkGraph 
              nodes={displayNetworkNodes} 
              edges={displayNetworkEdges} 
            />
          </TabsContent>

          <TabsContent value="transactions">
            <TransactionsTable transactions={displayTransactions} />
          </TabsContent>

          <TabsContent value="analysis">
            <RiskAnalysisPanel analysis={fraudAnalysis} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
