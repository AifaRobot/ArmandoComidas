'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import type { Order } from '@/lib/types'
import Button from '@/components/Button'
import { useLang } from '@/context/LangContext'

const STATUS_CONFIG: Record<string, { color: string; dot: string }> = {
  RESERVED: { color: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-400' },
  PAID:      { color: 'bg-blue-50 text-blue-700 border-blue-200',   dot: 'bg-blue-400' },
  CONFIRMED: { color: 'bg-green-50 text-green-700 border-green-200', dot: 'bg-green-400' },
  CANCELLED: { color: 'bg-gray-100 text-gray-500 border-gray-200',  dot: 'bg-gray-400' },
  EXPIRED:   { color: 'bg-red-50 text-red-600 border-red-200',      dot: 'bg-red-400' },
}

export default function OrdersPage() {
  const { t } = useLang()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api.orders.list()
      .then(setOrders)
      .catch(() => setError(t('orders.subtitle')))
      .finally(() => setLoading(false))
  }, [t])

  const handleCancel = async (id: number) => {
    try {
      const updated = await api.orders.cancel(id)
      setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)))
    } catch (e) {
      alert(e instanceof Error ? e.message : t('orders.cancel'))
    }
  }

  const handlePay = async (id: number) => {
    try {
      const payment = await api.orders.pay(id)
      window.location.href = payment.checkoutUrl
    } catch (e) {
      alert(e instanceof Error ? e.message : t('orders.payNow'))
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-7">
        <h1 className="text-2xl font-extrabold text-gray-900">{t('orders.title')}</h1>
        <p className="text-sm text-gray-500 mt-1">{t('orders.subtitle')}</p>
      </div>

      {loading && (
        <div className="flex flex-col gap-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl h-32 animate-pulse border border-orange-100" />
          ))}
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">{error}</div>
      )}

      {!loading && orders.length === 0 && (
        <div className="text-center py-20 text-gray-400">
          <span className="text-5xl block mb-3">📦</span>
          <p>{t('orders.empty')}</p>
          <a href="/" className="text-orange-600 text-sm font-semibold hover:underline mt-2 block">
            {t('orders.browseMenu')}
          </a>
        </div>
      )}

      <div className="flex flex-col gap-4">
        {orders.map((order) => {
          const cfg = STATUS_CONFIG[order.status] ?? STATUS_CONFIG.CANCELLED
          return (
            <div key={order.id} className="bg-white rounded-2xl border border-orange-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between px-5 py-3 border-b border-gray-50 bg-orange-50/50">
                <span className="font-bold text-gray-800 text-sm">{t('orders.orderHash')}{order.id}</span>
                <span className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${cfg.color}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                  {t(`orders.status.${order.status}`)}
                </span>
              </div>

              <div className="px-5 py-4">
                <ul className="space-y-1 mb-4">
                  {order.items.map((item) => (
                    <li key={item.foodId} className="flex items-center gap-2 text-sm text-gray-700">
                      <span className="text-orange-400">•</span>
                      <span className="font-medium">{item.foodName}</span>
                      <span className="text-gray-400 ml-auto">× {item.quantity}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">
                    {t('orders.expires')} {new Date(order.expiresAt).toLocaleString()}
                  </span>
                  {order.status === 'RESERVED' && (
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => handlePay(order.id)}>{t('orders.payNow')}</Button>
                      <Button size="sm" variant="secondary" onClick={() => handleCancel(order.id)}>{t('orders.cancel')}</Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
