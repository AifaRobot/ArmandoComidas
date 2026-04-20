export interface Food {
  id: number
  name: string
  description: string
  price: number
  active: boolean
  imageUrl?: string
  ingredients: FoodIngredientItem[]
}

export interface FoodIngredientItem {
  ingredientId: number
  ingredientName: string
  quantityRequired: number
}

export interface Ingredient {
  id: number
  name: string
  totalStock: number
}

export interface Order {
  id: number
  status: 'RESERVED' | 'PAID' | 'CONFIRMED' | 'CANCELLED' | 'EXPIRED'
  createdAt: string
  expiresAt: string
  items: OrderItem[]
}

export interface OrderItem {
  foodId: number
  foodName: string
  quantity: number
}

export interface User {
  email: string
  role: 'USER' | 'ADMIN'
}
