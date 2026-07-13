"use client"

import { useEffect, useRef, useState } from "react"
import * as d3 from "d3"

interface RotatingEarthProps {
  width?: number
  height?: number
  className?: string
}

// ── Flowly brand palette ──
const GLOBE = {
  oceanInner: "#0A1128",
  oceanOuter: "#04060D",
  sphereRing: "rgba(91,124,255,0.35)",
  graticule: "rgba(91,124,255,0.14)",
  landLine: "rgba(122,146,255,0.65)",
  landDot: "rgba(122,146,255,0.38)",
  marker: "#00D4FF",
  travel: "#00D4FF",
}
const ARC_COLORS = ["#5B7CFF", "#8A5BFF", "#00D4FF"]

// Cities where businesses run on Flowly — arc endpoints
const HUBS: { name: string; coords: [number, number] }[] = [
  { name: "New York", coords: [-74.0, 40.7] },
  { name: "London", coords: [-0.13, 51.5] },
  { name: "Berlin", coords: [13.4, 52.5] },
  { name: "Cairo", coords: [31.2, 30.0] },
  { name: "Dubai", coords: [55.3, 25.2] },
  { name: "Riyadh", coords: [46.7, 24.7] },
  { name: "Singapore", coords: [103.8, 1.35] },
  { name: "Tokyo", coords: [139.7, 35.7] },
  { name: "Sydney", coords: [151.2, -33.9] },
  { name: "São Paulo", coords: [-46.6, -23.5] },
]
// Index pairs into HUBS
const ARCS: [number, number][] = [
  [0, 1], // New York — London
  [1, 2], // London — Berlin
  [1, 4], // London — Dubai
  [4, 5], // Dubai — Riyadh
  [3, 4], // Cairo — Dubai
  [4, 6], // Dubai — Singapore
  [6, 7], // Singapore — Tokyo
  [6, 8], // Singapore — Sydney
  [0, 9], // New York — São Paulo
]

