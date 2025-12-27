import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GameStop Support | AI Chat Assistant",
  description: "Get instant help with shipping, returns, and product questions from our AI support agent.",
  keywords: ["support", "chat", "ai", "GameStop", "customer service"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
