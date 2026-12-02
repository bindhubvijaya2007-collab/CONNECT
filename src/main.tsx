import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { AppProvider } from './lib/store'
import { SplashScreen } from './components/SplashScreen'
import { captureInstallPrompt, registerServiceWorker } from './lib/pwa'
import './styles.css'

captureInstallPrompt()
registerServiceWorker()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProvider>
      <SplashScreen />
      <App />
    </AppProvider>
  </StrictMode>,
)
