import type { Metadata } from "next";
import "./globals.css";
import "./builder-overrides.css";
import "./store-overrides.css";
import "./color-overrides.css";
import "./simple-builder.css";
import "./rancher-placeholder.css";
import "./reference-customizer.css";

export const metadata: Metadata = {
  title: "Cava Hat Bar | Custom Hats & Tucson Events",
  description: "Explore Cava Hat Bar’s custom hats and Tucson event packages for weddings, private events, and pop-ups. Development preview; online orders are not live.",
  robots: {index: false, follow: false},
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className="antialiased"
      >
        {children}
      </body>
    </html>
  );
}
