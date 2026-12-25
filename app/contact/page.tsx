import type { Metadata } from "next";
import { MessageCircle, Phone } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import WhatsAppButton from "@/components/WhatsAppButton";
import { INSTAGRAM_URL, whatsappUrl, WHATSAPP_NUMBER } from "@/lib/config";
export const metadata: Metadata = {
  title: "Contact",
  description: "Contact ARK GLASS to discuss glass partitions, mirrors, shower enclosures and other project requirements.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage(){
  return <><SiteHeader /><main>
    <section className="page-hero"><p className="section-kicker">Contact</p><h1>Let’s discuss<br />your requirement.</h1></section>
    <section className="section"><div className="values-grid">
      <article><MessageCircle /><h3>WhatsApp</h3><p>The preferred way to reach the ARK GLASS team.</p><a className="button button-dark" href={whatsappUrl("Hello ARK GLASS, I would like to make an enquiry.")} target="_blank" rel="noreferrer">Start a chat</a></article>
      <article><Phone /><h3>Phone / WhatsApp</h3><p>+91 {WHATSAPP_NUMBER.slice(2)}</p></article>
      <article><h3>Instagram</h3><p>View the latest product and project updates.</p><a href={INSTAGRAM_URL} target="_blank" rel="noreferrer">Visit profile →</a></article>
    </div></section>
  </main><SiteFooter /><WhatsAppButton /></>
}
