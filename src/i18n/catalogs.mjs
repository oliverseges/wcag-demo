import { visitorEn } from './en.mjs';
import { visitorTranslations } from './translations.mjs';

// Draft translations require language-competent review before conformance claims.
export const catalogs = {
  en: {
    ...visitorEn,
    'language.label': 'Language',
    'review.pending': 'Language review pending.',
    'venue.fictional': 'Common Ground is a fictional arts venue in London.',
    'foundation.greeting': 'Welcome to {venue}.'
  },
  'zh-Hans': {
    'language.label': '语言',
    'review.pending': '语言审核尚未完成。',
    'venue.fictional': 'Common Ground 是伦敦的一家虚构艺术场馆。',
    'foundation.greeting': '欢迎来到 {venue}。'
  },
  es: {
    'language.label': 'Idioma',
    'review.pending': 'Revisión lingüística pendiente.',
    'venue.fictional': 'Common Ground es un espacio artístico ficticio en Londres.',
    'foundation.greeting': 'Te damos la bienvenida a {venue}.'
  },
  ar: {
    'language.label': 'اللغة',
    'review.pending': 'المراجعة اللغوية لم تكتمل بعد.',
    'venue.fictional': 'Common Ground هو مركز فني خيالي في لندن.',
    'foundation.greeting': 'مرحبًا بك في {venue}.'
  },
  pt: {
    'language.label': 'Idioma',
    'review.pending': 'Revisão linguística pendente.',
    'venue.fictional': 'Common Ground é um espaço de artes fictício em Londres.',
    'foundation.greeting': 'Boas-vindas ao {venue}.'
  },
  id: {
    'language.label': 'Bahasa',
    'review.pending': 'Peninjauan bahasa belum selesai.',
    'venue.fictional': 'Common Ground adalah tempat seni fiktif di London.',
    'foundation.greeting': 'Selamat datang di {venue}.'
  },
  fr: {
    'language.label': 'Langue',
    'review.pending': 'Révision linguistique en attente.',
    'venue.fictional': 'Common Ground est un lieu artistique fictif à Londres.',
    'foundation.greeting': 'Bienvenue à {venue}.'
  },
  ja: {
    'language.label': '言語',
    'review.pending': '言語の確認は未完了です。',
    'venue.fictional': 'Common Ground はロンドンにある架空のアート施設です。',
    'foundation.greeting': '{venue} へようこそ。'
  },
  ru: {
    'language.label': 'Язык',
    'review.pending': 'Языковая проверка ещё не завершена.',
    'venue.fictional': 'Common Ground — вымышленный центр искусств в Лондоне.',
    'foundation.greeting': 'Добро пожаловать в {venue}.'
  },
  de: {
    'language.label': 'Sprache',
    'review.pending': 'Sprachprüfung steht noch aus.',
    'venue.fictional': 'Common Ground ist ein fiktiver Kunstort in London.',
    'foundation.greeting': 'Willkommen bei {venue}.'
  }
};

for (const [code, catalog] of Object.entries(catalogs)) {
  if (code !== 'en') Object.assign(catalog, visitorTranslations[code]);
}
