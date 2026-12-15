import { useState, useEffect } from "react"
import { CartItem } from "@/types"

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([])

  // Загружаем корзину из localStorage при монтировании
  useEffect(() => {
    const saved = localStorage.getItem("vape-cart")
    if (saved) {
      try {
        setItems(JSON.parse(saved))
      } catch {}
    }
  }, [])

  // Сохраняем корзину при любом изменении
  useEffect(() => {
    localStorage.setItem("vape-cart", JSON.stringify(items))
  }, [items])

  const addItem = (item: Omit<CartItem, "quantity">) => {
    setItems((prev) => {
      const existing = prev.find(
        (i) => i.productId === item.productId && i.variantId === item.variantId
      )
      if (existing) {
        return prev.map((i) =>
          i.productId === item.productId && i.variantId === item.variantId
            ? { ...i, quantity: i.quantity + 1 }
            : i
        )
      }
      return [...prev, { ...item, quantity: 1 }]
    })
  }

  const removeItem = (productId: string, variantId: string) => {
    setItems((prev) =>
      prev.filter(
        (i) => !(i.productId === productId && i.variantId === variantId)
      )
    )
  }

  const changeQuantity = (
    productId: string,
    variantId: string,
    delta: number
  ) => {
    setItems((prev) =>
      prev
        .map((i) => {
          if (i.productId === productId && i.variantId === variantId) {
            const newQty = i.quantity + delta
            return newQty > 0 ? { ...i, quantity: newQty } : null
          }
          return i
        })
        .filter(Boolean) as CartItem[]
    )
  }

  const clear = () => setItems([])

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const count = items.reduce((sum, i) => sum + i.quantity, 0)

  const generateTelegramText = (meetingTime: string): string => {
    const itemsText = items
      .map(
        (i) =>
          `${i.productName} ${i.variantName} (${i.price}₽) x${i.quantity}`
      )
      .join(", ")
    return `Привет! Хочу купить: ${itemsText}. Есть возможность к ${meetingTime}?`
  }

  return {
    items,
    addItem,
    removeItem,
    changeQuantity,
    clear,
    total,
    count,
    generateTelegramText,
  }
}