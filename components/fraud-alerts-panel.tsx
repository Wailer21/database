"use client"

import { AlertCircle, AlertTriangle, Info, XCircle, CheckCircle } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { FraudAlert } from "@/lib/types"

interface FraudAlertsPanelProps {
  alerts: FraudAlert[]
  onUpdateStatus: (alertId: string, status: string) => void
  compact?: boolean
  onViewAll?: () => void
}

const severityConfig = {
  critical: {
    icon: XCircle,
    color: "bg-red-500/10 text-red-500 border-red-500/20",
    badge: "destructive" as const,
  },
  high: {
    icon: AlertCircle,
    color: "bg-orange-500/10 text-orange-500 border-orange-500/20",
    badge: "destructive" as const,
  },
  medium: {
    icon: AlertTriangle,
    color: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
    badge: "secondary" as const,
  },
  low: {
    icon: Info,
    color: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    badge: "outline" as const,
  },
}

const statusConfig = {
  new: "bg-blue-500",
  investigating: "bg-yellow-500",
  resolved: "bg-green-500",
  false_positive: "bg-gray-500",
}

export function FraudAlertsPanel({ alerts, onUpdateStatus, compact, onViewAll }: FraudAlertsPanelProps) {
  if (alerts.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-500" />
            Fraud Alerts
          </CardTitle>
          <CardDescription>No active alerts</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex h-32 items-center justify-center text-muted-foreground">
            All clear - no fraud alerts detected
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertCircle className="h-5 w-5 text-red-500" />
          Fraud Alerts
        </CardTitle>
        <CardDescription>
          {alerts.length} alert{alerts.length !== 1 ? "s" : ""} requiring attention
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className={`space-y-3 ${compact ? "max-h-[300px]" : "max-h-[600px]"} overflow-y-auto pr-2`}>
          {alerts.map((alert) => {
            const config = severityConfig[alert.severity as keyof typeof severityConfig]
            const Icon = config?.icon || Info
            
            return (
              <div
                key={alert.alertId}
                className={`rounded-lg border p-4 ${config?.color || "bg-muted"}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <Icon className="h-5 w-5 mt-0.5 shrink-0" />
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-foreground">{alert.type}</span>
                        <Badge variant={config?.badge || "secondary"}>
                          {alert.severity}
                        </Badge>
                        <div className="flex items-center gap-1">
                          <div
                            className={`h-2 w-2 rounded-full ${
                              statusConfig[alert.status as keyof typeof statusConfig] || "bg-gray-500"
                            }`}
                          />
                          <span className="text-xs capitalize text-muted-foreground">
                            {alert.status.replace("_", " ")}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">{alert.description}</p>
                      {!compact && alert.entities && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {alert.entities.map((entity: string) => (
                            <Badge key={entity} variant="outline" className="text-xs">
                              {entity}
                            </Badge>
                          ))}
                        </div>
                      )}
                      <p className="text-xs text-muted-foreground">
                        {new Date(alert.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  
                  {!compact && (
                    <Select
                      defaultValue={alert.status}
                      onValueChange={(value) => onUpdateStatus(alert.alertId, value)}
                    >
                      <SelectTrigger className="w-[140px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="new">New</SelectItem>
                        <SelectItem value="investigating">Investigating</SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                        <SelectItem value="false_positive">False Positive</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                </div>
              </div>
            )
          })}
        </div>
        
        {compact && alerts.length > 5 && (
          <Button variant="ghost" className="w-full mt-4" onClick={onViewAll}>
            View all {alerts.length} alerts
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
