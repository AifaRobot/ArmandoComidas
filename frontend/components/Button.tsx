import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost'
type Size = 'sm' | 'md'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
}

const VARIANTS: Record<Variant, string> = {
  primary:   'bg-orange-600 text-white hover:bg-orange-700 shadow-sm shadow-orange-200 font-bold',
  secondary: 'bg-gray-100 text-gray-700 hover:bg-gray-200 font-semibold',
  danger:    'bg-red-50 text-red-600 hover:bg-red-100 font-semibold border border-red-200',
  ghost:     'bg-gray-100 text-gray-600 hover:bg-gray-200 font-semibold border border-gray-200',
}

const SIZES: Record<Size, string> = {
  sm: 'text-xs px-3 py-1.5 rounded-lg',
  md: 'text-sm px-4 py-2 rounded-xl',
}

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className = '',
  children,
  ...props
}: Props) {
  return (
    <button
      disabled={disabled || loading}
      className={[
        'cursor-pointer inline-flex items-center justify-center gap-2',
        'active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed',
        'transition-all duration-150',
        VARIANTS[variant],
        SIZES[size],
        className,
      ].join(' ')}
      {...props}
    >
      {loading && (
        <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
      )}
      {children}
    </button>
  )
}
