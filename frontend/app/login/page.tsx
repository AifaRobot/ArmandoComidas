'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { useLang } from '@/context/LangContext'

export default function LoginPage() {
  const { login } = useAuth()
  const { t } = useLang()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await login(email, password)
    } catch (err) {
      setError(err instanceof Error ? err.message : t('login.submit'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex">
      <div className="hidden lg:flex flex-col justify-center items-center w-1/2 bg-gradient-to-br from-orange-600 to-amber-500 text-white px-16 gap-6">
        <span className="text-8xl drop-shadow-lg">🍽️</span>
        <h2 className="text-3xl font-extrabold text-center leading-tight">{t('login.panelTitle')}</h2>
        <p className="text-orange-100 text-center text-sm max-w-xs">{t('login.panelSubtitle')}</p>
      </div>

      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-orange-50/40">
        <div className="bg-white rounded-2xl shadow-lg border border-orange-100 p-8 w-full max-w-sm">
          <div className="mb-7">
            <h1 className="text-2xl font-extrabold text-gray-900">{t('login.title')}</h1>
            <p className="text-sm text-gray-500 mt-1">{t('login.subtitle')}</p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
                {t('login.email')}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent bg-gray-50 placeholder:text-gray-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
                {t('login.password')}
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent bg-gray-50 placeholder:text-gray-300"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-2.5 rounded-xl">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="bg-orange-600 text-white py-3 rounded-xl hover:bg-orange-700 active:scale-[0.98] disabled:opacity-50 font-bold text-sm shadow-md shadow-orange-200 mt-1 cursor-pointer"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  {t('login.submitting')}
                </span>
              ) : t('login.submit')}
            </button>
          </form>

          <p className="text-sm text-center text-gray-500 mt-6">
            {t('login.noAccount')}{' '}
            <Link href="/register" className="text-orange-600 font-semibold hover:underline">
              {t('login.register')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
