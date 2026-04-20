interface Props {
  size?: 'sm' | 'md' | 'lg'
}

const SIZES = {
  sm: 'w-8 h-8 border-2',
  md: 'w-14 h-14 border-4',
  lg: 'w-20 h-20 border-4',
}

export default function Spinner({ size = 'md' }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <div className={`${SIZES[size]} border-orange-200 border-t-orange-600 rounded-full animate-spin`} />
    </div>
  )
}
