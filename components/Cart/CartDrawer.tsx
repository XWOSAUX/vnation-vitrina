"use client"

import { useState } from "react"
import { CartItem } from "@/types"
import { useToast } from "@/hooks/useToast"

type CartLike = {
  items: CartItem[]
  total: number
  count: number
  removeItem: (productId: string, variantId: string) => void
  changeQuantity: (productId: string, variantId: string, delta: number) => void
  clear: () => void
  generateTelegramText: (meetingTime: string) => string
}

type Props = {
  cart: CartLike
  isOpen: boolean
  onClose: () => void
}

export function CartDrawer({ cart, isOpen, onClose }: Props) {
  const [meetingTime, setMeetingTime] = useState("19:00")
  const toast = useToast()
  const [copied, setCopied] = useState(false)

  if (!isOpen) return null

  const handleCopy = async () => {
    const text = cart.generateTelegramText(meetingTime)
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      toast.success("Скопировано")
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // fallback для старых браузеров
      alert("Не удалось скопировать:\n\n" + text)
    }
  }

  return (
    <>
      {/* Оверлей */}
      <div
        className="fixed inset-0 bg-black/70 z-40"
        onClick={onClose}
      />

      {/* Сам drawer */}
      <div className="fixed top-0 right-0 h-full w-full max-w-md bg-[#0a0a0f] border-l border-[#1f1f2e] z-50 flex flex-col">
        <div className="p-4 border-b border-[#1f1f2e] flex justify-between items-center">
          <h2 className="text-xl font-bold font-mono">Корзина</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {cart.items.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              Корзина пуста
            </div>
          ) : (
            <div className="space-y-3">
              {cart.items.map((item) => (
                <div
                  key={`${item.productId}-${item.variantId}`}
                  className="bg-[#12121a] border border-[#1f1f2e] rounded-lg p-3"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-semibold">{item.productName}</p>
                      <p className="text-sm text-gray-400">{item.variantName}</p>
                    </div>
                    <button
                      onClick={() =>
                        cart.removeItem(item.productId, item.variantId)
                      }
                      className="text-gray-500 hover:text-red-400 text-sm"
                    >
                      удалить
                    </button>
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          cart.changeQuantity(
                            item.productId,
                            item.variantId,
                            -1
                          )
                        }
                        className="w-7 h-7 border border-[#1f1f2e] rounded hover:border-[#00ff88]/50"
                      >
                        −
                      </button>
                      <span className="font-mono w-6 text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() =>
                          cart.changeQuantity(
                            item.productId,
                            item.variantId,
                            1
                          )
                        }
                        className="w-7 h-7 border border-[#1f1f2e] rounded hover:border-[#00ff88]/50"
                      >
                        +
                      </button>
                    </div>
                    <p className="font-mono font-bold">
                      {item.price * item.quantity}₽
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {cart.items.length > 0 && (
          <div className="border-t border-[#1f1f2e] p-4 space-y-3">
            <div className="flex justify-between text-lg">
              <span className="font-mono">Итого:</span>
              <span className="font-mono font-bold">{cart.total}₽</span>
            </div>

            <div>
              <p className="text-xs text-gray-500 mb-1 font-mono">
                ВРЕМЯ ВСТРЕЧИ
              </p>
              <input
                type="text"
                value={meetingTime}
                onChange={(e) => setMeetingTime(e.target.value)}
                className="w-full bg-[#12121a] border border-[#1f1f2e] rounded px-3 py-2 font-mono focus:outline-none focus:border-[#00ff88]/50"
              />
            </div>

            <button
              onClick={handleCopy}
              className="w-full py-3 bg-[#00ff88] text-black font-bold rounded hover:bg-[#00ff88]/90 transition-colors"
            >
              {copied ? "✓ Скопировано" : "Скопировать текст для ТГ"}
            </button>

            <button
              onClick={() => cart.clear()}
              className="w-full py-2 text-gray-500 text-sm hover:text-red-400 transition-colors"
            >
              Очистить корзину
            </button>
          </div>
        )}
      </div>
    </>
  )
}