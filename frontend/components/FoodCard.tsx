'use client'

import type { Food } from '@/lib/types'
import { useLang } from '@/context/LangContext'

interface Props {
  food: Food
  onAdd: (food: Food) => void
  isAuthenticated: boolean
}

const CARD_GRADIENTS = [
  'from-orange-400 to-rose-400',
  'from-amber-400 to-orange-500',
  'from-rose-400 to-pink-500',
  'from-orange-300 to-amber-500',
  'from-red-400 to-orange-400',
  'from-yellow-400 to-orange-400',
]

function getGradient(id: number) {
  return CARD_GRADIENTS[id % CARD_GRADIENTS.length]
}

export default function FoodCard({ food, onAdd, isAuthenticated }: Props) {
  const { t } = useLang()

  return (
    <div className="bg-white rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col border border-orange-100">

      {/* Image area */}
      <div className={`relative h-48 bg-gradient-to-br ${getGradient(food.id)} overflow-hidden`}>
        {food.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={food.imageUrl}
            alt={food.name}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-6xl select-none drop-shadow">🍛</span>
          </div>
        )}
        <span className="absolute bottom-2 right-2 bg-white/90 backdrop-blur-sm text-orange-600 font-extrabold text-sm px-2.5 py-1 rounded-xl shadow">
          ${Number(food.price).toFixed(2)}
        </span>
      </div>

      <div className="p-4 flex flex-col flex-1 gap-3">
        <div>
          <h3 className="font-bold text-gray-900 text-base leading-tight">{food.name}</h3>
          {food.description && (
            <p className="text-sm text-gray-500 mt-1 line-clamp-2">{food.description}</p>
          )}
        </div>

        {food.ingredients.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {food.ingredients.map((fi) => (
              <span
                key={fi.ingredientId}
                className="text-xs bg-orange-50 text-orange-700 border border-orange-100 px-2 py-0.5 rounded-full"
              >
                {fi.ingredientName}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto">
          <button
            onClick={() => onAdd(food)}
            disabled={!isAuthenticated}
            className="w-full bg-orange-600 text-white text-sm font-semibold py-2.5 rounded-xl hover:bg-orange-700 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed shadow-sm cursor-pointer"
            title={!isAuthenticated ? t('foodCard.signInToOrder') : t('foodCard.addToCart')}
          >
            {t('foodCard.addToCart')}
          </button>
        </div>
      </div>
    </div>
  )
}
