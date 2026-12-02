import type { Metadata } from "next";
import { Source_Sans_3 } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import SplashShell from "@/components/layout/SplashShell";
import { ThemeProvider } from "@/components/ui/ThemeToggle";
import Script from "next/script";

const sourceSans3 = Source_Sans_3({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-source-sans",
  display: "swap",
});

const aishaLatin = localFont({
  src: "../public/fonts/Aisha-Latin-Regular.otf",
  weight: "400",
  style: "normal",
  variable: "--font-aisha",
  display: "swap",
});

const themeInitScript = `
  (function() {
    try {
      var saved = localStorage.getItem('miqspire_theme');
      var theme = (saved === 'light' || saved === 'dark') ? saved : 'dark';
      var root = document.documentElement;
      if (theme === 'dark') {
        root.classList.add('dark');
        root.style.colorScheme = 'dark';
      } else {
        root.classList.remove('dark');
        root.style.colorScheme = 'light';
      }
    } catch (e) {}
  })();
`;

export const metadata: Metadata = {
  title: "MIQSPIRE DIGITAL | Where Creativity Meets Digital Craft",
  description:
    "Budget-first digital services agency offering web engineering, mobile apps, UI/UX design, marketing, and multilingual localization.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
  lang="en"
  suppressHydrationWarning
  className={`${sourceSans3.variable} ${aishaLatin.variable} dark scroll-smooth`}
>
  <head>
  <Script id="miqspire-theme-init" strategy="beforeInteractive">
    {themeInitScript}
  </Script>
</head>
  <body className="min-h-screen bg-white font-sans text-slate-900 antialiased transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100">
    <ThemeProvider>
      <SplashShell>{children}</SplashShell>
    </ThemeProvider>
  </body>
</html>
  );
}