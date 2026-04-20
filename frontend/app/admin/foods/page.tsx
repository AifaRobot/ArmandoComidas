'use client'

import { useEffect, useRef, useState } from 'react'
import { api } from '@/lib/api'
import type { Food, Ingredient } from '@/lib/types'
import Button from '@/components/Button'
import { uploadImage } from '@/lib/cloudinary'
import { useLang } from '@/context/LangContext'
import Spinner from '@/components/Spinner'

interface FoodForm { name: string; description: string; price: string; active: boolean; imageUrl: string }
const emptyForm: FoodForm = { name: '', description: '', price: '', active: true, imageUrl: '' }

export default function AdminFoodsPage() {
  const { t } = useLang()
  const [foods, setFoods] = useState<Food[]>([])
  const [ingredients, setIngredients] = useState<Ingredient[]>([])
  const [modal, setModal] = useState<'create' | 'edit' | null>(null)
  const [selected, setSelected] = useState<Food | null>(null)
  const [form, setForm] = useState<FoodForm>(emptyForm)
  const [fiMap, setFiMap] = useState<Record<number, string>>({})
  const [ingSelectId, setIngSelectId] = useState<string>('')
  const [ingQty, setIngQty] = useState<string>('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [loading, setLoading] = useState(true)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    Promise.all([api.foods.listAdmin(), api.ingredients.list()])
      .then(([f, i]) => { setFoods(f); setIngredients(i) })
      .finally(() => setLoading(false))
  }, [])

  const openCreate = () => { setForm(emptyForm); setSelected(null); setModal('create') }
  const openEdit = (food: Food) => {
    setForm({ name: food.name, description: food.description, price: String(food.price), active: food.active, imageUrl: food.imageUrl ?? '' })
    const map: Record<number, string> = {}
    food.ingredients.forEach((fi) => { map[fi.ingredientId] = String(fi.quantityRequired) })
    setFiMap(map)
    setIngSelectId('')
    setIngQty('')
    setSelected(food)
    setModal('edit')
  }
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError(null)
    try {
      const url = await uploadImage(file)
      setForm((f) => ({ ...f, imageUrl: url }))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Image upload failed')
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSaving(true)
    try {
      if (modal === 'create') {
        const food = await api.foods.create({ name: form.name, description: form.description, price: Number(form.price), imageUrl: form.imageUrl || undefined })
        setFoods((p) => [...p, food])
      } else if (modal === 'edit' && selected) {
        const updated = await api.foods.update(selected.id, { name: form.name, description: form.description, price: Number(form.price), active: form.active, imageUrl: form.imageUrl || undefined })
        const items = Object.entries(fiMap)
          .filter(([, qty]) => qty !== '' && Number(qty) > 0)
          .map(([id, qty]) => ({ ingredientId: Number(id), quantityRequired: Number(qty) }))
        const food = await api.foods.setIngredients(updated.id, items)
        setFoods((p) => p.map((f) => f.id === food.id ? food : f))
      }
      setModal(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm(t('admin.foods.btnDelete') + '?')) return
    const updated = await api.foods.delete(id)
    setFoods((p) => p.map((f) => f.id === id ? updated : f))
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-900">{t('admin.foods.title')}</h1>
        <Button onClick={openCreate}>{t('admin.foods.new')}</Button>
      </div>

      {loading ? <Spinner /> : <div className="bg-white rounded-2xl border border-orange-100 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-orange-50/60 border-b border-orange-100">
            <tr>
              <th className="px-4 py-3 w-12" />
              <th className="text-left px-4 py-3 font-semibold text-gray-600">{t('admin.foods.colName')}</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">{t('admin.foods.colPrice')}</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">{t('admin.foods.colActive')}</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">{t('admin.foods.colIngredients')}</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {foods.map((food) => (
              <tr key={food.id} className="hover:bg-orange-50/30">
                <td className="px-4 py-3">
                  {food.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={food.imageUrl} alt={food.name} className="w-9 h-9 rounded-lg object-cover" />
                  ) : (
                    <div className="w-9 h-9 rounded-lg bg-orange-100 flex items-center justify-center text-base">🍛</div>
                  )}
                </td>
                <td className="px-4 py-3 font-medium text-gray-900">{food.name}</td>
                <td className="px-4 py-3 text-gray-600">${Number(food.price).toFixed(2)}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${food.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {food.active ? t('admin.foods.active') : t('admin.foods.inactive')}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-500">{food.ingredients.length} items</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2 justify-end">
                    <Button variant="ghost" size="sm" onClick={() => openEdit(food)}>{t('admin.foods.btnEdit')}</Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(food.id)} className="bg-red-50 text-red-600 hover:bg-red-100 border-red-200">{t('admin.foods.btnDelete')}</Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>}

      {/* Create / Edit Modal */}
      {(modal === 'create' || modal === 'edit') && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl border border-orange-100 max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold text-gray-900 mb-4">
              {modal === 'create' ? t('admin.foods.modalNewTitle') : t('admin.foods.modalEditTitle')}
            </h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <div>
                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="cursor-pointer border-2 border-dashed border-orange-200 rounded-xl overflow-hidden hover:border-orange-400 transition-colors"
                >
                  {form.imageUrl ? (
                    <div className="relative group">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={form.imageUrl} alt="Preview" className="w-full h-36 object-cover" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-sm font-medium transition-opacity">
                        {uploading ? t('admin.foods.uploading') : t('admin.foods.changeImage')}
                      </div>
                    </div>
                  ) : (
                    <div className="h-36 flex flex-col items-center justify-center gap-2 text-gray-400">
                      {uploading ? (
                        <span className="w-6 h-6 border-2 border-orange-400 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          <span className="text-3xl">📷</span>
                          <span className="text-xs">{t('admin.foods.uploadImage')}</span>
                        </>
                      )}
                    </div>
                  )}
                </div>
                {form.imageUrl && (
                  <button type="button" onClick={() => setForm((f) => ({ ...f, imageUrl: '' }))} className="text-xs text-red-500 hover:underline mt-1 cursor-pointer">
                    {t('admin.foods.removeImage')}
                  </button>
                )}
              </div>

              <input placeholder={t('admin.foods.namePlaceholder')} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-gray-50" />
              <input placeholder={t('admin.foods.descPlaceholder')} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-gray-50" />
              <input placeholder={t('admin.foods.pricePlaceholder')} type="number" step="0.01" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-gray-50" />
              {modal === 'edit' && (
                <>
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">{t('admin.foods.ingredientsModalTitle')}</p>
                    {/* Selector para agregar ingrediente */}
                    <div className="flex gap-2 mb-2">
                      <select
                        value={ingSelectId}
                        onChange={(e) => setIngSelectId(e.target.value)}
                        className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-gray-50"
                      >
                        <option value="">Seleccionar ingrediente…</option>
                        {ingredients
                          .filter((ing) => !fiMap[ing.id])
                          .map((ing) => (
                            <option key={ing.id} value={ing.id}>{ing.name}</option>
                          ))}
                      </select>
                      <input
                        type="number" step="0.01" min="0" placeholder="Cant."
                        value={ingQty}
                        onChange={(e) => setIngQty(e.target.value)}
                        className="border border-gray-200 rounded-xl px-3 py-2 text-sm w-20 focus:outline-none focus:ring-2 focus:ring-orange-400 bg-gray-50"
                      />
                      <button
                        type="button"
                        disabled={!ingSelectId || !ingQty || Number(ingQty) <= 0}
                        onClick={() => {
                          setFiMap((prev) => ({ ...prev, [Number(ingSelectId)]: ingQty }))
                          setIngSelectId('')
                          setIngQty('')
                        }}
                        className="px-3 py-2 rounded-xl bg-orange-500 text-white text-sm font-medium hover:bg-orange-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      >
                        +
                      </button>
                    </div>
                    {/* Lista de ingredientes agregados */}
                    {Object.keys(fiMap).length > 0 && (
                      <div className="flex flex-col gap-1 max-h-40 overflow-y-auto border border-gray-100 rounded-xl p-2 bg-gray-50">
                        {Object.entries(fiMap).map(([id, qty]) => {
                          const ing = ingredients.find((i) => i.id === Number(id))
                          return (
                            <div key={id} className="flex items-center gap-2 text-sm">
                              <span className="flex-1 text-gray-700">{ing?.name ?? `#${id}`}</span>
                              <input
                                type="number" step="0.01" min="0"
                                value={qty}
                                onChange={(e) => setFiMap((prev) => ({ ...prev, [Number(id)]: e.target.value }))}
                                className="border border-gray-200 rounded-lg px-2 py-1 text-sm w-20 focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white"
                              />
                              <button
                                type="button"
                                onClick={() => setFiMap((prev) => { const next = { ...prev }; delete next[Number(id)]; return next })}
                                className="text-red-400 hover:text-red-600 font-bold px-1"
                              >
                                ×
                              </button>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                  <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                    <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
                    {t('admin.foods.activeLabel')}
                  </label>
                </>
              )}
              {error && <p className="text-red-500 text-sm bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
              <div className="flex gap-2 mt-1">
                <Button type="submit" loading={saving || uploading} className="flex-1">{t('admin.foods.save')}</Button>
                <Button type="button" variant="secondary" onClick={() => setModal(null)} className="flex-1">{t('admin.foods.cancel')}</Button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}
