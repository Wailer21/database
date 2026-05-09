"use client"

import { Shield, Users, Smartphone, Zap, Link2, TrendingUp, BadgeAlert, CircleDollarSign, TimerReset } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { RiskAnalysis } from "@/lib/types"

interface RiskAnalysisPanelProps {
  analysis?: {
    multipleAccounts: RiskAnalysis[]
    sharedDevices: RiskAnalysis[]
    highFrequency: RiskAnalysis[]
    flaggedConnections: RiskAnalysis[]
    unusualAmounts: RiskAnalysis[]
    velocityAbuse: RiskAnalysis[]
    combined: RiskAnalysis[]
  }
}

const categoryConfig = {
  multipleAccounts: {
    title: "Multiple Linked Accounts",
    description: "Customers with unusually high number of accounts",
    icon: Users,
    color: "text-blue-500",
  },
  sharedDevices: {
    title: "Shared Devices",
    description: "Devices used by multiple customers",
    icon: Smartphone,
    color: "text-purple-500",
  },
  highFrequency: {
    title: "High Frequency Transfers",
    description: "Accounts with rapid successive transfers",
    icon: Zap,
    color: "text-orange-500",
  },
  flaggedConnections: {
    title: "Flagged Connections",
    description: "Customers connected to flagged entities",
    icon: BadgeAlert,
    color: "text-red-500",
  },
  unusualAmounts: {
    title: "Unusual Amounts",
    description: "Transactions outside normal account behavior",
    icon: CircleDollarSign,
    color: "text-emerald-500",
  },
  velocityAbuse: {
    title: "Velocity Abuse",
    description: "Rapid transaction sequences in short windows",
    icon: TimerReset,
    color: "text-cyan-500",
  },
}

const categoryKeys = Object.keys(categoryConfig) as Array<keyof typeof categoryConfig>

function getRiskColor(score: number): string {
  if (score >= 80) return "bg-red-500"
  if (score >= 60) return "bg-orange-500"
  if (score >= 30) return "bg-yellow-500"
  return "bg-green-500"
}

function RiskItem({ item }: { item: RiskAnalysis }) {
  return (
    <div className="rounded-lg border border-border p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Badge variant="outline">{item.entityType}</Badge>
          <span className="font-mono text-sm text-foreground">{item.entityId}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-foreground">{item.riskScore}</span>
          <div className={`h-2 w-2 rounded-full ${getRiskColor(item.riskScore)}`} />
        </div>
      </div>
      
      <Progress value={item.riskScore} className="h-2" />
      
      <div className="space-y-1">
        {item.riskFactors.map((factor, i) => (
          <p key={i} className="text-sm text-muted-foreground flex items-center gap-2">
            <Shield className="h-3 w-3" />
            {factor}
          </p>
        ))}
        {item.suspiciousPatterns.map((pattern, i) => (
          <p key={i} className="text-sm text-orange-500 flex items-center gap-2">
            <TrendingUp className="h-3 w-3" />
            {pattern}
          </p>
        ))}
      </div>
      
      {item.connectedHighRiskEntities > 0 && (
        <div className="flex items-center gap-1 text-sm text-muted-foreground">
          <Link2 className="h-3 w-3" />
          {item.connectedHighRiskEntities} connected high-risk entities
        </div>
      )}
    </div>
  )
}

function CategoryPanel({ 
  items, 
  config 
}: { 
  items: RiskAnalysis[]
  config: { title: string; description: string; icon: React.ElementType; color: string }
}) {
  const Icon = config.icon
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Icon className={`h-5 w-5 ${config.color}`} />
          {config.title}
        </CardTitle>
        <CardDescription>{config.description}</CardDescription>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <div className="flex h-32 items-center justify-center text-muted-foreground">
            No risks detected in this category
          </div>
        ) : (
          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
            {items.map((item, i) => (
              <RiskItem key={`${item.entityId}-${i}`} item={item} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export function RiskAnalysisPanel({ analysis }: RiskAnalysisPanelProps) {
  if (!analysis) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Risk Analysis</CardTitle>
          <CardDescription>Loading risk analysis data...</CardDescription>
        </CardHeader>
        <CardContent className="flex h-64 items-center justify-center">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </CardContent>
      </Card>
    )
  }

  const totalRisks = categoryKeys.reduce((total, key) => total + (analysis[key]?.length || 0), 0)

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-red-500" />
            Risk Analysis Summary
          </CardTitle>
          <CardDescription>
            {totalRisks} total risk indicators detected across all categories
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {categoryKeys.map((key) => {
              const config = categoryConfig[key]
              const items = analysis[key as keyof typeof categoryConfig] || []
              const Icon = config.icon
              
              return (
                <div key={key} className="rounded-lg border border-border p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Icon className={`h-5 w-5 ${config.color}`} />
                    <span className="font-medium text-foreground">{config.title}</span>
                  </div>
                  <div className="text-3xl font-bold text-foreground">{items.length}</div>
                  <p className="text-sm text-muted-foreground">risks detected</p>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">All Risks ({totalRisks})</TabsTrigger>
          <TabsTrigger value="multipleAccounts">
            Multiple Accounts ({analysis.multipleAccounts?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="sharedDevices">
            Shared Devices ({analysis.sharedDevices?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="highFrequency">
            High Frequency ({analysis.highFrequency?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="flaggedConnections">
            Connections ({analysis.flaggedConnections?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="unusualAmounts">
            Amounts ({analysis.unusualAmounts?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="velocityAbuse">
            Velocity ({analysis.velocityAbuse?.length || 0})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <Card>
            <CardHeader>
              <CardTitle>All Risk Indicators</CardTitle>
              <CardDescription>Combined view of all detected risks sorted by severity</CardDescription>
            </CardHeader>
            <CardContent>
              {analysis.combined?.length === 0 ? (
                <div className="flex h-32 items-center justify-center text-muted-foreground">
                  No risks detected
                </div>
              ) : (
                <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
                  {analysis.combined?.slice(0, 20).map((item, i) => (
                    <RiskItem key={`${item.entityId}-${i}`} item={item} />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="multipleAccounts">
          <CategoryPanel 
            items={analysis.multipleAccounts || []} 
            config={categoryConfig.multipleAccounts} 
          />
        </TabsContent>

        <TabsContent value="sharedDevices">
          <CategoryPanel 
            items={analysis.sharedDevices || []} 
            config={categoryConfig.sharedDevices} 
          />
        </TabsContent>

        <TabsContent value="highFrequency">
          <CategoryPanel 
            items={analysis.highFrequency || []} 
            config={categoryConfig.highFrequency} 
          />
        </TabsContent>

        <TabsContent value="flaggedConnections">
          <CategoryPanel
            items={analysis.flaggedConnections || []}
            config={categoryConfig.flaggedConnections}
          />
        </TabsContent>

        <TabsContent value="unusualAmounts">
          <CategoryPanel
            items={analysis.unusualAmounts || []}
            config={categoryConfig.unusualAmounts}
          />
        </TabsContent>

        <TabsContent value="velocityAbuse">
          <CategoryPanel
            items={analysis.velocityAbuse || []}
            config={categoryConfig.velocityAbuse}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
