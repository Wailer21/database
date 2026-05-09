"use client"

import { useState } from "react"
import { Database, CheckCircle, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

interface ConnectionStatusProps {
  isConnected: boolean | null
  onSeed: () => Promise<void>
}

export function ConnectionStatus({ isConnected, onSeed }: ConnectionStatusProps) {
  const [isSeeding, setIsSeeding] = useState(false)

  const handleSeed = async () => {
    setIsSeeding(true)
    try {
      await onSeed()
    } finally {
      setIsSeeding(false)
    }
  }

  if (isConnected === null) {
    return (
      <Alert>
        <Loader2 className="h-4 w-4 animate-spin" />
        <AlertTitle>Checking Connection</AlertTitle>
        <AlertDescription>Verifying Neo4j database connection...</AlertDescription>
      </Alert>
    )
  }

  if (!isConnected) {
    return (
      <Alert className="border-amber-500/50 bg-amber-500/10">
        <Database className="h-4 w-4 text-amber-500" />
        <AlertTitle className="text-amber-600">Neo4j Disconnected</AlertTitle>
        <AlertDescription className="flex flex-col gap-2 text-amber-700">
          <p>
            Unable to connect to the configured Neo4j database. Connect a database to load live fraud monitoring data.
          </p>
          <p className="text-sm">
            To connect your Neo4j database, ensure it&apos;s accessible from this environment (not localhost).
            Consider using <strong>Neo4j Aura</strong> (cloud) or exposing via <strong>ngrok</strong>.
          </p>
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <Alert className="border-green-500/50 bg-green-500/10">
      <CheckCircle className="h-4 w-4 text-green-500" />
      <AlertTitle className="flex items-center justify-between">
        <span className="text-green-600">Connected to Neo4j</span>
        <Button
          variant="outline"
          size="sm"
          onClick={handleSeed}
          disabled={isSeeding}
          className="ml-4"
        >
          {isSeeding ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Initializing...
            </>
          ) : (
            <>
              <Database className="mr-2 h-4 w-4" />
              Initialize Schema
            </>
          )}
        </Button>
      </AlertTitle>
      <AlertDescription>
        Database connection established. Initialize the schema before importing fraud monitoring data.
      </AlertDescription>
    </Alert>
  )
}
