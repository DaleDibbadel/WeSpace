import { useEffect, useRef, useState } from "react"
import { MessageCircle } from "lucide-react"
import { siteConfig } from "@/lib/site-config"

// Chat on demand. Nothing from the chat vendor loads, and no cookie is set,
// until the visitor presses the button. The vendor's own bubble is hidden;
// this button opens and closes the chat window instead.

type ChatwootSDK = {
  run: (options: { websiteToken: string; baseUrl: string }) => void
}
type ChatwootApi = { toggle: (state?: "open" | "close") => void }

declare global {
  interface Window {
    chatwootSettings?: Record<string, unknown>
    chatwootSDK?: ChatwootSDK
    $chatwoot?: ChatwootApi
  }
}

type Status = "idle" | "loading" | "ready" | "error"

export function ChatLauncher() {
  const [status, setStatus] = useState<Status>("idle")
  const started = useRef(false)

  useEffect(() => {
    if (status !== "loading") return undefined
    const onReady = () => {
      window.$chatwoot?.toggle("open")
      // The vendor's frame has no title; name it for screen readers.
      document
        .querySelectorAll<HTMLIFrameElement>(".woot-widget-holder iframe")
        .forEach((frame) => frame.setAttribute("title", "HUOC chat window"))
      setStatus("ready")
    }
    window.addEventListener("chatwoot:ready", onReady, { once: true })
    return () => window.removeEventListener("chatwoot:ready", onReady)
  }, [status])

  const start = () => {
    if (started.current) return
    started.current = true
    setStatus("loading")
    window.chatwootSettings = {
      position: "right",
      type: "standard",
      hideMessageBubble: true,
      launcherTitle: "Chat with HUOC",
    }
    const script = document.createElement("script")
    script.src = `${siteConfig.chat.baseUrl}/packs/js/sdk.js`
    script.async = true
    script.onload = () => {
      window.chatwootSDK?.run({
        websiteToken: siteConfig.chat.websiteToken,
        baseUrl: siteConfig.chat.baseUrl,
      })
    }
    script.onerror = () => {
      started.current = false
      setStatus("error")
    }
    document.body.appendChild(script)
  }

  const onClick = () => {
    if (status === "ready") window.$chatwoot?.toggle()
    else if (status === "idle" || status === "error") start()
  }

  const label =
    status === "loading"
      ? "Starting chat…"
      : status === "error"
        ? "Chat unavailable. Try again"
        : "Chat with us"

  return (
    <div className="fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6">
      <button
        type="button"
        onClick={onClick}
        aria-busy={status === "loading"}
        title={`Opens a chat window provided by ${siteConfig.chat.provider}`}
        className="inline-flex items-center gap-2 rounded-full border border-primary bg-primary px-5 py-3 font-mono text-sm text-primary-foreground shadow-lg transition-colors hover:bg-primary/90"
      >
        <MessageCircle className="h-4 w-4" aria-hidden="true" />
        <span>{label}</span>
      </button>
      <p className="sr-only" role="status" aria-live="polite">
        {status === "ready"
          ? "Chat window opened."
          : status === "error"
            ? `Chat could not be loaded. E-mail ${siteConfig.contactEmail} instead.`
            : ""}
      </p>
    </div>
  )
}
