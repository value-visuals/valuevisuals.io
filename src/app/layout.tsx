import type { Metadata, Viewport } from "next";
import "./theme.css";
import "./globals.css";
import { ThemeProvider } from "@/components/theme/ThemeProvider";

const siteUrl = "https://valuevisuals.io";
const siteName = "Value Visuals";
const title = "Crypto & Precious Metals Market Intelligence | Value Visuals";
const description = "Compare cryptocurrency and precious metals prices, track global asset market caps, explore historical charts, and visualize your portfolio.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  applicationName: siteName,
  alternates: { canonical: "/" },
  openGraph: {
    title,
    description,
    url: "/",
    siteName,
    type: "website",
    images: [
      {
        url: "/icon-512.png",
        width: 512,
        height: 512,
        alt: "Value Visuals logo",
      },
    ],
  },
  twitter: {
    card: "summary",
    site: "@value_visuals",
    title,
    description,
    images: [{ url: "/icon-512.png", alt: "Value Visuals logo" }],
  },
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icon-192.png", sizes: "192x192", type: "image/png" }],
  },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

// This layout currently serves a single public landing page.
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: siteName,
      url: `${siteUrl}/`,
      logo: `${siteUrl}/icon-192.png`,
      description,
      sameAs: [
        "https://github.com/value-visuals",
        "https://x.com/value_visuals",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: siteName,
      url: `${siteUrl}/`,
      description,
      inLanguage: "en",
      publisher: { "@id": `${siteUrl}/#organization` },
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{ __html: `var t='system';try{t=localStorage.getItem('theme')||'system'}catch(e){}document.documentElement.classList.toggle('dark',t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches))` }}/></head>
    <body>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <ThemeProvider>{children}</ThemeProvider>
    </body>
  </html>;
}
