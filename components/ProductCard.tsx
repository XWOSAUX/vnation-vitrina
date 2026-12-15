import { Product } from "@/types"
import Image from "next/image"

interface ProductCardProps {
  product: Product
  onView: (product: Product) => void
  index?: number
}

export function ProductCard({ product, onView, index = 0 }: ProductCardProps) {
  const basePrice = product.variants[0]?.price || 0

  return (
    <div
      className="bg-[#12121a] border border-[#1f1f2e] rounded-lg overflow-hidden hover:border-[#00ff88]/50 hover:shadow-[0_0_30px_rgba(0,255,136,0.15)] transition-all duration-300 animate-fade-in-up"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="relative w-full aspect-[4/3] flex items-center justify-center overflow-hidden">
        <img
          src={product.image_url}
          alt={product.name}
          className="max-h-full max-w-full object-contain"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-b from-transparent to-[#12121a]" />
      </div>
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h2 className="text-xl font-semibold">{product.name}</h2>
          <span className="text-xs bg-[#00ff88]/10 text-[#00ff88] px-2 py-1 rounded border border-[#00ff88]/30">
            {product.type}
          </span>
        </div>
        <p className="text-gray-400 text-sm mb-2 font-mono">{product.brand}</p>
        {product.description && (
          <p className="text-gray-500 text-sm mb-4">{product.description}</p>
        )}

        {/* Цена и кнопка просмотра */}
        <div className="flex justify-between items-center mb-4 pb-4 border-b border-[#1f1f2e]">
          <p className="text-2xl font-bold font-mono">{basePrice}₽</p>
          <button
            onClick={() => onView(product)}
            className="px-4 py-2 bg-[#00ff88] text-black font-bold rounded hover:bg-[#00ff88]/90 transition-colors"
          >
            Посмотреть
          </button>
        </div>

        {/* Список вариантов */}
        <div className="space-y-1">
          {product.variants.slice(0, 3).map((variant) => (
            <div
              key={variant.id}
              className={`text-sm ${variant.in_stock ? "text-gray-300" : "text-gray-600 line-through"}`}
            >
              {variant.name}
            </div>
          ))}
          {product.variants.length > 3 && (
            <p className="text-xs text-gray-500 pt-1">
              +{product.variants.length - 3} ещё
            </p>
          )}
        </div>
      </div>
    </div>
  )
}