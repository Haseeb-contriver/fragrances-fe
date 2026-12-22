import '@fontsource/bodoni-moda/latin-400.css'
import '@fontsource/bodoni-moda/latin-500.css'
import '@fontsource/bodoni-moda/latin-400-italic.css'
import '@fontsource/bodoni-moda/latin-500-italic.css'
import '@fontsource-variable/manrope'
import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'

// The studio renders the product stills in public/products. It is never part of a production build.
const Studio = import.meta.env.DEV ? lazy(() => import('./studio/Studio')) : null
const App = lazy(() => import('./App'))
const isStudio = Studio && new URLSearchParams(location.search).has('studio')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Suspense>{isStudio ? <Studio /> : <App />}</Suspense>
  </StrictMode>,
)
