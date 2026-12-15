"use client"

import { useState, useMemo } from "react"
import { Product, CartItem } from "@/types"
import { ProductGrid } from "./ProductGrid"
import { ProductModal } from "./ProductModal"

type Props = {
  products: Product[]
  onAddToCart: (item: Omit<CartItem, "quantity">) => void
}

export function Catalog({ products, onAddToCart }: Props) {
  const [selectedType, setSelectedType] = useState<string | null>(null)
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [modalProduct, setModalProduct] = useState<Product | null>(null)

  const types = useMemo(
    () => Array.from(new Set(products.map((p) => p.type))),
    [products]
  )

  const brands = useMemo(() => {
    const base = selectedType
      ? products.filter((p) => p.type === selectedType)
      : products
    return Array.from(new Set(base.map((p) => p.brand)))
  }, [products, selectedType])

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (selectedType && p.type !== selectedType) return false
      if (selectedBrand && p.brand !== selectedBrand) return false
      if (search && !p.name.toLowerCase().includes(search.toLowerCase()))
        return false
      return true
    })
  }, [products, selectedType, selectedBrand, search])

  return (
    <div>
      <div className="mb-6">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Поиск по названию..."
          className="w-full bg-[#12121a] border border-[#1f1f2e] rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-[#00ff88]/50 font-mono"
        />
      </div>

      <div className="mb-4">
        <p className="text-xs text-gray-500 mb-2 font-mono">ТИП</p>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedType(null)}
            className={`px-3 py-1 rounded border text-sm transition-colors ${
              !selectedType
                ? "bg-[#00ff88]/10 border-[#00ff88]/50 text-[#00ff88]"
                : "border-[#1f1f2e] text-gray-400 hover:border-[#00ff88]/30"
            }`}
          >
            Все
          </button>
          {types.map((t) => (
            <button
              key={t}
              onClick={() => setSelectedType(t)}
              className={`px-3 py-1 rounded border text-sm transition-colors ${
                selectedType === t
                  ? "bg-[#00ff88]/10 border-[#00ff88]/50 text-[#00ff88]"
                  : "border-[#1f1f2e] text-gray-400 hover:border-[#00ff88]/30"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-8">
        <p className="text-xs text-gray-500 mb-2 font-mono">БРЕНД</p>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedBrand(null)}
            className={`px-3 py-1 rounded border text-sm transition-colors ${
              !selectedBrand
                ? "bg-[#00ff88]/10 border-[#00ff88]/50 text-[#00ff88]"
                : "border-[#1f1f2e] text-gray-400 hover:border-[#00ff88]/30"
            }`}
          >
            Все
          </button>
          {brands.map((b) => (
            <button
              key={b}
              onClick={() => setSelectedBrand(b)}
              className={`px-3 py-1 rounded border text-sm transition-colors ${
                selectedBrand === b
                  ? "bg-[#00ff88]/10 border-[#00ff88]/50 text-[#00ff88]"
                  : "border-[#1f1f2e] text-gray-400 hover:border-[#00ff88]/30"
              }`}
            >
              {b}
            </button>
          ))}
        </div>
      </div>

      <ProductGrid products={filtered} onView={setModalProduct} />

      {modalProduct && (
        <ProductModal
          product={modalProduct}
          onClose={() => setModalProduct(null)}
          onAddToCart={onAddToCart}
        />
      )}
    </div>
  )
}