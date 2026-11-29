import type { Metadata } from "next";
import { Geist, Martian_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const martianMono = Martian_Mono({ variable: "--font-legend", subsets: ["latin"], axes: ["wdth"] });
const geist = Geist({ variable: "--font-text", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "404 | José Henrique",
  description: "Página não encontrada · Page not found",
};

// This page skips the [locale] layout (and next-themes), so it applies the saved theme itself.
const themeScript = `try{if(localStorage.getItem("theme")==="light")document.documentElement.classList.remove("dark")}catch(e){}`;

/** 404 for any unknown URL, as the instrument showing "no signal". It speaks both languages. */
export default function GlobalNotFound() {
  return (
    <html
      lang="pt-BR"
      className={`${martianMono.variable} ${geist.variable} dark h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="grid min-h-full place-items-center p-3 sm:p-6">
        <main className="chassis w-full max-w-2xl p-5 sm:p-8">
          <p className="border-b border-line pb-4 font-legend text-legend uppercase text-fg-3">JH-01 · 404</p>
          <div className="well mt-6 rounded-screen bg-glass p-6 text-phosphor sm:p-10">
            <p className="flex items-center gap-2 font-legend text-legend uppercase text-phosphor-dim">
              <span aria-hidden className="led bg-action!" /> Sem sinal · No signal
            </p>
            <h1 className="mt-6 font-legend text-4xl font-medium uppercase sm:text-5xl">Página não encontrada</h1>
            <p className="mt-2 font-legend text-legend uppercase text-phosphor-dim">Page not found</p>
            <p className="mt-6 max-w-md leading-relaxed text-phosphor">
              Esta página não existe ou mudou de lugar.
              <br />
              This page doesn&apos;t exist or has moved.
            </p>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Link href="/pt" className="keycap keycap-action px-3 pt-7 pb-2.5 font-legend text-legend uppercase">
              Voltar ao início
            </Link>
            <Link href="/en" className="keycap keycap-alt px-3 pt-7 pb-2.5 font-legend text-legend uppercase">
              Back to home
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
