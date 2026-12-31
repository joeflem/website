import type { Metadata } from "next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";
import Image from "next/image";
import LayoutWrapper from "./styling/LayoutWrapper";
import Header from "@/app/components/Header/Header";
import BaseContextProvider from "@/context/BaseContext";
import Footer from "./components/Footer/Footer";
import "./styling/theme.css";
import "./styling/globals.css";

import { GeistSans } from "geist/font/sans";

export const metadata: Metadata = {
  title: "Joe Fleming",
  description: "Engineering Manager",
};

// Runs before first paint so dark mode visitors never see a white flash
const themeScript = `(function () {
  var theme;
  try { theme = localStorage.getItem("theme"); } catch (e) {}
  if (theme !== "light" && theme !== "dark") {
    theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  document.documentElement.dataset.theme = theme;
})();`;

const RootLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={GeistSans.className}>
        <BaseContextProvider>
          <Analytics />
          <SpeedInsights />
          <LayoutWrapper>
            <Header />
            {children}
            <Footer />
          </LayoutWrapper>
        </BaseContextProvider>
        <Image
          src="img/jf.svg"
          alt="Joe Fleming"
          className="peekLogo"
          width={100}
          height={100}
        />
      </body>
    </html>
  );
};
export default RootLayout;
