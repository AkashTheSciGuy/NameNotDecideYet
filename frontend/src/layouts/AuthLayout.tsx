import type { ReactNode } from 'react'
import { ShieldCheck } from 'lucide-react'

interface AuthLayoutProps {
  title: string
  description: string
  children: ReactNode
}

export function AuthLayout({
  title,
  description,
  children,
}: AuthLayoutProps) {
  return (
    <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">

      <section className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-xl">

        <div className="mb-8">
          <ShieldCheck className="mb-4 h-12 w-12 text-blue-400" />

          <p className="mb-4 text-sm font-medium text-blue-400">
            AI Job Scam Detector
          </p>

          <h1 className="text-3xl font-bold">{title}</h1>

          <p className="mt-2 text-sm text-slate-400">
            {description}
          </p>
        </div>

        {children}

      </section>

    </main>
  )
}
