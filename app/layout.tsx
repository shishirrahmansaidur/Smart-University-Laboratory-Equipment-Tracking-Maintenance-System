import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Plus_Jakarta_Sans } from "next/font/google";
import { StoreProvider } from "@/lib/store";
import { InstrumentDefs } from "@/components/Station";
import { Toasts } from "@/components/ui";
import "./globals.css";

const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif" });
const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: { default: "UniLab Tracker", template: "%s | UniLab Tracker" },
  description: "Register, issue, repair and track laboratory equipment for any university department in Bangladesh.",
};
export const viewport: Viewport = { themeColor: "#0b1914" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body><InstrumentDefs /><StoreProvider>{children}<Toasts /></StoreProvider></body>
    </html>
  );
}
