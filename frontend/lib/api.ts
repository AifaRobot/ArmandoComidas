import type { Food, Ingredient, Order } from './types'

const PROXY = '/api/proxy'

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${PROXY}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: 'Request failed' }))
    throw new Error(error.error ?? 'Request failed')
  }
  if (res.status === 204) return undefined as T
  return res.json()
}

export const api = {
  foods: {
    list: () => apiFetch<Food[]>('/foods'),
    listAdmin: () => apiFetch<Food[]>('/foods/admin'),
    create: (data: { name: string; description: string; price: number; imageUrl?: string }) =>
      apiFetch<Food>('/foods', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: { name: string; description: string; price: number; active: boolean; imageUrl?: string }) =>
      apiFetch<Food>(`/foods/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => apiFetch<Food>(`/foods/${id}`, { method: 'DELETE' }),
    setIngredients: (id: number, items: { ingredientId: number; quantityRequired: number }[]) =>
      apiFetch<Food>(`/foods/${id}/ingredients`, { method: 'PUT', body: JSON.stringify(items) }),
  },
  ingredients: {
    list: () => apiFetch<Ingredient[]>('/ingredients'),
    create: (data: { name: string; totalStock: number }) =>
      apiFetch<Ingredient>('/ingredients', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: { name: string; totalStock: number }) =>
      apiFetch<Ingredient>(`/ingredients/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => apiFetch<void>(`/ingredients/${id}`, { method: 'DELETE' }),
  },
  orders: {
    reserve: (items: { foodId: number; quantity: number }[]) =>
      apiFetch<Order>('/orders/reserve', { method: 'POST', body: JSON.stringify({ items }) }),
    list: () => apiFetch<Order[]>('/orders'),
    pay: (id: number) =>
      apiFetch<{ checkoutUrl: string }>(`/orders/${id}/pay`, { method: 'POST' }),
    cancel: (id: number) =>
      apiFetch<Order>(`/orders/${id}/cancel`, { method: 'POST' }),
    confirm: (id: number) =>
      apiFetch<Order>(`/orders/${id}/confirm`, { method: 'POST' }),
  },
}
