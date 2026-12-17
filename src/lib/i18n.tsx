import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  LANGUAGES,
  isLanguage,
  translate,
  type LanguageCode,
  type MessageKey,
} from '../i18n/translations'

const STORAGE_KEY = 'connect.language'

type I18nValue = {
  language: LanguageCode
  languages: typeof LANGUAGES
  setLanguage: (code: LanguageCode) => void
  t: (key: MessageKey) => string
}

const I18nContext = createContext<I18nValue | null>(null)

function readLanguage(): LanguageCode {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (isLanguage(stored)) return stored
  } catch {
    /* storage unavailable */
  }
  return 'en'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>(readLanguage)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, language)
    } catch {
      /* storage unavailable */
    }
    document.documentElement.lang = language
    document.documentElement.dataset.language = language
  }, [language])

  const setLanguage = useCallback((code: LanguageCode) => {
    if (isLanguage(code)) setLanguageState(code)
  }, [])

  const t = useCallback((key: MessageKey) => translate(language, key), [language])

  const value = useMemo<I18nValue>(
    () => ({ language, languages: LANGUAGES, setLanguage, t }),
    [language, setLanguage, t],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext)
  if (!value) throw new Error('useI18n must be used inside LanguageProvider')
  return value
}
