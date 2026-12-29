import "./globals.css";

export const metadata = {
  title: "Western Consulting Firm",
  description: "Best Study Abroad Consultants in Bangladesh | Western Consulting Firm",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="m-0">{children}</body>
    </html>
  );
}
