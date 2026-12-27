import type { LibraryFilter } from "@/features/library/filter-library-items";
import { translateWith } from "@/i18n";
import type { AppLocale } from "@/i18n/types";

const FILTER_KEYS: readonly LibraryFilter[] = [
  "all",
  "suivi",
  "aVenir",
  "aTelecharger",
  "dispo",
] as const;

const labelForFilter = (key: LibraryFilter, locale: AppLocale): string => {
  switch (key) {
    case "all":
      return translateWith(locale, "filter.all");
    case "suivi":
      return translateWith(locale, "filter.suivi");
    case "aVenir":
      return translateWith(locale, "availability.aVenir");
    case "aTelecharger":
      return translateWith(locale, "availability.aTelecharger");
    case "dispo":
      return translateWith(locale, "availability.dispo");
    default: {
      const _exhaustive: never = key;
      return _exhaustive;
    }
  }
};

export const getLibraryFilterChips = (locale: AppLocale): readonly {
  key: LibraryFilter;
  label: string;
}[] =>
  FILTER_KEYS.map((key) => ({
    key,
    label: labelForFilter(key, locale),
  }));
