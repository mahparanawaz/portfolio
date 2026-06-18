import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

/*
  Fonts are self-hosted by next/font (no external request, no layout shift):
   - Space Grotesk: engineered display type — reads "built", not "decorated".
   - Inter: body workhorse, excellent a11y at small sizes.
   - JetBrains Mono: does real semantic work — type tags, JSON, line indices.
*/
const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  weight: ["500", "600", "700"],
});

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://mahparanawaz.vercel.app"),
  title: "Mahpara Nawaz — Software Developer",
  description:
    "Software developer in Lahore working from polished React/Next.js interfaces down to Rust systems and applied NLP. Featured: a dual-layer PII masking engine in Rust + GLiNER.",
  keywords: [
    "Mahpara Nawaz",
    "Software Developer",
    "React",
    "Next.js",
    "Rust",
    "NLP",
    "PII masking",
    "Lahore",
  ],
  authors: [{ name: "Mahpara Nawaz" }],
  openGraph: {
    title: "Mahpara Nawaz — Software Developer",
    description:
      "From polished UI down to Rust systems and applied NLP. Featured: a dual-layer PII masking engine.",
    type: "website",
    locale: "en_US",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0b0c0e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      // Browser extensions (e.g. QuillBot injects `data-qb-installed`) mutate
      // the <html> element before React hydrates. This scopes hydration-warning
      // suppression to this element only, so genuine mismatches elsewhere still
      // surface. It does NOT disable hydration checks for the rest of the tree.
      suppressHydrationWarning
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
    >
      <body className="font-sans antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-signal focus:px-4 focus:py-2 focus:font-mono focus:text-sm focus:text-carbon"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
