import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HakkaPulse — 讓客語，跟上你的生活",
  description: "每天三分鐘，學會工作、生活都用得到的客語。",
  applicationName: "HakkaPulse",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "HakkaPulse" },
};
export const viewport: Viewport = { themeColor: "#26382e", width: "device-width", initialScale: 1, maximumScale: 1 };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-Hant"><body>{children}</body></html>;
}
