"use client"

import { AlertCircle, Bell, Database, RefreshCw, Settings, Shield, Workflow, Zap } from "lucide-react"
import type { FraudAlert } from "@/lib/types"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface HeaderProps {
  alerts?: FraudAlert[]
  isConnected: boolean | null
  onNavigate: (tab: string) => void
  onRefresh: () => void
  onInitializeSchema: () => Promise<void>
}

const severityClass: Record<string, string> = {
  critical: "text-red-500",
  high: "text-orange-500",
  medium: "text-yellow-600",
  low: "text-blue-500",
}

export function Header({
  alerts = [],
  isConnected,
  onNavigate,
  onRefresh,
  onInitializeSchema,
}: HeaderProps) {
  const activeAlerts = alerts.filter((alert) => alert.status === "new" || alert.status === "investigating")
  const visibleAlerts = activeAlerts.slice(0, 5)

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-destructive">
            <Shield className="h-6 w-6 text-destructive-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-foreground">FraudGuard</h1>
            <p className="text-xs text-muted-foreground">Fraud Detection & Risk Monitoring</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative" aria-label="Open notifications">
                <Bell className="h-5 w-5" />
                {activeAlerts.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-medium text-destructive-foreground">
                    {activeAlerts.length > 9 ? "9+" : activeAlerts.length}
                  </span>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-96 p-2">
              <DropdownMenuLabel className="flex items-center justify-between">
                <span>Notifications</span>
                <Badge variant={activeAlerts.length > 0 ? "destructive" : "secondary"}>
                  {activeAlerts.length} active
                </Badge>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {visibleAlerts.length === 0 ? (
                <div className="px-2 py-6 text-center text-sm text-muted-foreground">
                  No active fraud alerts.
                </div>
              ) : (
                <div className="space-y-1">
                  {visibleAlerts.map((alert) => (
                    <DropdownMenuItem
                      key={alert.alertId}
                      className="block cursor-pointer rounded-md p-3"
                      onSelect={() => onNavigate("alerts")}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-2">
                          <AlertCircle className={`h-4 w-4 ${severityClass[alert.severity] || "text-muted-foreground"}`} />
                          <span className="truncate font-medium">{alert.type}</span>
                        </div>
                        <Badge variant={alert.severity === "critical" || alert.severity === "high" ? "destructive" : "secondary"}>
                          {alert.severity}
                        </Badge>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                        {alert.description}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {new Date(alert.timestamp).toLocaleString()}
                      </p>
                    </DropdownMenuItem>
                  ))}
                </div>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem className="cursor-pointer" onSelect={() => onNavigate("alerts")}>
                View all alerts
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Open settings">
                <Settings className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72">
              <DropdownMenuLabel>Settings</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <div className="px-2 py-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Neo4j Aura</span>
                  <Badge variant={isConnected ? "secondary" : "destructive"}>
                    {isConnected === null ? "Checking" : isConnected ? "Connected" : "Offline"}
                  </Badge>
                </div>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="cursor-pointer" onSelect={onRefresh}>
                <RefreshCw className="h-4 w-4" />
                Refresh data
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer" onSelect={() => void onInitializeSchema()}>
                <Database className="h-4 w-4" />
                Initialize schema
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer" onSelect={() => onNavigate("network")}>
                <Workflow className="h-4 w-4" />
                Open network graph
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer" onSelect={() => onNavigate("analysis")}>
                <Zap className="h-4 w-4" />
                Open risk analysis
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
