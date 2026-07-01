import "./globals.css";

export const metadata = {
  title: "Uren accorderen",
  description: "Wekelijks uren invullen en laten goedkeuren",
};

export default function RootLayout({ children }) {
  return (
    <html lang="nl">
      <body>{children}</body>
    </html>
  );
}
