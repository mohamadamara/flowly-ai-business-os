import type { ReactNode } from 'react'

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen bg-[#080810] px-4 py-10">
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div
          className="h-[420px] w-[420px] rounded-full blur-3xl"
          style={{ background: 'radial-gradient(circle, rgba(123,47,255,0.08) 0%, rgba(123,47,255,0) 70%)' }}
        />
      </div>

      <div className="relative z-10 flex min-h-[calc(100vh-5rem)] flex-col items-center justify-center">
        <div className="mb-8 flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl text-lg font-bold text-white"
            style={{ background: 'linear-gradient(135deg, #00B4FF, #7B2FFF)', fontFamily: "'Syne', sans-serif" }}
          >
            F
          </div>
          <span className="text-[20px] font-semibold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>
            Flowly
          </span>
        </div>

        {children}
      </div>
    </div>
  )
}
