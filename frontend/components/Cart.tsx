'use client'

import { useState } from 'react'
import type { Food } from '@/lib/types'
import { api } from '@/lib/api'
import Button from '@/components/Button'
import { useLang } from '@/context/LangContext'

interface CartItem {
  food: Food
  quantity: number
}

interface Props {
  items: CartItem[]
  onUpdate: (items: CartItem[]) => void
}

export default function Cart({ items, onUpdate }: Props) {
  const { t } = useLang()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const total = items.reduce((sum, i) => sum + Number(i.food.price) * i.quantity, 0)

  const changeQty = (foodId: number, delta: number) => {
    onUpdate(
      items
        .map((i) => (i.food.id === foodId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    )
  }

  const handleReserve = async () => {
    if (items.length === 0) return
    setLoading(true)
    setError(null)
    try {
      const order = await api.orders.reserve(
        items.map((i) => ({ foodId: i.food.id, quantity: i.quantity }))
      )
      const payment = await api.orders.pay(order.id)
      onUpdate([])
      window.location.href = payment.checkoutUrl
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong')
      setLoading(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 gap-3 text-center">
        <span className="text-4xl">🛒</span>
        <p className="text-sm text-gray-500 leading-relaxed">
          {t('home.cartEmpty')}<br />
          <span className="text-gray-400">{t('home.cartEmptyHint')}</span>
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {items.map(({ food, quantity }) => (
        <div key={food.id} className="flex items-center gap-2 py-2 border-b border-gray-100 last:border-0">
          <span className="text-sm text-gray-800 font-medium flex-1 leading-tight">{food.name}</span>
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg px-1 py-0.5">
            <button
              onClick={() => changeQty(food.id, -1)}
              className="w-6 h-6 flex items-center justify-center rounded-md hover:bg-white text-gray-600 font-bold text-base leading-none cursor-pointer"
            >
              −
            </button>
            <span className="w-5 text-center text-sm font-semibold text-gray-800">{quantity}</span>
            <button
              onClick={() => changeQty(food.id, 1)}
              className="w-6 h-6 flex items-center justify-center rounded-md hover:bg-white text-gray-600 font-bold text-base leading-none cursor-pointer"
            >
              +
            </button>
          </div>
          <span className="text-sm font-bold text-gray-900 w-14 text-right">
            ${(Number(food.price) * quantity).toFixed(2)}
          </span>
        </div>
      ))}

      <div className="flex justify-between items-center pt-2">
        <span className="text-sm text-gray-500">{t('home.cartTotal')}</span>
        <span className="text-xl font-extrabold text-orange-600">${total.toFixed(2)}</span>
      </div>

      {error && (
        <p className="text-red-500 text-xs bg-red-50 px-3 py-2 rounded-lg">{error}</p>
      )}

      <Button onClick={handleReserve} loading={loading} className="w-full py-3 mt-1">
        🛒 {t('home.cartReserve')}
      </Button>
    </div>
  )
}
