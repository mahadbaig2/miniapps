import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tablemaker",
  description: "Turn pasted text into a simple styled table.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
