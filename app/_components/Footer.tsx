import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";

const quickLinks = [
  { name: "Home", href: "/" },
  { name: "About Us", href: "/about" },
  { name: "Services", href: "/services" },
  { name: "Our Work", href: "/projects" },
  { name: "Products", href: "/products" },
  { name: "Contact Us", href: "/contact" },
];

const services = [
  { name: "Mechanical Services", href: "/services#mechanical" },
  { name: "Electrical Services", href: "/services#electrical" },
  {
    name: "Air Conditioning Services",
    href: "/services#air-conditioning",
  },
  { name: "Solar & Power Solutions", href: "/services#solar" },
];

const products = [
  { name: "Solar Panels", href: "/products" },
  { name: "Inverters", href: "/products" },
  { name: "Batteries", href: "/products" },
  { name: "Accessories", href: "/products" },
];

export default function Footer() {
  return (
    <footer className="bg-[#082B78] text-white">
      {/* Main Footer */}
      <div className="mx-auto max-w-7xl px-6 md:px-8 lg:px-12 py-10">
        <div className="flex flex-col gap-5 md:flex-row lg:flex-row justify-between">
          {/* Company */}
          <div className="lg:col-span-1">
            <Link href="/" className="inline-block">
              <Image
                src="/logo.png"
                alt="Samfos Engineering"
                width={150}
                height={55}
                className="h-auto w-[50px] lg:w-[100px] brightness-0 invert"
              />
            </Link>

            <p className="mt-5 text-sm leading-6 text-white/75 w-auto md:w-[150px] lg:w-[200px]">
              Group of Mechanical & Electrical Engineers delivering dependable
              engineering solutions with a commitment to quality, safety and
              customer satisfaction.
            </p>

            {/* Social Links */}
            <div className="mt-6 flex items-center gap-3">
              {/* <Link
                href="#"
                aria-label="Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition hover:bg-white hover:text-[#082B78]"
              >
                <FaFace size={17} />
              </Link>

              <Link
                href="#"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition hover:bg-white hover:text-[#082B78]"
              >
                <Instagram size={17} />
              </Link>

              <Link
                href="#"
                aria-label="LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition hover:bg-white hover:text-[#082B78]"
              >
                <Linkedin size={17} />
              </Link> */}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide">
              Quick Links
            </h3>

            <ul className="mt-5 space-y-3">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/75 transition hover:text-white"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide">
              Our Services
            </h3>

            <ul className="mt-5 space-y-3">
              {services.map((service) => (
                <li key={service.name}>
                  <Link
                    href={service.href}
                    className="text-sm leading-5 text-white/75 transition hover:text-white"
                  >
                    {service.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Products */}
          {/* <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide">
              Products
            </h3>

            <ul className="mt-5 space-y-3">
              {products.map((product) => (
                <li key={product.name}>
                  <Link
                    href={product.href}
                    className="text-sm text-white/75 transition hover:text-white"
                  >
                    {product.name}
                  </Link>
                </li>
              ))}

              <li>
                <span className="text-sm text-white/50">Coming Soon</span>
              </li>
            </ul>
          </div> */}

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide">
              Contact Info
            </h3>

            <div className="mt-5 space-y-4">
              {/* Address */}
              <div className="flex gap-3">
                <MapPin size={18} className="mt-0.5 shrink-0 text-white" />

                <p className="text-sm leading-5 text-white/75">
                  DE Exotic Plaza,
                  <br />
                  6, Opeyemi Adenaya Str.,
                  <br />
                  Ibafo, Ogun State.
                </p>
              </div>

              {/* Phone */}
              <div className="flex gap-3">
                <Phone size={18} className="mt-0.5 shrink-0" />

                <div className="text-sm text-white/75">
                  <a href="tel:09035539038" className="block hover:text-white">
                    0903 553 9038
                  </a>

                  <a href="tel:08051445579" className="block hover:text-white">
                    0805 144 5579
                  </a>
                </div>
              </div>

              {/* Email */}
              <div className="flex gap-3">
                <Mail size={18} className="mt-0.5 shrink-0" />

                <a
                  href="mailto:samfosengineering@gmail.com"
                  className="break-all text-sm text-white/75 hover:text-white"
                >
                  samfosengineering@gmail.com
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
