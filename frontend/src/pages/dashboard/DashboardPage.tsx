import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { ShieldCheck, LogOut, UserCircle } from 'lucide-react'

import { useAuth } from '../../hooks/useAuth'

export function DashboardPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  function handleLogout() {
    queryClient.clear()
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">

      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 bg-slate-900 px-6 py-4">

        <div className="flex items-center gap-3">
          <ShieldCheck className="text-blue-400" size={30} />
          <h1 className="font-semibold">AI Job Scam Detector</h1>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2 hover:bg-slate-700"
        >
          <LogOut size={18} />
          Logout
        </button>

      </header>

      <section className="mx-auto max-w-5xl p-6">

        <h2 className="text-3xl font-bold">
          Welcome, {user?.username}
        </h2>

        <p className="mt-2 text-slate-400">
          Your Application Tracker workspace.
        </p>

        <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-6">

          <UserCircle className="mb-4 text-blue-400" size={42} />

          <h3 className="text-xl font-semibold">
            Account information
          </h3>

          <div className="mt-4 space-y-3 text-sm text-slate-300">
            <p>Username: {user?.username}</p>
            <p>Email: {user?.email}</p>
            <p className="break-all">User ID: {user?.id}</p>
            <p className="text-emerald-400">
              Authentication successful
            </p>
          </div>

        </div>

      </section>

    </main>
  )
}
