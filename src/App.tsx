import { BrowserRouter, Routes, Route } from "react-router"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { CursorGlow } from "@/components/cursor-glow"
import { ChatLauncher } from "@/components/chat-launcher"
import { LandingPage } from "@/pages/landing"
import { InsidePage } from "@/pages/inside"
import { NotFoundPage } from "@/pages/not-found"

export function App() {
  return (
    <BrowserRouter>
      <div className="scanlines relative min-h-screen overflow-hidden">
        <a
          href="#main"
          className="sr-only z-[200] rounded-lg bg-primary px-4 py-2 font-mono text-sm text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to main content
        </a>
        <CursorGlow />
        <div className="relative z-10">
          <Header />
          <main id="main" tabIndex={-1} className="outline-none">
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/inside" element={<InsidePage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
        <ChatLauncher />
      </div>
    </BrowserRouter>
  )
}

export default App
