"use client"

import { useState } from "react"
import { Product, Variant } from "@/types"
import { CartItem } from "@/types"
import { useToast } from "@/hooks/useToast"

interface ProductModalProps {
  product: Product
  onClose: () => void
  onAddToCart: (item: {
    productId: string
    variantId: string
    productName: string
    variantName: string
    productType: string
    price: number
  }) => void
}

export function ProductModal({ product, onClose, onAddToCart }: ProductModalProps) {
  const toast = useToast()  
  
  if (!product) return null

  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(
    (product.variants ?? []).find(v => v.in_stock) ?? (product.variants ?? [])[0] ?? null
  )

  const handleAdd = () => {
    if (!selectedVariant) return
    onAddToCart({
      productId: product.id,
      variantId: selectedVariant.id,
      productName: product.name,
      variantName: selectedVariant.name,
      productType: product.type,
      price: selectedVariant.price,
    })
    toast.success("Добавлено в корзину")
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/80 z-40" onClick={onClose} />

      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl max-h-[90vh] bg-[#12121a] border border-[#1f1f2e] rounded-lg z-50 flex flex-col">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white transition-colors z-10"
        >
          ✕
        </button>

        {/* скроллящаяся область: картинка + инфо + варианты */}
        <div className="flex-1 overflow-y-auto">
          <div className="w-full h-[50vh] max-h-[420px] flex items-center justify-center overflow-hidden">
            <img
              src={product.image_url}
              alt={product.name}
              className="max-h-full max-w-full object-contain"
            />
          </div>

          <div className="p-6">
            <div className="flex justify-between items-start mb-2">
              <h2 className="text-2xl font-semibold">{product.name}</h2>
              <span className="text-xs bg-[#00ff88]/10 text-[#00ff88] px-2 py-1 rounded border border-[#00ff88]/30">
                {product.type}
              </span>
            </div>
            <p className="text-gray-400 text-sm mb-2 font-mono">{product.brand}</p>
            {product.description && (
              <p className="text-gray-500 text-sm mb-4">{product.description}</p>
            )}

            <h3 className="text-sm font-mono text-gray-500 mb-3">
              {product.type === "под" ? "ЦВЕТА" : "ВКУСЫ"}
            </h3>
            <div className="space-y-2">
              {(product.variants ?? []).map((variant) => {
                const isSelected = selectedVariant?.id === variant.id
                const disabled = !variant.in_stock
                return (
                  <button
                    key={variant.id}
                    disabled={disabled}
                    onClick={() => setSelectedVariant(variant)}
                    className={`w-full flex justify-between items-center p-3 rounded border text-left transition-colors ${
                      isSelected
                        ? "border-[#00ff88] bg-[#00ff88]/10"
                        : "border-[#1f1f2e] bg-[#0a0a0f] hover:border-[#00ff88]/50"
                    } ${disabled ? "opacity-40 cursor-not-allowed" : ""}`}
                  >
                    <div>
                      <p className="font-medium">{variant.name}</p>
                      <p className={`text-xs ${variant.in_stock ? "text-[#00ff88]" : "text-red-400"}`}>
                        {variant.in_stock ? "в наличии" : "нет в наличии"}
                      </p>
                    </div>
                    <p className="font-mono font-bold">{variant.price}₽</p>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* фикс-кнопка внизу — не скроллится */}
        <div className="flex-none border-t border-[#1f1f2e] p-4">
          <button
            onClick={handleAdd}
            disabled={!selectedVariant}
            className="w-full py-3 bg-[#00ff88] text-black font-bold rounded hover:bg-[#00ff88]/90 transition-colors disabled:opacity-50"
          >
            {selectedVariant
              ? `В корзину — ${selectedVariant.price}₽`
              : "Нет вариантов"}
          </button>
        </div>
      </div>
    </>
  )
}