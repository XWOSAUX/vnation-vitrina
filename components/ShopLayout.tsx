"use client"

import { useState } from "react"
import { Catalog } from "./Catalog"
import { CartButton } from "./Cart/CartButton"
import { CartDrawer } from "./Cart/CartDrawer"
import { useCart } from "@/hooks/useCart"
import { Product } from "@/types"

type Props = {
  products: Product[]
}

export function ShopLayout({ products }: Props) {
  const cart = useCart()
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold">Каталог (VNATION ВИТРИНА)</h1>
          <CartButton count={cart.count} onClick={() => setIsOpen(true)} />
        </div>
        <Catalog products={products} onAddToCart={cart.addItem} />
        <div className="mt-16 pt-8 border-t border-[#1f1f2e]">
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-2 text-sm text-gray-500">
            <a
              href="https://t.me/stop_dtop"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#00ff88] transition-colors"
            >
              По всем вопросам и заказам: <span className="font-mono">@stop_dtop</span>
            </a>
            <a
              href="https://t.me/XWOSAUX"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#00ff88] transition-colors"
            >
              Разработка: <span className="font-mono">@XWOSAUX</span>
            </a>
          </div>
        </div>
      </div>

      <CartDrawer
        cart={cart}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      />
    </>
  )
}