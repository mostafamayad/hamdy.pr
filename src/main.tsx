import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import './upgrades.css'
import './admin.css'
import './cv.css'
import App from './App.tsx'
import { ErrorBoundary } from './components/ErrorBoundary.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
