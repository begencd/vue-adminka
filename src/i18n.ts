import { createI18n } from "vue-i18n";

export const i18n = createI18n({
  legacy: false,
  locale: "tk",
  fallbackLocale: "tk",
  messages: {},
  silentFallbackWarn: true,
  silentTranslationWarn: true,
});

export async function loadLocale(locale: string) {
  try {
    const messages = await import(`@/locales/${locale}.json`);
    i18n.global.setLocaleMessage(locale, messages.default || messages);
    i18n.global.locale.value = locale;
  } catch (error) {
    console.error(`Dil dosyası yüklenemedi: ${locale}`, error);
    i18n.global.locale.value = i18n.global.fallbackLocale.value as string;
  }
}
