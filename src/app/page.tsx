import { redirect } from "next/navigation";
import { defaultLocale } from "@/i18n/config";

/** Amharic is the default language, so the root entry point sends fans there. */
export default function RootPage() {
  redirect(`/${defaultLocale}`);
}
