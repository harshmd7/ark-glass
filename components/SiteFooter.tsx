import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { INSTAGRAM_URL, whatsappUrl } from "@/lib/config";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div>
          <div className="footer-brand">
            <span className="footer-logo" role="img" aria-label="ARK GLASS" />
          </div>
          <p>Architectural glass and mirror solutions.</p>
        </div>
        <div>
          <h3>Explore</h3>
          <Link href="/products">Products</Link>
          <Link href="/about">About us</Link>
          <Link href="/contact">Contact</Link>
        </div>
        <div>
          <h3>Connect</h3>
          <a href={whatsappUrl("Hello ARK GLASS, I would like to make an enquiry.")} target="_blank" rel="noreferrer"><MessageCircle size={16} /> WhatsApp</a>
          <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer">Instagram</a>
        </div>
      </div>
      <div className="footer-bottom">© 2026 ARK GLASS</div>
    </footer>
  );
}
