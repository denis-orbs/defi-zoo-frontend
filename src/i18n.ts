import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import enImport from './locales/en/translation.json'
import zhImport from './locales/zh/translation.json'

const en = (enImport as any).default || enImport
const zh = (zhImport as any).default || zhImport

console.log('EN:', en)
console.log('ZH:', zh)

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    zh: { translation: zh },
  },
  lng: 'en',
  fallbackLng: 'en',
  keySeparator: '.',
  nsSeparator: false,
  interpolation: {
    escapeValue: false,
  },
})

export default i18n
