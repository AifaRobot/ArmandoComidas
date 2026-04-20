'use client'

import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { useLang } from '@/context/LangContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { t, lang, setLang } = useLang()

  return (
    <nav className="bg-orange-600 shadow-lg px-6 py-0">
      <div className="max-w-6xl mx-auto flex items-center justify-between h-16">
        <Link href="/" className="flex items-center gap-2 group">
          <span className="text-2xl">🍽️</span>
          <span className="text-xl font-bold text-white tracking-tight group-hover:text-orange-100">
            Armando Comidas
          </span>
        </Link>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Link
                href="/orders"
                className="text-sm text-orange-100 hover:text-white hover:bg-orange-500 px-3 py-2 rounded-lg font-medium"
              >
                {t('nav.myOrders')}
              </Link>
              {user.role === 'ADMIN' && (
                <Link
                  href="/admin/foods"
                  className="text-sm text-orange-100 hover:text-white hover:bg-orange-500 px-3 py-2 rounded-lg font-medium"
                >
                  {t('nav.admin')}
                </Link>
              )}
              <div className="flex items-center gap-3 ml-2 pl-3 border-l border-orange-500">
                <span className="text-sm text-orange-200 hidden sm:block">{user.email}</span>
                <button
                  onClick={logout}
                  className="text-sm bg-white text-orange-600 font-semibold px-3 py-1.5 rounded-lg hover:bg-orange-50 shadow-sm cursor-pointer"
                >
                  {t('nav.logout')}
                </button>
              </div>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm text-orange-100 hover:text-white hover:bg-orange-500 px-3 py-2 rounded-lg font-medium"
              >
                {t('nav.signIn')}
              </Link>
              <Link
                href="/register"
                className="text-sm bg-white text-orange-600 font-semibold px-4 py-2 rounded-lg hover:bg-orange-50 shadow-sm"
              >
                {t('nav.getStarted')}
              </Link>
            </>
          )}

          {/* Language switcher */}
          <div className="ml-2 pl-3 border-l border-orange-500 flex items-center gap-1">
            <button
              onClick={() => setLang('es')}
              className={`text-xs font-bold px-2 py-1 rounded-md cursor-pointer transition-all ${
                lang === 'es'
                  ? 'bg-white text-orange-600'
                  : 'text-orange-200 hover:text-white'
              }`}
            >
              ES
            </button>
            <button
              onClick={() => setLang('en')}
              className={`text-xs font-bold px-2 py-1 rounded-md cursor-pointer transition-all ${
                lang === 'en'
                  ? 'bg-white text-orange-600'
                  : 'text-orange-200 hover:text-white'
              }`}
            >
              EN
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}
