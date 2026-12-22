import { create } from 'zustand'

export type Panel = 'bag' | 'search' | 'account' | 'menu' | 'checkout' | null
export type InfoTopic = 'shipping' | 'care' | 'contact' | 'privacy'

type UI = {
  panel: Panel
  product: string | null
  info: InfoTopic | null
  /** Ink the navigation needs over whatever is beneath it. */
  ink: 'light' | 'dark'
  /** Scrolling down tucks the bar away; scrolling up, or adding to the bag, brings it back. */
  navAway: boolean
  /** 3D is loaded and compiled; the hero can begin. */
  ready: boolean
  open: (panel: Panel) => void
  showProduct: (id: string | null) => void
  showInfo: (info: InfoTopic | null) => void
  setInk: (ink: 'light' | 'dark') => void
  setReady: () => void
}

const idFromHash = () => /^#\/product\/([\w-]+)$/.exec(location.hash)?.[1] ?? null

export const useUI = create<UI>()((set, get) => ({
  panel: null,
  product: idFromHash(),
  info: null,
  ink: 'light',
  navAway: false,
  ready: false,
  open: (panel) => set({ panel, info: null }),
  showProduct: (id) => {
    // Product pages are shareable, and Back closes them.
    if (id) history[get().product ? 'replaceState' : 'pushState']({ product: true }, '', `#/product/${id}`)
    else if (get().product) {
      if (history.state?.product) return history.back()
      history.replaceState(null, '', location.pathname + location.search)
    }
    set({ product: id, panel: null, info: null })
  },
  showInfo: (info) => set({ info, panel: null }),
  setInk: (ink) => get().ink !== ink && set({ ink }),
  setReady: () => set({ ready: true }),
}))

addEventListener('popstate', () => useUI.setState({ product: idFromHash() }))

export const anyOverlay = (s: UI) => s.panel !== null || s.product !== null || s.info !== null
