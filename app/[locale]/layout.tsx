import type { Metadata } from "next";
import { Geist, Martian_Mono } from "next/font/google";
import "../globals.css";
import { getDictionary } from "@/lib/dictionaries";
import { siteUrl } from "@/lib/site";
import { Footer } from "@/components/layout/Footer";
import { FullOnly } from "@/components/layout/FullOnly";
import { MobileDock } from "@/components/layout/MobileDock";
import { Navbar } from "@/components/layout/Navbar";
import { ThemeProvider } from "@/components/layout/ThemeProvider";

// Keycap legends, readouts and the display: a wide mono, like dye-sublimated hardware legends
const martianMono = Martian_Mono({
  variable: "--font-legend",
  subsets: ["latin"],
  axes: ["wdth"],
});

// Reading text: a neutral grotesk that stays comfortable over long paragraphs
const geist = Geist({
  variable: "--font-text",
  subsets: ["latin"],
});

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const dict = await getDictionary();

  return {
    // Base for every relative URL below (and for the share image)
    metadataBase: new URL(siteUrl),
    title: dict.metadata.title,
    description: dict.metadata.description,
    // Tells Google that /pt and /en are the same page in two languages, not duplicates
    alternates: {
      canonical: `/${locale}`,
      languages: { pt: "/pt", en: "/en", "x-default": "/en" },
    },
  };
}

// Only /pt and /en exist; any other first segment (e.g. /fr) is a 404
export const dynamicParams = false;

export async function generateStaticParams() {
  return [{ locale: "pt" }, { locale: "en" }];
}

export default async function RootLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  const dict = await getDictionary();

  const links = [
    { href: `/${locale}#about`, label: dict.nav.about, glyph: "circle" },
    { href: `/${locale}#experience`, label: dict.nav.experience, glyph: "square" },
    { href: `/${locale}#projects`, label: dict.nav.projects, glyph: "triangle" },
    { href: `/${locale}#recommendations`, label: dict.nav.recommendations, glyph: "diamond" },
    { href: `/${locale}#contact`, label: dict.nav.contact, glyph: "arrow-up-right" },
  ] as const;

  return (
    <html
      lang={locale === "pt" ? "pt-BR" : "en"}
      className={`${martianMono.variable} ${geist.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Applies a saved Motion key choice (lib/motion.ts) before the first paint */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var m=localStorage.getItem("motion");if(m==="on"||m==="off")document.documentElement.dataset.motion=m}catch(e){}`,
          }}
        />
      </head>
      <body className="flex min-h-full flex-col">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          {/* Keyboard users: the first Tab shows this link and jumps straight to the content */}
          <a
            href="#main"
            className="keycap keycap-action sr-only font-legend text-legend uppercase focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-3"
          >
            {dict.nav.skip}
          </a>
          {/* The simple version (/[locale]/simple) is plain text: no navbar, no footer plate */}
          <FullOnly>
            <Navbar
              links={links}
              navLabel={dict.nav.label}
              home={{ href: `/${locale}#top`, label: dict.nav.home }}
              hire={{ href: `/${locale}#contact`, label: dict.hero.hire }}
            />
          </FullOnly>
          {children}
          <FullOnly>
            <Footer />
            <MobileDock links={[...links]} navLabel={dict.nav.label} />
          </FullOnly>
        </ThemeProvider>
      </body>
    </html>
  );
}
