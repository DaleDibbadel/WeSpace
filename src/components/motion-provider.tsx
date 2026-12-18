/* eslint-disable react-refresh/only-export-components */
import * as React from "react"

// Lets visitors pause every non-essential animation (WCAG 2.2.2).
// Starts paused when the operating system asks for reduced motion.
// The choice is kept in localStorage under "motion" ("paused" or "on").

type MotionState = { paused: boolean; togglePaused: () => void }

const STORAGE_KEY = "motion"
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)"
const MotionContext = React.createContext<MotionState | undefined>(undefined)

function initialPaused(): boolean {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored === "paused") return true
  if (stored === "on") return false
  return window.matchMedia(REDUCED_QUERY).matches
}

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const [paused, setPaused] = React.useState<boolean>(initialPaused)

  React.useEffect(() => {
    document.documentElement.dataset.motion = paused ? "paused" : "on"
  }, [paused])

  const togglePaused = React.useCallback(() => {
    setPaused((current) => {
      localStorage.setItem(STORAGE_KEY, current ? "on" : "paused")
      return !current
    })
  }, [])

  const value = React.useMemo(
    () => ({ paused, togglePaused }),
    [paused, togglePaused],
  )
  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>
}

export const useMotion = () => {
  const context = React.useContext(MotionContext)
  if (context === undefined) {
    throw new Error("useMotion must be used within a MotionProvider")
  }
  return context
}
