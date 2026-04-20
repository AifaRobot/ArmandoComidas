'use client'

import { useEffect, useRef, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useLang } from '@/context/LangContext'
import FoodCard from '@/components/FoodCard'
import Cart from '@/components/Cart'
import type { Food } from '@/lib/types'
import { api } from '@/lib/api'
import Link from 'next/link'

interface CartItem { food: Food; quantity: number }

export default function Home() {
  const { user } = useAuth()
  const { t } = useLang()
  const [foods, setFoods] = useState<Food[]>([])
  const [cart, setCart] = useState<CartItem[]>(() => {
    if (typeof window === 'undefined') return []
    try {
      const stored = localStorage.getItem('cart')
      return stored ? JSON.parse(stored) : []
    } catch { return [] }
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const isFirstRender = useRef(true)

  useEffect(() => {
    if (isFirstRender.current) { isFirstRender.current = false; return }
    localStorage.setItem('cart', JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    api.foods.list()
      .then(setFoods)
      .catch(() => setError(t('home.menuError')))
      .finally(() => setLoading(false))
  }, [t])

  const addToCart = (food: Food) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.food.id === food.id)
      if (existing) {
        return prev.map((i) => i.food.id === food.id ? { ...i, quantity: i.quantity + 1 } : i)
      }
      return [...prev, { food, quantity: 1 }]
    })
  }

  return (
    <>
      {/* Hero */}
      <div className="bg-gradient-to-br from-orange-600 via-orange-500 to-amber-500 text-white">
        <div className="max-w-6xl mx-auto px-6 py-10 flex items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight tracking-tight">
              {t('home.heroTitle')} <br className="hidden sm:block" />
              <span className="text-orange-100">{t('home.heroTitleHighlight')}</span>
            </h1>
            <p className="mt-2 text-orange-100 text-sm sm:text-base max-w-sm">
              {t('home.heroSubtitle')}
            </p>
            {!user && (
              <div className="mt-5 flex gap-3">
                <Link
                  href="/register"
                  className="bg-white text-orange-600 font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-orange-50 shadow"
                >
                  {t('nav.getStarted')}
                </Link>
                <Link
                  href="/login"
                  className="border border-white/50 text-white font-medium px-5 py-2.5 rounded-xl text-sm hover:bg-white/10"
                >
                  {t('nav.signIn')}
                </Link>
              </div>
            )}
          </div>
          <span className="text-8xl hidden sm:block select-none drop-shadow-md">🍽️</span>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 py-8 flex gap-8 items-start">
        {/* Menu */}
        <div className="flex-1 min-w-0">
          <h2 className="text-lg font-bold text-gray-800 mb-5 flex items-center gap-2">
            <span className="w-1 h-5 bg-orange-500 rounded-full inline-block" />
            {t('home.menuTitle')}
          </h2>

          {loading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl h-56 animate-pulse border border-orange-100" />
              ))}
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
              {error}
            </div>
          )}

          {!loading && !error && foods.length === 0 && (
            <div className="text-center py-20 text-gray-400">
              <span className="text-5xl block mb-3">🍽️</span>
              {t('home.menuEmpty')}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {foods.map((food) => (
              <FoodCard key={food.id} food={food} onAdd={addToCart} isAuthenticated={!!user} />
            ))}
          </div>

          {!user && foods.length > 0 && (
            <p className="mt-8 text-sm text-gray-400 text-center">
              <Link href="/login" className="text-orange-600 font-semibold hover:underline">
                {t('home.loginPrompt')}
              </Link>{' '}
              {t('home.loginPromptSuffix')}
            </p>
          )}
        </div>

        {/* Cart */}
        <aside className="w-72 shrink-0 sticky top-6">
          <div className="bg-white rounded-2xl border border-orange-100 shadow-md overflow-hidden">
            <div className="bg-gradient-to-r from-orange-50 to-amber-50 border-b border-orange-100 px-5 py-3 flex items-center justify-between">
              <h2 className="font-bold text-gray-800 text-sm">{t('home.cartTitle')}</h2>
              {cart.length > 0 && (
                <span className="bg-orange-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  {cart.reduce((s, i) => s + i.quantity, 0)}
                </span>
              )}
            </div>
            <div className="p-5">
              <Cart items={cart} onUpdate={setCart} />
            </div>
          </div>
        </aside>
      </div>
    </>
  )
}
