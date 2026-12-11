import { createContext, useContext, useState, type ReactNode } from 'react';

type Language = 'en' | 'ta';
const LanguageContext = createContext<{ language: Language; setLanguage: (language: Language) => void }>({
  language: 'en', setLanguage: () => {},
});

function savedLanguage(): Language {
  try { return localStorage.getItem('pmt-language') === 'ta' ? 'ta' : 'en'; }
  catch { return 'en'; }
}

export function SiteLanguageProvider({ children }: { children: ReactNode }) {
  const [language, update] = useState(savedLanguage);
  function setLanguage(value: Language) {
    update(value);
    try { localStorage.setItem('pmt-language', value); } catch { /* Storage may be unavailable. */ }
  }
  return <LanguageContext.Provider value={{ language, setLanguage }}>{children}</LanguageContext.Provider>;
}

export function useSiteLanguage() {
  const { language, setLanguage } = useContext(LanguageContext);
  return { language, setLanguage, t: (en: string, ta: string) => language === 'ta' ? ta : en };
}

export function LanguageSwitcher() {
  const { language, setLanguage, t } = useSiteLanguage();
  return (
    <span className="site-language">
      <select aria-label={t('Language', 'மொழி')} value={language} onChange={(event) => setLanguage(event.target.value === 'ta' ? 'ta' : 'en')}>
        <option value="en" lang="en">English</option>
        <option value="ta" lang="ta">தமிழ்</option>
      </select>
    </span>
  );
}
