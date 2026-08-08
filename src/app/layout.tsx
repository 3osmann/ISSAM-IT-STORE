import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { Inter, Sora } from "next/font/google";
import { MotionConfig } from "framer-motion";
import { getSettings } from "@/lib/settings";
import { mergeAnimationSettings, DEFAULT_ANIMATION_SETTINGS } from "@/lib/animations/config";
import type { AnimationSettings } from "@/lib/animations/config";
import { getDictionary } from "@/lib/i18n";
import { resolveLocale } from "@/lib/server";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { ThemeSettingsProvider } from "@/components/providers/theme-settings-provider";
import { AnimationsProvider } from "@/components/providers/animations-provider";
import { FlyToCartProvider } from "@/components/animations/add-to-cart-animation";
import { MaintenanceGate } from "@/components/layout/maintenance-gate";
import { LocaleProvider } from "@/components/providers/locale-provider";
import { QueryProvider } from "@/components/providers/query-provider";
import { NextAuthProvider } from "@/components/providers/session-provider";
import { CartProvider } from "@/components/providers/cart-provider";
import { WishlistProvider } from "@/components/providers/wishlist-provider";
import { CompareProvider } from "@/components/providers/compare-provider";
import { SettingsProvider } from "@/components/providers/settings-provider";
import { Toaster } from "@/components/ui/sonner";
import { APP_NAME } from "@/lib/seo";
import type { ClientThemeSettings } from "@/types";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const sora = Sora({ subsets: ["latin"], variable: "--font-sora", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const seo = settings.seo as { metaTitle?: string; metaDescription?: string };
  const site = settings.site as { name?: string; description?: string };
  return {
    title: {
      default: seo.metaTitle || `${APP_NAME} — Premium Tech & IT Store`,
      template: `%s | ${site.name || APP_NAME}`,
    },
    description: seo.metaDescription || site.description || "Premium tech & IT store",
    applicationName: site.name || APP_NAME,
    manifest: "/manifest.json",
    icons: { icon: "/favicon.ico" },
    appleWebApp: { capable: true, title: site.name || APP_NAME },
    openGraph: {
      type: "website",
      siteName: site.name || APP_NAME,
      title: seo.metaTitle || `${APP_NAME} — Premium Tech & IT Store`,
      description: seo.metaDescription || site.description || "Premium tech & IT store",
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1220" },
  ],
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const locale = resolveLocale(cookieStore.get("locale")?.value);
  const dict = await getDictionary(locale);
  const settings = await getSettings();

  const site = settings.site as { name?: string; description?: string };
  const theme = settings.theme as ClientThemeSettings;
  const maintenance = settings.maintenance as { enabled?: boolean; message?: string };
  const maintenanceMessage = maintenance?.message || dict.errors.maintenance;
  const siteName = site.name || APP_NAME;
  const animations = mergeAnimationSettings(settings.animations as AnimationSettings | undefined);

  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} suppressHydrationWarning className={inter.variable + " " + sora.variable}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.setAttribute('dir', '${locale === "ar" ? "rtl" : "ltr"}');`,
          }}
        />
      </head>
      <body className="font-sans" suppressHydrationWarning>
        <NextAuthProvider>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
            <LocaleProvider locale={locale} dict={dict}>
              <AnimationsProvider initialSettings={animations} defaults={DEFAULT_ANIMATION_SETTINGS}>
                <MotionConfig reducedMotion={animations.reducedMotion ? "always" : "never"}>
                  <QueryProvider>
                    <CartProvider>
                      <WishlistProvider>
                        <CompareProvider>
                          <FlyToCartProvider>
                            <SettingsProvider>
                              <ThemeSettingsProvider settings={theme} />
                              <MaintenanceGate enabled={Boolean(maintenance?.enabled)} message={maintenanceMessage} siteName={siteName}>
                                {children}
                              </MaintenanceGate>
                              <Toaster />
                            </SettingsProvider>
                          </FlyToCartProvider>
                        </CompareProvider>
                      </WishlistProvider>
                    </CartProvider>
                  </QueryProvider>
                </MotionConfig>
              </AnimationsProvider>
            </LocaleProvider>
          </ThemeProvider>
        </NextAuthProvider>
      </body>
    </html>
  );
}
