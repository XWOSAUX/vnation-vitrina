"use client"

import { createContext, useContext, useState, useCallback, ReactNode } from "react"

type Toast = {
  id: number
  message: string
}

type ToastContextType = {
  success: (message: string) => void
}

const ToastContext = createContext<ToastContextType | null>(null)

let toastId = 0

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const success = useCallback((message: string) => {
    const id = ++toastId
    setToasts((prev) => [...prev, { id, message }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3000)
  }, [])

  return (
    <ToastContext.Provider value={{ success }}>
      {children}
      {/* Рендер всех активных тостов */}
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] space-y-2 pointer-events-none flex flex-col items-center">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex items-center gap-3 px-4 py-3 bg-[#12121a] border border-[#00ff88]/50 rounded-lg shadow-lg shadow-[#00ff88]/10 animate-[slideIn_0.3s_ease-out]"
          >
            <div className="w-6 h-6 rounded-full bg-[#00ff88]/20 border border-[#00ff88]/50 flex items-center justify-center flex-none">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#00ff88" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <span className="text-white text-sm font-medium">{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error("useToast must be used inside ToastProvider")
  return ctx
}