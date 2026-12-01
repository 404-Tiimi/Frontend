import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { HashRouter } from 'react-router-dom'

// HashRouter: the route lives after the # sign (e.g. /Frontend/#/inquiry/1),
// so GitHub Pages doesn't return a 404 when a page is opened directly or refreshed
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
)
