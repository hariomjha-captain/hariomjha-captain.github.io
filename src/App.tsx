import { lazy, Suspense } from 'react'
import { BrowserRouter, HashRouter, Route, Routes } from 'react-router-dom'
import Portfolio from './components/Portfolio'
import { Loader } from './components/Common'
import { IS_STATIC } from './lib/staticPortfolio'

const Studio = lazy(() => import('./admin/Studio'))

export default function App() {
  const Router = IS_STATIC ? HashRouter : BrowserRouter
  return <Router>
    <Suspense fallback={<Loader />}>
      <Routes>
        {!IS_STATIC && <Route path="/admin/*" element={<Studio />} />}
        <Route path="*" element={<Portfolio />} />
      </Routes>
    </Suspense>
  </Router>
}
