import { Product } from "@/types"
import { ProductCard } from "./ProductCard"

type Props = {
  products: Product[]
  onView: (product: Product) => void
}

export function ProductGrid({ products, onView }: Props) {
  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">Товары не найдены</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          onView={onView}
          index={index}
        />
      ))}
    </div>
  )
}