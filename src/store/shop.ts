import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { type Currency, FREE_SHIPPING, productById, SHIPPING } from '../data/products'

export type BagLine = { id: string; size: string; qty: number }
export type Account = { name: string; email: string }
type Shop = {
  lines: BagLine[]
  account: Account | null
  currency: Currency
  lastAdded: string | null
  add: (id: string, size: string, qty?: number) => void
  setQty: (id: string, size: string, qty: number) => void
  clear: () => void
  setAccount: (account: Account | null) => void
  toggleCurrency: () => void
}

const MAX = 10

export const useShop = create<Shop>()(
  persist(
    (set) => ({
      lines: [],
      account: null,
      currency: 'AED',
      lastAdded: null,
      add: (id, size, qty = 1) =>
        set((s) => {
          const found = s.lines.find((l) => l.id === id && l.size === size)
          const lines = found
            ? s.lines.map((l) => (l === found ? { ...l, qty: Math.min(MAX, l.qty + qty) } : l))
            : [...s.lines, { id, size, qty }]
          return { lines, lastAdded: `${id}${size}` }
        }),
      setQty: (id, size, qty) =>
        set((s) => ({
          lines: s.lines.flatMap((l) => (l.id === id && l.size === size ? (qty > 0 ? [{ ...l, qty: Math.min(MAX, qty) }] : []) : [l])),
        })),
      clear: () => set({ lines: [], lastAdded: null }),
      setAccount: (account) => set({ account }),
      toggleCurrency: () => set((s) => ({ currency: s.currency === 'AED' ? 'USD' : 'AED' })),
    }),
    {
      name: 'velmora-shop',
      version: 2,
      partialize: (s) => ({ lines: s.lines, account: s.account, currency: s.currency }),
      migrate: (persisted: unknown) => ({
        ...(persisted as Partial<Shop>),
        currency: (persisted as Partial<Shop>)?.currency ?? 'AED',
      }),
    },
  ),
)

export const priceOf = (line: BagLine) => productById(line.id)?.sizes.find((s) => s.label === line.size)?.price ?? 0
export const countOf = (lines: BagLine[]) => lines.reduce((n, l) => n + l.qty, 0)
export const totalsOf = (lines: BagLine[]) => {
  const subtotal = lines.reduce((n, l) => n + l.qty * priceOf(l), 0)
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING ? 0 : SHIPPING
  return { subtotal, shipping, total: subtotal + shipping }
}
