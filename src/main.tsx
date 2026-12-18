import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { AppProvider } from './lib/store'
import { LanguageProvider } from './lib/i18n'
import { DomTranslator } from './i18n/DomTranslator'
import { SplashScreen } from './components/SplashScreen'
import { captureInstallPrompt, registerServiceWorker } from './lib/pwa'
import './styles.css'

captureInstallPrompt()
registerServiceWorker()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      <DomTranslator />
      <AppProvider>
        <SplashScreen />
        <App />
      </AppProvider>
    </LanguageProvider>
  </StrictMode>,
)
