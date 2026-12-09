import type { Metadata } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import "./globals.css";

// Display font: headings, the name, the italic accent in the hero.
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-cormorant",
});

// Text font: body copy, labels, buttons.
const jost = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  display: "swap",
  variable: "--font-jost",
});

export const metadata: Metadata = {
  title: {
    default: "Hair by Salin | Luxury colour & blonding in Kanata",
    template: "%s | Hair by Salin",
  },
  description:
    "Personalized luxury colour, blonding and modern styling by Salin Han, a Kanata, Ontario stylist with 15+ years of experience. By appointment.",
};

// Applies the theme chosen with the temporary theme button (PLAN.md step 20c)
// before the first paint, so the page never flashes the other theme
// (node_modules/next/dist/docs/app/guides/preventing-flash-before-hydration.md).
const themeScript = `(function(){try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jost.variable} h-full scroll-pt-18 antialiased`}
      // The theme script sets data-theme on <html> before React hydrates.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
