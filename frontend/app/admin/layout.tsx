'use client'

import Link from 'next/link'
import { useLang } from '@/context/LangContext'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { t } = useLang()

  const NAV = [
    { href: '/admin/foods', label: t('admin.nav.foods'), icon: '🍛' },
    { href: '/admin/ingredients', label: t('admin.nav.ingredients'), icon: '🥕' },
    { href: '/admin/orders', label: t('admin.nav.orders'), icon: '📦' },
  ]

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <aside className="w-56 shrink-0 bg-white border-r border-orange-100 p-4">
        <div className="mb-5 px-2">
          <p className="text-xs font-bold text-orange-600 uppercase tracking-widest">{t('admin.nav.panel')}</p>
        </div>
        <nav className="flex flex-col gap-1">
          {NAV.map(({ href, label, icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-2.5 text-sm text-gray-600 hover:text-orange-700 hover:bg-orange-50 px-3 py-2.5 rounded-xl font-medium"
            >
              <span>{icon}</span>
              {label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="flex-1 p-6 overflow-auto">{children}</div>
    </div>
  )
}
