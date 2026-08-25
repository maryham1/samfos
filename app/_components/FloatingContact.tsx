import { Phone } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";

export default function FloatingContact() {
  const whatsappNumber = "+2348051445579";

  const whatsappMessage =
    "Hello Samfos Engineering, I would like to make an enquiry about your engineering services.";

  const whatsappLink = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    whatsappMessage,
  )}`;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex  items-end gap-3">
      {/* WhatsApp */}
      <a
        href={whatsappLink}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Samfos Engineering on WhatsApp"
        className="group flex h-12 w-12 items-center justify-center rounded-full bg-[#008FE8] text-white shadow-lg transition-all duration-300 hover:scale-110 hover:shadow-xl animate-[float_3s_ease-in-out_infinite]"
      >
        <FaWhatsapp size={25} />

        {/* Tooltip */}
        <span className="pointer-events-none absolute right-14 whitespace-nowrap rounded-md bg-[#008FE8] px-3 py-2 text-xs font-medium text-white opacity-0 shadow-md transition-opacity duration-300 group-hover:opacity-100">
          Chat with us
        </span>
      </a>
    </div>
  );
}
