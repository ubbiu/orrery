import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource/libre-caslon-display/latin-400.css";
import "@fontsource-variable/hanken-grotesk/wght.css";
import "lenis/dist/lenis.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Orrery",
  description: "A guided journey through the solar system, from the Sun to Neptune, one world at a time.",
};
export const viewport: Viewport = { themeColor: "#0b0c0f", colorScheme: "dark" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <noscript>
          {/* globals.css looks for this and shows the still pictures. */}
          <i className="no-script" />
        </noscript>
        {children}
      </body>
    </html>
  );
}
