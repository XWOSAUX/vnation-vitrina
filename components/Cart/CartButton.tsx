type Props = {
  count: number
  onClick: () => void
}

export function CartButton({ count, onClick }: Props) {
  return (
    <button
      onClick={onClick}
      className="relative px-4 py-2 bg-[#12121a] border border-[#1f1f2e] rounded-lg hover:border-[#00ff88]/50 transition-colors"
    >
      <span className="font-mono">Корзина</span>
      {count > 0 && (
        <span className="absolute -top-2 -right-2 w-6 h-6 bg-[#00ff88] text-black rounded-full text-xs font-bold flex items-center justify-center">
          {count}
        </span>
      )}
    </button>
  )
}