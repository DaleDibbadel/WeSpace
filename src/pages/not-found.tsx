import { Link } from "react-router"
import { usePageTitle } from "@/lib/use-page-title"

export function NotFoundPage() {
  usePageTitle("Page not found — HUOC")
  return (
    <section className="px-4 pt-32 pb-24 text-center sm:px-6 sm:pt-44">
      <meta name="robots" content="noindex" />
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-primary">
        Error 404
      </p>
      <h1 className="mt-3 font-heading text-4xl font-bold tracking-tight sm:text-5xl">
        That page does not exist
      </h1>
      <p className="mx-auto mt-6 max-w-md text-muted-foreground">
        The address may be mistyped or the page may have moved.
      </p>
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link
          to="/"
          className="rounded-lg border border-primary bg-primary px-6 py-3 font-mono text-sm text-primary-foreground hover:bg-primary/90"
        >
          Go to the home page
        </Link>
        <Link
          to="/inside"
          className="rounded-lg border border-border px-6 py-3 font-mono text-sm text-foreground hover:bg-secondary/50"
        >
          Go inside HUOC
        </Link>
      </div>
    </section>
  )
}
