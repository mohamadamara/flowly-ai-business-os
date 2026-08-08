// Instant navigation skeleton for the whole dashboard segment.
// This file creates a Suspense boundary around every dashboard page, so
// clicking a sidebar link swaps to this skeleton immediately instead of
// freezing on the previous page while the server component runs its
// Supabase queries. Data then streams in when it's ready.

function Bar({ className = '' }: { className?: string }) {
  return <div className={`rounded-md bg-white/[0.06] ${className}`} />
}

function CardSkeleton({ className = '', children }: { className?: string; children?: React.ReactNode }) {
  return <div className={`rounded-card border border-line bg-surface ${className}`}>{children}</div>
}

export default function DashboardLoading() {
  return (
    <div className="animate-pulse space-y-6" aria-busy="true" aria-label="Loading">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Bar className="h-7 w-52" />
          <Bar className="h-4 w-72" />
        </div>
        <Bar className="h-9 w-32" />
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <CardSkeleton key={i} className="p-5">
            <Bar className="h-3 w-20" />
            <Bar className="mt-4 h-7 w-24" />
            <Bar className="mt-3 h-3 w-16" />
          </CardSkeleton>
        ))}
      </div>

      {/* Main content: wide block + side block */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <CardSkeleton className="p-5 lg:col-span-2">
          <Bar className="h-4 w-40" />
          <Bar className="mt-6 h-48 w-full" />
        </CardSkeleton>
        <CardSkeleton className="p-5">
          <Bar className="h-4 w-32" />
          <div className="mt-6 space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="h-8 w-8 flex-none rounded-full bg-white/[0.06]" />
                <div className="flex-1 space-y-2">
                  <Bar className="h-3 w-3/4" />
                  <Bar className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </CardSkeleton>
      </div>
    </div>
  )
}
