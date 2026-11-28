import Navbar from "../_components/NavBar";
import Footer from "../_components/Footer";
import Providers from "../provider";

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <Providers>
      <Navbar />

      <main className="flex-1">{children}</main>

      <Footer />
    </Providers>
  );
}
