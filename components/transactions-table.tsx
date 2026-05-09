"use client"

import { AlertTriangle, CheckCircle, Clock, XCircle } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { Transaction } from "@/lib/types"

interface TransactionsTableProps {
  transactions: Transaction[]
  title?: string
}

const statusIcons = {
  completed: CheckCircle,
  pending: Clock,
  failed: XCircle,
  flagged: AlertTriangle,
}

const statusColors = {
  completed: "text-green-500",
  pending: "text-yellow-500",
  failed: "text-red-500",
  flagged: "text-orange-500",
}

const typeColors: Record<string, string> = {
  transfer: "bg-blue-500/10 text-blue-500",
  withdrawal: "bg-orange-500/10 text-orange-500",
  deposit: "bg-green-500/10 text-green-500",
  payment: "bg-purple-500/10 text-purple-500",
  refund: "bg-cyan-500/10 text-cyan-500",
}

function getRiskBadge(score: number) {
  if (score >= 80) return <Badge variant="destructive">Critical</Badge>
  if (score >= 60) return <Badge className="bg-orange-500 text-white hover:bg-orange-500/90">High</Badge>
  if (score >= 30) return <Badge variant="secondary">Medium</Badge>
  return <Badge variant="outline">Low</Badge>
}

function formatCurrency(value: number, currency = "LSL") {
  return new Intl.NumberFormat("en-LS", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value)
}

export function TransactionsTable({ transactions, title = "Transactions" }: TransactionsTableProps) {
  if (transactions.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>View and analyze transaction data</CardDescription>
        </CardHeader>
        <CardContent className="flex h-32 items-center justify-center">
          <p className="text-muted-foreground">No transactions found</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>
          Showing {transactions.length} transaction{transactions.length !== 1 ? "s" : ""}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Risk</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Timestamp</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((tx) => {
                const StatusIcon = statusIcons[tx.status as keyof typeof statusIcons] || Clock
                const statusColor = statusColors[tx.status as keyof typeof statusColors] || "text-gray-500"
                
                return (
                  <TableRow key={tx.transactionId} className={tx.isFlagged ? "bg-red-500/5" : ""}>
                    <TableCell className="font-mono text-sm">
                      {tx.transactionId}
                    </TableCell>
                    <TableCell>
                      <Badge className={typeColors[tx.type] || "bg-gray-500/10"}>
                        {tx.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(tx.amount, tx.currency || "LSL")}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <StatusIcon className={`h-4 w-4 ${statusColor}`} />
                        <span className="capitalize">{tx.status}</span>
                      </div>
                    </TableCell>
                    <TableCell>{getRiskBadge(tx.riskScore)}</TableCell>
                    <TableCell className="max-w-[200px] truncate text-muted-foreground">
                      {tx.description}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(tx.timestamp).toLocaleString()}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
