'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import type { Ingredient } from '@/lib/types'
import Button from '@/components/Button'
import { useLang } from '@/context/LangContext'
import Spinner from '@/components/Spinner'

interface IngForm { name: string; totalStock: string }
const emptyForm: IngForm = { name: '', totalStock: '' }

export default function AdminIngredientsPage() {
  const { t } = useLang()
  const [ingredients, setIngredients] = useState<Ingredient[]>([])
  const [modal, setModal] = useState<'create' | 'edit' | null>(null)
  const [selected, setSelected] = useState<Ingredient | null>(null)
  const [form, setForm] = useState<IngForm>(emptyForm)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.ingredients.list()
      .then(setIngredients)
      .finally(() => setLoading(false))
  }, [])

  const openCreate = () => { setForm(emptyForm); setSelected(null); setModal('create') }
  const openEdit = (ing: Ingredient) => {
    setForm({ name: ing.name, totalStock: String(ing.totalStock) })
    setSelected(ing)
    setModal('edit')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSaving(true)
    try {
      const data = { name: form.name, totalStock: Number(form.totalStock) }
      if (modal === 'create') {
        const ing = await api.ingredients.create(data)
        setIngredients((p) => [...p, ing])
      } else if (modal === 'edit' && selected) {
        const ing = await api.ingredients.update(selected.id, data)
        setIngredients((p) => p.map((i) => i.id === ing.id ? ing : i))
      }
      setModal(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm(t('admin.ingredients.btnDelete') + '?')) return
    try {
      await api.ingredients.delete(id)
      setIngredients((p) => p.filter((i) => i.id !== id))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error')
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-900">{t('admin.ingredients.title')}</h1>
        <Button onClick={openCreate}>{t('admin.ingredients.new')}</Button>
      </div>

      {error && !modal && <p className="text-red-500 text-sm bg-red-50 px-3 py-2 rounded-lg mb-4">{error}</p>}

      {loading ? <Spinner /> : <div className="bg-white rounded-2xl border border-orange-100 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-orange-50/60 border-b border-orange-100">
            <tr>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">{t('admin.ingredients.colName')}</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">{t('admin.ingredients.colStock')}</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {ingredients.map((ing) => (
              <tr key={ing.id} className="hover:bg-orange-50/30">
                <td className="px-4 py-3 font-medium text-gray-900">{ing.name}</td>
                <td className="px-4 py-3 text-gray-600">{ing.totalStock}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2 justify-end">
                    <Button variant="ghost" size="sm" onClick={() => openEdit(ing)}>{t('admin.ingredients.btnEdit')}</Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(ing.id)} className="bg-red-50 text-red-600 hover:bg-red-100 border-red-200">{t('admin.ingredients.btnDelete')}</Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>}

      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl border border-orange-100">
            <h2 className="text-lg font-bold text-gray-900 mb-4">
              {modal === 'create' ? t('admin.ingredients.modalNewTitle') : t('admin.ingredients.modalEditTitle')}
            </h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <input placeholder={t('admin.ingredients.namePlaceholder')} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-gray-50" />
              <input placeholder={t('admin.ingredients.stockPlaceholder')} type="number" step="0.01" min="0" value={form.totalStock} onChange={(e) => setForm({ ...form, totalStock: e.target.value })} required className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-gray-50" />
              {error && <p className="text-red-500 text-sm bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
              <div className="flex gap-2 mt-1">
                <Button type="submit" loading={saving} className="flex-1">{t('admin.ingredients.save')}</Button>
                <Button type="button" variant="secondary" onClick={() => setModal(null)} className="flex-1">{t('admin.ingredients.cancel')}</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
