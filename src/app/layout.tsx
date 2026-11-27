import type { Metadata, Viewport } from "next";
import { Manrope, Noto_Sans_Ethiopic } from "next/font/google";
import "./globals.css";
import { BackgroundLayer } from "@/components/ui";
import { defaultLocale, localeMeta } from "@/i18n/config";
import { siteUrl } from "@/lib/site";

/**
 * Type pairing for the Saint George FC design system:
 *  - Manrope carries Latin text and numeric/statistical data.
 *  - Noto Sans Ethiopic carries Amharic, the club's primary language.
 */
const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const notoEthiopic = Noto_Sans_Ethiopic({
  variable: "--font-noto-ethiopic",
  subsets: ["ethiopic"],
  display: "swap",
});

const meta = localeMeta[defaultLocale];

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: "ቅዱስ ጊዮርጊስ ስፖርት ክለብ",
    template: "%s · ቅዱስ ጊዮርጊስ",
  },
  description:
    "የቅዱስ ጊዮርጊስ ስፖርት ክለብ ይፋዊ ድረ-ገጽ — ዜና፣ ጨዋታዎች፣ ቡድኖችና ቅርስ።",
  applicationName: "ቅዱስ ጊዮርጊስ",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "ቅዱስ ጊዮርጊስ",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#B51F2B",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang={meta.htmlLang}
      dir={meta.dir}
      className={`${manrope.variable} ${notoEthiopic.variable} h-full antialiased`}
    >
      {/* `body` carries no background: the page canvas is painted by `html`
          (globals.css) so the fixed BackgroundLayer at z-index -10 stays visible. */}
      <body className="flex min-h-full flex-col text-foreground">
        <BackgroundLayer />
        {children}
      </body>
    </html>
  );
}
