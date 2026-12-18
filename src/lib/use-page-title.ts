import { useEffect } from "react"

/** Sets the browser tab title for the current route (WCAG 2.4.2). */
export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = title
  }, [title])
}
