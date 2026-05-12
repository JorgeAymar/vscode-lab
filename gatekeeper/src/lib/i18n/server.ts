import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import {
  DEFAULT_LOCALE,
  dictionaries,
  isLocale,
  type Dictionary,
  type Locale,
} from "./dictionaries";

// Returns the dictionary for the current user's preferred language.
// Use this in server components and route handlers.
export async function getDict(): Promise<{ locale: Locale; t: Dictionary }> {
  const session = await getServerSession(authOptions);
  const raw = session?.user?.language;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  return { locale, t: dictionaries[locale] };
}
