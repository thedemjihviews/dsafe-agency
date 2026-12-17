import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "D'SafeLabs — Digital experiences", description: "A digital product and creative technology studio." };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body>{children}</body></html>; }
