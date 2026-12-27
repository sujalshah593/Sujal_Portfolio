import type { Metadata } from "next";
import { Caveat, Geist, Geist_Mono, Hina_Mincho, Yusei_Magic } from "next/font/google";

const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
  fallback: ["cursive", "system-ui", "sans-serif"],
});
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { PlayStorePreloader } from "@/components/PlayStorePreloader";
import { DeferredShell } from "@/components/DeferredShell";
import { PageTransitionProvider } from "@/components/PageTransition";

const yuseiMagic = Yusei_Magic({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-yusei-magic",
  fallback: ["system-ui", "sans-serif"],
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  fallback: ["system-ui", "sans-serif"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const hinaMincho = Hina_Mincho({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-hina-mincho",
  fallback: ["Georgia", "serif"],
});

export const metadata: Metadata = {
  title: "Sujal Shah",
  description: "Interactive portfolio",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${yuseiMagic.variable} ${geistSans.variable} ${geistMono.variable} ${caveat.variable} ${hinaMincho.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('sr-ready')}}catch(e){}",
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <PlayStorePreloader>
            <DeferredShell />
            <PageTransitionProvider>{children}</PageTransitionProvider>
          </PlayStorePreloader>
        </ThemeProvider>
      </body>
    </html>
  );
}
