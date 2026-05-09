"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ZoomIn, ZoomOut, Maximize2 } from "lucide-react"
import type { NetworkNode, NetworkEdge } from "@/lib/types"

interface NetworkGraphProps {
  nodes: NetworkNode[]
  edges: NetworkEdge[]
}

interface CanvasNode extends NetworkNode {
  x: number
  y: number
  vx: number
  vy: number
}

const nodeColors: Record<string, string> = {
  customer: "#3b82f6",
  account: "#22c55e",
  transaction: "#f59e0b",
  device: "#8b5cf6",
  location: "#ec4899",
  merchant: "#06b6d4",
}

export function NetworkGraph({ nodes, edges }: NetworkGraphProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [selectedNode, setSelectedNode] = useState<NetworkNode | null>(null)
  const [zoom, setZoom] = useState(1)
  const [canvasNodes, setCanvasNodes] = useState<CanvasNode[]>([])
  const animationRef = useRef<number | null>(null)
  const [dimensions, setDimensions] = useState({ width: 800, height: 500 })

  // Initialize nodes with positions
  useEffect(() => {
    if (nodes.length === 0) return

    const centerX = dimensions.width / 2
    const centerY = dimensions.height / 2
    const radius = Math.min(dimensions.width, dimensions.height) * 0.35

    const initialNodes: CanvasNode[] = nodes.map((node, i) => {
      const angle = (2 * Math.PI * i) / nodes.length
      return {
        ...node,
        x: centerX + radius * Math.cos(angle) + (Math.random() - 0.5) * 50,
        y: centerY + radius * Math.sin(angle) + (Math.random() - 0.5) * 50,
        vx: 0,
        vy: 0,
      }
    })

    setCanvasNodes(initialNodes)
  }, [nodes, dimensions])

  // Force simulation
  useEffect(() => {
    if (canvasNodes.length === 0) return

    const simulate = () => {
      setCanvasNodes((prevNodes) => {
        const newNodes = prevNodes.map((node) => ({ ...node }))
        const centerX = dimensions.width / 2
        const centerY = dimensions.height / 2

        // Apply forces
        for (let i = 0; i < newNodes.length; i++) {
          const node = newNodes[i]
          
          // Center gravity
          node.vx += (centerX - node.x) * 0.001
          node.vy += (centerY - node.y) * 0.001

          // Repulsion between nodes
          for (let j = i + 1; j < newNodes.length; j++) {
            const other = newNodes[j]
            const dx = node.x - other.x
            const dy = node.y - other.y
            const dist = Math.sqrt(dx * dx + dy * dy) || 1
            const force = 500 / (dist * dist)
            
            node.vx += (dx / dist) * force
            node.vy += (dy / dist) * force
            other.vx -= (dx / dist) * force
            other.vy -= (dy / dist) * force
          }
        }

        // Attraction along edges
        edges.forEach((edge) => {
          const source = newNodes.find((n) => n.id === edge.source)
          const target = newNodes.find((n) => n.id === edge.target)
          if (source && target) {
            const dx = target.x - source.x
            const dy = target.y - source.y
            const dist = Math.sqrt(dx * dx + dy * dy) || 1
            const force = (dist - 100) * 0.01

            source.vx += (dx / dist) * force
            source.vy += (dy / dist) * force
            target.vx -= (dx / dist) * force
            target.vy -= (dy / dist) * force
          }
        })

        // Apply velocity and damping
        for (const node of newNodes) {
          node.vx *= 0.9
          node.vy *= 0.9
          node.x += node.vx
          node.y += node.vy

          // Keep in bounds
          node.x = Math.max(50, Math.min(dimensions.width - 50, node.x))
          node.y = Math.max(50, Math.min(dimensions.height - 50, node.y))
        }

        return newNodes
      })

      animationRef.current = requestAnimationFrame(simulate)
    }

    simulate()

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [canvasNodes.length, edges, dimensions])

  // Draw canvas
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    ctx.clearRect(0, 0, dimensions.width, dimensions.height)
    ctx.save()
    ctx.scale(zoom, zoom)

    // Draw edges
    ctx.strokeStyle = "#444"
    ctx.lineWidth = 1
    edges.forEach((edge) => {
      const source = canvasNodes.find((n) => n.id === edge.source)
      const target = canvasNodes.find((n) => n.id === edge.target)
      if (source && target) {
        ctx.beginPath()
        ctx.moveTo(source.x, source.y)
        ctx.lineTo(target.x, target.y)
        ctx.stroke()
      }
    })

    // Draw nodes
    canvasNodes.forEach((node) => {
      const radius = node.isFlagged ? 18 : 12
      const color = nodeColors[node.type] || "#666"

      // Glow for flagged nodes
      if (node.isFlagged) {
        ctx.beginPath()
        ctx.arc(node.x, node.y, radius + 8, 0, 2 * Math.PI)
        ctx.fillStyle = "rgba(239, 68, 68, 0.3)"
        ctx.fill()
      }

      // Node circle
      ctx.beginPath()
      ctx.arc(node.x, node.y, radius, 0, 2 * Math.PI)
      ctx.fillStyle = color
      ctx.fill()

      // Risk indicator
      if (node.riskScore >= 60) {
        ctx.beginPath()
        ctx.arc(node.x, node.y, radius + 4, 0, 2 * Math.PI)
        ctx.strokeStyle = node.riskScore >= 80 ? "#ef4444" : "#f97316"
        ctx.lineWidth = 2
        ctx.stroke()
      }

      // Label
      ctx.fillStyle = "#fff"
      ctx.font = "10px sans-serif"
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      const displayLabel = node.label.length > 8 ? node.label.slice(0, 8) + "..." : node.label
      ctx.fillText(displayLabel, node.x, node.y + radius + 12)
    })

    ctx.restore()
  }, [canvasNodes, edges, zoom, dimensions])

  // Handle resize
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect()
        setDimensions({ width: rect.width, height: 500 })
      }
    }

    handleResize()
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  // Handle click
  const handleClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = (e.clientX - rect.left) / zoom
    const y = (e.clientY - rect.top) / zoom

    const clicked = canvasNodes.find((node) => {
      const dx = node.x - x
      const dy = node.y - y
      return Math.sqrt(dx * dx + dy * dy) < 20
    })

    setSelectedNode(clicked || null)
  }, [canvasNodes, zoom])

  if (nodes.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Fraud Network Graph</CardTitle>
          <CardDescription>Visual representation of entity relationships</CardDescription>
        </CardHeader>
        <CardContent className="flex h-[500px] items-center justify-center">
          <p className="text-muted-foreground">No network data available</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Fraud Network Graph</CardTitle>
            <CardDescription>
              {nodes.length} nodes, {edges.length} connections
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setZoom((z) => Math.max(0.5, z - 0.1))}
            >
              <ZoomOut className="h-4 w-4" />
            </Button>
            <span className="text-sm text-muted-foreground w-12 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setZoom((z) => Math.min(2, z + 0.1))}
            >
              <ZoomIn className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={() => setZoom(1)}>
              <Maximize2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex gap-4">
          <div ref={containerRef} className="flex-1 rounded-lg border border-border bg-card overflow-hidden">
            <canvas
              ref={canvasRef}
              width={dimensions.width}
              height={dimensions.height}
              onClick={handleClick}
              className="cursor-pointer"
            />
          </div>
          
          {selectedNode && (
            <div className="w-64 space-y-3">
              <h3 className="font-semibold text-foreground">{selectedNode.label}</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Type:</span>
                  <Badge
                    style={{ backgroundColor: nodeColors[selectedNode.type] }}
                    className="text-white"
                  >
                    {selectedNode.type}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Risk Score:</span>
                  <span
                    className={`font-medium ${
                      selectedNode.riskScore >= 80
                        ? "text-red-500"
                        : selectedNode.riskScore >= 60
                        ? "text-orange-500"
                        : "text-green-500"
                    }`}
                  >
                    {selectedNode.riskScore}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Flagged:</span>
                  <span>{selectedNode.isFlagged ? "Yes" : "No"}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-3 mt-4">
          {Object.entries(nodeColors).map(([type, color]) => (
            <div key={type} className="flex items-center gap-2">
              <div
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: color }}
              />
              <span className="text-xs text-muted-foreground capitalize">{type}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
