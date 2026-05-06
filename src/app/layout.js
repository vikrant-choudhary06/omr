import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata = {
  title: "OMR Practice System — Interactive Exam Sheet & Auto Evaluation",
  description:
    "Practice with an interactive on-screen OMR bubble sheet, upload filled OMR images, and get instant auto-evaluation with detailed score analysis.",
  keywords:
    "OMR, exam practice, bubble sheet, answer evaluation, optical mark recognition, test preparation",
  openGraph: {
    title: "OMR Practice System",
    description:
      "Interactive OMR bubble sheet practice with image-based auto-evaluation",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main style={{ position: "relative", zIndex: 1 }}>{children}</main>
      </body>
    </html>
  );
}
