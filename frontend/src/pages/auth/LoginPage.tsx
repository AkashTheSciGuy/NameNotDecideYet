import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, LoaderCircle } from 'lucide-react'

import { AuthLayout } from '../../layouts/AuthLayout'
import { useAuth } from '../../hooks/useAuth'
import { getApiError } from '../../utils/apiError'

export function LoginPage() {
  const navigate = useNavigate()
  const { login, isAuthenticated, isLoading } = useAuth()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      await login({
        username: username.trim(),
        password,
      })

      navigate('/dashboard', { replace: true })
    } catch (error) {
      setError(getApiError(error))
    } finally {
      setSubmitting(false)
    }
  }

  if (isLoading) {
    return <div className="p-8">Loading...</div>
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <AuthLayout
      title="Welcome back"
      description="Sign in to manage your job applications."
    >
      <form onSubmit={handleSubmit} className="space-y-5">

        {error && (
          <div role="alert" className="form-error">{error}</div>
        )}

        <div>
          <label htmlFor="username" className="form-label">
            Username
          </label>

          <input
            id="username"
            className="form-input"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="Enter your username"
            autoComplete="username"
            maxLength={50}
            required
          />
        </div>

        <div>
          <label htmlFor="password" className="form-label">
            Password
          </label>

          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              className="form-input pr-12"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              maxLength={128}
              required
            />

            <button
              type="button"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-3.5 text-slate-400"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="primary-button flex items-center justify-center gap-2"
        >
          {submitting && <LoaderCircle className="animate-spin" size={18} />}
          {submitting ? 'Signing in...' : 'Sign in'}
        </button>

        <p className="text-center text-sm text-slate-400">
          Don't have an account?{' '}
          <Link to="/register" className="text-blue-400 hover:underline">
            Create account
          </Link>
        </p>

      </form>
    </AuthLayout>
  )
}
