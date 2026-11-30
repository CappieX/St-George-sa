import type { Metadata, Viewport } from "next";
import {
  Bebas_Neue,
  Inter,
  Noto_Sans_Ethiopic,
} from "next/font/google";
import "./globals.css";
import { BackgroundLayer } from "@/components/ui";
import { ScrollProgressBar } from "@/components/ui/ScrollProgressBar";
import { defaultLocale, localeMeta } from "@/i18n/config";
import { siteUrl } from "@/lib/site";

/**
 * The font variables are self-hosted by next/font. Latin display and body
 * families remain separate from the Ethiopic families so route language can
 * select the right pairing without a client-side font swap.
 */
const bebasNeue = Bebas_Neue({
  weight: "400",
  variable: "--font-bebas-neue",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const notoEthiopic = Noto_Sans_Ethiopic({
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-noto-ethiopic",
  subsets: ["ethiopic", "latin"],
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
      className={`${bebasNeue.variable} ${inter.variable} ${notoEthiopic.variable} h-full antialiased`}
    >
      {/* `body` carries no background: the page canvas is painted by `html`
          (globals.css) so the fixed BackgroundLayer at z-index -10 stays visible. */}
      <body className="flex min-h-full flex-col text-foreground">
        <ScrollProgressBar />
        <BackgroundLayer />
        {children}
      </body>
    </html>
  );
}
