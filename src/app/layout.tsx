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
      <body className="min-h-screen bg-[#f4f8f5] text-gray-900 antialiased selection:bg-[#2d5f3e] selection:text-white font-urdu">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
