import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './index.css'
import { applyDocumentView, parseView } from './view'

const container = document.getElementById('root')
if (!container) {
  throw new Error('Не найден контейнер #root')
}

const view = parseView(window.location.search)
applyDocumentView(view)

createRoot(container).render(
  <StrictMode>
    <App view={view} />
  </StrictMode>,
)
