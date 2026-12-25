import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Abhijeet Behera — Full-Stack Developer & AI/ML Enthusiast",
  description:
    "Abhijeet Behera is a Computer Science student at KIIT building full-stack products, AI applications, and machine-learning projects.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="app-body">{children}</body>
    </html>
  );
}
