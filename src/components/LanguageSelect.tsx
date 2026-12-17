import { api } from '../lib/api'
import { useI18n } from '../lib/i18n'
import { useApp } from '../lib/store'
import type { LanguageCode } from '../i18n/translations'

/**
 * Language selector used in the navigation and in profile settings. The choice
 * is stored in the browser immediately and saved to the user's profile when a
 * session exists, so it survives logout and refresh.
 */
export function LanguageSelect({ variant = 'default' }: { variant?: 'default' | 'plain' }) {
  const { language, languages, setLanguage, t } = useI18n()
  const { user } = useApp()

  function change(code: LanguageCode) {
    setLanguage(code)
    if (user) {
      void api('/auth/me/language', {
        method: 'PATCH',
        body: JSON.stringify({ language: code }),
      }).catch(() => undefined)
    }
  }

  return (
    <label className={`lang-select${variant === 'plain' ? ' lang-select-plain' : ''}`}>
      <span className="lang-select-label">{t('common.language')}</span>
      <select
        value={language}
        onChange={(event) => change(event.target.value as LanguageCode)}
        aria-label={t('common.language')}
      >
        {languages.map((item) => (
          <option key={item.code} value={item.code}>
            {item.nativeName}
          </option>
        ))}
      </select>
    </label>
  )
}