export default function RotatingEarth({ width = 800, height = 600, className = "" }: RotatingEarthProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!canvasRef.current) return

    const canvas = canvasRef.current
    const context = canvas.getContext("2d")
    if (!context) return

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    // Set up responsive dimensions
    const containerWidth = Math.min(width, window.innerWidth - 40)
    const containerHeight = Math.min(height, window.innerHeight - 100)
    const radius = Math.min(containerWidth, containerHeight) / 2.5

    const dpr = window.devicePixelRatio || 1
    canvas.width = containerWidth * dpr
    canvas.height = containerHeight * dpr
    canvas.style.width = `${containerWidth}px`
    canvas.style.height = `${containerHeight}px`
    context.scale(dpr, dpr)

    // Create projection and path generator for Canvas
    const projection = d3
      .geoOrthographic()
      .scale(radius)
      .translate([containerWidth / 2, containerHeight / 2])
      .clipAngle(90)

    const path = d3.geoPath().projection(projection).context(context)

    const pointInPolygon = (point: [number, number], polygon: number[][]): boolean => {
      const [x, y] = point
      let inside = false

      for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const [xi, yi] = polygon[i]
        const [xj, yj] = polygon[j]

        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
          inside = !inside
        }
      }

      return inside
    }

    const pointInFeature = (point: [number, number], feature: any): boolean => {
      const geometry = feature.geometry

      if (geometry.type === "Polygon") {
        const coordinates = geometry.coordinates
        if (!pointInPolygon(point, coordinates[0])) {
          return false
        }
        for (let i = 1; i < coordinates.length; i++) {
          if (pointInPolygon(point, coordinates[i])) {
            return false // Point is in a hole
          }
        }
        return true
      } else if (geometry.type === "MultiPolygon") {
        for (const polygon of geometry.coordinates) {
          if (pointInPolygon(point, polygon[0])) {
            let inHole = false
            for (let i = 1; i < polygon.length; i++) {
              if (pointInPolygon(point, polygon[i])) {
                inHole = true
                break
              }
            }
            if (!inHole) {
              return true
            }
          }
        }
        return false
      }

      return false
    }

    const generateDotsInPolygon = (feature: any, dotSpacing = 16) => {
      const dots: [number, number][] = []
      const bounds = d3.geoBounds(feature)
      const [[minLng, minLat], [maxLng, maxLat]] = bounds

      const stepSize = dotSpacing * 0.08

      for (let lng = minLng; lng <= maxLng; lng += stepSize) {
        for (let lat = minLat; lat <= maxLat; lat += stepSize) {
          const point: [number, number] = [lng, lat]
          if (pointInFeature(point, feature)) {
            dots.push(point)
          }
        }
      }

      return dots
    }

    interface DotData {
      lng: number
      lat: number
    }

    const allDots: DotData[] = []
    let landFeatures: any

    const isVisible = (coords: [number, number]) => {
      const r = projection.rotate()
      return d3.geoDistance(coords, [-r[0], -r[1]]) < Math.PI / 2 - 0.05
    }

    const render = (elapsed = 0) => {
      context.clearRect(0, 0, containerWidth, containerHeight)

      const currentScale = projection.scale()
      const scaleFactor = currentScale / radius
      const cx = containerWidth / 2
      const cy = containerHeight / 2

      // Ocean — deep navy with a soft radial falloff
      const ocean = context.createRadialGradient(cx, cy, currentScale * 0.2, cx, cy, currentScale)
      ocean.addColorStop(0, GLOBE.oceanInner)
      ocean.addColorStop(1, GLOBE.oceanOuter)
      context.beginPath()
      context.arc(cx, cy, currentScale, 0, 2 * Math.PI)
      context.fillStyle = ocean
      context.fill()
      context.strokeStyle = GLOBE.sphereRing
      context.lineWidth = 1.5 * scaleFactor
      context.stroke()

      if (landFeatures) {
        // Graticule
        const graticule = d3.geoGraticule()
        context.beginPath()
        path(graticule())
        context.strokeStyle = GLOBE.graticule
        context.lineWidth = 1 * scaleFactor
        context.stroke()

        // Land outlines
        context.beginPath()
        landFeatures.features.forEach((feature: any) => {
          path(feature)
        })
        context.strokeStyle = GLOBE.landLine
        context.lineWidth = 1 * scaleFactor
        context.stroke()

        // Halftone dots
        context.fillStyle = GLOBE.landDot
        allDots.forEach((dot) => {
          const projected = projection([dot.lng, dot.lat])
          if (
            projected &&
            isVisible([dot.lng, dot.lat]) &&
            projected[0] >= 0 &&
            projected[0] <= containerWidth &&
            projected[1] >= 0 &&
            projected[1] <= containerHeight
          ) {
            context.beginPath()
            context.arc(projected[0], projected[1], 1.2 * scaleFactor, 0, 2 * Math.PI)
            context.fill()
          }
        })

        // Connection arcs — businesses running on Flowly
        ARCS.forEach(([i, j], k) => {
          const line = { type: "LineString", coordinates: [HUBS[i].coords, HUBS[j].coords] }
          context.beginPath()
          path(line as any)
          context.strokeStyle = ARC_COLORS[k % ARC_COLORS.length]
          context.globalAlpha = 0.6
          context.lineWidth = 1.2 * scaleFactor
          context.shadowColor = ARC_COLORS[k % ARC_COLORS.length]
          context.shadowBlur = 6
          context.stroke()
          context.shadowBlur = 0
          context.globalAlpha = 1
        })

        // Traveling points along the arcs
        if (!reducedMotion) {
          ARCS.forEach(([i, j], k) => {
            const interpolate = d3.geoInterpolate(HUBS[i].coords, HUBS[j].coords)
            const t = (elapsed / 4000 + k * 0.13) % 1
            const p = interpolate(t)
            if (!isVisible(p)) return
            const projected = projection(p)
            if (!projected) return
            context.beginPath()
            context.arc(projected[0], projected[1], 2 * scaleFactor, 0, 2 * Math.PI)
            context.fillStyle = GLOBE.travel
            context.shadowColor = GLOBE.travel
            context.shadowBlur = 10
            context.fill()
            context.shadowBlur = 0
          })
        }

        // City markers with pulse rings
        HUBS.forEach((hub, k) => {
          if (!isVisible(hub.coords)) return
          const projected = projection(hub.coords)
          if (!projected) return
          const [x, y] = projected

          context.beginPath()
          context.arc(x, y, 2.2 * scaleFactor, 0, 2 * Math.PI)
          context.fillStyle = GLOBE.marker
          context.shadowColor = GLOBE.marker
          context.shadowBlur = 8
          context.fill()
          context.shadowBlur = 0

          if (!reducedMotion) {
            const pulse = (elapsed / 1600 + k * 0.35) % 1
            context.beginPath()
            context.arc(x, y, (3 + pulse * 9) * scaleFactor, 0, 2 * Math.PI)
            context.strokeStyle = GLOBE.marker
            context.globalAlpha = (1 - pulse) * 0.45
            context.lineWidth = 1 * scaleFactor
            context.stroke()
            context.globalAlpha = 1
          }
        })
      }
    }

    const loadWorldData = async () => {
      try {
        setIsLoading(true)

        const response = await fetch(
          "https://raw.githubusercontent.com/martynafford/natural-earth-geojson/refs/heads/master/110m/physical/ne_110m_land.json",
        )
        if (!response.ok) throw new Error("Failed to load land data")

        landFeatures = await response.json()

        landFeatures.features.forEach((feature: any) => {
          const dots = generateDotsInPolygon(feature, 16)
          dots.forEach(([lng, lat]) => {
            allDots.push({ lng, lat })
          })
        })

        render()
        setIsLoading(false)
      } catch (err) {
        setError("Failed to load land map data")
        setIsLoading(false)
      }
    }

    // Set up rotation and interaction
    const rotation = [0, 0]
    let autoRotate = !reducedMotion
    const rotationSpeed = 0.25

    // Continuous render loop drives rotation, arc travel and marker pulses.
    // Under reduced motion we skip the timer and only render on load/drag.
    const rotationTimer = reducedMotion
      ? null
      : d3.timer((elapsed) => {
          if (autoRotate) {
            rotation[0] += rotationSpeed
            projection.rotate(rotation as [number, number])
          }
          render(elapsed)
        })

    const handlePointerDown = (event: PointerEvent) => {
      autoRotate = false
      const startX = event.clientX
      const startY = event.clientY
      const startRotation = [...rotation]

      const handlePointerMove = (moveEvent: PointerEvent) => {
        const sensitivity = 0.5
        const dx = moveEvent.clientX - startX
        const dy = moveEvent.clientY - startY

        rotation[0] = startRotation[0] + dx * sensitivity
        rotation[1] = startRotation[1] - dy * sensitivity
        rotation[1] = Math.max(-90, Math.min(90, rotation[1]))

        projection.rotate(rotation as [number, number])
        if (reducedMotion) render()
      }

      const handlePointerUp = () => {
        document.removeEventListener("pointermove", handlePointerMove)
        document.removeEventListener("pointerup", handlePointerUp)

        setTimeout(() => {
          autoRotate = !reducedMotion
        }, 10)
      }

      document.addEventListener("pointermove", handlePointerMove)
      document.addEventListener("pointerup", handlePointerUp)
    }

    canvas.addEventListener("pointerdown", handlePointerDown)

    // Load the world data
    loadWorldData()

    // Cleanup
    return () => {
      rotationTimer?.stop()
      canvas.removeEventListener("pointerdown", handlePointerDown)
    }
  }, [width, height])

  if (error) {
    return (
      <div
        className={`flex items-center justify-center rounded-2xl border p-8 ${className}`}
        style={{ borderColor: "rgba(255,255,255,0.08)", background: "#0D1326" }}
      >
        <div className="text-center">
          <p className="mb-2 font-semibold" style={{ color: "#FF5C8A" }}>Error loading Earth visualization</p>
          <p className="text-sm" style={{ color: "#B4BBD0" }}>{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`relative ${className}`}>
      <canvas
        ref={canvasRef}
        className="h-auto w-full cursor-grab rounded-2xl active:cursor-grabbing"
        style={{ maxWidth: "100%", height: "auto", touchAction: "pan-y" }}
      />
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="animate-pulse text-sm" style={{ color: "#B4BBD0" }}>Loading globe…</span>
        </div>
      )}
      <div
        className="absolute bottom-4 left-4 rounded-md border px-2 py-1 text-xs"
        style={{ borderColor: "rgba(255,255,255,0.08)", background: "rgba(13,19,38,0.85)", color: "#B4BBD0" }}
      >
        Drag to rotate
      </div>
    </div>
  )
}
