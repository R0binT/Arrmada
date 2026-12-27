export type { MessageKey } from "@/i18n/message-key";
export { availabilityLabel } from "@/i18n/availability-label";
export { I18nProvider, useI18n } from "@/i18n/I18nProvider";
export {
  loadLanguagePreference,
  saveLanguagePreference,
} from "@/i18n/language-preference";
export { localeToBcp47, resolveLocale } from "@/i18n/resolve-locale";
export { getI18nLocale, setI18nLocale, t, translateWith } from "@/i18n/t";
export type { AppLocale, LanguagePreference } from "@/i18n/types";
