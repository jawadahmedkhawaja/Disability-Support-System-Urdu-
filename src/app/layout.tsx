import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";

export const metadata: Metadata = {
  title: "حکومت آزاد جموں و کشمیر — محکمہ سماجی بہبود و ترقی خواتین | معاون آلات و عطیات سسٹم",
  description:
    "معذور افراد کے لیے مفت معاون آلات کی فراہمی اور عطیات کا مربوط نظام — حکومت آزاد جموں و کشمیر",
  icons: {
    icon: "/disability-support-icon.png",
    shortcut: "/disability-support-icon.png",
    apple: "/disability-support-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ur" dir="rtl" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/disability-support-icon.png" type="image/png" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/jameel-noori@1.1.2/jameel-noori.min.css"
        />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/jameel-noori-nastaliq-kasheeda@1.1.0/jameel-noori-nastaliq-kasheeda.min.css"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var saved = localStorage.getItem('ajk_sw_theme');
                  if (saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-screen text-gray-900 antialiased selection:bg-[#2d5f3e] selection:text-white font-urdu relative">
        {/* Full-Screen Fixed AJ&K Neelum Valley Background Image */}
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/ajk-background.jpg"
            alt=""
            className="w-full h-full object-cover object-center"
          />
          <div className="site-bg-overlay absolute inset-0 bg-white/25 dark:bg-black/60 transition-colors duration-300" />
        </div>

        {/* Main Portal Content Above Background */}
        <div className="relative z-10 min-h-screen">
          <ThemeProvider>{children}</ThemeProvider>
        </div>
      </body>
    </html>
  );
}
