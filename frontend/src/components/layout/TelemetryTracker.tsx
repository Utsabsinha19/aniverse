"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { recordPageViewAction } from "@/app/actions/neon-auth"

/**
 * Global Telemetry Tracker for Neon Auth:
 * Automatically measures active user viewing time on every page and records consumption.
 */
export default function TelemetryTracker() {
  const pathname = usePathname()
  const startTimeRef = useRef<number>(Date.now())
  const accumulatedSecRef = useRef<number>(0)
  const isVisibleRef = useRef<boolean>(true)

  useEffect(() => {
    startTimeRef.current = Date.now()
    accumulatedSecRef.current = 0

    function handleVisibilityChange() {
      if (document.hidden) {
        if (isVisibleRef.current) {
          accumulatedSecRef.current += Math.round((Date.now() - startTimeRef.current) / 1000)
          isVisibleRef.current = false
        }
      } else {
        startTimeRef.current = Date.now()
        isVisibleRef.current = true
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange)
      let elapsed = accumulatedSecRef.current
      if (isVisibleRef.current) {
        elapsed += Math.round((Date.now() - startTimeRef.current) / 1000)
      }

      if (elapsed >= 1 && pathname) {
        recordPageViewAction(pathname, typeof document !== "undefined" ? document.title : "", elapsed)
      }
    }
  }, [pathname])

  return null
}
