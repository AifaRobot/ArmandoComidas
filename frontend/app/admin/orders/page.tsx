'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import type { Order } from '@/lib/types'
import Button from '@/components/Button'
import { useLang } from '@/context/LangContext'
import Spinner from '@/components/Spinner'

const STATUS_CONFIG: Record<string, { color: string; dot: string }> = {
  RESERVED: { color: 'bg-amber-50 text-amber-700',  dot: 'bg-amber-400' },
  PAID:      { color: 'bg-blue-50 text-blue-700',    dot: 'bg-blue-400' },
  CONFIRMED: { color: 'bg-green-50 text-green-700',  dot: 'bg-green-400' },
  CANCELLED: { color: 'bg-gray-100 text-gray-500',   dot: 'bg-gray-400' },
  EXPIRED:   { color: 'bg-red-50 text-red-600',      dot: 'bg-red-400' },
}

export default function AdminOrdersPage() {
  const { t } = useLang()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.orders.list().then(setOrders).finally(() => setLoading(false))
  }, [])

  const handleConfirm = async (id: number) => {
    try {
      const updated = await api.orders.confirm(id)
      setOrders((p) => p.map((o) => (o.id === updated.id ? updated : o)))
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Error')
    }
  }

  const handleCancel = async (id: number) => {
    if (!confirm(t('admin.orders.cancel') + '?')) return
    try {
      const updated = await api.orders.cancel(id)
      setOrders((p) => p.map((o) => (o.id === updated.id ? updated : o)))
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Error')
    }
  }

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-900 mb-6">{t('admin.orders.title')}</h1>

      {loading && <Spinner />}

      {!loading && (
        <div className="bg-white rounded-2xl border border-orange-100 overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-orange-50/60 border-b border-orange-100">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">{t('admin.orders.colId')}</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">{t('admin.orders.colStatus')}</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">{t('admin.orders.colItems')}</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">{t('admin.orders.colExpires')}</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.map((order) => {
                const cfg = STATUS_CONFIG[order.status] ?? STATUS_CONFIG.CANCELLED
                return (
                  <tr key={order.id} className="hover:bg-orange-50/30">
                    <td className="px-4 py-3 font-bold text-gray-800">#{order.id}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${cfg.color}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                        {t(`orders.status.${order.status}`)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600 max-w-xs truncate">
                      {order.items.map((i) => `${i.foodName} ×${i.quantity}`).join(', ')}
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs whitespace-nowrap">
                      {new Date(order.expiresAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2 justify-end">
                        {(order.status === 'RESERVED' || order.status === 'PAID') && (
                          <Button variant="ghost" size="sm" onClick={() => handleConfirm(order.id)} className="bg-green-50 text-green-700 hover:bg-green-100 border-green-200">
                            {t('admin.orders.confirm')}
                          </Button>
                        )}
                        {(order.status === 'RESERVED' || order.status === 'PAID') && (
                          <Button variant="ghost" size="sm" onClick={() => handleCancel(order.id)} className="bg-red-50 text-red-600 hover:bg-red-100 border-red-200">
                            {t('admin.orders.cancel')}
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
