import { MessageCircle } from "lucide-react";
import { whatsappUrl } from "@/lib/config";

export default function WhatsAppButton({ message = "Hello ARK GLASS, I would like to discuss my requirements." }: { message?: string }) {
  return (
    <a className="whatsapp-float" href={whatsappUrl(message)} target="_blank" rel="noopener noreferrer" aria-label="Contact ARK GLASS on WhatsApp">
      <MessageCircle size={24} fill="currentColor" />
    </a>
  );
}
